import { readFileSync } from 'node:fs';
import nodemailer from 'nodemailer';

// Envoi des e-mails par SMTP (n'importe quel fournisseur : Brevo, OVH, Gmail…).
// En développement, docker compose fournit Mailpit : http://localhost:8025.
const SMTP_URL = process.env.SMTP_URL ?? '';
const MAIL_FROM = process.env.MAIL_FROM ?? 'Bibliae <no-reply@bibliae.app>';

const transport = SMTP_URL ? nodemailer.createTransport(SMTP_URL) : null;

export const mailConfigured = transport != null;

/** Gabarit du design « Code de confirmation » (templates/), variables {{nom}}. */
const VERIFY_TEMPLATE = readFileSync(new URL('../templates/verify-code.html', import.meta.url), 'utf8');
/** Gabarits du design « Gagnant concours » : victoire (et relance), puis colis expédié. */
const WINNER_TEMPLATE = readFileSync(new URL('../templates/winner.html', import.meta.url), 'utf8');
const SHIPPED_TEMPLATE = readFileSync(new URL('../templates/winner-shipped.html', import.meta.url), 'utf8');
/** Gabarit du design « Réinitialisation mot de passe », et sa confirmation une fois le mot de passe changé. */
const RESET_TEMPLATE = readFileSync(new URL('../templates/password-reset.html', import.meta.url), 'utf8');
const CHANGED_TEMPLATE = readFileSync(new URL('../templates/password-changed.html', import.meta.url), 'utf8');

/** Adresse d'expédition seule (« no-reply@bibliae.app »), affichée dans l'app pour reconnaître nos e-mails. */
export const mailFromAddress = (MAIL_FROM.match(/<([^>]+)>/)?.[1] ?? MAIL_FROM).trim();

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Remplit un gabarit ; toutes les valeurs sont échappées, les retours à la ligne deviennent des <br>. */
export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    if (!(key in vars)) throw new Error(`Variable de gabarit manquante : ${key}`);
    return escapeHtml(vars[key]).replace(/\n/g, '<br>');
  });
}

export function verificationEmail(pseudo: string, code: string): { subject: string; html: string; text: string } {
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  const digits = Object.fromEntries([...code].map((d, i) => [`d${i + 1}`, d]));
  return {
    subject: `${spaced} — ton code Bibliae`,
    html: fillTemplate(VERIFY_TEMPLATE, { pseudo, code, codeSpaced: spaced, ...digits }),
    text:
      `Bonjour ${pseudo},\n\n` +
      `Voici ton code pour entrer dans Bibliae : ${spaced}\n` +
      `Il est valable 15 minutes.\n\n` +
      `« Voici que je me tiens à la porte, et je frappe. » (Apocalypse 3, 20)\n\n` +
      `Tu n'as pas créé de compte Bibliae ? Ignore ce message, rien ne sera fait sans ce code. ` +
      `Ne le transmets à personne : l'équipe Bibliae ne te le demandera jamais.\n\n` +
      `Paix et joie,\nL'équipe Bibliae\ncontact@bibliae.app\n`
  };
}

/** E-mail contenant le code de vérification de l'adresse. */
export async function sendVerificationCode(to: string, pseudo: string, code: string): Promise<void> {
  if (!transport) throw new Error('SMTP_URL manquant : impossible d’envoyer des e-mails.');
  await transport.sendMail({ from: MAIL_FROM, to, ...verificationEmail(pseudo, code) });
}

/** « Nouveau mot de passe » : lien unique vers l'écran de réinitialisation de l'app. */
export function passwordResetEmail(pseudo: string, link: string): Mail {
  return {
    subject: 'Réinitialise ton mot de passe Bibliae',
    html: fillTemplate(RESET_TEMPLATE, { pseudo, link }),
    text:
      `Bonjour ${pseudo},\n\n` +
      `Tu as demandé à changer le mot de passe de ton compte Bibliae.\n` +
      `Choisis un nouveau mot de passe en ouvrant ce lien (valable 1 heure, une seule fois) :\n${link}\n\n` +
      `« Frappez, on vous ouvrira. » (Matthieu 7, 7)\n\n` +
      `Tu n'as rien demandé ? Ignore ce message : ton mot de passe actuel reste valable. ` +
      `Ne transfère jamais ce lien, l'équipe Bibliae ne te le demandera pas.\n\n` +
      SIGNATURE
  };
}

