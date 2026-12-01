// Progression du quiz : le médaillon dépend du niveau, le prestige ajoute un cadre.
// Le prestige s'affiche « Jubilé » : la 50e année où chacun revient à son point de départ (Lv 25, 10-13).
// Le serveur calcule l'XP et le niveau ; l'app n'en garde que l'affichage.

export const MAX_LEVEL = 50;

export interface Rank {
  /** Niveau où le médaillon s'obtient. */
  level: number;
  name: string;
  alt: string;
  src: string;
}

/** Les 10 médaillons, du niveau 1 au niveau 50 (public/assets/quiz/rang-NN.webp). */
export const RANKS: Rank[] = (
  [
    [1, 'Lecteur', 'Bible'],
    [5, 'Communiant', 'Calice'],
    [10, 'Disciple', 'Croix'],
    [15, 'Enfant de Marie', 'Vierge Marie'],
    [20, 'Gardien du foyer', 'Sainte Famille'],
    [25, 'Serviteur du Roi', 'Christ Roi'],
    [30, 'Ami du Sacré-Cœur', 'Sacré-Cœur'],
    [35, "Témoin de l'Esprit", "Colombe de l'Esprit Saint"],
    [40, 'Messager de Pâques', 'Christ ressuscité'],
    [50, 'Couronne de gloire', 'Couronne']
  ] as const
).map(([level, name, alt], i) => ({
  level,
  name,
  alt,
  src: `${import.meta.env.BASE_URL}assets/quiz/rang-${String(i + 1).padStart(2, '0')}.webp`
}));

/** Médaillon d'un niveau : le dernier obtenu. */
export function rankOf(level: number): Rank {
  let r = RANKS[0];
  for (const x of RANKS) if (level >= x.level) r = x;
  return r;
}

/** Prochain médaillon à gagner, s'il en reste un. */
export const nextRank = (level: number): Rank | undefined => RANKS.find((r) => r.level > level);

export interface Frame {
  /** « d'argent » : complète « le cadre … ». */
  of: string;
  ring: string;
}

/** Cadres du prestige ; à partir du 3e, le cadre vitrail reste (et tourne). */
export const FRAMES: Frame[] = [
  { of: "d'argent", ring: 'linear-gradient(135deg, #ffffff, #c9ced8 30%, #8e96a6 55%, #f1f3f6 75%, #a9b0bd)' },
  { of: "d'or", ring: 'linear-gradient(135deg, #fff6de, #f0d58e 30%, #b5892e 55%, #fff0c4 75%, #c99a3e)' },
  { of: 'vitrail', ring: 'conic-gradient(#6b1e23, #24406b, #b5892e, #2e5585, #7a2a2e, #1f3a66, #f0d58e, #6b1e23)' }
];

export const frameOf = (prestige: number): Frame | null => (prestige > 0 ? FRAMES[Math.min(prestige, FRAMES.length) - 1] : null);

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const roman = (n: number) => ROMAN[n] ?? String(n);
export const jubileeName = (n: number) => (n > 0 ? `Jubilé ${roman(n)}` : '');

/** Règles affichées sur l'écran Progression (même barème que le serveur). */
export const XP_RULES: { text: string; value: string; none?: boolean }[] = [
  { text: '1 XP pour 10 points marqués au quiz du jour', value: '≈ 200' },
  { text: 'Quiz du jour terminé', value: '+20' },
  { text: "Série de jours d'affilée (5 XP par jour, max 10 jours)", value: '+50' },
  { text: 'Sans faute : 20 sur 20', value: '+100' },
  { text: 'Mode Apprendre (entraînement et carnet)', value: '0', none: true }
];

/** Part de la barre d'XP du niveau en cours, de 0 à 1 (pleine au niveau maximum). */
export const levelRatio = (p: { levelXp: number; levelNeed: number }) =>
  p.levelNeed ? Math.min(1, p.levelXp / p.levelNeed) : 1;
