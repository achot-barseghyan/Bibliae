import type { PoolClient } from 'pg';
import { db } from './db.ts';
import { QUESTIONS_PER_DAY } from './quiz.ts';

// Progression du quiz : de l'expérience (XP) gagnée au quiz du jour, des niveaux
// de 1 à 50, puis le prestige (on repart au niveau 1 en gardant un cadre).
// L'XP n'est pas stockée : elle se recalcule à partir des parties terminées, ce
// qui la garde juste quand un signalement confirmé change un score après coup.

export const MAX_LEVEL = 50;

/** XP pour passer du niveau n au niveau n + 1 : 100, puis 20 de plus à chaque niveau. */
export const needXp = (n: number) => 100 + 20 * (n - 1);

/** Barème d'une partie du quiz du jour (le mode Apprendre ne rapporte rien). */
export const XP_RULES = {
  /** 1 XP pour 10 points marqués. */
  pointsPerXp: 10,
  finished: 20,
  streakPerDay: 5,
  streakMaxDays: 10,
  perfect: 100
} as const;

export interface Level {
  level: number;
  /** XP déjà gagnée dans le niveau en cours. */
  levelXp: number;
  /** XP du niveau en cours ; 0 au niveau maximum. */
  levelNeed: number;
}

export function levelOf(xp: number): Level {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (level < MAX_LEVEL && rest >= needXp(level)) {
    rest -= needXp(level);
    level++;
  }
  return { level, levelXp: rest, levelNeed: level >= MAX_LEVEL ? 0 : needXp(level) };
}

export type XpPartKey = 'points' | 'finished' | 'streak' | 'perfect';
export interface XpPart {
  key: XpPartKey;
  xp: number;
  /** Série : nombre de jours d'affilée. */
  days?: number;
}

/** Détail de l'XP d'une partie terminée ; `streak` : jours d'affilée en comptant celui-ci. */
export function xpParts(score: number, correct: number, streak: number): XpPart[] {
  const parts: XpPart[] = [
    { key: 'points', xp: Math.round(Math.max(0, score) / XP_RULES.pointsPerXp) },
    { key: 'finished', xp: XP_RULES.finished }
  ];
  if (streak > 1) parts.push({ key: 'streak', xp: Math.min(streak, XP_RULES.streakMaxDays) * XP_RULES.streakPerDay, days: streak });
  if (correct >= QUESTIONS_PER_DAY) parts.push({ key: 'perfect', xp: XP_RULES.perfect });
  return parts;
}

export const sumXp = (parts: XpPart[]) => parts.reduce((t, p) => t + p.xp, 0);

/**
 * XP totale (depuis l'inscription) de chaque joueur demandé, sur ses parties terminées.
 * Même barème que xpParts : la série d'une partie compte les jours d'affilée qui y mènent.
 */
export async function xpTotals(userIds: (number | string)[], client: PoolClient | typeof db = db): Promise<Map<string, number>> {
  if (!userIds.length) return new Map();
  const R = XP_RULES;
  const { rows } = await client.query<{ user_id: string; xp: number }>(
    `WITH f AS (
       SELECT user_id, day, score, correct,
              day - (row_number() OVER (PARTITION BY user_id ORDER BY day))::int AS run
         FROM attempts
        WHERE finished_at IS NOT NULL AND user_id = ANY($1::bigint[])
     ), s AS (
       SELECT user_id, score, correct, row_number() OVER (PARTITION BY user_id, run ORDER BY day) AS streak FROM f
     )
     SELECT user_id::text AS user_id,
            sum(round(greatest(score, 0) / ${R.pointsPerXp}.0) + ${R.finished}
                + CASE WHEN streak > 1 THEN least(streak, ${R.streakMaxDays}) * ${R.streakPerDay} ELSE 0 END
                + CASE WHEN correct >= ${QUESTIONS_PER_DAY} THEN ${R.perfect} ELSE 0 END)::int AS xp
       FROM s GROUP BY user_id`,
    [userIds.map(String)]
  );
  return new Map(rows.map((r) => [r.user_id, r.xp]));
}

/** Progression vue par le joueur : prestige, niveau et XP depuis le dernier prestige. */
export interface Progress extends Level {
  prestige: number;
  xp: number;
}

/** `total` : XP depuis l'inscription ; `offset` : XP au moment du dernier prestige. */
export function progressOf(total: number, prestige: number, offset: number): Progress {
  const xp = Math.max(0, total - offset);
  return { prestige, xp, ...levelOf(xp) };
}
