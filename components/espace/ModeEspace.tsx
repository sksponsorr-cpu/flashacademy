'use client';

// Active le mode « espace » : l'en-tête et la barre du bas du site sont masqués,
// et l'espace affiche son propre menu et un bouton retour.
import { useEffect } from 'react';

export default function ModeEspace() {
  useEffect(() => {
    document.body.classList.add('mode-espace');
    return () => document.body.classList.remove('mode-espace');
  }, []);
  return null;
}
