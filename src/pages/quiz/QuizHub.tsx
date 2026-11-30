import { useState } from 'react';
import type { LeaderboardEntry, QuizContest, QuizToday, QuizUser, QuizWin } from '../../services/quizApi';
import { CloseIcon } from '../../components/nav/icons';
import { ROMAN, fmt, monthOfLabel, ord } from './quizFormat';
import { Medallion, QuizStars } from './quizShared';
import QuizAvatarSheet from './QuizAvatarSheet';
import QuizContestCard from './QuizContestCard';
import QuizLearnCard from './QuizLearnCard';
import type { LearnLevel } from './quizLearn';

const MEDAL_INK = ['#B5892E', '#6F7686', '#A2643A'];

export type HubTab = 'jour' | 'learn';
const TABS: [HubTab, string][] = [
  ['jour', 'Quiz du jour'],
  ['learn', 'Apprendre']
];

interface Props {
  user: QuizUser;
  today: QuizToday;
  dateLong: string;
  countdown: string;
  top3: LeaderboardEntry[];
  /** Concours du mois en cours, s'il y en a un. */
  contest: QuizContest | null;
  /** Sans concours en cours : le prochain programmé, annoncé à l'avance. */
  nextContest: { contest: QuizContest; monthOf: string; startsIn: string } | null;
  monthOf: string;
  monthRank: number | null;
  monthLeft: string;
  /** Lot gagné ces derniers mois : bandeau « Indique ton adresse », puis suivi du colis. */
  win: QuizWin | null;
  busy: boolean;
  onStart: () => void;
  onResult: () => void;
  onBoard: () => void;
  onBoardMonth: () => void;
  onWin: () => void;
  onAdmin: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onChangeAvatar: (avatar: number) => Promise<void>;
  onClose: () => void;
  /** Onglet affiché : quiz du jour (classé) ou Apprendre (sans classement). */
  tab: HubTab;
  onTab: (tab: HubTab) => void;
  /** Apprendre : niveau, carnet (à revoir / en tout) et accès aux écrans. */
  learn: { level: LearnLevel; due: number; total: number };
  onLevel: (level: LearnLevel) => void;
  onThemes: () => void;
  onCarnet: () => void;
}

