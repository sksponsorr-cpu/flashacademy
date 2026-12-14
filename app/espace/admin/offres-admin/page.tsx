import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin, fcfa } from '@/lib/access';
import AccesManuel from '@/components/AccesManuel';
import { ajouterOffre, supprimerOffre, modifierOffre } from '@/app/espace/actions';

export const dynamic = 'force-dynamic';

// Rubrique « Offres » : définir les formules, leurs prix et leurs avantages. Sur sa propre page.
export default async function OffresAdmin() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data: offres } = await supabase.from('offers').select('*').order('price');

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Offres</p>
        <h1 style={{ margin: '4px 0 6px' }}>Offres</h1>
        <p className="muted" style={{ margin: 0 }}>Définissez les formules, leurs prix et leurs avantages.</p>
      </div>
      <>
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
    </div>
  );
}
