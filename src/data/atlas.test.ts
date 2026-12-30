import { existsSync, readFileSync } from 'node:fs';
import { ATLAS_MAPS, getAtlasMap } from './atlas';
import { CHAPTER_ROUTES, PLACE_RULES, chapterPlaces, findPlaceMentions, placeOf } from './atlasMentions';
import { atlasPassagePath } from '../pages/atlas/atlasNav';
import { getBook } from './bible';

type BibleJson = Array<{ numero: number; nom: string; chapitres: Record<string, Record<string, string>> }>;
const BIBLE = JSON.parse(readFileSync('public/data/bible_crampon_73.json', 'utf8')) as BibleJson;
// Ordre du fichier JSON (Machabées après Malachie).
const BOOK_IDS = ['gn', 'ex', 'lv', 'nb', 'dt', 'jos', 'jg', 'rt', '1s', '2s', '1r', '2r', '1ch', '2ch', 'esd', 'ne', 'tb', 'jdt', 'est', 'jb', 'ps', 'pr', 'qo', 'ct', 'sg', 'si', 'is', 'jr', 'lm', 'ba', 'ez', 'dn', 'os', 'jl', 'am', 'ab', 'jon', 'mi', 'na', 'ha', 'so', 'ag', 'za', 'ml', '1m', '2m', 'mt', 'mc', 'lc', 'jn', 'ac', 'rm', '1co', '2co', 'ga', 'ep', 'ph', 'col', '1th', '2th', '1tm', '2tm', 'tt', 'phm', 'he', 'jc', '1p', '2p', '1jn', '2jn', '3jn', 'jude', 'ap'];

function verses(bookId: string, chapter: number) {
  const book = BIBLE[BOOK_IDS.indexOf(bookId)];
  return Object.entries(book.chapitres[String(chapter)]).map(([n, text]) => ({ number: Number(n), text }));
}

function verse(bookId: string, chapter: number, n: number) {
  return verses(bookId, chapter).find((v) => v.number === n)!.text;
}

const linked = (bookId: string, chapter: number, n: number) => {
  const text = verse(bookId, chapter, n);
  return findPlaceMentions(text, bookId, chapter).map((m) => [text.slice(m.start, m.end), m.key]);
};

describe('données de l’Atlas', () => {
  it('a 11 cartes, chacune avec son image', () => {
    expect(ATLAS_MAPS).toHaveLength(11);
    for (const m of ATLAS_MAPS) expect(existsSync(`public/assets/atlas/${m.id}.jpg`)).toBe(true);
  });

  it('place chaque lieu sur son image, avec un identifiant unique', () => {
    for (const m of ATLAS_MAPS) {
      const ids = new Set(m.places.map((p) => p.id));
      expect(ids.size).toBe(m.places.length);
      for (const p of m.places) {
        expect(p.px[0]).toBeGreaterThanOrEqual(0);
        expect(p.px[0]).toBeLessThanOrEqual(m.w);
        expect(p.px[1]).toBeGreaterThanOrEqual(0);
        expect(p.px[1]).toBeLessThanOrEqual(m.h);
      }
    }
  });

  it('renvoie chaque événement vers un passage de la Bible qui existe', () => {
    for (const m of ATLAS_MAPS)
      for (const p of m.places)
        for (const [, , ref] of p.events) {
          const path = atlasPassagePath(ref);
          expect(path).toBeTruthy();
          const [, , bookId, chapter] = path!.split(/[/?]/);
          expect(Number(chapter)).toBeLessThanOrEqual(getBook(bookId)!.chapters);
        }
  });

  it('ouvre une passage à cheval sur deux chapitres à son premier verset', () => {
    expect(atlasPassagePath('Jn 18, 28-19, 16')).toBe('/bible/jn/18?v=28');
    expect(atlasPassagePath('Lc 1, 26-38')).toBe('/bible/lc/1?v=26-38');
    expect(atlasPassagePath('Jn 13-20')).toBe('/bible/jn/13');
  });

  it('a des liens « carte: » vers des cartes existantes', () => {
    for (const m of ATLAS_MAPS)
      for (const p of m.places)
        if (p.link?.[1].startsWith('carte:')) expect(getAtlasMap(p.link[1].slice(6))).toBeTruthy();
  });

  it('a des règles de repérage qui visent des lieux existants', () => {
    for (const rule of PLACE_RULES)
      for (const [mapId, placeId] of Object.entries(rule.on))
        expect(placeOf({ mapId: mapId as never, placeId: placeId! })).toBeTruthy();
    for (const route of Object.values(CHAPTER_ROUTES))
      for (const placeId of Object.keys(route.roles))
        expect(placeOf({ mapId: route.mapId, placeId })).toBeTruthy();
  });
});

describe('lieux dans le texte', () => {
  it('trouve Nazareth, Bethléem et Jérusalem en Luc 2', () => {
    const places = chapterPlaces(verses('lc', 2), 'lc', 2);
    expect(places.map((p) => placeOf(p)?.name)).toEqual(['Nazareth', 'Bethléem', 'Jérusalem']);
    expect(places[0]).toMatchObject({ mapId: 'nouveau-testament', placeId: 'nazareth', verse: 4 });
    expect(places[0].on['terre-sainte']).toBe('nazareth');
  });

  it('distingue Césarée de Philippe et Césarée maritime', () => {
    expect(linked('mt', 16, 13)).toEqual([['Césarée de Philippe', 'nouveau-testament/cesaree-philippe']]);
    expect(linked('ac', 10, 1)).toEqual([['Césarée', 'paul/cesaree']]);
  });

  it('distingue les deux Béthanie', () => {
    expect(linked('jn', 1, 28)).toEqual([
      ['Béthanie', 'nouveau-testament/bethanie-jourdain'],
      ['Jourdain', 'terre-sainte/jourdain']
    ]);
    expect(linked('jn', 11, 1)).toEqual([['Béthanie', 'nouveau-testament/bethanie']]);
  });

  it('ouvre la carte de l’époque du récit', () => {
    expect(linked('ex', 17, 1)).toEqual([
      ['Sin', 'exode/sin'],
      ['Raphidim', 'exode/rephidim']
    ]);
    expect(linked('ac', 9, 3)).toEqual([['Damas', 'paul/damas']]);
  });

  it('ne lie pas un nom au milieu d’un autre mot, ni un homonyme', () => {
    // « Siloé » n'est pas Silo ; Mara est le nom que se donne Noémi ; Hébron fils de Caath.
    expect(linked('is', 8, 6)).toEqual([]);
    expect(linked('rt', 1, 20)).toEqual([]);
    expect(linked('ex', 6, 18)).toEqual([]);
    // Babylone désigne Rome dans l'Apocalypse.
    expect(findPlaceMentions('Elle est tombée, Babylone la grande', 'ap', 18)).toEqual([]);
  });
});
