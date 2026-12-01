import { useEffect, useRef, useState } from 'react';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import type { QuizProgress } from '../../services/quizApi';
import { frameOf, jubileeName } from './quizLevels';
import { Medallion, QuizStars } from './quizShared';

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: i % 3 ? 6 : 4,
  height: i % 3 ? 10 : 4,
  borderRadius: i % 3 ? 2 : '50%',
  background: ['#F0D58E', '#D9B66A', '#9A3A3F', '#FFF6DE', '#2E5585'][i % 5],
  animationDuration: `${3.2 + (i % 5) * 0.6}s`,
  animationDelay: `${((i * 0.37) % 3).toFixed(2)}s`
}));

interface Props {
  /** Progression du joueur, mise à jour par le parent une fois le prestige pris. */
  progress: QuizProgress;
  /** Prend le prestige ; rejette avec un message à afficher. */
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Panneau du bas « Entrer dans le Jubilé N ? », puis « Jubilé N ! » une fois le choix fait. */
const QuizPrestigeSheet: React.FC<Props> = ({ progress, onConfirm, onClose }) => {
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useSheetDrag(sheetRef, onClose, !saving);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('.qz-pres-later')?.focus({ preventScroll: true });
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
    if (done) sheetRef.current?.querySelector<HTMLElement>('.qz-pres-continue')?.focus({ preventScroll: true });
  }, [done]);

  // Avant : le prestige à venir ; après : celui que le joueur vient de prendre.
  const shown = done ? progress.prestige : progress.prestige + 1;
  const name = jubileeName(shown);

  const confirm = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await onConfirm();
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue. Réessaie dans un instant.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="qz-avsheet qz-pres">
      <button type="button" className="qz-avsheet-backdrop" aria-label="Fermer" onClick={onClose} disabled={saving} />
      <div ref={sheetRef} className="qz-pres-panel" role="dialog" aria-modal="true" aria-labelledby="qz-pres-title">
        <QuizStars height={200} />
        {done && (
          <div className="qz-pres-confetti" aria-hidden="true">
            {CONFETTI.map((c, i) => (
              <span key={i} className="qz-win-confetti" style={c} />
            ))}
          </div>
        )}
        <div className="qz-pres-grip" aria-hidden="true" />
        <div className="qz-pres-preview" aria-hidden="true">
          <span className="qz-pres-rays" />
          <Medallion key={shown} level={1} prestige={shown} size={150} className="qz-pres-medal" />
        </div>
        <p className="qz-kicker qz-pres-kicker">{done ? 'Bienvenue' : 'Niveau 50 atteint'}</p>
        <h3 id="qz-pres-title">{done ? `${name} !` : `Entrer dans le ${name} ?`}</h3>
        <p className="qz-pres-text" aria-live="polite">
          {done
            ? `Tu repars au niveau 1. Ton cadre ${frameOf(shown)?.of ?? ''} t'accompagne désormais dans le classement.`
            : 'Comme à la cinquantième année du jubilé, où chacun revenait à son patrimoine (Lv 25, 10), ton niveau et ton médaillon reviennent au niveau 1. Ton score, ta série et tes classements ne changent pas. Ce choix est définitif.'}
        </p>
        {error && (
          <p role="alert" className="qz-error">
            {error}
          </p>
        )}
        {done ? (
          <button type="button" className="qz-btn qz-btn--gold qz-pres-continue" onClick={onClose}>
            Continuer
          </button>
        ) : (
          <>
            <button type="button" className="qz-btn qz-btn--gold qz-pres-confirm" onClick={() => void confirm()} disabled={saving}>
              {saving ? 'Un instant…' : `J'entre dans le ${name}`}
              <span className="qz-shine" aria-hidden="true" />
            </button>
            <button type="button" className="qz-pres-later" onClick={onClose} disabled={saving}>
              Plus tard
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizPrestigeSheet;
