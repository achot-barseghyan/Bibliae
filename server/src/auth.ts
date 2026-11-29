import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { db } from './db.ts';
import { mailFromAddress, passwordChangedEmail, passwordResetEmail, sendMail, sendVerificationCode } from './mailer.ts';
import { quizDay } from './quiz.ts';

const JWT_SECRET = process.env.JWT_SECRET ?? '';
if (JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET manquant ou trop court (32 caractères minimum).');
}
const TOKEN_TTL = '180d';
const AVATAR_COUNT = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PSEUDO_RE = /^[\p{L}\p{N} ._'-]{3,16}$/u;
const DUMMY_HASH = bcrypt.hashSync('bibliae-dummy-password', 11);

/** Code de vérification : 6 chiffres, 15 minutes, 5 essais, un envoi par minute au plus. */
const CODE_TTL_MIN = 15;
const CODE_MAX_ATTEMPTS = 5;
const CODE_RESEND_S = 60;

/** Lien « mot de passe oublié » : 1 heure, une seule fois, un envoi par minute au plus. */
const RESET_TTL_MIN = 60;
const RESET_RESEND_S = 60;
/** Page du site qui ouvre l'app sur l'écran « Nouveau mot de passe » ; le jeton est ajouté en ?jeton=. */
const RESET_LINK = process.env.RESET_LINK || 'https://bibliae.app/reinitialiser';
const RESET_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const RESET_EXPIRED = 'Ce lien a expiré ou a déjà servi. Demande un nouveau lien.';

/** Le compte vu par son propriétaire (jamais renvoyé pour un autre joueur). */
export interface OwnUser {
  id: number;
  pseudo: string;
  avatar: number;
  email: string;
  emailVerified: boolean;
  /** Médaillon déjà changé aujourd'hui (heure de Paris) : prochain changement demain. */
  avatarChangedToday: boolean;
  /** Accès à la page « Admin concours » (users.is_admin, défini à la main). */
  isAdmin: boolean;
}

interface UserRow {
  id: string;
  pseudo: string;
  avatar: number;
  email: string;
  email_verified_at: Date | null;
  avatar_changed_on: string | null;
  is_admin: boolean;
  token_version: number;
  password_hash: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    userId: number | null;
  }
}

const USER_COLUMNS =
  'id, pseudo, avatar, email, email_verified_at, avatar_changed_on::text AS avatar_changed_on, is_admin, token_version';

function ownUser(row: Omit<UserRow, 'password_hash' | 'token_version'>): OwnUser {
  return {
    id: Number(row.id),
    pseudo: row.pseudo,
    avatar: row.avatar,
    email: row.email,
    emailVerified: row.email_verified_at != null,
    avatarChangedToday: row.avatar_changed_on === quizDay(),
    isAdmin: row.is_admin
  };
}

/** Jeton de session ; `v` = users.token_version (un nouveau mot de passe invalide les anciens jetons). */
function sign(userId: number, version: number): string {
  return jwt.sign({ v: version }, JWT_SECRET, { subject: String(userId), expiresIn: TOKEN_TTL, algorithm: 'HS256' });
}

/** Empreinte stockée d'un jeton de réinitialisation (256 bits aléatoires : un SHA-256 suffit). */
const resetHash = (token: string) => createHash('sha256').update(token).digest('hex');

const codeHash = (userId: number, code: string) =>
  createHmac('sha256', JWT_SECRET).update(`verify:${userId}:${code}`).digest('hex');

/**
 * Lit le jeton Bearer s'il y en a un ; ne rejette jamais (voir requireUser).
 * Un jeton émis avant le dernier changement de mot de passe ne vaut plus rien.
 */
