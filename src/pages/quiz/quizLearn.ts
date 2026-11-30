import { Preferences } from '@capacitor/preferences';

// « Apprendre » : entraînement par thème et carnet de révision, sans classement.
// Le serveur sert les séances (questions et réponses) ; le niveau, les erreurs à
// revoir et la réussite par thème restent sur l'appareil, pour chaque compte.

export type LearnLevel = 'debutant' | 'fidele' | 'erudit';

export const LEVELS: { key: LearnLevel; glyph: string; label: string; desc: string }[] = [
  { key: 'debutant', glyph: 'I', label: 'Débutant', desc: '3 choix · 30 s' },
  { key: 'fidele', glyph: 'II', label: 'Fidèle', desc: '4 choix · 20 s' },
  { key: 'erudit', glyph: 'III', label: 'Érudit', desc: 'Difficile · 12 s' }
];

export interface LearnTheme {
  key: string;
  title: string;
  desc: string;
  /** Fond du vitrail de la tuile. */
  bg: string;
  /** Pas encore de questions : tuile grisée « Bientôt ». */
  soon?: boolean;
}

export const THEMES: LearnTheme[] = [
  { key: 'gen', title: 'Évangiles', desc: 'La vie de Jésus', bg: 'linear-gradient(160deg, #7a2a2e, #4a1418)' },
  { key: 'pat', title: 'Patriarches', desc: 'Adam, Noé, Abraham, Jacob', bg: 'linear-gradient(160deg, #b5892e, #7a5a1a)' },
  { key: 'moi', title: 'Moïse et l’Exode', desc: 'La sortie d’Égypte, la Loi', bg: 'linear-gradient(160deg, #2e5585, #1b2640)' },
  { key: 'roi', title: 'Juges et Rois', desc: 'Samson, Ruth, David, Salomon', bg: 'linear-gradient(160deg, #24406b, #141c30)' },
  { key: 'pro', title: 'Prophètes', desc: 'Élie, Isaïe, Daniel, Jonas', bg: 'linear-gradient(160deg, #6b1e23, #2a0f12)' },
  { key: 'sag', title: 'Psaumes et Sagesse', desc: 'Psaumes, Proverbes, Job', bg: 'linear-gradient(160deg, #4b6a8f, #24406b)' },
  { key: 'apo', title: 'Apôtres', desc: 'Actes, lettres, Apocalypse', bg: 'linear-gradient(160deg, #8a5a2e, #4a2a14)' },
  { key: 'saints', title: 'Saints', desc: 'Vies des saints', bg: 'linear-gradient(160deg, #5e5547, #3a342a)', soon: true },
  { key: 'sacr', title: 'Sacrements', desc: 'Les sept sacrements', bg: 'linear-gradient(160deg, #5e5547, #3a342a)', soon: true }
];

export const themeTitle = (key: string) => THEMES.find((t) => t.key === key)?.title ?? '';

/** Question à choix gardée dans le carnet : de quoi la reposer telle quelle. */
export interface LearnItem {
  q: string;
  choices: string[];
  /** Bonne proposition (texte, l'ordre des propositions change à chaque révision). */
  good: string;
  /** Texte affiché après la réponse (« Vrai. … », ou la bonne réponse). */
  answer: string;
  ref: string;
  /** Thème d'entraînement ; vide pour une question du quiz du jour. */
  theme: string;
}

export interface CarnetEntry {
  item: LearnItem;
  /** Case de révision : 0 (revient dans 1 jour) à 3 (dans 21 jours). */
  box: number;
  /** Instant (ms) où la question est à revoir. */
  due: number;
  added: number;
}

export interface LearnState {
  level: LearnLevel;
  /** Questions ratées à revoir, par énoncé. */
  carnet: Record<string, CarnetEntry>;
  /** Réussite par thème d'entraînement. */
  stats: Record<string, { seen: number; ok: number }>;
}

export const EMPTY_LEARN: LearnState = { level: 'fidele', carnet: {}, stats: {} };

