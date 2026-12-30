import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { Book } from '../../data/bible';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import { CheckIcon, CloseIcon } from '../../components/nav/icons';
import { tapHaptic } from '../../utils/haptics';
import { shareText } from '../../utils/share';
import '../figures/VersePreviewSheet.css';
import './ChapterSelectionBar.css';
import './BookActionsSheet.css';

const EASE = [0.2, 0.7, 0.2, 1] as const;

interface BookActionsSheetProps {
  book: Book;
  /** Chapitres du livre lus dans le parcours actif. */
  readChapters: ReadonlySet<number>;
  /** Chapitre de la position de lecture, si elle est dans ce livre. */
  positionChapter: number | null;
  reduceMotion: boolean;
  onRead: (chapter: number) => void;
  onOpenBook: () => void;
  /** Marque ces chapitres lus ou non lus. */
  onMark: (chapters: number[], read: boolean) => void;
  onClose: () => void;
}

/** Menu d'appui long sur un livre de la liste : mêmes codes que celui d'un chapitre. */
const BookActionsSheet: React.FC<BookActionsSheetProps> = ({
  book,
  readChapters,
  positionChapter,
  reduceMotion,
  onRead,
  onOpenBook,
  onMark,
  onClose
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  useSheetDrag(sheetRef, onClose);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Échap et bouton retour d'Android ferment le menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    const onBack = (e: Event) => {
      (e as CustomEvent<{ register: (priority: number, handler: () => void) => void }>).detail.register(200, () =>
        closeRef.current()
      );
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('ionBackButton', onBack);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('ionBackButton', onBack);
    };
  }, []);

  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);
  const read = chapters.filter((n) => readChapters.has(n));
  const unread = chapters.filter((n) => !readChapters.has(n));
  const isComplete = unread.length === 0;
  const isStarted = read.length > 0;

  // Même règle que l'écran Livre : la position si elle n'est pas encore lue,
  // sinon le premier chapitre non lu, sinon le début.
  const nextChapter =
    positionChapter !== null && !readChapters.has(positionChapter) ? positionChapter : (unread[0] ?? 1);
  const readLabel = isComplete ? 'Relire' : isStarted || positionChapter !== null ? `Reprendre ${nextChapter}` : 'Lire';
  const status = isComplete ? 'Achevé' : isStarted ? `${read.length} / ${book.chapters} lus` : 'Non commencé';

  const transition = reduceMotion ? { duration: 0 } : { duration: 0.42, ease: EASE };

  return (
    <motion.div
      className="verse-sheet-backdrop"
      slot="fixed"
      role="presentation"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={transition}
    >
      <motion.div
        ref={sheetRef}
        className="chapter-select-bar book-actions-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Actions sur ${book.name}`}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={transition}
      >
        <div className="chapter-select-header">
          <p className="chapter-select-count">Livre</p>
          <span className="chapter-select-status">{status}</span>
          <button type="button" className="chapter-select-close" onClick={onClose} aria-label="Fermer">
            <CloseIcon size={18} />
          </button>
        </div>
        <h2 className="chapter-select-title">{book.name}</h2>

        <div className="chapter-select-actions">
          <button
            type="button"
            className="chapter-select-action"
            onClick={() => {
              tapHaptic();
              onRead(nextChapter);
            }}
          >
            <span className="chapter-select-glyph" aria-hidden="true">→</span>
            {readLabel}
          </button>
          <button type="button" className="chapter-select-action" onClick={onOpenBook}>
            <span className="chapter-select-glyph" aria-hidden="true">¶</span>
            Chapitres
          </button>
          <button
            type="button"
            className="chapter-select-action"
            onClick={() => {
              tapHaptic();
              void shareText(book.name, 'Partager la référence');
            }}
          >
            <span className="chapter-select-glyph" aria-hidden="true">↗</span>
            Partager
          </button>
        </div>

        <div className="chapter-select-marks">
          <button
            type="button"
            className="chapter-select-mark chapter-select-mark--read"
            disabled={isComplete}
            onClick={() => onMark(unread, true)}
          >
            <CheckIcon size={16} />
            Livre lu
          </button>
          <button
            type="button"
            className="chapter-select-mark chapter-select-mark--unread"
            disabled={!isStarted}
            onClick={() => onMark(read, false)}
          >
            Non lu
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BookActionsSheet;