export async function readUser(req: FastifyRequest): Promise<void> {
  req.userId = null;
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return;
  let id: number;
  let version: number;
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload !== 'object') return;
    id = Number(payload.sub);
    // Jetons émis avant les versions : version 0.
    version = typeof payload.v === 'number' ? payload.v : 0;
  } catch {
    return; // jeton expiré ou invalide : la requête continue sans utilisateur
  }
  if (!Number.isSafeInteger(id)) return;
  const { rows } = await db.query<{ token_version: number }>('SELECT token_version FROM users WHERE id = $1', [id]);
  if (rows[0]?.token_version === version) req.userId = id;
}

export async function requireUser(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (req.userId == null) {
    await reply.code(401).send({ error: 'Connecte-toi pour continuer.' });
  }
}

/** Compte connecté ET adresse e-mail confirmée. */
export async function requireVerified(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (req.userId == null) {
    await reply.code(401).send({ error: 'Connecte-toi pour continuer.' });
    return;
  }
  const { rows } = await db.query<{ verified: boolean }>(
    'SELECT email_verified_at IS NOT NULL AS verified FROM users WHERE id = $1',
    [req.userId]
  );
  if (!rows[0]) {
    await reply.code(401).send({ error: 'Compte introuvable.' });
  } else if (!rows[0].verified) {
    await reply.code(403).send({ error: 'Confirme ton adresse e-mail pour jouer.', code: 'email_unverified' });
  }
}

/** Compte administrateur, à l'adresse e-mail confirmée. */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (req.userId == null) {
    await reply.code(401).send({ error: 'Connecte-toi pour continuer.' });
    return;
  }
  const { rows } = await db.query<{ ok: boolean }>(
    'SELECT is_admin AND email_verified_at IS NOT NULL AS ok FROM users WHERE id = $1',
    [req.userId]
  );
  if (!rows[0]) await reply.code(401).send({ error: 'Compte introuvable.' });
  else if (!rows[0].ok) await reply.code(403).send({ error: 'Réservé aux administrateurs.' });
}

/**
 * Crée un nouveau code et l'envoie. Renvoie le délai d'attente restant (en s)
 * si un code vient déjà d'être envoyé.
 */
