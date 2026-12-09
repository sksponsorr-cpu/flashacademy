import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { supabaseService } from '@/lib/supabase/service';
import { calculerApercu, REPARTITION, PONDERATIONS, type Entree } from './calcul';
import { validerCloture } from './actions';

export const dynamic = 'force-dynamic';

const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;

export default async function Commissions({ searchParams }: { searchParams: { debut?: string; fin?: string; frais?: string; remboursements?: string; ajustements?: string; ok?: string } }) {
  const { profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');

  const entree: Entree = {
    debut: searchParams.debut || '',
    fin: searchParams.fin || '',
    frais: Number(searchParams.frais || 0),
    remboursements: Number(searchParams.remboursements || 0),
    ajustements: Number(searchParams.ajustements || 0),
  };
  const db = supabaseService();
  const apercu = entree.debut && entree.fin ? await calculerApercu(db, entree) : null;

  const { data: noms } = await db.from('profiles').select('id, name');
  const nom = (id: string) => (noms || []).find((p: any) => p.id === id)?.name || 'Formateur';

  return (
    <>
      <h1>Clôture des revenus</h1>
      <p className="muted">Choisis la période, vérifie l’aperçu, puis valide. Une période validée ne peut plus être modifiée.</p>
      <p className="muted" style={{ fontSize: 14 }}>Répartition : {REPARTITION.flashacademy} % plateforme, {REPARTITION.formateurs} % formateurs. Pondérations : visionnages {PONDERATIONS.temps} %, likes {PONDERATIONS.likes} %, avis {PONDERATIONS.avis} %.</p>

      {searchParams.ok && <div className="card" style={{ borderColor: 'var(--green, #30d158)' }}>Période clôturée et montants enregistrés.</div>}

      <form method="get" className="card" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
        <label>Du<input type="date" name="debut" defaultValue={entree.debut} /></label>
        <label>Au<input type="date" name="fin" defaultValue={entree.fin} /></label>
        <label>Frais (FCFA)<input type="number" name="frais" defaultValue={entree.frais} min={0} /></label>
        <label>Remboursements (FCFA)<input type="number" name="remboursements" defaultValue={entree.remboursements} min={0} /></label>
        <label>Ajustements (FCFA)<input type="number" name="ajustements" defaultValue={entree.ajustements} /></label>
        <button className="btn" type="submit" style={{ alignSelf: 'end' }}>Calculer l’aperçu</button>
      </form>

      {apercu && (
        <>
          <div className="card" style={{ marginTop: 16, display: 'grid', gap: 8 }}>
            <div>Encaissé sur la période : <strong>{fcfa(apercu.encaisse)}</strong></div>
            <div>Revenu net : <strong>{fcfa(apercu.revenu)}</strong></div>
            <div>Part plateforme : <strong>{fcfa(apercu.resultat.partFlashacademy)}</strong></div>
            <div>Enveloppe formateurs : <strong>{fcfa(apercu.resultat.enveloppeFormateurs)}</strong></div>
            {apercu.resultat.reste > 0 && <div className="muted">Reste non distribué (arrondis) : {fcfa(apercu.resultat.reste)}</div>}
          </div>

          <h2 style={{ marginTop: 24 }}>Par formateur</h2>
          {apercu.resultat.lignes.length === 0 && <p className="muted">Aucun formateur avec une activité sur la période.</p>}
          {apercu.resultat.lignes.map((l) => (
            <div key={l.formateurId} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span>{nom(l.formateurId)}</span>
              <strong>{fcfa(l.montant)}</strong>
            </div>
          ))}

          <form action={validerCloture} style={{ marginTop: 20 }}>
            <input type="hidden" name="debut" value={entree.debut} />
            <input type="hidden" name="fin" value={entree.fin} />
            <input type="hidden" name="frais" value={entree.frais} />
            <input type="hidden" name="remboursements" value={entree.remboursements} />
            <input type="hidden" name="ajustements" value={entree.ajustements} />
            <button className="btn" type="submit" disabled={apercu.revenu <= 0}>Valider et clôturer la période</button>
          </form>
        </>
      )}
    </>
  );
}
