import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import MediaInput from '@/components/MediaInput';
import { ajouterCategorie, supprimerCategorie, ajouterNiche, supprimerNiche } from '@/app/espace/actions';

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

// Rubrique « Catalogue » : catégories, puis niches. Sur sa propre page.
export default async function CatalogueAdmin() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const [{ data: cats }, { data: niches }] = await Promise.all([
    supabase.from('categories').select('id,slug,nom,emoji,description').order('ordre'),
    supabase.from('niches').select('id,categorie_id,nom,description,miniature').order('ordre'),
  ]);
  const nomCat = (id: number) => (cats || []).find((c: any) => c.id === id)?.nom || '—';

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Catalogue</p>
        <h1 style={{ margin: '4px 0 6px' }}>Catalogue</h1>
        <p className="muted" style={{ margin: 0 }}>Organisez les catégories, puis les niches.</p>
      </div>
      <>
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
    </div>
  );
}
