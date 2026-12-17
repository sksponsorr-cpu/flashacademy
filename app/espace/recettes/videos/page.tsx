import Link from 'next/link';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';
import { estPartenaire } from '@/lib/access';
import FilRecettes from '@/components/recettes/FilRecettes';

export const dynamic = 'force-dynamic';

// Fil vertical façon Reels. Les fichiers sont signés côté serveur (lien temporaire de 1 heure).
export default async function RecettesVideos() {
  const { profil, user } = await session();
  const db = supabaseService();
  const { data, error: erreurLecture } = await db
    .from('recettes')
    .select('id, titre, description, type, fichier, duree_sec, tags, miniature, liens, prix, auteur_id, created_at, profiles!auteur_id(name, photo)')
    .order('created_at', { ascending: false })
    .limit(30);

  const { data: likes } = await db.from('recette_likes').select('recette_id, user_id');
  const { data: vues } = await db.from('recette_vues').select('recette_id');
  const compteVues: Record<string, number> = {};
  (vues || []).forEach((v: any) => { const k = String(v.recette_id); compteVues[k] = (compteVues[k] || 0) + 1; });
  const { data: favs } = user ? await db.from('recette_favoris').select('recette_id').eq('user_id', user.id) : { data: [] as any[] };
  const { data: abos } = user ? await db.from('abonnements_formateurs').select('formateur_id').eq('follower_id', user.id) : { data: [] as any[] };
  const { data: coms } = await db.from('recette_commentaires').select('recette_id, contenu, created_at, profiles(name)').order('created_at', { ascending: false }).limit(200);
  const items = await Promise.all(
    (data || []).map(async (r: any) => {
      let url: string | null = null;
      if (r.fichier) {
        const { data: signe } = await db.storage.from('recettes').createSignedUrl(r.fichier, 3600);
        url = signe?.signedUrl || null;
      }
      const mes = (likes || []).filter((l: any) => String(l.recette_id) === String(r.id));
      return { id: r.id, titre: r.titre, description: r.description, type: r.type, url, prix: Number(r.prix || 0), auteur: r.profiles?.name || 'Formateur', tags: r.tags || [], miniature: r.miniature || null, liens: r.liens || [], auteurId: r.auteur_id, auteurPhoto: r.profiles?.photo || null, favori: (favs || []).some((f: any) => String(f.recette_id) === String(r.id)), abonne: (abos || []).some((a: any) => a.formateur_id === r.auteur_id), date: r.created_at, vues: compteVues[String(r.id)] || 0, likes: mes.length, aime: !!user && mes.some((l: any) => l.user_id === user.id), commentaires: (coms || []).filter((c: any) => String(c.recette_id) === String(r.id)).slice(0, 20).map((c: any) => ({ texte: c.contenu, auteur: c.profiles?.name || 'Membre' })) };
    })
  );

  if (erreurLecture) {
    return <p style={{ color: '#ff5f57' }}>Lecture des recettes impossible : {erreurLecture.message}</p>;
  }

  return (
    <div>
      <FilRecettes items={items} />
    </div>
  );
}
