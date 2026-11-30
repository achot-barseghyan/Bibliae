import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PRACTICE_LEVELS,
  PRACTICE_THEMES,
  drawDailyQuiz,
  drawPractice,
  gainFor,
  judgeAnswer,
  monthOf,
  monthStart,
  quizDay,
  secondsUntilMonth,
  secondsUntilMonthEnd,
  secondsUntilNextQuiz,
  rescoreAnswers,
  shiftDay,
  type DrawnQuestion,
  type PoolQuestion
} from '../src/quiz.ts';

const pool = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8')) as PoolQuestion[];

test('le tirage du jour est déterministe et différent le lendemain', () => {
  const a = drawDailyQuiz(pool, '2026-11-25');
  const b = drawDailyQuiz(pool, '2026-11-25');
  const c = drawDailyQuiz(pool, '2026-11-26');
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.map((q) => q.id), c.map((q) => q.id));
  assert.equal(a.length, 20);
  assert.equal(new Set(a.map((q) => q.id)).size, 20);
});

test('chaque question a sa bonne réponse parmi des propositions distinctes', () => {
  for (const day of ['2026-01-01', '2026-06-15', '2026-11-25', '2027-02-28']) {
    for (const q of drawDailyQuiz(pool, day)) {
      assert.ok(q.good >= 0 && q.good < q.choices.length, q.q);
      assert.equal(new Set(q.choices.map((c) => c.toLowerCase())).size, q.choices.length, q.q);
      assert.ok(q.choices.length === 2 || q.choices.length === 4, q.q);
    }
  }
});

test('barème : 100 + vitesse (≤ 50) + 20 dès 3 bonnes réponses d’affilée', () => {
  assert.equal(gainFor(0, 1), 150);
  assert.equal(gainFor(20, 1), 100);
  assert.equal(gainFor(10, 2), 125);
  assert.equal(gainFor(10, 3), 145);
  assert.equal(gainFor(99, 1), 100);
});

test('jour de Paris et décalage de date', () => {
  assert.equal(quizDay(new Date('2026-11-25T23:30:00Z')), '2026-11-26');
  assert.equal(quizDay(new Date('2026-07-01T21:59:00Z')), '2026-07-01');
  assert.equal(shiftDay('2026-03-01', -1), '2026-02-28');
  assert.equal(secondsUntilNextQuiz(new Date('2026-11-25T22:59:00Z')), 60);
});

test('e-mail de code : chiffres placés, pseudo échappé, aucune variable restante', async () => {
  const { verificationEmail } = await import('../src/mailer.ts');
  const mail = verificationEmail('<Théo & co>', '070412');
  assert.equal(mail.subject, '070 412 — ton code Bibliae');
  assert.ok(mail.html.includes('&lt;Théo &amp; co&gt;'));
  assert.ok(!mail.html.includes('<Théo'));
  assert.ok(mail.html.includes('>070412</span>'));
  assert.ok(!/\{\{\w+\}\}/.test(mail.html));
  assert.equal([...mail.html.matchAll(/class="tile d\d"[^>]*>(\d)<\/td>/g)].map((m) => m[1]).join(''), '070412');
});

test('e-mails du mot de passe : lien dans le bouton et en clair, pseudo échappé, aucune variable restante', async () => {
  const { passwordResetEmail, passwordChangedEmail } = await import('../src/mailer.ts');
  const link = 'https://bibliae.app/reinitialiser?jeton=Ab-_9xYz&x=1';
  const mail = passwordResetEmail('<Théo & co>', link);
  assert.equal(mail.subject, 'Réinitialise ton mot de passe Bibliae');
  assert.ok(mail.html.includes('&lt;Théo &amp; co&gt;'));
  assert.ok(!mail.html.includes('<Théo'));
  assert.equal(mail.html.split('href="https://bibliae.app/reinitialiser?jeton=Ab-_9xYz&amp;x=1"').length - 1, 2);
  assert.ok(mail.html.includes('>https://bibliae.app/reinitialiser?jeton=Ab-_9xYz&amp;x=1</a>'));
  assert.ok(mail.text.includes(link));
  assert.ok(!/\{\{\w+\}\}/.test(mail.html));

  const done = passwordChangedEmail('Théo');
  assert.equal(done.subject, 'Ton mot de passe Bibliae a été modifié');
  assert.ok(done.html.includes('>Théo</b>'));
  assert.ok(!done.html.includes('jeton='));
  assert.ok(!/\{\{\w+\}\}/.test(done.html));
});

