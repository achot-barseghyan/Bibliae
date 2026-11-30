import { getBook } from '../../data/bible';

/** Passage biblique cité par une question du quiz, prêt à lire. */
export interface QuizPassage {
  bookId: string;
  chapter: number;
  /** Premier et dernier verset ; sans verset (« Lv 16 ») : tout le chapitre. */
  from: number | null;
  to: number | null;
  /** « Genèse 34, 13-25 » */
  label: string;
}

const key = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();

/**
 * Référence de la banque du quiz (« Gn 34, 13-25 », « 2 R 22, 1 », « Lv 16 »,
 * « Ac 1, 1 ; Lc 1, 3 ») → premier passage cité, ou null si ce n'est pas un
 * passage de la Bible (« CEC 1213 », note libre…).
 */
export function parseQuizRef(ref: string): QuizPassage | null {
  const first = ref.split(';')[0].trim();
  const m = /^((?:[1-3]\s*)?[A-Za-zÀ-ÿ]+)\s+(\d+)(?:\s*,\s*(\d+)(?:\s*[-–]\s*(\d+))?)?/.exec(first);
  if (!m) return null;
  const book = getBook(key(m[1]));
  if (!book) return null;
  // Livre d'un seul chapitre (Philémon, Jude…) : « Phm 16-17 » cite des versets.
  const single = book.chapters === 1 && !m[3];
  const range = single ? /^\D*\d+\s*(?:[-–]\s*(\d+))?/.exec(first.slice(m[1].length)) : null;
  const chapter = single ? 1 : Number(m[2]);
  if (!chapter || chapter > book.chapters) return null;
  const from = single ? Number(m[2]) : m[3] ? Number(m[3]) : null;
  const toRaw = single ? range?.[1] : m[4];
  const to = from == null ? null : Math.max(from, toRaw ? Number(toRaw) : from);
  const verses = from == null ? '' : to !== from ? `, ${from}-${to}` : `, ${from}`;
  return { bookId: book.id, chapter, from, to, label: `${book.name} ${chapter}${verses}` };
}

/** Lien vers le lecteur de la Bible, passage mis en valeur. */
export const passagePath = (p: QuizPassage) =>
  `/bible/${p.bookId}/${p.chapter}${p.from != null ? `?v=${p.from}${p.to !== p.from ? `-${p.to}` : ''}` : ''}`;
