import Link from 'next/link';
import { session } from '@/lib/session';
import { initiale } from '@/lib/access';
import Certifie from '@/components/Certifie';

export const dynamic = 'force-dynamic';

export default async function Membres() {
  const { supabase } = await session();
  const { data } = await supabase
    .from('profiles')
    .select('id,name,role,head,photo,certifie')
    .eq('banned', false)
    .order('name');

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 4 }}>Membres de la communauté</h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 16 }}>
        Touchez un profil pour le découvrir.
      </p>

      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {(data || []).map((m: any) => (
          <Link
            key={m.id}
            href={`/espace/membres/${m.id}`}
            className="card lift row"
            style={{ marginBottom: 0, padding: '14px 16px', borderRadius: 16, gap: 12 }}
          >
            <div
              className="avatar"
              style={{
                width: 40,
                height: 40,
                fontSize: 15,
                ...(m.photo ? { backgroundImage: `url('${m.photo}')` } : {}),
              }}
            >
              {m.photo ? '' : initiale(m.name)}
            </div>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 14.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {m.name}
                </strong>
                <Certifie certifie={m.certifie} role={m.role} />
                {m.role !== 'membre' && <span className="tag" style={{ fontSize: 10, padding: '3px 8px' }}>{m.role}</span>}
              </div>
              {m.head && (
                <div
                  className="muted"
                  style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}
                >
                  {m.head}
                </div>
              )}
            </div>
            <span className="muted" style={{ fontSize: 18 }}>›</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
