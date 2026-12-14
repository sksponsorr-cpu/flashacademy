import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import MediaInput from '@/components/MediaInput';
import LecteurVideo from '@/components/LecteurVideo';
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

export default async function AccueilPage() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const [{ data: vu }, { data: reg }] = await Promise.all([
    supabase.from('settings').select('value').eq('key', 'video_une').maybeSingle(),
    supabase.from('settings').select('value').eq('key', 'accueil').maybeSingle(),
  ]);
  const une: any = vu?.value || {};
  const a: any = reg?.value || {};
  const faqTxt = (a.faq || []).map((f: any) => `${f.q} | ${f.a}`).join('\n');
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Accueil · 2</p>
        <h1 style={{ margin: '4px 0 6px' }}>Page d’accueil</h1>
      </div>
      <>
        <div className="card">
          <h3>Page d’accueil</h3>

          <div style={{ margin: '10px 0 16px' }}>
            <strong>Vidéo de présentation</strong>

            <p
              className="muted"
              style={{ margin: '4px 0 10px', fontSize: 13 }}
            >
              Affichée en haut de la page d’accueil. Collez un lien YouTube
              ou Vimeo, ou choisissez un fichier dans la galerie.
            </p>

            {a.video ? (
              <div
                style={{
                  aspectRatio: '16/9',
                  borderRadius: 14,
                  overflow: 'hidden',
                  background: '#000',
                }}
              >
                <LecteurVideo url={a.video} />
              </div>
            ) : (
              <p className="muted" style={{ fontSize: 13 }}>
                Aucune vidéo enregistrée. Elle n’apparaîtra pas sur l’accueil.
              </p>
            )}
          </div>

          <form action={sauverAccueil}>
            <label>Titre principal</label>
            <input name="titre" defaultValue={a.titre || ''} />

            <label>Texte d’accroche</label>
            <textarea
              name="texte"
              rows={2}
              defaultValue={a.texte || ''}
            />

            <MediaInput
              name="video"
              label="Vidéo de présentation (galerie, YouTube ou Vimeo)"
              defaultValue={a.video || ''}
              type="video"
            />

            <label>Nom du fondateur</label>
            <input
              name="fondateur_nom"
              defaultValue={a.fondateur_nom || ''}
            />

            <MediaInput
              name="fondateur_photo"
              label="Photo du fondateur (galerie ou lien)"
              defaultValue={a.fondateur_photo || ''}
              type="image"
            />

            <label>Texte du fondateur</label>
            <textarea
              name="fondateur"
              rows={3}
              defaultValue={a.fondateur || ''}
            />

            <label>
              Questions fréquentes (une par ligne : Question ? | Réponse)
            </label>

            <textarea
              name="faq"
              rows={6}
              defaultValue={faqTxt}
            />

            <button
              className="btn block"
              style={{ marginTop: 12 }}
              type="submit"
            >
              Enregistrer
            </button>
          </form>
        </div>
            </>
    </div>
  );
}
