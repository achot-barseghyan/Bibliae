import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import { requireAdmin, requireUser } from './auth.ts';
import { db } from './db.ts';
import { mailConfigured, sendMail, shippedEmail, winnerEmail, type WinnerMailInfo } from './mailer.ts';
import {
  REMINDER_AFTER_DAYS,
  addressDeadline,
  addressLines,
  checkAddress,
  monthLastDay,
  shiftMonth,
  type ShippingAddress
} from './prize.ts';
import { monthOf, quizDay, secondsUntilNextQuiz } from './quiz.ts';
import { rankPlayers } from './quizRoutes.ts';

// Gagnant du concours du mois. Une tâche (au démarrage puis toutes les heures)
// désigne le 1er du classement du mois écoulé, lui envoie l'e-mail « Tu as
// gagné », puis une relance s'il n'a pas donné son adresse au bout de 7 jours.
// Le gagnant indique son adresse dans l'app ; l'admin enregistre l'expédition
// et son numéro de suivi, ce qui envoie l'e-mail « Ton colis est en route ».

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const TRACKING_RE = /^[A-Za-z0-9][A-Za-z0-9 -]{3,39}$/;
const JOB_EVERY_MS = 60 * 60 * 1000;
/** Les parties lancées le dernier soir du mois se terminent après minuit : on attend une heure. */
const DESIGNATION_GRACE_S = 3600;
/** Dans l'app, un lot reste affiché (bandeau de suivi) pendant ces quelques mois. */
const SHOWN_MONTHS = 3;

