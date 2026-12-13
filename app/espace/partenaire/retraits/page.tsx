import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import FormulaireRetrait from '@/components/retraits/FormulaireRetrait';

export const dynamic = 'force-dynamic';

export default async function Retraits() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (!estPartenaire(profil)) redirect('/espace');
  const { data } = await supabase.from('demandes_retrait').select('id, montant_usd, devise, statut, created_at').order('created_at', { ascending: false }).limit(10);
  return <FormulaireRetrait historique={data || []} />;
}
