import { useCallback, useEffect, useState } from 'react';
import {
  REPORT_REASON_LABELS,
  fetchAdminReports,
  resolveAdminReports,
  type AdminReportFix,
  type AdminReportGroup
} from '../../services/quizApi';
import { dayLabels, fmt } from './quizFormat';

interface Props {
  onToast: (text: string) => void;
  /** Nombre de questions signalées à traiter, pour l'onglet. */
  onPending: (n: number) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const plural = (n: number, one: string, many = `${one}s`) => `${fmt(n)} ${n > 1 ? many : one}`;
const timeLabel = (iso: string) => {
  const d = new Date(iso);
  return `${dayLabels(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`).short} à ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** Onglet « Signalements » de la page Admin : erreurs signalées par les joueurs, groupées par question. */
const QuizAdminReports: React.FC<Props> = ({ onToast, onPending }) => {
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const [groups, setGroups] = useState<AdminReportGroup[] | null>(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    setGroups(null);
    try {
      const res = await fetchAdminReports(status);
      setGroups(res.groups);
      onPending(res.pending);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Chargement impossible.');
    }
  }, [status, onPending]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="qz-rep-admin">
      <div className="qz-rep-tabs qz-admin-pad" role="group" aria-label="Signalements">
        {(
          [
            ['open', 'À traiter'],
            ['closed', 'Traités']
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`qz-rep-tab${status === key ? ' is-on' : ''}`}
            aria-pressed={status === key}
            onClick={() => setStatus(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {loadError ? (
        <div className="qz-admin-empty qz-admin-pad" role="alert">
          <p className="qz-admin-empty-title">Chargement impossible</p>
          <p className="qz-admin-help">{loadError}</p>
          <button type="button" className="qz-admin-btn is-primary" onClick={() => void load()}>
            Réessayer
          </button>
        </div>
      ) : !groups ? (
        <p className="qz-admin-help qz-admin-loading qz-admin-pad">Chargement…</p>
      ) : groups.length === 0 ? (
        <div className="qz-admin-empty qz-admin-pad">
          <p className="qz-admin-empty-title">{status === 'open' ? 'Aucun signalement à traiter' : 'Aucun signalement traité'}</p>
          <p className="qz-admin-help">
            Les joueurs signalent une question après y avoir répondu, depuis le volet de réponse ou le corrigé.
          </p>
        </div>
      ) : (
        groups.map((g) => (
          <ReportCard
            key={`${status}-${g.day}-${g.index}`}
            group={g}
            closed={status === 'closed'}
            onResolved={(text) => {
              onToast(text);
              void load();
            }}
          />
        ))
      )}
    </div>
  );
};

interface CardProps {
  group: AdminReportGroup;
  closed: boolean;
  onResolved: (toast: string) => void;
}

/** Une question signalée : ce que les joueurs ont vu et répondu, leurs signalements, et la correction. */
const ReportCard: React.FC<CardProps> = ({ group, closed, onResolved }) => {
  const { question: q, stats, reports } = group;
  const [good, setGood] = useState(q.good);
  const [alsoGood, setAlsoGood] = useState<number[]>(q.alsoGood);
  const [accepted, setAccepted] = useState<string[]>(q.accepted);
  const [newWord, setNewWord] = useState('');
  const [cancelled, setCancelled] = useState(q.cancelled);
  const [text, setText] = useState(q.q);
  const [ref, setRef] = useState(q.ref);
  const [answer, setAnswer] = useState(q.answer);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const regrade =
    good !== q.good ||
    JSON.stringify([...alsoGood].sort()) !== JSON.stringify([...q.alsoGood].sort()) ||
    JSON.stringify(accepted) !== JSON.stringify(q.accepted) ||
    cancelled !== q.cancelled;
  const textChanged = text.trim() !== q.q || ref.trim() !== q.ref || answer.trim() !== q.answer;
  const bankLine = `${q.bankFile}, question n° ${q.bankId} (en comptant à partir de 0)`;

  const addWord = (w: string) => {
    const word = w.trim().replace(/\s+/g, '');
    if (!word || accepted.some((a) => a.toLowerCase() === word.toLowerCase())) return;
    setAccepted((list) => [...list, word]);
    setNewWord('');
  };

  const resolve = async (decision: 'confirm' | 'reject') => {
    setBusy(true);
    setError('');
    const fix: AdminReportFix = {};
    if (decision === 'confirm') {
      if (q.open) fix.accepted = accepted;
      else {
        fix.good = good;
        fix.alsoGood = alsoGood.filter((i) => i !== good);
      }
      fix.cancelled = cancelled;
      if (text.trim() !== q.q) fix.q = text;
      if (ref.trim() !== q.ref) fix.ref = ref;
      if (answer.trim() !== q.answer) fix.answer = answer;
    }
    try {
      const res = await resolveAdminReports(group.day, group.index, decision, fix, comment);
      const parts =
        decision === 'reject'
          ? [`${plural(res.reports, 'signalement')} rejeté${res.reports > 1 ? 's' : ''}.`]
          : [
              `Corrigé : ${res.resolution}.`,
              res.rescored.players
                ? `${plural(res.rescored.players, 'partie')} recalculée${res.rescored.players > 1 ? 's' : ''}, ${plural(res.rescored.changed, 'score')} modifié${res.rescored.changed > 1 ? 's' : ''}.`
                : '',
              res.winnerDesignated ? 'Le gagnant de ce mois est déjà désigné : il ne change pas.' : '',
              `Reporte la correction dans ${bankLine}.`
            ];
      onResolved(parts.filter(Boolean).join(' '));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement impossible.');
      setBusy(false);
    }
  };

  const status = reports[0]?.status;

  return (
    <article className="qz-rep-card">
      <div className="qz-rep-card-head">
        <p className="qz-admin-kicker">
          {dayLabels(group.day).long} · question {group.index + 1}
          {q.open ? ' · ouverte' : ''}
        </p>
        <span className={`qz-admin-chip ${closed ? (status === 'confirmed' ? 'is-live' : 'is-past') : 'is-off'}`}>
          {closed ? (status === 'confirmed' ? 'Corrigée' : 'Rejetée') : plural(reports.length, 'signalement')}
        </span>
      </div>
      <p className="qz-rep-q">{q.q}</p>
      {q.ref && <p className="qz-rep-ref">{q.ref}</p>}
      {q.cancelled && <p className="qz-rep-flag">Question annulée</p>}

      <p className="qz-admin-lbl qz-rep-sub">
        Réponses des joueurs · {plural(stats.answered, 'joueur')}
        {stats.late ? `, dont ${fmt(stats.late)} hors délai` : ''}
      </p>
      {q.open ? (
        <>
          <p className="qz-rep-phrase">{q.answer}</p>
          <ul className="qz-rep-words">
            {stats.words.map((w) => (
              <li key={w.word} className={w.ok || accepted.includes(w.word) ? 'is-ok' : ''}>
                <span>{w.word}</span>
                <span className="qz-rep-n">{fmt(w.n)}</span>
                {!closed && !w.ok && !accepted.some((a) => a.toLowerCase() === w.word.toLowerCase()) && (
                  <button type="button" className="qz-rep-mini" onClick={() => addWord(w.word)}>
                    Accepter
                  </button>
                )}
              </li>
            ))}
            {stats.words.length === 0 && <li className="qz-rep-none">Aucun mot tapé pour l'instant.</li>}
          </ul>
        </>
      ) : (
        <ul className="qz-rep-choices">
          {q.choices.map((c, i) => {
            const isGood = i === good;
            const isAlso = !isGood && alsoGood.includes(i);
            return (
              <li key={i} className={isGood ? 'is-good' : isAlso ? 'is-also' : ''}>
                <span className="qz-rep-letter" aria-hidden="true">
                  {isGood || isAlso ? '✓' : LETTERS[i]}
                </span>
                <span className="qz-rep-choice">{c}</span>
                <span className="qz-rep-n">{fmt(stats.perChoice[i] ?? 0)}</span>
              </li>
            );
          })}
        </ul>
      )}

      <p className="qz-admin-lbl qz-rep-sub">Signalements</p>
      <ul className="qz-rep-list">
        {reports.map((r) => (
          <li key={r.id}>
            <p className="qz-rep-who">
              <b>{r.accountDeleted ? 'Compte supprimé' : r.pseudo}</b>
              {r.email ? ` · ${r.email}` : ''} · {timeLabel(r.createdAt)}
            </p>
            <p className="qz-rep-reason">{REPORT_REASON_LABELS[r.reason] ?? r.reason}</p>
            <p className="qz-rep-given">{r.given ? `A répondu : ${r.given}` : 'Pas de réponse (temps écoulé)'}</p>
            {r.note && <p className="qz-rep-note">« {r.note} »</p>}
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="qz-admin-help">
          {reports[0]?.resolution}
          {reports[0]?.resolvedAt ? ` · ${timeLabel(reports[0].resolvedAt)}` : ''}
        </p>
      ) : (
        <div className="qz-rep-fix">
          <p className="qz-admin-lbl">Correction de la notation</p>
          {q.open ? (
            <>
              <div className="qz-rep-chips">
                {accepted.map((w, i) => (
                  <span key={w} className="qz-rep-chip">
                    {w}
                    {i === 0 && <em> (affiché)</em>}
                    {accepted.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Retirer ${w}`}
                        onClick={() => setAccepted((list) => list.filter((x) => x !== w))}
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <form
                className="qz-rep-add"
                onSubmit={(e) => {
                  e.preventDefault();
                  addWord(newWord);
                }}
              >
                <input
                  className="qz-admin-field"
                  aria-label="Mot à accepter"
                  value={newWord}
                  maxLength={40}
                  placeholder="Mot à accepter"
                  onChange={(e) => setNewWord(e.target.value)}
                />
                <button type="submit" className="qz-admin-btn is-outline" disabled={!newWord.trim()}>
                  Ajouter
                </button>
              </form>
            </>
          ) : (
            <div className="qz-rep-grade">
              {q.choices.map((c, i) => (
                <div key={i} className="qz-rep-grade-row">
                  <span className="qz-rep-choice">
                    {LETTERS[i]}. {c}
                  </span>
                  <label>
                    <input
                      type="radio"
                      name={`good-${group.day}-${group.index}`}
                      checked={good === i}
                      onChange={() => {
                        setGood(i);
                        setAlsoGood((l) => l.filter((x) => x !== i));
                        if (answer === q.choices[good] || answer === q.answer) setAnswer(c);
                      }}
                    />
                    Bonne
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={good !== i && alsoGood.includes(i)}
                      disabled={good === i}
                      onChange={(e) => setAlsoGood((l) => (e.target.checked ? [...l, i] : l.filter((x) => x !== i)))}
                    />
                    Acceptée aussi
                  </label>
                </div>
              ))}
            </div>
          )}
          <label className="qz-rep-cancel">
            <input type="checkbox" checked={cancelled} onChange={(e) => setCancelled(e.target.checked)} />
            Annuler la question : elle ne rapporte rien à personne et ne casse pas les séries
          </label>

          <p className="qz-admin-lbl qz-rep-sub">Texte (affichage seulement)</p>
          <label className="qz-admin-lbl" htmlFor={`rq-${group.day}-${group.index}`}>
            Énoncé
          </label>
          <textarea
            id={`rq-${group.day}-${group.index}`}
            className="qz-admin-area"
            rows={3}
            maxLength={400}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <label className="qz-admin-lbl qz-rep-gap" htmlFor={`rr-${group.day}-${group.index}`}>
            Référence
          </label>
          <input
            id={`rr-${group.day}-${group.index}`}
            className="qz-admin-field"
            maxLength={80}
            value={ref}
            onChange={(e) => setRef(e.target.value)}
          />
          <label className="qz-admin-lbl qz-rep-gap" htmlFor={`ra-${group.day}-${group.index}`}>
            {q.open ? 'Phrase affichée après la réponse' : 'Réponse affichée après la réponse'}
          </label>
          <input
            id={`ra-${group.day}-${group.index}`}
            className="qz-admin-field"
            maxLength={400}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <label className="qz-admin-lbl qz-rep-gap" htmlFor={`rc-${group.day}-${group.index}`}>
            Note interne (facultatif)
          </label>
          <input
            id={`rc-${group.day}-${group.index}`}
            className="qz-admin-field"
            maxLength={300}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <p className="qz-admin-help">
            {regrade
              ? `Les points de tous les joueurs du ${dayLabels(group.day).short} seront recalculés, et les classements avec.`
              : textChanged
                ? 'Seul le texte change : les points ne bougent pas.'
                : "Rien n'est modifié : « Confirmer » classe le signalement comme juste, « Rejeter » comme infondé."}{' '}
            La correction vaut pour ce quiz-là. Pour les prochains tirages, reporte-la aussi dans {bankLine}.
          </p>
          {error && (
            <div className="qz-admin-errors" role="alert">
              <p>{error}</p>
            </div>
          )}
          <div className="qz-rep-actions">
            <button type="button" className="qz-admin-btn is-outline" disabled={busy} onClick={() => void resolve('reject')}>
              Rejeter
            </button>
            <button
              type="button"
              className="qz-admin-btn is-primary"
              disabled={busy}
              onClick={() => void resolve('confirm')}
            >
              {busy ? 'Enregistrement…' : regrade ? 'Corriger et recalculer' : textChanged ? 'Corriger le texte' : 'Confirmer'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
};

export default QuizAdminReports;
