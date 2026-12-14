'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';

// Enregistre un avis (étape 3 ou 4). Les champs sont facultatifs : une réponse vide compte comme « ignoré ».
export async function enregistrerAvis(formData: FormData) {
  const { supabase, user } = await session();
  if (!user) return { ok: false, message: 'Connecte-toi pour donner ton avis.' };

  const courseId = Number(String(formData.get('cours') ?? ''));
  const etape = Number(String(formData.get('etape') ?? ''));
  if (!Number.isInteger(courseId) || courseId <= 0) return { ok: false, message: 'Formation invalide.' };
  if (etape !== 3 && etape !== 4) return { ok: false, message: 'Étape invalide.' };

  const etoilesBrut = Number(String(formData.get('etoiles') ?? ''));
  const etoiles = Number.isInteger(etoilesBrut) && etoilesBrut >= 1 && etoilesBrut <= 5 ? etoilesBrut : null;
  const commentaire = String(formData.get('commentaire') ?? '').trim().slice(0, 500) || null;
  const avisVideo = String(formData.get('avis_video') ?? '').trim().slice(0, 500) || null;

  const { error } = await supabase
    .from('avis_formations')
    .upsert(
      { course_id: courseId, user_id: user.id, etape, etoiles, commentaire, avis_video: avisVideo },
      { onConflict: 'course_id,user_id,etape' }
    );
  if (error) return { ok: false, message: 'Enregistrement impossible.' };

  revalidatePath(`/espace/formations/${courseId}`);
  return { ok: true };
}

// « Ignorer » : on marque l'étape comme vue sans note, pour ne pas la reposer.
export async function ignorerAvis(formData: FormData) {
  const fd = new FormData();
  fd.set('cours', String(formData.get('cours') ?? ''));
  fd.set('etape', String(formData.get('etape') ?? ''));
  return enregistrerAvis(fd);
}
