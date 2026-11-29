import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { routeForUrl } from '../utils/deepLinks';

/** Ouvre la bonne page quand l'app est lancée (ou ramenée au premier plan) par un lien. */
const DeepLinks: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // Au lancement à froid, le même lien peut arriver deux fois (getLaunchUrl et appUrlOpen).
    let last = { url: '', at: 0 };
    const open = (url: string | undefined) => {
      const route = url ? routeForUrl(url) : null;
      if (!route || !url) return;
      if (url === last.url && Date.now() - last.at < 3000) return;
      last = { url, at: Date.now() };
      navigate(route);
    };
    void App.getLaunchUrl()
      .then((res) => open(res?.url))
      .catch(() => {});
    const sub = App.addListener('appUrlOpen', (e) => open(e.url));
    return () => {
      void sub.then((h) => h.remove());
    };
  }, [navigate]);

  return null;
};

export default DeepLinks;
