// Repérage des lieux de l'Atlas dans le texte biblique (Bible Crampon), pour
// les souligner dans le lecteur et ouvrir la carte au bon endroit.
//
// Même principe que figureMentions : un nom n'est lié que là où
// l'identification est sûre. Les noms de pays, de peuples et de tribus
// (Egypte, Moab, Juda...) ne sont pas liés : ce sont aussi des noms de
// personnes, et ils reviennent à chaque verset. Le texte suit l'orthographe
// de Crampon (Bersabée, Joppé, Thabor...), l'Atlas celle de l'AELF : chaque
// règle donne donc les formes du texte.

import { BOOKS, CATEGORIES, type Testament } from './bible';
import { ATLAS_MAPS, type AtlasMapId, type AtlasPlace } from './atlas';

/** `true` = tout le livre ; sinon la liste des chapitres concernés. */
type BookScope = Record<string, true | number[]>;

interface PlaceRule {
  /** Formes du nom dans le texte, en syntaxe d'expression régulière. */
  names: string[];
  /** Le même lieu sur chaque carte qui le montre. */
  on: Partial<Record<AtlasMapId, string>>;
  scope: Testament | 'tout' | BookScope;
  /** Livres exclus (homonymes : personne, autre ville du même nom). */
  except?: string[];
}

