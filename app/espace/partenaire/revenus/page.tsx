// Revenus du formateur connecté uniquement. Présentation en cartes en verre.
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';

export const dynamic = 'force-dynamic';

const montant = (n: number) => `${Number(n || 0).toLocaleString('fr-FR')} FCFA`;
const mois = (d: string) => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

export default async function Revenus() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');

  const { data } = await supabase
    .from('lignes_commission')
    .select('montant, score, periode_id, periodes_commission(debut, fin, cloturee_le)')
    .eq('formateur_id', profil.id)
    .order('periode_id', { ascending: false });

  const lignes: any[] = data || [];
  const encours = lignes.find((l) => !l.periodes_commission?.cloturee_le);
  const validees = lignes.filter((l) => l.periodes_commission?.cloturee_le);
  const totalValide = validees.reduce((s, l) => s + Number(l.montant || 0), 0);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Revenus</p>
        <h1 style={{ margin: '4px 0 6px' }}>Mes revenus</h1>
        <p className="muted" style={{ margin: 0 }}>Le détail de tes périodes et des montants validés.</p>
      </div>

      <div className="grille deux">
        <div className="solde" style={{ padding: 22, borderRadius: 24, color: '#fff', background: 'linear-gradient(135deg,#1d3bff,#5b2ca0)' }}>
          <small style={{ opacity: .85 }}>Période en cours</small>
          <strong style={{ display: 'block', fontSize: 30, marginTop: 6 }}>{encours ? montant(encours.montant) : '—'}</strong>
          <small style={{ opacity: .8 }}>{encours ? 'Montant estimé avant clôture' : 'Les montants apparaissent après le calcul mensuel.'}</small>
        </div>
        <div className="card" style={{ padding: 22 }}>
          <small className="muted">Total validé</small>
          <strong style={{ display: 'block', fontSize: 30, marginTop: 6 }}>{validees.length ? montant(totalValide) : '—'}</strong>
          <small className="muted">{validees.length} ligne(s) de périodes clôturées</small>
        </div>
      </div>

      <section style={{ display: 'grid', gap: 10 }}>
        <strong>Historique</strong>
        {validees.length === 0 && <p className="muted">Aucune période validée pour le moment.</p>}
        {validees.map((l, i) => (
          <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16 }}>
            <span>{mois(l.periodes_commission.debut)}</span>
            <strong>{montant(l.montant)}</strong>
          </div>
        ))}
      </section>

      <p className="muted" style={{ fontSize: 13, margin: 0 }}>Les montants sont calculés à partir des visionnages terminés, des avis et des likes des comptes ayant un abonnement actif.</p>
    </div>
  );
}
