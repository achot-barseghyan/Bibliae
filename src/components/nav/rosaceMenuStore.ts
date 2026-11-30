import { useSyncExternalStore } from 'react';

/**
 * État du menu rosace, commun à toute l'app. Chaque page a sa propre barre
 * (et donc son propre exemplaire du menu) ; en partageant l'état, la page où
 * l'on arrive monte avec le menu encore ouvert, puis le referme en douceur,
 * au lieu d'un menu neuf déjà fermé. Voir RosaceMenuHost.
 */
export type RosaceMenuPhase = 'closed' | 'open' | 'closing';

/** Durée de la fermeture (feuille et rosace), avant de repasser à 'closed'. */
const CLOSE_MS = 550;

let phase: RosaceMenuPhase = 'closed';
let closeTimer: number | undefined;
const listeners = new Set<() => void>();

function setPhase(next: RosaceMenuPhase) {
  if (next === phase) return;
  phase = next;
  listeners.forEach((l) => l());
}

export function openRosaceMenu() {
  window.clearTimeout(closeTimer);
  setPhase('open');
}

export function closeRosaceMenu() {
  if (phase !== 'open') return;
  setPhase('closing');
  closeTimer = window.setTimeout(() => setPhase('closed'), CLOSE_MS);
}

export function getRosaceMenuPhase(): RosaceMenuPhase {
  return phase;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRosaceMenuPhase(): RosaceMenuPhase {
  return useSyncExternalStore(subscribe, getRosaceMenuPhase);
}
