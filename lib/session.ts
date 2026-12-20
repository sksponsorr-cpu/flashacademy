import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { emailActif } from '@/lib/emails';

// Retourne la connexion, la personne connectée et son profil.
// cache() : une même requête ne refait pas l'appel d'authentification (layout + page).
export const session = cache(async () => {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/connexion');
  let { data: profil } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (!profil) {
    // Compte créé sans ligne de profil : on la crée pour que la page profil existe.
    await supabase.from('profiles').upsert(
      { id: user.id, name: (user.user_metadata?.name as string) || 'Membre' },
      { onConflict: 'id', ignoreDuplicates: true }
    );
    ({ data: profil } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle());
  }
  // Code de vérification : si l'interrupteur est activé et que le code n'a pas été validé, on bloque l'espace.
  if (profil && profil.code_verifie === false && (await emailActif('code_connexion'))) redirect('/connexion/code');
  return { supabase, user, profil: profil as any };
});
