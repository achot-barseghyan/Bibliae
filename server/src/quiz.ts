// Logique pure du quiz : tirage quotidien, barème, jour de référence.
// Aucun accès à la base ici, pour pouvoir la tester seule.

export interface PoolQuestion {
  /** Énoncé. */
  q: string;
  /** Bonne réponse (questions à choix) ou explication (vrai/faux, peut être vide). */
  a: string;
  /** Référence biblique, ex. « Lc 1, 33 » (peut être vide). */
  ref: string;
  /**
   * Type de réponse : V / F pour vrai ou faux ; sinon une famille de réponses
   * (s, l, n, w, p, a, b…) dans laquelle on pioche les mauvaises propositions.
   */
  t: string;
  /**
   * Mauvaises réponses rédigées pour cette question (3 attendues). Plausibles,
   * du même registre que la bonne, et fausses dans toutes les traditions.
   * Absentes : on retombe sur des réponses d'autres questions de la même famille.
   */
  wrong?: string[];
  /** Thème d'entraînement (gen, pat, moi, roi, pro, sag, apo) ; absent : hors thèmes. */
  theme?: string;
  /** Difficulté : 1 facile, 2 moyenne, 3 difficile. */
  level?: number;
}

/** Question ouverte : un mot à taper dans une phrase à trou (data/open-questions.json). */
export interface OpenPoolQuestion {
  q: string;
  /** Texte avant le trou (« Joseph d' »), peut être vide. */
  pre: string;
  /** Texte après le trou (« paniers »), peut être vide. */
  post: string;
  /** Réponses acceptées ; la première est celle qu'on affiche. */
  answers: string[];
  ref: string;
}

export interface DrawnQuestion {
  /** Rang de la question dans la banque (questions ou open_questions selon `open`). */
  id: number;
  q: string;
  /** Propositions (vide pour une question ouverte). */
  choices: string[];
  /** Indice de la bonne proposition dans `choices` (-1 pour une question ouverte). */
  good: number;
  /** Texte affiché après la réponse (phrase complète pour une question ouverte). */
  answer: string;
  ref: string;
  /** Question ouverte : réponse tapée, comparée à `accepted`. */
  open?: boolean;
  pre?: string;
  post?: string;
  accepted?: string[];
  /** Autres propositions acceptées après un signalement confirmé (« il y a deux bonnes réponses »). */
  alsoGood?: number[];
  /** Question annulée après un signalement confirmé : elle ne rapporte rien et ne casse pas la série. */
  cancelled?: boolean;
}

/** Réponse enregistrée d'une partie. pick = -1 : temps écoulé ; question ouverte : 0 si un mot a été envoyé. */
export interface StoredAnswer {
  pick: number;
  elapsed: number;
  gain: number;
  /** Question ouverte : mot tapé. */
  text?: string;
}

export const QUESTIONS_PER_DAY = 20;
export const QUESTION_TIME_S = 20;
/** Questions ouvertes : plus de temps, pour taper le mot. */
export const OPEN_QUESTION_TIME_S = 30;
/** Jours de questions ouvertes (0 = dimanche), heure de Paris. */
export const OPEN_DAYS: readonly number[] = [0];

/** Jour (AAAA-MM-JJ) de questions ouvertes ? */
export const isOpenDay = (day: string): boolean => OPEN_DAYS.includes(new Date(`${day}T12:00:00Z`).getUTCDay());

/** Chrono d'une question tirée. */
export const timeLimitOf = (q: Pick<DrawnQuestion, 'open'>): number => (q.open ? OPEN_QUESTION_TIME_S : QUESTION_TIME_S);

/** Phrase complète d'une question ouverte : « Joseph d'Arimathie », « 12 paniers », « Jésus pleura. ». */
export function openPhrase(pre: string, word: string, post: string): string {
  const head = pre ? pre + (/['’-]$/.test(pre) ? '' : ' ') : '';
  const tail = post ? (/^[,.]/.test(post) ? '' : ' ') + post : '';
  return (head + word + tail).trim();
}

/** Sans accents, majuscules, espaces ni ponctuation : « Josué » → « josue », « arc-en-ciel » → « arcenciel ». */
export function normalizeAnswer(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]/g, '');
}

/** Distance d'édition, limitée : renvoie 2 dès qu'elle dépasse 1. */
function distanceUpTo1(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return Math.min(prev[b.length], 2);
}

/**
 * Réponse tapée → 2 (juste), 1 (juste à une faute de frappe près) ou 0. Accents,
 * majuscules et ponctuation ne comptent pas ; une faute est tolérée sur les mots
 * de 5 lettres et plus, jamais sur les nombres.
 */
