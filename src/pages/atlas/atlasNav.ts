import { parseQuizRef, passagePath } from '../quiz/quizRef';

/**
 * Référence liturgique d'un événement de l'Atlas (« Lc 1, 26-38 », « Jn 13-20 »,
 * « Jn 18, 28-19, 16 ») → lien vers le lecteur, passage mis en valeur. Un
 * passage à cheval sur deux chapitres s'ouvre sur son premier verset.
 */
export function atlasPassagePath(ref: string): string | null {
  const crossChapter = /^(.*?\d+\s*,\s*\d+)\s*[-–]\s*\d+\s*,\s*\d+/.exec(ref);
  const passage = parseQuizRef(crossChapter ? crossChapter[1] : ref);
  return passage ? passagePath(passage) : null;
}
