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
  const { data } = await supabase.from('demandes_retrait').select('id, montant_usd, frais_usd, net_usd, statut, created_at').order('created_at', { ascending: false }).limit(10);
  const { data: lignes } = await supabase.from('lignes_commission').select('montant, periodes_commission(cloturee_le)').eq('formateur_id', profil.id);
  const gagne = (lignes || []).filter((l: any) => l.periodes_commission?.cloturee_le).reduce((s: number, l: any) => s + Number(l.montant || 0), 0);
  const retire = (data || []).filter((d: any) => d.statut !== 'refuse').reduce((s: number, d: any) => s + Number(d.montant_usd || 0), 0);
  const solde = Math.round((gagne - retire) * 100) / 100;
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Retraits</p>
        <h1 style={{ margin: '4px 0 6px' }}>Retirer mes gains</h1>
        <p className="muted" style={{ margin: 0 }}>Mobile money uniquement. Minimum 5 $, maximum 1 000 $. Frais de 2 %. Traitement sous 24 heures.</p>
      </div>
      <FormulaireRetrait historique={(data || []) as any[]} solde={solde} />
    </div>
  );
}