export function matchOpenAnswer(typed: string, accepted: readonly string[]): 0 | 1 | 2 {
  const t = normalizeAnswer(typed);
  if (!t) return 0;
  let best: 0 | 1 = 0;
  for (const a of accepted) {
    const n = normalizeAnswer(a);
    if (!n) continue;
    if (t === n) return 2;
    if (!/^\d+$/.test(n) && n.length >= 5 && distanceUpTo1(t, n) <= 1) best = 1;
  }
  return best;
}

/**
 * Réponse jugée : 2 (juste), 1 (question ouverte juste à une faute près) ou 0.
 * Une question annulée ne compte jamais.
 */
export function judgeAnswer(q: DrawnQuestion, pick: number, text?: string): 0 | 1 | 2 {
  if (q.cancelled || pick < 0) return 0;
  if (q.open) return text ? matchOpenAnswer(text, q.accepted ?? []) : 0;
  return pick === q.good || (q.alsoGood ?? []).includes(pick) ? 2 : 0;
}

/**
 * Rejoue les réponses d'une partie sur le tirage (corrigé) : points, série et
 * bonnes réponses recalculés avec le même barème qu'en jeu. Une question
 * annulée ne rapporte rien et laisse la série telle quelle.
 */
export function rescoreAnswers(quiz: readonly DrawnQuestion[], answers: readonly StoredAnswer[]) {
  let combo = 0;
  let score = 0;
  let correct = 0;
  const out = answers.map((a, i) => {
    const q = quiz[i];
    if (!q || q.cancelled) return { ...a, gain: 0 };
    const ok = judgeAnswer(q, a.pick, a.text) > 0;
    combo = ok ? combo + 1 : 0;
    const gain = ok ? gainFor(a.elapsed, combo, timeLimitOf(q)) : 0;
    score += gain;
    if (ok) correct++;
    return { ...a, gain };
  });
  return { answers: out, score, correct, combo };
}

/** Les 20 questions ouvertes du jour, identiques pour tout le monde. */
export function drawDailyOpen(pool: OpenPoolQuestion[], day: string, count = QUESTIONS_PER_DAY): DrawnQuestion[] {
  const r = rng(fnv('bibliae-ouvertes|' + day));
  const idx = pool.map((_, i) => i);
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(r() * (idx.length - i));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, n).map((id) => {
    const { q, pre, post, answers, ref } = pool[id];
    return { id, q, choices: [], good: -1, answer: openPhrase(pre, answers[0], post), ref, open: true, pre, post, accepted: answers };
  });
}
/** Marge accordée au réseau avant de compter une réponse comme hors délai. */
export const NETWORK_GRACE_S = 2;
export const QUIZ_TIMEZONE = 'Europe/Paris';

export function fnv(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Les 20 questions du jour, identiques pour tout le monde : tirage déterministe
 * à partir de la date. Les mauvaises propositions sont celles rédigées pour la
 * question (`wrong`) ; à défaut, des réponses d'autres questions de la même
 * famille, de longueur comparable.
 */
export function drawDailyQuiz(pool: PoolQuestion[], day: string, count = QUESTIONS_PER_DAY): DrawnQuestion[] {
  const r = rng(fnv('bibliae-quiz|' + day));
  const idx = pool.map((_, i) => i);
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(r() * (idx.length - i));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, n).map((id) => buildChoices(pool, id, r, 4));
}

/**
 * Question à choix tirée de la banque : vrai / faux, ou la bonne réponse et
 * `n - 1` mauvaises (celles rédigées pour la question d'abord, puis d'autres
 * réponses de la même famille, de longueur comparable), mélangées.
 */
function buildChoices(pool: PoolQuestion[], id: number, r: () => number, n: number): DrawnQuestion {
  const { q, a, ref, t, wrong } = pool[id];
  if (t === 'V' || t === 'F') {
    const good = t === 'V' ? 'Vrai' : 'Faux';
    return { id, q, choices: ['Vrai', 'Faux'], good: t === 'V' ? 0 : 1, answer: a ? `${good}. ${a}` : good, ref };
  }
  const picks: string[] = [];
  const seen = new Set([a.toLowerCase()]);
  for (const w of wrong ?? []) {
    const lc = w.trim().toLowerCase();
    if (picks.length < n - 1 && lc && !seen.has(lc)) {
      seen.add(lc);
      picks.push(w.trim());
    }
  }
  const loose = 'nwpab'.includes(t);
  for (let tries = 0; picks.length < n - 1 && tries < 600; tries++) {
    const c = pool[Math.floor(r() * pool.length)];
    if (c.t !== t) continue;
    const ratio = c.a.length / Math.max(a.length, 1);
    if (tries < 400 && (ratio < (loose ? 0.25 : 0.45) || ratio > (loose ? 4 : 2.2))) continue;
    const lc = c.a.toLowerCase();
    if (seen.has(lc)) continue;
    seen.add(lc);
    picks.push(c.a);
  }
  const choices = [a, ...picks];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { id, q, choices, good: choices.indexOf(a), answer: a, ref };
}

