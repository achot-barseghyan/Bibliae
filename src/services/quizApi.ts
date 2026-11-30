import { Preferences } from '@capacitor/preferences';
import { QUIZ_API_URL } from '../config/quizApi';

// Client de l'API du quiz du jour. Le serveur garde les bonnes réponses et
// chronomètre chaque question : l'app n'affiche que ce qu'il renvoie.

const TOKEN_KEY = 'bibliae.quiz.token';

/** Niveau dans le cycle en cours (depuis le dernier prestige). */
export interface QuizLevel {
  level: number;
  /** XP déjà gagnée dans le niveau. */
  levelXp: number;
  /** XP du niveau ; 0 au niveau maximum. */
  levelNeed: number;
}

/** Progression du joueur : le médaillon dépend du niveau, le prestige ajoute un cadre. */
export interface QuizProgress extends QuizLevel {
  prestige: number;
  /** XP depuis le dernier prestige. */
  xp: number;
}

export interface QuizUser {
  id: number;
  pseudo: string;
  email: string;
  emailVerified: boolean;
  progress: QuizProgress;
  /** Compte administrateur : accès à la page « Admin concours ». */
  isAdmin: boolean;
}

export interface QuizToday {
  day: string;
  secondsLeft: number;
  total: number;
  timeLimit: number;
  /** Jour de questions ouvertes (le dimanche) : un mot à taper. */
  open?: boolean;
  players: number;
  streak: number;
  attempt: {
    status: 'none' | 'in_progress' | 'finished';
    index: number;
    score: number;
    correct: number;
    rank: number | null;
  };
}

export interface QuizQuestion {
  /** Jour du quiz (AAAA-MM-JJ, heure de Paris). */
  day: string;
  index: number;
  total: number;
  text: string;
  /** Propositions (vide pour une question ouverte). */
  choices: string[];
  /** Question ouverte : un mot à taper entre `pre` et `post`. */
  open?: boolean;
  pre?: string;
  post?: string;
  timeLimit: number;
  remaining: number;
  score: number;
  correct: number;
  /** Réussite des questions déjà répondues, dans l'ordre. */
  answers: boolean[];
}

export interface QuizAnswerResult {
  correct: boolean;
  late: boolean;
  /** Question ouverte acceptée malgré une petite faute de frappe. */
  fuzzy?: boolean;
  gain: number;
  good: number;
  answer: string;
  ref: string;
  score: number;
  correctCount: number;
  finished: boolean;
}

/** Expérience d'une partie : détail du barème et niveau avant / après. */
export interface QuizXpGain {
  total: number;
  parts: { key: 'points' | 'finished' | 'streak' | 'perfect'; xp: number; days?: number }[];
  before: QuizLevel;
  after: QuizProgress;
}

export interface QuizReview {
  day: string;
  score: number;
  correct: number;
  /** Rangs des questions déjà signalées par le joueur. */
  reported?: number[];
  /** Absent d'un serveur pas encore à jour. */
  xp?: QuizXpGain;
  items: QuizReviewItem[];
}

export interface QuizReviewItem {
  q: string;
  choices: string[];
  good: number;
  /** Bonne réponse ; question ouverte : la phrase complète. */
  answer: string;
  ref: string;
  /** -1 : temps écoulé. */
  pick: number;
  gain: number;
  open?: boolean;
  pre?: string;
  post?: string;
  /** Question ouverte : mot tapé. */
  text?: string;
  /** Question annulée après un signalement confirmé : elle ne compte pour personne. */
  cancelled?: boolean;
}

/** Motif d'un signalement d'erreur. */
export type ReportReason = 'wrong_answer' | 'badly_worded' | 'should_accept' | 'two_answers' | 'typo' | 'bad_ref' | 'other';

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  wrong_answer: 'La bonne réponse est fausse',
  badly_worded: 'La question est mal formulée',
  should_accept: 'Ma réponse aurait dû être acceptée',
  two_answers: 'Il y a deux bonnes réponses',
  typo: "Faute d'orthographe ou coquille",
  bad_ref: 'La référence biblique est fausse',
  other: 'Autre chose'
};

