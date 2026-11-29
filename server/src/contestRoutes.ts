import type { FastifyInstance } from 'fastify';
import { requireAdmin } from './auth.ts';
import { db } from './db.ts';
import { monthOf, quizDay, secondsUntilMonth, secondsUntilMonthEnd } from './quiz.ts';

// Concours du mois : le 1er du classement mensuel gagne le lot. La configuration
// vit en base (table contests) et se modifie par les routes /admin, réservées aux
// comptes administrateurs (users.is_admin) depuis la page « Admin concours » de
// l'app. L'app la relit à chaque ouverture, sans mise à jour sur les stores.

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

interface ContestRow {
  month: string;
  enabled: boolean;
  title: string;
  short: string;
  description: string;
  alt: string;
  value: string;
  rules: string;
  has_image: boolean;
  updated_at: Date;
}

const CONTEST_COLUMNS =
  'month, enabled, title, short, description, alt, value, rules, image IS NOT NULL AS has_image, updated_at';

const splitRules = (rules: string) =>
  rules
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean);

const imageUrl = (row: ContestRow) =>
  row.has_image ? `/quiz/contest/${row.month}/image?v=${row.updated_at.getTime()}` : null;

/** Ce que l'app affiche : jamais la valeur du lot seule, seulement le règlement. */
function publicContest(row: ContestRow) {
  return {
    month: row.month,
    title: row.title,
    short: row.short,
    desc: row.description,
    alt: row.alt,
    rules: splitRules(row.rules),
    imageUrl: imageUrl(row)
  };
}

function adminContest(row: ContestRow) {
  return { ...publicContest(row), enabled: row.enabled, value: row.value, rules: row.rules, updatedAt: row.updated_at };
}

/** « data:image/jpeg;base64,… » → octets et type, ou un message d'erreur. */
function decodeImage(dataUrl: string): { bytes: Buffer; type: string } | string {
  const m = /^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
  if (!m || !(IMAGE_TYPES as readonly string[]).includes(m[1])) return 'La photo doit être une image JPEG, PNG ou WebP.';
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_IMAGE_BYTES) return 'La photo dépasse 2 Mo.';
  return { bytes, type: m[1] };
}

export async function contestRoutes(app: FastifyInstance): Promise<void> {
  /**
   * Concours du mois en cours (null s'il n'y en a pas) et temps restant, plus le
   * prochain concours programmé (null s'il n'y en a pas) et le temps avant son début.
   */
  app.get('/quiz/contest', async () => {
    const month = monthOf(quizDay());
    const { rows } = await db.query<ContestRow>(
      `SELECT ${CONTEST_COLUMNS} FROM contests WHERE month >= $1 AND enabled ORDER BY month LIMIT 2`,
      [month]
    );
    const current = rows.find((r) => r.month === month);
    const next = rows.find((r) => r.month > month);
    return {
      month,
      secondsLeft: secondsUntilMonthEnd(),
      contest: current ? publicContest(current) : null,
      next: next ? publicContest(next) : null,
      nextStartsIn: next ? secondsUntilMonth(next.month) : 0
    };
  });

  /** Photo du lot. L'URL change avec chaque modification (?v=), d'où le long cache. */
  app.get('/quiz/contest/:month/image', async (req, reply) => {
    const { month } = req.params as { month: string };
    if (!MONTH_RE.test(month)) return reply.code(404).send({ error: 'Image introuvable.' });
    const { rows } = await db.query<{ image: Buffer | null; image_type: string | null }>(
      'SELECT image, image_type FROM contests WHERE month = $1',
      [month]
    );
    const row = rows[0];
    if (!row?.image || !row.image_type) return reply.code(404).send({ error: 'Image introuvable.' });
    return reply
      .header('Content-Type', row.image_type)
      .header('Cache-Control', 'public, max-age=31536000, immutable')
      .send(row.image);
  });

  /** Calendrier des concours (sans les photos). */
  app.get('/admin/contests', { preHandler: requireAdmin }, async () => {
    const { rows } = await db.query<ContestRow>(`SELECT ${CONTEST_COLUMNS} FROM contests ORDER BY month`);
    return { contests: rows.map(adminContest) };
  });

  /**
   * Crée ou modifie le concours d'un mois. `image` : data URL pour une nouvelle
   * photo, null pour la retirer, absente pour garder l'actuelle.
   */
  app.put('/admin/contests/:month', { preHandler: requireAdmin, bodyLimit: 3 * 1024 * 1024 }, async (req, reply) => {
    const { month } = req.params as { month: string };
    if (!MONTH_RE.test(month)) return reply.code(400).send({ error: 'Mois invalide (AAAA-MM).' });
    const body = (req.body ?? {}) as Record<string, unknown>;
    const text = (k: string, max: number) => (typeof body[k] === 'string' ? (body[k] as string).trim().slice(0, max) : '');
    const entry = {
      enabled: body.enabled !== false,
      title: text('title', 120),
      short: text('short', 60),
      description: text('desc', 200),
      alt: text('alt', 200),
      value: text('value', 40),
      rules: text('rules', 4000)
    };

    let image: { bytes: Buffer; type: string } | null | undefined;
    if (body.image === null) image = null;
    else if (typeof body.image === 'string') {
      const decoded = decodeImage(body.image);
      if (typeof decoded === 'string') return reply.code(400).send({ error: decoded });
      image = decoded;
    }

    if (entry.enabled) {
      const missing: string[] = [];
      if (!entry.title) missing.push('le nom du lot');
      if (!entry.short) missing.push('le nom court');
      if (!entry.rules) missing.push('le règlement');
      if (image === null) missing.push('la photo du lot');
      else if (image === undefined) {
        const { rows } = await db.query('SELECT 1 FROM contests WHERE month = $1 AND image IS NOT NULL', [month]);
        if (!rows[0]) missing.push('la photo du lot');
      }
      if (missing.length) return reply.code(400).send({ error: `Impossible de publier : il manque ${missing.join(', ')}.` });
    }

    const keepImage = image === undefined;
    const { rows } = await db.query<ContestRow>(
      `INSERT INTO contests (month, enabled, title, short, description, alt, value, rules, image, image_type, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now())
       ON CONFLICT (month) DO UPDATE SET
         enabled = EXCLUDED.enabled, title = EXCLUDED.title, short = EXCLUDED.short,
         description = EXCLUDED.description, alt = EXCLUDED.alt, value = EXCLUDED.value, rules = EXCLUDED.rules,
         image = CASE WHEN $11 THEN contests.image ELSE EXCLUDED.image END,
         image_type = CASE WHEN $11 THEN contests.image_type ELSE EXCLUDED.image_type END,
         updated_at = now()
       RETURNING ${CONTEST_COLUMNS}`,
      [
        month,
        entry.enabled,
        entry.title,
        entry.short,
        entry.description,
        entry.alt,
        entry.value,
        entry.rules,
        image ? image.bytes : null,
        image ? image.type : null,
        keepImage
      ]
    );
    return { contest: adminContest(rows[0]) };
  });

  app.delete('/admin/contests/:month', { preHandler: requireAdmin }, async (req, reply) => {
    const { month } = req.params as { month: string };
    if (!MONTH_RE.test(month)) return reply.code(400).send({ error: 'Mois invalide (AAAA-MM).' });
    await db.query('DELETE FROM contests WHERE month = $1', [month]);
    return { deleted: true };
  });
}
