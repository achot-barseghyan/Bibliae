import { useEffect, useRef, useState } from 'react';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import { AVATARS } from './quizFormat';
import { Medallion } from './quizShared';

interface Props {
  /** Médaillon actuel du joueur. */
  current: number;
  /** Déjà changé aujourd'hui : la grille est en lecture seule. */
  locked: boolean;
  /** Temps restant avant minuit (heure de Paris). */
  countdown: string;
  /** Enregistre le nouveau médaillon ; rejette avec un message à afficher. */
  onConfirm: (avatar: number) => Promise<void>;
  onClose: () => void;
}

/** Panneau du bas pour changer de médaillon, une fois par jour. */
const QuizAvatarSheet: React.FC<Props> = ({ current, locked, countdown, onConfirm, onClose }) => {
  const [draft, setDraft] = useState(current);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  // onClose change à chaque rendu (le compte à rebours se rafraîchit chaque seconde) :
  // l'effet de focus ne tourne qu'à l'ouverture.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useSheetDrag(sheetRef, onClose);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('.qz-avsheet-pick.is-on, .qz-avsheet-close')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, []);

  const shown = locked ? current : draft;
  const same = draft === current;
  const note = locked
    ? "Tu as déjà changé de médaillon aujourd'hui. Tu pourras en choisir un autre demain."
    : `${AVATARS[draft].label}. Il s'affiche à côté de ton pseudo dans le classement. Tu peux le changer une fois par jour.`;

  const confirm = async () => {
    if (locked || same || saving) return;
    setSaving(true);
    setError('');
    try {
      await onConfirm(draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue. Réessaie dans un instant.');
      setSaving(false);
    }
  };

  return (
    <div className="qz-avsheet">
      <button type="button" className="qz-avsheet-backdrop" aria-label="Fermer" onClick={onClose} />
      <div ref={sheetRef} className="qz-avsheet-panel" role="dialog" aria-modal="true" aria-labelledby="qz-avsheet-title">
        <div className="qz-avsheet-grip" aria-hidden="true" />
        <div className="qz-avsheet-head">
          <p className="qz-kicker qz-kicker--or">Ton médaillon</p>
          <h3 id="qz-avsheet-title">Changer de médaillon</h3>
          <p className="qz-avsheet-note" aria-live="polite">
            {note}
          </p>
        </div>
        <div className="qz-avsheet-preview" aria-hidden="true">
          <span className="qz-avsheet-rosace" />
          <Medallion avatar={shown} size={92} />
        </div>
        <div className="qz-avsheet-grid" role="group" aria-label="Médaillons">
          {AVATARS.map((a, i) => {
            const on = i === shown;
            return (
              <button
                key={a.label}
                type="button"
                className={`qz-avsheet-pick${on ? ' is-on' : ''}`}
                aria-label={a.label}
                aria-pressed={on}
                disabled={locked || saving}
                onClick={() => {
                  setDraft(i);
                  setError('');
                }}
              >
                <img src={a.src} alt="" draggable={false} />
              </button>
            );
          })}
        </div>
        {error && (
          <p role="alert" className="qz-error qz-avsheet-error">
            {error}
          </p>
        )}
        {locked ? (
          <>
            <div className="qz-avsheet-wait">
              <p>Prochain changement dans</p>
              <p className="qz-avsheet-wait-time qz-tabular">{countdown}</p>
            </div>
            <button type="button" className="qz-btn qz-btn--outline qz-avsheet-close" onClick={onClose}>
              Fermer
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="qz-btn qz-btn--oxblood qz-avsheet-confirm"
              onClick={() => void confirm()}
              disabled={same || saving}
            >
              {saving ? 'Enregistrement…' : 'Valider ce médaillon'}
            </button>
            <button type="button" className="qz-avsheet-cancel qz-avsheet-close" onClick={onClose}>
              Annuler
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizAvatarSheet;
