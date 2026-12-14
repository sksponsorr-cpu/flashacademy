import Link from 'next/link';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { libelleStatut } from '@/lib/statuts';

export const dynamic = 'force-dynamic';

// Liste des formations publiées par le formateur connecté, avec accès à la publication.
export default async function MesFormations() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const { data } = await supabase
    .from('courses')
    .select('id, title, thumb, level, statut, modules(id)')
    .eq('partner_id', profil.id)
    .order('id', { ascending: false });
  const formations = (data || []) as any[];

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <p className="kicker" style={{ margin: 0 }}>Formations</p>
          <h1 style={{ margin: '4px 0 0' }}>Mes formations</h1>
        </div>
        <Link href="/espace/partenaire/nouvelle-formation" className="btn sm" style={{ textDecoration: 'none' }}>+ Publier une formation</Link>
      </div>

      {formations.length === 0 && <p className="muted">Vous n’avez encore publié aucune formation.</p>}

      {formations.map((c) => (
        <div key={c.id} className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 14 }}>
          {c.thumb && <img src={c.thumb} alt="" loading="lazy" style={{ width: 90, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12, flexShrink: 0 }} />}
          <div style={{ minWidth: 0, flex: 1 }}>
            <strong style={{ display: 'block', wordBreak: 'break-word' }}>{c.title}</strong>
            <span className="muted" style={{ fontSize: 13 }}>{(c.modules || []).length} module(s){c.level ? ` · ${c.level}` : ''}</span>
          </div>
          <span className="pastille">{libelleStatut(c.statut)}</span>
        </div>
      ))}
    </div>
  );
}
