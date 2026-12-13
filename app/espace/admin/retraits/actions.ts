'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';

// Traitement d'un retrait par l'administrateur, après paiement effectué à la main.
export async function traiterRetrait(formData: FormData) {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) return;
  const id = String(formData.get('id') || '');
  const statut = String(formData.get('statut') || '');
  if (!id || !['paye', 'refuse'].includes(statut)) return;
  await supabase.from('demandes_retrait').update({ statut }).eq('id', id).eq('statut', 'attente');
  revalidatePath('/espace/admin/retraits');
}
