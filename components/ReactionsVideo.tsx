'use client';

import { reagirModule } from '@/app/espace/reactions-actions';

// Rangée d'actions façon référence : j'aime, je n'aime pas, partager, plus.
// Les votes sont enregistrés exactement comme avant (même action serveur).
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
  const pastille: React.CSSProperties = {
    border: 0,
    background: 'rgba(255,255,255,.08)',
    color: 'inherit',
    height: 38,
    padding: '0 14px',
    borderRadius: 999,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
  };

  const vote = (valeur: 1 | -1, icone: React.ReactNode, nombre: number, label: string) => {
    const actif = monVote === valeur;
    return (
      <form action={reagirModule} style={{ margin: 0 }}>
        <input type="hidden" name="module" value={module} />
        <input type="hidden" name="cours" value={cours} />
        <input type="hidden" name="valeur" value={valeur} />
        <button type="submit" disabled={!acces} aria-pressed={actif} aria-label={label} style={{ ...pastille, background: actif ? 'rgba(255,255,255,.22)' : pastille.background }}>
          {icone} {nombre}
        </button>
      </form>
    );
  };

  const iconeLike = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );
  const iconeDislike = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: 'scaleY(-1)' }}>
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );

  const partager = async () => {
    const lien = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) await navigator.share({ url: lien, title: document.title });
      else await navigator.clipboard.writeText(lien);
    } catch {
      /* partage annulé */
    }
  };

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {vote(1, iconeLike, likes, "J'aime")}
      {vote(-1, iconeDislike, dislikes, "Je n'aime pas")}
      <button type="button" onClick={partager} aria-label="Partager" style={pastille}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 5l7 7-7 7M21 12H4" /></svg>
        Partager
      </button>
      <button type="button" aria-label="Plus d'options" style={{ ...pastille, width: 38, padding: 0, justifyContent: 'center' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
      </button>
    </div>
  );
}
