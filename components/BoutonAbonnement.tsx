import { basculerAbonnement } from '@/app/espace/abonnements-actions';

// Bouton « S'abonner » du formateur, avec le nombre d'abonnés.
export default function BoutonAbonnement({
  formateur,
  cours,
  nombre,
  moi,
  connecte,
}: {
  formateur: string;
  cours: string;
  nombre: number;
  moi: boolean;
  connecte: boolean;
}) {
  return (
    <form action={basculerAbonnement}>
      <input type="hidden" name="formateur" value={formateur} />
      <input type="hidden" name="cours" value={cours} />
      <button type="submit" className={`btn ${moi ? 'ghost' : ''} sm`} disabled={!connecte}>
        {moi ? 'Abonné ✓' : "S'abonner"} · {nombre}
      </button>
    </form>
  );
}
