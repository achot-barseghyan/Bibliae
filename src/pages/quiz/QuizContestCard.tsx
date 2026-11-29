import { useState } from 'react';
import type { QuizContest } from '../../services/quizApi';
import { ord } from './quizFormat';
import { QuizStars } from './quizShared';

const ROMAN_RULES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

interface Props {
  contest: QuizContest;
  /** « de novembre » */
  monthOf: string;
  /** Place du joueur au classement du mois, null s'il n'a pas encore joué ce mois-ci. */
  monthRank: number | null;
  /** « 2 j 12 h » */
  monthLeft: string;
  onBoardMonth: () => void;
  /** Concours programmé pour un mois à venir : « Début dans … » au lieu de la place et du temps restant. */
  upcoming?: { startsIn: string };
  /** Aperçu (page admin) : rien n'est cliquable ni atteignable au clavier. */
  preview?: boolean;
}

/** Bandeau « Lot du mois » de l'onglet Mois du classement. */
export function QuizPrizeBanner({ contest, subtitle }: { contest: QuizContest; subtitle: string }) {
  return (
    <div className="qz-board-prize">
      <span className="qz-board-prize-niche" aria-hidden="true">
        {contest.imageUrl && <img src={contest.imageUrl} alt="" />}
      </span>
      <span className="qz-board-prize-text">
        <span className="qz-board-prize-kicker">Lot du mois</span>
        <span className="qz-board-prize-title">{contest.title}</span>
        <span className="qz-board-prize-sub">{subtitle}</span>
      </span>
    </div>
  );
}

/** Carte du concours du mois sur la page du joueur : lot, place, temps restant et règlement. */
const QuizContestCard: React.FC<Props> = ({
  contest,
  monthOf,
  monthRank,
  monthLeft,
  onBoardMonth,
  upcoming,
  preview = false
}) => {
  const tab = preview ? -1 : undefined;
  const [showRules, setShowRules] = useState(false);
  const rulesId = `qz-contest-rules-${contest.month}`;

  return (
    <section className="qz-contest qz-in" style={{ animationDelay: '200ms' }} aria-label={`Concours ${monthOf}`}>
      <QuizStars height={200} />
      <div className="qz-contest-top">
        <div className="qz-contest-niche">
          <span className="qz-contest-niche-bg">
            {contest.imageUrl && <img className="qz-contest-img" src={contest.imageUrl} alt={contest.alt || contest.title} />}
          </span>
        </div>
        <div className="qz-contest-text">
          <span className="qz-contest-chip">
            <span className="qz-live-dot" aria-hidden="true" />
            {upcoming ? `Bientôt · concours ${monthOf}` : `Concours ${monthOf}`}
          </span>
          <h3 className="qz-contest-title">
            Le 1<sup>er</sup> du mois {upcoming ? 'gagnera' : 'gagne'} <em>{contest.short}</em>
          </h3>
          {contest.desc && <p className="qz-contest-desc">{contest.desc}</p>}
          {upcoming ? (
            <div className="qz-contest-stats is-single">
              <div>
                <p className="qz-contest-stat qz-tabular">{upcoming.startsIn}</p>
                <p className="qz-contest-stat-label">Début dans</p>
              </div>
            </div>
          ) : (
            <div className="qz-contest-stats">
              <div>
                <p className="qz-contest-stat qz-tabular">{monthRank ? ord(monthRank) : '–'}</p>
                <p className="qz-contest-stat-label">Ta place</p>
              </div>
              <div>
                <p className="qz-contest-stat qz-tabular">{monthLeft}</p>
                <p className="qz-contest-stat-label">Restants</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="qz-contest-actions">
        {!upcoming && (
          <button type="button" className="qz-btn qz-btn--gold qz-contest-board" onClick={onBoardMonth} tabIndex={tab}>
            Classement du mois
            <span className="qz-shine" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="qz-btn qz-btn--ghost qz-contest-rules-btn"
          aria-expanded={showRules}
          aria-controls={rulesId}
          tabIndex={tab}
          onClick={() => !preview && setShowRules((v) => !v)}
        >
          {showRules ? 'Masquer' : 'Règlement'}
        </button>
      </div>
      {showRules && (
        <ol id={rulesId} className="qz-contest-rules">
          {contest.rules.map((t, i) => (
            <li key={i}>
              <span className="qz-contest-rule-n" aria-hidden="true">
                {ROMAN_RULES[i] ?? i + 1}
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};

export default QuizContestCard;
