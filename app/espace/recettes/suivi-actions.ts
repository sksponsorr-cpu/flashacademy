'use server';

import { session } from '@/lib/session';

// S'abonner à un formateur : bascule l'abonnement et renvoie le nouvel état.
export async function basculerAbonnement(suiviId: string, actuel: boolean) {
  const { supabase, user } = await session();
  if (!user || user.id === suiviId) return { ok: false, abonne: actuel };
  const { error } = actuel
    ? await supabase.from('abonnements').delete().match({ abonne_id: user.id, suivi_id: suiviId })
    : await supabase.from('abonnements').insert({ abonne_id: user.id, suivi_id: suiviId });
  return { ok: !error, abonne: error ? actuel : !actuel };
}

// Favori d'une recette : bascule et renvoie le nouvel état.
export async function basculerFavori(recetteId: number, actuel: boolean) {
  const { supabase, user } = await session();
  if (!user) return { ok: false, favori: actuel };
  const id = Number(recetteId);
  const { error } = actuel
    ? await supabase.from('recette_favoris').delete().match({ recette_id: id, user_id: user.id })
    : await supabase.from('recette_favoris').insert({ recette_id: id, user_id: user.id });
  return { ok: !error, favori: error ? actuel : !actuel };
}
