import Link from 'next/link';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';
import { estPartenaire } from '@/lib/access';
import FilRecettes from '@/components/recettes/FilRecettes';
import ComposerTexte from '@/components/recettes/ComposerTexte';

export const dynamic = 'force-dynamic';

// Fil vertical façon Reels. Les fichiers sont signés côté serveur (lien temporaire de 1 heure).
export default async function RecettesVideos() {
  const { profil } = await session();
  const db = supabaseService();
  const { data } = await db
    .from('recettes')
    .select('id, titre, description, type, fichier, duree_sec, tags, created_at, profiles(name)')
    .order('created_at', { ascending: false })
    .limit(30);

  const { data: likes } = await db.from('recette_likes').select('recette_id, user_id');
  const { data: coms } = await db.from('recette_commentaires').select('recette_id, contenu, created_at, profiles(name)').order('created_at', { ascending: false }).limit(200);
  const { user } = await session();
  const items = await Promise.all(
    (data || []).map(async (r: any) => {
      let url: string | null = null;
      if (r.fichier) {
        const { data: signe } = await db.storage.from('recettes').createSignedUrl(r.fichier, 3600);
        url = signe?.signedUrl || null;
      }
      const mes = (likes || []).filter((l: any) => String(l.recette_id) === String(r.id));
      return { id: r.id, titre: r.titre, description: r.description, type: r.type, url, auteur: r.profiles?.name || 'Formateur', tags: r.tags || [], date: r.created_at, likes: mes.length, aime: !!user && mes.some((l: any) => l.user_id === user.id), commentaires: (coms || []).filter((c: any) => String(c.recette_id) === String(r.id)).slice(0, 20).map((c: any) => ({ texte: c.contenu, auteur: c.profiles?.name || 'Membre' })) };
    })
  );

  return (
    <div>
      <p className="muted" style={{ fontSize: 14 }}>Tous les membres peuvent publier un texte. Les vidéos et PDF sont réservés aux formateurs.</p>
      {estPartenaire(profil) && (
        <Link href="/espace/recettes/publier" style={{ display: 'inline-block', marginBottom: 12, padding: '10px 18px', borderRadius: 999, background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>+ Publier une recette</Link>
      )}
      {(await session()).user && <div style={{ marginBottom: 14 }}><ComposerTexte /></div>}
      <FilRecettes items={items} />
    </div>
  );
}
