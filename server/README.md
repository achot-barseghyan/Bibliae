# API du quiz du jour

Comptes, tirage quotidien, réponses chronométrées et classements, sur PostgreSQL.

## Lancer en local

```bash
cp .env.example .env        # remplir POSTGRES_PASSWORD et JWT_SECRET
docker compose up -d --build
curl http://localhost:3000/health
```

Au démarrage, l'API applique les migrations (`sql/`) et recopie la banque `data/questions.json` dans la table `questions`.

Côté app : `npm run dev` à la racine (API attendue sur `http://localhost:3000`).
Émulateur Android : `VITE_QUIZ_API_URL=http://10.0.2.2:3000`. Appareil USB : `adb reverse tcp:3000 tcp:3000`.

## Déployer sur un VPS

```bash
cp .env.example .env        # POSTGRES_PASSWORD, JWT_SECRET, SMTP_URL, CORS_ORIGINS, PUBLIC_API_URL=https://api.bibliae.app
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
curl https://api.bibliae.app/health
```

`docker-compose.prod.yml` met Caddy devant l'API (HTTPS automatique, domaine dans `Caddyfile`), ferme le port 3000,
active `TRUST_PROXY` et coupe Mailpit. Le DNS doit pointer vers le VPS avant le premier démarrage ; seuls les ports
22, 80 et 443 sont à ouvrir. Mise à jour : `git pull` puis la même commande `up`. Côté app, `npm run build` lit
l'adresse de l'API dans `.env.production` à la racine.

Sauvegarde quotidienne de la base (`crontab -e`) :

```
0 3 * * * cd ~/bibliae/server && docker compose exec -T db pg_dump -U bibliae bibliae | gzip > ~/backups/bibliae-$(date +\%F).sql.gz
```

## Testeurs Android (test fermé Google Play)

Le site bibliae.app inscrit les testeurs dans la table `testers` (`src/testerRoutes.ts`). Les routes publiques exigent
l'en-tête `X-Site-Key` = `SITE_API_KEY` (même valeur que `TESTERS_API_KEY` sur Vercel) ; nombre de places : `TESTER_SEATS`
(20). Chaque nouvelle inscription envoie une alerte par `SMTP_URL` à `TESTER_NOTIFY_EMAIL` (contact@bibliae.app).
Une place est prise par chaque ligne au statut `new` ou `invited` ; `removed` la libère.

| Méthode | Route | |
|---|---|---|
| GET | `/testers/seats` | clé du site → `{ seats, taken }` |
| POST | `/testers` | clé du site, `{ firstName, email, device: 'phone' \| 'tablet' }` → `{ ok, already, seats, taken }`, 409 si complet |
| GET | `/admin/testers` | admin → `{ seats, taken, testers }` |
| PUT | `/admin/testers/:id` | admin, `{ status: 'new' \| 'invited' \| 'removed' }` |

Liste rapide des adresses à coller dans la Play Console :

```
docker compose exec -T db psql -U bibliae bibliae -Atc "SELECT email FROM testers WHERE status <> 'removed' ORDER BY created_at"
```

## E-mails

Les codes de vérification partent par SMTP (`SMTP_URL`, `MAIL_FROM` dans `.env`).
Sans `SMTP_URL`, ils arrivent dans Mailpit : http://localhost:8025.
En production, renseigner le SMTP d'un fournisseur (Brevo, OVH, Scaleway…) avec un domaine
d'envoi configuré (SPF, DKIM), sinon les messages finissent en indésirables.

## Règles

- Adresse e-mail à confirmer (code à 6 chiffres, 15 min, 5 essais) avant de jouer.
- Mot de passe oublié : lien unique par e-mail (`templates/password-reset.html`), valable 1 heure, un envoi par minute
  au plus. La réponse ne dit jamais si un compte existe. Le nouveau mot de passe déconnecte les autres appareils
  (`users.token_version`, portée par le jeton de session), confirme l'adresse e-mail et envoie « Mot de passe modifié »
  (`templates/password-changed.html`). Le lien pointe vers `RESET_LINK?jeton=…` : l'app s'ouvre par lien universel /
  App Link, ou la page du site renvoie vers `bibliae://quiz/reinitialiser?jeton=…`.

- 20 questions par jour (heure de Paris), les mêmes pour tous : tirage déterministe, figé dans `daily_quizzes`.
- Le dimanche, questions ouvertes (`data/open-questions.json`, table `open_questions`) : un mot à taper dans une phrase
  à trou, 30 s par question. Accents, majuscules et ponctuation ne comptent pas ; une faute de frappe est tolérée sur les
  mots de 5 lettres et plus (jamais sur un nombre) ; chaque question liste ses réponses acceptées (« 12 » ou « douze »),
  la première étant celle qu'on affiche. Les mots acceptés ne quittent jamais le serveur avant la réponse. Jours réglables
  dans `OPEN_DAYS` (`src/quiz.ts`) ; un jour déjà tiré reste tel quel.
