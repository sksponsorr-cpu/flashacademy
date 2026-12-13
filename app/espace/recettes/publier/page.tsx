import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import FormulaireRecette from '@/components/recettes/FormulaireRecette';

export const dynamic = 'force-dynamic';

export default async function PublierRecette() {
  const { user, profil } = await session();
  if (!user) redirect('/connexion');
  if (!estPartenaire(profil)) redirect('/espace/recettes');
  return <FormulaireRecette userId={user.id} />;
}