/** Motifs proposés, dans l'ordre : « aurait dû être acceptée » pour une question ouverte, « deux bonnes réponses » sinon. */
export const reportReasonsFor = (open: boolean): ReportReason[] => [
  'wrong_answer',
  'badly_worded',
  open ? 'should_accept' : 'two_answers',
  'typo',
  'bad_ref',
  'other'
];

export type LeaderboardPeriod = 'day' | 'week' | 'month' | 'all';

export interface LeaderboardEntry {
  rank: number;
  pseudo: string;
  /** Niveau (médaillon) et prestige (cadre) du joueur. */
  level: number;
  prestige: number;
  score: number;
  correct: number;
  played: number;
  me: boolean;
}

export interface Leaderboard {
  period: LeaderboardPeriod;
  total: number;
  top: LeaderboardEntry[];
  me: LeaderboardEntry | null;
}

/** Concours du mois : le 1er du classement mensuel gagne le lot. */
export interface QuizContest {
  month: string;
  /** « Statue du Sacré-Cœur de Jésus » */
  title: string;
  /** Complète « Le 1er du mois gagne … » */
  short: string;
  desc: string;
  alt: string;
  rules: string[];
  /** URL absolue de la photo du lot, ou null. */
  imageUrl: string | null;
}

export interface QuizContestState {
  month: string;
  /** Secondes jusqu'au 1er du mois suivant à minuit (heure de Paris). */
  secondsLeft: number;
  contest: QuizContest | null;
  /** Prochain concours programmé (mois suivants), annoncé quand aucun ne tourne. */
  next: QuizContest | null;
  /** Secondes avant le 1er du mois du prochain concours. */
  nextStartsIn: number;
}

export class QuizApiError extends Error {
  readonly status: number;
  /** Code machine renvoyé par le serveur (ex. « email_unverified »). */
  readonly code: string;
  /** Secondes avant de pouvoir redemander un code, le cas échéant. */
  readonly retryIn: number;
  /** Champs du formulaire à corriger, le cas échéant (adresse du lot). */
  readonly fields: string[];
  constructor(status: number, message: string, code = '', retryIn = 0, fields: string[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryIn = retryIn;
    this.fields = fields;
  }
}

let token: string | null = null;
let tokenLoaded = false;

async function loadToken(): Promise<string | null> {
  if (!tokenLoaded) {
    token = (await Preferences.get({ key: TOKEN_KEY })).value;
    tokenLoaded = true;
  }
  return token;
}

async function saveToken(value: string | null): Promise<void> {
  token = value;
  tokenLoaded = true;
  if (value) await Preferences.set({ key: TOKEN_KEY, value });
  else await Preferences.remove({ key: TOKEN_KEY });
}

async function request<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const tok = await loadToken();
  let response: Response;
  try {
    response = await fetch(QUIZ_API_URL + path, {
      method,
      headers: {
        ...(method === 'POST' || method === 'PUT' ? { 'Content-Type': 'application/json' } : {}),
        ...(tok ? { Authorization: `Bearer ${tok}` } : {})
      },
      body: method === 'POST' || method === 'PUT' ? JSON.stringify(body ?? {}) : undefined
    });
  } catch {
    throw new QuizApiError(0, 'Impossible de joindre le serveur du quiz. Vérifie ta connexion.');
  }
  if (response.status === 401 && tok && !path.startsWith('/auth/')) {
    await saveToken(null);
  }
  const text = await response.text();
  const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  if (!response.ok) {
    // 404 de Fastify (route absente) : serveur pas encore à jour pour cette fonction.
    const missingRoute = response.status === 404 && data.error === 'Not Found';
    const message = missingRoute
      ? "Cette fonction n'est pas encore disponible sur le serveur du quiz. Réessaie plus tard."
      : typeof data.error === 'string'
        ? data.error
        : 'Une erreur est survenue. Réessaie dans un instant.';
    throw new QuizApiError(
      response.status,
      message,
      typeof data.code === 'string' ? data.code : '',
      typeof data.retryIn === 'number' ? data.retryIn : 0,
      Array.isArray(data.fields) ? data.fields.filter((f): f is string => typeof f === 'string') : []
    );
  }
  return data as T;
}

