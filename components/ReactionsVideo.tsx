'use client';

import { useState, useTransition } from 'react';
import { reagirModule } from '@/app/espace/reactions-actions';

// J'aime / Je n'aime pas : le compteur change tout de suite, le serveur enregistre en arrière-plan.
export default function ReactionsVideo({
  module,
  cours,
  likes,
  dislikes,
  monVote,
  acces,
}: {
  module: number;
  cours: string;
  likes: number;
  dislikes: number;
  monVote: 1 | -1 | 0;
  acces: boolean;
}) {
  const [etat, setEtat] = useState({ likes, dislikes, mon: monVote });
  const [, demarrer] = useTransition();

  const styleBouton: React.CSSProperties = { border: 0, background: 'transparent', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6, padding: 6, cursor: acces ? 'pointer' : 'default', fontSize: 13, fontWeight: 600 };

  const voter = (valeur: 1 | -1) => {
    if (!acces) return;
    const avant = etat;
    // Changement immédiat : on retire l'ancien vote, on applique le nouveau.
    let l = avant.likes, d = avant.dislikes;
    if (avant.mon === 1) l -= 1;
    if (avant.mon === -1) d -= 1;
    const nouveau: 1 | -1 | 0 = avant.mon === valeur ? 0 : valeur;
    if (nouveau === 1) l += 1;
    if (nouveau === -1) d += 1;
    setEtat({ likes: l, dislikes: d, mon: nouveau });
    const fd = new FormData();
    fd.set('module', String(module));
    fd.set('cours', cours);
    fd.set('valeur', String(valeur));
    demarrer(async () => {
      try { await reagirModule(fd); } catch { setEtat(avant); }
    });
  };

  const iconeLike = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );
  const iconeDislike = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: 'scaleY(-1)' }}>
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );

  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'flex-end' }}>
      <button type="button" onClick={() => voter(1)} aria-pressed={etat.mon === 1} aria-label="J'aime" style={{ ...styleBouton, opacity: etat.mon === 1 ? 1 : 0.85 }}>
        {iconeLike} {etat.likes}
      </button>
      <button type="button" onClick={() => voter(-1)} aria-pressed={etat.mon === -1} aria-label="Je n'aime pas" style={{ ...styleBouton, opacity: etat.mon === -1 ? 1 : 0.85 }}>
        {iconeDislike} {etat.dislikes}
      </button>
    </div>
  );
}
