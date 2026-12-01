import { useState } from 'react';
import type { QuizProgress as Progress } from '../../services/quizApi';
import { fmt } from './quizFormat';
import {
  FRAMES,
  MAX_LEVEL,
  RANKS,
  XP_RULES,
  frameOf,
  levelRatio,
  nextRank,
  jubileeName,
  rankOf
} from './quizLevels';
import { Medallion, QuizStars } from './quizShared';
import QuizPrestigeSheet from './QuizPrestigeSheet';

interface Props {
  progress: Progress;
  onBack: () => void;
  /** Passe au prestige suivant ; rejette avec un message à afficher. */
  onPrestige: () => Promise<void>;
}

/** Progression : niveau et barre d'XP, jubilé (prestige), médaillons gagnés et barème de l'expérience. */
const QuizProgress: React.FC<Props> = ({ progress, onBack, onPrestige }) => {
  const [sheet, setSheet] = useState(false);
  const { level, levelXp, levelNeed, prestige } = progress;
  const rank = rankOf(level);
  const next = nextRank(level);
  const frame = frameOf(prestige);
  const nextFrame = FRAMES[Math.min(prestige, FRAMES.length - 1)];
  const atMax = level >= MAX_LEVEL;
  const hint = !levelNeed
    ? 'Tu as atteint le niveau maximum.'
    : `Encore ${fmt(levelNeed - levelXp)} XP pour le niveau ${level + 1}${
        next ? `. Prochain médaillon au niveau ${next.level} : ${next.name}.` : '.'
      }`;
  const owned = RANKS.filter((r) => r.level <= level).length;
  const currentFrame = Math.min(prestige, FRAMES.length) - 1;

  return (
    <div className="qz-screen qz-prog">
      <div className="qz-prog-band">
        <QuizStars height={360} />
        <div className="qz-topbar">
          <button type="button" className="qz-round-btn" aria-label="Retour" onClick={onBack}>
            ←
          </button>
          <span className="qz-kicker">Progression</span>
          <span className="qz-topbar-spacer" />
        </div>
        <div className="qz-prog-hero">
          <span className="qz-prog-rays" aria-hidden="true" />
          <span className="qz-prog-glow" aria-hidden="true" />
          {frame && (
            <span
              className={`qz-prog-frame${prestige >= FRAMES.length ? ' is-vitrail' : ''}`}
              style={{ background: frame.ring }}
              aria-hidden="true"
            />
          )}
          <img src={rank.src} alt={`Médaillon : ${rank.alt}`} width={200} height={200} draggable={false} />
        </div>
        <div className="qz-prog-title qz-in" style={{ animationDelay: '300ms' }}>
          <p className="qz-kicker">
            {prestige ? `${jubileeName(prestige)} · ` : ''}Niveau {level}
          </p>
          <h1>{rank.name}</h1>
        </div>
        <div className="qz-prog-bar qz-in" style={{ animationDelay: '450ms' }}>
          <div className="qz-prog-bar-labels qz-tabular">
            <span>Niv. {level}</span>
            <span>{levelNeed ? `${fmt(levelXp)} / ${fmt(levelNeed)} XP` : 'Niveau maximum'}</span>
            <span>Niv. {Math.min(MAX_LEVEL, level + 1)}</span>
          </div>
          <div
            className="qz-prog-track"
            role="progressbar"
            aria-label={`Expérience du niveau ${level}`}
            aria-valuemin={0}
            aria-valuemax={levelNeed || 1}
            aria-valuenow={levelNeed ? levelXp : 1}
            aria-valuetext={levelNeed ? `${levelXp} sur ${levelNeed} XP` : 'Niveau maximum'}
          >
            <span style={{ width: `${Math.round(levelRatio(progress) * 100)}%` }} />
          </div>
          <p className="qz-prog-hint">{hint}</p>
        </div>
      </div>

      {atMax && (
        <div className="qz-prog-up">
          <p className="qz-prog-up-kicker">Niveau maximum atteint</p>
          <p className="qz-prog-up-title">Entrer dans le {jubileeName(prestige + 1)}</p>
          <p className="qz-prog-up-text">
            Tu repars au niveau 1 avec le médaillon de la Bible. Tu gardes pour toujours le cadre {nextFrame.of} autour de
            ton médaillon et la mention {jubileeName(prestige + 1)} dans le classement.
          </p>
          <button type="button" className="qz-prog-up-btn" aria-haspopup="dialog" onClick={() => setSheet(true)}>
            Entrer dans le {jubileeName(prestige + 1)}
          </button>
        </div>
      )}

      <div className="qz-prog-head">
        <p className="qz-kicker qz-kicker--or">Les médaillons</p>
        <h2 className="qz-h3">
          {owned} sur {RANKS.length} obtenus
        </h2>
      </div>
      <ul className="qz-prog-card qz-prog-ranks">
        {RANKS.map((r, i) => {
          const got = level >= r.level;
          const current = r === rank;
          return (
            <li
              key={r.level}
              className={`qz-prog-rank qz-row${got ? ' is-got' : ''}${current ? ' is-current' : ''}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="qz-prog-rank-img">
                {current && <span className="qz-prog-rank-glow" aria-hidden="true" />}
                <img src={r.src} alt={got ? r.alt : `${r.alt}, verrouillé`} width={84} height={84} draggable={false} />
                {!got && (
                  <span className="qz-prog-lock" aria-hidden="true">
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="none">
                      <rect x="1" y="6" width="10" height="7" rx="1.5" fill="currentColor" />
                      <path d="M3.5 6V4a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  </span>
                )}
              </span>
              <span className="qz-prog-tile-name">{r.name}</span>
              <span className={`qz-prog-tag is-${current ? 'current' : got ? 'got' : 'locked'}`}>
                {current ? 'Actuel' : `Niveau ${r.level}`}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="qz-prog-head">
        <p className="qz-kicker qz-kicker--or">Les jubilés</p>
        <h2 className="qz-h3">{prestige ? `${jubileeName(prestige)} célébré` : `Au niveau ${MAX_LEVEL}, le jubilé te fait repartir au niveau 1`}</h2>
      </div>
      <ul className="qz-prog-card qz-prog-frames">
        {FRAMES.map((f, i) => {
          const got = prestige >= i + 1;
          const tag = got ? (i === currentFrame ? 'Actuel' : 'Obtenu') : i === prestige ? 'Prochain' : 'Verrouillé';
          return (
            <li key={f.of} className={`qz-prog-frame-tile${got ? ' is-got' : ''}`}>
              <Medallion level={MAX_LEVEL} prestige={i + 1} size={76} />
              <span className="qz-prog-tile-name">{jubileeName(i + 1)}</span>
              <span className="qz-prog-tile-desc">Cadre {f.of}</span>
              <span className={`qz-prog-tag is-${got ? (tag === 'Actuel' ? 'current' : 'got') : i === prestige ? 'next' : 'locked'}`}>
                {tag}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="qz-prog-rules">
        <p className="qz-kicker">Gagner de l'expérience</p>
        <dl>
          {XP_RULES.map((r) => (
            <div key={r.text} className={r.none ? 'is-none' : undefined}>
              <dt>{r.text}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {sheet && <QuizPrestigeSheet progress={progress} onConfirm={onPrestige} onClose={() => setSheet(false)} />}
    </div>
  );
};

export default QuizProgress;
