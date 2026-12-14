import { redirect } from 'next/navigation';
import Link from 'next/link';
import MediaInput from '@/components/MediaInput';
import LecteurVideo from '@/components/LecteurVideo';
import ModulesEditor from '@/components/ModulesEditor';
import { session } from '@/lib/session';
import { estAdmin, fcfa } from '@/lib/access';
import AccesManuel from '@/components/AccesManuel';
import ChoixModulesGratuits from '@/components/ChoixModulesGratuits';
import {
  ajouterFormation,
  modifierFormation,
  supprimerFormation,
  ajouterOffre,
  supprimerOffre,
  basculerMembre,
  sauverAccueil,
  modifierOffre,
  sauverFormateurs,
  sauverCertification,
  ajouterCategorie,
  supprimerCategorie,
  ajouterNiche,
  supprimerNiche,
  sauverVideoUne,
} from '../actions';

export const dynamic = 'force-dynamic';

const etapes: { k: string; label: string; icone: string; titre: string; texte: string }[] = [
  { k: 'catalogue', label: 'Catalogue', icone: '🗂️', titre: 'Catalogue', texte: 'Organisez les catégories, puis les niches, puis les formations.' },
  { k: 'formations', label: 'Formations', icone: '🎓', titre: 'Formations', texte: 'Créez, modifiez et publiez les formations et leurs modules.' },
  { k: 'membres', label: 'Membres', icone: '👥', titre: 'Membres', texte: 'Consultez les membres et gérez leurs accès.' },
  { k: 'offres', label: 'Offres', icone: '✨', titre: 'Offres', texte: 'Définissez les formules, leurs prix et leurs avantages.' },
  { k: 'accueil', label: 'Accueil', icone: '🏠', titre: 'Page d’accueil', texte: 'Textes, vidéo à la une et compte à rebours de la page d’accueil.' },
  { k: 'partenaires', label: 'Partenaires', icone: '💼', titre: 'Partenaires', texte: 'Attribuez ou retirez le rôle partenaire. Les demandes se traitent dans la rubrique Demandes partenaires.' },
];

const Etape = ({
  n,
  titre,
  children,
}: {
  n: number;
  titre: string;
  children: React.ReactNode;
}) => (
  <div className="card">
    <div className="row" style={{ marginBottom: 6 }}>
      <span className="step-num">{n}</span>
      <h3 style={{ margin: 0 }}>{titre}</h3>
    </div>
    {children}
  </div>
);

export default async function Admin({
  searchParams,
}: {
  searchParams: { s?: string };
}) {
  const { supabase, profil } = await session();

  if (!estAdmin(profil)) redirect('/espace');

  const s = searchParams.s || 'catalogue';

  const [
    { data: cats },
    { data: niches },
    { data: cours },
    { data: membres },
    { data: offres },
    { data: reg },
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('id,slug,nom,emoji,description')
      .order('ordre'),

    supabase
      .from('niches')
      .select('id,categorie_id,nom,description,miniature')
      .order('ordre'),

    supabase
      .from('courses')
      .select(
        'id,title,level,niche_id,thumb,modules_gratuits,modules(id,position,title,duration,video_url,description,ressources)'
      )
      .order('id'),

    supabase
      .from('profiles')
      .select('id,name,role,sub,banned')
      .order('name'),

    supabase.from('offers').select('*').order('price'),

    supabase
      .from('settings')
      .select('value')
      .eq('key', 'accueil')
      .maybeSingle(),
  ]);

  const { data: vu } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'video_une')
    .maybeSingle();

  const { data: profs } = await supabase
    .from('profiles')
    .select('id,name,role,certifie,reseaux')
    .order('name')
    .limit(300);

  const { data: liens } = await supabase
    .from('cours_formateurs')
    .select('course_id,profile_id');

  const une: any = vu?.value || {};
  const a: any = reg?.value || {};

  const faqTxt = (a.faq || [])
    .map((f: any) => `${f.q} | ${f.a}`)
    .join('\n');

  const nomCat = (id: number) =>
    (cats || []).find((c: any) => c.id === id)?.nom || '—';

  const nomNiche = (id: number) =>
    (niches || []).find((n: any) => n.id === id)?.nom || 'Sans niche';

  return (
    <>
      <h1>Bureau administrateur</h1>

      <div className="adm">
        <style>{`
          .adm{display:grid;gap:22px}
          .adm-head{margin-bottom:6px}
          .adm-head h2{margin:0 0 4px;font-size:22px}
          .adm-head p{margin:0}
          @media(min-width:860px){
            .adm{grid-template-columns:minmax(0,1fr)}
          }
        `}</style>
        <main style={{ minWidth: 0 }}>
          {etapes.filter((e) => e.k === s).map((e) => (
            <header key={e.k} className="adm-head">
              <h2>{e.titre}</h2>
              <p className="muted">{e.texte}</p>
            </header>
          ))}

      {s === 'catalogue' && (
        <Link href="/espace/admin/catalogue-admin" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <strong>Catalogue</strong>
          <div className="muted">Ouvrir la rubrique Catalogue.</div>
        </Link>
      )}

      {s === 'formations' && (
        <Link href="/espace/admin/formations-admin" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <strong>Formations</strong>
          <div className="muted">Ouvrir la rubrique Formations.</div>
        </Link>
      )}

      {s === 'membres' && (
        <Link href="/espace/admin/membres-admin" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <strong>Membres</strong>
          <div className="muted">Ouvrir la rubrique Membres.</div>
        </Link>
      )}
      {s === 'offres' && (
        <Link href="/espace/admin/offres-admin" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <strong>Offres</strong>
          <div className="muted">Ouvrir la rubrique Offres.</div>
        </Link>
      )}

      {s === 'accueil' && (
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
      )}

      {s === 'accueil' && (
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
      )}

      {s === 'partenaires' && (
        <Link href="/espace/admin/partenaires-roles" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <strong>Rôle partenaire</strong>
          <div className="muted">Ouvrir la rubrique Partenaires.</div>
        </Link>
      )}
        </main>
      </div>
    </>
  );
              }
