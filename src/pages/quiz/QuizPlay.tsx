import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import type { QuizAnswerResult, QuizQuestion, ReportReason } from '../../services/quizApi';
import { CloseIcon } from '../../components/nav/icons';
import { ROMAN, fmt, openPhrase, useTicker } from './quizFormat';
import QuizReportSheet from './QuizReportSheet';
import { parseQuizRef } from './quizRef';
import { QuizStars } from './quizShared';

export interface Verdict {
  pick: number;
  /** Question ouverte : mot envoyé. */
  text?: string;
  result: QuizAnswerResult;
  at: number;
}

interface Props {
  question: QuizQuestion;
  /** Instant (ms) où le chrono de la question atteint zéro. */
  deadline: number;
  /** Réponse envoyée, en attente du serveur. */
  pendingPick: number | null;
  verdict: Verdict | null;
  /** Réussite de chaque question déjà répondue. */
  results: boolean[];
  score: number;
  error: string;
  /** Indice choisi, ou -1 (temps écoulé) ; question ouverte : 0 et le mot tapé. */
  onPick: (pick: number, text?: string) => void;
  onNext: () => void;
  onQuit: () => void;
  /** Question en cours déjà signalée par le joueur. */
  reported?: boolean;
  /** Signale une erreur sur la question en cours (après la réponse) ; absent : pas de bouton. */
  onReport?: (reason: ReportReason, note: string) => Promise<void>;
  /** Ouvre le passage biblique cité par la réponse. */
  onPassage?: (ref: string) => void;
  /** Entraînement : titre de la séance (« Évangiles »), bonnes réponses au lieu des points. */
  practice?: { title: string; lastLabel: string };
}

