'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';

const MAX_CARACTERES = 5000;

// Enregistre (ou efface) la note personnelle de la personne connectée pour un module.
export async function sauverNoteModule(formData: FormData) {
  const { supabase, profil } = await session();

  const moduleId = Number(String(formData.get('module_id') ?? ''));
  if (!Number.isInteger(moduleId) || moduleId <= 0) {
    throw new Error('Module invalide.');
  }

  const contenu = String(formData.get('contenu') ?? '').slice(0, MAX_CARACTERES);

  const { error } = await supabase
    .from('notes_modules')
    .upsert(
      { user_id: profil.id, module_id: moduleId, contenu, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,module_id' }
    );

  if (error) throw new Error('Enregistrement de la note impossible.');

  revalidatePath('/espace/formations');
}
