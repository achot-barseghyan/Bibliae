import { useEffect, useState } from 'react';
import type { QuizReview, QuizXpGain, ReportReason } from '../../services/quizApi';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { fmt, openPhrase } from './quizFormat';
import { Medallion, QuizStars } from './quizShared';
import { levelRatio, rankOf } from './quizLevels';
import QuizReportSheet from './QuizReportSheet';
import { parseQuizRef } from './quizRef';

interface Props {
  review: QuizReview;
  rankLabel: string;
  onBoard: () => void;
  onHub: () => void;
  /** Rangs des questions déjà signalées par le joueur. */
  reported: number[];
  onReport: (index: number, reason: ReportReason, note: string) => Promise<void>;
  /** Ouvre le passage biblique cité par une réponse. */
  onPassage: (ref: string) => void;
}

function verdictFor(correct: number): string {
  if (correct >= 18) return "Digne d'un docteur de l'Église";
  if (correct >= 14) return 'Très beau parcours';
  if (correct >= 10) return 'Bien joué';
  if (correct >= 6) return 'Un bon début';
  return 'Chaque jour, on apprend';
}

const pct = (r: number) => `${Math.round(r * 100)}%`;

const XP_LABELS = {
  points: () => 'Points du quiz (1 XP pour 10 pts)',
  finished: () => 'Quiz du jour terminé',
  streak: (days?: number) => `Série de ${days ?? 0} jours`,
  perfect: () => 'Sans faute'
};

