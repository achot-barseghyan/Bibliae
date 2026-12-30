import type { Book } from '../../data/bible';
import { useLongPress } from '../../hooks/useLongPress';

interface BookRowProps {
  book: Book;
  /** Chapitres lus dans le parcours actif ; null sans parcours actif. */
  read: number | null;
  /** Livre où reprendre la lecture. */
  isCurrent: boolean;
  isMenuOpen: boolean;
  onOpen: () => void;
  onMenu: () => void;
}

/** Ligne d'un livre : tap pour l'ouvrir, appui long (la ligne se remplit d'or) pour son menu. */
const BookRow: React.FC<BookRowProps> = ({ book, read, isCurrent, isMenuOpen, onOpen, onMenu }) => {
  // Sans parcours actif, rien à marquer : le tap seul ouvre le livre.
  const { ref, isHolding, handlers } = useLongPress<HTMLButtonElement>(onMenu, read !== null);
  const isComplete = read !== null && read >= book.chapters;

  const classes = ['bible-book-row'];
  if (isCurrent) classes.push('is-current');
  if (isHolding) classes.push('is-holding');
  if (isMenuOpen) classes.push('is-menu-open');

  return (
    <button ref={ref} type="button" data-row className={classes.join(' ')} onClick={onOpen} {...handlers}>
      <span className="bible-book-abbr">{book.abbreviation}</span>
      <span className="bible-book-main">
        <span className="bible-book-name">{book.name}</span>
        {read !== null && (
          <span className="bible-book-progress">
            <span className="bible-book-progress-track">
              <span
                data-bar
                className="bible-book-progress-fill"
                style={{ width: `${Math.round((read / book.chapters) * 100)}%` }}
              />
            </span>
            <span className={`bible-book-progress-label${isComplete ? ' is-complete' : ''}`}>
              {isComplete ? 'Achevé' : read === 0 ? 'Non commencé' : `${read} / ${book.chapters}`}
            </span>
          </span>
        )}
      </span>
      {isComplete ? (
        <svg className="bible-book-check" width="14" height="14" viewBox="0 0 12 12" fill="none" aria-label="Achevé">
          <path
            d="M1.2 6.4l3.2 3.2 6.4-7.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span className="bible-book-chapters">{book.chapters}</span>
      )}
    </button>
  );
};

export default BookRow;
