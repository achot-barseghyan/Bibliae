import { useEffect, useState } from 'react';

/** Médaillons en vitrail (public/assets/quiz/), dans l'ordre des numéros stockés côté serveur. */
export const AVATARS = [
  'Clés de saint Pierre',
  'Parchemin scellé',
  'Évangéliaire',
  'Mitre et crosse',
  'Colombe de l’Esprit',
  'Sacré-Cœur',
  'Cathédrale',
  'Mains en prière'
].map((label, i) => ({ label, src: `${import.meta.env.BASE_URL}assets/quiz/medaillon-${i}.webp` }));

export const avatarOf = (i: number) => AVATARS[i] ?? AVATARS[0];

export const ROMAN = ['I', 'II', 'III', 'IV'];

/** Phrase d'une question ouverte avec un mot dans le trou : « Joseph d'Arimathie », « 12 corbeilles ». */
export function openPhrase(pre: string, word: string, post: string): string {
  const head = pre ? pre + (/['’-]$/.test(pre) ? '' : ' ') : '';
  const tail = post ? (/^[,.]/.test(post) ? '' : ' ') + post : '';
  return (head + word + tail).trim();
}

const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** 12345 → « 12 345 ». */
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const ord = (n: number) => (n === 1 ? '1er' : `${n}e`);

/** « 2026-11-25 » → « 25 novembre » / « Mercredi 25 novembre ». */
export function dayLabels(day: string): { short: string; long: string } {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const short = `${d} ${MONTHS_FR[m - 1]}`;
  const weekday = DAYS_FR[date.getDay()];
  return { short, long: `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${short}` };
}

export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

/** Heure courante, rafraîchie toutes les `ms` millisecondes. */
export function useTicker(ms: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

/** « 2026-11 » → « novembre ». */
export const monthName = (month: string) => MONTHS_FR[Number(month.slice(5, 7)) - 1] ?? '';

/** « 2026-11 » → « de novembre », « 2026-04 » → « d’avril ». */
export function monthOfLabel(month: string): string {
  const name = monthName(month);
  return /^[aeiouh]/i.test(name) ? `d’${name}` : `de ${name}`;
}

/** « 2026-11 » → « 30 novembre » (dernier jour du mois). */
export function monthEndLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${new Date(y, m, 0).getDate()} ${monthName(month)}`;
}

/** Temps restant d'un concours : « 2 j 12 h », puis « 5 h 03 » le dernier jour. */
export function formatMonthLeft(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  return h >= 24 ? `${Math.floor(h / 24)} j ${h % 24} h` : `${h} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
}