test('questions ouvertes : accents, majuscules, faute de frappe, nombres en chiffres ou en lettres', async () => {
  const { matchOpenAnswer } = await import('../src/quiz.ts');
  assert.equal(matchOpenAnswer('josue', ['Josué']), 2);
  assert.equal(matchOpenAnswer('  JOSUÉ ', ['Josué']), 2);
  assert.equal(matchOpenAnswer('Arimatie', ['Arimathie']), 1); // une lettre oubliée
  assert.equal(matchOpenAnswer('Arimahtie', ['Arimathie']), 0); // deux erreurs
  assert.equal(matchOpenAnswer('Jaen', ['Jean']), 0); // pas de faute tolérée sous 5 lettres
  assert.equal(matchOpenAnswer('13', ['12', 'douze']), 0); // jamais sur un nombre
  assert.equal(matchOpenAnswer('douze', ['12', 'douze']), 2);
  assert.equal(matchOpenAnswer('cent-vingt', ['120', 'cent vingt']), 2);
  assert.equal(matchOpenAnswer('criquets', ['sauterelles', 'criquets']), 2);
  assert.equal(matchOpenAnswer('', ['Jean']), 0);
});

test('questions ouvertes : le dimanche, tirage stable, phrase complète', async () => {
  const { drawDailyOpen, isOpenDay, openPhrase } = await import('../src/quiz.ts');
  assert.equal(isOpenDay('2026-11-29'), true); // dimanche
  assert.equal(isOpenDay('2026-11-30'), false);
  assert.equal(openPhrase("Joseph d'", 'Arimathie', ''), "Joseph d'Arimathie");
  assert.equal(openPhrase('', '12', 'corbeilles'), '12 corbeilles');
  assert.equal(openPhrase('Jésus', 'pleura', '.'), 'Jésus pleura.');
  assert.equal(openPhrase('Joseph', 'Barsabas', ', surnommé le juste'), 'Joseph Barsabas, surnommé le juste');

  const bank = JSON.parse(readFileSync(new URL('../data/open-questions.json', import.meta.url), 'utf8'));
  const a = drawDailyOpen(bank, '2026-12-06');
  assert.equal(a.length, 20);
  assert.deepEqual(a, drawDailyOpen(bank, '2026-12-06'));
  assert.equal(new Set(a.map((q) => q.id)).size, 20);
  for (const q of a) {
    assert.equal(q.open, true);
    assert.deepEqual(q.choices, []);
    assert.ok(q.answer.includes(q.accepted![0]));
  }
});

test('banque de questions ouvertes : chaque réponse se tape en un mot et se reconnaît', async () => {
  const { matchOpenAnswer, normalizeAnswer } = await import('../src/quiz.ts');
  const bank = JSON.parse(readFileSync(new URL('../data/open-questions.json', import.meta.url), 'utf8')) as {
    q: string; pre: string; post: string; answers: string[]; ref: string;
  }[];
  assert.ok(bank.length >= 100);
  for (const b of bank) {
    assert.ok(b.q.trim() && b.answers.length, b.q);
    // La réponse affichée est un seul mot (le champ refuse les espaces).
    assert.ok(!/\s/.test(b.answers[0]), `réponse affichée en plusieurs mots : ${b.q}`);
    for (const ans of b.answers) {
      assert.ok(normalizeAnswer(ans), `réponse vide : ${b.q}`);
      assert.equal(matchOpenAnswer(ans.replace(/\s+/g, ''), b.answers), 2, `${ans} non reconnu : ${b.q}`);
    }
  }
});

test('les mauvaises réponses rédigées passent avant le tirage au hasard', () => {
  const mini: PoolQuestion[] = Array.from({ length: 30 }, (_, i) => ({
    q: `Question ${i}`, a: `Réponse ${i}`, ref: '', t: 's', wrong: [`Piège ${i}a`, `Piège ${i}b`, `Piège ${i}c`]
  }));
  for (const q of drawDailyQuiz(mini, '2026-11-25')) {
    const i = q.q.split(' ')[1];
    assert.deepEqual([...q.choices].sort(), [`Piège ${i}a`, `Piège ${i}b`, `Piège ${i}c`, `Réponse ${i}`].sort());
    assert.equal(q.choices[q.good], `Réponse ${i}`);
  }
});

test('mois du concours : début du mois et temps restant jusqu’au 1er suivant', () => {
  assert.equal(monthOf('2026-11-28'), '2026-11');
  assert.equal(monthStart('2026-11-28'), '2026-11-01');
  // 28 novembre 2026, 12:00 à Paris (11:00 UTC) : 12 h + 2 jours pleins avant le 1er décembre.
  assert.equal(secondsUntilMonthEnd(new Date('2026-11-28T11:00:00Z')), 12 * 3600 + 2 * 86400);
  // Dernier jour du mois : il ne reste que la journée en cours.
  const lastDay = new Date('2027-02-28T22:00:00Z'); // 23:00 à Paris
  assert.equal(secondsUntilMonthEnd(lastDay), secondsUntilNextQuiz(lastDay));
});

