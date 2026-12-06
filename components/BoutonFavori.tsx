import { basculerFavori } from '@/app/espace/favoris-actions';

// Bouton ♡ / ♥ : formulaire serveur, fonctionne sans JavaScript côté client.
export default function BoutonFavori({ courseId, favori }: { courseId: number; favori: boolean }) {
  return (
    <form action={basculerFavori}>
      <input type="hidden" name="course_id" value={courseId} />
      <button className={favori ? 'btn sm' : 'btn ghost sm'} type="submit" aria-pressed={favori}>
        {favori ? '♥ Dans mes favoris' : '♡ Ajouter aux favoris'}
      </button>
    </form>
  );
}
