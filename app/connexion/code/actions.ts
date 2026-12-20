'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { envoyerCodeVerification, verifierCodeSaisi } from '@/lib/codes';

export async function verifierCodeConnexion(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/connexion');
  const resultat = await verifierCodeSaisi(user.id, String(formData.get('code') || ''));
  if (resultat === 'ok') redirect('/espace');
  redirect(`/connexion/code?erreur=${resultat}`);
}

export async function renvoyerCodeConnexion() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/connexion');
  await envoyerCodeVerification(user.id);
  redirect('/connexion/code?renvoye=1');
}