export async function hasQuizSession(): Promise<boolean> {
  return !!(await loadToken());
}

/** Crée le compte ; le serveur envoie aussitôt un code de vérification (codeSent). */
export async function signup(input: {
  pseudo: string;
  email: string;
  password: string;
}): Promise<{ user: QuizUser; codeSent: boolean }> {
  const res = await request<{ token: string; user: QuizUser; codeSent: boolean }>('POST', '/auth/signup', input);
  await saveToken(res.token);
  return { user: res.user, codeSent: res.codeSent };
}

/** (Re)envoie le code de vérification ; retryIn : secondes avant le prochain envoi possible. */
export const sendVerificationCode = () =>
  request<{ sent: boolean; alreadyVerified: boolean; retryIn: number }>('POST', '/auth/verify/send');

/** Confirme l'adresse e-mail avec le code reçu. */
export async function verifyEmail(code: string): Promise<QuizUser> {
  return (await request<{ user: QuizUser }>('POST', '/auth/verify', { code })).user;
}

export async function login(input: { email: string; password: string }): Promise<QuizUser> {
  const res = await request<{ token: string; user: QuizUser }>('POST', '/auth/login', input);
  await saveToken(res.token);
  return res.user;
}

/**
 * Mot de passe oublié : le serveur envoie un lien si un compte existe (sans dire lequel des deux).
 * retryIn : secondes avant de pouvoir renvoyer ; from : adresse d'expédition des e-mails.
 */
export const requestPasswordReset = (email: string) =>
  request<{ sent: boolean; retryIn: number; from: string }>('POST', '/auth/password/forgot', { email });

/** Lien reçu par e-mail : adresse du compte s'il est encore valable (sinon erreur « reset_expired »). */
export async function checkResetToken(token: string): Promise<string> {
  return (await request<{ email: string }>('POST', '/auth/password/check', { token })).email;
}

/**
 * Enregistre le nouveau mot de passe. Toutes les sessions du compte tombent,
 * celle de cet appareil comprise : on se reconnecte avec le nouveau mot de passe.
 */
export async function resetPassword(token: string, password: string): Promise<string> {
  const { email } = await request<{ email: string }>('POST', '/auth/password/reset', { token, password });
  await saveToken(null);
  return email;
}

export async function logout(): Promise<void> {
  await saveToken(null);
}

export async function fetchMe(): Promise<QuizUser> {
  return (await request<{ user: QuizUser }>('GET', '/me')).user;
}

/** Prestige : au niveau 50, repart au niveau 1 avec un cadre de plus. */
export async function takePrestige(): Promise<QuizUser> {
  return (await request<{ user: QuizUser }>('POST', '/me/prestige')).user;
}

export async function deleteAccount(): Promise<void> {
  await request('DELETE', '/me');
  await saveToken(null);
}

export const fetchToday = () => request<QuizToday>('GET', '/quiz/today');
export const nextQuestion = () => request<QuizQuestion>('POST', '/quiz/today/next');
/** Réponse : indice choisi, ou -1 (temps écoulé). Question ouverte : pick = 0 et `text`, le mot tapé. */
export const sendAnswer = (index: number, pick: number, text?: string) =>
  request<QuizAnswerResult>('POST', '/quiz/today/answer', text == null ? { index, pick } : { index, pick, text });
export const fetchReview = () => request<QuizReview>('GET', '/quiz/today/review');
export const fetchLeaderboard = (period: LeaderboardPeriod) =>
  request<Leaderboard>('GET', `/leaderboard?period=${period}`);

// --- Apprendre : entraînement par thème, sans classement --------------------

export type PracticeLevel = 'debutant' | 'fidele' | 'erudit';

