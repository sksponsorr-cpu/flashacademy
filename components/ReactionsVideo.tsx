'use client';

import { reagirModule } from '@/app/espace/reactions-actions';

// Rangée d'actions d'une formation payante : j'aime, je n'aime pas, plus. Pas de partage.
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
  // Style de la référence : icônes sans fond, trait fin, compteur à côté du pouce.
  const styleBouton: React.CSSProperties = { border: 0, background: 'transparent', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6, padding: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 };

  const vote = (valeur: 1 | -1, icone: React.ReactNode, nombre: number, label: string) => {
    const actif = monVote === valeur;
    return (
      <form action={reagirModule} style={{ margin: 0 }}>
        <input type="hidden" name="module" value={module} />
        <input type="hidden" name="cours" value={cours} />
        <input type="hidden" name="valeur" value={valeur} />
        <button type="submit" disabled={!acces} aria-pressed={actif} aria-label={label} style={{ ...styleBouton, opacity: actif ? 1 : 0.85 }}>
          {icone} {nombre}
        </button>
      </form>
    );
  };

  const iconeLike = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );
  const iconeDislike = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: 'scaleY(-1)' }}>
      <path d="M7 10v11H3V10h4zm0 0 4-7a2 2 0 0 1 2 2v3h6.4a2 2 0 0 1 2 2.3l-1.3 7.4A2 2 0 0 1 17.1 21H7" />
    </svg>
  );


  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
      {vote(1, iconeLike, likes, "J'aime")}
      {vote(-1, iconeDislike, dislikes, "Je n'aime pas")}
      <button type="button" aria-label="Plus d'options" style={styleBouton}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
      </button>
    </div>
  );
}
