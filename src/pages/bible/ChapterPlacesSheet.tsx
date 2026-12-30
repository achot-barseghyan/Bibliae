import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ROMAN, atlasPath, getAtlasMap, type AtlasMap, type AtlasMapId, type AtlasPlace } from '../../data/atlas';
import { placeKey, placeOf, type ChapterPlace, type ChapterRoute } from '../../data/atlasMentions';
import { CloseIcon } from '../../components/nav/icons';
import { tapHaptic } from '../../utils/haptics';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import '../figures/VersePreviewSheet.css';
import './ChapterPlacesSheet.css';

const EASE = [0.22, 0.8, 0.28, 1] as const;
const MAP_BOX_H = 250;

interface ChapterPlacesSheetProps {
  bookName: string;
  bookAbbreviation: string;
  chapterNumber: number;
  places: ChapterPlace[];
  route?: ChapterRoute;
  /** Lieu touché dans le texte (« carte/lieu »), mis en avant. */
  focusKey?: string | null;
  reduceMotion: boolean;
  onClose: () => void;
}

interface Stop {
  key: string;
  place: AtlasPlace;
  /** Lieu sur la carte de la feuille ; sinon sur sa propre carte (pas de point). */
  mapId: AtlasMapId;
  onSheet: boolean;
  role: string;
}

/** Carte qui montre le plus de lieux du chapitre (celle du trajet s'il y en a un). */
function sheetMapFor(places: ChapterPlace[], route?: ChapterRoute): AtlasMap | undefined {
  if (route) return getAtlasMap(route.mapId);
  const counts = new Map<AtlasMapId, number>();
  places.forEach((p) =>
    (Object.keys(p.on) as AtlasMapId[]).forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1))
  );
  // À égalité, la carte retenue pour le premier lieu (celle de l'époque du récit).
  let best: AtlasMapId | undefined = places[0]?.mapId;
  counts.forEach((n, id) => {
    if (!best || n > (counts.get(best) ?? 0)) best = id;
  });
  return getAtlasMap(best);
}

/** Points d'un tracé SVG simple (« M x y C x y, ... »), pour le cadrage. */
function pathPoints(path: string): Array<[number, number]> {
  const n = path.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const points: Array<[number, number]> = [];
  for (let i = 0; i + 1 < n.length; i += 2) points.push([n[i], n[i + 1]]);
  return points;
}

/** Cadrage de la mini-carte : tous les points visibles, l'image couvrant tout le cadre. */
function frame(map: AtlasMap, points: Array<[number, number]>, boxW: number, boxH: number) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const pad = Math.max(120, Math.max(maxX - minX, maxY - minY) * 0.22);
  const spanX = maxX - minX + pad * 2;
  const spanY = maxY - minY + pad * 2;
  const cover = Math.max(boxW / map.w, boxH / map.h);
  const s = Math.max(cover, Math.min(boxW / spanX, boxH / spanY, 0.75));
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
  const left = clamp(boxW / 2 - ((minX + maxX) / 2) * s, boxW - map.w * s);
  const top = clamp(boxH / 2 - ((minY + maxY) / 2) * s, boxH - map.h * s);
  return { s, left, top };
}

