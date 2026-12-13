import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { traiterRetrait } from './actions';

export const dynamic = 'force-dynamic';

export default async function RetraitsAdmin() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data } = await supabase
    .from('demandes_retrait')
    .select('id, montant_usd, devise, pays, mode_paiement, coordonnees, statut, created_at, profiles(name)')
    .order('created_at', { ascending: false })
    .limit(100);
  const liste = data || [];
  const attente = liste.filter((r: any) => r.statut === 'attente');

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1 style={{ margin: 0 }}>Retraits</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>{attente.length} demande(s) à traiter sous 24 heures</p>
      </div>
      {liste.length === 0 && <p className="muted">Aucune demande de retrait.</p>}
      {liste.map((r: any) => (
        <article key={r.id} className="card" style={{ display: 'grid', gap: 10, opacity: r.statut === 'attente' ? 1 : 0.6 }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <strong>{Number(r.montant_usd).toFixed(2)} $ → {r.devise}</strong>
            <span className="muted" style={{ fontSize: 13 }}>{r.profiles?.name || 'Partenaire'} · {new Date(r.created_at).toLocaleDateString('fr-FR')}</span>
          </header>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>{r.pays} · {r.mode_paiement} · {r.coordonnees}</p>
          {r.statut === 'attente' ? (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <form action={traiterRetrait}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="statut" value="refuse" /><button className="btn ghost" type="submit">Refuser</button></form>
              <form action={traiterRetrait}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="statut" value="paye" /><button className="btn" type="submit">Marquer payé</button></form>
            </div>
          ) : (
            <span style={{ fontSize: 13, fontWeight: 700 }}>{r.statut === 'paye' ? 'Payé' : 'Refusé'}</span>
          )}
        </article>
      ))}
    </div>
  );
}
