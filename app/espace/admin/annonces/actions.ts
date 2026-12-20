'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { session } from '@/lib/session';
import { emailActif, envoyerEmail } from '@/lib/emails';

// Publie une annonce et l'envoie par e-mail à tous les membres (si l'interrupteur « annonces » est activé).
export async function publierAnnonce(formData: FormData): Promise<{ ok: boolean; message: string }> {
  const { profil } = await session();
  if (profil?.role !== 'admin') return { ok: false, message: 'Réservé à l\'administrateur.' };
  const titre = String(formData.get('titre') || '').trim().slice(0, 120);
  const message = String(formData.get('message') || '').trim().slice(0, 4000);
  if (!titre || !message) return { ok: false, message: 'Titre et message sont obligatoires.' };

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data: annonce, error } = await db.from('annonces').insert({ titre, message }).select('id').single();
  if (error || !annonce) return { ok: false, message: 'Enregistrement impossible.' };

  if (!(await emailActif('annonces'))) {
    revalidatePath('/espace/admin/annonces');
    return { ok: true, message: 'Annonce enregistrée. Les e-mails sont désactivés : rien n\'a été envoyé.' };
  }

  // Envoi aux membres, par pages de 200. Un échec isolé n'interrompt pas l'envoi.
  let envoyes = 0;
  const html = `<p>Bonjour,</p><p><strong>${titre}</strong></p><p style="white-space:pre-line">${message}</p><p>— Flash Academy</p>`;
  for (let page = 1; page <= 50; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
    const users = data?.users || [];
    for (const u of users) {
      if (!u.email) continue;
      if (await envoyerEmail(u.email, `Flash Academy : ${titre}`, html)) envoyes++;
    }
    if (users.length < 200) break;
  }
  await db.from('annonces').update({ nb_envois: envoyes }).eq('id', annonce.id);
  revalidatePath('/espace/admin/annonces');
  return { ok: true, message: `Annonce envoyée à ${envoyes} membre(s).` };
}
