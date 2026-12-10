import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { timingSafeEqual } from 'node:crypto';
import { requireAdmin } from './auth.ts';
import { db } from './db.ts';
import { sendNotice } from './mailer.ts';

// Test fermé Google Play : le site (fonction Vercel /api/testeurs) inscrit les
// testeurs ici, après sa propre vérification anti-robots. Les routes publiques
// exigent la clé partagée SITE_API_KEY : sans elle, on ne pourrait pas
// contourner le Turnstile du site en appelant l'API directement.
// Chaque nouvelle inscription est signalée par e-mail (SMTP de l'API) à TESTER_NOTIFY_EMAIL.
// L'admin les liste et marque ceux qu'il a ajoutés dans la Play Console.

const SITE_API_KEY = process.env.SITE_API_KEY ?? '';
const SEATS = Math.max(1, Number(process.env.TESTER_SEATS ?? 20) || 20);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DEVICES = ['phone', 'tablet'] as const;
const STATUSES = ['new', 'invited', 'removed'] as const;
const NOTIFY_TO = process.env.TESTER_NOTIFY_EMAIL || 'contact@bibliae.app';
const DEVICE_LABEL: Record<string, string> = { phone: 'Téléphone', tablet: 'Tablette' };

/** Appel du site, reconnu à sa clé partagée. */
async function requireSite(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const given = Buffer.from(String(req.headers['x-site-key'] ?? ''));
  const key = Buffer.from(SITE_API_KEY);
  if (!SITE_API_KEY || given.length !== key.length || !timingSafeEqual(given, key)) {
    await reply.code(401).send({ error: 'Clé du site invalide.' });
  }
}

async function taken(): Promise<number> {
  const { rows } = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM testers WHERE status <> 'removed'");
  return rows[0].n;
}

export async function testerRoutes(app: FastifyInstance): Promise<void> {
  if (!SITE_API_KEY) app.log.warn('SITE_API_KEY manquante : inscriptions des testeurs refusées');
  const site = { preHandler: requireSite, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } };

  /** Places du test : { seats, taken }. */
  app.get('/testers/seats', site, async () => ({ seats: SEATS, taken: await taken() }));

  /**
   * Inscription. Une adresse déjà inscrite répond ok (already: true) sans rien changer,
   * sauf si elle avait été retirée : elle reprend alors une place, s'il en reste.
   */
  app.post('/testers', site, async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = typeof body.firstName === 'string' ? body.firstName.trim().slice(0, 100) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const device = DEVICES.includes(body.device as (typeof DEVICES)[number]) ? (body.device as string) : 'phone';
    if (!name) return reply.code(422).send({ error: 'name' });
    if (!EMAIL_RE.test(email) || email.length > 254) return reply.code(422).send({ error: 'email' });

    const client = await db.connect();
    try {
      await client.query('BEGIN');
      // Une inscription à la fois : le compte des places reste juste
      await client.query('SELECT pg_advisory_xact_lock(727015)');
      const { rows } = await client.query<{ id: string; status: string }>('SELECT id, status FROM testers WHERE lower(email) = $1', [email]);
      const prev = rows[0];
      if (prev && prev.status !== 'removed') {
        await client.query('COMMIT');
        return { ok: true, already: true, seats: SEATS, taken: await taken() };
      }
      const { rows: count } = await client.query<{ n: number }>("SELECT count(*)::int AS n FROM testers WHERE status <> 'removed'");
      if (count[0].n >= SEATS) {
        await client.query('ROLLBACK');
        return reply.code(409).send({ error: 'full', seats: SEATS, taken: count[0].n });
      }
      if (prev) {
        await client.query("UPDATE testers SET first_name = $2, device = $3, status = 'new', created_at = now(), invited_at = NULL WHERE id = $1", [prev.id, name, device]);
      } else {
        await client.query('INSERT INTO testers (first_name, email, device) VALUES ($1, $2, $3)', [name, email, device]);
      }
      await client.query('COMMIT');
      const now = count[0].n + 1;
      // Alerte pour l'équipe, sans faire attendre le site : un échec n'annule pas l'inscription
      const date = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'long', timeStyle: 'short' });
      void sendNotice(
        NOTIFY_TO,
        `[Bibliae] Nouveau testeur Android (${now}/${SEATS}) : ${name}`,
        `Prénom : ${name}\nE-mail du compte Google : ${email}\nAppareil : ${DEVICE_LABEL[device]}\nInscrit le ${date}\n\n` +
          `À ajouter à la liste des testeurs (Play Console › Test fermé), puis lui envoyer le lien du test.\n`,
        email
      ).catch((err) => req.log.error({ err }, 'e-mail « nouveau testeur » non envoyé'));
      return { ok: true, already: false, seats: SEATS, taken: now };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  });

  /** Liste pour l'admin, les plus récents d'abord. */
  app.get('/admin/testers', { preHandler: requireAdmin }, async () => {
    const { rows } = await db.query(
      `SELECT id, first_name AS "firstName", email, device, status, created_at AS "createdAt", invited_at AS "invitedAt"
         FROM testers ORDER BY created_at DESC`
    );
    return { seats: SEATS, taken: rows.filter((r) => r.status !== 'removed').length, testers: rows };
  });

  /** Statut d'un testeur : 'invited' (ajouté dans la Play Console), 'removed' (libère sa place) ou 'new'. */
  app.put('/admin/testers/:id', { preHandler: requireAdmin }, async (req, reply) => {
    const id = Number((req.params as { id: string }).id);
    const status = (req.body as { status?: string } | null)?.status;
    if (!Number.isInteger(id) || !STATUSES.includes(status as (typeof STATUSES)[number])) {
      return reply.code(400).send({ error: 'Statut invalide.' });
    }
    const { rowCount } = await db.query(
      `UPDATE testers SET status = $2, invited_at = CASE WHEN $2 = 'invited' THEN coalesce(invited_at, now()) ELSE invited_at END WHERE id = $1`,
      [id, status]
    );
    if (!rowCount) return reply.code(404).send({ error: 'Testeur introuvable.' });
    return { ok: true };
  });
}
