import Link from 'next/link';
import { session } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Favoris() {
  const { supabase, profil } = await session();

  const { data } = await supabase
    .from('favoris')
    .select('course_id, courses(id, title, level, emoji, thumb, statut, modules(id))')
    .eq('user_id', profil.id)
    .order('created_at', { ascending: false });

  const formations = (data || []).map((f: any) => f.courses).filter((c: any) => c && c.statut === 'published');

  return (
    <>
      <h1>Mes favoris</h1>
      {formations.length === 0 && (
        <div className="card">
          <p className="muted">Aucun favori pour le moment. Ouvrez une formation et ajoutez-la avec le bouton ♡.</p>
          <Link className="btn sm" href="/espace/formations">Parcourir les formations</Link>
        </div>
      )}
      <div className="grid">
        {formations.map((c: any) => (
          <Link key={c.id} href={`/espace/formations/${c.id}`} className="card lift" style={{ display: 'block' }}>
            <div className="row">
              <div className="tile-emoji">{c.emoji || '🎓'}</div>
              <div className="grow">
                <h3>{c.title}</h3>
                <div className="muted">{c.level} · {(c.modules || []).length} modules</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
