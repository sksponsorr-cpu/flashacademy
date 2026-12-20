'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { createClient } from '@supabase/supabase-js';
import { emailActif, emailDuMembre, envoyerEmail } from '@/lib/emails';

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

// Réponse de l'administrateur : enregistrée, puis envoyée par e-mail si l'interrupteur « support » est activé.
export async function repondreSupport(formData: FormData) {
  const { profil } = await session();
  if (profil?.role !== 'admin') return;
  const id = String(formData.get('id') || '');
  const reponse = String(formData.get('reponse') || '').trim().slice(0, 4000);
  if (!id || !reponse) return;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: msg } = await db.from('support_messages').update({ reponse, reponse_at: new Date().toISOString(), traite: true }).eq('id', id).select('auteur_id, sujet').maybeSingle();
  if (msg?.auteur_id && (await emailActif('support'))) {
    const adresse = await emailDuMembre(msg.auteur_id);
    if (adresse) {
      const html = `<p>Bonjour,</p><p>Le support de Flash Academy a répondu à ton message « ${msg.sujet} » :</p><p style="white-space:pre-line">${reponse}</p><p>— Flash Academy</p>`;
      await envoyerEmail(adresse, 'Réponse du support Flash Academy', html);
    }
  }
  revalidatePath('/espace/admin/support');
}
