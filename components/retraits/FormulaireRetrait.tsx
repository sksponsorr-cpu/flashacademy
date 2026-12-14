'use client';

// Demande de retrait par mobile money, étape par étape : montant, pays, opérateur, nom, numéro, aperçu.
import { useState } from 'react';
import { demanderRetrait } from '@/app/espace/partenaire/retraits/actions';
import { RETRAIT, PAYS_RETRAIT, operateursDe, calculerRetrait, numeroValide } from '@/lib/retraits/config';

type Ligne = { id: number; montant_usd: number; frais_usd?: number; net_usd?: number; statut: string; created_at: string };

const ETAPES = ['Montant', 'Pays', 'Opérateur', 'Nom du compte', 'Numéro', 'Aperçu'];
const usd = (n: number) => `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;

export default function FormulaireRetrait({ historique, solde }: { historique: Ligne[]; solde: number }) {
  const [etape, setEtape] = useState(0);
  const [montant, setMontant] = useState('');
  const [pays, setPays] = useState('');
  const [operateur, setOperateur] = useState('');
  const [nomCompte, setNomCompte] = useState('');
  const [numero, setNumero] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [ok, setOk] = useState(false);

  const m = Number(montant);
  const apercu = calculerRetrait(Number.isFinite(m) ? m : 0);

  // Vérifie l'étape courante avant de passer à la suivante.
  function suivant() {
    setErreur('');
    if (etape === 0) {
      if (!(m >= RETRAIT.min)) return setErreur(`Le minimum est de ${RETRAIT.min} $.`);
      if (m > RETRAIT.max) return setErreur(`Le maximum est de ${RETRAIT.max} $.`);
      if (m > solde) return setErreur(`Votre solde disponible est de ${usd(solde)}.`);
    }
    if (etape === 1 && !pays) return setErreur('Choisissez votre pays.');
    if (etape === 2 && !operateur) return setErreur('Choisissez votre opérateur.');
    if (etape === 3 && nomCompte.trim().length < 3) return setErreur('Indiquez le nom du compte.');
    if (etape === 4 && !numeroValide(numero)) return setErreur('Numéro invalide : 8 à 15 chiffres.');
    setEtape((e) => e + 1);
  }

  async function confirmer() {
    setEnvoi(true);
    setErreur('');
    const fd = new FormData();
    fd.set('montant', montant);
    fd.set('pays', pays);
    fd.set('operateur', operateur);
    fd.set('nom_compte', nomCompte);
    fd.set('numero', numero);
    const r = await demanderRetrait(fd);
    setEnvoi(false);
    if (r.ok) setOk(true);
    else setErreur(r.message || 'Demande impossible.');
  }

  if (ok) {
    return (
      <div className="card" style={{ padding: 22, textAlign: 'center', display: 'grid', gap: 10 }}>
        <strong style={{ fontSize: 18 }}>Demande envoyée</strong>
        <p className="muted" style={{ margin: 0 }}>Traitement sous 24 heures. Vous suivez son statut ci-dessous.</p>
        <button className="btn sm" onClick={() => window.location.reload()}>Nouvelle demande</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="card" style={{ padding: 22, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }} className="muted">
          <span>Étape {etape + 1} sur {ETAPES.length} · {ETAPES[etape]}</span>
          <span>Disponible : {usd(solde)}</span>
        </div>

        {etape === 0 && (
          <label style={{ display: 'grid', gap: 8 }}>
            Montant à retirer ({RETRAIT.min} $ à {RETRAIT.max} $)
            <input type="number" inputMode="decimal" min={RETRAIT.min} max={RETRAIT.max} step="0.01" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder="Ex. 50" />
          </label>
        )}

        {etape === 1 && (
          <div style={{ display: 'grid', gap: 8 }}>
            {PAYS_RETRAIT.map((p) => (
              <button key={p.nom} type="button" className={`btn ${pays === p.nom ? '' : 'ghost'}`} onClick={() => { setPays(p.nom); setOperateur(''); }} style={{ justifyContent: 'space-between' }}>
                {p.nom}
              </button>
            ))}
          </div>
        )}

        {etape === 2 && (
          <div style={{ display: 'grid', gap: 8 }}>
            <span className="muted" style={{ fontSize: 14 }}>Mobile money disponible en {pays} :</span>
            {operateursDe(pays).map((o) => (
              <button key={o} type="button" className={`btn ${operateur === o ? '' : 'ghost'}`} onClick={() => setOperateur(o)}>{o}</button>
            ))}
          </div>
        )}

        {etape === 3 && (
          <label style={{ display: 'grid', gap: 8 }}>
            Nom du titulaire du compte
            <input value={nomCompte} onChange={(e) => setNomCompte(e.target.value)} autoComplete="name" placeholder="Nom et prénom" />
          </label>
        )}

        {etape === 4 && (
          <label style={{ display: 'grid', gap: 8 }}>
            Numéro {operateur}
            <input type="tel" inputMode="tel" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Ex. 699 000 000" />
          </label>
        )}

        {etape === 5 && (
          <div style={{ display: 'grid', gap: 10 }}>
            <Ligne2 libelle="Montant demandé" valeur={usd(apercu.montant)} />
            <Ligne2 libelle={`Frais (${Math.round(RETRAIT.fraisPct * 100)} %)`} valeur={`− ${usd(apercu.frais)}`} />
            <Ligne2 libelle="Vous recevrez" valeur={usd(apercu.net)} gras />
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              {pays} · {operateur} · {nomCompte} · {numero}
            </p>
          </div>
        )}

        {erreur && <p style={{ color: 'var(--red)', margin: 0, fontSize: 14 }}>{erreur}</p>}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" className="btn ghost sm" onClick={() => setEtape((e) => Math.max(0, e - 1))} disabled={etape === 0 || envoi}>Précédent</button>
          {etape < ETAPES.length - 1 ? (
            <button type="button" className="btn sm" onClick={suivant}>Suivant</button>
          ) : (
            <button type="button" className="btn sm" onClick={confirmer} disabled={envoi}>{envoi ? 'Envoi…' : 'Confirmer le retrait'}</button>
          )}
        </div>
      </div>

      <section style={{ display: 'grid', gap: 10 }}>
        <strong>Mes demandes</strong>
        {historique.length === 0 && <p className="muted">Aucune demande pour le moment.</p>}
        {historique.map((h) => (
          <div key={h.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, gap: 10 }}>
            <div>
              <strong>{usd(h.montant_usd)}</strong>
              <div className="muted" style={{ fontSize: 13 }}>
                {h.net_usd ? `Reçu : ${usd(h.net_usd)} · ` : ''}{new Date(h.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
              </div>
            </div>
            <span className="pastille">{h.statut === 'attente' ? 'En attente' : h.statut === 'paye' ? 'Payé' : 'Refusé'}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

function Ligne2({ libelle, valeur, gras }: { libelle: string; valeur: string; gras?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: gras ? 800 : 400, fontSize: gras ? 18 : 15 }}>
      <span>{libelle}</span>
      <span>{valeur}</span>
    </div>
  );
}
