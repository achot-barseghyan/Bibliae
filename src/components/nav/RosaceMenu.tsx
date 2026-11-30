import type { CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import { useIonRouter } from '@ionic/react';
import compendiumImg from '../../assets/menu/compendium.png';
import bibleImg from '../../assets/menu/bible.png';
import rosaireImg from '../../assets/menu/rosaire.png';
import prierImg from '../../assets/menu/prier.png';
import quizImg from '../../assets/menu/quiz.png';
import { tapHaptic } from '../../utils/haptics';
import { useElementWidth } from '../../hooks/useElementWidth';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import './RosaceMenu.css';

type WorldKey = 'compendium' | 'bible' | 'rosaire' | 'prier' | 'quiz';

interface World {
  key: WorldKey;
  label: string;
  subtitle: string;
  path: string;
  img: string;
  badge?: string;
}

const worlds: World[] = [
  { key: 'compendium', label: 'Compendium', subtitle: 'Figures, événements, frise, Église', path: '/compendium/accueil', img: compendiumImg },
  { key: 'bible', label: 'La Bible', subtitle: '73 livres', path: '/bible', img: bibleImg },
  { key: 'rosaire', label: 'Le Rosaire', subtitle: 'Prière du Rosaire', path: '/rosaire', img: rosaireImg },
  { key: 'prier', label: 'Prier', subtitle: 'Prières et intercession des saints', path: '/prier', img: prierImg },
  { key: 'quiz', label: 'Le Quiz', subtitle: '20 questions par jour · classement', path: '/quiz', img: quizImg, badge: 'Nouveau' }
];

/** Raccourcis : pictogrammes 20×20 au trait (design « Menu rosace v3 »). */
const shortcuts = [
  { label: 'Accueil', path: '/compendium/accueil', d: 'M3 17V9l7-6 7 6v8H3zM8 17v-5h4v5' },
  { label: 'Liturgie', path: '/liturgie', d: 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4' },
  { label: 'Favoris', path: '/favoris', d: 'M5 2.5h10v15l-5-3.5-5 3.5z' },
  {
    label: 'Réglages',
    path: '/reglages',
    d: 'M10 7a3 3 0 100 6 3 3 0 000-6zM10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3M4 4l2 2M14 14l2 2M4 16l2-2M14 6l2-2'
  }
];

function activeWorldFromPath(pathname: string): WorldKey | null {
  if (pathname.startsWith('/bible')) return 'bible';
  if (pathname.startsWith('/rosaire')) return 'rosaire';
  if (pathname.startsWith('/prier')) return 'prier';
  if (pathname.startsWith('/compendium')) return 'compendium';
  if (pathname.startsWith('/quiz')) return 'quiz';
  return null;
}

// Géométrie de la feuille (maquette sur 402px de large) : bord supérieur en
// arc brisé, deux arcs qui se rejoignent en pointe au centre. Plus le rayon
// est grand, plus les arcs sont tendus et la pointe aiguë (×1,1 la largeur :
// ~20° de pente au sommet, comme une ogive).
const SHEET_HEIGHT = 560;
const arcRadius = (w: number) => w * 1.1;
const ARC_SIDE = 150;

function sheetPath(w: number): string {
  const c = w / 2;
  const R = arcRadius(w);
  return `M0 ${SHEET_HEIGHT}V${ARC_SIDE}A${R} ${R} 0 0 1 ${c} 0A${R} ${R} 0 0 1 ${w} ${ARC_SIDE}V${SHEET_HEIGHT}`;
}

/** Arc concentrique à l'arc brisé, décalé de `o` px vers l'intérieur. */
function innerArcPath(w: number, o: number): string {
  const c = w / 2;
  const d = Math.hypot(c, ARC_SIDE);
  const h = Math.sqrt(Math.max(arcRadius(w) ** 2 - (d / 2) ** 2, 0));
  // Centre de l'arc gauche (en bas à droite de sa corde).
  const cx = c / 2 + (h * ARC_SIDE) / d;
  const cy = ARC_SIDE / 2 + (h * c) / d;
  const r = arcRadius(w) - o;
  const sideY = cy - Math.sqrt(Math.max(r ** 2 - (o - cx) ** 2, 0));
  const apexY = cy - Math.sqrt(Math.max(r ** 2 - (c - cx) ** 2, 0));
  return `M${o} ${SHEET_HEIGHT}V${sideY}A${r} ${r} 0 0 1 ${c} ${apexY}A${r} ${r} 0 0 1 ${w - o} ${sideY}V${SHEET_HEIGHT}`;
}

const delay = (i: number) => ({ '--i': i } as CSSProperties);

interface RosaceMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Voile + feuille en arc brisé, posée juste au-dessus de la barre rosace
 * (voir RosaceNavBar). Les animations sont des transitions CSS pilotées par
 * la classe `.is-open` de l'ancêtre `.rosace-nav`.
 */
const RosaceMenu: React.FC<RosaceMenuProps> = ({ isOpen, onClose }) => {
  const router = useIonRouter();
  const location = useLocation();
  const activeWorld = activeWorldFromPath(location.pathname);
  const [sheetRef, width] = useElementWidth<HTMLDivElement>(402);
  const dx = (width - 402) / 2;
  useSheetDrag(sheetRef, onClose, isOpen);

  // Le monde courant ne fait que refermer le menu ; l'accueil de l'app a son
  // propre bouton (« Accueil »). Ailleurs, la page change sous le menu, sans
  // glissement (direction 'none') : la barre reste en place et le menu,
  // encore ouvert sur la nouvelle page, s'y referme (RosaceMenuHost).
  const go = (path: string, isCurrent = false) => {
    tapHaptic();
    if (isCurrent || location.pathname === path) onClose();
    else router.push(path, 'none');
  };

  return (
    <>
      <div className="rosace-menu-voile" onClick={onClose} aria-hidden="true" />

      <div
        ref={sheetRef}
        className="rosace-menu-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!isOpen}
      >
        <svg
          className="rosace-menu-arch"
          width={width}
          height={SHEET_HEIGHT}
          viewBox={`0 0 ${width} ${SHEET_HEIGHT}`}
          aria-hidden="true"
        >
          <path d={`${sheetPath(width)}Z`} fill="var(--color-papier)" />
          <path d={sheetPath(width)} fill="none" stroke="var(--color-oxblood)" strokeOpacity="0.6" strokeWidth="1" />
          <path
            className="rosace-menu-arc rosace-menu-arc--1"
            d={innerArcPath(width, 12)}
            pathLength={1}
            fill="none"
            stroke="var(--color-or)"
            strokeWidth="0.8"
          />
          <path
            className="rosace-menu-arc rosace-menu-arc--2"
            d={innerArcPath(width, 18)}
            pathLength={1}
            fill="none"
            stroke="var(--color-or)"
            strokeWidth="0.4"
          />
          <g className="rosace-menu-traceries" transform={`translate(${dx} 0)`}>
            <path d="M201 18V30M150 52Q201 34 252 52" />
            <path d="M48 150Q120 120 160 128M354 150Q282 120 242 128" />
          </g>
        </svg>

        <div className="rosace-menu-rays" aria-hidden="true">
          <div className="rosace-menu-rays-disc" />
        </div>

        <div className="rosace-menu-content">
          <p className="rosace-menu-wordmark">Bibliae</p>

          <ul className="rosace-menu-entries">
            {worlds.map((world, i) => {
              const isCurrent = world.key === activeWorld;
              const badge = isCurrent ? 'Ici' : world.badge;
              return (
                <li key={world.key} className="rosace-menu-entry-item" style={delay(i)}>
                  <button
                    type="button"
                    className={`rosace-menu-entry${isCurrent ? ' is-current' : ''}`}
                    onClick={() => go(world.path, isCurrent)}
                    aria-current={isCurrent ? 'page' : undefined}
                  >
                    <img className="rosace-menu-entry-img" src={world.img} alt="" width={46} height={54} />
                    <span className="rosace-menu-entry-text">
                      <span className="rosace-menu-entry-head">
                        <span className="rosace-menu-entry-title">{world.label}</span>
                        {badge && <span className="rosace-menu-entry-badge">{badge}</span>}
                      </span>
                      <span className="rosace-menu-entry-subtitle">{world.subtitle}</span>
                    </span>
                    <span className="rosace-menu-entry-chevron" aria-hidden="true">
                      ›
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="rosace-menu-shortcuts">
            {shortcuts.map((s, i) => (
              <button
                key={s.path}
                type="button"
                className="rosace-menu-shortcut"
                style={delay(i)}
                onClick={() => go(s.path)}
              >
                <svg width="24" height="24" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d={s.d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default RosaceMenu;
