import { redirect } from 'next/navigation';
import { session } from '@/lib/session';

export const dynamic = 'force-dynamic';

const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;

export default async function Statistiques() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (profil?.role !== 'partenaire' && profil?.role !== 'admin') redirect('/espace');

  const [{ count: abonnes }, { data: formations }, { data: lignes }] = await Promise.all([
    supabase.from('abonnements_formateurs').select('*', { count: 'exact', head: true }).eq('formateur_id', user.id),
    supabase.from('courses').select('id, title').eq('partner_id', user.id),
    supabase.from('lignes_commission').select('montant').eq('formateur_id', user.id),
  ]);

  const revenus = (lignes || []).reduce((a: number, l: any) => a + (l.montant || 0), 0);

  return (
    <>
      <h1>Mes statistiques</h1>
      <p className="muted">Une vue d’ensemble de tes formations, de ton audience et de tes revenus.</p>

      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', margin: '20px 0' }}>
        <div className="card"><span className="muted" style={{ fontSize: 13 }}>Formations</span><strong style={{ display: 'block', fontSize: 28 }}>{(formations || []).length}</strong></div>
        <div className="card"><span className="muted" style={{ fontSize: 13 }}>Abonnés</span><strong style={{ display: 'block', fontSize: 28 }}>{abonnes || 0}</strong></div>
        <div className="card"><span className="muted" style={{ fontSize: 13 }}>Revenus validés</span><strong style={{ display: 'block', fontSize: 22 }}>{fcfa(revenus)}</strong></div>
      </div>

      <h2>Par formation</h2>
      {(formations || []).length === 0 && <p className="muted">Tu n’as pas encore publié de formation.</p>}
      {(formations || []).map((f: any) => (
        <div key={f.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span>{f.title}</span>
          <span className="muted" style={{ fontSize: 14 }}>Vues : non suivies pour l’instant</span>
        </div>
      ))}
      <p className="muted" style={{ fontSize: 14, marginTop: 18 }}>
        Les vues par formation et le détail des revenus seront disponibles après la mise en place du suivi des visionnages et de la clôture des périodes.
      </p>
    </>
  );
}
