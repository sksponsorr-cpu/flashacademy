'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';

// J'aime (1) ou je n'aime pas (-1) une vidéo. Cliquer deux fois annule le choix.
export async function reagirModule(formData: FormData) {
  const { user, profil } = await session();
  if (!user || !peutAcceder(profil)) return;

  const module = Number(formData.get('module'));
  const valeur = Number(formData.get('valeur'));
  const cours = String(formData.get('cours') || '');
  if (!module || (valeur !== 1 && valeur !== -1)) return;

  const db = supabaseService();
  const { data: actuel } = await db
    .from('module_reactions')
    .select('valeur')
    .match({ module_id: module, user_id: user.id })
    .maybeSingle();

  if (actuel && actuel.valeur === valeur) {
    await db.from('module_reactions').delete().match({ module_id: module, user_id: user.id });
  } else {
    await db.from('module_reactions').upsert({ module_id: module, user_id: user.id, valeur });
  }

  revalidatePath(`/espace/formations/${cours}`);
}
