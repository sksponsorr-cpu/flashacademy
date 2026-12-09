'use client';

// Ouvre la fenêtre d'impression : la personne peut enregistrer le certificat en PDF.
export default function ImprimerBouton() {
  return (
    <button type="button" className="btn" onClick={() => window.print()}>
      Télécharger en PDF
    </button>
  );
}
