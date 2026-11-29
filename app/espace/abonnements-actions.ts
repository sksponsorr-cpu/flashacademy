'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';

// S'abonner ou se désabonner d'un formateur.
export async function basculerAbonnement(formData: FormData) {
  const { user } = await session();
  if (!user) return;

  const formateur = String(formData.get('formateur') || '');
  const cours = String(formData.get('cours') || '');
  if (!formateur || formateur === user.id) return;

  const db = supabaseService();
  const { data: existant } = await db
    .from('abonnements_formateurs')
    .select('follower_id')
    .match({ follower_id: user.id, formateur_id: formateur })
    .maybeSingle();

  if (existant) {
    await db.from('abonnements_formateurs').delete().match({ follower_id: user.id, formateur_id: formateur });
  } else {
    await db.from('abonnements_formateurs').insert({ follower_id: user.id, formateur_id: formateur });
  }

  revalidatePath(`/espace/formations/${cours}`);
}
