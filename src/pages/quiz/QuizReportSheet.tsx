import { useEffect, useRef, useState } from 'react';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import { REPORT_REASON_LABELS, reportReasonsFor, type ReportReason } from '../../services/quizApi';

const MAX_NOTE = 300;

interface Props {
  question: string;
  /** Bonne réponse affichée au joueur. */
  expected: string;
  /** Réponse du joueur ('' : temps écoulé). */
  mine: string;
  open: boolean;
  /** Envoie le signalement ; rejette avec un message à afficher. */
  onSend: (reason: ReportReason, note: string) => Promise<void>;
  onClose: () => void;
}

/** Panneau du bas « Signaler une erreur », ouvert après la réponse (chrono arrêté). */
const QuizReportSheet: React.FC<Props> = ({ question, expected, mine, open, onSend, onClose }) => {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  // Les parents passent un onClose recréé à chaque rendu (QuizPlay se re-rend avec le chrono) :
  // l'effet de focus ci-dessous ne doit tourner qu'à l'ouverture, sinon il reprend le focus
  // au champ « Précisions » et le clavier se referme aussitôt.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useSheetDrag(sheetRef, onClose);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('.qz-report-reason')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (sent) sheetRef.current?.querySelector<HTMLElement>('.qz-report-close')?.focus({ preventScroll: true });
  }, [sent]);

  const send = async () => {
    if (!reason || sending) return;
    setSending(true);
    setError('');
    try {
      await onSend(reason, note.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue. Réessaie dans un instant.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="qz-avsheet qz-report">
      <button type="button" className="qz-avsheet-backdrop" aria-label="Fermer" onClick={onClose} />
      <div ref={sheetRef} className="qz-avsheet-panel" role="dialog" aria-modal="true" aria-labelledby="qz-report-title">
        <div className="qz-avsheet-grip" aria-hidden="true" />
        {sent ? (
          <div className="qz-report-done" role="status">
            <span className="qz-report-done-mark" aria-hidden="true">
              ✓
            </span>
            <h3 id="qz-report-title">Merci !</h3>
            <p>
              L'équipe relit chaque signalement. Si l'erreur est confirmée, la question sera corrigée et les points
              recalculés pour tout le monde.
            </p>
            <button type="button" className="qz-btn qz-btn--oxblood qz-report-close" onClick={onClose}>
              Fermer
            </button>
          </div>
        ) : (
          <>
            <div className="qz-report-head">
              <span className="qz-report-flag" aria-hidden="true">
                ⚑
              </span>
              <h3 id="qz-report-title">Signaler une erreur</h3>
            </div>
            <div className="qz-report-recap">
              <p className="qz-report-q">{question}</p>
              <p className="qz-report-line">
                Réponse attendue : <b>{expected}</b>
              </p>
              {mine && <p className="qz-report-line">Ta réponse : {mine}</p>}
            </div>
            <p className="qz-report-lbl" id="qz-report-reasons">
              Quel est le problème ?
            </p>
            <div className="qz-report-reasons" role="group" aria-labelledby="qz-report-reasons">
              {reportReasonsFor(open).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`qz-report-reason${reason === r ? ' is-on' : ''}`}
                  aria-pressed={reason === r}
                  onClick={() => {
                    setReason(r);
                    setError('');
                  }}
                >
                  <span className="qz-report-dot" aria-hidden="true" />
                  {REPORT_REASON_LABELS[r]}
                </button>
              ))}
            </div>
            <label className="qz-report-lbl" htmlFor="qz-report-note">
              Précisions (facultatif)
            </label>
            <textarea
              id="qz-report-note"
              className="qz-report-note"
              rows={3}
              maxLength={MAX_NOTE}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex. : la bonne réponse est en Mt 14, 20"
            />
            <p className="qz-report-count" aria-live="polite">
              {note.length} / {MAX_NOTE}
            </p>
            {error && (
              <p role="alert" className="qz-error qz-avsheet-error">
                {error}
              </p>
            )}
            <button
              type="button"
              className={`qz-btn qz-report-send${reason ? ' is-ready' : ''}`}
              disabled={!reason || sending}
              onClick={() => void send()}
            >
              {sending ? 'Envoi…' : 'Envoyer le signalement'}
            </button>
            <button type="button" className="qz-avsheet-cancel" onClick={onClose}>
              Annuler
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizReportSheet;