/** Expérience gagnée : barre du niveau, détail du barème, niveau ou médaillon gagné. */
function XpCard({ xp }: { xp: QuizXpGain }) {
  const { before, after } = xp;
  const levelUp = after.level > before.level;
  const rank = rankOf(after.level);
  const newRank = rank !== rankOf(before.level);
  return (
    <div className="qz-xp qz-in" style={{ animationDelay: '1000ms' }}>
      <div className="qz-xp-top">
        <Medallion level={after.level} prestige={after.prestige} size={54} className="qz-xp-medal" />
        <div className="qz-xp-main">
          <p className="qz-xp-line">
            <span className="qz-xp-gain qz-tabular">+{xp.total} XP</span>
            <span className="qz-xp-level">Niv. {after.level}</span>
          </p>
          <div
            className="qz-xp-track"
            role="progressbar"
            aria-label={`Expérience du niveau ${after.level}`}
            aria-valuemin={0}
            aria-valuemax={after.levelNeed || 1}
            aria-valuenow={after.levelNeed ? after.levelXp : 1}
          >
            <span
              style={
                {
                  '--from': levelUp ? '0%' : pct(levelRatio(before)),
                  width: pct(levelRatio(after))
                } as React.CSSProperties
              }
            />
          </div>
          <p className="qz-xp-left">
            {after.levelNeed
              ? `Encore ${fmt(after.levelNeed - after.levelXp)} XP pour le niveau ${after.level + 1}`
              : 'Niveau maximum'}
          </p>
        </div>
      </div>
      <ul className="qz-xp-parts">
        {xp.parts.map((p) => (
          <li key={p.key}>
            <span>{XP_LABELS[p.key](p.days)}</span>
            <span className="qz-xp-part-value qz-tabular">+{p.xp}</span>
          </li>
        ))}
      </ul>
      {levelUp && (
        <div className="qz-xp-up">
          {newRank && <img src={rank.src} alt="" width={48} height={48} draggable={false} />}
          <span>
            <span className="qz-xp-up-kicker">{newRank ? 'Nouveau médaillon' : 'Niveau supérieur'}</span>
            <span className="qz-xp-up-text">
              {newRank ? `${rank.name} · niveau ${after.level}` : `Tu passes au niveau ${after.level}`}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}

/** Rosace de résultat (un pétale par question), score et correction. */
const QuizResult: React.FC<Props> = ({ review, rankLabel, onBoard, onHub, reported, onReport, onPassage }) => {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(reduced ? review.score : 0);

  useEffect(() => {
    if (reduced) {
      setShown(review.score);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1600);
      setShown(Math.round(review.score * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [review.score, reduced]);

  const [filter, setFilter] = useState<'all' | 'wrong'>('all');
  const [reporting, setReporting] = useState<number | null>(null);
  const reportItem = reporting == null ? null : review.items[reporting];
  const n = review.items.length;
  // Une réponse est juste quand elle a rapporté des points (questions ouvertes comprises, où good vaut -1).
  const allItems = review.items.map((it, i) => ({ it, i, ok: it.gain > 0 }));
  const nWrong = allItems.filter((x) => !x.ok).length;
  const shownItems = filter === 'wrong' ? allItems.filter((x) => !x.ok) : allItems;

  return (
    <div className="qz-screen qz-result">
      <div className="qz-result-art">
        <QuizStars height={330} />
        <div className="qz-result-glow" aria-hidden="true" />
        <div className="qz-petals" aria-hidden="true">
          {review.items.map((it, i) => {
            const cls = it.gain > 0 ? 'is-ok' : it.pick === -1 ? 'is-late' : 'is-ko';
            return (
              <span
                key={i}
                className={`qz-petal ${cls}`}
                style={{ transform: `rotate(${(360 / n) * i}deg)`, animationDelay: `${200 + i * 60}ms` }}
              />
            );
          })}
        </div>
        <div className="qz-result-core">
          <span className="qz-result-points qz-tabular">{fmt(shown)}</span>
          <span className="qz-result-unit">points</span>
        </div>
      </div>
      <div className="qz-result-text qz-in" style={{ animationDelay: '900ms' }}>
        <h2 className="qz-h2">{verdictFor(review.correct)}</h2>
        <p>
          {review.correct} bonne{review.correct > 1 ? 's' : ''} réponse{review.correct > 1 ? 's' : ''} sur {n} · {rankLabel}
        </p>
      </div>
      {review.xp && <XpCard xp={review.xp} />}
      <div className="qz-result-actions qz-in" style={{ animationDelay: '1100ms' }}>
        <button type="button" className="qz-btn qz-btn--gold" onClick={onBoard}>
          Classement
          <span className="qz-shine" aria-hidden="true" />
        </button>
        <button type="button" className="qz-btn qz-btn--ghost" onClick={onHub}>
          Accueil
        </button>
      </div>
      <section className="qz-corrige qz-in" style={{ animationDelay: '1200ms' }} aria-labelledby="qz-corrige-title">
        <div className="qz-corrige-head">
          <p className="qz-corrige-stars" aria-hidden="true">
            ✦ ✦ ✦
          </p>
          <h3 id="qz-corrige-title">Le corrigé</h3>
          <p className="qz-corrige-sub">
            {n - nWrong} bonne{n - nWrong > 1 ? 's' : ''} réponse{n - nWrong > 1 ? 's' : ''}, {nWrong} à revoir
          </p>
        </div>
        <div className="qz-corrige-tabs" role="group" aria-label="Filtrer le corrigé">
          {(
            [
              ['all', `Toutes (${n})`],
              ['wrong', `Mes erreurs (${nWrong})`]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`qz-corrige-tab${filter === key ? ' is-on' : ''}`}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <ol className="qz-corrige-list">
          {shownItems.map(({ it, i, ok }, j) => (
            <li key={`${filter}-${i}`} className="qz-corrige-item qz-row" style={{ animationDelay: `${j * 40}ms` }}>
              <div className="qz-corrige-side">
                <span className="qz-corrige-n">{i + 1}</span>
                <span
                  className={`qz-corrige-mark ${ok ? 'is-ok' : 'is-ko'}`}
                  role="img"
                  aria-label={ok ? 'Bonne réponse' : 'Mauvaise réponse'}
                >
                  {ok ? '✓' : '✕'}
                </span>
              </div>
              <div className="qz-corrige-body">
                <p className="qz-corrige-q">{it.q}</p>
                {!ok && it.pick >= 0 && (
                  <p className="qz-corrige-mine">
                    {it.open ? openPhrase(it.pre ?? '', it.text || '(vide)', it.post ?? '') : it.choices[it.pick]}
                  </p>
                )}
                {it.pick === -1 && <p className="qz-corrige-late">Pas de réponse, le temps était écoulé</p>}
                <p className="qz-corrige-good">{it.open ? it.answer : it.choices[it.good]}</p>
                {it.ref && <p className="qz-corrige-ref">{it.ref}</p>}
                {it.ref && parseQuizRef(it.ref) && (
                  <button type="button" className="qz-corrige-passage" onClick={() => onPassage(it.ref)}>
                    <span aria-hidden="true">✚</span>
                    Lire le passage
                  </button>
                )}
                {it.cancelled && <p className="qz-corrige-late">Question annulée après un signalement : elle ne compte pour personne</p>}
                <button
                  type="button"
                  className={`qz-corrige-flag${reported.includes(i) ? ' is-done' : ''}`}
                  disabled={reported.includes(i)}
                  onClick={() => setReporting(i)}
                >
                  <span aria-hidden="true">⚑</span>
                  {reported.includes(i) ? 'Signalé, merci' : 'Signaler une erreur'}
                </button>
              </div>
            </li>
          ))}
        </ol>
        {shownItems.length === 0 && <p className="qz-corrige-empty">Aucune erreur aujourd'hui. Bravo !</p>}
      </section>
      {reportItem && reporting != null && (
        <QuizReportSheet
          question={reportItem.q}
          open={!!reportItem.open}
          expected={reportItem.open ? reportItem.answer : (reportItem.choices[reportItem.good] ?? reportItem.answer)}
          mine={
            reportItem.pick < 0
              ? ''
              : reportItem.open
                ? openPhrase(reportItem.pre ?? '', reportItem.text ?? '', reportItem.post ?? '')
                : (reportItem.choices[reportItem.pick] ?? '')
          }
          onSend={(reason, note) => onReport(reporting, reason, note)}
          onClose={() => setReporting(null)}
        />
      )}
    </div>
  );
};

export default QuizResult;
