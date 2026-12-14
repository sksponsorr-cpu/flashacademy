'use client';

// L'en-tête du site n'existe que sur la page d'accueil. Ailleurs, la barre du bas assure la navigation.
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function EnTeteAccueil() {
  const chemin = usePathname();
  // Accueil des membres (/espace) et accueil du site (/) gardent l'en-tête.
  const accueil = chemin === '/' || chemin === '/espace';
  useEffect(() => {
    document.body.classList.toggle('hors-accueil', !accueil);
    return () => document.body.classList.remove('hors-accueil');
  }, [accueil]);
  return null;
}
