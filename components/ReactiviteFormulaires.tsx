'use client';

// Réactivité globale : dès qu'un formulaire est envoyé, son bouton se met en attente
// immédiatement (sans attendre le serveur), pour éviter les doubles envois et montrer que c'est pris en compte.
import { useEffect } from 'react';

export default function ReactiviteFormulaires() {
  useEffect(() => {
    const quand = (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (!form || form.tagName !== 'FORM') return;
      const submitter = (e as SubmitEvent).submitter as HTMLButtonElement | null;
      const bouton = submitter && submitter.tagName === 'BUTTON' ? submitter : (form.querySelector('button[type="submit"], button:not([type])') as HTMLButtonElement | null);
      if (!bouton || bouton.dataset.attente === '1') return;
      bouton.dataset.attente = '1';
      bouton.setAttribute('aria-busy', 'true');
      bouton.style.opacity = '0.6';
      bouton.style.pointerEvents = 'none';
      // Sécurité : si la page ne change pas, le bouton redevient disponible après 10 secondes.
      window.setTimeout(() => {
        bouton.dataset.attente = '';
        bouton.removeAttribute('aria-busy');
        bouton.style.opacity = '';
        bouton.style.pointerEvents = '';
      }, 10000);
    };
    document.addEventListener('submit', quand, true);
    return () => document.removeEventListener('submit', quand, true);
  }, []);
  return null;
}
