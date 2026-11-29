import type { FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import { requireAdmin, requireVerified } from './auth.ts';
import { db } from './db.ts';
import {
  judgeAnswer,
  monthOf,
  openPhrase,
  quizDay,
  rescoreAnswers,
  shiftDay,
  type DrawnQuestion,
  type StoredAnswer
} from './quiz.ts';
import { dailyQuiz, inTransaction } from './quizRoutes.ts';

// Signalements d'erreur : un joueur signale une question après y avoir répondu.
// L'admin les lit groupés par question, puis rejette ou corrige le tirage du
// jour. Si la correction change la notation (autre bonne réponse, mot accepté,
// question annulée), toutes les parties du jour sont recalculées, donc les
// classements du jour, de la semaine et du mois aussi.

export const REPORT_REASONS = [
  'wrong_answer',
  'badly_worded',
  'should_accept',
  'two_answers',
  'typo',
  'bad_ref',
  'other'
] as const;
type Reason = (typeof REPORT_REASONS)[number];

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_NOTE = 300;
const MAX_WORD = 40;
const MAX_ACCEPTED = 20;

interface ReportRow {
  id: string;
  user_id: string | null;
  pseudo: string;
  email: string | null;
  day: string;
  idx: number;
  open: boolean;
  question_id: number;
  question: string;
  expected: string;
  given: string;
  reason: Reason;
  note: string;
  status: 'new' | 'confirmed' | 'rejected';
  resolution: string;
  created_at: Date;
  resolved_at: Date | null;
}

/** Bonne réponse telle que le joueur la lit. */
const expectedOf = (q: DrawnQuestion) => (q.open ? q.answer : (q.choices[q.good] ?? q.answer));

/** Ce que le joueur a répondu : proposition choisie, mot tapé, ou '' (temps écoulé). */
const givenOf = (q: DrawnQuestion, a: StoredAnswer) => (a.pick < 0 ? '' : q.open ? (a.text ?? '') : (q.choices[a.pick] ?? ''));

/** Réponses du jour à une question : nombre de joueurs par proposition (ou par mot tapé). */
async function answerStats(day: string, idx: number, q: DrawnQuestion) {
  const { rows } = await db.query<{ pick: number; text: string; n: number }>(
    `SELECT (answers->$2::int->>'pick')::int AS pick, coalesce(answers->$2::int->>'text', '') AS text, count(*)::int AS n
       FROM attempts WHERE day = $1 AND jsonb_array_length(answers) > $2::int
      GROUP BY 1, 2 ORDER BY n DESC`,
    [day, idx]
  );
  const answered = rows.reduce((t, r) => t + r.n, 0);
  const late = rows.filter((r) => r.pick < 0).reduce((t, r) => t + r.n, 0);
  if (!q.open) {
    const perChoice = q.choices.map((_, i) => rows.filter((r) => r.pick === i).reduce((t, r) => t + r.n, 0));
    return { answered, late, perChoice, words: [] };
  }
  // Mots tapés regroupés sans accents ni majuscules, les refusés d'abord : ce sont eux qu'on accepte ou non.
  const words = new Map<string, { word: string; n: number; ok: boolean }>();
  for (const r of rows) {
    if (r.pick < 0 || !r.text) continue;
    const key = r.text.trim().toLowerCase();
    const cur = words.get(key) ?? { word: r.text.trim(), n: 0, ok: judgeAnswer(q, 0, r.text) > 0 };
    cur.n += r.n;
    words.set(key, cur);
  }
  const list = [...words.values()].sort((a, b) => Number(a.ok) - Number(b.ok) || b.n - a.n).slice(0, 30);
  return { answered, late, perChoice: [], words: list };
}

/** Question du tirage vue par l'admin (avec ce qui sert à la noter). */
function adminQuestion(q: DrawnQuestion) {
  return {
    bankId: q.id,
    bankFile: q.open ? 'open-questions.json' : 'questions.json',
    q: q.q,
    open: !!q.open,
    choices: q.choices,
    good: q.good,
    alsoGood: q.alsoGood ?? [],
    pre: q.pre ?? '',
    post: q.post ?? '',
    accepted: q.accepted ?? [],
    answer: q.answer,
    ref: q.ref,
    cancelled: !!q.cancelled
  };
}

/** Signalements regroupés par question (jour + rang), du plus récent au plus ancien. */
async function reportGroups(status: 'open' | 'closed') {
  const { rows } = await db.query<ReportRow>(
    `SELECT r.*, u.email FROM question_reports r LEFT JOIN users u ON u.id = r.user_id
      WHERE ${status === 'open' ? "r.status = 'new'" : "r.status <> 'new'"}
      ORDER BY r.created_at DESC LIMIT 500`
  );
  const groups = new Map<string, ReportRow[]>();
  for (const r of rows) {
    const key = `${r.day}#${r.idx}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  const quizzes = new Map<string, DrawnQuestion[]>();
  const out = [];
  for (const list of groups.values()) {
    const { day, idx } = list[0];
    if (!quizzes.has(day)) quizzes.set(day, await dailyQuiz(db, day));
    const q = quizzes.get(day)![idx];
    if (!q) continue;
    out.push({
      day,
      index: idx,
      question: adminQuestion(q),
      stats: await answerStats(day, idx, q),
      reports: list.map((r) => ({
        id: r.id,
        pseudo: r.pseudo,
        email: r.email,
        accountDeleted: r.user_id == null,
        question: r.question,
        expected: r.expected,
        given: r.given,
        reason: r.reason,
        note: r.note,
        status: r.status,
        resolution: r.resolution,
        createdAt: r.created_at,
        resolvedAt: r.resolved_at
      }))
    });
  }
  return out;
}

/** Recalcule toutes les parties d'un jour sur son tirage ; renvoie le nombre de joueurs dont le score a changé. */
async function rescoreDay(client: PoolClient, day: string, quiz: DrawnQuestion[]) {
  const { rows } = await client.query<{ user_id: string; score: number; answers: StoredAnswer[] }>(
    'SELECT user_id, score, answers FROM attempts WHERE day = $1 FOR UPDATE',
    [day]
  );
  let changed = 0;
  for (const a of rows) {
    const r = rescoreAnswers(quiz, a.answers);
    if (r.score !== a.score) changed++;
    await client.query('UPDATE attempts SET score = $3, correct = $4, combo = $5, answers = $6 WHERE user_id = $1 AND day = $2', [
      a.user_id,
      day,
      r.score,
      r.correct,
      r.combo,
      JSON.stringify(r.answers)
    ]);
  }
  return { players: rows.length, changed };
}

const isIndexList = (v: unknown, max: number): v is number[] =>
  Array.isArray(v) && v.every((x) => Number.isInteger(x) && x >= 0 && x < max);

export async function reportRoutes(app: FastifyInstance): Promise<void> {
  /** Signalement d'un joueur, sur une question à laquelle il a déjà répondu (aujourd'hui ou hier). */
  app.post(
    '/quiz/report',
    { preHandler: requireVerified, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const day = typeof body.day === 'string' ? body.day : '';
      const index = Number(body.index);
      const reason = body.reason as Reason;
      const note = typeof body.note === 'string' ? body.note.trim().slice(0, MAX_NOTE) : '';
      const today = quizDay();
      if (!DAY_RE.test(day) || (day !== today && day !== shiftDay(today, -1))) {
        return reply.code(400).send({ error: 'Ce quiz est trop ancien pour être signalé.' });
      }
      if (!REPORT_REASONS.includes(reason)) return reply.code(400).send({ error: 'Choisis le problème.' });

      const { rows } = await db.query<{ answers: StoredAnswer[]; pseudo: string }>(
        'SELECT a.answers, u.pseudo FROM attempts a JOIN users u ON u.id = a.user_id WHERE a.user_id = $1 AND a.day = $2',
        [req.userId, day]
      );
      const attempt = rows[0];
      const answer = attempt?.answers[index];
      if (!Number.isInteger(index) || !answer) {
        return reply.code(409).send({ error: 'Réponds à la question avant de la signaler.' });
      }
      const q = (await dailyQuiz(db, day))[index];
      if (!q) return reply.code(400).send({ error: 'Question introuvable.' });
      if ((reason === 'should_accept' && !q.open) || (reason === 'two_answers' && q.open)) {
        return reply.code(400).send({ error: 'Choisis le problème.' });
      }
      await db.query(
        `INSERT INTO question_reports (user_id, pseudo, day, idx, open, question_id, question, expected, given, reason, note)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (user_id, day, idx) DO NOTHING`,
        [req.userId, attempt.pseudo, day, index, !!q.open, q.id, q.q, expectedOf(q), givenOf(q, answer), reason, note]
      );
      return { reported: true };
    }
  );

  /** Signalements à traiter (status=open, par défaut) ou déjà traités (status=closed). */
  app.get('/admin/reports', { preHandler: requireAdmin }, async (req) => {
    const status = (req.query as Record<string, string>).status === 'closed' ? 'closed' : 'open';
    const [groups, { rows }] = await Promise.all([
      reportGroups(status),
      db.query<{ n: number }>("SELECT count(DISTINCT (day, idx))::int AS n FROM question_reports WHERE status = 'new'")
    ]);
    return { status, pending: rows[0].n, groups };
  });

  /**
   * Traite les signalements d'une question. decision = reject : rien ne change.
   * decision = confirm : `fix` corrige le tirage du jour. Texte (q, ref, answer) :
   * affichage seulement. Notation (good, alsoGood, accepted, cancelled) : toutes
   * les parties du jour sont recalculées.
   */
  app.post('/admin/reports/resolve', { preHandler: requireAdmin }, async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const day = typeof body.day === 'string' ? body.day : '';
    const index = Number(body.index);
    const decision = body.decision;
    const fix = (body.fix ?? {}) as Record<string, unknown>;
    const comment = typeof body.comment === 'string' ? body.comment.trim().slice(0, 300) : '';
    if (!DAY_RE.test(day) || !Number.isInteger(index)) return reply.code(400).send({ error: 'Question introuvable.' });
    if (decision !== 'reject' && decision !== 'confirm') return reply.code(400).send({ error: 'Décision inconnue.' });

    const result = await inTransaction(async (client) => {
      const { rows } = await client.query<{ questions: DrawnQuestion[] }>(
        'SELECT questions FROM daily_quizzes WHERE day = $1 FOR UPDATE',
        [day]
      );
      const quiz = rows[0]?.questions;
      const q = quiz?.[index];
      if (!quiz || !q) return { error: 'Question introuvable.' };

      const done: string[] = [];
      let regrade = false;
      if (decision === 'confirm') {
        const next: DrawnQuestion = { ...q };
        const text = (k: string, max: number) =>
          typeof fix[k] === 'string' && (fix[k] as string).trim() ? (fix[k] as string).trim().slice(0, max) : null;

        if (!q.open && fix.good !== undefined) {
          if (!isIndexList([fix.good], q.choices.length)) return { error: 'Bonne réponse invalide.' };
          if (fix.good !== q.good) {
            next.good = fix.good as number;
            next.answer = q.choices[next.good];
            done.push(`bonne réponse : « ${next.answer} »`);
          }
        }
        if (!q.open && fix.alsoGood !== undefined) {
          if (!isIndexList(fix.alsoGood, q.choices.length)) return { error: 'Propositions acceptées invalides.' };
          const also = [...new Set(fix.alsoGood)].filter((i) => i !== next.good).sort((a, b) => a - b);
          if (JSON.stringify(also) !== JSON.stringify(q.alsoGood ?? [])) {
            next.alsoGood = also;
            done.push(also.length ? `acceptées aussi : ${also.map((i) => `« ${q.choices[i]} »`).join(', ')}` : 'une seule bonne réponse');
          }
        }
        if (q.open && fix.accepted !== undefined) {
          const words = Array.isArray(fix.accepted)
            ? [...new Set(fix.accepted.filter((w): w is string => typeof w === 'string').map((w) => w.trim().slice(0, MAX_WORD)).filter(Boolean))]
            : [];
          if (!words.length || words.length > MAX_ACCEPTED) return { error: 'Il faut entre 1 et 20 mots acceptés.' };
          if (JSON.stringify(words) !== JSON.stringify(q.accepted ?? [])) {
            const added = words.filter((w) => !(q.accepted ?? []).includes(w));
            next.accepted = words;
            next.answer = openPhrase(q.pre ?? '', words[0], q.post ?? '');
            done.push(added.length ? `mots acceptés en plus : ${added.join(', ')}` : 'mots acceptés modifiés');
          }
        }
        if (fix.cancelled !== undefined && !!fix.cancelled !== !!q.cancelled) {
          next.cancelled = !!fix.cancelled;
          done.push(next.cancelled ? 'question annulée' : 'question rétablie');
        }
        const newQ = text('q', 400);
        if (newQ && newQ !== q.q) {
          next.q = newQ;
          done.push('énoncé corrigé');
        }
        const newRef = typeof fix.ref === 'string' ? fix.ref.trim().slice(0, 80) : null;
        if (newRef !== null && newRef !== q.ref) {
          next.ref = newRef;
          done.push('référence corrigée');
        }
        const newAnswer = text('answer', 400);
        if (newAnswer && newAnswer !== next.answer) {
          next.answer = newAnswer;
          done.push('explication corrigée');
        }

        regrade =
          next.good !== q.good ||
          JSON.stringify(next.alsoGood ?? []) !== JSON.stringify(q.alsoGood ?? []) ||
          JSON.stringify(next.accepted ?? []) !== JSON.stringify(q.accepted ?? []) ||
          !!next.cancelled !== !!q.cancelled;
        if (done.length) {
          quiz[index] = next;
          await client.query('UPDATE daily_quizzes SET questions = $2 WHERE day = $1', [day, JSON.stringify(quiz)]);
        }
      }

      const rescored = regrade ? await rescoreDay(client, day, quiz) : { players: 0, changed: 0 };
      const resolution =
        decision === 'reject'
          ? comment || 'Rejeté'
          : [done.join(' · ') || 'Confirmé sans changement', comment].filter(Boolean).join(' — ');
      const { rowCount } = await client.query(
        `UPDATE question_reports SET status = $3, resolution = $4, resolved_at = now()
          WHERE day = $1 AND idx = $2 AND status = 'new'`,
        [day, index, decision === 'reject' ? 'rejected' : 'confirmed', resolution]
      );
      return { resolution, reports: rowCount ?? 0, rescored, bankId: q.id, open: !!q.open };
    });
    if ('error' in result) return reply.code(400).send({ error: result.error });

    // Concours d'un mois déjà clos : le gagnant désigné ne change pas tout seul.
    const { rows: won } = await db.query('SELECT 1 FROM contest_winners WHERE month = $1', [monthOf(day)]);
    return { ...result, winnerDesignated: !!won[0] };
  });
}