/** Jours avant de revoir une question, selon sa case. */
export const BOX_DAYS = [1, 3, 7, 21];
export const DAY_MS = 86_400_000;
/** Questions par séance de révision. */
export const REVIEW_SIZE = 10;
export const REVIEW_TIME_S = 30;

/**
 * Réponse à une question à choix. Une erreur la (re)met dans le carnet, à revoir
 * demain. En révision, une bonne réponse la fait passer à la case suivante
 * (3, 7 puis 21 jours) ; juste à la dernière, elle est acquise et sort du carnet.
 */
export function recordAnswer(
  state: LearnState,
  item: LearnItem,
  ok: boolean,
  { review, now }: { review: boolean; now: number }
): { state: LearnState; mastered: boolean } {
  const cur = state.carnet[item.q];
  if (!ok) {
    const entry: CarnetEntry = { item, box: 0, due: now + BOX_DAYS[0] * DAY_MS, added: cur?.added ?? now };
    return { state: { ...state, carnet: { ...state.carnet, [item.q]: entry } }, mastered: false };
  }
  if (!cur || !review) return { state, mastered: false };
  const carnet = { ...state.carnet };
  const box = cur.box + 1;
  if (box >= BOX_DAYS.length) {
    delete carnet[item.q];
    return { state: { ...state, carnet }, mastered: true };
  }
  carnet[item.q] = { ...cur, box, due: now + BOX_DAYS[box] * DAY_MS };
  return { state: { ...state, carnet }, mastered: false };
}

/** Compte une réponse dans la réussite d'un thème. */
export function countThemeAnswer(state: LearnState, theme: string, ok: boolean): LearnState {
  const s = state.stats[theme] ?? { seen: 0, ok: 0 };
  return { ...state, stats: { ...state.stats, [theme]: { seen: s.seen + 1, ok: s.ok + (ok ? 1 : 0) } } };
}

export const carnetEntries = (state: LearnState) => Object.values(state.carnet).sort((a, b) => a.due - b.due);
export const dueEntries = (state: LearnState, now: number) => carnetEntries(state).filter((e) => e.due <= now);

/** Séance de révision : les questions les plus en retard d'abord, propositions remélangées. */
export function reviewItems(state: LearnState, now: number, random: () => number = Math.random): LearnItem[] {
  return dueEntries(state, now)
    .slice(0, REVIEW_SIZE)
    .map((e) => {
      const choices = [...e.item.choices];
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      return { ...e.item, choices };
    });
}

/** « À revoir », « Demain », « Dans 5 jours ». */
export function dueLabel(due: number, now: number): string {
  if (due <= now) return 'À revoir';
  const days = Math.max(1, Math.round((due - now) / DAY_MS));
  return days === 1 ? 'Demain' : `Dans ${days} jours`;
}

// --- Stockage sur l'appareil, par compte -------------------------------------

const storeKey = (userId: number) => `bibliae.quiz.learn.${userId}`;

const isLevel = (v: unknown): v is LearnLevel => v === 'debutant' || v === 'fidele' || v === 'erudit';

export async function loadLearn(userId: number): Promise<LearnState> {
  try {
    const { value } = await Preferences.get({ key: storeKey(userId) });
    if (!value) return EMPTY_LEARN;
    const raw = JSON.parse(value) as Partial<LearnState>;
    return {
      level: isLevel(raw.level) ? raw.level : EMPTY_LEARN.level,
      carnet: raw.carnet && typeof raw.carnet === 'object' ? raw.carnet : {},
      stats: raw.stats && typeof raw.stats === 'object' ? raw.stats : {}
    };
  } catch {
    return EMPTY_LEARN;
  }
}

export async function saveLearn(userId: number, state: LearnState): Promise<void> {
  try {
    await Preferences.set({ key: storeKey(userId), value: JSON.stringify(state) });
  } catch {
    // Stockage indisponible : la séance continue, rien n'est gardé.
  }
}

export async function clearLearn(userId: number): Promise<void> {
  await Preferences.remove({ key: storeKey(userId) }).catch(() => {});
}
