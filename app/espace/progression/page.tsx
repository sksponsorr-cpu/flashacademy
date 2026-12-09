import Link from 'next/link';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Progression() {
  const { supabase, user } = await session();
  if (!user) redirect('/connexion');

  const [{ data: cours }, { data: modules }, { data: faits }] = await Promise.all([
    supabase.from('courses').select('id, title, emoji').order('id'),
    supabase.from('modules').select('id, course_id'),
    supabase.from('progress').select('module_id').eq('user_id', user.id),
  ]);

  const fait = new Set((faits || []).map((f: any) => String(f.module_id)));
  const lignes = (cours || []).map((c: any) => {
    const mods = (modules || []).filter((m: any) => String(m.course_id) === String(c.id));
    const termines = mods.filter((m: any) => fait.has(String(m.id))).length;
    return { ...c, total: mods.length, termines };
  }).filter((c) => c.total > 0);

  const commencees = lignes.filter((c) => c.termines > 0 && c.termines < c.total);
  const terminees = lignes.filter((c) => c.total > 0 && c.termines === c.total);
  const aFaire = lignes.filter((c) => c.termines === 0);

  const bloc = (titre: string, items: typeof lignes, vide: string) => (
    <section style={{ marginTop: 28 }}>
      <h2>{titre} <span className="muted" style={{ fontSize: 16 }}>({items.length})</span></h2>
      {items.length === 0 && <p className="muted">{vide}</p>}
      {items.map((c) => {
        const pct = Math.round((c.termines / c.total) * 100);
        return (
          <Link key={c.id} href={`/espace/formations/${c.id}`} className="card lift" style={{ display: 'block', color: 'inherit' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
              <strong>{c.emoji ? c.emoji + ' ' : ''}{c.title}</strong>
              <span className="muted" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>{c.termines} / {c.total} modules</span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: 'var(--line)', marginTop: 12, overflow: 'hidden' }}>
              <span style={{ display: 'block', height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,var(--accent),var(--accent2))', borderRadius: 99, transition: 'width .6s cubic-bezier(.22,1,.36,1)' }} />
            </div>
            {c.termines === c.total && (
              <span style={{ display: 'inline-block', marginTop: 10, fontSize: 14, color: 'var(--accent)', fontWeight: 600 }}>Obtenir mon certificat →</span>
            )}
          </Link>
        );
      })}
    </section>
  );

  return (
    <>
      <h1>Ma progression</h1>
      <p className="muted">Ce que tu as terminé, et ce qu’il te reste à faire.</p>
      {lignes.length === 0 && <p className="muted">Aucune formation pour le moment.</p>}
      {bloc('En cours', commencees, 'Aucune formation commencée.')}
      {bloc('À commencer', aFaire, 'Toutes tes formations sont commencées.')}
      {bloc('Terminées', terminees, 'Aucune formation terminée pour l’instant.')}
    </>
  );
}
