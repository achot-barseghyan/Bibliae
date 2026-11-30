import { readFile, readdir } from 'node:fs/promises';
import pg from 'pg';
import type { OpenPoolQuestion, PoolQuestion } from './quiz.ts';

// Les colonnes DATE restent des chaînes AAAA-MM-JJ (pas de décalage de fuseau).
pg.types.setTypeParser(1082, (value) => value);

export const db = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX ?? 10)
});

const SQL_DIR = new URL('../sql/', import.meta.url);
const QUESTIONS_FILE = new URL('../data/questions.json', import.meta.url);
const OPEN_QUESTIONS_FILE = new URL('../data/open-questions.json', import.meta.url);

/** Applique, dans l'ordre, les fichiers sql/NNN_*.sql pas encore passés. */
export async function migrate(): Promise<void> {
  const client = await db.connect();
  try {
    await client.query('SELECT pg_advisory_lock(727001)');
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())'
    );
    const done = new Set((await client.query<{ name: string }>('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
    const files = (await readdir(SQL_DIR)).filter((f) => /^\d+_.*\.sql$/.test(f)).sort();
    for (const file of files) {
      if (done.has(file)) continue;
      const sql = await readFile(new URL(file, SQL_DIR), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock(727001)').catch(() => {});
    client.release();
  }
}

/**
 * Recopie data/questions.json dans la table questions (id = rang dans le
 * fichier). Les questions retirées du fichier sont désactivées, pas effacées :
 * les tirages passés les citent encore.
 */
export async function syncQuestions(): Promise<number> {
  const pool = JSON.parse(await readFile(QUESTIONS_FILE, 'utf8')) as PoolQuestion[];
  const ids = pool.map((_, i) => i);
  await db.query(
    `INSERT INTO questions (id, text, answer, ref, kind, wrong, theme, level, active)
     SELECT *, true FROM unnest($1::int[], $2::text[], $3::text[], $4::text[], $5::text[], $6::jsonb[], $7::text[], $8::smallint[])
     ON CONFLICT (id) DO UPDATE
       SET text = EXCLUDED.text, answer = EXCLUDED.answer, ref = EXCLUDED.ref, kind = EXCLUDED.kind,
           wrong = EXCLUDED.wrong, theme = EXCLUDED.theme, level = EXCLUDED.level, active = true`,
    [
      ids,
      pool.map((p) => p.q),
      pool.map((p) => p.a),
      pool.map((p) => p.ref),
      pool.map((p) => p.t),
      pool.map((p) => JSON.stringify(p.wrong ?? [])),
      pool.map((p) => p.theme ?? ''),
      pool.map((p) => ([1, 2, 3].includes(p.level ?? 0) ? p.level : 2))
    ]
  );
  await db.query('UPDATE questions SET active = false WHERE id >= $1', [pool.length]);
  return pool.length;
}

/** Recopie data/open-questions.json dans open_questions (même principe que syncQuestions). */
export async function syncOpenQuestions(): Promise<number> {
  const pool = JSON.parse(await readFile(OPEN_QUESTIONS_FILE, 'utf8')) as OpenPoolQuestion[];
  for (const [i, p] of pool.entries()) {
    if (!p.q || !Array.isArray(p.answers) || !p.answers.length) {
      throw new Error(`open-questions.json : question ${i} sans énoncé ou sans réponse`);
    }
  }
  await db.query(
    `INSERT INTO open_questions (id, text, pre, post, answers, ref, active)
     SELECT *, true FROM unnest($1::int[], $2::text[], $3::text[], $4::text[], $5::jsonb[], $6::text[])
     ON CONFLICT (id) DO UPDATE
       SET text = EXCLUDED.text, pre = EXCLUDED.pre, post = EXCLUDED.post, answers = EXCLUDED.answers,
           ref = EXCLUDED.ref, active = true`,
    [
      pool.map((_, i) => i),
      pool.map((p) => p.q),
      pool.map((p) => p.pre ?? ''),
      pool.map((p) => p.post ?? ''),
      pool.map((p) => JSON.stringify(p.answers)),
      pool.map((p) => p.ref ?? '')
    ]
  );
  await db.query('UPDATE open_questions SET active = false WHERE id >= $1', [pool.length]);
  return pool.length;
}
