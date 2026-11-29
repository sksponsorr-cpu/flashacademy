'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';

// J'aime (1) ou je n'aime pas (-1) une vidéo. Cliquer deux fois annule le choix.
export async function reagirModule(formData: FormData) {
  const { user, profil } = await session();
  if (!user) throw new Error('Réaction impossible : session non reconnue, reconnectez-vous.');
  if (!peutAcceder(profil)) throw new Error('Réaction impossible : abonnement requis.');

  const module = Number(formData.get('module'));
  const valeur = Number(formData.get('valeur'));
  const cours = String(formData.get('cours') || '');
  if (!module || (valeur !== 1 && valeur !== -1)) throw new Error('Réaction impossible : données invalides (module ' + module + ', valeur ' + valeur + ').');

  const db = supabaseService();
  const { data: actuel } = await db
    .from('module_reactions')
    .select('valeur')
    .match({ module_id: module, user_id: user.id })
    .maybeSingle();

  // Les erreurs sont remontées (et visibles dans les logs Vercel) au lieu d'être ignorées.
  if (actuel && actuel.valeur === valeur) {
    const { error } = await db.from('module_reactions').delete().match({ module_id: module, user_id: user.id });
    if (error) throw new Error('Réaction impossible : ' + error.message);
  } else {
    const { error } = await db.from('module_reactions').upsert({ module_id: module, user_id: user.id, valeur });
    if (error) throw new Error('Réaction impossible : ' + error.message);
  }

  revalidatePath(`/espace/formations/${cours}`);
}