export const PLACE_RULES: PlaceRule[] = [
  // --- Patriarches et Exode ---
  { names: ["Ur(?= des Chaldéens)"], on: { 'ancien-testament': 'ur' }, scope: 'tout' },
  // Haran est aussi un nom de personne (1 Ch 2, 46).
  { names: ['Haran', 'Charan'], on: { 'ancien-testament': 'harane' }, scope: { gn: true, '2r': true, is: true, ez: true, ac: [7] } },
  { names: ['Ararat'], on: { 'ancien-testament': 'ararat' }, scope: 'tout' },
  { names: ['Ninive'], on: { 'ancien-testament': 'ninive', assyrie: 'ninive' }, scope: 'tout' },
  // Dans le Nouveau Testament, Babylone désigne Rome (1 P 5, 13 ; Ap).
  { names: ['Babylone'], on: { 'ancien-testament': 'babylone', assyrie: 'babylone' }, scope: 'ancien' },
  { names: ['Suse'], on: { 'ancien-testament': 'suse' }, scope: 'ancien' },
  { names: ['Charcamis', 'Carchémis'], on: { 'ancien-testament': 'carkemish', assyrie: 'karkemish' }, scope: 'ancien' },
  { names: ['Caphtor'], on: { 'ancien-testament': 'caphtor' }, scope: 'ancien' },
  // Ramsès, Soccoth : d'autres lieux portent ces noms hors de l'Exode.
  { names: ['Ramsès'], on: { exode: 'ramses' }, scope: { ex: true, nb: [33] } },
  { names: ['Soccoth'], on: { exode: 'souccoth' }, scope: { ex: true, nb: [33] } },
  // « Mara » est aussi le nom que se donne Noémi (Rt 1, 20).
  { names: ['Mara'], on: { exode: 'mara' }, scope: { ex: [15], nb: [33] } },
  { names: ['Elim', 'Élim'], on: { exode: 'elim' }, scope: { ex: [15, 16], nb: [33] } },
  { names: ['(?<=désert de )Sin'], on: { exode: 'sin' }, scope: { ex: true, nb: true } },
  { names: ['Raphidim'], on: { exode: 'rephidim' }, scope: 'ancien' },
  { names: ['Sinaï'], on: { exode: 'sinai', 'ancien-testament': 'sinai' }, scope: 'tout' },
  // Cadès de Nephtali (Jg 4) est une autre ville.
  { names: ['Cadès-Barné', 'Cadès'], on: { exode: 'kadesh' }, scope: 'ancien', except: ['jos', 'jg', '1ch'] },
  { names: ['Arnon'], on: { exode: 'arnon' }, scope: 'ancien' },
  { names: ['Asiongaber'], on: { exode: 'etsion', 'ancien-testament': 'etsion', 'david-salomon': 'etsion' }, scope: 'ancien' },
  // Le mont Nébo ; Nébo est aussi une ville de Moab et un dieu babylonien.
  { names: ['Nébo'], on: { 'terre-sainte': 'nebo', exode: 'nebo' }, scope: { dt: [32, 34] } },

  // --- Terre promise et royaume ---
  // La Jérusalem céleste (He 12 ; Ap 21) n'est pas la ville de la carte.
  { names: ['Jérusalem'], on: { 'terre-sainte': 'jerusalem', paul: 'jerusalem', 'david-salomon': 'jerusalem', assyrie: 'jerusalem', 'empire-romain': 'jerusalem' }, scope: 'tout', except: ['he', 'ap'] },
  { names: ['Bethléem'], on: { 'nouveau-testament': 'bethleem', 'terre-sainte': 'bethleem', 'david-salomon': 'bethleem' }, scope: 'tout', except: ['jos'] },
  // Hébron est aussi un fils de Caath (Ex 6 ; Nb 3 ; 1 Ch 5-6, 23).
  { names: ['Hébron'], on: { 'terre-sainte': 'hebron', 'david-salomon': 'hebron' }, scope: 'ancien', except: ['ex', 'nb', '1ch'] },
  { names: ['Jéricho'], on: { 'nouveau-testament': 'jericho', exode: 'jericho', 'terre-sainte': 'jericho' }, scope: 'tout' },
  { names: ['Jourdain'], on: { 'terre-sainte': 'jourdain', exode: 'jourdain' }, scope: 'tout' },
  { names: ['mer Morte', 'mer Salée'], on: { 'terre-sainte': 'mermorte' }, scope: 'tout' },
  { names: ['Bersabée'], on: { 'terre-sainte': 'bersheba' }, scope: 'ancien' },
  { names: ['Joppé'], on: { paul: 'jaffa', 'terre-sainte': 'jaffa' }, scope: 'tout' },
  { names: ['Mageddo'], on: { 'terre-sainte': 'meguiddo' }, scope: 'ancien' },
  // Le mont Carmel ; Josué, Samuel et les Chroniques parlent aussi d'une ville de Juda.
  { names: ['Carmel'], on: { 'terre-sainte': 'carmel' }, scope: 'ancien', except: ['jos', '1s', '2s', '1ch', '2ch'] },
  { names: ['Thabor'], on: { 'nouveau-testament': 'tabor', 'terre-sainte': 'tabor' }, scope: 'ancien', except: ['jos'] },
  { names: ['Hermon'], on: { relief: 'hermon' }, scope: 'tout' },
  // Silo, le sanctuaire de l'arche (« Siloé » est une autre forme, à Jérusalem).
  { names: ['Silo'], on: { 'david-salomon': 'silo' }, scope: 'ancien' },
  { names: ['Gabaa'], on: { 'david-salomon': 'guibea' }, scope: 'ancien', except: ['jos'] },
  { names: ['Tyr'], on: { 'nouveau-testament': 'tyr', 'terre-sainte': 'tyr', 'david-salomon': 'tyr', 'ancien-testament': 'sidon-tyr' }, scope: 'tout' },
  { names: ['Sidon'], on: { 'nouveau-testament': 'tyr', 'ancien-testament': 'sidon-tyr' }, scope: 'tout', except: ['gn', '1ch'] },
  { names: ['Damas'], on: { paul: 'damas', 'terre-sainte': 'damas' }, scope: 'tout' },

  // --- Évangiles ---
  { names: ['Nazareth'], on: { 'nouveau-testament': 'nazareth', 'terre-sainte': 'nazareth' }, scope: 'nouveau' },
  { names: ['Capharnaüm'], on: { 'nouveau-testament': 'capharnaum' }, scope: 'nouveau' },
  { names: ['Bethsaïde'], on: { 'nouveau-testament': 'bethsaide' }, scope: 'nouveau' },
  { names: ['Magdala'], on: { 'nouveau-testament': 'magdala' }, scope: 'nouveau' },
  // Cana de Galilée ; le « torrent de Cana » de Josué est ailleurs.
  { names: ['Cana'], on: { 'nouveau-testament': 'cana' }, scope: 'nouveau' },
  { names: ['Naïm'], on: { 'nouveau-testament': 'naim' }, scope: 'nouveau' },
  { names: ['Sichar'], on: { 'nouveau-testament': 'sykar' }, scope: 'nouveau' },
  {
    names: ['mer de Galilée', 'mer de Tibériade', 'lac de Génésareth'],
    on: { 'nouveau-testament': 'lac', 'terre-sainte': 'galilee', relief: 'galilee' },
    scope: 'nouveau'
  },
  { names: ['Césarée de Philippe', 'Césarée-de-Philippe'], on: { 'nouveau-testament': 'cesaree-philippe' }, scope: 'nouveau' },
  { names: ['Césarée'], on: { paul: 'cesaree', 'nouveau-testament': 'cesaree' }, scope: 'nouveau' },
  // Jn 1, 28 : « Béthanie, au delà du Jourdain », où Jean baptisait.
  { names: ['Béthanie(?=, au delà du Jourdain)'], on: { 'nouveau-testament': 'bethanie-jourdain' }, scope: { jn: [1] } },
  { names: ['Béthanie'], on: { 'nouveau-testament': 'bethanie' }, scope: 'nouveau' },
  { names: ['Bethphagé', 'Betphagé'], on: { 'nouveau-testament': 'bethphage' }, scope: 'nouveau' },
  { names: ['Emmaüs'], on: { 'nouveau-testament': 'emmaus', jerusalem: 'emmaus' }, scope: 'nouveau' },
  { names: ['Gethsémani'], on: { jerusalem: 'gethsemani' }, scope: 'nouveau' },
  { names: ['Golgotha', 'Calvaire'], on: { jerusalem: 'golgotha' }, scope: 'nouveau' },
  { names: ['Béthesda'], on: { jerusalem: 'bethesda' }, scope: 'nouveau' },

  // --- Actes et lettres ---
  { names: ['Antioche de Pisidie', 'Antioche(?= de Pisidie)'], on: { paul: 'antioche-pisidie' }, scope: 'nouveau' },
  { names: ['Antioche'], on: { paul: 'antioche', 'empire-romain': 'antioche' }, scope: 'tout' },
  { names: ['Tarse'], on: { paul: 'tarse' }, scope: 'nouveau' },
  { names: ['Chypre', 'Paphos'], on: { paul: 'chypre' }, scope: 'nouveau' },
  { names: ['Lystres?', 'Derbé'], on: { paul: 'derbe' }, scope: 'nouveau' },
  { names: ['Iconium'], on: { paul: 'icone' }, scope: 'nouveau' },
  { names: ['Éphèse', 'Ephèse'], on: { paul: 'ephese', 'empire-romain': 'ephese' }, scope: 'nouveau' },
  { names: ['Milet'], on: { paul: 'milet' }, scope: 'nouveau' },
  { names: ['Troas'], on: { paul: 'troas' }, scope: 'nouveau' },
  { names: ['Philippes'], on: { paul: 'philippes' }, scope: 'nouveau' },
  { names: ['Thessalonique'], on: { paul: 'thessalonique' }, scope: 'nouveau' },
  { names: ['Bérée'], on: { paul: 'beree' }, scope: 'nouveau' },
  { names: ['Athènes'], on: { paul: 'athenes', 'empire-romain': 'athenes' }, scope: 'nouveau' },
  { names: ['Corinthe'], on: { paul: 'corinthe' }, scope: 'nouveau' },
  { names: ['Malte'], on: { paul: 'malte' }, scope: 'nouveau' },
  { names: ['Rome'], on: { paul: 'rome', 'empire-romain': 'rome' }, scope: 'tout' },
  { names: ['Alexandrie'], on: { 'empire-romain': 'alexandrie' }, scope: 'tout' }
];

