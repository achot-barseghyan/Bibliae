import { useEffect, useRef } from 'react';
import { useChapterVerses } from '../../hooks/useChapterVerses';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import type { QuizPassage } from './quizRef';

interface Props {
  passage: QuizPassage;
  /** Ouvre le chapitre dans La Bible, passage mis en valeur. */
  onOpenBible: () => void;
  onClose: () => void;
}

/** Panneau du bas « Lire le passage » : les versets cités par la réponse, dans la Bible Crampon de l'app. */
const QuizPassageSheet: React.FC<Props> = ({ passage, onOpenBible, onClose }) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  // Les écrans du quiz se re-rendent avec le chrono : l'effet de focus ne tourne qu'à l'ouverture.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useSheetDrag(sheetRef, onClose);
  const { verses, isLoading } = useChapterVerses(passage.bookId, passage.chapter);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus({ preventScroll: true });
    };
  }, []);

  const shown =
    passage.from == null ? verses : verses.filter((v) => v.number >= passage.from! && v.number <= passage.to!);

  return (
    <div className="qz-avsheet qz-passage">
      <button type="button" className="qz-avsheet-backdrop" aria-label="Fermer" onClick={onClose} />
      <div
        ref={sheetRef}
        className="qz-avsheet-panel qz-passage-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qz-passage-title"
        tabIndex={-1}
      >
        <div className="qz-vitrail-band qz-passage-band" aria-hidden="true" />
        <div className="qz-avsheet-grip" aria-hidden="true" />
        <div className="qz-avsheet-head">
          <p className="qz-kicker qz-kicker--or">Lire le passage</p>
          <h3 id="qz-passage-title">{passage.label}</h3>
        </div>
        {isLoading ? (
          <p className="qz-passage-wait" aria-busy="true">
            Ouverture du livre…
          </p>
        ) : shown.length ? (
          <>
            <p className="qz-passage-text">
              {shown.map((v) => (
                <span key={v.number}>
                  <sup>{v.number}</sup>
                  {v.text}{' '}
                </span>
              ))}
            </p>
            <p className="qz-passage-note">
              Bible Crampon (1923). La numérotation peut différer d'un verset selon les traductions.
            </p>
          </>
        ) : (
          <p className="qz-passage-missing">Le texte n'est pas disponible ici. Ouvre-le dans La Bible.</p>
        )}
        <button type="button" className="qz-btn qz-passage-open" onClick={onOpenBible}>
          Ouvrir dans La Bible →
        </button>
        <button type="button" className="qz-avsheet-cancel" onClick={onClose}>
          Fermer
        </button>
      </div>
    </div>
  );
};

export default QuizPassageSheet;
