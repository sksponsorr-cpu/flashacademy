'use server';

import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';

// Enregistre des secondes regardées. Le serveur plafonne les valeurs : le navigateur ne décide pas du total.
export async function enregistrerVisionnage(moduleId: number, courseId: number, secondes: number) {
  const { supabase, user, profil } = await session();
  if (!user || !peutAcceder(profil)) return { ok: false as const };

  const s = Math.max(0, Math.min(60, Math.floor(Number(secondes) || 0)));
  if (s === 0) return { ok: true as const };

  // Une seule écriture toutes les 20 secondes par membre et par module (anti-triche simple).
  const { data: dernier } = await supabase
    .from('visionnages')
    .select('created_at')
    .eq('user_id', user.id)
    .eq('module_id', moduleId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (dernier && Date.now() - new Date(dernier.created_at).getTime() < 20_000) {
    return { ok: false as const };
  }

  const { error } = await supabase.from('visionnages').insert({
    user_id: user.id,
    module_id: moduleId,
    course_id: courseId,
    secondes: s,
  });
  return { ok: !error };
}
