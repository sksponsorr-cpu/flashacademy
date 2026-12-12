'use client';

// Bouton d'envoi qui réagit immédiatement : il change d'aspect dès le clic, sans attendre le serveur.
import { useFormStatus } from 'react-dom';

export default function BoutonEnvoi({ children, enCours = 'Envoi…', className = 'btn', style }: { children: React.ReactNode; enCours?: string; className?: string; style?: React.CSSProperties }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending} style={{ ...style, opacity: pending ? 0.7 : 1, transition: 'opacity .2s, transform .15s' }}>
      {pending ? enCours : children}
    </button>
  );
}