// --- Entraînement par thème (sans classement) --------------------------------

/** Thèmes d'entraînement, dans l'ordre d'affichage. */
export const PRACTICE_THEMES = ['gen', 'pat', 'moi', 'roi', 'pro', 'sag', 'apo'] as const;
export type PracticeTheme = (typeof PRACTICE_THEMES)[number];

/** Niveaux : nombre de propositions, chrono, et difficultés tirées par ordre de préférence. */
export const PRACTICE_LEVELS = {
  debutant: { choices: 3, time: 30, levels: [1, 2] },
  fidele: { choices: 4, time: 20, levels: [2, 1, 3] },
  erudit: { choices: 4, time: 12, levels: [3, 2] }
} as const;
export type PracticeLevel = keyof typeof PRACTICE_LEVELS;

export const PRACTICE_SIZE = 10;

export const isPracticeTheme = (v: unknown): v is PracticeTheme =>
  typeof v === 'string' && (PRACTICE_THEMES as readonly string[]).includes(v);
export const isPracticeLevel = (v: unknown): v is PracticeLevel =>
  typeof v === 'string' && Object.hasOwn(PRACTICE_LEVELS, v);

/**
 * Séance d'entraînement : jusqu'à 10 questions du thème, prises d'abord dans
 * les difficultés du niveau (dans l'ordre), puis mélangées. `seed` change à
 * chaque séance.
 */
export function drawPractice(pool: PoolQuestion[], theme: PracticeTheme, level: PracticeLevel, seed: number): DrawnQuestion[] {
  const r = rng(fnv(`entrainement|${theme}|${level}|${seed}`));
  const L = PRACTICE_LEVELS[level];
  const inTheme = pool.map((_, i) => i).filter((i) => pool[i].theme === theme);
  const picked: number[] = [];
  for (const d of L.levels) {
    const group = inTheme.filter((i) => (pool[i].level ?? 2) === d);
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
    for (const i of group) if (picked.length < PRACTICE_SIZE) picked.push(i);
  }
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.map((id) => buildChoices(pool, id, r, L.choices));
}

/**
 * Points d'une réponse juste : 100, plus jusqu'à 50 de bonus de vitesse, plus
 * 20 à partir de la troisième bonne réponse d'affilée (`combo` l'inclut).
 */
export function gainFor(elapsedS: number, combo: number, limitS = QUESTION_TIME_S): number {
  const left = Math.max(0, limitS - elapsedS);
  return 100 + Math.round((50 * left) / limitS) + (combo >= 3 ? 20 : 0);
}

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: QUIZ_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: QUIZ_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23'
});

/** Jour du quiz (AAAA-MM-JJ, heure de Paris) : un nouveau tirage à minuit. */
export function quizDay(now: Date = new Date()): string {
  return dayFormatter.format(now);
}

/** Secondes jusqu'au prochain minuit, heure de Paris. */
export function secondsUntilNextQuiz(now: Date = new Date()): number {
  const [h, m, s] = timeFormatter.format(now).split(':').map(Number);
  return Math.max(1, 86400 - (h * 3600 + m * 60 + s));
}

/** Mois (AAAA-MM) d'une clé AAAA-MM-JJ. */
export const monthOf = (day: string): string => day.slice(0, 7);

/** Premier jour du mois d'une clé AAAA-MM-JJ. */
export const monthStart = (day: string): string => `${monthOf(day)}-01`;

/** Secondes jusqu'au 1er du mois suivant à minuit, heure de Paris : fin du concours en cours. */
export function secondsUntilMonthEnd(now: Date = new Date()): number {
  const [y, m, d] = quizDay(now).split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return secondsUntilNextQuiz(now) + (daysInMonth - d) * 86400;
}

/** Secondes jusqu'au 1er d'un mois à venir (AAAA-MM) à minuit, heure de Paris : début d'un concours programmé. */
export function secondsUntilMonth(month: string, now: Date = new Date()): number {
  const [y, m, d] = quizDay(now).split('-').map(Number);
  const [ty, tm] = month.split('-').map(Number);
  const days = (Date.UTC(ty, tm - 1, 1) - Date.UTC(y, m - 1, d)) / 86400000;
  return days <= 0 ? 0 : secondsUntilNextQuiz(now) + (days - 1) * 86400;
}

/** Jour précédent ou suivant d'une clé AAAA-MM-JJ. */
export function shiftDay(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
