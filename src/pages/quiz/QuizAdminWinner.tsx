import { useState } from 'react';
import { shipAdminWinner, type AdminWinner } from '../../services/quizApi';
import { dayLabels, fmt } from './quizFormat';

const STATUS: Record<AdminWinner['status'], string> = {
  pending: 'Adresse attendue',
  submitted: 'À expédier',
  shipped: 'Expédié'
};

const dayOf = (iso: string | null) => (iso ? dayLabels(iso.slice(0, 10)).short : '?');

interface Props {
  /** Mois affiché (AAAA-MM). */
  month: string;
  currentMonth: string;
  /** Le concours de ce mois est activé. */
  hasContest: boolean;
  winner: AdminWinner | null;
  onShipped: (winner: AdminWinner, mailSent: boolean) => void;
}

/** Admin : gagnant du mois, son adresse et l'expédition du lot (numéro de suivi, e-mail au gagnant). */
const QuizAdminWinner: React.FC<Props> = ({ month, currentMonth, hasContest, winner, onShipped }) => {
  const [tracking, setTracking] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!winner) {
    if (!hasContest || month > currentMonth) return null;
    return (
      <div className="qz-admin-winner">
        <p className="qz-admin-winner-kicker">Gagnant du mois</p>
        <p className="qz-admin-winner-note">
          {month === currentMonth
            ? "Le gagnant sera désigné automatiquement le 1er du mois prochain, puis prévenu par e-mail et dans l'app."
            : 'Aucun gagnant enregistré pour ce mois.'}
        </p>
      </div>
    );
  }

  const ship = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await shipAdminWinner(month, tracking);
      setTracking('');
      onShipped(res.winner, res.mailSent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setBusy(false);
    }
  };

  const a = winner.address;
  const addressText = a
    ? [a.name, a.line1, a.line2, `${a.zip} ${a.city}`, a.country, a.phone].map((x) => x.trim()).filter(Boolean).join('\n')
    : winner.accountDeleted
      ? 'Compte supprimé : adresse effacée.'
      : "Le gagnant n'a pas encore indiqué son adresse.";
  const note =
    winner.status === 'pending'
      ? winner.notifiedAt
        ? `Prévenu le ${dayOf(winner.notifiedAt)}.${
            winner.remindedAt ? ` Relancé le ${dayOf(winner.remindedAt)}.` : ' Une relance par e-mail part 7 jours après sans réponse.'
          } Adresse attendue avant le ${dayLabels(winner.deadline).short}.`
        : "E-mail pas encore parti (nouvel essai toutes les heures). Le gagnant voit déjà le bandeau dans l'app."
      : winner.status === 'shipped'
        ? `Expédié le ${dayOf(winner.shippedAt)} · suivi ${winner.tracking}. Le gagnant voit le suivi dans l'app.`
        : `Adresse reçue le ${dayOf(winner.submittedAt)}. Le gagnant voit « en préparation » dans l'app.`;

  return (
    <div className="qz-admin-winner">
      <div className="qz-admin-winner-top">
        <span className="qz-admin-winner-kicker">Gagnant du mois</span>
        <span className={`qz-admin-winner-chip is-${winner.status}`}>{STATUS[winner.status]}</span>
      </div>
      <p className="qz-admin-winner-name">
        {winner.pseudo}{' '}
        <span>
          · {fmt(winner.score)} pts{winner.email ? ` · ${winner.email}` : ''}
        </span>
      </p>
      <div className="qz-admin-winner-row">
        <p className={`qz-admin-winner-addr${a ? '' : ' is-empty'}`}>{addressText}</p>
        {winner.status === 'submitted' && a && (
          <div className="qz-admin-winner-ship">
            <label htmlFor="qz-ad-track">Numéro de suivi</label>
            <input
              id="qz-ad-track"
              value={tracking}
              onChange={(e) => {
                setTracking(e.target.value);
                setError('');
              }}
              placeholder="6A12345678901"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={40}
            />
            <button type="button" onClick={() => void ship()} disabled={busy || tracking.trim().length < 4}>
              {busy ? 'Enregistrement…' : 'Marquer comme expédié'}
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="qz-admin-winner-error">
          {error}
        </p>
      )}
      <p className="qz-admin-winner-note">{note}</p>
    </div>
  );
};

export default QuizAdminWinner;
