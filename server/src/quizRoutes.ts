import type { FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import { requireVerified } from './auth.ts';
import { db } from './db.ts';
import { levelOf, progressOf, sumXp, xpParts, xpTotals } from './progress.ts';
import {
  NETWORK_GRACE_S,
  QUESTIONS_PER_DAY,
  drawDailyOpen,
  drawDailyQuiz,
  gainFor,
  PRACTICE_LEVELS,
  PRACTICE_THEMES,
  drawPractice,
  isOpenDay,
  isPracticeLevel,
  isPracticeTheme,
  judgeAnswer,
  monthStart,
  quizDay,
  secondsUntilNextQuiz,
  shiftDay,
  timeLimitOf,
  type DrawnQuestion,
  type PoolQuestion,
  type StoredAnswer
} from './quiz.ts';

type Answer = StoredAnswer;

/** Longueur maximale d'un mot tapé (le plus long attendu en fait une vingtaine). */
const MAX_TYPED = 40;

interface AttemptRow {
  current_index: number;
  served_at: Date | null;
  combo: number;
  score: number;
  correct: number;
  answers: Answer[];
  finished_at: Date | null;
}

const TOP_SIZE = 30;

/** Questions ouvertes du jour (dimanche), ou null si la banque est trop petite. */
async function drawOpen(client: PoolClient | typeof db, day: string): Promise<DrawnQuestion[] | null> {
  const { rows } = await client.query<{ id: number; text: string; pre: string; post: string; answers: string[]; ref: string }>(
    'SELECT id, text, pre, post, answers, ref FROM open_questions WHERE active ORDER BY id'
  );
  if (rows.length < QUESTIONS_PER_DAY) return null;
  const pool = rows.map((r) => ({ q: r.text, pre: r.pre, post: r.post, answers: r.answers, ref: r.ref }));
  return drawDailyOpen(pool, day).map((q) => ({ ...q, id: rows[q.id].id }));
}

/** Tirage du jour, créé et figé à la première demande. */
export async function dailyQuiz(client: PoolClient | typeof db, day: string): Promise<DrawnQuestion[]> {
  const found = await client.query<{ questions: DrawnQuestion[] }>('SELECT questions FROM daily_quizzes WHERE day = $1', [day]);
  if (found.rows[0]) return found.rows[0].questions;

  let drawn = isOpenDay(day) ? await drawOpen(client, day) : null;
  if (!drawn) {
    const { rows } = await client.query<{ id: number; text: string; answer: string; ref: string; kind: string; wrong: string[] }>(
      'SELECT id, text, answer, ref, kind, wrong FROM questions WHERE active ORDER BY id'
    );
    const pool: PoolQuestion[] = rows.map((r) => ({ q: r.text, a: r.answer, ref: r.ref, t: r.kind, wrong: r.wrong }));
    drawn = drawDailyQuiz(pool, day).map((q) => ({ ...q, id: rows[q.id].id }));
  }
  await client.query('INSERT INTO daily_quizzes (day, questions) VALUES ($1, $2) ON CONFLICT (day) DO NOTHING', [
    day,
    JSON.stringify(drawn)
  ]);
  const again = await client.query<{ questions: DrawnQuestion[] }>('SELECT questions FROM daily_quizzes WHERE day = $1', [day]);
  return again.rows[0].questions;
}

/**
 * Enregistre une réponse et fait avancer la partie. pick = -1 : temps écoulé.
 * Question ouverte : `text` est le mot tapé ; `fuzzy` dit s'il a été accepté malgré une faute.
 */
function applyAnswer(a: AttemptRow, quiz: DrawnQuestion[], pick: number, elapsed: number, text?: string) {
  const q = quiz[a.current_index];
  const match = judgeAnswer(q, pick, text);
  const ok = match > 0;
  // Question annulée (signalement confirmé) : ni points ni série cassée.
  const combo = q.cancelled ? a.combo : ok ? a.combo + 1 : 0;
  const gain = ok ? gainFor(elapsed, combo, timeLimitOf(q)) : 0;
  const index = a.current_index + 1;
  const answer: Answer = { pick, elapsed: Math.round(elapsed * 100) / 100, gain };
  if (q.open && pick >= 0) answer.text = text ?? '';
  return {
    ok,
    fuzzy: match === 1,
    gain,
    q,
    next: {
      current_index: index,
      served_at: null,
      combo,
      score: a.score + gain,
      correct: a.correct + (ok ? 1 : 0),
      answers: [...a.answers, answer],
      finished_at: index >= quiz.length ? new Date() : null
    } satisfies AttemptRow
  };
}

/** Question servie au joueur : jamais la réponse ni, pour une question ouverte, les mots acceptés. */
function servedQuestion(q: DrawnQuestion, a: AttemptRow, total: number, remaining: number) {
  const limit = timeLimitOf(q);
  return {
    index: a.current_index,
    total,
    text: q.q,
    choices: q.choices,
    open: !!q.open,
    pre: q.pre ?? '',
    post: q.post ?? '',
    timeLimit: limit,
    remaining: Math.max(0, Math.min(limit, remaining)),
    score: a.score,
    correct: a.correct,
    answers: a.answers.map((x) => x.gain > 0)
  };
}

async function saveAttempt(client: PoolClient, userId: number, day: string, a: AttemptRow): Promise<void> {
  await client.query(
    `UPDATE attempts SET current_index = $3, served_at = $4, combo = $5, score = $6, correct = $7,
       answers = $8, finished_at = $9 WHERE user_id = $1 AND day = $2`,
    [userId, day, a.current_index, a.served_at, a.combo, a.score, a.correct, JSON.stringify(a.answers), a.finished_at]
  );
}

async function lockAttempt(client: PoolClient, userId: number, day: string): Promise<AttemptRow | null> {
  const { rows } = await client.query<AttemptRow>(
    `SELECT current_index, served_at, combo, score, correct, answers, finished_at
       FROM attempts WHERE user_id = $1 AND day = $2 FOR UPDATE`,
    [userId, day]
  );
  return rows[0] ?? null;
}

export async function inTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const elapsedSince = (servedAt: Date) => (Date.now() - servedAt.getTime()) / 1000;
const isExpired = (servedAt: Date, limit: number) => elapsedSince(servedAt) > limit + NETWORK_GRACE_S;

/** Jours consécutifs de quiz terminés, jusqu'à aujourd'hui (ou hier si pas encore joué). */
async function streakOf(userId: number, today: string): Promise<number> {
  const { rows } = await db.query<{ day: string }>(
    'SELECT day FROM attempts WHERE user_id = $1 AND finished_at IS NOT NULL AND day <= $2 ORDER BY day DESC LIMIT 400',
    [userId, today]
  );
  const days = new Set(rows.map((r) => r.day));
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

type Period = 'day' | 'week' | 'month' | 'all';
const PERIODS: readonly Period[] = ['day', 'week', 'month', 'all'];

/** Jointure donnant `el.secs`, le temps de réponse total d'une partie `a` (départage des égalités). */
const ANSWER_TIME_JOIN =
  "CROSS JOIN LATERAL (SELECT coalesce(sum((x->>'elapsed')::numeric), 0) AS secs FROM jsonb_array_elements(a.answers) x) el";

export interface RankedRow {
  user_id: string;
  pseudo: string;
  prestige: number;
  xp_offset: number;
  score: number;
  correct: number;
  played: number;
  rank: number;
  pos: number;
  total: number;
  is_me: boolean;
}

/**
 * Joueurs classés sur les parties terminées entre `from` et `to` (inclus) : les
 * `limit` premiers, plus `userId` s'il est plus loin. À score égal, le joueur qui
 * a le plus de bonnes réponses passe devant, puis le plus rapide (règlement du
 * concours du mois) ; `pos` départage encore par la première partie terminée.
 */
export async function rankPlayers(from: string, to: string, userId: number | null, limit: number): Promise<RankedRow[]> {
  const { rows } = await db.query<RankedRow>(
    `WITH scores AS (
       SELECT a.user_id, sum(a.score)::int AS score, sum(a.correct)::int AS correct, count(*)::int AS played,
              sum(el.secs) AS answer_secs, min(a.finished_at) AS first_finish
         FROM attempts a ${ANSWER_TIME_JOIN}
        WHERE a.finished_at IS NOT NULL AND a.day BETWEEN $1 AND $2
        GROUP BY a.user_id
     ), ranked AS (
       SELECT s.*, u.pseudo, u.prestige, u.xp_offset,
              (rank() OVER (ORDER BY s.score DESC, s.correct DESC, s.answer_secs))::int AS rank,
              (row_number() OVER (ORDER BY s.score DESC, s.correct DESC, s.answer_secs, s.first_finish))::int AS pos,
              (count(*) OVER ())::int AS total
         FROM scores s JOIN users u ON u.id = s.user_id
     )
     SELECT user_id, pseudo, prestige, xp_offset, score, correct, played, rank, pos, total, (user_id = $3) IS TRUE AS is_me
       FROM ranked
      WHERE pos <= $4 OR user_id = $3
      ORDER BY pos`,
    [from, to, userId == null ? null : String(userId), limit]
  );
  return rows;
}

/** Classement d'une période (voir rankPlayers pour le départage). */
async function leaderboard(period: Period, today: string, userId: number | null) {
  const from =
    period === 'day' ? today : period === 'week' ? shiftDay(today, -6) : period === 'month' ? monthStart(today) : '2000-01-01';
  const rows = await rankPlayers(from, today, userId, TOP_SIZE);
  // Niveau et prestige de chaque joueur affiché : son médaillon et son cadre.
  const xp = await xpTotals(rows.map((r) => r.user_id));
  const toEntry = (r: RankedRow) => ({
    rank: r.rank,
    pseudo: r.pseudo,
    level: progressOf(xp.get(String(r.user_id)) ?? 0, r.prestige, r.xp_offset).level,
    prestige: r.prestige,
    score: r.score,
    correct: r.correct,
    played: r.played,
    me: r.is_me
  });
  const mine = rows.find((r) => r.is_me);
  return {
    period,
    from,
    to: today,
    total: rows[0]?.total ?? 0,
    top: rows.filter((r) => r.pos <= TOP_SIZE).map(toEntry),
    me: mine ? toEntry(mine) : null
  };
}

export async function quizRoutes(app: FastifyInstance): Promise<void> {
  /** État du quiz du jour pour le joueur connecté. */
  app.get('/quiz/today', { preHandler: requireVerified }, async (req) => {
    const userId = req.userId!;
    const day = quizDay();
    const quiz = await dailyQuiz(db, day);
    const [{ rows: att }, { rows: cnt }, streak] = await Promise.all([
      db.query<AttemptRow>(
        'SELECT current_index, served_at, combo, score, correct, answers, finished_at FROM attempts WHERE user_id = $1 AND day = $2',
        [userId, day]
      ),
      db.query<{ n: number }>('SELECT count(*)::int AS n FROM attempts WHERE day = $1 AND finished_at IS NOT NULL', [day]),
      streakOf(userId, day)
    ]);
    const a = att[0];
    let rank: number | null = null;
    if (a?.finished_at) {
      // Même départage que le classement : score, puis bonnes réponses, puis rapidité.
      const { rows } = await db.query<{ r: number }>(
        `WITH t AS (SELECT a.user_id, a.score, a.correct, el.secs
                      FROM attempts a ${ANSWER_TIME_JOIN}
                     WHERE a.day = $1 AND a.finished_at IS NOT NULL)
         SELECT (count(*) FILTER (WHERE (o.score, o.correct, -o.secs) > (me.score, me.correct, -me.secs)) + 1)::int AS r
           FROM t o, t me WHERE me.user_id = $2`,
        [day, userId]
      );
      rank = rows[0].r;
    }
    return {
      day,
      secondsLeft: secondsUntilNextQuiz(),
      total: quiz.length,
      timeLimit: timeLimitOf(quiz[0] ?? {}),
      /** Jour de questions ouvertes (un mot à taper). */
      open: !!quiz[0]?.open,
      players: cnt[0].n,
      streak,
      attempt: a
        ? {
            status: a.finished_at ? 'finished' : 'in_progress',
            index: a.current_index,
            score: a.score,
            correct: a.correct,
            rank
          }
        : { status: 'none', index: 0, score: 0, correct: 0, rank: null }
    };
  });

  /**
   * Sert la question en cours (et lance son chrono côté serveur). Redemandée
   * pendant le chrono, elle revient avec le temps restant, sans le remettre à zéro.
   */
  app.post('/quiz/today/next', { preHandler: requireVerified }, async (req, reply) => {
    const userId = req.userId!;
    const day = quizDay();
    return inTransaction(async (client) => {
      const quiz = await dailyQuiz(client, day);
      await client.query('INSERT INTO attempts (user_id, day) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, day]);
      let a = (await lockAttempt(client, userId, day))!;

      if (!a.finished_at && a.served_at) {
        const limit = timeLimitOf(quiz[a.current_index]);
        if (isExpired(a.served_at, limit)) {
          a = applyAnswer(a, quiz, -1, limit).next;
        } else {
          return { day, ...servedQuestion(quiz[a.current_index], a, quiz.length, limit - elapsedSince(a.served_at)) };
        }
      }
      if (a.finished_at) {
        await saveAttempt(client, userId, day, a);
        return reply.code(409).send({ error: 'Tu as déjà joué le quiz du jour.', finished: true });
      }
      a = { ...a, served_at: new Date() };
      await saveAttempt(client, userId, day, a);
      const q = quiz[a.current_index];
      return { day, ...servedQuestion(q, a, quiz.length, timeLimitOf(q)) };
    });
  });

  /**
   * Réponse à la question en cours ; pick = -1 quand le temps est écoulé.
   * Question ouverte : `text`, un seul mot (les espaces sont retirés), et pick = 0.
   */
  app.post('/quiz/today/answer', { preHandler: requireVerified }, async (req, reply) => {
    const userId = req.userId!;
    const day = quizDay();
    const body = (req.body ?? {}) as Record<string, unknown>;
    const index = Number(body.index);
    const pick = Number(body.pick);
    const text = typeof body.text === 'string' ? body.text.replace(/\s+/g, '').slice(0, MAX_TYPED) : '';
    return inTransaction(async (client) => {
      // La partie d'abord, le tirage ensuite : une correction de l'admin validée
      // pendant l'attente du verrou est bien prise en compte pour cette réponse.
      const a = await lockAttempt(client, userId, day);
      const quiz = await dailyQuiz(client, day);
      if (!a || a.finished_at || !a.served_at || index !== a.current_index) {
        return reply.code(409).send({ error: "Cette question n'est plus en cours." });
      }
      const q = quiz[a.current_index];
      const valid = q.open
        ? pick === -1 || (pick === 0 && text.length > 0)
        : Number.isInteger(pick) && pick >= -1 && pick < q.choices.length;
      if (!valid) {
        return reply.code(400).send({ error: q.open ? 'Tape un mot avant de valider.' : 'Réponse invalide.' });
      }
      const limit = timeLimitOf(q);
      const elapsed = elapsedSince(a.served_at);
      const late = elapsed > limit + NETWORK_GRACE_S;
      const result = applyAnswer(a, quiz, late ? -1 : pick, Math.min(limit, elapsed), late ? undefined : text);
      await saveAttempt(client, userId, day, result.next);
      return {
        correct: result.ok,
        late,
        /** Question ouverte acceptée malgré une faute de frappe. */
        fuzzy: result.fuzzy,
        gain: result.gain,
        good: q.good,
        answer: q.answer,
        ref: q.ref,
        score: result.next.score,
        correctCount: result.next.correct,
        finished: !!result.next.finished_at
      };
    });
  });

  /** Correction complète, une fois le quiz du jour terminé. */
  app.get('/quiz/today/review', { preHandler: requireVerified }, async (req, reply) => {
    const day = quizDay();
    const { rows } = await db.query<AttemptRow>(
      'SELECT current_index, served_at, combo, score, correct, answers, finished_at FROM attempts WHERE user_id = $1 AND day = $2',
      [req.userId, day]
    );
    const a = rows[0];
    if (!a?.finished_at) return reply.code(409).send({ error: "Termine d'abord le quiz du jour." });
    const [quiz, { rows: rep }, streak, totals, { rows: me }] = await Promise.all([
      dailyQuiz(db, day),
      db.query<{ idx: number }>('SELECT idx FROM question_reports WHERE user_id = $1 AND day = $2', [req.userId, day]),
      streakOf(req.userId!, day),
      xpTotals([req.userId!]),
      db.query<{ prestige: number; xp_offset: number }>('SELECT prestige, xp_offset FROM users WHERE id = $1', [req.userId])
    ]);
    // Expérience de la partie et niveau avant / après, pour l'animation du résultat.
    const parts = xpParts(a.score, a.correct, streak);
    const gained = sumXp(parts);
    const after = progressOf(totals.get(String(req.userId)) ?? 0, me[0]?.prestige ?? 0, me[0]?.xp_offset ?? 0);
    // Prestige pris après la partie : son XP est déjà dans l'ancien cycle, le niveau n'a pas bougé depuis.
    const before = after.xp >= gained ? levelOf(after.xp - gained) : after;
    return {
      day,
      score: a.score,
      correct: a.correct,
      /** Questions déjà signalées par le joueur (rangs dans le tirage). */
      reported: rep.map((r) => r.idx),
      xp: {
        total: gained,
        parts,
        before: { level: before.level, levelXp: before.levelXp, levelNeed: before.levelNeed },
        after
      },
      items: quiz.map((q, i) => ({
        q: q.q,
        choices: q.choices,
        good: q.good,
        answer: q.answer,
        ref: q.ref,
        pick: a.answers[i]?.pick ?? -1,
        gain: a.answers[i]?.gain ?? 0,
        open: !!q.open,
        pre: q.pre ?? '',
        post: q.post ?? '',
        /** Question ouverte : mot tapé par le joueur. */
        text: a.answers[i]?.text ?? '',
        /** Question annulée après un signalement confirmé. */
        cancelled: !!q.cancelled
      }))
    };
  });

  // --- Apprendre : entraînement par thème, sans classement ------------------

  /** Nombre de questions de chaque thème d'entraînement. */
  app.get('/quiz/practice/themes', { preHandler: requireVerified }, async () => {
    const { rows } = await db.query<{ theme: string; n: number }>(
      "SELECT theme, count(*)::int AS n FROM questions WHERE active AND theme <> '' GROUP BY theme"
    );
    const count = new Map(rows.map((r) => [r.theme, r.n]));
    return { themes: PRACTICE_THEMES.map((key) => ({ key, count: count.get(key) ?? 0 })) };
  });

  /**
   * Séance d'entraînement : 10 questions d'un thème au niveau choisi, avec leurs
   * réponses (rien ne compte au classement, l'app corrige elle-même).
   */
  app.post(
    '/quiz/practice',
    { preHandler: requireVerified, config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const { theme, level } = (req.body ?? {}) as { theme?: unknown; level?: unknown };
      if (!isPracticeTheme(theme)) return reply.code(400).send({ error: 'Thème inconnu.' });
      if (!isPracticeLevel(level)) return reply.code(400).send({ error: 'Niveau inconnu.' });
      const { rows } = await db.query<{ id: number; text: string; answer: string; ref: string; kind: string; wrong: string[]; theme: string; level: number }>(
        'SELECT id, text, answer, ref, kind, wrong, theme, level FROM questions WHERE active ORDER BY id'
      );
      const pool: PoolQuestion[] = rows.map((r) => ({ q: r.text, a: r.answer, ref: r.ref, t: r.kind, wrong: r.wrong, theme: r.theme, level: r.level }));
      const items = drawPractice(pool, theme, level, Math.floor(Math.random() * 2 ** 31));
      return {
        theme,
        level,
        timeLimit: PRACTICE_LEVELS[level].time,
        items: items.map((q) => ({ id: rows[q.id].id, q: q.q, choices: q.choices, good: q.good, answer: q.answer, ref: q.ref }))
      };
    }
  );

  /** Classement du jour, des 7 derniers jours, du mois en cours ou depuis toujours. */
  app.get('/leaderboard', async (req, reply) => {
    const period = ((req.query as Record<string, string>).period ?? 'day') as Period;
    if (!PERIODS.includes(period)) {
      return reply.code(400).send({ error: 'Période inconnue.' });
    }
    return leaderboard(period, quizDay(), req.userId);
  });
}
