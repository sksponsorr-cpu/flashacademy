import Link from 'next/link';
import { session } from '@/lib/session';
import { supabaseService } from '@/lib/supabase/service';
import { estPartenaire } from '@/lib/access';
import FilRecettes from '@/components/recettes/FilRecettes';

export const dynamic = 'force-dynamic';

// Fil vertical façon Reels. Les fichiers sont signés côté serveur (lien temporaire de 1 heure).
export default async function RecettesVideos() {
  const { profil } = await session();
  const db = supabaseService();
  const { data } = await db
    .from('recettes')
    .select('id, titre, description, type, fichier, duree_sec, profiles(name)')
    .order('created_at', { ascending: false })
    .limit(30);

  const { data: likes } = await db.from('recette_likes').select('recette_id, user_id');
  const { user } = await session();
  const items = await Promise.all(
    (data || []).map(async (r: any) => {
      let url: string | null = null;
      if (r.fichier) {
        const { data: signe } = await db.storage.from('recettes').createSignedUrl(r.fichier, 3600);
        url = signe?.signedUrl || null;
      }
      const mes = (likes || []).filter((l: any) => String(l.recette_id) === String(r.id));
      return { id: r.id, titre: r.titre, description: r.description, type: r.type, url, auteur: r.profiles?.name || 'Formateur', likes: mes.length, aime: !!user && mes.some((l: any) => l.user_id === user.id) };
    })
  );

  return (
    <div>
      {estPartenaire(profil) && (
        <Link href="/espace/recettes/publier" style={{ display: 'inline-block', marginBottom: 12, padding: '10px 18px', borderRadius: 999, background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>+ Publier une recette</Link>
      )}
      <FilRecettes items={items} />
    </div>
  );
}