test('concours programmé : temps avant le 1er du mois visé', () => {
  const now = new Date('2026-11-28T11:00:00Z'); // 12:00 à Paris
  assert.equal(secondsUntilMonth('2026-12', now), secondsUntilMonthEnd(now));
  assert.equal(secondsUntilMonth('2027-01', now), secondsUntilMonthEnd(now) + 31 * 86400);
  assert.equal(secondsUntilMonth('2026-11', now), 0);
});

const mcq = (good: number, extra: Partial<DrawnQuestion> = {}): DrawnQuestion => ({
  id: 0,
  q: 'Question',
  choices: ['A', 'B', 'C', 'D'],
  good,
  answer: 'A',
  ref: '',
  ...extra
});

test('signalement confirmé : une deuxième bonne réponse est acceptée, une question annulée ne compte pas', () => {
  assert.equal(judgeAnswer(mcq(0), 1), 0);
  assert.equal(judgeAnswer(mcq(0, { alsoGood: [1] }), 1), 2);
  assert.equal(judgeAnswer(mcq(0, { cancelled: true }), 0), 0);
  assert.equal(judgeAnswer(mcq(0, { alsoGood: [1] }), -1), 0);
  const open: DrawnQuestion = { ...mcq(-1), open: true, choices: [], accepted: ['Arimathie'] };
  assert.equal(judgeAnswer(open, 0, 'arimathie'), 2);
  assert.equal(judgeAnswer(open, 0, 'Ramathaïm'), 0);
  assert.equal(judgeAnswer({ ...open, accepted: ['Arimathie', 'Ramathaïm'] }, 0, 'ramathaim'), 2);
});

test('recalcul d’une partie : mêmes points qu’en jeu, série comprise', () => {
  const quiz = [mcq(0), mcq(0), mcq(0), mcq(0)];
  const answers = [0, 0, 1, 0].map((pick) => ({ pick, elapsed: 5, gain: 0 }));
  const before = rescoreAnswers(quiz, answers);
  assert.equal(before.correct, 3);
  assert.equal(before.score, 3 * gainFor(5, 1));
  assert.equal(before.combo, 1);

  // La 3e question avait deux bonnes réponses : 4 justes d'affilée, bonus de série dès la 3e.
  quiz[2] = mcq(0, { alsoGood: [1] });
  const after = rescoreAnswers(quiz, answers);
  assert.equal(after.correct, 4);
  assert.equal(after.combo, 4);
  assert.equal(after.score, 2 * gainFor(5, 1) + 2 * gainFor(5, 3));
  assert.deepEqual(after.answers.map((a) => a.gain), [138, 138, 158, 158]);

  // Annulée : rien pour elle, et la série passe par-dessus.
  quiz[2] = mcq(0, { cancelled: true });
  const cancelled = rescoreAnswers(quiz, answers);
  assert.equal(cancelled.correct, 3);
  assert.equal(cancelled.combo, 3);
  assert.deepEqual(cancelled.answers.map((a) => a.gain), [138, 138, 0, 158]);
});

test('chaque thème d’entraînement a de quoi remplir une séance à chaque niveau', () => {
  for (const theme of PRACTICE_THEMES) {
    for (const level of Object.keys(PRACTICE_LEVELS) as (keyof typeof PRACTICE_LEVELS)[]) {
      const items = drawPractice(pool, theme, level, 42);
      assert.equal(items.length, 10, `${theme}/${level}`);
      assert.equal(new Set(items.map((q) => q.id)).size, 10, `${theme}/${level}`);
      for (const q of items) {
        assert.equal(pool[q.id].theme, theme, q.q);
        assert.ok(q.good >= 0 && q.good < q.choices.length, q.q);
        assert.equal(new Set(q.choices.map((c) => c.toLowerCase())).size, q.choices.length, q.q);
        const n = PRACTICE_LEVELS[level].choices;
        assert.ok(q.choices.length === 2 || q.choices.length === n, `${q.q} : ${q.choices.length} propositions`);
      }
    }
  }
});

test('le niveau oriente la difficulté des questions tirées', () => {
  const avg = (level: keyof typeof PRACTICE_LEVELS) => {
    let sum = 0;
    let n = 0;
    for (let seed = 0; seed < 30; seed++) {
      for (const q of drawPractice(pool, 'gen', level, seed)) {
        sum += pool[q.id].level ?? 2;
        n++;
      }
    }
    return sum / n;
  };
  assert.ok(avg('debutant') < avg('fidele'));
  assert.ok(avg('fidele') < avg('erudit'));
  // Débutant : jamais de question difficile tant qu'il y a assez de faciles et moyennes.
  for (const q of drawPractice(pool, 'gen', 'debutant', 7)) assert.notEqual(pool[q.id].level, 3, q.q);
});

test('deux séances du même thème ne servent pas les mêmes questions', () => {
  const a = drawPractice(pool, 'apo', 'fidele', 1).map((q) => q.id);
  const b = drawPractice(pool, 'apo', 'fidele', 2).map((q) => q.id);
  assert.notDeepEqual(a, b);
});