/** Page du joueur connecté : quiz du jour à lancer ou déjà joué, podium du jour. */
const QuizHub: React.FC<Props> = ({
  user,
  today,
  dateLong,
  countdown,
  top3,
  contest,
  nextContest,
  monthOf,
  monthRank,
  monthLeft,
  win,
  busy,
  onStart,
  onResult,
  onBoard,
  onBoardMonth,
  onWin,
  onAdmin,
  onLogout,
  onDeleteAccount,
  onChangeAvatar,
  onClose,
  tab,
  onTab,
  learn,
  onLevel,
  onThemes,
  onCarnet
}) => {
  const [avatarSheet, setAvatarSheet] = useState(false);
  const { attempt, streak } = today;
  const played = attempt.status === 'finished';
  const inProgress = attempt.status === 'in_progress';
  const streakLabel =
    streak > 1 ? `Série de ${streak} jours` : streak === 1 ? '1 jour de série' : "Commence ta série aujourd'hui";
  const players = today.players;

  return (
    <div className="qz-screen qz-hub">
      <div className="qz-hub-band">
        <QuizStars height={260} />
        <div className="qz-topbar">
          <div className="qz-hub-me">
            <button type="button" className="qz-round-btn qz-round-btn--sm" onClick={onClose} aria-label="Fermer le quiz">
              <CloseIcon size={12} />
            </button>
            <button
              type="button"
              className="qz-hub-avatar"
              aria-label="Changer de médaillon"
              aria-haspopup="dialog"
              onClick={() => setAvatarSheet(true)}
            >
              <Medallion avatar={user.avatar} size={40} ring />
              <span className={`qz-hub-avatar-badge${user.avatarChangedToday ? '' : ' is-live'}`} aria-hidden="true">
                ↻
              </span>
            </button>
            <span>
              <span className="qz-hub-pseudo">{user.pseudo}</span>
              <span className="qz-hub-streak">{streakLabel}</span>
            </span>
          </div>
          <button type="button" className="qz-pill" onClick={onLogout}>
            Déconnexion
          </button>
        </div>
        <div className="qz-hub-tabs" role="tablist" aria-label="Sections du quiz">
          {TABS.map(([key, label]) => {
            const on = tab === key;
            const badge = key === 'learn' && !on ? learn.due : 0;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`qz-hub-tab-${key}`}
                aria-selected={on}
                aria-controls="qz-hub-panel"
                className={`qz-hub-tab${on ? ' is-on' : ''}`}
                aria-label={badge > 0 ? `${label}, ${badge} à revoir` : undefined}
                onClick={() => !on && onTab(key)}
              >
                {label}
                {badge > 0 && (
                  <span className="qz-hub-tab-badge" aria-hidden="true">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="qz-hub-head">
          {tab === 'learn' ? (
            <div key="learn" className="qz-in">
              <span className="qz-live">Sans classement</span>
              <h1 className="qz-title qz-title--hub">
                Apprendre <em>à ton rythme</em>
              </h1>
              <p className="qz-hub-date">Thèmes, niveaux et carnet de révision</p>
            </div>
          ) : (
            <div key="jour" className="qz-in">
              <span className="qz-live">
                <span className="qz-live-dot" aria-hidden="true" />
                {players === 0
                  ? 'Sois le premier aujourd’hui'
                  : `${fmt(players)} joueur${players > 1 ? 's' : ''} aujourd’hui`}
              </span>
              <h1 className="qz-title qz-title--hub qz-in">
                Le quiz <em>du jour</em>
              </h1>
              <p className="qz-hub-date">{dateLong}</p>
              {today.open && (
                <p className="qz-open-tag qz-in">
                  <span aria-hidden="true">✎</span>Aujourd'hui : questions ouvertes
                </p>
              )}
            </div>
          )}
          {win?.status === 'pending' && (
            <button type="button" className="qz-win-banner" onClick={onWin}>
              <span className="qz-win-banner-niche" aria-hidden="true">
                {win.imageUrl && <img src={win.imageUrl} alt="" />}
              </span>
              <span className="qz-win-banner-text">
                <span className="qz-win-banner-kicker">Concours {monthOfLabel(win.month)}</span>
                <span className="qz-win-banner-title">Tu as gagné ! Indique ton adresse</span>
              </span>
              <span className="qz-win-banner-arrow" aria-hidden="true">
                →
              </span>
              <span className="qz-shine" aria-hidden="true" />
            </button>
          )}
          {win && win.status !== 'pending' && (
            <button type="button" className="qz-win-pill" onClick={onWin}>
              <span className="qz-win-pill-dot" aria-hidden="true" />
              <span className="qz-win-pill-text">
                Ton lot {monthOfLabel(win.month)} ·{' '}
                <b>
                  {win.status === 'shipped'
                    ? `expédié${win.tracking ? ` · suivi ${win.tracking}` : ''}`
                    : 'adresse reçue, colis en préparation'}
                </b>
              </span>
              <span className="qz-win-pill-arrow" aria-hidden="true">
                →
              </span>
            </button>
          )}
        </div>
      </div>

      <div id="qz-hub-panel" role="tabpanel" aria-labelledby={`qz-hub-tab-${tab}`}>
        {tab === 'learn' ? (
          <QuizLearnCard
            level={learn.level}
            due={learn.due}
            total={learn.total}
            onLevel={onLevel}
            onThemes={onThemes}
            onCarnet={onCarnet}
          />
        ) : (
          <>
            <div className="qz-hub-card qz-in" style={{ animationDelay: '100ms' }}>
              <div className="qz-vitrail-band" aria-hidden="true" />
              {!played ? (
                <div className="qz-hub-card-body">
                  <div className="qz-facts">
                    {[
                      [String(today.total), today.open ? 'questions ouvertes' : 'questions'],
                      [`${today.timeLimit} s`, 'par question'],
                      ['1', 'seul essai']
                    ].map(([big, small]) => (
                      <div key={small} className="qz-fact">
                        <div className="qz-fact-big">{big}</div>
                        <div className="qz-fact-small">{small}</div>
                      </div>
                    ))}
                  </div>
                  <p className="qz-hub-rule">
                    Une bonne réponse rapporte 100 points, plus un bonus de vitesse jusqu'à 50 points. Trois bonnes
                    réponses d'affilée ajoutent 20 points.
                    {today.open &&
                      " Aujourd'hui, tape un seul mot par question : les accents et les majuscules ne comptent pas, et une petite faute est tolérée sur les mots longs."}
                  </p>
                  {inProgress && (
                    <p className="qz-hub-resume">
                      Partie en cours : question {attempt.index + 1} / {today.total} · {fmt(attempt.score)} points. Le
                      chrono de la question en cours continue de tourner.
                    </p>
                  )}
                  <button type="button" className="qz-btn qz-btn--oxblood" onClick={onStart} disabled={busy}>
                    {busy ? 'Chargement…' : inProgress ? 'Reprendre le quiz' : 'Commencer le quiz'}
                    <span className="qz-shine qz-shine--soft" aria-hidden="true" />
                  </button>
                  <p className="qz-hub-ends">
                    Fin du quiz dans <span className="qz-tabular">{countdown}</span>
                  </p>
                </div>
              ) : (
                <div className="qz-hub-card-body is-done">
                  <p className="qz-kicker qz-kicker--or">Quiz terminé</p>
                  <p className="qz-hub-score qz-tabular">{fmt(attempt.score)}</p>
                  <p className="qz-hub-score-sub">
                    points · {attempt.correct} / {today.total}
                    {attempt.rank ? ` · ${ord(attempt.rank)} sur ${fmt(players)}` : ''}
                  </p>
                  <div className="qz-hub-next">
                    <p>Prochain quiz dans</p>
                    <p className="qz-hub-next-time qz-tabular">{countdown}</p>
                  </div>
                  <button type="button" className="qz-btn qz-btn--outline" onClick={onResult}>
                    Mes réponses
                  </button>
                </div>
              )}
            </div>

            {contest ? (
              <QuizContestCard
                contest={contest}
                monthOf={monthOf}
                monthRank={monthRank}
                monthLeft={monthLeft}
                onBoardMonth={onBoardMonth}
              />
            ) : (
              nextContest && (
                <QuizContestCard
                  contest={nextContest.contest}
                  monthOf={nextContest.monthOf}
                  monthRank={null}
                  monthLeft=""
                  upcoming={{ startsIn: nextContest.startsIn }}
                  onBoardMonth={onBoardMonth}
                />
              )
            )}

            <div className="qz-hub-podium-head">
              <div>
                <p className="qz-kicker qz-kicker--or">Classement du jour</p>
                <h2 className="qz-h3">Le podium</h2>
              </div>
              <button type="button" className="qz-pill qz-pill--light" onClick={onBoard}>
                Tout voir →
              </button>
            </div>
            <div className="qz-hub-podium">
              {top3.length === 0 ? (
                <p className="qz-hub-empty">Personne n'a encore terminé le quiz du jour.</p>
              ) : (
                top3.map((p, i) => (
                  <div
                    key={`${p.rank}-${p.pseudo}`}
                    className="qz-top-row qz-row"
                    style={{ animationDelay: `${300 + i * 90}ms` }}
                  >
                    <span className="qz-top-rank" style={{ color: MEDAL_INK[p.rank - 1] ?? MEDAL_INK[2] }}>
                      {ROMAN[p.rank - 1] ?? p.rank}
                    </span>
                    <Medallion avatar={p.avatar} size={34} />
                    <span className="qz-top-pseudo">
                      {p.pseudo}
                      {p.me ? ' (toi)' : ''}
                    </span>
                    <span className="qz-top-score qz-tabular">{fmt(p.score)}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
      <div className="qz-hub-foot">
        {user.isAdmin && (
          <button type="button" className="qz-pill qz-pill--light qz-hub-admin" onClick={onAdmin}>
            Admin concours
          </button>
        )}
        <button type="button" className="qz-link qz-link--muted" onClick={onDeleteAccount}>
          Supprimer mon compte
        </button>
      </div>
      {avatarSheet && (
        <QuizAvatarSheet
          current={user.avatar}
          locked={user.avatarChangedToday}
          countdown={countdown}
          onConfirm={async (avatar) => {
            await onChangeAvatar(avatar);
            setAvatarSheet(false);
          }}
          onClose={() => setAvatarSheet(false)}
        />
      )}
    </div>
  );
};

export default QuizHub;
