'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';

// Ajoute ou retire une formation des favoris de la personne connectée.
// L'identité vient de la session côté serveur, jamais du formulaire.
export async function basculerFavori(formData: FormData) {
  const { supabase, profil } = await session();

  const courseId = Number(String(formData.get('course_id') ?? ''));
  if (!Number.isInteger(courseId) || courseId <= 0) {
    throw new Error('Formation invalide.');
  }

  const { data: existant } = await supabase
    .from('favoris')
    .select('course_id')
    .match({ user_id: profil.id, course_id: courseId })
    .maybeSingle();

  if (existant) {
    const { error } = await supabase
      .from('favoris')
      .delete()
      .match({ user_id: profil.id, course_id: courseId });
    if (error) throw new Error('Retrait des favoris impossible.');
  } else {
    const { error } = await supabase
      .from('favoris')
      .insert({ user_id: profil.id, course_id: courseId });
    if (error) throw new Error('Ajout aux favoris impossible.');
  }

  revalidatePath(`/espace/formations/${courseId}`);
  revalidatePath('/espace/favoris');
}