async function issueCode(user: { id: number; email: string; pseudo: string }, force = false): Promise<number> {
  if (!force) {
    const { rows } = await db.query<{ wait: number }>(
      `SELECT GREATEST(0, $2 - EXTRACT(EPOCH FROM now() - sent_at))::int AS wait
         FROM email_codes WHERE user_id = $1 AND purpose = 'verify'`,
      [user.id, CODE_RESEND_S]
    );
    if (rows[0] && rows[0].wait > 0) return rows[0].wait;
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await db.query(
    `INSERT INTO email_codes (user_id, purpose, code_hash, expires_at, attempts, sent_at)
     VALUES ($1, 'verify', $2, now() + make_interval(mins => $3), 0, now())
     ON CONFLICT (user_id, purpose) DO UPDATE
       SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0, sent_at = now()`,
    [user.id, codeHash(user.id, code), CODE_TTL_MIN]
  );
  await sendVerificationCode(user.email, user.pseudo, code);
  return 0;
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');

export async function authRoutes(app: FastifyInstance): Promise<void> {
  const limited = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } };

  app.post('/auth/signup', limited, async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const pseudo = str(body.pseudo).trim().replace(/\s+/g, ' ');
    const email = str(body.email).trim().toLowerCase();
    const password = str(body.password);
    const avatar = Number(body.avatar ?? 0);

    if (!PSEUDO_RE.test(pseudo)) {
      return reply.code(400).send({ error: 'Choisis un pseudo de 3 à 16 caractères (lettres, chiffres, espace, . _ - \').' });
    }
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return reply.code(400).send({ error: "Cette adresse e-mail n'est pas valide." });
    }
    if (password.length < 8 || password.length > 200) {
      return reply.code(400).send({ error: 'Le mot de passe doit faire au moins 8 caractères.' });
    }
    if (!Number.isInteger(avatar) || avatar < 0 || avatar >= AVATAR_COUNT) {
      return reply.code(400).send({ error: 'Médaillon inconnu.' });
    }

    const hash = await bcrypt.hash(password, 11);
    let user: OwnUser;
    let version = 0;
    try {
      const { rows } = await db.query<UserRow>(
        `INSERT INTO users (pseudo, email, password_hash, avatar) VALUES ($1, $2, $3, $4) RETURNING ${USER_COLUMNS}`,
        [pseudo, email, hash, avatar]
      );
      user = ownUser(rows[0]);
      version = rows[0].token_version;
    } catch (err) {
      const e = err as { code?: string; constraint?: string };
      if (e.code === '23505') {
        const msg =
          e.constraint === 'users_pseudo_key'
            ? 'Ce pseudo est déjà pris.'
            : 'Un compte existe déjà avec cette adresse e-mail.';
        return reply.code(409).send({ error: msg });
      }
      throw err;
    }
    // Le compte est créé même si l'envoi échoue : l'app propose de renvoyer le code.
    let codeSent = true;
    try {
      await issueCode(user, true);
    } catch (err) {
      req.log.error({ err }, "envoi du code de vérification impossible");
      codeSent = false;
    }
    return reply.code(201).send({ token: sign(user.id, version), user, codeSent });
  });

  app.post('/auth/login', limited, async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = str(body.email).trim().toLowerCase();
    const password = str(body.password);
    const { rows } = await db.query<UserRow>(
      `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE lower(email) = $1`,
      [email]
    );
    const row = rows[0];
    // Comparaison même sans compte, pour ne pas révéler par le temps de réponse
    // quelles adresses sont inscrites.
    const ok = await bcrypt.compare(password, row?.password_hash ?? DUMMY_HASH);
    if (!row || !ok) {
      return reply.code(401).send({ error: 'E-mail ou mot de passe incorrect.' });
    }
    const user = ownUser(row);
    return { token: sign(user.id, row.token_version), user };
  });

  /**
   * Mot de passe oublié : envoie un lien unique si un compte existe. La réponse est
   * la même (et aussi rapide) dans tous les cas, pour ne pas révéler quelles
   * adresses sont inscrites ; l'e-mail part donc après la réponse.
   */
  app.post('/auth/password/forgot', limited, async (req, reply) => {
    const email = str((req.body as Record<string, unknown> | undefined)?.email).trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return reply.code(400).send({ error: "Cette adresse e-mail n'est pas valide." });
    }
    void (async () => {
      const { rows } = await db.query<{ id: string; pseudo: string; email: string; recent: boolean }>(
        `SELECT u.id, u.pseudo, u.email,
                EXISTS (SELECT 1 FROM password_resets r
                         WHERE r.user_id = u.id AND r.created_at > now() - make_interval(secs => $2)) AS recent
           FROM users u WHERE lower(u.email) = $1`,
        [email, RESET_RESEND_S]
      );
      const user = rows[0];
      // Pas de compte, ou un lien vient de partir : rien à faire (en silence).
      if (!user || user.recent) return;
      const token = randomBytes(32).toString('base64url');
      await db.query(`DELETE FROM password_resets WHERE user_id = $1 AND expires_at < now()`, [user.id]);
      await db.query(
        `INSERT INTO password_resets (token_hash, user_id, expires_at)
         VALUES ($1, $2, now() + make_interval(mins => $3))`,
        [resetHash(token), user.id, RESET_TTL_MIN]
      );
      const link = `${RESET_LINK}${RESET_LINK.includes('?') ? '&' : '?'}jeton=${token}`;
      await sendMail(user.email, passwordResetEmail(user.pseudo, link));
    })().catch((err) => req.log.error({ err }, 'envoi du lien de réinitialisation impossible'));
    return { sent: true, retryIn: RESET_RESEND_S, from: mailFromAddress };
  });

  /** Lien ouvert dans l'app : encore valable ? Renvoie l'adresse du compte (« Pour le compte … »). */
  app.post('/auth/password/check', limited, async (req, reply) => {
    const token = str((req.body as Record<string, unknown> | undefined)?.token);
    const { rows } = RESET_TOKEN_RE.test(token)
      ? await db.query<{ email: string }>(
          `SELECT u.email FROM password_resets r JOIN users u ON u.id = r.user_id
            WHERE r.token_hash = $1 AND r.expires_at > now()`,
          [resetHash(token)]
        )
      : { rows: [] };
    if (!rows[0]) return reply.code(400).send({ error: RESET_EXPIRED, code: 'reset_expired' });
    return { email: rows[0].email };
  });

  /** Nouveau mot de passe : le lien sert une fois, et les autres appareils sont déconnectés. */
  app.post('/auth/password/reset', limited, async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const token = str(body.token);
    const password = str(body.password);
    if (password.length < 8 || password.length > 200) {
      return reply.code(400).send({ error: 'Le mot de passe doit faire au moins 8 caractères.' });
    }
    if (!RESET_TOKEN_RE.test(token)) return reply.code(400).send({ error: RESET_EXPIRED, code: 'reset_expired' });
    const hash = await bcrypt.hash(password, 11);
    const client = await db.connect();
    let user: { id: string; pseudo: string; email: string } | undefined;
    try {
      await client.query('BEGIN');
      // Le DELETE … RETURNING consomme le lien : deux envois simultanés ne passent pas tous les deux.
      const { rows } = await client.query<{ user_id: string }>(
        `DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > now() RETURNING user_id`,
        [resetHash(token)]
      );
      if (rows[0]) {
        // Le lien est arrivé dans la boîte du compte : l'adresse est confirmée du même coup.
        const updated = await client.query<{ id: string; pseudo: string; email: string }>(
          `UPDATE users SET password_hash = $2, token_version = token_version + 1,
                  email_verified_at = COALESCE(email_verified_at, now())
            WHERE id = $1 RETURNING id, pseudo, email`,
          [rows[0].user_id, hash]
        );
        user = updated.rows[0];
        await client.query('DELETE FROM password_resets WHERE user_id = $1', [rows[0].user_id]);
        await client.query(`DELETE FROM email_codes WHERE user_id = $1 AND purpose = 'verify'`, [rows[0].user_id]);
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
    if (!user) return reply.code(400).send({ error: RESET_EXPIRED, code: 'reset_expired' });
    // La confirmation est un plus : le mot de passe est changé même si elle ne part pas.
    sendMail(user.email, passwordChangedEmail(user.pseudo)).catch((err) =>
      req.log.error({ err }, 'envoi de la confirmation de mot de passe impossible')
    );
    return { email: user.email };
  });

  app.get('/me', { preHandler: requireUser }, async (req, reply) => {
    const { rows } = await db.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [req.userId]);
    if (!rows[0]) return reply.code(401).send({ error: 'Compte introuvable.' });
    return { user: ownUser(rows[0]) };
  });

  /** (Re)envoie un code de vérification à l'adresse du compte. */
  app.post('/auth/verify/send', { preHandler: requireUser, ...limited }, async (req, reply) => {
    const { rows } = await db.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [req.userId]);
    const user = rows[0] && ownUser(rows[0]);
    if (!user) return reply.code(401).send({ error: 'Compte introuvable.' });
    if (user.emailVerified) return { sent: false, alreadyVerified: true, retryIn: 0 };
    try {
      const wait = await issueCode(user);
      if (wait > 0) {
        return reply.code(429).send({ error: `Patiente ${wait} s avant de redemander un code.`, retryIn: wait });
      }
    } catch (err) {
      req.log.error({ err }, "envoi du code de vérification impossible");
      return reply.code(502).send({ error: "L'e-mail n'a pas pu être envoyé. Réessaie dans un instant." });
    }
    return { sent: true, alreadyVerified: false, retryIn: CODE_RESEND_S };
  });

  /** Vérifie le code reçu par e-mail. */
  app.post('/auth/verify', { preHandler: requireUser, ...limited }, async (req, reply) => {
    const userId = req.userId!;
    const code = str((req.body as Record<string, unknown> | undefined)?.code).replace(/\D/g, '');
    const { rows } = await db.query<{ code_hash: string; expired: boolean; attempts: number }>(
      `SELECT code_hash, expires_at < now() AS expired, attempts FROM email_codes
        WHERE user_id = $1 AND purpose = 'verify'`,
      [userId]
    );
    const row = rows[0];
    if (!row || row.expired || row.attempts >= CODE_MAX_ATTEMPTS) {
      return reply.code(400).send({ error: 'Ce code a expiré. Demande un nouveau code.', code: 'code_expired' });
    }
    const expected = Buffer.from(row.code_hash, 'hex');
    const given = Buffer.from(codeHash(userId, code), 'hex');
    if (code.length !== 6 || !timingSafeEqual(expected, given)) {
      await db.query(`UPDATE email_codes SET attempts = attempts + 1 WHERE user_id = $1 AND purpose = 'verify'`, [userId]);
      const left = CODE_MAX_ATTEMPTS - row.attempts - 1;
      return reply.code(400).send({
        error: left > 0 ? `Code incorrect. Encore ${left} essai${left > 1 ? 's' : ''}.` : 'Code incorrect. Demande un nouveau code.',
        code: left > 0 ? 'code_invalid' : 'code_expired'
      });
    }
    const { rows: users } = await db.query<UserRow>(
      `UPDATE users SET email_verified_at = COALESCE(email_verified_at, now()) WHERE id = $1 RETURNING ${USER_COLUMNS}`,
      [userId]
    );
    await db.query(`DELETE FROM email_codes WHERE user_id = $1 AND purpose = 'verify'`, [userId]);
    return { user: ownUser(users[0]) };
  });

  /** Change le médaillon du compte, une fois par jour (heure de Paris). */
  app.post('/me/avatar', { preHandler: requireUser, ...limited }, async (req, reply) => {
    const avatar = Number((req.body as Record<string, unknown> | undefined)?.avatar);
    if (!Number.isInteger(avatar) || avatar < 0 || avatar >= AVATAR_COUNT) {
      return reply.code(400).send({ error: 'Médaillon inconnu.' });
    }
    const day = quizDay();
    // Condition dans l'UPDATE même : deux requêtes simultanées ne passent pas toutes les deux.
    const { rows } = await db.query<UserRow>(
      `UPDATE users SET avatar = $2, avatar_changed_on = $3::date
        WHERE id = $1 AND avatar <> $2 AND avatar_changed_on IS DISTINCT FROM $3::date
        RETURNING ${USER_COLUMNS}`,
      [req.userId, avatar, day]
    );
    if (rows[0]) return { user: ownUser(rows[0]) };
    const { rows: current } = await db.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [req.userId]);
    if (!current[0]) return reply.code(401).send({ error: 'Compte introuvable.' });
    // Même médaillon : rien à changer, le changement du jour n'est pas consommé.
    if (current[0].avatar === avatar) return { user: ownUser(current[0]) };
    return reply.code(409).send({
      error: "Tu as déjà changé de médaillon aujourd'hui. Tu pourras en choisir un autre demain.",
      code: 'avatar_locked'
    });
  });

  // Suppression du compte et de toutes ses parties (exigée par les stores).
  app.delete('/me', { preHandler: requireUser }, async (req, reply) => {
    // Un lot gagné garde sa ligne (le mois ne se rejoue pas), mais plus l'adresse du compte supprimé.
    await db.query('UPDATE contest_winners SET address = NULL WHERE user_id = $1', [req.userId]);
    await db.query('DELETE FROM users WHERE id = $1', [req.userId]);
    return reply.code(204).send();
  });
}
