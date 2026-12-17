'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';

// Modifie le titre et la description d'une recette : seulement son auteur ou l'administrateur.
export async function modifierRecette(formData: FormData) {
  const { supabase, user } = await session();
  if (!user) return;
  const id = Number(String(formData.get('id') ?? ''));
  if (!Number.isInteger(id) || id <= 0) return;
  const titre = String(formData.get('titre') ?? '').trim().slice(0, 120);
  const description = String(formData.get('description') ?? '').trim().slice(0, 2000);
  if (!titre) return;
  // Prix en francs CFA : 0 = gratuite, sinon recette payante.
  const prix = Math.max(0, Math.min(10000000, Math.round(Number(String(formData.get('prix') ?? '0').replace(/\s/g, '')) || 0)));
  const { error } = await supabase.from('recettes').update({ titre, description: description || null, prix }).eq('id', id);
  if (error) throw new Error('Modification impossible.');
  revalidatePath('/espace/membres');
  revalidatePath('/espace/recettes/videos');
}

// Compte une vue quand une vidéo commence à être lue.
export async function enregistrerVue(recetteId: number) {
  const { user } = await session();
  const id = Number(recetteId);
  if (!user || !Number.isInteger(id) || id <= 0) return { ok: false };
  // La table n'expose pas de lecture publique : vérification côté serveur avec le client service.
  const db = supabaseService();
  const depuis = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: deja, error: lectureErreur } = await db
    .from('recette_vues').select('id').eq('recette_id', id).eq('user_id', user.id).gte('created_at', depuis).limit(1).maybeSingle();
  if (lectureErreur) return { ok: false };
  if (deja) return { ok: true, dejaComptabilisee: true };
  const { error } = await db.from('recette_vues').insert({ recette_id: id, user_id: user.id });
  return { ok: !error };
}
