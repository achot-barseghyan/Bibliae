import { describe, expect, it } from 'vitest';
import { liturgicalPsalmLabel, psalmFromLiturgical, psalmNumberingDiffers } from './psalmNumbering';

describe('numérotation des psaumes', () => {
  it('donne le numéro liturgique (AELF) d’un psaume de l’app', () => {
    expect(liturgicalPsalmLabel(1)).toBe('1');
    expect(liturgicalPsalmLabel(9)).toBe('9, 1re partie');
    expect(liturgicalPsalmLabel(10)).toBe('9, 2e partie');
    expect(liturgicalPsalmLabel(23)).toBe('22'); // « Le Seigneur est mon berger »
    expect(liturgicalPsalmLabel(24)).toBe('23'); // « Au Seigneur, le monde et sa richesse »
    expect(liturgicalPsalmLabel(51)).toBe('50'); // Miserere
    expect(liturgicalPsalmLabel(113)).toBe('112');
    expect(liturgicalPsalmLabel(115)).toBe('113, 2e partie');
    expect(liturgicalPsalmLabel(116)).toBe('114 et 115');
    expect(liturgicalPsalmLabel(119)).toBe('118');
    expect(liturgicalPsalmLabel(147)).toBe('146 et 147');
    expect(liturgicalPsalmLabel(150)).toBe('150');
    expect(psalmNumberingDiffers(8)).toBe(false);
    expect(psalmNumberingDiffers(95)).toBe(true);
  });

  it('retrouve le psaume de l’app depuis un numéro liturgique', () => {
    expect(psalmFromLiturgical(22)).toBe(23);
    expect(psalmFromLiturgical(23)).toBe(24);
    expect(psalmFromLiturgical(9)).toBe(9);
    expect(psalmFromLiturgical(113)).toBe(114);
    expect(psalmFromLiturgical(114)).toBe(116);
    expect(psalmFromLiturgical(115)).toBe(116);
    expect(psalmFromLiturgical(146)).toBe(147);
    expect(psalmFromLiturgical(147)).toBe(147);
    expect(psalmFromLiturgical(150)).toBe(150);
    expect(psalmFromLiturgical(0)).toBeNull();
    expect(psalmFromLiturgical(151)).toBeNull();
  });

  it('aller-retour cohérent sur les 150 psaumes', () => {
    for (let h = 1; h <= 150; h++) {
      const first = Number(liturgicalPsalmLabel(h).split(/[ ,]/)[0]);
      const back = psalmFromLiturgical(first);
      // La 2e partie d’un psaume coupé (10, 115) renvoie à la 1re (9, 114).
      expect(back === h || (h === 10 && back === 9) || (h === 115 && back === 114)).toBe(true);
    }
  });
});
