import { describe, expect, it } from 'vitest';
import { parseVerseBookmark, resolveBookmark, verseBookmarkKey } from './bookmarkResolver';

describe('favoris de versets', () => {
  it('garde la clé historique pour un seul verset', () => {
    expect(verseBookmarkKey('gn', 1, 3)).toBe('verse:gn-1-3');
    expect(verseBookmarkKey('gn', 1, 3, 3)).toBe('verse:gn-1-3');
  });

  it('ajoute la fin pour un passage', () => {
    expect(verseBookmarkKey('gn', 1, 3, 5)).toBe('verse:gn-1-3-5');
    expect(parseVerseBookmark('gn-1-3-5')).toEqual({ bookId: 'gn', chapter: 1, verseStart: 3, verseEnd: 5 });
  });

  it('ouvre le chapitre sur le passage', () => {
    const single = resolveBookmark('verse:gn-1-3');
    expect(single).toMatchObject({ type: 'verse', title: 'Genèse 1, 3', path: '/bible/gn/1?v=3' });
    const range = resolveBookmark('verse:gn-1-3-5');
    expect(range).toMatchObject({ type: 'verse', title: 'Genèse 1, 3-5', subtitle: 'Passage', path: '/bible/gn/1?v=3-5' });
  });

  it('signale une clé illisible', () => {
    expect(resolveBookmark('verse:gn-1').type).toBe('unknown');
    expect(resolveBookmark('verse:zz-1-1').type).toBe('unknown');
  });
});
