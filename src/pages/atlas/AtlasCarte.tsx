import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { IonPage } from '@ionic/react';
import { ATLAS_MAPS, ROMAN, atlasMapIndex, getAtlasMap, type AtlasMap } from '../../data/atlas';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import { tapHaptic } from '../../utils/haptics';
import { atlasPassagePath } from './atlasNav';
import './Atlas.css';

/** Points interactifs affichés ou masqués : un choix gardé d'une visite à l'autre. */
const PINS_KEY = 'bibliae-atlas-points';
/** Hauteur de la fiche d'un lieu ; la carte se centre dans ce qui reste visible au-dessus. */
const SHEET_H = 468;
const EVENT_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const DEFAULT_FOCUS = { x: 55, y: 50 };

function readPins(): boolean {
  try {
    return localStorage.getItem(PINS_KEY) !== 'off';
  } catch {
    return true;
  }
}

function writePins(on: boolean) {
  try {
    localStorage.setItem(PINS_KEY, on ? 'on' : 'off');
  } catch {
    // Stockage indisponible : les points reviendront simplement au prochain passage.
  }
}

/** Niveaux de zoom : largeur de l'écran, carte en hauteur d'écran, puis deux crans au-delà. */
function zoomsFor(m: AtlasMap, viewW: number, viewH: number): number[] {
  const fit = Math.max(1, viewH / (viewW * (m.h / m.w)));
  const max = Math.max(fit, (m.w * 1.4) / viewW);
  return [...new Set([1, fit, fit * 1.6, fit * 2.4].filter((v) => v <= max + 0.001).map((v) => Math.round(v * 100) / 100))].sort(
    (a, b) => a - b
  );
}

function fitIndex(m: AtlasMap, viewW: number, viewH: number): number {
  const zs = zoomsFor(m, viewW, viewH);
  const fit = Math.round(Math.max(1, viewH / (viewW * (m.h / m.w))) * 100) / 100;
  return Math.max(0, zs.indexOf(fit));
}

interface Focus {
  x: number;
  y: number;
  sheet: boolean;
  smooth: boolean;
}

