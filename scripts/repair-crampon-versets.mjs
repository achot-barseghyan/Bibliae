// Rétablit les versets coupés de la Crampon 1923 et corrige quelques coquilles.
//
// Le fichier d'origine ne gardait que la première ligne des versets en vers :
// 4 428 versets étaient tronqués (presque tous les Psaumes, le Siracide, le
// Cantique, et des passages poétiques ailleurs ; Ps 23, 1 se réduisait à
// « Psaume de David. »). Le texte complet vient du module FreCrampon de
// CrossWire, même numérisation, publié en JSON par scrollmapper :
//   https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/FreCrampon.json
//
// Travaille sur la sauvegarde d'avant les scripts « Yahweh » (même texte que la
// source, avec « Yahweh »), puis il faut relancer, dans l'ordre :
//   node scripts/replace-yahweh.mjs
//   node scripts/polish-psaumes-vocatif.mjs
//   node scripts/vocatif-versets-retablis.mjs
//
// Usage : node scripts/repair-crampon-versets.mjs chemin/vers/FreCrampon.json
// Script ponctuel.

import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const BACKUP = 'backups/bible_crampon_73.pre-yahweh.json';
const TRUNCATED_COPY = 'backups/bible_crampon_73.pre-yahweh.tronque.json';
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('Usage : node scripts/repair-crampon-versets.mjs FreCrampon.json');

// On garde l'original tronqué, et on repart toujours de lui (script rejouable).
if (!existsSync(TRUNCATED_COPY)) copyFileSync(BACKUP, TRUNCATED_COPY);
const data = JSON.parse(readFileSync(TRUNCATED_COPY, 'utf8'));
const src = JSON.parse(readFileSync(sourcePath, 'utf8'));

const NAMES = {
  Genesis: 'Genèse', Exodus: 'Exode', Leviticus: 'Lévitique', Numbers: 'Nombres', Deuteronomy: 'Deutéronome', Joshua: 'Josué',
  Judges: 'Juges', Ruth: 'Ruth', 'I Samuel': '1 Samuel', 'II Samuel': '2 Samuel', 'I Kings': '1 Rois', 'II Kings': '2 Rois',
  'I Chronicles': '1 Chroniques', 'II Chronicles': '2 Chroniques', Ezra: 'Esdras', Nehemiah: 'Néhémie', Tobit: 'Tobie',
  Judith: 'Judith', Esther: 'Esther', 'I Maccabees': '1 Machabées', 'II Maccabees': '2 Machabées', Job: 'Job', Psalms: 'Psaumes',
  Proverbs: 'Proverbes', Ecclesiastes: 'Ecclésiaste', 'Song of Solomon': 'Cantique des Cantiques', Wisdom: 'Sagesse',
  Sirach: 'Ecclésiastique (Siracide)', Isaiah: 'Isaïe', Jeremiah: 'Jérémie', Lamentations: 'Lamentations', Baruch: 'Baruch',
  Ezekiel: 'Ézéchiel', Daniel: 'Daniel', Hosea: 'Osée', Joel: 'Joël', Amos: 'Amos', Obadiah: 'Abdias', Jonah: 'Jonas',
  Micah: 'Michée', Nahum: 'Nahum', Habakkuk: 'Habacuc', Zephaniah: 'Sophonie', Haggai: 'Aggée', Zechariah: 'Zacharie',
  Malachi: 'Malachie', Matthew: 'Matthieu', Mark: 'Marc', Luke: 'Luc', John: 'Jean', Acts: 'Actes', Romans: 'Romains',
  'I Corinthians': '1 Corinthiens', 'II Corinthians': '2 Corinthiens', Galatians: 'Galates', Ephesians: 'Éphésiens',
  Philippians: 'Philippiens', Colossians: 'Colossiens', 'I Thessalonians': '1 Thessaloniciens', 'II Thessalonians': '2 Thessaloniciens',
  'I Timothy': '1 Timothée', 'II Timothy': '2 Timothée', Titus: 'Tite', Philemon: 'Philémon', Hebrews: 'Hébreux', James: 'Jacques',
  'I Peter': '1 Pierre', 'II Peter': '2 Pierre', 'I John': '1 Jean', 'II John': '2 Jean', 'III John': '3 Jean', Jude: 'Jude',
  'Revelation of John': 'Apocalypse'
};

// Lettres hébraïques des poèmes alphabétiques (Ps 119, Lamentations…) : la
// source les colle au verset voisin ; ce sont des titres de strophe.
const LETTERS = 'ALEPH|BETH|GHIMEL|DALETH|HÉ|VAV|WAV|ZAÏN|HETH|TETH|YOD|JOD|CAPH|LAMED|MEM|NUN|SAMECH|AÏN|AIN|PHÉ|TSADÉ|QOPH|COPH|RESCH|SCHIN|SIN|THAV';
const LETTER_MARK = new RegExp(`(^|\\s)(?:${LETTERS})\\.(?=\\s|$)`, 'gu');

