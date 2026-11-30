import { LEVELS, type LearnLevel } from './quizLearn';

interface Props {
  level: LearnLevel;
  /** Questions du carnet à revoir aujourd'hui, et en tout. */
  due: number;
  total: number;
  onLevel: (level: LearnLevel) => void;
  onThemes: () => void;
  onCarnet: () => void;
}

const TIPS = [
  'Choisis ton niveau : il change le nombre de choix et le temps pour répondre.',
  'Entraîne-toi par thème, 10 questions à la fois. Rien ne compte pour le classement.',
  "Tes erreurs vont dans ton carnet et reviennent au bon moment jusqu'à ce que tu les saches."
];

/** Onglet « Apprendre » du tableau de bord : niveau, entraînement par thème, carnet de révision. */
const QuizLearnCard: React.FC<Props> = ({ level, due, total, onLevel, onThemes, onCarnet }) => (
  <div className="qz-learn">
    <div className="qz-learn-levels qz-in">
      <p className="qz-learn-levels-lbl" id="qz-learn-level">
        Ton niveau
      </p>
      <div className="qz-learn-level-grid" role="radiogroup" aria-labelledby="qz-learn-level">
        {LEVELS.map((l) => (
          <button
            key={l.key}
            type="button"
            role="radio"
            aria-checked={level === l.key}
            className={`qz-learn-level${level === l.key ? ' is-on' : ''}`}
            onClick={() => onLevel(l.key)}
          >
            <span className="qz-learn-level-glyph" aria-hidden="true">
              {l.glyph}
            </span>
            <span className="qz-learn-level-label">{l.label}</span>
            <span className="qz-learn-level-desc">{l.desc}</span>
          </button>
        ))}
      </div>
    </div>
    <div className="qz-learn-tiles qz-in" style={{ animationDelay: '120ms' }}>
      <button type="button" className="qz-learn-tile is-themes" onClick={onThemes}>
        <span className="qz-learn-tile-rosace" aria-hidden="true" />
        <span className="qz-learn-tile-niche" aria-hidden="true">
          ✦
        </span>
        <span className="qz-learn-tile-title">Par thème</span>
        <span className="qz-learn-tile-sub">Évangiles, Patriarches, Prophètes…</span>
      </button>
      <button
        type="button"
        className="qz-learn-tile is-carnet"
        onClick={onCarnet}
        aria-label={due ? `Mon carnet, ${due} question${due > 1 ? 's' : ''} à revoir` : undefined}
      >
        {due > 0 && (
          <span className="qz-learn-tile-badge" aria-hidden="true">
            {due}
          </span>
        )}
        <span className="qz-learn-tile-niche" aria-hidden="true">
          ❦
        </span>
        <span className="qz-learn-tile-title">Mon carnet</span>
        <span className="qz-learn-tile-sub">
          {due
            ? `${due} question${due > 1 ? 's' : ''} à revoir`
            : total
              ? "Rien à revoir aujourd'hui"
              : 'Tes erreurs à revoir'}
        </span>
      </button>
    </div>
    <div className="qz-learn-tips">
      <p className="qz-learn-tips-lbl">Comment ça marche</p>
      <ol>
        {TIPS.map((t, i) => (
          <li key={i}>
            <span aria-hidden="true">{['I', 'II', 'III'][i]}</span>
            {t}
          </li>
        ))}
      </ol>
    </div>
  </div>
);

export default QuizLearnCard;