/** Feuille « Lieux du chapitre » : mini-carte, trajet éventuel, et un lien vers la fiche de chaque lieu. */
const ChapterPlacesSheet: React.FC<ChapterPlacesSheetProps> = ({
  bookName,
  bookAbbreviation,
  chapterNumber,
  places,
  route,
  focusKey,
  reduceMotion,
  onClose
}) => {
  const navigate = useNavigate();
  const sheetRef = useRef<HTMLDivElement>(null);
  useSheetDrag(sheetRef, onClose);
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.32, ease: EASE };

  const boxRef = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(340);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setBoxW(el.clientWidth);
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const map = useMemo(() => sheetMapFor(places, route), [places, route]);

  const stops: Stop[] = useMemo(
    () =>
      places.flatMap((p) => {
        const onSheetId = map ? p.on[map.id] : undefined;
        const target = onSheetId && map ? { mapId: map.id, placeId: onSheetId } : p;
        const place = placeOf(target);
        if (!place) return [];
        return [
          {
            key: placeKey(p),
            place,
            mapId: target.mapId,
            onSheet: !!onSheetId,
            role: route?.roles[place.id] ?? `${bookAbbreviation} ${chapterNumber}, ${p.verse}`
          }
        ];
      }),
    [places, map, route, bookAbbreviation, chapterNumber]
  );

  const pins = stops.filter((s) => s.onSheet);
  const showRoute = !!route && !!map && route.mapId === map.id;
  const points: Array<[number, number]> = [
    ...pins.map((s) => s.place.px),
    ...(showRoute && route ? pathPoints(route.path) : [])
  ];
  const view = map && points.length > 0 ? frame(map, points, boxW, MAP_BOX_H) : null;

  const title =
    route?.title ?? (stops.length === 1 ? stops[0].place.name : `Les lieux de ${bookName} ${chapterNumber}`);

  const openPlace = (s: Stop) => {
    tapHaptic();
    navigate(atlasPath(s.mapId, s.place.id));
  };

  return (
    <motion.div
      className="verse-sheet-backdrop"
      slot="fixed"
      role="presentation"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={transition}
    >
      <motion.div
        ref={sheetRef}
        className="verse-sheet chapter-places-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chapter-places-title"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={transition}
      >
        <div className="verse-sheet-handle" aria-hidden="true" />

        <div className="verse-sheet-header">
          <div>
            <p className="chapter-places-kicker">
              {bookName} {chapterNumber} · Lieux du chapitre
            </p>
            <h2 id="chapter-places-title" className="chapter-places-title">
              {title}
            </h2>
          </div>
          <button type="button" className="verse-sheet-close" onClick={onClose} aria-label="Fermer">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="chapter-places-scroll">
          {map && view && (
            <div
              ref={boxRef}
              className="chapter-places-map"
              style={{ height: MAP_BOX_H }}
              role="img"
              aria-label={`${map.title} : ${pins.map((s) => s.place.name).join(', ')}`}
            >
              <div
                className="chapter-places-map-inner"
                style={{ left: view.left, top: view.top, width: map.w * view.s, height: map.h * view.s }}
              >
                <img src={map.img} alt="" draggable={false} />
                {showRoute && route && (
                  <svg viewBox={`0 0 ${map.w} ${map.h}`} fill="none" aria-hidden="true">
                    <path d={route.path} className="chapter-places-route-shadow" />
                    <path d={route.path} pathLength={100} className="chapter-places-route" />
                  </svg>
                )}
                {pins.map((s) => (
                  <span
                    key={s.key}
                    className={`chapter-places-pin${s.key === focusKey ? ' is-active' : ''}`}
                    style={{
                      left: `${(s.place.px[0] / map.w) * 100}%`,
                      top: `${(s.place.px[1] / map.h) * 100}%`
                    }}
                    aria-hidden="true"
                  >
                    <span className="chapter-places-pin-dot" />
                    <span className={`chapter-places-pin-tag chapter-places-pin-tag--${s.place.side === 'left' ? 'left' : 'right'}`}>
                      {s.place.name}
                    </span>
                  </span>
                ))}
              </div>
              {showRoute && route && <span className="chapter-places-distance">{route.distance}</span>}
            </div>
          )}

          {showRoute && route && <p className="chapter-places-note">{route.note}</p>}

          <ul className="chapter-places-list">
            {stops.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  className={`chapter-places-row${s.key === focusKey ? ' is-active' : ''}`}
                  style={{ animationDelay: `${300 + i * 120}ms` }}
                  onClick={() => openPlace(s)}
                >
                  <span className={`chapter-places-row-n${i % 2 ? ' is-red' : ''}`}>{ROMAN[i] ?? i + 1}</span>
                  <span className="chapter-places-row-main">
                    <span className="chapter-places-row-name">{s.place.name}</span>
                    <span className="chapter-places-row-role">{s.role}</span>
                  </span>
                  <span className="chapter-places-row-go">Fiche →</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="chapter-places-actions">
          <button
            type="button"
            className="chapter-places-atlas"
            onClick={() => {
              tapHaptic();
              navigate('/atlas');
            }}
          >
            Ouvrir l'Atlas
          </button>
          <button type="button" className="chapter-places-back" onClick={onClose}>
            Reprendre la lecture
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChapterPlacesSheet;