/**
 * Carte à préférer selon le livre : un même lieu figure sur plusieurs
 * cartes, on ouvre celle de l'époque du récit.
 */
const GOSPELS = ['mt', 'mc', 'lc', 'jn'];
const EXODUS = ['ex', 'nb', 'dt', 'jos'];
const KINGDOM = ['1s', '2s', '1r', '1ch', '2ch'];

function mapOrder(bookId: string, testament: Testament): AtlasMapId[] {
  if (GOSPELS.includes(bookId)) return ['nouveau-testament', 'jerusalem', 'terre-sainte', 'paul', 'empire-romain', 'relief'];
  if (testament === 'nouveau') return ['paul', 'empire-romain', 'nouveau-testament', 'jerusalem', 'terre-sainte', 'relief'];
  if (EXODUS.includes(bookId)) return ['exode', 'terre-sainte', 'ancien-testament', 'david-salomon', 'relief'];
  if (KINGDOM.includes(bookId)) return ['david-salomon', 'terre-sainte', 'ancien-testament', 'assyrie', 'exode', 'relief'];
  return ['terre-sainte', 'ancien-testament', 'assyrie', 'david-salomon', 'exode', 'empire-romain', 'paul', 'relief'];
}

const BOOK_TESTAMENT = new Map<string, Testament>(
  BOOKS.map((b) => [b.id, CATEGORIES.find((c) => c.key === b.category)?.testament ?? 'ancien'])
);