/** Visionneuse d'une carte de l'Atlas : points, fiches des lieux, zoom et choix de la carte. */
const AtlasCarte: React.FC = () => {
  const navigate = useNavigate();
  const { carteId } = useParams<{ carteId: string }>();
  const { search } = useLocation();
  const map = getAtlasMap(carteId) ?? ATLAS_MAPS[0];
  const lieu = new URLSearchParams(search).get('lieu');

  const viewRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 402, h: 860 });
  const [z, setZ] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [pinsOn, setPinsOn] = useState(readPins);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toast, setToast] = useState('');
  const focusRef = useRef<Focus | null>(null);
  const dragRef = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const draggedRef = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Taille réelle de la visionneuse (téléphone, tablette, cadre bureau).
  useLayoutEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) setView({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const zooms = useMemo(() => zoomsFor(map, view.w, view.h), [map, view.w, view.h]);
  const zi = Math.min(z, zooms.length - 1);
  const mapW = view.w * zooms[zi];
  const mapH = Math.round((mapW * map.h) / map.w);
  const place = sel ? map.places.find((p) => p.id === sel) ?? null : null;
  const placeIndex = place ? map.places.indexOf(place) : -1;

  // Défilement vers le point visé, une fois la carte à sa nouvelle taille.
  // Déclaré avant le cadrage d'ouverture : celui-ci change le zoom, et le
  // défilement doit attendre le rendu suivant, à la bonne taille.
  useLayoutEffect(() => {
    const v = viewRef.current;
    const f = focusRef.current;
    if (!v || !f) return;
    focusRef.current = null;
    const visH = f.sheet ? Math.max(160, view.h - SHEET_H + 40) : view.h;
    const left = (f.x / 100) * mapW - view.w / 2;
    const top = (f.y / 100) * mapH - visH / 2 - (f.sheet ? 20 : 0);
    v.scrollTo({ left, top, behavior: f.smooth ? 'smooth' : 'auto' });
  });

  // Ouverture d'une carte (ou d'un lieu, « ?lieu= ») : cadrage d'ensemble, ou
  // un cran plus près, centré sur le lieu, sa fiche ouverte.
  useLayoutEffect(() => {
    const p = lieu ? map.places.find((q) => q.id === lieu) : undefined;
    const base = fitIndex(map, view.w, view.h);
    if (p) {
      focusRef.current = { x: (p.px[0] / map.w) * 100, y: (p.px[1] / map.h) * 100, sheet: true, smooth: false };
      setPinsOn(true);
      setSel(p.id);
      setZ(Math.min(zoomsFor(map, view.w, view.h).length - 1, base + 1));
    } else {
      focusRef.current = { ...DEFAULT_FOCUS, sheet: false, smooth: false };
      setSel(null);
      setZ(base);
    }
    setIsPickerOpen(false);
    // Le cadrage se refait seulement quand la carte ou le lieu demandé change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map.id, lieu]);

  /** Point de la carte au centre de la partie visible, en % de l'image. */
  const center = useCallback(() => {
    const v = viewRef.current;
    if (!v) return DEFAULT_FOCUS;
    const visH = sel ? Math.max(160, view.h - SHEET_H + 40) : view.h;
    return { x: ((v.scrollLeft + view.w / 2) / mapW) * 100, y: ((v.scrollTop + visH / 2) / mapH) * 100 };
  }, [sel, view, mapW, mapH]);

  const zoomTo = (next: number) => {
    const target = Math.max(0, Math.min(zooms.length - 1, next));
    if (target === zi) return;
    tapHaptic();
    focusRef.current = { ...center(), sheet: !!sel, smooth: false };
    setZ(target);
  };

  const pick = (id: string) => {
    if (draggedRef.current) return;
    const p = map.places.find((q) => q.id === id);
    if (!p) return;
    tapHaptic();
    focusRef.current = { x: (p.px[0] / map.w) * 100, y: (p.px[1] / map.h) * 100, sheet: true, smooth: true };
    setSel(id);
    setZ(Math.max(zi, Math.min(zooms.length - 1, fitIndex(map, view.w, view.h) + 1)));
  };

  const step = (d: number) => {
    const n = map.places.length;
    pick(map.places[(placeIndex + d + n) % n].id);
  };

  const openMap = (id: string) => {
    tapHaptic();
    setIsPickerOpen(false);
    if (id !== map.id) navigate(`/atlas/${id}`, { replace: true });
  };

  const closeSheet = useCallback(() => setSel(null), []);
  const sheetRef = useRef<HTMLDivElement>(null);
  useSheetDrag(sheetRef, closeSheet, !!place);
  const closePicker = useCallback(() => setIsPickerOpen(false), []);
  const pickerRef = useRef<HTMLDivElement>(null);
  useSheetDrag(pickerRef, closePicker, isPickerOpen);

  // Échap ferme le choix de carte, puis la fiche. Effet sans dépendance : les
  // fermetures passent par une ref (voir useSheetDrag).
  const escapeRef = useRef(() => {});
  escapeRef.current = () => {
    if (isPickerOpen) setIsPickerOpen(false);
    else if (sel) setSel(null);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') escapeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const togglePins = () => {
    tapHaptic();
    const on = !pinsOn;
    writePins(on);
    setPinsOn(on);
    if (!on) setSel(null);
    setToast(on ? 'Points interactifs affichés' : 'Points masqués : la carte seule');
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 1800);
  };

  const showTags = zooms[zi] > zooms[0] || map.places.length < 10;
  const link = place?.link;
  const linkedMap = link?.[1].startsWith('carte:') ? link[1].slice(6) : null;
  const firstPassage = place?.events[0] ? atlasPassagePath(place.events[0][2]) : null;

  return (
    <IonPage className="atlas-page atlas-carte-page">
      <div
        ref={viewRef}
        className="atlas-view"
        onPointerDown={(e) => {
          // Glisser à la souris ; au doigt, le défilement natif suffit.
          if (e.pointerType !== 'mouse' || !viewRef.current) return;
          dragRef.current = { x: e.clientX, y: e.clientY, l: viewRef.current.scrollLeft, t: viewRef.current.scrollTop };
          draggedRef.current = false;
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          const v = viewRef.current;
          if (!d || !v) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 5) draggedRef.current = true;
          v.scrollLeft = d.l - dx;
          v.scrollTop = d.t - dy;
        }}
        onPointerUp={() => {
          dragRef.current = null;
          window.setTimeout(() => {
            draggedRef.current = false;
          }, 0);
        }}
        onPointerLeave={() => {
          dragRef.current = null;
        }}
      >
        <div className="atlas-canvas" style={{ width: mapW, height: mapH }}>
          <img key={map.id} className="atlas-canvas-img" src={map.img} alt={map.title} draggable={false} />
          {pinsOn &&
            map.places.map((p, i) => {
              const active = p.id === sel;
              return (
                <button
                  key={`${map.id}/${p.id}`}
                  type="button"
                  className={`atlas-pin${active ? ' is-active' : ''}`}
                  style={{
                    left: `${(p.px[0] / map.w) * 100}%`,
                    top: `${(p.px[1] / map.h) * 100}%`,
                    animationDelay: `${i * 50}ms`
                  }}
                  aria-label={p.name}
                  aria-pressed={active}
                  onClick={() => pick(p.id)}
                >
                  <span className="atlas-pin-dot" />
                  {(active || showTags) && (
                    <span className={`atlas-pin-tag atlas-pin-tag--${p.side}`} aria-hidden="true">
                      {p.name}
                    </span>
                  )}
                </button>
              );
            })}
        </div>
      </div>

      <header className="atlas-carte-head">
        <button
          type="button"
          className="atlas-round"
          aria-label="Retour"
          onClick={() => {
            tapHaptic();
            navigate(-1);
          }}
        >
          <svg width="9" height="16" viewBox="0 0 9 16" fill="none" aria-hidden="true">
            <path d="M7.5 1L1.5 8l6 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          className="atlas-carte-titlebtn"
          aria-haspopup="dialog"
          onClick={() => {
            tapHaptic();
            setIsPickerOpen(true);
          }}
        >
          <span className="atlas-carte-era">
            Carte {ROMAN[atlasMapIndex(map.id)]} · {map.era}
          </span>
          <span className="atlas-carte-title">
            <span className="atlas-carte-title-text">{map.title}</span>
            <svg width="10" height="7" viewBox="0 0 9 6" fill="none" aria-hidden="true">
              <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
        <span className="atlas-carte-count">{map.places.length} lieux</span>
      </header>

      <div className={`atlas-tools${place ? ' is-low' : ''}`}>
        <button
          type="button"
          className={`atlas-tool${pinsOn ? '' : ' is-off'}`}
          onClick={togglePins}
          aria-pressed={!pinsOn}
          aria-label={pinsOn ? 'Masquer les points' : 'Afficher les points'}
        >
          <svg width="18" height="20" viewBox="0 0 10 13" fill="none" aria-hidden="true">
            <path d="M5 12s4-4.2 4-7A4 4 0 001 5c0 2.8 4 7 4 7z" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="5" cy="5" r="1.4" fill="currentColor" />
          </svg>
          {!pinsOn && <span className="atlas-tool-strike" aria-hidden="true" />}
        </button>
        <button type="button" className="atlas-tool atlas-tool--text" onClick={() => zoomTo(zi + 1)} aria-label="Zoomer" disabled={zi >= zooms.length - 1}>
          +
        </button>
        <button type="button" className="atlas-tool atlas-tool--text" onClick={() => zoomTo(zi - 1)} aria-label="Dézoomer" disabled={zi <= 0}>
          −
        </button>
        <button
          type="button"
          className="atlas-tool"
          aria-label="Voir toute la carte"
          onClick={() => {
            tapHaptic();
            focusRef.current = { ...DEFAULT_FOCUS, sheet: false, smooth: true };
            setSel(null);
            setZ(fitIndex(map, view.w, view.h));
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 1.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5L1.5 9 7 7z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="9" cy="9" r="1.4" fill="currentColor" />
          </svg>
        </button>
      </div>

      {!place && pinsOn && (
        <div className="atlas-intro" key={map.id}>
          <p className="atlas-intro-text">{map.intro}</p>
          <p className="atlas-intro-hint">
            <span className="atlas-intro-hand" aria-hidden="true">
              {'☝︎'}
            </span>
            Touche un lieu pour découvrir son histoire
          </p>
          <div className="atlas-cards">
            {map.places.map((p, i) => (
              <button key={p.id} type="button" className="atlas-card" onClick={() => pick(p.id)}>
                <span className="atlas-card-head">
                  <span className="atlas-card-n">{i + 1}</span>
                  <span className="atlas-card-name">{p.name}</span>
                </span>
                <span className="atlas-card-teaser">{p.intro}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {place && (
        <div ref={sheetRef} className="atlas-fiche" role="dialog" aria-label={place.name} key={place.id}>
          <div className="atlas-fiche-top">
            <div className="atlas-grip" aria-hidden="true" />
            <button type="button" className="atlas-fiche-close" onClick={closeSheet} aria-label="Fermer">
              <svg width="12" height="12" viewBox="0 0 15 15" fill="none" aria-hidden="true">
                <path d="M1 1l13 13M14 1L1 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="atlas-fiche-scroll">
            <p className="atlas-fiche-kicker">
              {map.title} · {placeIndex + 1} / {map.places.length}
            </p>
            <h2 className="atlas-fiche-name">{place.name}</h2>
            {place.today && (
              <p className="atlas-fiche-today">
                <svg width="10" height="13" viewBox="0 0 10 13" fill="none" aria-hidden="true">
                  <path d="M5 12s4-4.2 4-7A4 4 0 001 5c0 2.8 4 7 4 7z" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="5" cy="5" r="1.4" fill="currentColor" />
                </svg>
                Aujourd'hui : {place.today}
              </p>
            )}
            <p className="atlas-fiche-intro">{place.intro}</p>

            {place.events.length > 0 && (
              <>
                <div className="atlas-fiche-rule">
                  <span>Dans la Bible</span>
                </div>
                <ul className="atlas-events">
                  {place.events.map(([title, text, ref], i) => {
                    const path = atlasPassagePath(ref);
                    return (
                      <li key={title}>
                        <button
                          type="button"
                          className="atlas-event"
                          style={{ animationDelay: `${300 + i * 70}ms` }}
                          disabled={!path}
                          onClick={() => {
                            if (!path) return;
                            tapHaptic();
                            navigate(path);
                          }}
                        >
                          <span className={`atlas-event-n${i % 2 ? ' is-blue' : ''}`}>{EVENT_ROMAN[i]}</span>
                          <span className="atlas-event-body">
                            <span className="atlas-event-title">{title}</span>
                            <span className="atlas-event-text">{text}</span>
                            <span className="atlas-event-ref">
                              {ref} {path && <span className="atlas-event-read">· Lire →</span>}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {place.note && (
              <div className="atlas-note">
                <span className="atlas-note-mark" aria-hidden="true">
                  {'✦︎'}
                </span>
                <p className="atlas-note-kicker">Le saviez-vous ?</p>
                <p className="atlas-note-text">{place.note}</p>
              </div>
            )}

            {link && (
              <button
                type="button"
                className="atlas-fiche-link"
                onClick={() => {
                  if (linkedMap) openMap(linkedMap);
                  else {
                    tapHaptic();
                    navigate(link[1]);
                  }
                }}
              >
                <span className="atlas-fiche-link-glyph" aria-hidden="true">
                  {linkedMap ? '◈' : '☩'}
                </span>
                <span className="atlas-fiche-link-label">{link[0]}</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
          <div className="atlas-fiche-foot">
            <button type="button" className="atlas-fiche-prev" onClick={() => step(-1)} aria-label="Lieu précédent">
              ←
            </button>
            {firstPassage ? (
              <button
                type="button"
                className="atlas-fiche-read"
                onClick={() => {
                  tapHaptic();
                  navigate(firstPassage);
                }}
              >
                Lire le passage
              </button>
            ) : (
              <span className="atlas-fiche-spacer" />
            )}
            <button type="button" className="atlas-fiche-next" onClick={() => step(1)}>
              Suivant <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="atlas-toast" role="status">
          {toast}
        </div>
      )}

      {isPickerOpen && (
        <>
          <div className="atlas-picker-backdrop" role="presentation" onClick={closePicker} />
          <div ref={pickerRef} className="atlas-picker" role="dialog" aria-modal="true" aria-labelledby="atlas-picker-title">
            <div className="atlas-picker-head">
              <div className="atlas-grip" aria-hidden="true" />
              <p className="atlas-picker-kicker">Atlas biblique</p>
              <h2 id="atlas-picker-title" className="atlas-picker-title">
                Changer de carte
              </h2>
            </div>
            <div className="atlas-picker-list">
              {ATLAS_MAPS.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  className={`atlas-picker-item${m.id === map.id ? ' is-current' : ''}`}
                  aria-current={m.id === map.id ? 'true' : undefined}
                  onClick={() => openMap(m.id)}
                >
                  <span className="atlas-picker-thumb">
                    <img src={m.img} alt="" loading="lazy" />
                  </span>
                  <span className="atlas-picker-text">
                    <span className="atlas-picker-era">
                      {ROMAN[i]} · {m.era}
                    </span>
                    <span className="atlas-picker-name">{m.title}</span>
                  </span>
                  <span className="atlas-picker-count">{m.places.length} lieux</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </IonPage>
  );
};

export default AtlasCarte;
