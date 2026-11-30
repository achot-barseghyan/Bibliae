import { QuizStars } from './quizShared';

interface Props {
  /** « Évangiles », ou « Révision » pour une séance du carnet. */
  title: string;
  review: boolean;
  /** Réussite de chaque question, dans l'ordre. */
  results: boolean[];
  /** Révision : questions acquises pendant la séance. */
  mastered: number;
  onAgain: () => void;
  onCarnet: () => void;
  onHub: () => void;
}

/** Fin d'une séance d'entraînement ou de révision. */
const QuizPracticeEnd: React.FC<Props> = ({ title, review, results, mastered, onAgain, onCarnet, onHub }) => {
  const n = results.length;
  const c = results.filter(Boolean).length;
  const wrong = n - c;
  const heading = c === n ? 'Parfait !' : c >= n * 0.7 ? 'Très bien' : c >= n * 0.4 ? 'Bon entraînement' : 'Courage, ça rentre';
  const text = review
    ? (mastered ? `${mastered} question${mastered > 1 ? 's' : ''} acquise${mastered > 1 ? 's' : ''}. ` : '') +
      (wrong ? `${wrong} reviendr${wrong > 1 ? 'ont' : 'a'} demain.` : 'Toutes tes réponses sont justes.')
    : wrong
      ? `${wrong} question${wrong > 1 ? 's' : ''} ajoutée${wrong > 1 ? 's' : ''} à ton carnet de révision.`
      : 'Aucune erreur, rien à ajouter au carnet.';

  return (
    <div className="qz-screen qz-pend">
      <QuizStars height={300} />
      <div className="qz-topbar">
        <button type="button" className="qz-round-btn" aria-label="Retour au quiz" onClick={onHub}>
          ←
        </button>
        <span className="qz-kicker">{title}</span>
        <span className="qz-topbar-spacer" />
      </div>
      <div className="qz-pend-dots" role="img" aria-label={`${c} bonnes réponses sur ${n}`}>
        {results.map((ok, i) => (
          <span key={i} className={ok ? 'is-ok' : 'is-ko'} style={{ animationDelay: `${i * 70}ms` }} />
        ))}
      </div>
      <div className="qz-pend-head">
        <p className="qz-pend-score qz-tabular">
          {c} / {n}
        </p>
        <h1 className="qz-pend-title">{heading}</h1>
        <p className="qz-pend-text">{text}</p>
      </div>
      <div className="qz-pend-actions">
        <button type="button" className="qz-btn qz-btn--gold" onClick={onAgain}>
          {review ? 'Retour au carnet' : 'Encore 10 questions'}
          <span className="qz-shine" aria-hidden="true" />
        </button>
        {!review && (
          <button type="button" className="qz-btn qz-btn--ghost" onClick={onCarnet}>
            Voir mon carnet
          </button>
        )}
        <button type="button" className="qz-pend-back" onClick={onHub}>
          Retour au quiz
        </button>
      </div>
    </div>
  );
};

export default QuizPracticeEnd;
