'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';

export async function repondreCommentaire(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || !peutAcceder(profil)) return;

  const module = Number(formData.get('module'));
  const parent = String(formData.get('parent') || '');
  const cours = String(formData.get('cours') || '');
  const contenu = String(formData.get('contenu') || '').trim().slice(0, 1000);
  if (!module || !parent || !contenu) return;

  await supabase.from('commentaires_module').insert({
    module_id: module,
    user_id: user.id,
    contenu,
    parent_id: parent,
  });

  revalidatePath(`/espace/formations/${cours}`);
}

export async function basculerLike(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || !peutAcceder(profil)) return;

  const comment = String(formData.get('comment') || '');
  const cours = String(formData.get('cours') || '');
  if (!comment) return;

  // Droits vérifiés ci-dessus : l'écriture passe par le client serveur.
  const db = supabaseService();
  const { data: existant } = await db
    .from('comment_likes')
    .select('comment_id')
    .match({ comment_id: comment, user_id: user.id })
    .maybeSingle();

  if (existant) {
    await db.from('comment_likes').delete().match({ comment_id: comment, user_id: user.id });
  } else {
    await db.from('comment_likes').insert({ comment_id: comment, user_id: user.id });
  }

  revalidatePath(`/espace/formations/${cours}`);
}
