import { gzipSync } from 'node:zlib';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import { requireAdmin } from './auth.ts';
import { contentSha, serializeContent } from './content.ts';
import { db } from './db.ts';

// Contenu éditorial de l'app (accueil, figures, prières…), stocké en base
// (table content_files). L'app le lit sur GET /content/:name ; le back-office le
// modifie avec un compte administrateur du quiz. Chaque enregistrement laisse une
// ligne dans content_revisions, au pseudo de l'admin.
//
// Le dépôt GitHub bibliae-content, qui servait ce contenu avant, joue deux rôles
// de transition :
//  - au démarrage, tout fichier absent de la base y est importé (CONTENT_SEED_URL) ;
//  - si GITHUB_TOKEN est défini, chaque enregistrement y est aussi recopié, pour les
//    versions de l'app déjà installées qui lisent encore GitHub.

/** Fichiers attendus par l'app (src/config/remoteContent.ts). */
export const CONTENT_FILES = [
  'accueil.json',
  'figures.json',
  'figure-details.json',
  'prayers.json',
  'saints.json',
  'rosary.json',
  'councils.json',
  'catechisme.json',
  'app-version.json'
] as const;

const SEED_URL = (process.env.CONTENT_SEED_URL ?? 'https://raw.githubusercontent.com/achot-barseghyan/bibliae-content/main').replace(/\/+$/, '');
const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? '';
const CONTENT_REPO = process.env.CONTENT_REPO || 'achot-barseghyan/bibliae-content';
const CONTENT_BRANCH = process.env.CONTENT_BRANCH || 'main';
const COMMIT_EMAIL = process.env.CONTENT_COMMIT_EMAIL || 'no-reply@bibliae.app';

/** Seuls des noms simples en .json : pas de dossier, pas de « .. ». */
const FILE_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/;
const SHA_RE = /^[0-9a-f]{40}$/;
/** figure-details.json pèse déjà ~850 Ko. */
const MAX_BODY = 10 * 1024 * 1024;

/** Importe depuis GitHub les fichiers encore absents de la base. Ne lève jamais. */
export async function seedContent(log: FastifyBaseLogger): Promise<void> {
  if (!SEED_URL) return;
  const { rows } = await db.query<{ name: string }>('SELECT name FROM content_files');
  const present = new Set(rows.map((r) => r.name));
  for (const name of CONTENT_FILES) {
    if (present.has(name)) continue;
    try {
      const res = await fetch(`${SEED_URL}/${name}`, { signal: AbortSignal.timeout(15000) });
      if (res.status === 404) continue; // fichier facultatif (catechisme.json par ex.)
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = serializeContent(JSON.parse(await res.text()));
      const sha = contentSha(body);
      await db.query(
        `WITH f AS (
           INSERT INTO content_files (name, body, sha) VALUES ($1, $2, $3)
           ON CONFLICT (name) DO NOTHING RETURNING name
         )
         INSERT INTO content_revisions (name, body, sha, message, author_name)
         SELECT name, $2, $3, 'Import initial depuis GitHub', 'Import' FROM f`,
        [name, body, sha]
      );
      log.info({ file: name }, 'contenu importé depuis GitHub');
    } catch (err) {
      log.warn({ file: name, err: (err as Error).message }, 'import du contenu impossible');
    }
  }
}

// --- Miroir GitHub (transition) ----------------------------------------------

async function mirrorToGitHub(name: string, body: string, message: string, authorName: string, log: FastifyBaseLogger) {
  if (!GITHUB_TOKEN) return;
  const api = `https://api.github.com/repos/${CONTENT_REPO}/contents/${name}`;
  const headers = {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'bibliae-quiz-api'
  };
  try {
    const meta = await fetch(`${api}?ref=${encodeURIComponent(CONTENT_BRANCH)}`, { headers });
    if (!meta.ok && meta.status !== 404) throw new Error(`lecture : HTTP ${meta.status}`);
    const sha = meta.ok ? ((await meta.json()) as { sha?: string }).sha : undefined;
    const author = { name: authorName, email: COMMIT_EMAIL };
    const res = await fetch(api, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: Buffer.from(body, 'utf8').toString('base64'),
        sha,
        branch: CONTENT_BRANCH,
        author,
        committer: author
      })
    });
    if (!res.ok) throw new Error(`écriture : HTTP ${res.status}`);
  } catch (err) {
    log.warn({ file: name, err: (err as Error).message }, 'recopie sur GitHub impossible');
  }
}

// --- Routes ------------------------------------------------------------------

/** Réponse publique prête à servir, par fichier ; recalculée quand le sha change. */
const servable = new Map<string, { sha: string; raw: Buffer; gz: Buffer }>();

