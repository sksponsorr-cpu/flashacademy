import { basculerAbonnement } from '@/app/espace/abonnements-actions';

// Bouton « S'abonner » du formateur, avec le nombre d'abonnés.
export default function BoutonAbonnement({
  formateur,
  cours,
  nombre,
  moi,
  connecte,
  estSoi = false,
}: {
  formateur: string;
  cours: string;
  nombre: number;
  moi: boolean;
  connecte: boolean;
  estSoi?: boolean;
}) {
  return (
    <form action={basculerAbonnement}>
      <input type="hidden" name="formateur" value={formateur} />
      <input type="hidden" name="cours" value={cours} />
      <button
        type="submit"
        disabled={!connecte || estSoi}
        title={estSoi ? 'Vous êtes le formateur de cette formation' : undefined}
        style={{
          border: 0,
          borderRadius: 999,
          padding: '9px 18px',
          fontWeight: 700,
          fontSize: 14,
          cursor: !connecte || estSoi ? 'default' : 'pointer',
          background: moi ? 'rgba(255,255,255,.14)' : '#fff',
          color: moi ? 'inherit' : '#0f0f0f',
          opacity: !connecte && !moi ? 0.6 : 1,
        }}
      >
        {estSoi ? 'Votre profil' : moi ? 'Abonné' : "S'abonner"}
      </button>
    </form>
  );
}
