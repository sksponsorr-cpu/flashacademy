'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';

// Supprime une recette : seulement son auteur ou l'administrateur (vérifié aussi par la base).
export async function supprimerRecette(formData: FormData) {
  const { supabase, user } = await session();
  if (!user) return;
  const id = Number(String(formData.get('id') ?? ''));
  if (!Number.isInteger(id) || id <= 0) return;
  const { error } = await supabase.from('recettes').delete().eq('id', id);
  if (error) throw new Error('Suppression impossible.');
  revalidatePath('/espace/recettes/videos');
  revalidatePath('/espace/membres');
}
