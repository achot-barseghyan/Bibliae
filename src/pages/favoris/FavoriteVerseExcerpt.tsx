import { useChapterVerses } from '../../hooks/useChapterVerses';
import type { VerseBookmarkRef } from '../../services/bookmarkResolver';

/** Texte du passage mis en favori, lu dans la Bible locale (Crampon). */
const FavoriteVerseExcerpt: React.FC<{ refData: VerseBookmarkRef }> = ({ refData }) => {
  const { verses } = useChapterVerses(refData.bookId, refData.chapter);
  const text = verses
    .filter((v) => v.number >= refData.verseStart && v.number <= refData.verseEnd)
    .map((v) => v.text)
    .join(' ');
  if (!text) return null;
  return <p className="favoris-row-excerpt">« {text} »</p>;
};

export default FavoriteVerseExcerpt;