export async function contentRoutes(app: FastifyInstance): Promise<void> {
  /** Lecture par l'app. ETag = sha : l'app renvoie If-None-Match et reçoit 304 si rien n'a changé. */
  app.get('/content/:name', async (req, reply) => {
    const { name } = req.params as { name: string };
    if (!FILE_RE.test(name)) return reply.code(404).send({ error: 'Fichier inconnu.' });
    const { rows } = await db.query<{ sha: string }>('SELECT sha FROM content_files WHERE name = $1', [name]);
    if (!rows[0]) return reply.code(404).send({ error: 'Fichier inconnu.' });
    const { sha } = rows[0];
    const etag = `"${sha}"`;
    reply.header('ETag', etag).header('Cache-Control', 'no-cache').header('Vary', 'Accept-Encoding');

    const inm = req.headers['if-none-match'];
    if (inm && inm.split(',').some((t) => t.trim().replace(/^W\//, '') === etag)) return reply.code(304).send();

    let entry = servable.get(name);
    if (entry?.sha !== sha) {
      const r = await db.query<{ body: string; sha: string }>('SELECT body, sha FROM content_files WHERE name = $1', [name]);
      if (!r.rows[0]) return reply.code(404).send({ error: 'Fichier inconnu.' });
      const raw = Buffer.from(r.rows[0].body, 'utf8');
      entry = { sha: r.rows[0].sha, raw, gz: gzipSync(raw) };
      servable.set(name, entry);
    }
    reply.type('application/json; charset=utf-8');
    if (/\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      return reply.header('Content-Encoding', 'gzip').send(entry.gz);
    }
    return reply.send(entry.raw);
  });

  const preHandler = [requireAdmin];

  /** Liste des fichiers (forme héritée du dépôt GitHub : repo/branch/files). */
  app.get('/admin/content/files', { preHandler }, async () => {
    const { rows } = await db.query<{ name: string }>('SELECT name FROM content_files ORDER BY name');
    return { repo: 'Base Bibliae', branch: 'production', files: rows.map((r) => ({ name: r.name, path: r.name })) };
  });

  /** Contenu d'un fichier (JSON décodé) et son sha, à renvoyer à l'enregistrement. */
  app.get('/admin/content/files/:name', { preHandler }, async (req, reply) => {
    const { name } = req.params as { name: string };
    if (!FILE_RE.test(name)) return reply.code(400).send({ error: 'Nom de fichier invalide.' });
    const { rows } = await db.query<{ body: string; sha: string }>('SELECT body, sha FROM content_files WHERE name = $1', [name]);
    if (!rows[0]) return reply.code(404).send({ error: 'Fichier introuvable.' });
    return { sha: rows[0].sha, content: JSON.parse(rows[0].body) };
  });

  /** Enregistre un fichier, refusé si quelqu'un l'a modifié depuis sa lecture (sha). */
  app.put('/admin/content/files/:name', { preHandler, bodyLimit: MAX_BODY }, async (req, reply) => {
    const { name } = req.params as { name: string };
    if (!FILE_RE.test(name)) return reply.code(400).send({ error: 'Nom de fichier invalide.' });
    const input = (req.body ?? {}) as { content?: unknown; sha?: unknown; message?: unknown };
    if (typeof input.sha !== 'string' || !SHA_RE.test(input.sha)) return reply.code(400).send({ error: 'sha manquant.' });
    if (input.content === undefined) return reply.code(400).send({ error: 'Contenu manquant.' });
    const message = (typeof input.message === 'string' ? input.message.trim() : '').slice(0, 200) || `Mise à jour de ${name}`;

    const body = serializeContent(input.content);
    const sha = contentSha(body);
    // Rien n'a changé : pas de nouvelle révision (le sha envoyé est celui du même contenu).
    if (sha === input.sha) {
      const same = await db.query('SELECT 1 FROM content_files WHERE name = $1 AND sha = $2', [name, sha]);
      if (same.rowCount) return { sha };
    }
    const { rows: who } = await db.query<{ pseudo: string }>('SELECT pseudo FROM users WHERE id = $1', [req.userId]);
    const authorName = who[0]?.pseudo ?? 'Back-office';

    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const upd = await client.query(
        `UPDATE content_files SET body = $2, sha = $3, updated_at = now(), updated_by = $4
         WHERE name = $1 AND sha = $5`,
        [name, body, sha, req.userId, input.sha]
      );
      if (upd.rowCount === 0) {
        await client.query('ROLLBACK');
        const exists = await db.query('SELECT 1 FROM content_files WHERE name = $1', [name]);
        return exists.rowCount
          ? reply.code(409).send({ error: 'Ce fichier a été modifié entre-temps. Recharge la page puis refais ta modification.' })
          : reply.code(404).send({ error: 'Fichier introuvable.' });
      }
      await client.query(
        'INSERT INTO content_revisions (name, body, sha, message, author_id, author_name) VALUES ($1, $2, $3, $4, $5, $6)',
        [name, body, sha, message, req.userId, authorName]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }

    req.log.info({ file: name, admin: req.userId }, 'fichier de contenu publié');
    void mirrorToGitHub(name, body, message, authorName, req.log);
    return { sha };
  });

  /** Derniers enregistrements, tous fichiers ou d'un fichier (`?path=`). Forme héritée des commits GitHub. */
  app.get('/admin/content/commits', { preHandler }, async (req, reply) => {
    const q = req.query as { path?: string; perPage?: string };
    const limit = Math.min(30, Math.max(1, Number(q.perPage) || 8));
    if (q.path && !FILE_RE.test(q.path)) return reply.code(400).send({ error: 'Nom de fichier invalide.' });
    const { rows } = await db.query<{ id: string; message: string; author_name: string; created_at: Date }>(
      `SELECT id, message, author_name, created_at FROM content_revisions
       WHERE $1::text IS NULL OR name = $1 ORDER BY created_at DESC, id DESC LIMIT $2`,
      [q.path ?? null, limit]
    );
    return {
      commits: rows.map((r) => ({
        sha: String(r.id),
        message: r.message,
        authorName: r.author_name,
        date: r.created_at.toISOString()
      }))
    };
  });
}
