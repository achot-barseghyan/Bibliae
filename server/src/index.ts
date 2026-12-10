import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { authRoutes, readUser } from './auth.ts';
import { contentRoutes, seedContent } from './contentRoutes.ts';
import { contestRoutes } from './contestRoutes.ts';
import { db, migrate, syncOpenQuestions, syncQuestions } from './db.ts';
import { quizRoutes } from './quizRoutes.ts';
import { reportRoutes } from './reportRoutes.ts';
import { startWinnerJob, winnerRoutes } from './winnerRoutes.ts';
import { testerRoutes } from './testerRoutes.ts';

// Origines de l'app : Capacitor Android (https://localhost), iOS
// (capacitor://localhost), le serveur Vite en développement, et le back-office
// web en développement (port 5174). En production, CORS_ORIGINS doit lister
// ces origines plus l'adresse du back-office déployé.
const DEFAULT_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost', 'http://localhost:5173', 'http://localhost:5174'];
const origins: (string | RegExp)[] = (process.env.CORS_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
if (!origins.length) origins.push(...DEFAULT_ORIGINS);
// Développement : autorise aussi la page Vite ouverte depuis un téléphone du réseau
// local (http://192.168.x.x:5173, 10.x, 172.16–31.x). Jamais en production.
if (process.env.CORS_ALLOW_LAN === 'true') {
  origins.push(/^http:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?$/);
}

const app = Fastify({
  logger: { level: process.env.LOG_LEVEL ?? 'info' },
  trustProxy: process.env.TRUST_PROXY === 'true',
  bodyLimit: 16 * 1024
});

await app.register(cors, {
  origin: origins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  // L'app relit l'ETag du contenu pour le renvoyer en If-None-Match (réponse 304).
  exposedHeaders: ['ETag'],
  maxAge: 7200
});
await app.register(rateLimit, { global: false });
app.decorateRequest('userId', null);
app.addHook('onRequest', readUser);

app.get('/health', async () => {
  await db.query('SELECT 1');
  return { ok: true };
});
await app.register(authRoutes);
await app.register(quizRoutes);
await app.register(reportRoutes);
await app.register(contestRoutes);
await app.register(contentRoutes);
await app.register(winnerRoutes);
await app.register(testerRoutes);

await migrate();
const count = await syncQuestions();
const openCount = await syncOpenQuestions();
app.log.info(`${count} questions dans la banque, ${openCount} questions ouvertes`);

const port = Number(process.env.PORT ?? 3000);
await app.listen({ port, host: '0.0.0.0' });
// Fichiers de contenu absents de la base : importés depuis GitHub, sans retarder le démarrage.
void seedContent(app.log).catch((err) => app.log.warn({ err }, 'import du contenu interrompu'));
// Gagnant du concours du mois écoulé et ses e-mails : au démarrage, puis toutes les heures.
const stopWinnerJob = startWinnerJob(app.log);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    stopWinnerJob();
    await app.close();
    await db.end();
    process.exit(0);
  });
}
