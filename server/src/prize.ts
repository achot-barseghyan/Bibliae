// Logique pure du lot du concours : mois écoulé, date limite, adresse de livraison.
// Aucun accès à la base ici, pour pouvoir la tester seule.

/** Mois (AAAA-MM) décalé de `n` mois. */
export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Dernier jour (AAAA-MM-JJ) d'un mois AAAA-MM. */
export function monthLastDay(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${month}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
}

/** Date limite pour donner son adresse : dernier jour du mois qui suit le concours. */
export const addressDeadline = (month: string): string => monthLastDay(shiftMonth(month, 1));

/** Relance par e-mail d'un gagnant sans adresse, après ce délai. */
export const REMINDER_AFTER_DAYS = 7;

export interface ShippingAddress {
  name: string;
  line1: string;
  line2: string;
  zip: string;
  city: string;
  country: string;
  phone: string;
}

const LIMITS: Record<keyof ShippingAddress, number> = {
  name: 80,
  line1: 120,
  line2: 120,
  zip: 12,
  city: 80,
  country: 60,
  phone: 25
};
const REQUIRED: (keyof ShippingAddress)[] = ['name', 'line1', 'zip', 'city', 'country'];

export type AddressCheck =
  | { ok: true; address: ShippingAddress }
  | { ok: false; error: string; fields: (keyof ShippingAddress)[] };

/** Vérifie l'adresse saisie dans l'app (mêmes messages que l'écran « Où l'envoyer ? »). */
export function checkAddress(body: unknown): AddressCheck {
  const raw = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const address = Object.fromEntries(
    (Object.keys(LIMITS) as (keyof ShippingAddress)[]).map((k) => [
      k,
      typeof raw[k] === 'string' ? (raw[k] as string).replace(/\s+/g, ' ').trim().slice(0, LIMITS[k]) : ''
    ])
  ) as unknown as ShippingAddress;
  const missing = REQUIRED.filter((k) => !address[k]);
  if (missing.length) return { ok: false, error: 'Merci de remplir les champs obligatoires.', fields: missing };
  if (/^france$/i.test(address.country) && !/^\d{5}$/.test(address.zip)) {
    return { ok: false, error: 'Le code postal doit contenir 5 chiffres.', fields: ['zip'] };
  }
  if (address.phone && !/^[+()\d .-]{6,25}$/.test(address.phone)) {
    return { ok: false, error: "Ce numéro de téléphone n'est pas valide.", fields: ['phone'] };
  }
  if (raw.consent !== true) {
    return { ok: false, error: "Coche la case pour accepter l'utilisation de ton adresse.", fields: [] };
  }
  return { ok: true, address };
}

/** Adresse sur plusieurs lignes, pour l'e-mail et l'admin. */
export const addressLines = (a: ShippingAddress): string[] =>
  [a.name, a.line1, a.line2, `${a.zip} ${a.city}`, a.country, a.phone].map((x) => x.trim()).filter(Boolean);