/** Question d'une séance d'entraînement, avec sa réponse (l'app corrige elle-même). */
export interface PracticeItem {
  id: number;
  q: string;
  choices: string[];
  good: number;
  answer: string;
  ref: string;
}

export interface PracticeSession {
  theme: string;
  level: PracticeLevel;
  timeLimit: number;
  items: PracticeItem[];
}

/** Nombre de questions de chaque thème d'entraînement. */
export const fetchPracticeThemes = () =>
  request<{ themes: { key: string; count: number }[] }>('GET', '/quiz/practice/themes');

/** Nouvelle séance : 10 questions du thème, au niveau choisi. */
export const startPractice = (theme: string, level: PracticeLevel) =>
  request<PracticeSession>('POST', '/quiz/practice', { theme, level });

/** Signale une erreur sur une question déjà répondue (`day` : jour du quiz, `index` : rang de la question). */
export const sendReport = (day: string, index: number, reason: ReportReason, note: string) =>
  request<{ reported: boolean }>('POST', '/quiz/report', { day, index, reason, note });

/** Concours du mois en cours ; la photo est servie par l'API du quiz. */
export async function fetchContest(): Promise<QuizContestState> {
  const res = await request<QuizContestState>('GET', '/quiz/contest');
  const abs = (c: QuizContest | null) => (c?.imageUrl ? { ...c, imageUrl: QUIZ_API_URL + c.imageUrl } : c);
  return { ...res, contest: abs(res.contest), next: abs(res.next ?? null), nextStartsIn: res.nextStartsIn ?? 0 };
}

// --- Admin concours (comptes administrateurs) --------------------------------

/** Concours d'un mois tel que l'admin le modifie ; `rules` : une règle par ligne. */
export interface AdminContest {
  month: string;
  enabled: boolean;
  title: string;
  short: string;
  desc: string;
  alt: string;
  value: string;
  rules: string;
  /** URL absolue de la photo enregistrée, ou null. */
  imageUrl: string | null;
  updatedAt: string;
}

export interface AdminContestInput {
  enabled: boolean;
  title: string;
  short: string;
  desc: string;
  alt: string;
  value: string;
  rules: string;
  /** data URL : nouvelle photo ; null : la retirer ; absente : garder l'actuelle. */
  image?: string | null;
}

const withImageBase = (c: AdminContest): AdminContest => ({
  ...c,
  imageUrl: c.imageUrl ? QUIZ_API_URL + c.imageUrl : null
});

export async function fetchAdminContests(): Promise<AdminContest[]> {
  return (await request<{ contests: AdminContest[] }>('GET', '/admin/contests')).contests.map(withImageBase);
}

export async function saveAdminContest(month: string, input: AdminContestInput): Promise<AdminContest> {
  return withImageBase((await request<{ contest: AdminContest }>('PUT', `/admin/contests/${month}`, input)).contest);
}

// --- Lot du concours gagné ----------------------------------------------------

export interface ShippingAddress {
  name: string;
  line1: string;
  line2: string;
  zip: string;
  city: string;
  country: string;
  phone: string;
}

/** Suivi du lot : adresse attendue → adresse reçue (colis en préparation) → colis expédié. */
export type WinStatus = 'pending' | 'submitted' | 'shipped';

/** Lot gagné par le joueur connecté (1er du classement d'un mois écoulé). */
export interface QuizWin {
  /** Mois du concours (AAAA-MM). */
  month: string;
  title: string;
  short: string;
  desc: string;
  alt: string;
  /** URL absolue de la photo du lot, ou null. */
  imageUrl: string | null;
  score: number;
  played: number;
  players: number;
  status: WinStatus;
  /** Date limite pour l'adresse (AAAA-MM-JJ). */
  deadline: string;
  address: ShippingAddress | null;
  tracking: string;
  trackingUrl: string;
  submittedAt: string | null;
  shippedAt: string | null;
}

