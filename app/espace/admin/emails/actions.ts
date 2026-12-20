'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { session } from '@/lib/session';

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
