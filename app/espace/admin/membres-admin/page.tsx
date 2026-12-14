import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { basculerMembre, sauverCertification } from '@/app/espace/actions';

export const dynamic = 'force-dynamic';

// Rubrique « Membres » : consulter les membres, gérer leurs accès, bannir, certifier. Sur sa propre page.
export default async function MembresAdmin() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data: membres } = await supabase
    .from('profiles')
    .select('id,name,role,sub,banned')
    .order('name');

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Membres</p>
        <h1 style={{ margin: '4px 0 6px' }}>Membres</h1>
        <p className="muted" style={{ margin: 0 }}>Consultez les membres et gérez leurs accès.</p>
      </div>
      {true &&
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

    </div>
  );
}
