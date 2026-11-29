// Contenu éditorial distant : textes stockés dans la base du serveur (dossier
// server/, table content_files) et modifiés depuis le back-office, sans passer
// par une mise à jour d'app. Voir src/services/remoteContent.ts pour le
// mécanisme de récupération/cache.
//
// Avant la version qui a introduit ce fichier sous cette forme, l'app lisait le
// dépôt GitHub public bibliae-content : le serveur continue d'y recopier chaque
// enregistrement (GITHUB_TOKEN) tant que ces anciennes versions sont en circulation.

import { QUIZ_API_URL } from './quizApi';

export const REMOTE_CONTENT_BASE_URL = `${QUIZ_API_URL}/content`;

export const REMOTE_CONTENT_PATHS = {
  accueil: 'accueil.json',
  figures: 'figures.json',
  figureDetails: 'figure-details.json',
  prayers: 'prayers.json',
  saints: 'saints.json',
  rosary: 'rosary.json',
  councils: 'councils.json',
  catechisme: 'catechisme.json',
  appVersion: 'app-version.json'
} as const;
