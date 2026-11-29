import { describe, expect, it } from 'vitest';
import { routeForUrl } from './deepLinks';

describe('routeForUrl', () => {
  it("ouvre l'écran du gagnant depuis le schéma de l'app et le site", () => {
    expect(routeForUrl('bibliae://quiz/gagnant')).toBe('/quiz?ecran=gagnant');
    expect(routeForUrl('bibliae://quiz/gagnant/')).toBe('/quiz?ecran=gagnant');
    expect(routeForUrl('https://bibliae.app/concours/gagnant')).toBe('/quiz?ecran=gagnant');
    expect(routeForUrl('https://www.bibliae.app/concours/gagnant?utm=mail')).toBe('/quiz?ecran=gagnant');
    expect(routeForUrl('bibliae://quiz')).toBe('/quiz');
  });

  it("ouvre l'écran « Nouveau mot de passe » depuis le lien de l'e-mail", () => {
    const jeton = 'Ab-_' + 'x'.repeat(39);
    expect(routeForUrl(`https://bibliae.app/reinitialiser?jeton=${jeton}`)).toBe(`/quiz?ecran=reinitialiser&jeton=${jeton}`);
    expect(routeForUrl(`bibliae://quiz/reinitialiser?jeton=${jeton}`)).toBe(`/quiz?ecran=reinitialiser&jeton=${jeton}`);
    // Jeton tronqué ou trafiqué : écran « Mot de passe oublié » pour redemander un lien.
    expect(routeForUrl('https://bibliae.app/reinitialiser?jeton=XXXX')).toBe('/quiz?ecran=mdp-oublie');
    expect(routeForUrl(`https://bibliae.app/reinitialiser?jeton=${jeton}%26ecran%3Dgagnant`)).toBe('/quiz?ecran=mdp-oublie');
  });

  it('ignore les liens inconnus ou étrangers', () => {
    expect(routeForUrl('bibliae://reglages')).toBeNull();
    expect(routeForUrl('https://exemple.fr/concours/gagnant')).toBeNull();
    expect(routeForUrl('http://bibliae.app/concours/gagnant')).toBeNull();
    expect(routeForUrl('pas une url')).toBeNull();
  });
});