function ruleApplies(rule: PlaceRule, bookId: string, chapter: number): boolean {
  if (rule.except?.includes(bookId)) return false;
  if (rule.scope === 'tout') return true;
  if (typeof rule.scope === 'string') return BOOK_TESTAMENT.get(bookId) === rule.scope;
  const chapters = rule.scope[bookId];
  return chapters === true || (Array.isArray(chapters) && chapters.includes(chapter));
}

/** Un lieu de l'Atlas : la carte retenue pour ce livre, et le lieu sur cette carte. */
export interface PlaceTarget {
  mapId: AtlasMapId;
  placeId: string;
}

/** Préfixe des liens du lecteur vers un lieu (« lieu:carte/lieu ») ; les autres liens visent une figure. */
export const PLACE_LINK = 'lieu:';

export const placeKey = (t: PlaceTarget) => `${t.mapId}/${t.placeId}`;

export function parsePlaceKey(key: string): PlaceTarget | null {
  const [mapId, placeId] = key.split('/');
  return mapId && placeId ? { mapId: mapId as AtlasMapId, placeId } : null;
}

export function placeOf(t: PlaceTarget): AtlasPlace | undefined {
  return ATLAS_MAPS.find((m) => m.id === t.mapId)?.places.find((p) => p.id === t.placeId);
}

function resolve(rule: PlaceRule, order: AtlasMapId[]): PlaceTarget | null {
  for (const mapId of order) {
    const placeId = rule.on[mapId];
    if (placeId) return { mapId, placeId };
  }
  const [mapId, placeId] = Object.entries(rule.on)[0] ?? [];
  return mapId && placeId ? { mapId: mapId as AtlasMapId, placeId } : null;
}

// Lettres (accents et ligatures compris) : un nom ne doit pas être pris au
// milieu d'un autre mot (« Silo » dans « Siloé », « Elim » dans « Elimélech »).
const LETTER = 'A-Za-zÀ-ÖØ-öø-ÿŒœ';

type Matcher = { re: RegExp; key: string; rule: number };
const matcherCache = new Map<string, Matcher[] | null>();

/** Une expression par forme de nom, les plus longues d'abord (« Césarée de
 * Philippe » avant « Césarée », « Antioche de Pisidie » avant « Antioche »). */
