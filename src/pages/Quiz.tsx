import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IonPage, useIonAlert } from '@ionic/react';
import {
  QuizApiError,
  checkResetToken,
  deleteAccount,
  fetchContest,
  fetchLeaderboard,
  fetchMe,
  fetchReview,
  fetchToday,
  fetchWin,
  hasQuizSession,
  login,
  logout,
  nextQuestion,
  requestPasswordReset,
  resetPassword,
  sendAnswer,
  sendReport,
  sendVerificationCode,
  signup,
  fetchPracticeThemes,
  startPractice,
  submitWinAddress,
  takePrestige,
  verifyEmail,
  type Leaderboard,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type QuizContestState,
  type QuizQuestion,
  type QuizReview,
  type ReportReason,
  type QuizToday,
  type QuizUser,
  type QuizWin as Win
} from '../services/quizApi';
import { tapHaptic } from '../utils/haptics';
import QuizAdmin from './quiz/QuizAdmin';
import QuizAuth, { type AuthForm } from './quiz/QuizAuth';
import QuizBoard from './quiz/QuizBoard';
import QuizHub, { type HubTab } from './quiz/QuizHub';
import QuizPassword, { type PasswordView } from './quiz/QuizPassword';
import QuizPlay, { type Verdict } from './quiz/QuizPlay';
import QuizResult from './quiz/QuizResult';
import QuizVerify from './quiz/QuizVerify';
import QuizWelcome from './quiz/QuizWelcome';
import QuizWin from './quiz/QuizWin';
import QuizCarnet from './quiz/QuizCarnet';
import QuizPassageSheet from './quiz/QuizPassageSheet';
import QuizPracticeEnd from './quiz/QuizPracticeEnd';
import QuizProgress from './quiz/QuizProgress';
import QuizThemes from './quiz/QuizThemes';
import {
  EMPTY_LEARN,
  REVIEW_TIME_S,
  carnetEntries,
  clearLearn,
  countThemeAnswer,
  dueEntries,
  loadLearn,
  recordAnswer,
  reviewItems,
  saveLearn,
  themeTitle,
  type LearnItem,
  type LearnLevel,
  type LearnState
} from './quiz/quizLearn';
import { parseQuizRef, passagePath, type QuizPassage } from './quiz/quizRef';
import {
  dayLabels,
  fmt,
  formatCountdown,
  formatMonthLeft,
  monthEndLabel,
  monthName,
  monthOfLabel,
  ord,
  useTicker
} from './quiz/quizFormat';
import './Quiz.css';

type Screen =
  | 'loading'
  | 'welcome'
  | 'signup'
  | 'login'
  | 'password'
  | 'verify'
  | 'hub'
  | 'play'
  | 'result'
  | 'board'
  | 'progress'
  | 'admin'
  | 'win'
  | 'themes'
  | 'carnet'
  | 'practice'
  | 'practiceEnd';

const RESEND_DELAY_MS = 60_000;

interface PlayState {
  question: QuizQuestion;
  deadline: number;
  pendingPick: number | null;
  verdict: Verdict | null;
  results: boolean[];
  score: number;
}

/** Séance « Apprendre » : 10 questions d'un thème, ou révision du carnet. Corrigée sur l'appareil. */
interface PracticeState {
  mode: 'theme' | 'review';
  /** Thème d'entraînement ('' en révision). */
  theme: string;
  title: string;
  time: number;
  items: LearnItem[];
  index: number;
  results: boolean[];
  deadline: number;
  verdict: Verdict | null;
  /** Révision : questions acquises pendant la séance. */
  mastered: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Écrans ouverts par un lien (?ecran=…) qui remplacent la reprise de session. */
const LINK_SCREENS = ['reinitialiser', 'mdp-oublie'];

const messageOf = (err: unknown) =>
  err instanceof Error ? err.message : 'Une erreur est survenue. Réessaie dans un instant.';

/** Jour de Paris de l'appareil, pour l'écran d'accueil avant tout appel serveur. */
const localDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

/**
 * Quiz du jour : 20 questions communes à tous, un essai par jour, classements
 * du jour, de la semaine, du mois et depuis toujours, et concours du mois (le 1er
 * du classement mensuel gagne un lot). Le serveur (dossier server/) tient les
 * comptes, sert les questions une à une et chronomètre les réponses.
 */
const Quiz: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [presentAlert] = useIonAlert();
  const now = useTicker(1000);

