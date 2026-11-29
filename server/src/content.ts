import { createHash } from 'node:crypto';

// Fonctions pures du contenu éditorial (voir contentRoutes.ts).

/** Forme enregistrée : JSON indenté, comme dans le dépôt GitHub d'origine. */
export function serializeContent(content: unknown): string {
  return JSON.stringify(content, null, 2) + '\n';
}

/** SHA-1 du texte enregistré : ETag public et garde contre les modifications concurrentes. */
export function contentSha(body: string): string {
  return createHash('sha1').update(body, 'utf8').digest('hex');
}