// Coquilles du fichier d'origine, corrigées dans la source (vérifiées une à une).
const TYPOS = [
  ['Genèse', '3', '22', 'marger', 'manger'],
  ['Genèse', '29', '35', 'Cette foi je', 'Cette fois je'],
  ['Genèse', '31', '27', 'laissé allé', 'laissé aller'],
  ['Exode', '26', '37', 'tu tes revêtiras', 'tu les revêtiras'],
  ['Lévitique', '4', '13', null, null], // « a défendu de faire » est correct : la source se trompe
  ['Lévitique', '17', '2', 'à tout les enfants', 'à tous les enfants'],
  ['Lévitique', '24', '16', 'Etranger on indigène', 'Etranger ou indigène'],
  ['Nombres', '1', '16', 'tribus de leur pères', 'tribus de leurs pères'],
  ['Jérémie', '38', '16', 'aux mais de', 'aux mains de'],
  ['Ézéchiel', '48', '20', null, null],
  ['Matthieu', '18', '23', 'qui voulu régler', 'qui voulut régler'],
  ['Matthieu', '22', '11', 'ayant aperçut', 'ayant aperçu'],
  ['Luc', '6', '16', 'Judes', 'Jude'],
  ['Luc', '18', '12', 'de tout mes revenus', 'de tous mes revenus'],
  ['Actes', '2', '29', 'me sois permis', 'me soit permis'],
  ['Actes', '3', '10', "d'eux-même", "d'eux-mêmes"],
  ['Actes', '7', '38', 'a reçut', 'a reçu'],
  ['Actes', '8', '27', 'tout ses trésors', 'tous ses trésors'],
  ['Actes', '19', '19', 'supersticieuses', 'superstitieuses'],
  ['Actes', '28', '4', 'les un aux autres', 'les uns aux autres'],
  ['1 Corinthiens', '15', '30', 'somme-nous', 'sommes-nous'],
  ['2 Corinthiens', '11', '22', 'Mois aussi', 'Moi aussi'],
  ['1 Timothée', '1', '12', 'Je rend grâces', 'Je rends grâces'],
  ['2 Timothée', '1', '3', 'Je rend grâces', 'Je rends grâces'],
  ['2 Samuel', '3', '8', 'Suis-je un tête', 'Suis-je une tête']
];

const flat = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const isAlnum = (ch) => /[\p{L}\p{N}]/u.test(ch);
/** Espaces à la française, comme dans le reste du fichier : « pasteur ; je », « dit : », « Yahweh ! ». */
const frenchSpacing = (s) => s.replace(/\s*([;:!?])/g, ' $1').replace(/ ([;:!?]) (?=[;:!?])/g, ' $1');

const srcMap = new Map();
for (const b of src.books) {
  const nom = NAMES[b.name];
  if (!nom) throw new Error('Livre inconnu dans la source : ' + b.name);
  for (const c of b.chapters) for (const v of c.verses) srcMap.set(`${nom}|${c.chapter}|${v.verse}`, v.text);
}

const restored = [];
for (const book of data) {
  for (const [ch, verses] of Object.entries(book.chapitres)) {
    for (const [v, text] of Object.entries(verses)) {
      const full = srcMap.get(`${book.nom}|${ch}|${v}`);
      if (full == null) continue;
      const a = flat(text);
      const z = flat(full);
      if (a === z || !(z.startsWith(a) && z.length > a.length + 3)) continue;
      // Position, dans la source, de la fin de notre texte (même suite de lettres).
      let seen = 0;
      let cut = 0;
      for (let i = 0; i < full.length && seen < a.length; i++) {
        const f = flat(full[i]);
        if (f) seen += f.length;
        cut = i + 1;
      }
      // Notre début est gardé tel quel (apostrophes, espaces) ; la suite vient de la source.
      const head = text.replace(/[\s,;:.!?]+$/u, '');
      let tail = full.slice(cut);
      // Notre texte finit par un guillemet fermant : sa ponctuation est déjà là,
      // on ne reprend pas celle de la source (sinon « Seigneur. ». »).
      if (head && !isAlnum(head[head.length - 1])) tail = tail.replace(/^[^\p{L}\p{N}]+/u, '');
      tail = frenchSpacing(tail).replace(LETTER_MARK, '$1').replace(/\s+([,.])/g, '$1');
      if (tail && isAlnum(tail[0])) tail = ' ' + tail;
      verses[v] = (head + tail).replace(/\s{2,}/g, ' ').trim();
      restored.push(`${book.nom}|${ch}|${v}`);
    }
  }
}

let typos = 0;
for (const [nom, ch, v, from, to] of TYPOS) {
  if (from == null) continue; // différence vérifiée, laissée telle quelle
  const verses = data.find((b) => b.nom === nom).chapitres[ch];
  if (!verses[v].includes(from)) throw new Error(`Coquille introuvable : ${nom} ${ch}, ${v} « ${from} »`);
  verses[v] = verses[v].replace(from, to);
  typos++;
}

// « YAHWEH » en capitales (Lv 1, 1) : le script de remplacement ne cherche que « Yahweh ».
const lv = data.find((b) => b.nom === 'Lévitique').chapitres['1'];
lv['1'] = lv['1'].replace(/^YAHWEH\b/, 'Yahweh');

const output = JSON.stringify(data);
JSON.parse(output);
writeFileSync(BACKUP, output, 'utf8');
writeFileSync('backups/versets-retablis.json', JSON.stringify(restored));
console.log(`Versets rétablis : ${restored.length} · coquilles corrigées : ${typos}`);
console.log(`Original tronqué gardé dans ${TRUNCATED_COPY} ; liste des versets rétablis : backups/versets-retablis.json`);