  const [screen, setScreen] = useState<Screen>('loading');
  /** Onglet du tableau de bord ; on y revient en quittant Thèmes ou Carnet. */
  const [hubTab, setHubTab] = useState<HubTab>('jour');
  const [user, setUser] = useState<QuizUser | null>(null);
  const [today, setToday] = useState<QuizToday | null>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [top3, setTop3] = useState<LeaderboardEntry[]>([]);
  const [contest, setContest] = useState<QuizContestState | null>(null);
  const [contestEndsAt, setContestEndsAt] = useState(0);
  const [monthRank, setMonthRank] = useState<number | null>(null);
  const [win, setWin] = useState<Win | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [play, setPlay] = useState<PlayState | null>(null);
  const [review, setReview] = useState<QuizReview | null>(null);
  /** Questions signalées par le joueur, pour un jour du quiz (rangs dans le tirage). */
  const [reported, setReported] = useState<{ day: string; list: number[] }>({ day: '', list: [] });
  const [period, setPeriod] = useState<LeaderboardPeriod>('day');
  const [board, setBoard] = useState<Leaderboard | null>(null);
  const [boardError, setBoardError] = useState('');
  const [info, setInfo] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const sending = useRef(false);
  /** Ouvert par le lien de l'e-mail du gagnant (?ecran=gagnant) : écran du lot dès qu'il est chargé. */
  const [wantWin, setWantWin] = useState(false);
  /** Mot de passe oublié : étape, adresse, jeton du lien reçu, délai avant de renvoyer l'e-mail. */
  const [pwView, setPwView] = useState<PasswordView>('forgot');
  const [pwEmail, setPwEmail] = useState('');
  const [pwFrom, setPwFrom] = useState('');
  const [pwResendAt, setPwResendAt] = useState(0);
  const [resetToken, setResetToken] = useState('');
  /** Adresse proposée sur l'écran de connexion (après un nouveau mot de passe). */
  const [loginEmail, setLoginEmail] = useState('');
  /** Lien qui a ouvert le quiz : un lien de réinitialisation passe avant la reprise de session. */
  const launchSearch = useRef(location.search);
  /** Apprendre : niveau, carnet et réussite par thème, gardés sur l'appareil pour le compte connecté. */
  const [learn, setLearn] = useState<LearnState>(EMPTY_LEARN);
  const learnOwner = useRef<number | null>(null);
  const [practice, setPractice] = useState<PracticeState | null>(null);
  const [themeCounts, setThemeCounts] = useState<Record<string, number> | null>(null);
  const [startingTheme, setStartingTheme] = useState<string | null>(null);
  const [learnError, setLearnError] = useState('');
  const [passage, setPassage] = useState<QuizPassage | null>(null);

  const close = () => {
    tapHaptic();
    if (window.history.length > 1) navigate(-1);
    else navigate('/compendium/accueil', { replace: true });
  };

  /** Session expirée : accueil du quiz. Adresse non confirmée : écran du code. */
  const handleAuthLoss = useCallback((err: unknown) => {
    if (err instanceof QuizApiError && err.status === 401) {
      setUser(null);
      setWin(null);
      setScreen('welcome');
      return true;
    }
    if (err instanceof QuizApiError && err.code === 'email_unverified') {
      setUser((u) => (u ? { ...u, emailVerified: false } : u));
      setScreen('verify');
      return true;
    }
    return false;
  }, []);

