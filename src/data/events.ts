import rawEvents from './events/index.json';
import type { FeastId } from '../services/liturgicalFeasts';

// Grands épisodes de l'Écriture (onglet Événements). La liste vit dans
// events/index.json, versionné avec l'app ; les illustrations sont dans
// src/assets/events et référencées par leur chemin relatif à ce dossier.

export type EventPeriod = 'Ancien Testament' | 'Nouveau Testament';

export interface EventCardStyle {
  /** Chemin dans src/assets/events, ou null : carte à chiffre romain. */
  image: string | null;
  /** Fond (couleur ou dégradé), utilisé sans illustration. */
  bg: string;
  numeral: string;
  /** Couleur du halo animé. */
  glow: string;
  /** Couleur du titre. */
  ink: string;
  /** Couleur de la période. */
  kicker: string;
  /** Couleur du dégradé bas, derrière le titre. */
  fade: string;
}

export interface BibleEvent {
  id: string;
  title: string;
  /** Libellé sous la frise. */
  short: string;
  refs: string;
  period: EventPeriod;
  order: number;
  /** Position sur la frise, en % (0–100). */
  timelineX: number;
  feast: FeastId | null;
  /** Nombre de tableaux de la fiche (affiché sur le bouton). */
  tableaux: number | null;
  /** Unité du nombre affiché (« tableaux » par défaut). */
  tableauxLabel?: string;
  /** La fiche existe. */
  published: boolean;
  card: EventCardStyle;
}

/** Séparation Ancien / Nouveau Testament sur la frise, en %. */
export const TESTAMENT_SPLIT_X = 28;

const IMAGES = import.meta.glob<string>('../assets/events/**/*.webp', {
  eager: true,
  import: 'default'
});

/** URL bundlée d'une illustration de src/assets/events. */
export function eventImageUrl(path: string | null): string | null {
  return path ? (IMAGES[`../assets/events/${path}`] ?? null) : null;
}

export const EVENTS: BibleEvent[] = (rawEvents as BibleEvent[]).slice().sort((a, b) => a.order - b.order);

/** Route de la fiche d'un événement. */
export const eventPath = (id: string) => `/evenements/${id}`;

// --- Fiche d'un événement (events/<id>.json) ---

export interface VerseRef {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
}

export type LayerEnter = 'left' | 'right' | 'up' | 'down' | 'grow' | 'float';

/** Animation d'ambiance en boucle, une fois l'illustration apparue. */
export type LayerLoop = 'sway' | 'spin' | 'float' | 'drift' | 'twinkle' | 'swim';

/** Illustration posée dans un tableau ; position et taille en % du cadre. */
export interface EventLayer {
  asset: string;
  alt: string;
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  enter: LayerEnter;
  /** Délai d'entrée, en ms. */
  delay: number;
  /** Image retournée horizontalement (l'âne de la crèche). */
  flip?: boolean;
  /** Ordre d'empilement dans le cadre. */
  z?: number;
  loop?: LayerLoop;
  /** Durée d'un cycle de la boucle, en s. */
  loopDuration?: number;
}

export interface Tableau {
  numeral: string;
  place: string;
  title: string;
  /** Citation exacte (Bible Crampon) : un ou deux versets du passage. */
  quote: string;
  /** Passage complet, ouvert par la pastille de référence. */
  ref: VerseRef;
  layers: EventLayer[];
  /** Deux couleurs du halo derrière les illustrations. */
  glow: [string, string];
  /** Côté du chiffre romain. */
  side: 'left' | 'right';
  /** Hauteur du cadre, en px (300 par défaut). */
  height?: number;
  /** Halo libre (CSS background), à la place des deux couleurs de `glow`. */
  glowCss?: string;
  /** Mention en italique à côté de la référence. */
  refrain?: string;
  /** Signe du nœud sur le fil (✦ par défaut). */
  mark?: string;
}

export interface Chorus {
  label: string;
  quote: string;
  ref: VerseRef;
  asset: string;
  /** Texte alternatif de l'illustration. */
  alt?: string;
  /** Bande de nuit étoilée (défaut) ou bande dorée. */
  tone?: 'night' | 'gold';
  /** Illustration qui flotte (défaut) ou tourne lentement. */
  motion?: 'float' | 'spin';
  /** Commentaire sous la référence. */
  note?: string;
}

export interface EventCharacter {
  name: string;
  role: string;
  asset: string;
  /** Point de l'image (en %) centré dans le médaillon, et grossissement. */
  crop: { x: number; y: number; scale: number };
  /** Fiche Figure ouverte au toucher. */
  personId?: string;
  /** Courte présentation sous le rôle. */
  text?: string;
  /** Références affichées sous la présentation. */
  refLabel?: string;
}

