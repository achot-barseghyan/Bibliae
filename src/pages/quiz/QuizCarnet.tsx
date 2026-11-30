import { BOX_DAYS, REVIEW_SIZE, carnetEntries, dueLabel, themeTitle, type LearnState } from './quizLearn';
import { QuizStars } from './quizShared';

interface Props {
  learn: LearnState;
  now: number;
  onReview: () => void;
  onBack: () => void;
}

/** Carnet de révision : les questions ratées, rappelées à 1, 3, 7 puis 21 jours. */
const QuizCarnet: React.FC<Props> = ({ learn, now, onReview, onBack }) => {
  const all = carnetEntries(learn);
  const due = all.filter((e) => e.due <= now).length;
  const stats = [
    [String(due), 'à revoir'],
    [String(all.length - due), 'plus tard'],
    [String(all.filter((e) => e.box >= 2).length), 'presque acquises']
  ];

  return (
    <div className="qz-screen qz-carnet">
      <div className="qz-carnet-band">
        <QuizStars height={220} />
        <div className="qz-topbar">
          <button type="button" className="qz-round-btn" aria-label="Retour" onClick={onBack}>
            ←
          </button>
          <span className="qz-kicker">Mon carnet</span>
          <span className="qz-topbar-spacer" />
        </div>
        <div className="qz-themes-head qz-in">
          <h1 className="qz-h2">
            Carnet de <em>révision</em>
          </h1>
          <p>
            Une question ratée revient le lendemain, puis au bout de 3, 7 et 21 jours tant que tu réponds juste. Juste
            au dernier rappel, elle est acquise.
          </p>
        </div>
        <div className="qz-carnet-stats">
          {stats.map(([big, small]) => (
            <div key={small} className="qz-carnet-stat">
              <div className="qz-carnet-stat-big qz-tabular">{big}</div>
              <div className="qz-carnet-stat-small">{small}</div>
            </div>
          ))}
        </div>
        <div className="qz-carnet-cta">
          <button
            type="button"
            className={`qz-btn qz-carnet-review${due ? ' is-ready' : ''}`}
            disabled={!due}
            onClick={onReview}
          >
            {due ? `Réviser maintenant (${Math.min(REVIEW_SIZE, due)})` : "Rien à revoir aujourd'hui"}
            {due > 0 && <span className="qz-shine" aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className="qz-carnet-list">
        {all.length === 0 ? (
          <p className="qz-carnet-empty">Ton carnet est vide. Les questions ratées viendront s'y ranger.</p>
        ) : (
          <ul>
            {all.map((e, i) => {
              const isDue = e.due <= now;
              return (
                <li key={e.item.q} className="qz-carnet-row qz-row" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
                  <span
                    className="qz-carnet-boxes"
                    role="img"
                    aria-label={`Rappel ${e.box + 1} sur ${BOX_DAYS.length}`}
                  >
                    {BOX_DAYS.slice(1).map((_, b) => (
                      <span key={b} className={b < e.box ? 'is-on' : ''} />
                    ))}
                  </span>
                  <div className="qz-carnet-body">
                    <p className="qz-carnet-q">{e.item.q}</p>
                    <p className="qz-carnet-good">{e.item.good}</p>
                    <p className="qz-carnet-meta">
                      <span className={`qz-carnet-due${isDue ? ' is-due' : ''}`}>{dueLabel(e.due, now)}</span>
                      {e.item.theme ? <span>{themeTitle(e.item.theme)}</span> : <span>Quiz du jour</span>}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default QuizCarnet;
