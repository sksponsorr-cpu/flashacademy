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
  sauverAnnonce,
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
      .select('id,name,role,sub,banned,certifie,reseaux')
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

  const { data: annonceReg } = await supabase.from('settings').select('value').eq('key', 'annonce_accueil').maybeSingle();
  const { data: apercuReg } = await supabase.from('settings').select('value').eq('key', 'apercu_formations').maybeSingle();
  const apercuMap: Record<string, number> = (apercuReg?.value && typeof apercuReg.value === 'object') ? apercuReg.value : {};

  const { data: profs } = await supabase
    .from('profiles')
    .select('id,name,role,certifie,reseaux')
    .order('name')
    .limit(300);

  const { data: liens } = await supabase
    .from('cours_formateurs')
    .select('course_id,profile_id');

  const une: any = vu?.value || {};
  const annonce: any = annonceReg?.value || {};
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

      <nav className="steps" aria-label="Rubriques du bureau administrateur" style={{ marginTop: 10, marginBottom: 14 }}>
        {etapes.map((e) => (
          <Link key={e.k} href={`/espace/admin?s=${e.k}`} className={s === e.k ? 'on' : ''}>
            {e.icone} {e.label}
          </Link>
        ))}
        <Link href="/espace/live">🔴 Live</Link>
        <Link href="/espace/admin/commissions">💰 Revenus</Link>
        <Link href="/espace/admin/retraits">💸 Retraits</Link>
        <Link href="/espace/admin/support">💬 Support</Link>
      </nav>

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
          <section style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', marginBottom: 18 }}>
            {[
              ['Membres', (membres || []).length],
              ['Partenaires', (membres || []).filter((m: any) => m.role === 'partenaire').length],
              ['Formations', (cours || []).length],
              ['Offres', (offres || []).length],
            ].map(([libelle, valeur]) => (
              <div key={String(libelle)} className="card" style={{ padding: 18 }}>
                <small className="muted">{libelle}</small>
                <strong style={{ display: 'block', fontSize: 30, marginTop: 4 }}>{String(valeur)}</strong>
              </div>
            ))}
          </section>
          {etapes.filter((e) => e.k === s).map((e) => (
            <header key={e.k} className="adm-head">
              <h2>{e.titre}</h2>
              <p className="muted">{e.texte}</p>
            </header>
          ))}

      {s === 'catalogue' && (
        <>
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
                  <th style={{ padding: '12px 14px' }}>Catégorie</th>
                  <th style={{ padding: '12px 14px' }}>Niches</th>
                  <th style={{ padding: '12px 14px' }}>Formations</th>
                </tr>
              </thead>
              <tbody>
                {(cats || []).map((c: any) => {
                  const ns = (niches || []).filter((n: any) => n.categorie_id === c.id);
                  const nbFormations = (cours || []).filter((f: any) => ns.some((n: any) => n.id === f.niche_id)).length;
                  return (
                    <tr key={c.id} style={{ borderTop: '1px solid var(--line)' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 600 }}>{c.emoji} {c.nom}</td>
                      <td style={{ padding: '12px 14px' }}>{ns.length === 0 ? '—' : ns.map((n: any) => n.nom).join(', ')}</td>
                      <td style={{ padding: '12px 14px' }}>{nbFormations}</td>
                    </tr>
                  );
                })}
                {(cats || []).length === 0 && (
                  <tr><td colSpan={3} style={{ padding: '14px', color: 'var(--muted)' }}>Aucune catégorie pour le moment.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="muted">
            Organisez le catalogue dans cet ordre : d’abord la catégorie,
            ensuite la niche, puis la formation.
          </p>

          <Etape n={1} titre="Ajouter une catégorie">
            <p className="muted" style={{ marginTop: 0 }}>
              Exemples : TikTok, Montage vidéo, SaaS.
            </p>

            <form action={ajouterCategorie}>
              <label>Nom de la catégorie</label>
              <input name="nom" required placeholder="Ex : TikTok" />

              <label>Emoji</label>
              <input name="emoji" placeholder="🎵" maxLength={4} />

              <label>Description courte</label>
              <input
                name="description"
                placeholder="Créer et monétiser sur TikTok"
              />

              <label>Ordre d’affichage (1 = en premier)</label>
              <input
                name="ordre"
                type="number"
                defaultValue={(cats || []).length + 1}
              />

              <button
                className="btn block"
                style={{ marginTop: 14 }}
                type="submit"
              >
                Créer la catégorie
              </button>
            </form>
          </Etape>

          <Etape n={2} titre="Ajouter une niche">
            <p className="muted" style={{ marginTop: 0 }}>
              Une niche est un domaine précis dans une catégorie. Ex :
              TikTok › Business en ligne.
            </p>

            <form action={ajouterNiche}>
              <label>Catégorie</label>

              <select name="categorie" required>
                <option value="">Choisir…</option>

                {(cats || []).map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.nom}
                  </option>
                ))}
              </select>

              <label>Nom de la niche</label>
              <input
                name="nom"
                required
                placeholder="Ex : Business en ligne"
              />

              <label>Description courte</label>
              <input
                name="description"
                placeholder="Vendre sur TikTok sans budget publicitaire"
              />

              <MediaInput
                name="miniature"
                label="Image de la niche (galerie ou lien)"
                type="image"
              />

              <label>Ordre d’affichage</label>
              <input name="ordre" type="number" defaultValue={0} />

              <button
                className="btn block"
                style={{ marginTop: 14 }}
                type="submit"
                disabled={!(cats || []).length}
              >
                Créer la niche
              </button>
            </form>
          </Etape>

          <h3 style={{ marginTop: 22 }}>
            Catégories et niches existantes
          </h3>

          {(cats || []).map((c: any) => (
            <div key={c.id} className="card">
              <div className="row">
                <div className="grow">
                  <strong>
                    {c.emoji} {c.nom}
                  </strong>

                  <div className="muted">{c.description}</div>
                </div>

                <form action={supprimerCategorie}>
                  <input type="hidden" name="id" value={c.id} />

                  <button className="btn danger sm" type="submit">
                    Supprimer
                  </button>
                </form>
              </div>

              {(niches || [])
                .filter((n: any) => n.categorie_id === c.id)
                .map((n: any) => (
                  <div key={n.id} className="modrow">
                    <div
                      className="row"
                      style={{
                        gap: 10,
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      {n.miniature ? (
                        <img loading="lazy" decoding="async"
                          src={n.miniature}
                          alt=""
                          style={{
                            width: 54,
                            height: 38,
                            objectFit: 'cover',
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            width: 54,
                            height: 38,
                            display: 'grid',
                            placeItems: 'center',
                            borderRadius: 8,
                            background: 'var(--soft)',
                          }}
                        >
                          🖼️
                        </span>
                      )}

                      <span>↳ {n.nom}</span>
                    </div>

                    <form action={supprimerNiche}>
                      <input type="hidden" name="id" value={n.id} />

                      <button className="btn ghost sm" type="submit">
                        Retirer
                      </button>
                    </form>
                  </div>
                ))}
            </div>
          ))}
        </>
      )}

      {s === 'formations' && (
        <>
          <div className="card" style={{ padding: 0, overflowX: 'auto', marginBottom: 14 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
                  <th style={{ padding: '12px 14px' }}>Formation</th>
                  <th style={{ padding: '12px 14px' }}>Niche</th>
                  <th style={{ padding: '12px 14px' }}>Modules</th>
                </tr>
              </thead>
              <tbody>
                {(cours || []).map((f: any) => (
                  <tr key={f.id} style={{ borderTop: '1px solid var(--line)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{f.title}</td>
                    <td style={{ padding: '12px 14px' }}>{nomNiche(f.niche_id) || '—'}</td>
                    <td style={{ padding: '12px 14px' }}>{(f.modules || []).length}</td>
                  </tr>
                ))}
                {(cours || []).length === 0 && <tr><td colSpan={3} style={{ padding: '14px', color: 'var(--muted)' }}>Aucune formation pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10, marginBottom: 14 }}>
            {[
              ['1', 'Infos & niche', 'Catégorie, titre et niveau'],
              ['2', 'Aperçu gratuit', 'Durée en secondes avant blocage'],
              ['3', 'Modules & fichiers', 'Vidéo, PDF et Skills verrouillés'],
              ['4', 'Formateurs', 'Associer les créateurs'],
            ].map(([num, t, d]) => (
              <div key={num} className="card" style={{ margin: 0, padding: '12px 14px', display: 'grid', gap: 2 }}>
                <span style={{ fontSize: 11, fontWeight: 750, color: 'var(--accent)' }}>ÉTAPE {num}</span>
                <strong style={{ fontSize: 14 }}>{t}</strong>
                <small className="muted" style={{ fontSize: 12 }}>{d}</small>
              </div>
            ))}
          </div>
          <Etape n={3} titre="Publier une formation">
            <p className="muted" style={{ marginTop: 0 }}>
              Rattachez la formation à une niche, puis ajoutez vos modules, vidéos, PDF et Skills (fichiers importés et réservés automatiquement aux abonnés).
            </p>

            <form action={ajouterFormation}>
              <label>Niche</label>

              <select name="niche" defaultValue="">
                <option value="">Sans niche (non classée)</option>

                {(niches || []).map((n: any) => (
                  <option key={n.id} value={n.id}>
                    {nomCat(n.categorie_id)} › {n.nom}
                  </option>
                ))}
              </select>

              <label>Titre de la formation</label>
              <input
                name="titre"
                required
                placeholder="Ex : Vendre sur TikTok Shop"
              />

              <label>Niveau</label>

              <select name="niveau">
                <option>Débutant</option>
                <option>Intermédiaire</option>
                <option>Avancé</option>
              </select>

              <MediaInput
                name="miniature"
                label="Miniature de la formation (galerie ou lien)"
                type="image"
              />

              <label>Durée de l’aperçu gratuit pour les non-abonnés (en secondes)</label>
              <input
                name="apercu_secondes"
                type="number"
                min={0}
                max={3600}
                defaultValue={60}
                placeholder="Ex : 60 (1 minute) · 0 = bloqué immédiatement"
              />
              <small className="muted" style={{ display: 'block', marginTop: 4, fontSize: 12 }}>
                Après ce délai, la vidéo se bloque et invite l’utilisateur gratuit à choisir une offre. Les PDF et Skills restent toujours réservés aux abonnés.
              </small>

              <label>Modules</label>
              <ModulesEditor />

              <button
                className="btn block"
                style={{ marginTop: 14 }}
                type="submit"
              >
                Publier la formation
              </button>
            </form>
          </Etape>

          <h3 style={{ marginTop: 22 }}>Formations publiées</h3>

          {(cours || []).map((c: any) => (
            <div key={c.id} className="card" style={{ display: 'grid', gap: 12, minWidth: 0 }}>
              <div className="grow">
                <strong>{c.title}</strong>

                <div className="muted">
                  {nomNiche(c.niche_id)} · {(c.modules || []).length} modules
                  · {c.level}
                </div>
              </div>

              <form action={supprimerFormation} style={{ justifySelf: 'start' }}>
                <input type="hidden" name="id" value={c.id} />

                <button className="btn danger sm" type="submit">
                  Supprimer
                </button>
              </form>

              <details style={{ width: '100%', minWidth: 0 }}>
                <summary className="muted" style={{ cursor: 'pointer' }}>
                  Modifier la formation et ses modules
                </summary>

                <form action={modifierFormation} style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={c.id} />

                  <label>Niche</label>

                  <select name="niche" defaultValue={c.niche_id || ''}>
                    <option value="">Sans niche (non classée)</option>

                    {(niches || []).map((n: any) => (
                      <option key={n.id} value={n.id}>
                        {nomCat(n.categorie_id)} › {n.nom}
                      </option>
                    ))}
                  </select>

                  <ChoixModulesGratuits defaut={c.modules_gratuits ?? 1} />

                  <label>Durée de l’aperçu gratuit (en secondes)</label>
                  <input
                    name="apercu_secondes"
                    type="number"
                    min={0}
                    max={3600}
                    defaultValue={Number.isFinite(Number(apercuMap[String(c.id)])) ? Number(apercuMap[String(c.id)]) : 60}
                  />

                  <label>Titre de la formation</label>
                  <input name="titre" required defaultValue={c.title} />

                  <label>Niveau</label>

                  <select name="niveau" defaultValue={c.level}>
                    <option>Débutant</option>
                    <option>Intermédiaire</option>
                    <option>Avancé</option>
                  </select>

                  <MediaInput
                    name="miniature"
                    label="Miniature de la formation"
                    defaultValue={c.thumb || ''}
                    type="image"
                  />

                  <label>Modules</label>

                  <ModulesEditor
                    initial={[...(c.modules || [])]
                      .sort(
                        (a: any, b: any) => a.position - b.position
                      )
                      .map((m: any) => ({
                        id: m.id,
                        titre: m.title || '',
                        duree: m.duration || '',
                        video: m.video_url || '',
                        description: m.description || '',
                        ressources: m.ressources || [],
                      }))}
                  />

                  <p className="muted" style={{ fontSize: 12 }}>
                    Retirer un module supprime aussi les commentaires et la
                    progression qui lui sont liés.
                  </p>

                  <button
                    className="btn block"
                    style={{ marginTop: 10 }}
                    type="submit"
                  >
                    Enregistrer les modifications
                  </button>
                </form>
              </details>

              <details style={{ width: '100%' }}>
                <summary className="muted" style={{ cursor: 'pointer' }}>
                  Formateurs du cours
                </summary>

                <form action={sauverFormateurs} style={{ marginTop: 8 }}>
                  <input type="hidden" name="course_id" value={c.id} />

                  {(profs || []).map((p: any) => (
                    <label
                      key={p.id}
                      style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'center',
                        margin: '6px 0',
                      }}
                    >
                      <input
                        type="checkbox"
                        name="formateur"
                        value={p.id}
                        defaultChecked={(liens || []).some(
                          (l: any) =>
                            l.course_id === c.id &&
                            l.profile_id === p.id
                        )}
                        style={{
                          width: 'auto',
                          margin: 0,
                        }}
                      />

                      {p.name}
                      {p.certifie ? ' ✓ certifié' : ''}
                    </label>
                  ))}

                  <button
                    className="btn sm"
                    style={{ marginTop: 8 }}
                    type="submit"
                  >
                    Enregistrer les formateurs
                  </button>
                </form>
              </details>
            </div>
          ))}
        </>
      )}

      {s === 'membres' && (
        <div className="card" style={{ padding: 0, overflowX: 'auto', marginBottom: 14 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
                <th style={{ padding: '12px 14px' }}>Nom</th>
                <th style={{ padding: '12px 14px' }}>Rôle</th>
                <th style={{ padding: '12px 14px' }}>Accès</th>
              </tr>
            </thead>
            <tbody>
              {(membres || []).map((m: any) => (
                <tr key={m.id} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 600 }}>{m.name || 'Sans nom'}</td>
                  <td style={{ padding: '12px 14px' }}>{m.role || 'membre'}</td>
                  <td style={{ padding: '12px 14px' }}>{m.banned ? 'Banni' : m.sub ? 'Abonné' : 'Sans abonnement'}</td>
                </tr>
              ))}
              {(membres || []).length === 0 && <tr><td colSpan={3} style={{ padding: '14px', color: 'var(--muted)' }}>Aucun membre.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {s === 'membres' &&
        (membres || []).map((m: any) => (
          <div key={m.id} className="card row">
            <div className="grow">
              <strong>{m.name}</strong>

              <div className="muted">
                {m.role}
                {m.sub ? ' · abonné' : ' · visiteur'}
                {m.banned ? ' · banni' : ''}
              </div>
            </div>

            <form action={basculerMembre}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="champ" value="sub" />

              <button className="btn ghost sm" type="submit">
                {m.sub ? 'Retirer accès' : 'Donner accès'}
              </button>
            </form>

            <form action={basculerMembre}>
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="champ" value="ban" />

              <button
                className={`btn sm ${m.banned ? 'ghost' : 'danger'}`}
                type="submit"
              >
                {m.banned ? 'Débannir' : 'Bannir'}
              </button>
            </form>

            <details style={{ width: '100%' }}>
              <summary className="muted" style={{ cursor: 'pointer' }}>
                Certification et réseaux
              </summary>

              <form action={sauverCertification} style={{ marginTop: 8 }}>
                <input type="hidden" name="id" value={m.id} />

                <label
                  style={{
                    display: 'flex',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="checkbox"
                    name="certifie"
                    defaultChecked={!!m.certifie}
                    style={{
                      width: 'auto',
                      margin: 0,
                    }}
                  />
                  Certifié (badge affiché sur les formations)
                </label>

                <label>Site</label>
                <input
                  name="site"
                  defaultValue={m.reseaux?.site || ''}
                  placeholder="https://..."
                />

                <label>Instagram</label>
                <input
                  name="instagram"
                  defaultValue={m.reseaux?.instagram || ''}
                  placeholder="https://instagram.com/..."
                />

                <label>YouTube</label>
                <input
                  name="youtube"
                  defaultValue={m.reseaux?.youtube || ''}
                  placeholder="https://youtube.com/..."
                />

                <label>TikTok</label>
                <input
                  name="tiktok"
                  defaultValue={m.reseaux?.tiktok || ''}
                  placeholder="https://tiktok.com/@..."
                />

                <label>LinkedIn</label>
                <input
                  name="linkedin"
                  defaultValue={m.reseaux?.linkedin || ''}
                  placeholder="https://linkedin.com/in/..."
                />

                <button
                  className="btn sm"
                  style={{ marginTop: 10 }}
                  type="submit"
                >
                  Enregistrer
                </button>
              </form>
            </details>
          </div>
        ))}

      {s === 'offres' && (
        <>
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
                  <th style={{ padding: '12px 14px' }}>Offre</th>
                  <th style={{ padding: '12px 14px' }}>Prix</th>
                  <th style={{ padding: '12px 14px' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {(offres || []).map((o: any) => (
                  <tr key={o.id} style={{ borderTop: '1px solid var(--line)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{o.name || o.nom || o.title || 'Offre'}</td>
                    <td style={{ padding: '12px 14px' }}>{fcfa(o.price)}</td>
                    <td style={{ padding: '12px 14px' }}>{o.active === false ? 'Inactive' : 'Active'}</td>
                  </tr>
                ))}
                {(offres || []).length === 0 && (
                  <tr><td colSpan={3} style={{ padding: '14px', color: 'var(--muted)' }}>Aucune offre pour le moment.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>Ajouter une offre</h3>

            <form action={ajouterOffre}>
              <label>Nom de l’offre</label>
              <input
                name="nom"
                required
                placeholder="Ex : Accès annuel"
              />

              <label>Prix (FCFA)</label>
              <input name="prix" type="number" defaultValue={65000} />

              <label>Période</label>

              <select name="periode">
                <option>Pour 1 an</option>
                <option>Par mois</option>
                <option>Unique</option>
              </select>

              <label>Avantages (un par ligne)</label>
              <textarea name="avantages" rows={3} />

              <label className="row" style={{ marginTop: 12 }}>
                <input
                  type="checkbox"
                  name="meilleure"
                  style={{ width: 'auto', margin: 0 }}
                />
                Marquer comme « Le plus choisi »
              </label>

              <button
                className="btn block"
                style={{ marginTop: 12 }}
                type="submit"
              >
                Ajouter l’offre
              </button>
            </form>
          </div>

          <AccesManuel offres={(offres || []) as any[]} />

          {(offres || []).map((o: any) => (
            <div key={o.id} className="card">
              <div className="row">
                <div className="grow">
                  <strong>{o.name}</strong>
                  {o.best ? ' · Le plus choisi' : ''}

                  <div className="muted">
                    {fcfa(o.price)} · {o.per}
                  </div>
                </div>

                <form action={supprimerOffre}>
                  <input type="hidden" name="id" value={o.id} />

                  <button className="btn danger sm" type="submit">
                    Retirer
                  </button>
                </form>
              </div>

              <details style={{ marginTop: 10 }}>
                <summary className="muted" style={{ cursor: 'pointer' }}>
                  Modifier cette offre
                </summary>

                <form action={modifierOffre} style={{ marginTop: 8 }}>
                  <input type="hidden" name="id" value={o.id} />

                  <label>Nom de l’offre</label>
                  <input name="nom" defaultValue={o.name} required />

                  <label>Prix (FCFA)</label>
                  <input
                    name="prix"
                    type="number"
                    defaultValue={o.price}
                  />

                  <label>Période</label>

                  <select name="periode" defaultValue={o.per}>
                    <option>Pour 1 an</option>
                    <option>Par mois</option>
                    <option>Unique</option>
                  </select>

                  <label>Avantages (un par ligne)</label>
                  <textarea
                    name="avantages"
                    rows={3}
                    defaultValue={(o.feat || []).join('\n')}
                  />

                  <label className="row" style={{ marginTop: 12 }}>
                    <input
                      type="checkbox"
                      name="meilleure"
                      defaultChecked={!!o.best}
                      style={{
                        width: 'auto',
                        margin: 0,
                      }}
                    />
                    Marquer comme « Le plus choisi »
                  </label>

                  <button
                    className="btn sm"
                    style={{ marginTop: 10 }}
                    type="submit"
                  >
                    Enregistrer l’offre
                  </button>
                </form>
              </details>
            </div>
          ))}
        </>
      )}

      {s === 'accueil' && (
        <div className="card fa-annonce-admin">
          <h3>Annonces et promotions</h3>
          <p className="muted" style={{marginTop:0}}>Créez jusqu'à trois visuels promotionnels. Ils défileront automatiquement sur l'accueil, comme un carrousel publicitaire. Vous pouvez activer, planifier ou désactiver chaque annonce.</p>
          <style>{`
            .fa-annonce-admin .fa-annonce-slot{padding:18px 0;border-top:1px solid var(--line);display:grid;gap:8px}
            .fa-annonce-admin .fa-annonce-slot h4{margin:0 0 4px;font-size:16px}
            .fa-annonce-admin .fa-annonce-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
            .fa-annonce-admin label{display:block;margin-top:5px}
            .fa-annonce-admin input[type=checkbox]{width:18px;height:18px;margin:0}
            @media(max-width:560px){.fa-annonce-admin .fa-annonce-grid{grid-template-columns:1fr}}
          `}</style>
          <form action={sauverAnnonce}>
            {[0,1,2].map((index) => {
              const ancienne = Array.isArray(annonce.annonces) ? annonce.annonces[index] : (index === 0 ? annonce : {});
              const item = ancienne || {};
              return (
                <div className="fa-annonce-slot" key={index}>
                  <h4>Visuel {index + 1}</h4>
                  <label style={{display:'flex',alignItems:'center',gap:8}}>
                    <input name={`active_${index}`} type="checkbox" defaultChecked={!!item.active} />
                    Afficher cette annonce
                  </label>
                  <label>Titre</label>
                  <input name={`titre_${index}`} defaultValue={item.titre || ''} maxLength={100} placeholder="Ex. : Offre spéciale — 25 % de réduction" />
                  <label>Description courte</label>
                  <textarea name={`texte_${index}`} rows={2} maxLength={260} defaultValue={item.texte || ''} placeholder="Présentez l'offre en une ou deux phrases." />
                  <MediaInput name={`image_${index}`} label="Visuel publicitaire (facultatif)" defaultValue={item.image || ''} type="image" />
                  <div className="fa-annonce-grid">
                    <div><label>Texte du bouton</label><input name={`bouton_${index}`} defaultValue={item.bouton || 'Découvrir'} /></div>
                    <div><label>Lien du bouton</label><input name={`lien_${index}`} defaultValue={item.lien || '/espace/offres'} /></div>
                    <div><label>Début (facultatif)</label><input name={`debut_${index}`} type="datetime-local" defaultValue={item.debut ? String(item.debut).slice(0,16) : ''} /></div>
                    <div><label>Fin (facultatif)</label><input name={`fin_${index}`} type="datetime-local" defaultValue={item.fin ? String(item.fin).slice(0,16) : ''} /></div>
                  </div>
                </div>
              );
            })}
            <button className="btn block" style={{marginTop:16}} type="submit">Enregistrer les annonces</button>
          </form>
        </div>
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
        <section style={{ display: 'grid', gap: 14 }}>
          <Link href="/espace/admin/partenaires" className="card lift" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
            <span><strong>Demandes partenaires</strong><br /><small className="muted">Vérifier les vidéos, valider ou refuser.</small></span>
            <span style={{ fontSize: 22, color: 'var(--accent)' }}>›</span>
          </Link>
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
                  <th style={{ padding: '12px 14px' }}>Nom</th>
                  <th style={{ padding: '12px 14px' }}>Rôle</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {(membres || []).map((m: any) => (
                  <tr key={m.id} style={{ borderTop: '1px solid var(--line)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{m.name}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: m.role === 'partenaire' ? 'rgba(48,209,88,.14)' : 'rgba(255,255,255,.07)', color: m.role === 'partenaire' ? 'var(--green)' : 'var(--muted)' }}>
                        {m.role === 'admin' ? 'Admin' : m.role === 'partenaire' ? 'Partenaire' : 'Membre'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      <form action={basculerMembre}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="champ" value="partenaire" />
                        <button className="btn ghost sm" type="submit">{m.role === 'partenaire' ? 'Retirer' : 'Rendre partenaire'}</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
        </main>
      </div>
    </>
  );
              }
