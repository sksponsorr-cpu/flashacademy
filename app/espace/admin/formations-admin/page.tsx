import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin, fcfa } from '@/lib/access';
import MediaInput from '@/components/MediaInput';
import LecteurVideo from '@/components/LecteurVideo';
import ModulesEditor from '@/components/ModulesEditor';
import AccesManuel from '@/components/AccesManuel';
import ChoixModulesGratuits from '@/components/ChoixModulesGratuits';
import { ajouterFormation, modifierFormation, supprimerFormation, sauverFormateurs } from '@/app/espace/actions';

const Etape = ({ n, titre, children }: { n: number; titre: string; children: React.ReactNode }) => (
  <div className="card">
    <div className="row" style={{ marginBottom: 6 }}>
      <span className="step-num">{n}</span>
      <h3 style={{ margin: 0 }}>{titre}</h3>
    </div>
    {children}
  </div>
);

export const dynamic = 'force-dynamic';

// Rubrique « Formations » : créer, modifier et publier les formations et leurs modules. Sur sa propre page.
export default async function FormationsAdmin() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const [{ data: cats }, { data: niches }, { data: cours }, { data: membres }, { data: offres }, { data: profs }, { data: liens }] = await Promise.all([
    supabase.from('categories').select('id,slug,nom,emoji,description').order('ordre'),
    supabase.from('niches').select('id,categorie_id,nom,description,miniature').order('ordre'),
    supabase.from('courses').select('id,title,level,niche_id,thumb,modules_gratuits,modules(id,position,title,duration,video_url,description,ressources)').order('id'),
    supabase.from('profiles').select('id,name,role,sub,banned').order('name'),
    supabase.from('offers').select('*').order('price'),
    supabase.from('profiles').select('id,name,role,certifie,reseaux').order('name').limit(300),
    supabase.from('cours_formateurs').select('course_id,profile_id'),
  ]);
  const nomCat = (id: number) => (cats || []).find((c: any) => c.id === id)?.nom || '—';
  const nomNiche = (id: number) => (niches || []).find((n: any) => n.id === id)?.nom || '';

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Formations</p>
        <h1 style={{ margin: '4px 0 6px' }}>Formations</h1>
        <p className="muted" style={{ margin: 0 }}>Créez, modifiez et publiez les formations et leurs modules.</p>
      </div>
      <>
          <Etape n={3} titre="Publier une formation">
            <p className="muted" style={{ marginTop: 0 }}>
              Rattachez la formation à une niche, puis ajoutez ses modules
              (un par ligne : titre | durée).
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
    </div>
  );
}
