// Chemin : app/espace/partenaire/revenus/page.tsx
// Affiche uniquement les lignes du formateur connecté. Aucune donnée d'un autre formateur ni revenu global.
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';

export const dynamic = 'force-dynamic';

const fcfa = (n: number) => `${Number(n || 0).toLocaleString('fr-FR')} FCFA`;
const date = (d: string) => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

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
    <>
      <p className="muted" style={{ margin: 0 }}>
        <Link href="/espace/partenaire">← Espace partenaire</Link>
      </p>
      <h1>Mes revenus</h1>

      <div className="card">
        <div className="muted">Période en cours</div>
        <strong style={{ fontSize: 22 }}>{encours ? fcfa(encours.montant) : '—'}</strong>
        {!encours && (
          <p className="muted" style={{ margin: '8px 0 0' }}>
            Aucune période en cours. Les montants apparaissent après le calcul mensuel.
          </p>
        )}
      </div>

      <div className="card">
        <div className="muted">Total validé</div>
        <strong style={{ fontSize: 22 }}>{validees.length ? fcfa(totalValide) : '—'}</strong>
      </div>

      <div className="card">
        <strong>Historique</strong>
        {validees.length === 0 ? (
          <p className="muted" style={{ margin: '8px 0 0' }}>Aucune période validée pour le moment.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gap: 8 }}>
            {validees.map((l) => (
              <li key={l.periode_id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span>{date(l.periodes_commission.debut)}</span>
                <span>{fcfa(l.montant)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="muted" style={{ fontSize: 12 }}>
        Les montants sont calculés à partir des visionnages terminés, des avis et des likes des comptes ayant un abonnement actif.
      </p>
    </>
  );
}
