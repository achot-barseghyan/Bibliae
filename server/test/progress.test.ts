import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LEVEL, levelOf, needXp, progressOf, sumXp, xpParts } from '../src/progress.ts';

const cumXp = (n: number) => Array.from({ length: n - 1 }, (_, i) => needXp(i + 1)).reduce((a, b) => a + b, 0);

test('chaque niveau demande 20 XP de plus que le précédent', () => {
  assert.equal(needXp(1), 100);
  assert.equal(needXp(2), 120);
  assert.equal(needXp(49), 1060);
});

test('le niveau se lit sur l’XP cumulée, sans dépasser 50', () => {
  assert.deepEqual(levelOf(0), { level: 1, levelXp: 0, levelNeed: 100 });
  assert.deepEqual(levelOf(99), { level: 1, levelXp: 99, levelNeed: 100 });
  assert.deepEqual(levelOf(100), { level: 2, levelXp: 0, levelNeed: 120 });
  assert.deepEqual(levelOf(cumXp(25) + 30), { level: 25, levelXp: 30, levelNeed: needXp(25) });
  assert.equal(cumXp(MAX_LEVEL), 28420);
  assert.deepEqual(levelOf(cumXp(MAX_LEVEL)), { level: 50, levelXp: 0, levelNeed: 0 });
  assert.deepEqual(levelOf(cumXp(MAX_LEVEL) + 5000), { level: 50, levelXp: 5000, levelNeed: 0 });
  assert.deepEqual(levelOf(-40), { level: 1, levelXp: 0, levelNeed: 100 });
});

test('barème d’une partie : points, partie terminée, série, sans faute', () => {
  assert.deepEqual(xpParts(1845, 14, 1), [
    { key: 'points', xp: 185 },
    { key: 'finished', xp: 20 }
  ]);
  const best = xpParts(2600, 20, 14);
  assert.deepEqual(best, [
    { key: 'points', xp: 260 },
    { key: 'finished', xp: 20 },
    { key: 'streak', xp: 50, days: 14 },
    { key: 'perfect', xp: 100 }
  ]);
  assert.equal(sumXp(best), 430);
  assert.deepEqual(xpParts(0, 0, 3)[2], { key: 'streak', xp: 15, days: 3 });
});

test('le prestige repart de l’XP prise au moment du prestige', () => {
  const total = cumXp(MAX_LEVEL) + 200;
  assert.deepEqual(progressOf(total, 1, total), { prestige: 1, xp: 0, level: 1, levelXp: 0, levelNeed: 100 });
  assert.equal(progressOf(total + cumXp(12), 1, total).level, 12);
  // Un score revu à la baisse après coup ne fait pas passer sous le niveau 1.
  assert.equal(progressOf(total - 300, 1, total).level, 1);
});
