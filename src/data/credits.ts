/** Portraits des figures et illustrations des événements : crédit demandé par l'artiste. */
export const ARTIST_NAME = 'DolceDreamsStudio';
export const ARTIST_SHOP_URL = 'https://www.etsy.com/shop/DolceDreamsStudio';

/** Figures dont le portrait ne vient pas de l'artiste : pas de crédit affiché. */
export const UNCREDITED_FIGURE_IDS = new Set(['serpent', 'judas-iscariote']);

/** Portraits générés par IA pour l'app Bibliae : mention affichée à la
 * place du crédit de l'artiste. */
export const AI_GENERATED_FIGURE_IDS = new Set([
  'auguste',
  'tibere',
  'ponce-pilate',
  'quirinius',
  'herode-le-grand',
  'herode-antipas',
  'caiphe',
  'hanne',
  'cain',
  'abel',
  'seth',
  'henok',
  'mathusalem',
  'melkisedek',
  'ismael',
  'esau',
  'laban',
  'juda',
  'benjamin'
]);
