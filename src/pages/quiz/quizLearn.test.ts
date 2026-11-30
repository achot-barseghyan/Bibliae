import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({ Preferences: { get: vi.fn(), set: vi.fn(), remove: vi.fn() } }));

import {
  BOX_DAYS,
  DAY_MS,
  EMPTY_LEARN,
  countThemeAnswer,
  dueEntries,
  dueLabel,
  recordAnswer,
  reviewItems,
  type LearnItem
} from './quizLearn';
import { parseQuizRef, passagePath } from './quizRef';
import bank from '../../../server/data/questions.json';

const item = (q: string): LearnItem => ({ q, choices: ['A', 'B', 'C'], good: 'B', answer: 'B', ref: 'Gn 1, 1', theme: 'pat' });
const T0 = Date.UTC(2026, 10, 30, 9);

describe('carnet de révision', () => {
  it('une erreur range la question, à revoir le lendemain', () => {
    const { state } = recordAnswer(EMPTY_LEARN, item('Q1'), false, { review: false, now: T0 });
    expect(state.carnet.Q1.box).toBe(0);
    expect(state.carnet.Q1.due).toBe(T0 + DAY_MS);
    expect(dueEntries(state, T0)).toHaveLength(0);
    expect(dueEntries(state, T0 + DAY_MS)).toHaveLength(1);
  });

  it('une bonne réponse hors révision ne change rien', () => {
    const first = recordAnswer(EMPTY_LEARN, item('Q1'), false, { review: false, now: T0 }).state;
    expect(recordAnswer(first, item('Q1'), true, { review: false, now: T0 + DAY_MS }).state).toBe(first);
    expect(recordAnswer(EMPTY_LEARN, item('Q2'), true, { review: true, now: T0 }).state).toBe(EMPTY_LEARN);
  });

  it('juste à chaque rappel (3, 7, 21 jours), la question est acquise', () => {
    let state = recordAnswer(EMPTY_LEARN, item('Q1'), false, { review: false, now: T0 }).state;
    let now = T0;
    for (const days of BOX_DAYS.slice(1)) {
      now = state.carnet.Q1.due;
      const r = recordAnswer(state, item('Q1'), true, { review: true, now });
      expect(r.mastered).toBe(false);
      state = r.state;
      expect(state.carnet.Q1.due).toBe(now + days * DAY_MS);
    }
    const last = recordAnswer(state, item('Q1'), true, { review: true, now: state.carnet.Q1.due });
    expect(last.mastered).toBe(true);
    expect(last.state.carnet.Q1).toBeUndefined();
  });

  it('une erreur en révision renvoie la question à la première case', () => {
    let state = recordAnswer(EMPTY_LEARN, item('Q1'), false, { review: false, now: T0 }).state;
    state = recordAnswer(state, item('Q1'), true, { review: true, now: T0 + DAY_MS }).state;
    state = recordAnswer(state, item('Q1'), false, { review: true, now: T0 + 4 * DAY_MS }).state;
    expect(state.carnet.Q1.box).toBe(0);
    expect(state.carnet.Q1.added).toBe(T0);
  });

  it('la révision sert au plus 10 questions, les plus en retard d’abord', () => {
    let state = EMPTY_LEARN;
    for (let i = 0; i < 14; i++) state = recordAnswer(state, item(`Q${i}`), false, { review: false, now: T0 + i }).state;
    const items = reviewItems(state, T0 + 2 * DAY_MS, () => 0.5);
    expect(items).toHaveLength(10);
    expect(items[0].q).toBe('Q0');
    for (const it of items) expect([...it.choices].sort()).toEqual(['A', 'B', 'C']);
  });

  it('réussite par thème et libellés d’échéance', () => {
    const s = countThemeAnswer(countThemeAnswer(EMPTY_LEARN, 'gen', true), 'gen', false);
    expect(s.stats.gen).toEqual({ seen: 2, ok: 1 });
    expect(dueLabel(T0, T0)).toBe('À revoir');
    expect(dueLabel(T0 + DAY_MS, T0)).toBe('Demain');
    expect(dueLabel(T0 + 7 * DAY_MS, T0)).toBe('Dans 7 jours');
  });
});

describe('références de la banque', () => {
  it('lit livre, chapitre et versets', () => {
    expect(parseQuizRef('Gn 34, 13-25')).toEqual({ bookId: 'gn', chapter: 34, from: 13, to: 25, label: 'Genèse 34, 13-25' });
    expect(parseQuizRef('2 R 22, 1')).toMatchObject({ bookId: '2r', chapter: 22, from: 1, to: 1, label: '2 Rois 22, 1' });
    expect(parseQuizRef('Lv 16')).toMatchObject({ bookId: 'lv', chapter: 16, from: null, to: null, label: 'Lévitique 16' });
    expect(parseQuizRef('Ac 1, 1 ; Lc 1, 3')).toMatchObject({ bookId: 'ac', chapter: 1, from: 1 });
    expect(parseQuizRef('He 13, 4')?.bookId).toBe('he');
    expect(parseQuizRef('Phm 16-17')).toMatchObject({ bookId: 'phm', chapter: 1, from: 16, to: 17, label: 'Philémon 1, 16-17' });
    expect(parseQuizRef('Phm 23')).toMatchObject({ chapter: 1, from: 23, to: 23 });
    expect(parseQuizRef('CEC 1213')).toBeNull();
    expect(parseQuizRef('')).toBeNull();
    expect(passagePath(parseQuizRef('Mt 26, 69-74')!)).toBe('/bible/mt/26?v=69-74');
    expect(passagePath(parseQuizRef('Lv 16')!)).toBe('/bible/lv/16');
  });

  it('chaque référence biblique de la banque mène à un passage', () => {
    const notBible = /^(CEC|Joseph|d)\b|^\d/;
    const missed = (bank as { ref: string }[]).map((q) => q.ref).filter((r) => r && !notBible.test(r) && !parseQuizRef(r));
    expect(missed).toEqual([]);
  });
});
