// Troisième passe, après scripts/repair-crampon-versets.mjs, replace-yahweh.mjs
// et polish-psaumes-vocatif.mjs : les lignes rétablies contiennent des
// invocations directes (« guéris-moi, Yahweh, ») devenues « le Seigneur ».
// replace-yahweh.mjs ne reconnaît le vocatif qu'en début de verset et
// polish-psaumes-vocatif.mjs ne corrige que la première occurrence : on corrige
// ici chaque passage, relu un par un parmi les 108 « le Seigneur » suivis
// d'une virgule, d'un « ! » ou d'un « ? » dans les lignes rétablies.
// Restent tels quels : les tournures où Dieu n'est pas interpellé
// (« Je suis le Seigneur, votre Dieu », « Bénissez le Seigneur, vous… »).
//
// Script ponctuel. Usage : node scripts/vocatif-versets-retablis.mjs

import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'public/data/bible_crampon_73.json';
const data = JSON.parse(readFileSync(SOURCE, 'utf8'));

// [livre, chapitre, verset, passage, correction]
const FIXES = [
  ['Psaumes', '4', '7', 'de ta face, le Seigneur !', 'de ta face, Seigneur !'],
  ['Psaumes', '4', '9', 'car toi, le Seigneur, toi seul', 'car toi, Seigneur, toi seul'],
  ['Psaumes', '6', '3', 'guéris-moi, le Seigneur,', 'guéris-moi, Seigneur,'],
  ['Psaumes', '6', '4', 'et toi, le Seigneur, jusques', 'et toi, Seigneur, jusques'],
  ['Psaumes', '7', '9', 'rends-moi justice, le Seigneur,', 'rends-moi justice, Seigneur,'],
  ['Psaumes', '15', '1', 'Psaume de David. Le Seigneur, qui habitera', 'Psaume de David. Seigneur, qui habitera'],
  ['Psaumes', '17', '1', 'Prière de David. Le Seigneur, entends', 'Prière de David. Seigneur, entends'],
  ['Psaumes', '18', '2', "Je t'aime, le Seigneur, ma force", "Je t'aime, Seigneur, ma force"],
  ['Psaumes', '18', '16', 'à ta menace, le Seigneur,', 'à ta menace, Seigneur,'],
  ['Psaumes', '19', '15', 'devant toi, le Seigneur, mon rocher', 'devant toi, Seigneur, mon rocher'],
  ['Psaumes', '25', '1', 'Vers toi, le Seigneur, j', 'Vers toi, Seigneur, j'],
  ['Psaumes', '26', '1', 'Rends-moi justice, le Seigneur,', 'Rends-moi justice, Seigneur,'],
  ['Psaumes', '26', '6', 'ton autel, le Seigneur,', 'ton autel, Seigneur,'],
  ['Psaumes', '28', '1', "C'est vers toi, le Seigneur, que", "C'est vers toi, Seigneur, que"],
  ['Psaumes', '30', '11', '; Le Seigneur, viens à mon secours', '; Seigneur, viens à mon secours'],
  ['Psaumes', '30', '13', 'Le Seigneur, mon Dieu, à jamais je te', 'Seigneur, mon Dieu, à jamais je te'],
  ['Psaumes', '31', '6', 'tu me délivreras, le Seigneur, Dieu de vérité', 'tu me délivreras, Seigneur, Dieu de vérité'],
  ['Psaumes', '35', '1', 'De David. Le Seigneur, combats', 'De David. Seigneur, combats'],
  ['Psaumes', '36', '7', 'Le Seigneur, tu gardes', 'Seigneur, tu gardes'],
  ['Psaumes', '40', '10', 'mes lèvres, le Seigneur, tu le sais', 'mes lèvres, Seigneur, tu le sais'],
  ['Psaumes', '40', '14', 'Le Seigneur, hâte-toi', 'Seigneur, hâte-toi'],
  ['Psaumes', '54', '8', 'je louerai ton nom, le Seigneur,', 'je louerai ton nom, Seigneur,'],
  ['Psaumes', '58', '7', 'Le Seigneur, arrache', 'Seigneur, arrache'],
  ['Psaumes', '70', '6', 'Le Seigneur, ne tarde pas', 'Seigneur, ne tarde pas'],
  ['Psaumes', '86', '1', "Prête l'oreille, le Seigneur,", "Prête l'oreille, Seigneur,"],
  ['Psaumes', '86', '17', "c'est toi, le Seigneur, qui", "c'est toi, Seigneur, qui"],
  ['Psaumes', '88', '10', 'tout le jour, le Seigneur,', 'tout le jour, Seigneur,'],
  ['Psaumes', '89', '9', 'Tu es puissant, le Seigneur,', 'Tu es puissant, Seigneur,'],
  ['Psaumes', '89', '16', 'de ta face, le Seigneur !', 'de ta face, Seigneur !'],
  ['Psaumes', '93', '5', 'à ta maison, le Seigneur,', 'à ta maison, Seigneur,'],
  ['Psaumes', '94', '18', 'ta bonté, le Seigneur, me soutient', 'ta bonté, Seigneur, me soutient'],
  ['Psaumes', '101', '1', "C'est toi, le Seigneur, que", "C'est toi, Seigneur, que"],
  ['Psaumes', '104', '1', 'Le Seigneur, mon Dieu, tu es', 'Seigneur, mon Dieu, tu es'],
  ['Psaumes', '109', '27', "c'est toi, le Seigneur, qui", "c'est toi, Seigneur, qui"],
  ['Psaumes', '116', '4', '« Le Seigneur, sauve mon âme', '« Seigneur, sauve mon âme'],
  ['Psaumes', '119', '31', 'Le Seigneur, ne permets pas', 'Seigneur, ne permets pas'],
  ['Psaumes', '119', '52', 'des temps passés, le Seigneur,', 'des temps passés, Seigneur,'],
  ['Psaumes', '119', '65', 'ton serviteur, le Seigneur,', 'ton serviteur, Seigneur,'],
  ['Psaumes', '119', '107', 'Le Seigneur, rends-moi la vie', 'Seigneur, rends-moi la vie'],
  ['Psaumes', '119', '149', 'Le Seigneur, rends-moi la vie', 'Seigneur, rends-moi la vie'],
  ['Psaumes', '119', '159', 'Le Seigneur, rends-moi la vie', 'Seigneur, rends-moi la vie'],
  ['Psaumes', '131', '1', 'De David. Le Seigneur, mon cœur', 'De David. Seigneur, mon cœur'],
  ['Psaumes', '132', '1', 'Souviens-toi, le Seigneur,', 'Souviens-toi, Seigneur,'],
  ['Psaumes', '135', '13', '; Le Seigneur, ton souvenir', '; Seigneur, ton souvenir'],
  ['Psaumes', '138', '8', 'Le Seigneur, ta bonté est éternelle', 'Seigneur, ta bonté est éternelle'],
  ['Psaumes', '139', '1', 'Psaume de David. Le Seigneur, tu me sondes', 'Psaume de David. Seigneur, tu me sondes'],
  ['Psaumes', '139', '4', 'que déjà, le Seigneur, tu la', 'que déjà, Seigneur, tu la'],
  ['Psaumes', '140', '7', 'Ecoute, le Seigneur, la voix', 'Ecoute, Seigneur, la voix'],
  ['Psaumes', '141', '1', 'Psaume de David. Le Seigneur, je t', 'Psaume de David. Seigneur, je t'],
  ['Psaumes', '143', '1', 'Psaume de David. Le Seigneur, écoute', 'Psaume de David. Seigneur, écoute'],
  ['Jonas', '2', '7', 'de la fosse, le Seigneur, mon Dieu !', 'de la fosse, Seigneur, mon Dieu !']
];

for (const [nom, ch, v, from, to] of FIXES) {
  const verses = data.find((b) => b.nom === nom)?.chapitres[ch];
  const text = verses?.[v];
  if (text === undefined) throw new Error(`Verset introuvable : ${nom} ${ch}, ${v}`);
  if (!text.includes(from)) throw new Error(`Passage introuvable dans ${nom} ${ch}, ${v} : « ${from} »\n${text}`);
  verses[v] = text.replace(from, to);
}

const output = JSON.stringify(data);
JSON.parse(output);
writeFileSync(SOURCE, output, 'utf8');
console.log(`Vocatifs corrigés dans les lignes rétablies : ${FIXES.length}`);