  // Données « Apprendre » du compte connecté.
  const userId = user?.id ?? null;
  useEffect(() => {
    learnOwner.current = null;
    setLearn(EMPTY_LEARN);
    if (userId == null) return;
    let cancelled = false;
    void loadLearn(userId).then((state) => {
      if (cancelled) return;
      learnOwner.current = userId;
      setLearn(state);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const commitLearn = useCallback((next: LearnState) => {
    setLearn(next);
    if (learnOwner.current != null) void saveLearn(learnOwner.current, next);
  }, []);

  const loadHub = useCallback(async () => {
    try {
      // Le concours est un plus : s'il ne répond pas, la page du joueur s'affiche quand même.
      const [t, lb, ct, month, w] = await Promise.all([
        fetchToday(),
        fetchLeaderboard('day'),
        fetchContest().catch(() => null),
        fetchLeaderboard('month').catch(() => null),
        // Lot gagné : en cas d'échec, on garde ce qu'on savait déjà.
        fetchWin().catch(() => undefined)
      ]);
      setToday(t);
      setEndsAt(Date.now() + t.secondsLeft * 1000);
      setTop3(lb.top.slice(0, 3));
      setContest(ct);
      if (ct) setContestEndsAt(Date.now() + ct.secondsLeft * 1000);
      setMonthRank(month?.me?.rank ?? null);
      if (w !== undefined) setWin(w);
      setError('');
      return t;
    } catch (err) {
      if (!handleAuthLoss(err)) setError(messageOf(err));
      return null;
    }
  }, [handleAuthLoss]);

  /** Demande un code (sans insister si un code vient de partir : le serveur donne le délai). */
  const requestCode = useCallback(async (announce: boolean) => {
    try {
      const res = await sendVerificationCode();
      if (res.alreadyVerified) return;
      setResendAt(Date.now() + res.retryIn * 1000);
      if (announce) setInfo('Nouveau code envoyé.');
      setError('');
    } catch (err) {
      if (err instanceof QuizApiError && err.retryIn > 0) {
        setResendAt(Date.now() + err.retryIn * 1000);
        if (announce) setError(err.message);
      } else if (announce || !(err instanceof QuizApiError && err.status === 429)) {
        setError(messageOf(err));
      }
    }
  }, []);

  /** Compte connecté : page du joueur, ou confirmation de l'adresse d'abord. */
  const enterAccount = useCallback(
    async (u: QuizUser, codeJustSent = false) => {
      setUser(u);
      setError('');
      setInfo('');
      if (!u.emailVerified) {
        setScreen('verify');
        if (codeJustSent) setResendAt(Date.now() + RESEND_DELAY_MS);
        else await requestCode(false);
        return;
      }
      setScreen('hub');
      await loadHub();
    },
    [loadHub, requestCode]
  );

  // Session gardée sur l'appareil : on la vérifie, puis on ouvre la page du joueur.
  useEffect(() => {
    let cancelled = false;
    if (LINK_SCREENS.includes(new URLSearchParams(launchSearch.current).get('ecran') ?? '')) return;
    (async () => {
      if (!(await hasQuizSession())) {
        if (!cancelled) setScreen('welcome');
        return;
      }
      try {
        const me = await fetchMe();
        if (cancelled) return;
        await enterAccount(me);
      } catch (err) {
        if (cancelled) return;
        if (!handleAuthLoss(err)) {
          setError(messageOf(err));
          setScreen('welcome');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enterAccount, handleAuthLoss]);

  /** Lien de l'e-mail « mot de passe oublié » : écran du nouveau mot de passe s'il est encore valable. */
  const openResetLink = useCallback(async (token: string) => {
    setScreen('loading');
    setError('');
    try {
      const email = await checkResetToken(token);
      setResetToken(token);
      setPwEmail(email);
      setPwView('reset');
    } catch (err) {
      setPwView('forgot');
      setError(messageOf(err));
    }
    setScreen('password');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ecran = params.get('ecran');
    if (ecran === 'gagnant') setWantWin(true);
    else if (ecran === 'reinitialiser') void openResetLink(params.get('jeton') ?? '');
    else if (ecran === 'mdp-oublie') {
      // Lien de réinitialisation incomplet (copié à moitié) : on propose d'en redemander un.
      setPwView('forgot');
      setError("Ce lien n'est pas complet. Demande un nouveau lien.");
      setScreen('password');
    }
  }, [location.key, location.search, openResetLink]);

  useEffect(() => {
    if (!wantWin || screen !== 'hub' || !today) return;
    setWantWin(false);
    if (win) setScreen('win');
  }, [wantWin, screen, today, win]);

  // Minuit passé : nouveau quiz.
  useEffect(() => {
    if (screen === 'hub' && endsAt && now >= endsAt) void loadHub();
  }, [now, endsAt, screen, loadHub]);

  // --- Comptes ---------------------------------------------------------------

  const submitAuth = async (form: AuthForm) => {
    const email = form.email.trim();
    if (screen === 'signup' && form.pseudo.trim().length < 3) return setError("Choisis un pseudo d'au moins 3 caractères.");
    if (!EMAIL_RE.test(email)) return setError("Cette adresse e-mail n'est pas valide.");
    if (form.password.length < 8) return setError('Le mot de passe doit faire au moins 8 caractères.');
    setBusy(true);
    try {
      if (screen === 'signup') {
        const res = await signup({ pseudo: form.pseudo.trim(), email, password: form.password });
        await enterAccount(res.user, res.codeSent);
        if (!res.codeSent) setError("L'e-mail n'a pas pu être envoyé. Appuie sur « Renvoyer le code ».");
      } else {
        await enterAccount(await login({ email, password: form.password }));
      }
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (code: string) => {
    setBusy(true);
    try {
      const u = await verifyEmail(code);
      tapHaptic();
      await enterAccount(u);
    } catch (err) {
      if (!handleAuthLoss(err)) setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const doLogout = async () => {
    tapHaptic();
    await logout();
    setUser(null);
    setToday(null);
    setWin(null);
    setScreen('welcome');
  };

  // --- Mot de passe oublié ---------------------------------------------------

  const openForgot = (email: string) => {
    tapHaptic();
    setPwEmail(email);
    setPwView('forgot');
    setError('');
    setScreen('password');
  };

  const sendResetLink = async () => {
    const email = pwEmail.trim();
    if (!EMAIL_RE.test(email)) return setError("Cette adresse e-mail n'est pas valide.");
    setBusy(true);
    try {
      const res = await requestPasswordReset(email);
      setPwEmail(email);
      setPwFrom(res.from);
      setPwResendAt(Date.now() + res.retryIn * 1000);
      setError('');
      setPwView('sent');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const submitNewPassword = async (password: string, confirm: string) => {
    if (password.length < 8) return setError('Le mot de passe doit faire au moins 8 caractères.');
    if (password !== confirm) return setError('Les deux mots de passe ne sont pas identiques.');
    setBusy(true);
    try {
      const email = await resetPassword(resetToken, password);
      tapHaptic();
      // Toutes les sessions du compte sont tombées, celle-ci comprise.
      setUser(null);
      setToday(null);
      setWin(null);
      setResetToken('');
      setPwEmail(email);
      setError('');
      setPwView('done');
    } catch (err) {
      if (err instanceof QuizApiError && err.code === 'reset_expired') {
        setResetToken('');
        setPwView('forgot');
      }
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const askDeleteAccount = () => {
    void presentAlert({
      header: 'Supprimer ton compte ?',
      message: 'Ton pseudo, tes scores et ta série seront effacés définitivement du classement.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            const id = user?.id;
            deleteAccount()
              .then(() => {
                if (id != null) void clearLearn(id);
                setUser(null);
                setToday(null);
                setWin(null);
                setScreen('welcome');
              })
              .catch((err) => setError(messageOf(err)));
          }
        }
      ]
    });
  };

  // --- Partie ----------------------------------------------------------------

  const openResult = useCallback(async () => {
    try {
      const [rv] = await Promise.all([fetchReview(), loadHub()]);
      setReview(rv);
      // La partie vient de rapporter de l'XP : niveau et médaillon à jour partout.
      const after = rv.xp?.after;
      if (after) setUser((u) => (u ? { ...u, progress: after } : u));
      setReported((cur) => ({
        day: rv.day,
        list: [...new Set([...(cur.day === rv.day ? cur.list : []), ...(rv.reported ?? [])])]
      }));
      setScreen('result');
    } catch (err) {
      if (!handleAuthLoss(err)) setError(messageOf(err));
    }
  }, [loadHub, handleAuthLoss]);

  const serveQuestion = useCallback(async () => {
    setBusy(true);
    try {
      const q = await nextQuestion();
      sending.current = false;
      setPlay({
        question: q,
        deadline: Date.now() + q.remaining * 1000,
        pendingPick: null,
        verdict: null,
        results: q.answers,
        score: q.score
      });
      setError('');
      setScreen('play');
    } catch (err) {
      if (handleAuthLoss(err)) return;
      if (err instanceof QuizApiError && err.status === 409) {
        await openResult();
        return;
      }
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }, [handleAuthLoss, openResult]);

  /** Réponse : indice choisi ou -1 (temps écoulé) ; question ouverte : 0 et le mot tapé. */
  const pick = useCallback(
    async (choice: number, text?: string) => {
      if (!play || play.verdict || sending.current) return;
      sending.current = true;
      if (choice >= 0) tapHaptic();
      setPlay((p) => (p ? { ...p, pendingPick: choice } : p));
      try {
        const result = await sendAnswer(play.question.index, choice, play.question.open && choice >= 0 ? text : undefined);
        // Question à choix ratée : elle part dans le carnet de révision.
        const q = play.question;
        if (!q.open && q.choices[result.good] != null) {
          const item: LearnItem = {
            q: q.text,
            choices: q.choices,
            good: q.choices[result.good],
            answer: result.answer,
            ref: result.ref,
            theme: ''
          };
          commitLearn(recordAnswer(learn, item, result.correct, { review: false, now: Date.now() }).state);
        }
        setPlay((p) =>
          p
            ? {
                ...p,
                pendingPick: null,
                verdict: { pick: result.late ? -1 : choice, text: result.late ? '' : text, result, at: Date.now() },
                results: [...p.results, result.correct],
                score: result.score
              }
            : p
        );
        setError('');
      } catch (err) {
        if (handleAuthLoss(err)) return;
        // Question close côté serveur (chrono dépassé) : on se recale sur lui.
        if (err instanceof QuizApiError && err.status === 409) {
          await serveQuestion();
          return;
        }
        setError(messageOf(err));
        setPlay((p) => (p ? { ...p, pendingPick: null } : p));
        // Réessai possible seulement tant que le chrono tourne.
        if (choice >= 0) sending.current = false;
      }
    },
    [play, handleAuthLoss, serveQuestion, learn, commitLearn]
  );

  /** Signale une erreur sur une question déjà répondue ; rejette avec un message à afficher. */
  const report = useCallback(
    async (day: string, index: number, reason: ReportReason, note: string) => {
      try {
        await sendReport(day, index, reason, note);
        tapHaptic();
        setReported((cur) => ({ day, list: cur.day === day ? [...cur.list, index] : [index] }));
      } catch (err) {
        if (handleAuthLoss(err)) return;
        throw new Error(messageOf(err));
      }
    },
    [handleAuthLoss]
  );
  const reportedOn = (d: string) => (reported.day === d ? reported.list : []);

  const nextStep = () => {
    tapHaptic();
    if (play?.verdict?.result.finished) void openResult();
    else void serveQuestion();
  };

  const quit = () => {
    tapHaptic();
    setPlay(null);
    setScreen('hub');
    void loadHub();
  };

  // --- Apprendre --------------------------------------------------------------

  const setLevel = (level: LearnLevel) => {
    tapHaptic();
    commitLearn({ ...learn, level });
  };

  const openThemes = () => {
    tapHaptic();
    setPractice(null);
    setLearnError('');
    setHubTab('learn');
    setScreen('themes');
    fetchPracticeThemes()
      .then((res) => setThemeCounts(Object.fromEntries(res.themes.map((t) => [t.key, t.count]))))
      .catch((err) => {
        if (!handleAuthLoss(err)) setLearnError(messageOf(err));
      });
  };

  const openCarnet = () => {
    tapHaptic();
    setPractice(null);
    setHubTab('learn');
    setScreen('carnet');
  };

  const beginPractice = (mode: PracticeState['mode'], theme: string, title: string, time: number, items: LearnItem[]) => {
    setPractice({ mode, theme, title, time, items, index: 0, results: [], deadline: Date.now() + time * 1000, verdict: null, mastered: 0 });
    setScreen('practice');
  };

  const startTheme = async (theme: string) => {
    if (startingTheme) return;
    tapHaptic();
    setStartingTheme(theme);
    setLearnError('');
    try {
      const s = await startPractice(theme, learn.level);
      const items = s.items.map((it) => ({ q: it.q, choices: it.choices, good: it.choices[it.good], answer: it.answer, ref: it.ref, theme }));
      if (!items.length) {
        setLearnError('Ce thème n’a pas encore de questions.');
        setScreen('themes');
      } else beginPractice('theme', theme, themeTitle(theme), s.timeLimit, items);
    } catch (err) {
      if (!handleAuthLoss(err)) {
        setLearnError(messageOf(err));
        setScreen('themes');
      }
    } finally {
      setStartingTheme(null);
    }
  };

  const startReview = () => {
    const items = reviewItems(learn, Date.now());
    if (!items.length) return;
    tapHaptic();
    beginPractice('review', '', 'Révision', REVIEW_TIME_S, items);
  };

  /** Réponse d'entraînement : indice choisi, ou -1 (temps écoulé). Corrigée ici, rangée au carnet. */
  const practicePick = useCallback(
    (choice: number) => {
      if (!practice || practice.verdict) return;
      if (choice >= 0) tapHaptic();
      const item = practice.items[practice.index];
      const ok = choice >= 0 && item.choices[choice] === item.good;
      const review = practice.mode === 'review';
      const rec = recordAnswer(learn, item, ok, { review, now: Date.now() });
      commitLearn(review ? rec.state : countThemeAnswer(rec.state, practice.theme, ok));
      const results = [...practice.results, ok];
      const correct = results.filter(Boolean).length;
      setPractice({
        ...practice,
        results,
        mastered: practice.mastered + (rec.mastered ? 1 : 0),
        verdict: {
          pick: choice,
          at: Date.now(),
          result: {
            correct: ok,
            late: false,
            gain: 0,
            good: item.choices.indexOf(item.good),
            answer: item.answer,
            ref: item.ref,
            score: correct,
            correctCount: correct,
            finished: practice.index + 1 >= practice.items.length
          }
        }
      });
    },
    [practice, learn, commitLearn]
  );

  const practiceNext = () => {
    if (!practice) return;
    tapHaptic();
    if (practice.index + 1 >= practice.items.length) return setScreen('practiceEnd');
    setPractice({ ...practice, index: practice.index + 1, deadline: Date.now() + practice.time * 1000, verdict: null });
  };

  const openPassage = useCallback((ref: string) => {
    const p = parseQuizRef(ref);
    if (!p) return;
    tapHaptic();
    setPassage(p);
  }, []);
  const closePassage = useCallback(() => setPassage(null), []);

  // --- Classement ------------------------------------------------------------

  const loadBoard = useCallback(
    async (p: LeaderboardPeriod) => {
      setPeriod(p);
      setBoard(null);
      setBoardError('');
      try {
        setBoard(await fetchLeaderboard(p));
      } catch (err) {
        if (!handleAuthLoss(err)) setBoardError(messageOf(err));
      }
    },
    [handleAuthLoss]
  );

  const openBoard = (p: LeaderboardPeriod = 'day') => {
    tapHaptic();
    setScreen('board');
    void loadBoard(p);
  };

  // --- Rendu -----------------------------------------------------------------

  const day = today?.day ?? localDay();
  const labels = dayLabels(day);
  const countdown = formatCountdown(endsAt ? (endsAt - now) / 1000 : 0);
  const welcomeCountdown = (() => {
    const [h, m, s] = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    })
      .format(now)
      .split(':')
      .map(Number);
    return formatCountdown(86400 - (h * 3600 + m * 60 + s));
  })();
  const month = contest?.month ?? day.slice(0, 7);
  const monthLeft = formatMonthLeft(contestEndsAt ? (contestEndsAt - now) / 1000 : 0);
  const rankLabel =
    today?.attempt.rank != null ? `${ord(today.attempt.rank)} sur ${fmt(today.players)}` : 'classement en cours';

  let content: React.ReactNode = null;
  if (screen === 'loading') {
    content = <div className="qz-screen qz-loading" aria-busy="true" />;
  } else if (screen === 'welcome') {
    content = (
      <QuizWelcome
        dateLabel={labels.short}
        countdown={welcomeCountdown}
        onSignup={() => {
          tapHaptic();
          setError('');
          setScreen('signup');
        }}
        onLogin={() => {
          tapHaptic();
          setError('');
          setScreen('login');
        }}
        onClose={close}
      />
    );
  } else if (screen === 'signup' || screen === 'login') {
    content = (
      <QuizAuth
        key={screen}
        mode={screen}
        initialEmail={screen === 'login' ? loginEmail : ''}
        busy={busy}
        error={error}
        onSubmit={submitAuth}
        onBack={() => {
          setError('');
          setScreen('welcome');
        }}
        onSwap={() => {
          setError('');
          setScreen(screen === 'signup' ? 'login' : 'signup');
        }}
        onClearError={() => setError('')}
        onForgot={openForgot}
      />
    );
  } else if (screen === 'password') {
    content = (
      <QuizPassword
        view={pwView}
        email={pwEmail}
        from={pwFrom}
        busy={busy}
        error={error}
        resendIn={Math.max(0, Math.ceil((pwResendAt - now) / 1000))}
        onEmail={setPwEmail}
        onSend={() => void sendResetLink()}
        onResend={() => {
          tapHaptic();
          void sendResetLink();
        }}
        onEditEmail={() => {
          tapHaptic();
          setError('');
          setPwView('forgot');
        }}
        onSubmitReset={(password, confirm) => void submitNewPassword(password, confirm)}
        onLogin={() => {
          tapHaptic();
          setError('');
          setLoginEmail(pwEmail.trim());
          setScreen('login');
        }}
        onClearError={() => setError('')}
      />
    );
  } else if (screen === 'verify' && user) {
    content = (
      <QuizVerify
        email={user.email}
        busy={busy}
        error={error}
        info={info}
        resendIn={Math.max(0, Math.ceil((resendAt - now) / 1000))}
        onSubmit={submitCode}
        onResend={() => {
          tapHaptic();
          setInfo('');
          void requestCode(true);
        }}
        onLogout={doLogout}
        onClearError={() => setError('')}
        onClose={close}
      />
    );
  } else if (screen === 'hub' && user) {
    content = today ? (
      <QuizHub
        user={user}
        today={today}
        dateLong={labels.long}
        countdown={countdown}
        top3={top3}
        contest={contest?.contest ?? null}
        nextContest={
          contest?.next
            ? {
                contest: contest.next,
                monthOf: monthOfLabel(contest.next.month),
                startsIn: formatMonthLeft(
                  contestEndsAt ? (contestEndsAt - now) / 1000 + (contest.nextStartsIn - contest.secondsLeft) : 0
                )
              }
            : null
        }
        monthOf={monthOfLabel(month)}
        monthRank={monthRank}
        monthLeft={monthLeft}
        busy={busy}
        onStart={() => {
          tapHaptic();
          void serveQuestion();
        }}
        onResult={() => {
          tapHaptic();
          void openResult();
        }}
        onBoard={() => openBoard('day')}
        onBoardMonth={() => openBoard('month')}
        win={win}
        onWin={() => {
          tapHaptic();
          setScreen('win');
        }}
        onAdmin={() => {
          tapHaptic();
          setScreen('admin');
        }}
        onLogout={doLogout}
        onDeleteAccount={askDeleteAccount}
        onProgress={() => {
          tapHaptic();
          setScreen('progress');
        }}
        onClose={close}
        learn={{ level: learn.level, due: dueEntries(learn, now).length, total: carnetEntries(learn).length }}
        tab={hubTab}
        onTab={(t) => {
          tapHaptic();
          setHubTab(t);
        }}
        onLevel={setLevel}
        onThemes={openThemes}
        onCarnet={openCarnet}
      />
    ) : (
      <div className="qz-screen qz-loading">
        {error && (
          <div className="qz-offline">
            <p role="alert">{error}</p>
            <button type="button" className="qz-btn qz-btn--gold" onClick={() => void loadHub()}>
              Réessayer
            </button>
            <button type="button" className="qz-btn qz-btn--ghost" onClick={close}>
              Fermer
            </button>
          </div>
        )}
      </div>
    );
  } else if (screen === 'play' && play) {
    content = (
      <QuizPlay
        question={play.question}
        deadline={play.deadline}
        pendingPick={play.pendingPick}
        verdict={play.verdict}
        results={play.results}
        score={play.score}
        error={error}
        onPick={pick}
        onNext={nextStep}
        onQuit={quit}
        reported={reportedOn(play.question.day).includes(play.question.index)}
        onReport={(reason, note) => report(play.question.day, play.question.index, reason, note)}
        onPassage={openPassage}
      />
    );
  } else if (screen === 'result' && review) {
    content = (
      <QuizResult
        review={review}
        rankLabel={rankLabel}
        reported={reportedOn(review.day)}
        onReport={(index, reason, note) => report(review.day, index, reason, note)}
        onPassage={openPassage}
        onBoard={() => openBoard('day')}
        onHub={() => {
          tapHaptic();
          setScreen('hub');
        }}
      />
    );
  } else if (screen === 'win' && win) {
    content = (
      <QuizWin
        key={win.month}
        win={win}
        onSubmit={async (address) => {
          try {
            const w = await submitWinAddress(win.month, address);
            tapHaptic();
            setWin(w);
          } catch (err) {
            if (handleAuthLoss(err)) return;
            // Colis parti entre-temps : on affiche le suivi à jour.
            if (err instanceof QuizApiError && err.code === 'already_shipped') {
              void fetchWin().then((w) => w && setWin(w)).catch(() => {});
            }
            throw err;
          }
        }}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
          void loadHub();
        }}
      />
    );
  } else if (screen === 'admin' && user?.isAdmin) {
    content = (
      <QuizAdmin
        currentMonth={month}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
          void loadHub();
        }}
      />
    );
  } else if (screen === 'board' && user) {
    content = (
      <QuizBoard
        user={user}
        period={period}
        board={board}
        error={boardError}
        dateLabel={labels.short}
        monthLabel={monthName(month)}
        monthEnd={monthEndLabel(month)}
        monthLeft={monthLeft}
        contest={contest?.contest ?? null}
        totalQuestions={today?.total ?? 20}
        onPeriod={(p) => {
          tapHaptic();
          void loadBoard(p);
        }}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
          void loadHub();
        }}
      />
    );
  } else if (screen === 'progress' && user) {
    content = (
      <QuizProgress
        progress={user.progress}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
        }}
        onPrestige={async () => {
          try {
            const u = await takePrestige();
            tapHaptic();
            setUser(u);
          } catch (err) {
            if (handleAuthLoss(err)) return;
            throw new Error(messageOf(err));
          }
        }}
      />
    );
  } else if (screen === 'themes' && user) {
    content = (
      <QuizThemes
        level={learn.level}
        stats={learn.stats}
        counts={themeCounts}
        starting={startingTheme}
        error={learnError}
        onLevel={setLevel}
        onPick={(t) => void startTheme(t)}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
        }}
      />
    );
  } else if (screen === 'carnet' && user) {
    content = (
      <QuizCarnet
        learn={learn}
        now={now}
        onReview={startReview}
        onBack={() => {
          tapHaptic();
          setScreen('hub');
        }}
      />
    );
  } else if (screen === 'practice' && practice) {
    const item = practice.items[practice.index];
    const correct = practice.results.filter(Boolean).length;
    content = (
      <QuizPlay
        question={{
          day: '',
          index: practice.index,
          total: practice.items.length,
          text: item.q,
          choices: item.choices,
          timeLimit: practice.time,
          remaining: practice.time,
          score: correct,
          correct,
          answers: practice.results
        }}
        deadline={practice.deadline}
        pendingPick={null}
        verdict={practice.verdict}
        results={practice.results}
        score={correct}
        error=""
        onPick={practicePick}
        onNext={practiceNext}
        onQuit={() => {
          tapHaptic();
          setScreen(practice.mode === 'review' ? 'carnet' : 'themes');
          setPractice(null);
        }}
        onPassage={openPassage}
        practice={{ title: practice.title, lastLabel: 'Terminer' }}
      />
    );
  } else if (screen === 'practiceEnd' && practice) {
    content = (
      <QuizPracticeEnd
        title={practice.title}
        review={practice.mode === 'review'}
        results={practice.results}
        mastered={practice.mastered}
        onAgain={() => {
          if (practice.mode === 'review') openCarnet();
          else void startTheme(practice.theme);
        }}
        onCarnet={openCarnet}
        onHub={() => {
          tapHaptic();
          setPractice(null);
          setScreen('hub');
        }}
      />
    );
  }

  return (
    <IonPage className="qz-page">
      {content}
      {passage && (
        <QuizPassageSheet
          passage={passage}
          onClose={closePassage}
          onOpenBible={() => {
            setPassage(null);
            navigate(passagePath(passage));
          }}
        />
      )}
      {screen === 'hub' && today && error && (
        <p role="alert" className="qz-toast">
          {error}
        </p>
      )}
    </IonPage>
  );
};

export default Quiz;