const withWinImage = <T extends { imageUrl: string | null }>(w: T): T => ({
  ...w,
  imageUrl: w.imageUrl ? QUIZ_API_URL + w.imageUrl : null
});

/** Lot gagné ces derniers mois, ou null. */
export async function fetchWin(): Promise<QuizWin | null> {
  const { win } = await request<{ win: QuizWin | null }>('GET', '/quiz/win');
  return win ? withWinImage(win) : null;
}

/** Envoie (ou modifie, tant que le colis n'est pas parti) l'adresse de livraison du lot. */
export async function submitWinAddress(month: string, address: ShippingAddress & { consent: boolean }): Promise<QuizWin> {
  return withWinImage((await request<{ win: QuizWin }>('PUT', `/quiz/win/${month}/address`, address)).win);
}

/** Gagnant d'un mois vu par l'admin : compte, adresse et suivi. */
export interface AdminWinner extends QuizWin {
  pseudo: string;
  email: string | null;
  accountDeleted: boolean;
  correct: number;
  notifiedAt: string | null;
  remindedAt: string | null;
}

export async function fetchAdminWinners(): Promise<AdminWinner[]> {
  return (await request<{ winners: AdminWinner[] }>('GET', '/admin/winners')).winners.map(withWinImage);
}

/** Enregistre l'expédition ; le gagnant reçoit l'e-mail avec le suivi (`mailSent`). */
export async function shipAdminWinner(month: string, tracking: string): Promise<{ winner: AdminWinner; mailSent: boolean }> {
  const res = await request<{ winner: AdminWinner; mailSent: boolean }>('POST', `/admin/winners/${month}/ship`, { tracking });
  return { ...res, winner: withWinImage(res.winner) };
}

// --- Signalements d'erreur (comptes administrateurs) -------------------------

export interface AdminReportQuestion {
  /** Rang de la question dans le fichier de la banque (à partir de 0). */
  bankId: number;
  bankFile: string;
  q: string;
  open: boolean;
  choices: string[];
  good: number;
  alsoGood: number[];
  pre: string;
  post: string;
  accepted: string[];
  answer: string;
  ref: string;
  cancelled: boolean;
}

export interface AdminReport {
  id: string;
  pseudo: string;
  email: string | null;
  accountDeleted: boolean;
  /** Question, bonne réponse et réponse du joueur telles qu'il les a vues. */
  question: string;
  expected: string;
  given: string;
  reason: ReportReason;
  note: string;
  status: 'new' | 'confirmed' | 'rejected';
  resolution: string;
  createdAt: string;
  resolvedAt: string | null;
}

/** Signalements d'une même question du quiz d'un jour. */
export interface AdminReportGroup {
  day: string;
  index: number;
  question: AdminReportQuestion;
  stats: {
    answered: number;
    late: number;
    /** Questions à choix : joueurs par proposition. */
    perChoice: number[];
    /** Questions ouvertes : mots tapés, les refusés d'abord. */
    words: { word: string; n: number; ok: boolean }[];
  };
  reports: AdminReport[];
}

/** Correction du tirage du jour : texte (affichage) et notation (recalcul des points). */
export interface AdminReportFix {
  q?: string;
  ref?: string;
  answer?: string;
  good?: number;
  alsoGood?: number[];
  accepted?: string[];
  cancelled?: boolean;
}

export interface AdminReportResolution {
  resolution: string;
  reports: number;
  rescored: { players: number; changed: number };
  bankId: number;
  open: boolean;
  /** Gagnant du mois déjà désigné : il ne change pas tout seul. */
  winnerDesignated: boolean;
}

export const fetchAdminReports = (status: 'open' | 'closed') =>
  request<{ status: string; pending: number; groups: AdminReportGroup[] }>('GET', `/admin/reports?status=${status}`);

export const resolveAdminReports = (
  day: string,
  index: number,
  decision: 'confirm' | 'reject',
  fix: AdminReportFix,
  comment: string
) => request<AdminReportResolution>('POST', '/admin/reports/resolve', { day, index, decision, fix, comment });
