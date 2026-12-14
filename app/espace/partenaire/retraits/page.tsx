import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import FormulaireRetrait from '@/components/retraits/FormulaireRetrait';

export const dynamic = 'force-dynamic';

// Retraits : demande étape par étape, et historique des demandes.
export default async function Retraits() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (!estPartenaire(profil)) redirect('/espace');
  const { data } = await supabase.from('demandes_retrait').select('id, montant_usd, devise, statut, created_at').order('created_at', { ascending: false }).limit(10);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Retraits</p>
        <h1 style={{ margin: '4px 0 6px' }}>Retirer mes gains</h1>
        <p className="muted" style={{ margin: 0 }}>Minimum 5 $. Traitement sous 24 heures.</p>
      </div>
      <FormulaireRetrait historique={data || []} />
    </div>
  );
}
