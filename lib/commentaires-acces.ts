// Droit de commenter et d'aimer : les membres connectés peuvent commenter les modules gratuits,
// les abonnés peuvent commenter tous les modules. Le serveur revérifie toujours.
import { peutAcceder } from '@/lib/access';

export async function peutCommenterModule(supabase: any, moduleId: number, profil: any): Promise<boolean> {
  if (peutAcceder(profil)) return true;
  const { data } = await supabase.from('modules').select('gratuit').eq('id', moduleId).maybeSingle();
  return data?.gratuit === true;
}
