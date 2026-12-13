'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';

// Envoi d'un message au support : visible dans le bureau administrateur.
export async function envoyerSupport(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const { supabase, user } = await session();
  if (!user) return { ok: false, message: 'Connecte-toi pour écrire au support.' };
  const sujet = String(formData.get('sujet') || '').trim().slice(0, 120);
  const message = String(formData.get('message') || '').trim().slice(0, 2000);
  if (!sujet || !message) return { ok: false, message: 'Indique un sujet et un message.' };
  const { error } = await supabase.from('support_messages').insert({ auteur_id: user.id, sujet, message });
  if (error) return { ok: false, message: 'Envoi impossible : ' + error.message };
  revalidatePath('/espace/admin/support');
  return { ok: true };
}

// Marquer un message comme traité (administrateur).
export async function marquerTraite(formData: FormData) {
  const { supabase, profil } = await session();
  if (profil?.role !== 'admin') return;
  await supabase.from('support_messages').update({ traite: true }).eq('id', String(formData.get('id') || ''));
  revalidatePath('/espace/admin/support');
}