- Une partie par compte et par jour. Le serveur sert les questions une à une et chronomètre lui-même (20 s, plus 2 s de marge réseau) : les bonnes réponses ne quittent jamais le serveur avant la réponse du joueur.
- Barème : 100 points par bonne réponse, plus jusqu'à 50 de bonus de vitesse, plus 20 à partir de 3 bonnes réponses d'affilée.
- Classements : jour, 7 derniers jours, mois en cours, depuis toujours, sur les parties terminées. À score égal, le plus de bonnes réponses passe devant, puis le temps de réponse total le plus court.
- Progression : chaque quiz du jour terminé rapporte de l'expérience (XP) : 1 XP pour 10 points, 20 pour la partie
  terminée, 5 par jour de série au-delà du premier (10 jours au plus, soit 50), 100 pour un 20 sur 20. Le mode Apprendre
  n'en rapporte pas. L'XP n'est pas stockée : elle se recalcule sur les parties terminées (`src/progress.ts`), donc un
  score corrigé après un signalement la corrige aussi. Le niveau N demande 100 + 20 × (N − 1) XP, jusqu'au niveau 50.
- Médaillon : il dépend du niveau (10 médaillons, des niveaux 1, 5, 10… 40 et 50) et ne se choisit plus.
- Prestige : au niveau 50, le joueur peut repartir au niveau 1 (`users.prestige` + 1, `users.xp_offset` = XP totale du
  moment). Il garde un cadre autour du médaillon (argent, or, vitrail à partir du 3e) et la mention « Jubilé N » au
  classement. Score, série et classements ne changent pas.
- Concours du mois : le 1er du classement du mois gagne le lot configuré pour ce mois (table `contests`). Sans concours actif, l'app garde le classement du mois mais n'affiche aucun lot.
- Gagnant : une tâche (au démarrage, puis toutes les heures) désigne le 1er du mois écoulé à partir du 1er à 1 h (les parties lancées le dernier soir ont le temps de finir), une seule fois par mois (table `contest_winners`, lot recopié). Il reçoit l'e-mail « Tu as gagné » (`templates/winner.html`), puis une relance au bout de 7 jours sans adresse. Un e-mail qui échoue est retenté l'heure suivante.
- Lot : le gagnant donne son adresse dans l'app (date limite affichée : fin du mois suivant), modifiable jusqu'à l'expédition. L'admin enregistre le numéro de suivi, ce qui envoie « Ton lot est en route » (`templates/winner-shipped.html`). Un compte supprimé garde la ligne du gagnant, sans adresse.

## Routes

| Méthode | Route | |
|---|---|---|
| POST | `/auth/signup` | `{ pseudo, email, password }` → `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| POST | `/auth/verify/send` | (re)envoie le code à 6 chiffres (1 par minute) |
| POST | `/auth/verify` | `{ code }` → confirme l'adresse e-mail |
| POST | `/auth/password/forgot` | `{ email }` → `{ sent, retryIn, from }`, même réponse qu'un compte existe ou non |
| POST | `/auth/password/check` | `{ token }` → `{ email }` si le lien est encore valable (sinon 400 `reset_expired`) |
| POST | `/auth/password/reset` | `{ token, password }` → `{ email }` ; le lien ne sert qu'une fois |
| GET | `/me` | compte connecté (avec `email`, `emailVerified`, `progress` : `{ prestige, xp, level, levelXp, levelNeed }`) |
| DELETE | `/me` | suppression du compte et de ses parties |
| GET | `/quiz/today` | état du jour : partie, série, joueurs, temps restant |
| POST | `/quiz/today/next` | sert la question en cours (lance son chrono) |
| POST | `/quiz/today/answer` | `{ index, pick }` (`pick = -1` : temps écoulé) ; question ouverte : `{ index, pick: 0, text }` |
| GET | `/quiz/today/review` | correction, une fois le quiz terminé, avec l'XP gagnée (`xp` : détail, niveau avant et après) |
| POST | `/quiz/report` | `{ day, index, reason, note }` : signale une erreur sur une question déjà répondue (aujourd'hui ou hier), une fois par question |
| POST | `/me/prestige` | au niveau 50 : repart au niveau 1 avec un prestige de plus (sinon 409 `prestige_locked`) |
| GET | `/leaderboard?period=day\|week\|month\|all` | top 30 et position du joueur, avec le niveau et le prestige de chacun |
| GET | `/quiz/contest` | concours du mois en cours (ou `null`) et secondes restantes, prochain concours programmé (`next`, `nextStartsIn`) |
| GET | `/quiz/contest/:mois/image` | photo du lot |
| GET | `/quiz/win` | lot gagné ces 3 derniers mois (ou `null`) : statut, adresse, suivi |
| PUT | `/quiz/win/AAAA-MM/address` | `{ name, line1, line2, zip, city, country, phone, consent }` ; erreur 400 avec `fields` |

## Concours du mois (admin)

Les concours se gèrent dans l'app : page du joueur › « Admin concours », visible seulement pour un compte
administrateur à l'adresse confirmée. Pour définir un compte comme admin :

```bash
docker compose exec db psql -U bibliae -d bibliae \
  -c "UPDATE users SET is_admin = true WHERE lower(email) = lower('moi@exemple.fr')"