export interface EventRoute {
  from: { name: string; region: string };
  to: { name: string; region: string };
  /** Tracé SVG, dans un repère de 300 × 200. */
  path: string;
  walker: string;
  caption: string;
}

export interface EventScene {
  title: string;
  subtitle: string;
  layers: EventLayer[];
  quote: string;
  ref: VerseRef;
  /** Décor plein cadre (bord à bord) derrière les illustrations. */
  background?: { asset: string; alt: string; focus: string };
  /** Hauteur du cadre, en px (300 par défaut). */
  height?: number;
}

/** Ouverture : une illustration et une citation qui s'éclaire mot à mot. */
export interface EventPrologue {
  asset: string;
  alt: string;
  quote: string;
  ref: VerseRef;
}

export interface MirrorItem {
  day: string;
  label: string;
  asset: string;
  fit: 'cover' | 'contain';
}

/** Deux colonnes qui se répondent (jours 1-3 / 4-6), puis une ligne finale. */
export interface EventMirror {
  title: string;
  subtitle: string;
  intro: string;
  heads: [string, string];
  pairs: { a: MirrorItem; b: MirrorItem }[];
  last: MirrorItem;
  /** Note de tradition, en italique. */
  note: string;
}

export interface EventAnimals {
  title: string;
  subtitle: string;
  items: { name: string; asset: string; loop?: LayerLoop; loopDuration?: number }[];
  quote: string;
  ref: VerseRef;
}

export interface EventFaith {
  title: string;
  subtitle: string;
  items: { title: string; text: string; ref: string }[];
  /** Encart « Le saviez-vous ? ». */
  aside?: string;
}

/** Date liturgique : fixe (jour et mois), Veillée pascale ou chaque dimanche. */
export interface LiturgyDay {
  day?: number;
  month?: number;
  movable?: 'easterVigil' | 'sunday';
  label: string;
  note?: string;
  highlight: boolean;
}

export interface EventDetail {
  id: string;
  title: string;
  kicker: string;
  refs: string;
  /** Illustration de l'en-tête et position (en %) des deux halos animés. */
  hero: {
    asset: string;
    star?: { x: number; y: number };
    warm?: { x: number; y: number };
    /** Grande lueur blanche qui respire (en %), à la place de l'étoile. */
    light?: { x: number; y: number };
    /** Zone des étoiles : bord gauche et bas, en %. */
    stars?: { left: number; maxTop: number };
    /** Cadrage de l'illustration (background-position). */
    focus?: string;
    /** Citation posée en bas de l'en-tête. */
    caption?: string;
    /** Bas de l'en-tête fondu dans le papier (défaut) ou assombri. */
    fade?: 'paper' | 'night';
  };
  /** Motif au centre du filet sous le titre. */
  ruleMark?: 'star' | 'circle';
  prologue?: EventPrologue;
  /** Sous-titre du récit (« en sept tableaux » par défaut). */
  storySubtitle?: string;
  facts: { label: string; value: string }[];
  tableaux: Tableau[];
  chorus: Chorus | null;
  /** Index (à partir de 0) du tableau après lequel insérer le chorus. */
  chorusAfter: number;
  mirror?: EventMirror;
  animals?: EventAnimals;
  characters: EventCharacter[];
  /** Sous-titre des personnages (« autour de la crèche » par défaut). */
  charactersSubtitle?: string;
  route: EventRoute | null;
  scene: EventScene | null;
  faith?: EventFaith;
  liturgy: LiturgyDay[];
  /** Sources citées en pied de page (« Bible Crampon » par défaut). */
  sources?: string;
}

const DETAILS = import.meta.glob<EventDetail>(['./events/*.json', '!./events/index.json'], {
  eager: true,
  import: 'default'
});

export function getEventDetail(id: string): EventDetail | null {
  return DETAILS[`./events/${id}.json`] ?? null;
}

/** Transition de la carte de la liste vers l'en-tête de la fiche : position
 * de la carte à l'écran au moment du toucher, lue une fois par la fiche. */
let pendingCardRect: { id: string; rect: DOMRect } | null = null;

export function setEventCardRect(id: string, rect: DOMRect) {
  pendingCardRect = { id, rect };
}

export function takeEventCardRect(id: string): DOMRect | null {
  const pending = pendingCardRect;
  pendingCardRect = null;
  return pending && pending.id === id ? pending.rect : null;
}