/** Une question : vitraux de progression, médaillon-minuteur, propositions, verdict. */
const QuizPlay: React.FC<Props> = ({
  question,
  deadline,
  pendingPick,
  verdict,
  results,
  score,
  error,
  onPick,
  onNext,
  onQuit,
  reported = false,
  onReport,
  onPassage,
  practice
}) => {
  const now = useTicker(100);
  const locked = verdict != null || pendingPick != null;
  const remaining = verdict
    ? Math.max(0, (deadline - verdict.at) / 1000)
    : Math.max(0, (deadline - now) / 1000);
  const limit = question.timeLimit;

  useEffect(() => {
    if (!locked && remaining <= 0) onPick(-1);
  }, [locked, remaining, onPick]);

  const r = verdict?.result;
  const isLast = question.index + 1 >= question.total;
  const showGain = !practice && r && r.gain > 0 && now - verdict.at < 1300;
  const canRead = !!(r?.ref && onPassage && parseQuizRef(r.ref));

  // Question ouverte : mot en cours de saisie, vidé à chaque question.
  // Le champ reste le même d'une question à l'autre et n'est jamais désactivé : il garde
  // le focus, donc le clavier reste ouvert pendant toute la partie (iOS ne rouvre pas
  // le clavier sur un focus donné par le code, seulement après un toucher).
  const [draft, setDraft] = useState('');
  const [reporting, setReporting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setDraft('');
    setReporting(false);
    if (!question.open) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    // Android : le focus seul n'ouvre pas toujours le clavier.
    if (Capacitor.getPlatform() === 'android') void Keyboard.show().catch(() => {});
  }, [question.index, question.open]);
  const typed = verdict ? (verdict.pick === -1 ? '' : (verdict.text ?? '')) : draft;
  const openState = r ? (r.correct ? 'is-ok' : 'is-ko') : '';
  const submitOpen = () => {
    // Après la réponse, « Entrée » passe à la question suivante sans fermer le clavier.
    if (r) return onNext();
    const word = draft.trim();
    if (word && !locked) onPick(0, word);
  };
  /** Sur les boutons, garde le focus dans le champ : le clavier ne se ferme pas au toucher. */
  const keepKeyboard = question.open ? (e: React.PointerEvent | React.MouseEvent) => e.preventDefault() : undefined;

  return (
    <div className="qz-screen qz-play">
      <QuizStars height={300} />
      <div className="qz-topbar">
        <button type="button" className="qz-round-btn qz-round-btn--sm" aria-label="Quitter le quiz" onClick={onQuit}>
          <CloseIcon size={12} />
        </button>
        <span className="qz-kicker">
          {practice ? `${practice.title} ·` : question.open ? 'Question ouverte' : 'Question'} {question.index + 1} /{' '}
          {question.total}
        </span>
        <span className="qz-play-score qz-tabular" aria-label={practice ? `${score} bonnes réponses` : undefined}>
          {practice ? `✓ ${score}` : fmt(score)}
          {showGain && <span className="qz-play-gain">+{r.gain}</span>}
        </span>
      </div>

      <div className="qz-segs" aria-hidden="true">
        {Array.from({ length: question.total }, (_, i) => {
          const done = i < results.length;
          const cls = done ? (results[i] ? 'is-ok' : 'is-ko') : i === question.index ? 'is-current' : '';
          return <span key={i} className={`qz-seg ${cls}`} />;
        })}
      </div>

      <div className="qz-timer" role="timer" aria-label={`${Math.ceil(remaining)} secondes restantes`}>
        <div
          className="qz-timer-arc"
          style={
            {
              '--qz-deg': `${Math.round((360 * remaining) / limit)}deg`,
              '--qz-arc': remaining > 6 ? '#F0D58E' : '#E0705A'
            } as CSSProperties
          }
        />
        <div className="qz-timer-glass" />
        <div className="qz-timer-core">
          <span className="qz-flame" style={{ opacity: remaining > 0 ? 1 : 0.15 }} />
          <span className="qz-timer-sec qz-tabular">{Math.ceil(remaining)}</span>
        </div>
      </div>

      <div key={`q${question.index}`} className="qz-question qz-card-in">
        <span className="qz-question-star" aria-hidden="true">
          ✦
        </span>
        <p>{question.text}</p>
      </div>

      {question.open ? (
        <form
          className="qz-open"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitOpen();
          }}
        >
          <div className={`qz-open-tile qz-choice-in ${openState}`}>
            <span className="qz-choice-lines" aria-hidden="true" />
            <div className="qz-open-phrase">
              {question.pre && <span>{question.pre}</span>}
              <span className="qz-open-slot">
                <input
                  ref={inputRef}
                  className="qz-open-input"
                  aria-label="Ta réponse, en un seul mot"
                  value={typed}
                  size={Math.max(5, Math.min(14, typed.length + 2))}
                  maxLength={40}
                  placeholder={locked ? '' : 'un mot'}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint={r ? 'next' : 'done'}
                  aria-readonly={locked}
                  onChange={(e) => {
                    // Pas désactivé (le clavier se fermerait) : on ignore la saisie une fois la réponse partie.
                    if (!locked) setDraft(e.target.value.replace(/\s+/g, ''));
                  }}
                />
                {!locked && <span className="qz-open-line" aria-hidden="true" />}
              </span>
              {question.post && <span>{question.post}</span>}
            </div>
            {r?.correct && <span className="qz-shine qz-shine--once" aria-hidden="true" />}
          </div>
          <p className="qz-open-hint">
            <span aria-hidden="true" />
            {r
              ? verdict.pick === -1 || r.late
                ? 'Temps écoulé'
                : r.correct
                  ? 'Bonne réponse'
                  : "Ce n'est pas le bon mot"
              : 'Un seul mot · les accents et majuscules ne comptent pas'}
          </p>
          {!r && (
            <button
              type="submit"
              className={`qz-btn qz-open-submit${draft.trim() ? ' is-ready' : ''}`}
              disabled={!draft.trim() || locked}
              onPointerDown={keepKeyboard}
              onMouseDown={keepKeyboard}
            >
              {pendingPick != null ? 'Un instant…' : 'Valider'}
            </button>
          )}
          {error && (
            <p role="alert" className="qz-error">
              {error}
            </p>
          )}
        </form>
      ) : (
      <div className="qz-choices">
        {question.choices.map((label, i) => {
          const mine = verdict ? verdict.pick === i : pendingPick === i;
          let state = '';
          let mark = ROMAN[i];
          if (r) {
            if (i === r.good) {
              state = mine ? 'is-good is-mine' : 'is-good';
              mark = '✓';
            } else if (mine) {
              state = 'is-wrong';
              mark = '✕';
            } else state = 'is-dim';
          } else if (mine) state = 'is-pending';
          return (
            <button
              key={`${question.index}-${i}`}
              type="button"
              className={`qz-choice qz-choice-in ${state}`}
              style={{ animationDelay: `${120 + i * 70}ms` }}
              onClick={() => onPick(i)}
              disabled={locked}
            >
              <span className="qz-choice-lines" aria-hidden="true" />
              <span className="qz-choice-mark">{mark}</span>
              <span className="qz-choice-label">{label}</span>
              {r && i === r.good && <span className="qz-shine qz-shine--once" aria-hidden="true" />}
            </button>
          );
        })}
        {error && (
          <p role="alert" className="qz-error">
            {error}
          </p>
        )}
      </div>
      )}

      {r && (
        <div className={`qz-verdict ${r.correct ? 'is-ok' : 'is-ko'}`} role="status">
          <div className="qz-verdict-head">
            <span className="qz-verdict-title">
              {r.correct ? 'Juste !' : verdict.pick === -1 || r.late ? 'Temps écoulé' : 'Pas cette fois'}
            </span>
            {!practice && <span className="qz-verdict-pts">{r.correct ? `+${r.gain} pts` : '0 pt'}</span>}
          </div>
          <p className="qz-verdict-answer">
            {r.correct ? (r.fuzzy ? 'Accepté malgré une petite faute. On écrit : ' : '') : 'La bonne réponse : '}
            {r.answer}
          </p>
          {r.ref && <p className="qz-verdict-ref">{r.ref}</p>}
          <button
            type="button"
            className="qz-btn qz-verdict-btn"
            onClick={onNext}
            onPointerDown={isLast ? undefined : keepKeyboard}
            onMouseDown={isLast ? undefined : keepKeyboard}
          >
            {isLast ? (practice?.lastLabel ?? 'Voir mon résultat') : 'Question suivante →'}
          </button>
          {(canRead || onReport) && (
            <div className="qz-verdict-links">
              {canRead && (
                <button
                  type="button"
                  className="qz-passage-btn"
                  onClick={() => onPassage?.(r.ref)}
                  onPointerDown={keepKeyboard}
                  onMouseDown={keepKeyboard}
                >
                  <span aria-hidden="true">✚</span>
                  Lire le passage
                </button>
              )}
              {onReport && (
                <button
                  type="button"
                  className={`qz-flag-btn${reported ? ' is-done' : ''}`}
                  disabled={reported}
                  onClick={() => setReporting(true)}
                >
                  <span aria-hidden="true">⚑</span>
                  {reported ? 'Signalé, merci' : 'Signaler une erreur'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      {r && reporting && onReport && (
        <QuizReportSheet
          question={question.text}
          open={!!question.open}
          expected={question.open ? r.answer : (question.choices[r.good] ?? r.answer)}
          mine={
            verdict.pick === -1 || r.late
              ? ''
              : question.open
                ? openPhrase(question.pre ?? '', verdict.text ?? '', question.post ?? '')
                : (question.choices[verdict.pick] ?? '')
          }
          onSend={onReport}
          onClose={() => setReporting(false)}
        />
      )}
    </div>
  );
};

export default QuizPlay;
