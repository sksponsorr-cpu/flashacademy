import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { libelleStatut } from '@/lib/statuts';

export const dynamic = 'force-dynamic';

// Vue d'ensemble de l'espace formateur : chiffres clés, accès rapides, formations récentes.
export default async function VueEnsemble() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');
  const { data } = await supabase
    .from('courses')
    .select('id,title,thumb,level,statut,modules(id)')
    .eq('partner_id', profil.id)
    .order('id', { ascending: false });
  const formations = data || [];
  const publiees = formations.filter((c: any) => (c.statut || 'published') === 'published').length;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Vue d’ensemble</p>
        <h1 style={{ margin: '4px 0 6px' }}>Bonjour {profil.name || ''}</h1>
        <p className="muted" style={{ margin: 0 }}>Tes formations, tes revenus et tes retraits au même endroit.</p>
      </div>

      <div className="grille trois">
        <div className="card" style={{ padding: 15 }}><small className="muted">Formations</small><strong style={{ display: 'block', fontSize: 22, marginTop: 4 }}>{formations.length}</strong></div>
        <div className="card" style={{ padding: 15 }}><small className="muted">Publiées</small><strong style={{ display: 'block', fontSize: 22, marginTop: 4 }}>{publiees}</strong></div>
        <div className="card" style={{ padding: 15 }}><small className="muted">En attente</small><strong style={{ display: 'block', fontSize: 22, marginTop: 4 }}>{formations.length - publiees}</strong></div>
      </div>

      <div className="grille deux">
        <Link href="/espace/partenaire/revenus" className="card lift" style={{ color: 'inherit', textDecoration: 'none', padding: 16 }}>
          <strong style={{ fontSize: 15 }}>Revenus</strong>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>Période en cours et montants validés.</p>
        </Link>
        <Link href="/espace/partenaire/retraits" className="card lift" style={{ color: 'inherit', textDecoration: 'none', padding: 16 }}>
          <strong style={{ fontSize: 15 }}>Retraits</strong>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>Demander un retrait, suivre son statut.</p>
        </Link>
      </div>

      <section style={{ display: 'grid', gap: 10 }}>
        <strong>Mes formations</strong>
        {formations.length === 0 && <p className="muted">Tu n’as pas encore publié de formation.</p>}
        {formations.map((c: any) => (
          <div key={c.id} className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14 }}>
            {c.thumb && <img src={c.thumb} alt="" loading="lazy" style={{ width: 90, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12, flexShrink: 0 }} />}
            <div style={{ minWidth: 0, flex: 1 }}>
              <strong style={{ display: 'block', wordBreak: 'break-word' }}>{c.title}</strong>
              <span className="muted" style={{ fontSize: 13 }}>{(c.modules || []).length} module(s){c.level ? ` · ${c.level}` : ''}</span>
            </div>
            <span className="pastille">{libelleStatut(c.statut)}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
