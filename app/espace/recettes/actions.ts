'use server';

import { revalidatePath } from 'next/cache';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';

// Publication d'une recette : seuls les partenaires et l'administrateur peuvent publier.
// Le fichier est déjà dans l'espace privé de la personne ; on enregistre seulement la recette.
export async function publierRecette(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  try {
    const { supabase, user, profil } = await session();
    if (!user || !estPartenaire(profil)) return { ok: false, message: 'Réservé aux formateurs partenaires.' };

    const titre = String(formData.get('titre') || '').trim().slice(0, 120);
    const description = String(formData.get('description') || '').trim().slice(0, 500);
    const type = String(formData.get('type') || '');
    const fichier = String(formData.get('fichier') || '');
    const duree = Number(formData.get('duree') || 0);
    const prix = Math.max(0, Math.min(10000000, Math.round(Number(String(formData.get('prix') || '0').replace(/\s/g, '')) || 0)));
    const miniature = String(formData.get('miniature') || '');
    const liens = String(formData.get('liens') || '').split('\n').map((l) => l.trim()).filter((l) => l.startsWith('https://')).slice(0, 5);

    if (!titre) return { ok: false, message: 'Ajoute un titre.' };
    if (!['video', 'pdf', 'texte'].includes(type)) return { ok: false, message: 'Type invalide.' };
    if (type !== 'texte' && !fichier.startsWith(`${user.id}/`)) return { ok: false, message: 'Fichier invalide.' };
    if (type === 'video' && (duree <= 0 || duree > 60)) return { ok: false, message: 'La vidéo doit durer 60 secondes au maximum.' };

    const { error } = await supabase.from('recettes').insert({
      auteur_id: user.id,
      titre,
      description: description || null,
      type,
      fichier: type === 'texte' ? null : fichier,
      duree_sec: type === 'video' ? Math.round(duree) : null,
      miniature: miniature && miniature.startsWith('https://') ? miniature : null,
      liens,
      prix,
    });
    if (error) return { ok: false, message: 'Publication impossible : ' + error.message };

    revalidatePath('/espace/recettes/videos');
    return { ok: true };
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Une erreur est survenue.' };
  }
}


// J'aime d'une recette : bascule, puis renvoie le nouvel état pour une mise à jour instantanée.
export async function basculerLikeRecette(recetteId: number, aimeActuel: boolean) {
  const { supabase, user } = await session();
  if (!user) return { ok: false, aime: aimeActuel, total: 0 };
  const id = Number(recetteId);
  const { error } = aimeActuel
    ? await supabase.from('recette_likes').delete().match({ recette_id: id, user_id: user.id })
    : await supabase.from('recette_likes').insert({ recette_id: id, user_id: user.id });
  const { count } = await supabase.from('recette_likes').select('user_id', { count: 'exact', head: true }).eq('recette_id', id);
  return { ok: !error, aime: error ? aimeActuel : !aimeActuel, total: count ?? 0 };
}


// Commentaire sur une recette (150 caractères maximum).
export async function commenterRecette(recetteId: number, contenu: string) {
  const { supabase, user } = await session();
  const texte = String(contenu || '').trim().slice(0, 150);
  if (!user || !texte) return { ok: false, message: 'Écris un commentaire.' };
  const { error } = await supabase.from('recette_commentaires').insert({ recette_id: Number(recetteId), user_id: user.id, contenu: texte });
  if (error) return { ok: false, message: 'Commentaire impossible.' };
  return { ok: true };
}


// Publication d'un texte par n'importe quel membre (depuis son profil ou depuis les recettes).
// Les catégories sont déduites automatiquement du texte.
import { categoriser } from '@/lib/categories-auto';
export async function publierTexte(contenu: string) {
  const { supabase, user } = await session();
  const texte = String(contenu || '').trim().slice(0, 1000);
  if (!user) return { ok: false, message: 'Connecte-toi pour publier.' };
  if (!texte) return { ok: false, message: 'Écris quelque chose à publier.' };
  const { error } = await supabase.from('recettes').insert({
    auteur_id: user.id,
    titre: texte.slice(0, 60),
    description: texte,
    type: 'texte',
    tags: categoriser(texte),
  });
  if (error) return { ok: false, message: 'Publication impossible : ' + error.message };
  revalidatePath('/espace/recettes/videos');
  return { ok: true };
}
