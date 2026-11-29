/** Jeton du lien « mot de passe oublié » (32 octets en base64url). */
const RESET_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

/**
 * Lien entrant → page de l'app, ou null s'il n'est pas reconnu.
 * bibliae://quiz/gagnant (bouton de la page bibliae.app/concours/gagnant) et, pour de futurs
 * liens universels, https://bibliae.app/concours/gagnant : écran « Tu as gagné » du quiz.
 * https://bibliae.app/reinitialiser?jeton=… (e-mail « mot de passe oublié ») et
 * bibliae://quiz/reinitialiser?jeton=… : écran « Nouveau mot de passe ».
 */
export function routeForUrl(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  // bibliae://quiz/gagnant : « quiz » est l'hôte, « /gagnant » le chemin.
  const path =
    u.protocol === 'bibliae:'
      ? `/${u.host}${u.pathname}`.replace(/\/+$/, '')
      : u.protocol === 'https:' && /^(www\.)?bibliae\.app$/.test(u.hostname)
        ? u.pathname.replace(/\/+$/, '')
        : null;
  if (path == null) return null;
  if (path === '/quiz/gagnant' || path === '/concours/gagnant') return '/quiz?ecran=gagnant';
  if (path === '/reinitialiser' || path === '/quiz/reinitialiser') {
    const jeton = u.searchParams.get('jeton') ?? '';
    return RESET_TOKEN_RE.test(jeton) ? `/quiz?ecran=reinitialiser&jeton=${jeton}` : '/quiz?ecran=mdp-oublie';
  }
  if (path === '/quiz') return '/quiz';
  return null;
}
