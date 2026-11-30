import type { Leaderboard, LeaderboardPeriod, QuizContest, QuizUser } from '../../services/quizApi';
import { fmt, ord } from './quizFormat';
import { Medallion, QuizStars } from './quizShared';
import { QuizPrizeBanner } from './QuizContestCard';
import { prestigeName } from './quizLevels';

const TABS: [LeaderboardPeriod, string][] = [
  ['day', 'Jour'],
  ['week', 'Semaine'],
  ['month', 'Mois'],
  ['all', 'Toujours']
];
const PODIUM_ORDER = [1, 0, 2];
const PODIUM_HEIGHT = [118, 86, 64];
const PLACES = ['Premier', 'Deuxième', 'Troisième'];

interface Props {
  user: QuizUser;
  period: LeaderboardPeriod;
  board: Leaderboard | null;
  error: string;
  dateLabel: string;
  /** « novembre » */
  monthLabel: string;
  /** « 30 novembre » */
  monthEnd: string;
  monthLeft: string;
  contest: QuizContest | null;
  totalQuestions: number;
  onPeriod: (p: LeaderboardPeriod) => void;
  onBack: () => void;
}

/** Classement : onglets de période, podium en vitraux, liste et position du joueur. */
const QuizBoard: React.FC<Props> = ({
  user,
  period,
  board,
  error,
  dateLabel,
  monthLabel,
  monthEnd,
  monthLeft,
  contest,
  totalQuestions,
  onPeriod,
  onBack
}) => {
  const prize = period === 'month' ? contest : null;
  const top = board?.top ?? [];
  const sub = board
    ? `${fmt(board.total)} joueur${board.total > 1 ? 's' : ''} · ${
        period === 'day'
          ? `quiz du ${dateLabel}`
          : period === 'week'
            ? 'cumul des 7 derniers jours'
            : period === 'month'
              ? `cumul du mois de ${monthLabel}`
              : 'cumul de tous les quiz'
      }`
    : error || 'Chargement…';
  const detail = (p: { level: number; prestige: number; correct: number; played: number }) =>
    [
      ...(p.prestige ? [prestigeName(p.prestige)] : []),
      `Niv. ${p.level}`,
      period === 'day' ? `${p.correct} / ${totalQuestions}` : `${p.played} quiz · ${p.correct} bonnes réponses`
    ].join(' · ');
  const mine = user.progress;
  const me = board?.me;

  return (
    <div className="qz-screen qz-board">
      <div className="qz-board-scroll">
        <div className="qz-board-band">
          <QuizStars height={300} />
          <div className="qz-topbar">
            <button type="button" className="qz-round-btn" aria-label="Retour" onClick={onBack}>
              ←
            </button>
            <span className="qz-kicker">Classement</span>
            <span className="qz-topbar-spacer" />
          </div>
          <div className="qz-tabs" role="group" aria-label="Période du classement">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`qz-tab${period === key ? ' is-on' : ''}`}
                aria-pressed={period === key}
                onClick={() => onPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="qz-board-sub">{sub}</p>
          {prize && <QuizPrizeBanner contest={prize} subtitle={`Pour le 1er au ${monthEnd} · encore ${monthLeft}`} />}
          <div className="qz-podium">
            <div className="qz-podium-rays" aria-hidden="true" />
            <div className="qz-podium-cols">
              {PODIUM_ORDER.map((k, j) => {
                const p = top[k];
                if (!p) return <div key={k} className="qz-podium-col is-empty" />;
                return (
                  <div key={`${period}-${k}`} className={`qz-podium-col is-${k}`}>
                    {prize && p.rank === 1 && <span className="qz-podium-prize">✦ Gagne le lot</span>}
                    <span className="qz-podium-av" style={{ animationDelay: `${[800, 600, 950][j]}ms` }}>
                      <Medallion level={p.level} prestige={p.prestige} size={k === 0 ? 58 : 46} />
                    </span>
                    <span className="qz-podium-pseudo">{p.pseudo}</span>
                    <span className="qz-podium-score qz-tabular">{fmt(p.score)}</span>
                    <div className="qz-podium-step" style={{ animationDelay: `${[200, 0, 380][j]}ms` }}>
                      <div className="qz-podium-cap" aria-hidden="true" />
                      <div className="qz-podium-face" style={{ height: PODIUM_HEIGHT[k] }}>
                        <span className="qz-podium-rim" aria-hidden="true" />
                        <span className="qz-shine qz-shine--metal" aria-hidden="true" />
                        <span className="qz-podium-num">{p.rank}</span>
                        <span className="qz-podium-place">{PLACES[p.rank - 1] ?? `${p.rank}e`}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <ol className="qz-board-rows" start={4}>
          {top.slice(3).map((p, i) => (
            <li
              key={`${period}-${p.rank}-${p.pseudo}`}
              className={`qz-board-row qz-row${p.me ? ' is-me' : ''}`}
              style={{ animationDelay: `${500 + i * 35}ms` }}
            >
              <span className="qz-board-rank qz-tabular">{p.rank}</span>
              <Medallion level={p.level} prestige={p.prestige} size={36} />
              <span className="qz-board-who">
                <span className="qz-board-pseudo">
                  {p.pseudo}
                  {p.me ? ' (toi)' : ''}
                </span>
                <span className="qz-board-detail">{detail(p)}</span>
              </span>
              <span className="qz-board-score qz-tabular">{fmt(p.score)}</span>
            </li>
          ))}
          {board && board.total === 0 && <li className="qz-hub-empty">Aucun quiz terminé sur cette période.</li>}
        </ol>
      </div>
      <div className="qz-board-me">
        <span className="qz-board-me-rank qz-tabular">{me ? ord(me.rank) : '–'}</span>
        <Medallion level={mine.level} prestige={mine.prestige} size={36} glow />
        <span className="qz-board-who">
          <span className="qz-board-pseudo">Toi · {user.pseudo}</span>
          <span className="qz-board-detail">
            {mine.prestige ? `${prestigeName(mine.prestige)} · ` : ''}Niv. {mine.level} ·{' '}
            {me ? `sur ${fmt(board!.total)} joueur${board!.total > 1 ? 's' : ''}` : 'joue le quiz du jour pour être classé'}
          </span>
        </span>
        <span className="qz-board-score qz-tabular">{me ? fmt(me.score) : '0'}</span>
      </div>
    </div>
  );
};

export default QuizBoard;
