/**
 * Deux numérotations des Psaumes : la Bible de l'app (Crampon) suit la
 * numérotation hébraïque ; la liturgie (AELF, missels, bréviaire) suit la
 * numérotation grecque et latine (Septante, Vulgate). Entre 10 et 147, la
 * liturgique a le plus souvent un de moins : Ps 23 « Le Seigneur est mon
 * berger » est le Ps 22 de la liturgie.
 *
 * Hébreu        Liturgie
 * 1-8           1-8
 * 9 et 10       9 (un seul psaume)
 * 11-113        10-112
 * 114 et 115    113 (un seul psaume)
 * 116           114 et 115 (deux psaumes)
 * 117-146       116-145
 * 147           146 et 147 (deux psaumes)
 * 148-150       148-150
 */

/** Numéro liturgique d'un psaume de l'app, en clair (« 22 », « 9, 1re partie », « 114 et 115 »). */
export function liturgicalPsalmLabel(hebrew: number): string {
  if (hebrew <= 8 || hebrew >= 148) return String(hebrew);
  if (hebrew === 9) return '9, 1re partie';
  if (hebrew === 10) return '9, 2e partie';
  if (hebrew <= 113) return String(hebrew - 1);
  if (hebrew === 114) return '113, 1re partie';
  if (hebrew === 115) return '113, 2e partie';
  if (hebrew === 116) return '114 et 115';
  if (hebrew <= 146) return String(hebrew - 1);
  return '146 et 147'; // 147
}

/** Les deux numérotations diffèrent-elles pour ce psaume ? */
export const psalmNumberingDiffers = (hebrew: number): boolean => liturgicalPsalmLabel(hebrew) !== String(hebrew);

/**
 * Psaume de l'app correspondant à un numéro liturgique (1-150), ou null.
 * Un psaume liturgique en deux parties ouvre la première (9 → 9, 113 → 114).
 */
export function psalmFromLiturgical(liturgical: number): number | null {
  if (!Number.isInteger(liturgical) || liturgical < 1 || liturgical > 150) return null;
  if (liturgical <= 9 || liturgical >= 148) return liturgical;
  if (liturgical <= 112) return liturgical + 1;
  if (liturgical === 113) return 114;
  if (liturgical === 114 || liturgical === 115) return 116;
  if (liturgical <= 145) return liturgical + 1;
  return 147; // 146 et 147
}
