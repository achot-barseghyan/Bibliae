import { LEVELS, THEMES, type LearnLevel, type LearnState } from './quizLearn';
import { QuizStars } from './quizShared';

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

interface Props {
  level: LearnLevel;
  stats: LearnState['stats'];
  /** Nombre de questions par thème (null : pas encore chargé). */
  counts: Record<string, number> | null;
  /** Thème dont la séance se prépare. */
  starting: string | null;
  error: string;
  onLevel: (level: LearnLevel) => void;
  onPick: (theme: string) => void;
  onBack: () => void;
}

/** « S'entraîner » : choix du niveau et d'un thème, 10 questions sans classement. */
const QuizThemes: React.FC<Props> = ({ level, stats, counts, starting, error, onLevel, onPick, onBack }) => (
  <div className="qz-screen qz-themes">
    <div className="qz-themes-band">
      <QuizStars height={220} />
      <div className="qz-topbar">
        <button type="button" className="qz-round-btn" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <span className="qz-kicker">S'entraîner</span>
        <span className="qz-topbar-spacer" />
      </div>
      <div className="qz-themes-head qz-in">
        <h1 className="qz-h2">
          Choisis un <em>thème</em>
        </h1>
        <p>10 questions, sans classement. Tes erreurs vont dans ton carnet.</p>
      </div>
      <div className="qz-themes-levels" role="radiogroup" aria-label="Niveau">
        {LEVELS.map((l) => (
          <button
            key={l.key}
            type="button"
            role="radio"
            aria-checked={level === l.key}
            className={`qz-themes-level${level === l.key ? ' is-on' : ''}`}
            onClick={() => onLevel(l.key)}
          >
            <span>{l.label}</span>
            <span>{l.desc}</span>
          </button>
        ))}
      </div>
    </div>
    {error && (
      <p role="alert" className="qz-error qz-themes-error">
        {error}
      </p>
    )}
    <div className="qz-themes-grid">
      {THEMES.map((t, i) => {
        const n = counts?.[t.key] ?? 0;
        const soon = t.soon || (counts != null && n === 0);
        const st = stats[t.key];
        const pct = st?.seen ? Math.round((100 * st.ok) / st.seen) : 0;
        const meta = soon
          ? 'Bientôt'
          : counts == null
            ? '…'
            : st?.seen
              ? `${pct} % de réussite · ${n} questions`
              : `${n} questions`;
        return (
          <button
            key={t.key}
            type="button"
            className={`qz-theme qz-row${soon ? ' is-soon' : ''}`}
            style={{ animationDelay: `${i * 50}ms`, background: t.bg }}
            disabled={soon || starting != null}
            aria-busy={starting === t.key}
            onClick={() => onPick(t.key)}
          >
            <span className="qz-theme-lines" aria-hidden="true" />
            <span className="qz-theme-num" aria-hidden="true">
              {NUMERALS[i] ?? i + 1}
            </span>
            <span className="qz-theme-title">{t.title}</span>
            <span className="qz-theme-desc">{t.desc}</span>
            <span className="qz-theme-bar" aria-hidden="true">
              <span style={{ width: `${soon ? 0 : pct}%` }} />
            </span>
            <span className="qz-theme-meta">{starting === t.key ? 'Préparation…' : meta}</span>
          </button>
        );
      })}
    </div>
  </div>
);

export default QuizThemes;
