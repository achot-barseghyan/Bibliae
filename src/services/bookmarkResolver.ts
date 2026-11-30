import { getBook } from '../data/bible';
import { figures } from '../data/figures';
import { COUNCILS } from '../data/councils';
import { getPrayer } from '../data/prayers';
import { findIntercession } from '../data/saints';
import { EVENTS, eventPath } from '../data/events';

export type BookmarkType =
  | 'verse'
  | 'chapter'
  | 'figure'
  | 'event'
  | 'council'
  | 'prayer'
  | 'saint'
  | 'prier-home'
  | 'liturgie'
  | 'paroisse'
  | 'unknown';

export interface ResolvedBookmark {
  key: string;
  type: BookmarkType;
  title: string;
  subtitle?: string;
  path?: string;
}

/** Clé d'un passage : « verse:<livre>-<chapitre>-<début> » ou, pour plusieurs
 * versets, « verse:<livre>-<chapitre>-<début>-<fin> ». */
export function verseBookmarkKey(bookId: string, chapter: number, verseStart: number, verseEnd = verseStart): string {
  const base = `verse:${bookId}-${chapter}-${verseStart}`;
  return verseEnd > verseStart ? `${base}-${verseEnd}` : base;
}

export interface VerseBookmarkRef {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
}

/** Relit une clé de passage (partie après « verse: »). */
export function parseVerseBookmark(rest: string): VerseBookmarkRef | null {
  const match = /^([^-]+)-(\d+)-(\d+)(?:-(\d+))?$/.exec(rest);
  if (!match) return null;
  const verseStart = Number(match[3]);
  return {
    bookId: match[1],
    chapter: Number(match[2]),
    verseStart,
    verseEnd: Math.max(verseStart, Number(match[4] ?? verseStart))
  };
}

function resolveVerse(key: string, rest: string): ResolvedBookmark {
  const ref = parseVerseBookmark(rest);
  const book = ref ? getBook(ref.bookId) : undefined;
  if (!ref || !book) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  const isRange = ref.verseEnd > ref.verseStart;
  const verses = isRange ? `${ref.verseStart}-${ref.verseEnd}` : `${ref.verseStart}`;
  return {
    key,
    type: 'verse',
    title: `${book.name} ${ref.chapter}, ${verses}`,
    subtitle: isRange ? 'Passage' : 'Verset',
    path: `/bible/${ref.bookId}/${ref.chapter}?v=${verses}`
  };
}

function resolveChapter(key: string, rest: string): ResolvedBookmark {
  const [bookId, chapter] = rest.split('-');
  const book = getBook(bookId);
  if (!book || !chapter) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'chapter',
    title: `${book.name} ${chapter}`,
    subtitle: 'Chapitre',
    path: `/bible/${bookId}/${chapter}`
  };
}

function resolveFigure(key: string, id: string): ResolvedBookmark {
  const figure = figures.find((f) => f.id === id);
  if (!figure) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'figure',
    title: figure.name,
    subtitle: 'Figure',
    path: `/figures/${id}`
  };
}

function resolveEvent(key: string, id: string): ResolvedBookmark {
  const event = EVENTS.find((e) => e.id === id);
  if (!event) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'event',
    title: event.title,
    subtitle: event.refs,
    path: eventPath(id)
  };
}

function resolveCouncil(key: string, id: string): ResolvedBookmark {
  const council = COUNCILS.find((c) => c.id === id);
  if (!council) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'council',
    title: council.title,
    subtitle: council.display,
    path: `/credo/${id}`
  };
}

function resolvePrayer(key: string, id: string): ResolvedBookmark {
  const prayer = getPrayer(id);
  if (!prayer) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'prayer',
    title: prayer.title,
    subtitle: prayer.reference,
    path: `/prier/prieres/${id}`
  };
}

function resolveSaint(key: string, id: string): ResolvedBookmark {
  const item = findIntercession(id);
  if (!item) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'saint',
    title: item.situation,
    subtitle: item.saintName,
    path: `/prier/saints/${id}`
  };
}

function resolveLiturgie(key: string, date: string): ResolvedBookmark {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'liturgie',
    title: parsed.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }),
    subtitle: 'Jour liturgique',
    path: `/liturgie/${date}`
  };
}

/** Clé « paroisse:<id>:<nom> » : le nom est gardé dans la clé pour que la
 * liste des favoris s'affiche hors ligne, sans rappeler l'API. */
function resolveParoisse(key: string, rest: string): ResolvedBookmark {
  const sep = rest.indexOf(':');
  const id = sep === -1 ? rest : rest.slice(0, sep);
  const name = sep === -1 ? '' : rest.slice(sep + 1);
  if (!/^\d+$/.test(id)) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  return {
    key,
    type: 'paroisse',
    title: name || 'Paroisse',
    subtitle: 'Paroisse',
    path: `/paroisses/${id}`
  };
}

export function resolveBookmark(key: string): ResolvedBookmark {
  if (key === 'prier:home') {
    return {
      key,
      type: 'prier-home',
      title: 'Prier',
      subtitle: 'Prières et intercession des saints',
      path: '/prier'
    };
  }

  const separatorIndex = key.indexOf(':');
  if (separatorIndex === -1) {
    return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
  const prefix = key.slice(0, separatorIndex);
  const rest = key.slice(separatorIndex + 1);

  switch (prefix) {
    case 'verse':
      return resolveVerse(key, rest);
    case 'chapter':
      return resolveChapter(key, rest);
    case 'figure':
      return resolveFigure(key, rest);
    case 'event':
      return resolveEvent(key, rest);
    case 'council':
      return resolveCouncil(key, rest);
    case 'prayer':
      return resolvePrayer(key, rest);
    case 'saint':
      return resolveSaint(key, rest);
    case 'liturgie':
      return resolveLiturgie(key, rest);
    case 'paroisse':
      return resolveParoisse(key, rest);
    default:
      return { key, type: 'unknown', title: key, subtitle: 'Ce favori ne peut plus être retrouvé' };
  }
}

export const BOOKMARK_TYPE_LABELS: Record<BookmarkType, string> = {
  verse: 'Versets',
  chapter: 'Chapitres',
  figure: 'Figures',
  event: 'Événements',
  council: 'Conciles',
  prayer: 'Prières',
  saint: 'Saints',
  'prier-home': 'Prier',
  liturgie: 'Jours liturgiques',
  paroisse: 'Paroisses',
  unknown: 'Introuvables'
};

export const BOOKMARK_TYPE_ORDER: BookmarkType[] = [
  'verse',
  'chapter',
  'figure',
  'event',
  'prayer',
  'saint',
  'council',
  'prier-home',
  'liturgie',
  'paroisse',
  'unknown'
];