function matchersFor(bookId: string, chapter: number): Matcher[] | null {
  const cacheKey = `${bookId}:${chapter}`;
  if (matcherCache.has(cacheKey)) return matcherCache.get(cacheKey) ?? null;

  const order = mapOrder(bookId, BOOK_TESTAMENT.get(bookId) ?? 'ancien');
  const alternatives: Array<{ alt: string; key: string; rank: number }> = [];
  PLACE_RULES.forEach((rule, rank) => {
    if (!ruleApplies(rule, bookId, chapter)) return;
    const target = resolve(rule, order);
    if (!target) return;
    rule.names.forEach((alt) => alternatives.push({ alt, key: placeKey(target), rank }));
  });
  // Les plus longues d'abord ; à longueur égale, la règle écrite en premier.
  alternatives.sort((a, b) => b.alt.length - a.alt.length || a.rank - b.rank);

  const matchers =
    alternatives.length > 0
      ? alternatives.map(({ alt, key, rank }) => ({
          re: new RegExp(`(?<![${LETTER}-])(?:${alt})(?![${LETTER}-])`, 'g'),
          key,
          rule: rank
        }))
      : null;
  matcherCache.set(cacheKey, matchers);
  return matchers;
}

export interface PlaceMention {
  start: number;
  end: number;
  /** « carte/lieu », voir placeKey. */
  key: string;
  /** Règle repérée : le même lieu sur les autres cartes (voir placeOn). */
  rule: number;
}

/** Repère les lieux nommés dans un verset, sans chevauchement. */
export function findPlaceMentions(text: string, bookId: string, chapter: number): PlaceMention[] {
  const matchers = matchersFor(bookId, chapter);
  if (!matchers) return [];

  const mentions: PlaceMention[] = [];
  const overlaps = (start: number, end: number) => mentions.some((m) => start < m.end && end > m.start);

  for (const { re, key, rule } of matchers) {
    re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (end > start && !overlaps(start, end)) mentions.push({ start, end, key, rule });
    }
  }
  return mentions.sort((a, b) => a.start - b.start);
}

export interface ChapterPlace extends PlaceTarget {
  /** Premier verset qui cite le lieu. */
  verse: number;
  /** Le même lieu sur chaque carte qui le montre. */
  on: Partial<Record<AtlasMapId, string>>;
}

/** Lieux d'un chapitre, dans l'ordre de leur première mention. */
export function chapterPlaces(verses: Array<{ number: number; text: string }>, bookId: string, chapter: number): ChapterPlace[] {
  const seen = new Map<string, ChapterPlace>();
  for (const v of verses) {
    for (const m of findPlaceMentions(v.text, bookId, chapter)) {
      if (seen.has(m.key)) continue;
      const target = parsePlaceKey(m.key);
      if (target && placeOf(target)) seen.set(m.key, { ...target, verse: v.number, on: PLACE_RULES[m.rule].on });
    }
  }
  return [...seen.values()];
}

/**
 * Trajet raconté par un chapitre, tracé sur la carte du chapitre. Le texte
 * dit souvent d'où l'on part et où l'on arrive, rarement par où : le tracé
 * est alors présenté comme une route probable.
 */
export interface ChapterRoute {
  title: string;
  mapId: AtlasMapId;
  /** Tracé SVG en pixels de l'image d'origine de la carte. */
  path: string;
  distance: string;
  note: string;
  /** Rôle de chaque lieu dans le récit, par identifiant de lieu. */
  roles: Record<string, string>;
}

export const CHAPTER_ROUTES: Record<string, ChapterRoute> = {
  'lc:2': {
    title: 'Le voyage de Joseph et Marie',
    mapId: 'terre-sainte',
    path: 'M478 532 C 538 576, 604 666, 599 742 S 589 858, 579 883 C 538 909, 499 927, 474 940 L 448 991',
    distance: '≈ 150 km · plusieurs jours de marche',
    note:
      "L'Évangile ne précise pas le chemin. Le tracé montre la route la plus probable : beaucoup de pèlerins de Galilée descendaient par la vallée du Jourdain, puis montaient vers Jérusalem par Jéricho.",
    roles: { nazareth: 'Point de départ · Lc 2, 4', bethleem: 'Naissance de Jésus · Lc 2, 4-7' }
  }
};
