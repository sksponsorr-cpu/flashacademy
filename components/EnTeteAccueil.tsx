'use client';

// L'en-tête du site n'existe que sur la page d'accueil.
// Ailleurs, il disparaît, et un bouton retour permet de revenir en arrière.
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function EnTeteAccueil() {
  const chemin = usePathname();
  const router = useRouter();
  const accueil = chemin === '/';

  useEffect(() => {
    document.body.classList.toggle('hors-accueil', !accueil);
    return () => document.body.classList.remove('hors-accueil');
  }, [accueil]);

  if (accueil) return null;
  return (
    <button type="button" onClick={() => router.back()} aria-label="Retour" className="retour-flottant">‹ Retour</button>
  );
}
