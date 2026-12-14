'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';

// Réponse du formateur à un commentaire de l'un de SES modules.
// La propriété de la formation est vérifiée ici, côté serveur, avant l'écriture.
export async function repondreFormateur(formData: FormData) {
  const { user, profil } = await session();
  if (!user || !estPartenaire(profil)) return { ok: false, message: 'Réservé aux formateurs.' };

  const module = Number(String(formData.get('module') ?? ''));
  const parent = String(formData.get('parent') ?? '');
  const contenu = String(formData.get('contenu') ?? '').trim().slice(0, 1000);
  if (!Number.isInteger(module) || module <= 0 || !parent || !contenu) return { ok: false, message: 'Réponse incomplète.' };

  const db = supabaseService();

  const { data: mod } = await db.from('modules').select('id, course_id').eq('id', module).maybeSingle();
  if (!mod) return { ok: false, message: 'Module introuvable.' };
  const { data: cours } = await db.from('courses').select('id').eq('id', mod.course_id).eq('partner_id', user.id).maybeSingle();
  if (!cours) return { ok: false, message: 'Ce module ne vous appartient pas.' };

  const { data: parentRow } = await db
    .from('commentaires_module')
    .select('id, module_id, parent_id')
    .eq('id', parent)
    .maybeSingle();
  if (!parentRow || Number(parentRow.module_id) !== module || parentRow.parent_id) {
    return { ok: false, message: 'Commentaire introuvable.' };
  }

  const { error } = await db.from('commentaires_module').insert({
    module_id: module,
    user_id: user.id,
    contenu,
    parent_id: parent,
  });
  if (error) return { ok: false, message: 'Réponse impossible.' };

  revalidatePath('/espace/partenaire/commentaires');
  revalidatePath(`/espace/formations/${mod.course_id}`);
  return { ok: true };
}