/** Adresse absolue de l'API, pour les photos des e-mails. */
const PUBLIC_API_URL = (process.env.PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');
/** Bouton « Indiquer mon adresse » de l'e-mail : ouvre le quiz de l'app. */
const WINNER_LINK = process.env.WINNER_LINK ?? 'https://bibliae.app/concours/gagnant';
/** Suivi du transporteur ; le numéro est ajouté à la fin. */
const TRACKING_URL = process.env.TRACKING_URL ?? 'https://www.laposte.fr/outils/suivre-vos-envois?code=';

const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const monthName = (month: string) => MONTHS_FR[Number(month.slice(5, 7)) - 1];
/** « 2026-10 » → « d’octobre », « 2026-11 » → « de novembre ». */
const monthOfLabel = (month: string) => (/^[aeiouh]/i.test(monthName(month)) ? `d’${monthName(month)}` : `de ${monthName(month)}`);
/** « 2026-11-30 » → « 30 novembre ». */
const dayLabel = (day: string) => `${Number(day.slice(8, 10))} ${monthName(day)}`;
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

type WinStatus = 'pending' | 'submitted' | 'shipped';

interface WinnerRow {
  month: string;
  user_id: string | null;
  pseudo: string;
  title: string;
  short: string;
  description: string;
  alt: string;
  score: number;
  correct: number;
  played: number;
  players: number;
  status: WinStatus;
  address: ShippingAddress | null;
  tracking: string;
  created_at: Date;
  notified_at: Date | null;
  reminded_at: Date | null;
  submitted_at: Date | null;
  shipped_at: Date | null;
  /** Jointures : e-mail du compte, photo du concours. */
  email: string | null;
  image_version: Date | null;
}

const WINNER_SELECT = `
  SELECT w.*, u.email, CASE WHEN c.image IS NOT NULL THEN c.updated_at END AS image_version
    FROM contest_winners w
    LEFT JOIN users u ON u.id = w.user_id
    LEFT JOIN contests c ON c.month = w.month`;

const imagePath = (w: WinnerRow) => (w.image_version ? `/quiz/contest/${w.month}/image?v=${w.image_version.getTime()}` : null);
const trackingUrl = (tracking: string) => (tracking ? TRACKING_URL + encodeURIComponent(tracking.replace(/\s+/g, '')) : '');

/** Ce que le gagnant voit dans l'app. */
function ownWin(w: WinnerRow) {
  return {
    month: w.month,
    title: w.title,
    short: w.short,
    desc: w.description,
    alt: w.alt,
    imageUrl: imagePath(w),
    score: w.score,
    played: w.played,
    players: w.players,
    status: w.status,
    deadline: addressDeadline(w.month),
    address: w.address,
    tracking: w.tracking,
    trackingUrl: trackingUrl(w.tracking),
    submittedAt: w.submitted_at,
    shippedAt: w.shipped_at
  };
}

function adminWin(w: WinnerRow) {
  return {
    ...ownWin(w),
    pseudo: w.pseudo,
    email: w.email,
    accountDeleted: w.user_id == null,
    correct: w.correct,
    notifiedAt: w.notified_at,
    remindedAt: w.reminded_at
  };
}

function mailInfo(w: WinnerRow): WinnerMailInfo {
  const path = imagePath(w);
  return {
    pseudo: w.pseudo,
    monthOf: monthOfLabel(w.month),
    prizeTitle: w.title,
    prizeDesc: w.description,
    prizeAlt: w.alt || w.title,
    prizeImg: path ? PUBLIC_API_URL + path : ''
  };
}

async function winnerOf(month: string): Promise<WinnerRow | null> {
  const { rows } = await db.query<WinnerRow>(`${WINNER_SELECT} WHERE w.month = $1`, [month]);
  return rows[0] ?? null;
}

/**
 * Désigne le gagnant du mois écoulé (une seule fois : la ligne ne change plus,
 * même si un compte est supprimé ensuite). Renvoie le mois désigné, ou null.
 */
export async function designateWinner(now: Date = new Date()): Promise<string | null> {
  const today = quizDay(now);
  if (today.endsWith('-01') && 86400 - secondsUntilNextQuiz(now) < DESIGNATION_GRACE_S) return null;
  const month = shiftMonth(monthOf(today), -1);
  const { rows: contest } = await db.query<{ title: string; short: string; description: string; alt: string }>(
    `SELECT title, short, description, alt FROM contests c
      WHERE month = $1 AND enabled AND NOT EXISTS (SELECT 1 FROM contest_winners w WHERE w.month = c.month)`,
    [month]
  );
  if (!contest[0]) return null;
  const [first] = await rankPlayers(`${month}-01`, monthLastDay(month), null, 1);
  if (!first) return null;
  const c = contest[0];
  const { rowCount } = await db.query(
    `INSERT INTO contest_winners (month, user_id, pseudo, title, short, description, alt, score, correct, played, players)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (month) DO NOTHING`,
    [month, first.user_id, first.pseudo, c.title, c.short, c.description, c.alt, first.score, first.correct, first.played, first.total]
  );
  return rowCount ? month : null;
}

/** E-mails en attente : « Tu as gagné » pas encore parti, relance sans adresse après 7 jours. */
async function sendWinnerMails(log: FastifyBaseLogger): Promise<void> {
  if (!mailConfigured) return;
  const { rows } = await db.query<WinnerRow>(
    `${WINNER_SELECT}
      WHERE w.status = 'pending' AND u.email IS NOT NULL
        AND (w.notified_at IS NULL OR (w.reminded_at IS NULL AND w.notified_at < now() - make_interval(days => $1)))`,
    [REMINDER_AFTER_DAYS]
  );
  for (const w of rows) {
    const reminder = w.notified_at != null;
    const mail = winnerEmail(
      {
        ...mailInfo(w),
        score: fmt(w.score),
        players: fmt(w.players),
        played: fmt(w.played),
        deadline: dayLabel(addressDeadline(w.month)),
        ctaUrl: WINNER_LINK
      },
      reminder
    );
    try {
      await sendMail(w.email!, mail);
      await db.query(`UPDATE contest_winners SET ${reminder ? 'reminded_at' : 'notified_at'} = now() WHERE month = $1`, [w.month]);
      log.info({ month: w.month, reminder }, 'e-mail du gagnant envoyé');
    } catch (err) {
      log.error({ err, month: w.month }, "échec de l'e-mail du gagnant (nouvel essai dans une heure)");
    }
  }
}

/** Une passe de la tâche ; un seul serveur à la fois (verrou PostgreSQL). */
export async function runWinnerJob(log: FastifyBaseLogger): Promise<void> {
  const client = await db.connect();
  try {
    const { rows } = await client.query<{ ok: boolean }>('SELECT pg_try_advisory_lock(727002) AS ok');
    if (!rows[0]?.ok) return;
    try {
      const month = await designateWinner();
      if (month) log.info({ month }, 'gagnant du concours désigné');
      await sendWinnerMails(log);
    } finally {
      await client.query('SELECT pg_advisory_unlock(727002)');
    }
  } catch (err) {
    log.error({ err }, 'tâche du gagnant en échec');
  } finally {
    client.release();
  }
}

export function startWinnerJob(log: FastifyBaseLogger): () => void {
  if (!mailConfigured) log.warn('SMTP_URL manquant : les gagnants du concours ne seront pas prévenus par e-mail.');
  void runWinnerJob(log);
  const id = setInterval(() => void runWinnerJob(log), JOB_EVERY_MS);
  id.unref();
  return () => clearInterval(id);
}

export async function winnerRoutes(app: FastifyInstance): Promise<void> {
  /** Lot gagné par le joueur connecté (le plus récent des derniers mois), ou null. */
  app.get('/quiz/win', { preHandler: requireUser }, async (req) => {
    const since = shiftMonth(monthOf(quizDay()), -SHOWN_MONTHS);
    const { rows } = await db.query<WinnerRow>(
      `${WINNER_SELECT} WHERE w.user_id = $1 AND w.month >= $2 ORDER BY w.month DESC LIMIT 1`,
      [req.userId, since]
    );
    return { win: rows[0] ? ownWin(rows[0]) : null };
  });

  /** Adresse de livraison du lot ; modifiable tant que le colis n'est pas parti. */
  app.put('/quiz/win/:month/address', { preHandler: requireUser }, async (req, reply) => {
    const { month } = req.params as { month: string };
    if (!MONTH_RE.test(month)) return reply.code(404).send({ error: 'Lot introuvable.' });
    const w = await winnerOf(month);
    if (!w || w.user_id !== String(req.userId)) return reply.code(404).send({ error: 'Lot introuvable.' });
    if (w.status === 'shipped') {
      return reply.code(409).send({ error: "Ton colis est déjà parti : l'adresse ne peut plus changer.", code: 'already_shipped' });
    }
    const check = checkAddress(req.body);
    if (!check.ok) return reply.code(400).send({ error: check.error, fields: check.fields });
    await db.query(
      `UPDATE contest_winners SET address = $2, status = 'submitted', submitted_at = coalesce(submitted_at, now())
        WHERE month = $1 AND status <> 'shipped'`,
      [month, JSON.stringify(check.address)]
    );
    return { win: ownWin((await winnerOf(month))!) };
  });

  /** Gagnants de tous les mois, avec e-mail et adresse. */
  app.get('/admin/winners', { preHandler: requireAdmin }, async () => {
    const { rows } = await db.query<WinnerRow>(`${WINNER_SELECT} ORDER BY w.month DESC`);
    return { winners: rows.map(adminWin) };
  });

  /** Expédition du lot : numéro de suivi, puis e-mail « Ton colis est en route ». */
  app.post('/admin/winners/:month/ship', { preHandler: requireAdmin }, async (req, reply) => {
    const { month } = req.params as { month: string };
    if (!MONTH_RE.test(month)) return reply.code(404).send({ error: 'Gagnant introuvable.' });
    const body = (req.body ?? {}) as Record<string, unknown>;
    const tracking = typeof body.tracking === 'string' ? body.tracking.replace(/\s+/g, ' ').trim() : '';
    if (!TRACKING_RE.test(tracking)) return reply.code(400).send({ error: 'Indique un numéro de suivi valide.' });
    const w = await winnerOf(month);
    if (!w) return reply.code(404).send({ error: 'Gagnant introuvable.' });
    if (w.status !== 'submitted' || !w.address) {
      return reply.code(409).send({
        error: w.status === 'shipped' ? 'Ce lot est déjà marqué comme expédié.' : "Le gagnant n'a pas encore indiqué son adresse."
      });
    }
    await db.query(
      "UPDATE contest_winners SET status = 'shipped', tracking = $2, shipped_at = now() WHERE month = $1 AND status = 'submitted'",
      [month, tracking]
    );
    const shipped = (await winnerOf(month))!;
    let mailSent = false;
    if (shipped.email && mailConfigured) {
      try {
        await sendMail(
          shipped.email,
          shippedEmail({
            ...mailInfo(shipped),
            tracking,
            trackingUrl: trackingUrl(tracking),
            address: addressLines(shipped.address!).join('\n')
          })
        );
        mailSent = true;
      } catch (err) {
        req.log.error({ err, month }, "échec de l'e-mail d'expédition");
      }
    }
    return { winner: adminWin(shipped), mailSent };
  });
}
