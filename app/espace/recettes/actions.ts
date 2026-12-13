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
    });
    if (error) return { ok: false, message: 'Publication impossible : ' + error.message };

    revalidatePath('/espace/recettes/videos');
    return { ok: true };
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Une erreur est survenue.' };
  }
}
