import { useNavigate } from 'react-router-dom';
import { IonPage } from '@ionic/react';
import { ATLAS_MAPS, ATLAS_PLACE_COUNT, ROMAN, atlasImg, atlasPath, getAtlasMap, type AtlasMapId } from '../../data/atlas';
import { tapHaptic } from '../../utils/haptics';
import './Atlas.css';

/** Glyphe en texte (U+FE0E) : Android l'afficherait sinon en emoji. */
const txt = (g: string) => `${g}︎`;

/** Raccourcis « Aller directement à » : carte, lieu, nom, sous-titre, glyphe, teinte. */
const SHORTCUTS: Array<[AtlasMapId, string, string, string, string, string]> = [
  ['nouveau-testament', 'bethleem', 'Bethléem', 'Naissance', '✦', '#6B1E23'],
  ['nouveau-testament', 'nazareth', 'Nazareth', 'Annonciation', '✿', '#24406B'],
  ['nouveau-testament', 'bethanie-jourdain', 'Le Jourdain', 'Baptême', '≈', '#2E5585'],
  ['nouveau-testament', 'capharnaum', 'Capharnaüm', 'La ville de Pierre', '⚓', '#1B2640'],
  ['jerusalem', 'golgotha', 'Le Golgotha', 'Passion', '✚', '#4A1418'],
  ['jerusalem', 'cenacle', 'Le Cénacle', 'Eucharistie', '☧', '#7A5A1A'],
  ['exode', 'sinai', 'Mont Sinaï', 'Les dix commandements', '▲', '#3A4A6B'],
  ['paul', 'rome', 'Rome', 'Pierre et Paul', '☀', '#6B1E23']
];

/** Points qui palpitent sur la carte à la une : position (% de l'image) et décalage. */
const HERO_PINS: Array<[number, number, number]> = [
  [46.7, 34.6, 0],
  [52.7, 35.5, 0.6],
  [58.6, 30.1, 1.2],
  [39.3, 39.5, 1.8]
];

const HERO = getAtlasMap('terre-sainte');

/** Accueil de l'Atlas biblique : la carte à la une, des raccourcis, les onze cartes dans l'ordre de l'histoire. */
const AtlasIndex: React.FC = () => {
  const navigate = useNavigate();
  const go = (path: string) => {
    tapHaptic();
    navigate(path);
  };

  return (
    <IonPage className="atlas-page">
      <div className="atlas-scroll">
        <header className="atlas-index-head">
          <button
            type="button"
            className="atlas-index-back"
            onClick={() => {
              tapHaptic();
              navigate(-1);
            }}
          >
            <svg width="8" height="14" viewBox="0 0 9 16" fill="none" aria-hidden="true">
              <path d="M7.5 1L1.5 8l6 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Retour
          </button>
          <p className="atlas-index-kicker atlas-in" style={{ animationDelay: '100ms' }}>
            Atlas biblique
          </p>
          <h1 className="atlas-index-title atlas-in" style={{ animationDelay: '200ms' }}>
            Les lieux de
            <br />
            <em>l'Histoire sainte</em>
          </h1>
          <p className="atlas-index-lead atlas-in" style={{ animationDelay: '300ms' }}>
            Situe chaque récit sur la carte, de l'Exode aux voyages de saint Paul.
          </p>
        </header>

        <button type="button" className="atlas-hero atlas-in" style={{ animationDelay: '380ms' }} onClick={() => go(atlasPath('terre-sainte'))}>
          <span className="atlas-hero-map" aria-hidden="true">
            <span className="atlas-hero-ken">
              <img src={atlasImg('terre-sainte')} alt="" />
              {HERO_PINS.map(([x, y, d]) => (
                <span key={`${x}-${y}`} className="atlas-pulse-pin" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
                  <span className="atlas-pulse-dot" />
                </span>
              ))}
            </span>
          </span>
          <span className="atlas-hero-shade" aria-hidden="true" />
          <span className="atlas-hero-badge">Carte I · Interactive</span>
          <span className="atlas-hero-body">
            <span className="atlas-hero-title">La Terre sainte</span>
            <span className="atlas-hero-sub">
              Le relief, les mers et {HERO?.places.length ?? 17} lieux à toucher pour découvrir leur histoire.
            </span>
            <span className="atlas-hero-cta">
              Ouvrir la carte
            </span>
          </span>
        </button>

        <section className="atlas-section">
          <div className="atlas-section-row">
            <h2 className="atlas-section-title">Aller directement à</h2>
            <span className="atlas-section-hint" aria-hidden="true">
              Glisse →
            </span>
          </div>
          <div className="atlas-shortcuts">
            {SHORTCUTS.map(([mapId, placeId, name, kicker, glyph, tint]) => (
              <button
                key={`${mapId}/${placeId}`}
                type="button"
                className="atlas-shortcut"
                style={{ background: `linear-gradient(160deg, ${tint}, #141C30)` }}
                onClick={() => go(atlasPath(mapId, placeId))}
              >
                <span className="atlas-shortcut-glyph" aria-hidden="true">
                  {txt(glyph)}
                </span>
                <span className="atlas-shortcut-kicker">{kicker}</span>
                <span className="atlas-shortcut-name">{name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="atlas-section atlas-section--pad">
          <h2 className="atlas-section-title">Les cartes, dans l'ordre de l'histoire</h2>
          <p className="atlas-section-sub">
            {ATLAS_MAPS.length} cartes et {ATLAS_PLACE_COUNT} lieux, d'Abraham à saint Paul.
          </p>
        </section>
        <ol className="atlas-timeline">
          {ATLAS_MAPS.map((m, i) => (
            <li key={m.id}>
              <button type="button" className="atlas-timeline-item" onClick={() => go(atlasPath(m.id))}>
                <span className="atlas-timeline-node">
                  <span className={`atlas-timeline-roman${i === 0 ? ' is-first' : ''}`}>{ROMAN[i]}</span>
                </span>
                <span className="atlas-timeline-card">
                  <span className="atlas-timeline-thumb">
                    <img src={m.img} alt="" loading="lazy" />
                  </span>
                  <span className="atlas-timeline-text">
                    <span className="atlas-timeline-era">{m.era}</span>
                    <span className="atlas-timeline-title">{m.title}</span>
                    <span className="atlas-timeline-desc">{m.desc}</span>
                    <span className="atlas-timeline-meta">
                      {m.places.length} lieux · {m.refs}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <section className="atlas-reading">
          <span className="atlas-reading-glow" aria-hidden="true" />
          <p className="atlas-reading-kicker">Pendant ta lecture</p>
          <p className="atlas-reading-title">
            La carte vient à toi, <em>au bon passage</em>
          </p>
          <p className="atlas-reading-text">
            Quand un chapitre cite un lieu, il apparaît souligné d'or. Touche-le : une carte s'ouvre avec les lieux du
            chapitre, et le trajet du récit quand il y en a un.
          </p>
          <p className="atlas-reading-sample">
            <sup>4</sup> Joseph monta de Galilée, de la ville de <span className="atlas-reading-place">Nazareth</span>, en
            Judée, à la ville de David, appelée <span className="atlas-reading-place">Bethléem</span>…
          </p>
          <button type="button" className="atlas-reading-cta" onClick={() => go('/bible/lc/2')}>
            Voir l'exemple de Luc 2 →
          </button>
        </section>

        <p className="atlas-index-foot">Noms des lieux selon la traduction liturgique de la Bible (AELF).</p>
      </div>
    </IonPage>
  );
};

export default AtlasIndex;
