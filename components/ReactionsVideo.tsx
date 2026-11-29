import { reagirModule } from '@/app/espace/reactions-actions';

// Barre j'aime / je n'aime pas sous la vidéo. Le bouton actif est mis en évidence.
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
  const bouton = (valeur: 1 | -1, libelle: string, nombre: number) => {
    const actif = monVote === valeur;
    return (
      <form action={reagirModule}>
        <input type="hidden" name="module" value={module} />
        <input type="hidden" name="cours" value={cours} />
        <input type="hidden" name="valeur" value={valeur} />
        <button
          type="submit"
          disabled={!acces}
          className={`btn ${actif ? '' : 'ghost'} sm`}
          aria-pressed={actif}
        >
          {libelle} {nombre}
        </button>
      </form>
    );
  };

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {bouton(1, '👍', likes)}
      {bouton(-1, '👎', dislikes)}
    </div>
  );
}
