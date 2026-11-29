// Adresse de l'API du quiz du jour (dossier server/ : Node + PostgreSQL).
// En production, définir VITE_QUIZ_API_URL (https) au moment du build.
//
// Sans VITE_QUIZ_API_URL (développement) : même machine que la page, port 3000.
//  - navigateur sur le PC          : http://localhost:3000
//  - téléphone sur le Wi-Fi local  : http://192.168.x.x:3000 (adresse du PC, comme pour Vite)
//  - émulateur Android             : VITE_QUIZ_API_URL=http://10.0.2.2:3000
//  - appareil USB (Capacitor)      : adb reverse tcp:3000 tcp:3000 (garde localhost)
function devApiUrl(): string {
  const { protocol, hostname } = window.location;
  // App native (capacitor://localhost, https://localhost) : le serveur est joint via localhost.
  const host = protocol === 'http:' || protocol === 'https:' ? hostname || 'localhost' : 'localhost';
  return `http://${host}:3000`;
}

export const QUIZ_API_URL: string = (import.meta.env.VITE_QUIZ_API_URL as string | undefined) || devApiUrl();
