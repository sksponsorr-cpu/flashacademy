'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { peutAcceder, estAdmin } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { peutCommenterModule } from '@/lib/commentaires-acces';

const CONTENU_MAX = 1000;

// Réponse à un commentaire de premier niveau, toujours rattachée au même module.
export async function repondreCommentaire(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user) return;

  const module = Number(formData.get('module'));
  const parent = String(formData.get('parent') || '');
  const cours = String(formData.get('cours') || '');
  const contenu = String(formData.get('contenu') || '').trim().slice(0, CONTENU_MAX);
  if (!module || !parent || !contenu) return;
  if (!(await peutCommenterModule(supabase, module, profil))) return;

  // Le commentaire parent doit exister, être sur CE module, et être de premier niveau.
  const { data: parentRow } = await supabase
    .from('commentaires_module')
    .select('id,module_id,parent_id')
    .eq('id', parent)
    .maybeSingle();
  if (!parentRow || Number(parentRow.module_id) !== module || parentRow.parent_id) return;

  const { error } = await supabase.from('commentaires_module').insert({
    module_id: module,
    user_id: user.id,
    contenu,
    parent_id: parent,
  });
  if (error) throw new Error('Réponse impossible : ' + error.message);

  revalidatePath(`/espace/formations/${cours}`);
}

// Modifier : seul l'auteur peut changer son texte.
export async function modifierCommentaire(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || !peutAcceder(profil)) return;

  const id = String(formData.get('id') || '');
  const cours = String(formData.get('cours') || '');
  const contenu = String(formData.get('contenu') || '').trim().slice(0, CONTENU_MAX);
  if (!id || !contenu) return;

  const { data: c } = await supabase
    .from('commentaires_module')
    .select('user_id')
    .eq('id', id)
    .maybeSingle();
  if (!c || c.user_id !== user.id) return;

  const { error } = await supabase
    .from('commentaires_module')
    .update({ contenu })
    .eq('id', id);
  if (error) throw new Error('Modification impossible : ' + error.message);

  revalidatePath(`/espace/formations/${cours}`);
}

// Supprimer : l'auteur peut supprimer son commentaire, l'administrateur peut modérer.
// Les réponses et les j'aime disparaissent avec (ON DELETE CASCADE dans schema.sql).
export async function supprimerCommentaire(formData: FormData) {
  const { supabase, user, profil } = await session();
  if (!user || !peutAcceder(profil)) return;

  const id = String(formData.get('id') || '');
  const cours = String(formData.get('cours') || '');
  if (!id) return;

  const { data: c } = await supabase
    .from('commentaires_module')
    .select('user_id')
    .eq('id', id)
    .maybeSingle();
  if (!c) return;
  if (c.user_id !== user.id && !estAdmin(profil)) return;

  const { error } = await supabase.from('commentaires_module').delete().eq('id', id);
  if (error) throw new Error('Suppression impossible : ' + error.message);

  revalidatePath(`/espace/formations/${cours}`);
}

// J'aime / je n'aime plus. Renvoie le nouvel état pour une mise à jour instantanée côté navigateur.
export async function basculerLike(comment: string, cours: string, aimeActuel: boolean) {
  const { supabase, user, profil } = await session();
  if (!user) return { ok: false as const, aime: aimeActuel, total: 0 };

  const id = String(comment || '');
  if (!id) return { ok: false as const, aime: aimeActuel, total: 0 };

  const { data: c } = await supabase.from('commentaires_module').select('module_id').eq('id', id).maybeSingle();
  if (!c || !(await peutCommenterModule(supabase, Number(c.module_id), profil))) {
    return { ok: false as const, aime: aimeActuel, total: 0 };
  }

  const db = supabaseService();
  let ok: boolean;
  if (aimeActuel) {
    const { error } = await db.from('comment_likes').delete().match({ comment_id: id, user_id: user.id });
    ok = !error;
  } else {
    const { error } = await db.from('comment_likes').insert({ comment_id: id, user_id: user.id });
    ok = !error;
  }

  const { count } = await db.from('comment_likes').select('user_id', { count: 'exact', head: true }).eq('comment_id', id);
  void cours;
  return { ok, aime: ok ? !aimeActuel : aimeActuel, total: count ?? 0 };
}
