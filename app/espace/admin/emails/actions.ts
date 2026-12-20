'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { session } from '@/lib/session';
import { envoyerEmailInvitation } from '@/lib/emails';

// Active ou désactive un interrupteur d'e-mail (administrateur uniquement).
export async function basculerReglage(formData: FormData) {
  const { profil } = await session();
  if (profil?.role !== 'admin') return;
  const cle = String(formData.get('cle') || '');
  const actif = String(formData.get('actif')) === 'true';
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  await db.from('reglages_emails').update({ actif: !actif }).eq('cle', cle);
  revalidatePath('/espace/admin/emails');
}

// Envoie une invitation au programme partenaire à une adresse (si l'interrupteur « partenariat » est activé).
export async function inviterPartenaire(formData: FormData) {
  const { profil } = await session();
  if (profil?.role !== 'admin') return;
  const adresse = String(formData.get('adresse') || '').trim();
  if (!adresse.includes('@')) return;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data } = await db.from('reglages_emails').select('actif').eq('cle', 'partenariat').maybeSingle();
  if (data?.actif === true) await envoyerEmailInvitation(adresse);
  revalidatePath('/espace/admin/emails');
}
