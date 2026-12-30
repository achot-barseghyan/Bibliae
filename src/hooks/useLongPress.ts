import { useCallback, useEffect, useRef, useState } from 'react';
import { tapHaptic } from '../utils/haptics';

/** Durée de l'appui ; l'animation de remplissage (CSS) doit finir au même moment. */
export const LONG_PRESS_MS = 600;
/** Au-delà de ce déplacement, l'appui est un défilement. */
const MOVE_CANCEL_PX = 8;
/** Délai laissé au `click` natif qui suit parfois le relâchement. */
const CLICK_AFTER_RELEASE_MS = 80;

/**
 * Appui long sur un élément qui garde son `onClick` pour le tap simple.
 * `isHolding` est vrai pendant l'appui, pour animer la progression. Le clic
 * droit et la touche Menu du clavier déclenchent aussi `onLongPress`.
 */
export function useLongPress<T extends HTMLElement>(onLongPress: () => void, enabled = true) {
  const [isHolding, setIsHolding] = useState(false);
  const ref = useRef<T>(null);
  const press = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  /** Appui abouti, doigt encore posé. */
  const fired = useRef(false);
  const callback = useRef(onLongPress);
  callback.current = onLongPress;

  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    press.current = null;
    setIsHolding(false);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Appui abouti : le doigt encore posé ne doit plus faire défiler la page.
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const onTouchMove = (e: TouchEvent) => {
      if (fired.current && e.cancelable) e.preventDefault();
    };
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => el.removeEventListener('touchmove', onTouchMove);
  }, [enabled]);

  const fire = () => {
    cancel();
    fired.current = true;
    // Le relâchement ne doit valoir un clic ni sur l'élément, ni sur le menu
    // qui vient de s'ouvrir sous le doigt.
    const swallow = (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
    };
    const release = () => {
      window.removeEventListener('pointerup', release, true);
      window.removeEventListener('pointercancel', release, true);
      fired.current = false;
      window.setTimeout(() => window.removeEventListener('click', swallow, true), CLICK_AFTER_RELEASE_MS);
    };
    window.addEventListener('click', swallow, true);
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', release, true);
    tapHaptic();
    callback.current();
  };

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      // Second doigt : ce n'est plus un appui long.
      if (!enabled || !e.isPrimary) return cancel();
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      window.clearTimeout(timer.current);
      press.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY };
      setIsHolding(true);
      timer.current = window.setTimeout(fire, LONG_PRESS_MS);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const p = press.current;
      if (!p || p.pointerId !== e.pointerId) return;
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_CANCEL_PX) cancel();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: React.MouseEvent) => {
      if (!enabled) return;
      e.preventDefault();
      // Au doigt, Android émet `contextmenu` pendant l'appui : le minuteur s'en charge.
      if (press.current || fired.current || (e.nativeEvent as PointerEvent).pointerType === 'touch') return;
      callback.current();
    }
  };

  return { ref, isHolding, handlers };
}
