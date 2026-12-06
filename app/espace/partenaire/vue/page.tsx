// Chemin : app/espace/partenaire/vue/page.tsx
// Vue générale du formateur. Chiffres lus dans la base pour ce seul formateur. Absence de donnée = « — ».
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { libelleStatut } from '@/lib/statuts';

export const dynamic = 'force-dynamic';

export default async function VueGenerale() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const { data } = await supabase
    .from('courses')
    .select('id, title, statut, modules(id)')
    .eq('partner_id', profil.id)
    .order('id', { ascending: false });

  const formations: any[] = data || [];
  const publiees = formations.filter((f) => f.statut === 'published' || f.statut === 'approved').length;
  const enAttente = formations.filter((f) => f.statut === 'submitted' || f.statut === 'under_review').length;

  return (
    <>
      <p className="muted" style={{ margin: 0 }}>
        <Link href="/espace/partenaire">← Espace partenaire</Link>
      </p>
      <h1>Vue générale</h1>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div><div className="muted">Formations</div><strong style={{ fontSize: 22 }}>{formations.length}</strong></div>
        <div><div className="muted">Publiées</div><strong style={{ fontSize: 22 }}>{publiees}</strong></div>
        <div><div className="muted">En attente</div><strong style={{ fontSize: 22 }}>{enAttente}</strong></div>
        <div><div className="muted">Vues</div><strong style={{ fontSize: 22 }}>—</strong></div>
        <div><div className="muted">Apprenants uniques</div><strong style={{ fontSize: 22 }}>—</strong></div>
        <div><div className="muted">Avis</div><strong style={{ fontSize: 22 }}>—</strong></div>
      </div>

      <div className="card">
        <strong>Mes formations</strong>
        {formations.length === 0 && <p className="muted" style={{ margin: '8px 0 0' }}>Aucune formation pour le moment.</p>}
        {formations.map((f) => (
          <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '8px 0', borderTop: '1px solid var(--border, #eee)' }}>
            <span>{f.title}<div className="muted" style={{ fontSize: 12 }}>{(f.modules || []).length} modules</div></span>
            <span className="tag">{libelleStatut(f.statut)}</span>
          </div>
        ))}
      </div>

      <p className="muted" style={{ fontSize: 12 }}>
        Les vues, apprenants, avis et likes apparaissent dès que les événements sont enregistrés.
      </p>
    </>
  );
}
