'use client';

import { useState, useTransition } from 'react';
import { reagirModule } from '@/app/espace/reactions-actions';

// Boutons J'aime / Je n'aime pas façon YouTube mobile :
// icônes épurées sans contour ni bulle, posées directement sur le fond.
// Le compteur reste affiché dans la ligne de métadonnées au-dessus (« X "J'aime" »).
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

  const voter = (valeur: 1 | -1) => {
    if (!acces) return;
    const avant = etat;
    let l = avant.likes;
    let d = avant.dislikes;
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
      try {
        await reagirModule(fd);
      } catch {
        setEtat(avant);
      }
    });
  };

  return (
    <div className="yt-icon-group" role="group" aria-label="Réactions sur ce module">
      <button
        type="button"
        onClick={() => voter(1)}
        aria-pressed={etat.mon === 1}
        aria-label={`J'aime (${etat.likes})`}
        title={`J'aime (${etat.likes})`}
        className={`yt-icon-btn ${etat.mon === 1 ? 'active' : ''}`}
        disabled={!acces}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill={etat.mon === 1 ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
          <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => voter(-1)}
        aria-pressed={etat.mon === -1}
        aria-label="Je n'aime pas"
        title="Je n'aime pas"
        className={`yt-icon-btn ${etat.mon === -1 ? 'active' : ''}`}
        disabled={!acces}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill={etat.mon === -1 ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" />
          <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
        </svg>
      </button>
    </div>
  );
}