```

Le bouton apparaît à la prochaine ouverture du quiz. L'app relit le concours à chaque ouverture :
aucune mise à jour sur les stores n'est nécessaire.

| Méthode | Route | |
|---|---|---|
| GET | `/admin/contests` | calendrier des concours (sans les photos) |
| PUT | `/admin/contests/AAAA-MM` | crée ou modifie le concours d'un mois |
| DELETE | `/admin/contests/AAAA-MM` | supprime le concours d'un mois |
| GET | `/admin/winners` | gagnants de tous les mois, avec e-mail et adresse |
| POST | `/admin/winners/AAAA-MM/ship` | `{ tracking }` : marque le lot expédié et envoie l'e-mail de suivi (`mailSent`) |

Corps du `PUT` : `{ enabled, title, short, desc, alt, value, rules, image }`. `rules` : une règle par ligne.
`image` : data URL JPEG/PNG/WebP (2 Mo max) pour une nouvelle photo, `null` pour la retirer, absente pour garder l'actuelle.
Un concours activé doit avoir un nom, un nom court, un règlement et une photo.

Variables du gagnant (`.env`) : `PUBLIC_API_URL` (adresse https publique de l'API, pour la photo du lot
dans les e-mails), `WINNER_LINK` (bouton de l'e-mail), `TRACKING_URL` (suivi du transporteur, numéro ajouté à la fin).

## Signalements d'erreur (admin)

Après sa réponse, un joueur peut signaler une question (`reason` : `wrong_answer`, `badly_worded`,
`should_accept` pour une question ouverte, `two_answers` pour une question à choix, `typo`, `bad_ref`, `other` ;
`note` : 300 caractères au plus). L'onglet « Signalements » de la page Admin les regroupe par question.

| Méthode | Route | |
|---|---|---|
| GET | `/admin/reports?status=open\|closed` | signalements groupés par question, avec les réponses des joueurs ce jour-là |
| POST | `/admin/reports/resolve` | `{ day, index, decision: 'confirm'\|'reject', fix, comment }` |

`fix` corrige le tirage figé du jour (`daily_quizzes`), pas la banque :
- texte, sans effet sur les points : `q`, `ref`, `answer` ;
- notation : `good`, `alsoGood` (autres propositions acceptées), `accepted` (mots acceptés d'une question ouverte),
  `cancelled` (question annulée : 0 point pour tous, la série n'est pas cassée). Toutes les parties du jour sont
  alors recalculées avec le barème du jeu, donc les classements du jour, de la semaine et du mois aussi.

La réponse donne le nombre de parties recalculées et de scores changés. Si le gagnant du mois est déjà désigné
(`winnerDesignated`), il ne change pas tout seul. Pour les tirages suivants, reporter la correction dans
`data/questions.json` ou `data/open-questions.json` (rang `bankId`, à partir de 0) : le fichier est recopié
dans la base à chaque démarrage.

## Contenu de l'app (back-office)

Les textes éditoriaux de l'app (accueil, figures, fiches détaillées, prières, saints, chapelet, conciles,
Catéchisme, `app-version.json`) sont stockés dans la table `content_files`, un fichier JSON par ligne.
L'app les lit sur `GET /content/:nom.json` ; la rubrique « Contenus » du back-office les modifie avec un
compte admin du quiz. Chaque enregistrement ajoute une ligne à `content_revisions` (contenu complet, message,
pseudo de l'admin) : c'est l'historique affiché par le back-office, et de quoi revenir en arrière à la main.

**Import initial.** Au démarrage, chaque fichier attendu par l'app et absent de la base est importé depuis
`CONTENT_SEED_URL` (par défaut le dépôt GitHub `bibliae-content`). Un fichier déjà en base n'est jamais
réécrit : une fois importé, c'est la base qui fait foi. Vide = pas d'import.

**Anciennes versions de l'app.** Les versions publiées avant le passage en base lisent encore le dépôt GitHub.
Tant qu'elles sont en circulation, définir `GITHUB_TOKEN` (token fine-grained limité à `bibliae-content`,
Contents → Read and write) : chaque enregistrement y est alors recopié, sans bloquer l'enregistrement si
GitHub échoue (avertissement dans les journaux). `CONTENT_REPO`, `CONTENT_BRANCH` et `CONTENT_COMMIT_EMAIL`
règlent cette recopie.

| Méthode | Route | |
|---|---|---|
| GET | `/content/:nom.json` | public ; ETag = sha, `If-None-Match` → 304 ; gzip si accepté |
| GET | `/admin/content/files` | `{ repo, branch, files: [{ name, path }] }` |
| GET | `/admin/content/files/:nom.json` | `{ sha, content }` |
| PUT | `/admin/content/files/:nom.json` | `{ content, sha, message }` → `{ sha }` ; 409 si le fichier a changé entre-temps |
| GET | `/admin/content/commits?path=&perPage=` | derniers enregistrements, tous fichiers ou d'un fichier |

## Tests

```bash
npm install && npm test && npm run typecheck
```
