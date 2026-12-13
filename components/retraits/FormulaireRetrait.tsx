'use client';

// Demande de retrait : pays, monnaie, mode de paiement, montant (5 $ minimum). Traitement sous 24 h.
import { useState } from 'react';
import { demanderRetrait } from '@/app/espace/partenaire/retraits/actions';

const PAYS = ['Côte d’Ivoire', 'Sénégal', 'Cameroun', 'RD Congo', 'Bénin', 'Togo', 'Burkina Faso', 'Mali', 'Niger', 'Guinée', 'Gabon', 'Congo', 'Autre'];
const MODES = ['Mobile money', 'Virement bancaire', 'Carte'];
const DEVISES = ['USD', 'EUR', 'XOF', 'XAF', 'GNF', 'CDF'];

type Ligne = { id: number; montant_usd: number; devise: string; statut: string; created_at: string };

export default function FormulaireRetrait({ historique }: { historique: Ligne[] }) {
  const [etape, setEtape] = useState(0);
  const [montant, setMontant] = useState('5');
  const [pays, setPays] = useState('');
  const [devise, setDevise] = useState('USD');
  const [mode, setMode] = useState('');
  const [coordonnees, setCoordonnees] = useState('');
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [ok, setOk] = useState(false);

  async function envoyer() {
    setEnvoi(true); setMessage('');
    const fd = new FormData();
    fd.set('montant', montant); fd.set('pays', pays); fd.set('devise', devise); fd.set('mode', mode); fd.set('coordonnees', coordonnees);
    const r = await demanderRetrait(fd);
    setEnvoi(false);
    if (r.ok) setOk(true); else setMessage(r.message || 'Demande impossible.');
  }

  const bouton: React.CSSProperties = { border: 0, borderRadius: 999, padding: '14px 22px', font: 'inherit', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer' };
  const champ: React.CSSProperties = { width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid var(--line)', background: 'var(--card2, #131829)', color: 'inherit', font: 'inherit', fontSize: 16, marginTop: 6 };

  if (ok) return <div className="card" style={{ textAlign: 'center', padding: 34 }}><h1>Demande envoyée</h1><p className="muted">Ton retrait est traité sous 24 heures.</p></div>;

  return (
    <div style={{ maxWidth: 620, margin: '0 auto', display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {['Pays', 'Paiement', 'Montant'].map((n, i) => (
          <div key={n} style={{ flex: 1 }}>
            <div style={{ height: 4, borderRadius: 99, background: i <= etape ? 'linear-gradient(90deg,#4f8cff,#8b5cf6)' : 'var(--line)', transition: 'background .4s' }} />
            <small style={{ fontWeight: i === etape ? 700 : 500, color: i === etape ? 'inherit' : 'var(--muted)' }}>{i + 1}. {n}</small>
          </div>
        ))}
      </div>

      {etape === 0 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Où es-tu ?</h1>
          <label>Pays<select style={champ} value={pays} onChange={(e) => setPays(e.target.value)}><option value="">Choisir</option>{PAYS.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Monnaie<select style={champ} value={devise} onChange={(e) => setDevise(e.target.value)}>{DEVISES.map((d) => <option key={d}>{d}</option>)}</select></label>
          <button type="button" style={{ ...bouton, opacity: pays ? 1 : 0.4 }} disabled={!pays} onClick={() => setEtape(1)}>Continuer</button>
        </section>
      )}

      {etape === 1 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Comment veux-tu être payé ?</h1>
          <div style={{ display: 'grid', gap: 10 }}>
            {MODES.map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} className="card lift" style={{ textAlign: 'left', cursor: 'pointer', border: mode === m ? '2px solid #4f8cff' : undefined }}>{m}</button>
            ))}
          </div>
          <label>Numéro ou coordonnées<input style={champ} value={coordonnees} onChange={(e) => setCoordonnees(e.target.value)} placeholder="Ex : numéro Mobile money, ou IBAN" /></label>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" style={{ ...bouton, background: 'rgba(255,255,255,.08)' }} onClick={() => setEtape(0)}>Retour</button>
            <button type="button" style={{ ...bouton, opacity: mode && coordonnees.trim().length >= 3 ? 1 : 0.4 }} disabled={!mode || coordonnees.trim().length < 3} onClick={() => setEtape(2)}>Continuer</button>
          </div>
        </section>
      )}

      {etape === 2 && (
        <section style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Montant</h1>
          <label>Montant en dollars (minimum 5 $)<input type="number" min={5} step="0.01" style={champ} value={montant} onChange={(e) => setMontant(e.target.value)} /></label>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Le paiement est converti dans ta monnaie ({devise}) et envoyé sous 24 heures.</p>
          {message && <span style={{ color: '#ff5f57' }}>{message}</span>}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" style={{ ...bouton, background: 'rgba(255,255,255,.08)' }} onClick={() => setEtape(1)}>Retour</button>
            <button type="button" style={bouton} disabled={envoi} onClick={envoyer}>{envoi ? 'Envoi…' : 'Demander mon retrait'}</button>
          </div>
        </section>
      )}

      {historique.length > 0 && (
        <section style={{ display: 'grid', gap: 8 }}>
          <strong>Mes demandes</strong>
          {historique.map((h) => (
            <div key={h.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', padding: 14 }}>
              <span>{Number(h.montant_usd).toFixed(2)} $ ({h.devise})</span>
              <span className="muted">{h.statut === 'attente' ? 'En attente' : h.statut === 'paye' ? 'Payé' : 'Refusé'}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
