import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { closeRosaceMenu, getRosaceMenuPhase, useRosaceMenuPhase } from './rosaceMenuStore';

/** Laisse la page d'arrivée s'afficher, menu ouvert, avant de le refermer. */
const CLOSE_AFTER_NAV_MS = 120;

/**
 * Monté une seule fois (App) : referme le menu rosace après un changement de
 * page, et sur Échap ou le bouton retour Android. Les barres de chaque page
 * ne font que lire l'état commun (rosaceMenuStore).
 */
const RosaceMenuHost: React.FC = () => {
  const { pathname } = useLocation();
  const isOpen = useRosaceMenuPhase() === 'open';

  // Fermeture différée : si elle tombait dans le même rendu que l'arrivée de
  // la nouvelle page, celle-ci n'aurait jamais affiché le menu ouvert et la
  // feuille disparaîtrait sans transition.
  useEffect(() => {
    if (getRosaceMenuPhase() !== 'open') return;
    const timer = window.setTimeout(closeRosaceMenu, CLOSE_AFTER_NAV_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRosaceMenu();
    };
    const onBack = (e: Event) => {
      (e as CustomEvent<{ register: (priority: number, handler: () => void) => void }>).detail.register(110, closeRosaceMenu);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('ionBackButton', onBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('ionBackButton', onBack);
    };
  }, [isOpen]);

  return null;
};

export default RosaceMenuHost;
