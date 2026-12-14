import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import MediaInput from '@/components/MediaInput';
import { sauverVideoUne, sauverAccueil } from '@/app/espace/actions';

export const dynamic = 'force-dynamic';

const Etape = ({ n, titre, children }: { n: number; titre: string; children: React.ReactNode }) => (
  <div className="card">
    <div className="row" style={{ marginBottom: 6 }}>
      <span className="step-num">{n}</span>
      <h3 style={{ margin: 0 }}>{titre}</h3>
    </div>
    {children}
  </div>
);

export default async function AccueilVideo() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const [{ data: vu }, { data: reg }] = await Promise.all([
    supabase.from('settings').select('value').eq('key', 'video_une').maybeSingle(),
    supabase.from('settings').select('value').eq('key', 'accueil').maybeSingle(),
  ]);
  const une: any = vu?.value || {};
  const a: any = reg?.value || {};
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Accueil · 1</p>
        <h1 style={{ margin: '4px 0 6px' }}>Vidéo à la une</h1>
      </div>
      <>
        <div className="card">
          <h3>Vidéo à la une</h3>

          <p className="muted" style={{ marginTop: 0 }}>
            Affichée en haut du fil d’actualités. Laissez le titre vide
            pour la masquer.
          </p>

          <form action={sauverVideoUne}>
            <label>Titre de la vidéo</label>
            <input
              name="titre"
              defaultValue={une.titre || ''}
              placeholder="Vidéo très IMPORTANTE !"
            />

            <MediaInput
              name="image"
              label="Miniature (galerie ou lien)"
              defaultValue={une.image || ''}
              type="image"
            />

            <MediaInput
              name="url"
              label="Vidéo (galerie, YouTube ou Vimeo)"
              defaultValue={une.url || ''}
              type="video"
            />

            <button
              className="btn block"
              style={{ marginTop: 12 }}
              type="submit"
            >
              Enregistrer la vidéo
            </button>
          </form>
        </div>
            </>
    </div>
  );
}