/** Confirmation envoyée une fois le nouveau mot de passe enregistré. */
export function passwordChangedEmail(pseudo: string): Mail {
  return {
    subject: 'Ton mot de passe Bibliae a été modifié',
    html: fillTemplate(CHANGED_TEMPLATE, { pseudo }),
    text:
      `Bonjour ${pseudo},\n\n` +
      `Le mot de passe de ton compte Bibliae vient d'être changé. Tu peux te connecter avec le nouveau ; ` +
      `tes autres appareils ont été déconnectés.\n\n` +
      `« La paix soit avec vous. » (Jean 20, 19)\n\n` +
      `Ce n'était pas toi ? Choisis tout de suite un nouveau mot de passe depuis « Mot de passe oublié ? » ` +
      `dans l'app, puis écris-nous à contact@bibliae.app.\n\n` +
      SIGNATURE
  };
}

/** Ce que les e-mails du gagnant disent du concours et du lot. */
export interface WinnerMailInfo {
  pseudo: string;
  /** « d’octobre », « de novembre » */
  monthOf: string;
  prizeTitle: string;
  prizeDesc: string;
  prizeAlt: string;
  /** URL absolue de la photo du lot. */
  prizeImg: string;
}

export interface Mail {
  subject: string;
  html: string;
  text: string;
}

const SIGNATURE = `Paix et joie,
L'équipe Bibliae
contact@bibliae.app
`;

/** « Tu as gagné » : envoyé après la fin du mois, puis en relance (`reminder`) sans adresse au bout de 7 jours. */
export function winnerEmail(
  info: WinnerMailInfo & { score: string; players: string; played: string; deadline: string; ctaUrl: string },
  reminder = false
): Mail {
  const subject = reminder
    ? `Rappel : ton lot du concours ${info.monthOf} t'attend`
    : `Tu as gagné le concours ${info.monthOf} !`;
  const preheader = reminder
    ? `Nous n'avons pas encore ton adresse. Indique-la dans l'app avant le ${info.deadline}.`
    : `Tu termines 1er du classement ${info.monthOf}. Ton lot t'attend : indique ton adresse dans l'app.`;
  return {
    subject,
    html: fillTemplate(WINNER_TEMPLATE, {
      ...info,
      subject,
      preheader,
      monthOfUpper: info.monthOf.toUpperCase(),
      intro: reminder ? 'Bonjour ' : 'Bravo ',
      introEnd: reminder
        ? "Ton lot t'attend toujours : il nous manque seulement ton adresse."
        : 'Le lot du mois est pour toi.'
    }),
    text:
      `${reminder ? 'Bonjour' : 'Bravo'} ${info.pseudo} !

` +
      `Tu termines 1er du classement ${info.monthOf} avec ${info.score} points (${info.played} quiz joués, ${info.players} joueurs).
` +
      `Ton lot : ${info.prizeTitle}${info.prizeDesc ? ` (${info.prizeDesc})` : ''}.

` +
      `Ouvre le quiz dans l'app Bibliae et indique ton adresse de livraison avant le ${info.deadline} : ${info.ctaUrl}
` +
      `La livraison est offerte. Tu recevras un e-mail avec le numéro de suivi au moment de l'envoi.

` +
      `Ton adresse se donne uniquement dans l'app Bibliae. Nous ne te demanderons jamais de paiement ni de coordonnées bancaires pour recevoir ton lot.

` +
      SIGNATURE
  };
}

/** « Ton colis est en route » : envoyé quand l'admin enregistre l'expédition. */
export function shippedEmail(info: WinnerMailInfo & { tracking: string; trackingUrl: string; address: string }): Mail {
  const subject = 'Ton lot Bibliae est en route';
  return {
    subject,
    html: fillTemplate(SHIPPED_TEMPLATE, {
      ...info,
      subject,
      preheader: `Numéro de suivi : ${info.tracking}. Il arrive chez toi dans quelques jours.`,
      monthOfUpper: info.monthOf.toUpperCase()
    }),
    text:
      `Bonne nouvelle ${info.pseudo} !

` +
      `Ton lot du concours ${info.monthOf}, ${info.prizeTitle}, vient de partir. Il arrive chez toi dans quelques jours.

` +
      `Numéro de suivi : ${info.tracking}
${info.trackingUrl}

` +
      `Adresse de livraison :
${info.address}

` +
      SIGNATURE
  };
}

export async function sendMail(to: string, mail: Mail): Promise<void> {
  if (!transport) throw new Error('SMTP_URL manquant : impossible d’envoyer des e-mails.');
  await transport.sendMail({ from: MAIL_FROM, to, ...mail });
}

/** Message interne en texte brut (alerte pour l'équipe), avec une adresse de réponse facultative. */
export async function sendNotice(to: string, subject: string, text: string, replyTo?: string): Promise<void> {
  if (!transport) throw new Error('SMTP_URL manquant : impossible d’envoyer des e-mails.');
  await transport.sendMail({ from: MAIL_FROM, to, subject, text, ...(replyTo ? { replyTo } : {}) });
}
