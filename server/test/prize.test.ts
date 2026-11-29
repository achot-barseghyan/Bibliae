import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shippedEmail, winnerEmail } from '../src/mailer.ts';
import { addressDeadline, addressLines, checkAddress, monthLastDay, shiftMonth } from '../src/prize.ts';

const ADDRESS = {
  name: 'Marie Dupont',
  line1: '12 rue de la Paix',
  line2: '',
  zip: '75002',
  city: 'Paris',
  country: 'France',
  phone: '',
  consent: true
};

test('mois voisins, dernier jour et date limite de l’adresse', () => {
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(monthLastDay('2028-02'), '2028-02-29');
  assert.equal(monthLastDay('2026-11'), '2026-11-30');
  // Concours d'octobre : adresse avant la fin novembre.
  assert.equal(addressDeadline('2026-10'), '2026-11-30');
  assert.equal(addressDeadline('2026-12'), '2027-01-31');
});

test('adresse : champs obligatoires, code postal français, consentement', () => {
  const ok = checkAddress(ADDRESS);
  assert.ok(ok.ok);
  if (ok.ok) assert.deepEqual(addressLines(ok.address), ['Marie Dupont', '12 rue de la Paix', '75002 Paris', 'France']);

  const missing = checkAddress({ ...ADDRESS, line1: '  ', city: '' });
  assert.ok(!missing.ok && missing.fields.includes('line1') && missing.fields.includes('city'));

  const zip = checkAddress({ ...ADDRESS, zip: '7500' });
  assert.ok(!zip.ok && zip.fields[0] === 'zip');
  // Hors de France, le code postal est libre.
  assert.ok(checkAddress({ ...ADDRESS, country: 'Belgique', zip: '1000' }).ok);

  assert.ok(!checkAddress({ ...ADDRESS, consent: false }).ok);
  assert.ok(!checkAddress({ ...ADDRESS, phone: 'appelle-moi' }).ok);
  assert.ok(!checkAddress(null).ok);
});

test('adresse : espaces resserrés et longueurs bornées', () => {
  const r = checkAddress({ ...ADDRESS, name: '  Marie    Dupont ', city: 'x'.repeat(500) });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.address.name, 'Marie Dupont');
    assert.equal(r.address.city.length, 80);
  }
});

const INFO = {
  pseudo: 'Jean <b>',
  monthOf: 'd’octobre',
  prizeTitle: 'Statue du Sacré-Cœur de Jésus',
  prizeDesc: 'Imprimée en 3D et peinte à la main',
  prizeAlt: 'Statue du Sacré-Cœur',
  prizeImg: 'https://api.exemple.fr/quiz/contest/2026-10/image?v=1'
};

test('e-mails du gagnant : gabarits complets et valeurs échappées', () => {
  const won = winnerEmail({ ...INFO, score: '48 304', players: '4 668', played: '29', deadline: '30 novembre', ctaUrl: 'https://bibliae.app/concours/gagnant' });
  assert.match(won.subject, /gagné le concours d’octobre/);
  assert.match(won.html, /CONCOURS D’OCTOBRE/);
  assert.match(won.html, /Jean &lt;b&gt;/);
  assert.match(won.html, /avant le 30 novembre/);
  assert.doesNotMatch(won.html, /\{\{/);

  const again = winnerEmail({ ...INFO, score: '1', players: '1', played: '1', deadline: '30 novembre', ctaUrl: 'x' }, true);
  assert.match(again.subject, /^Rappel/);

  const shipped = shippedEmail({ ...INFO, tracking: '6A20481937265', trackingUrl: 'https://suivi/6A20481937265', address: 'Marie Dupont\n75002 Paris' });
  assert.match(shipped.html, /6A20481937265/);
  assert.match(shipped.html, /Marie Dupont<br>75002 Paris/);
  assert.doesNotMatch(shipped.html, /\{\{/);
});
