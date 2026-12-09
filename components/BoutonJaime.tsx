'use client';

import { useState, useTransition } from 'react';
import { basculerLike } from '@/app/espace/commentaires-actions';

// Bouton « j'aime » instantané : l'état change tout de suite, puis le serveur confirme.
// Si l'envoi échoue, l'état revient en arrière et un message le signale.
export default function BoutonJaime({ commentId, cours, aime, total }: { commentId: string; cours: string; aime: boolean; total: number }) {
  const [etat, setEtat] = useState({ aime, total });
  const [erreur, setErreur] = useState(false);
  const [, startTransition] = useTransition();

  function cliquer() {
    const precedent = etat;
    const nouveau = { aime: !etat.aime, total: etat.total + (etat.aime ? -1 : 1) };
    setEtat(nouveau);
    setErreur(false);
    startTransition(async () => {
      const r = await basculerLike(commentId, cours, precedent.aime);
      if (r.ok) setEtat({ aime: r.aime, total: r.total });
      else { setEtat(precedent); setErreur(true); }
    });
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <button
        type="button"
        onClick={cliquer}
        aria-pressed={etat.aime}
        style={{ border: 0, background: etat.aime ? 'rgba(255,59,48,.12)' : 'transparent', color: etat.aime ? '#ff3b30' : 'var(--muted)', font: 'inherit', fontSize: 14, fontWeight: 600, padding: '6px 12px', borderRadius: 999, cursor: 'pointer', transition: 'background .2s, color .2s, transform .15s' }}
        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(.94)')}
        onMouseUp={(e) => (e.currentTarget.style.transform = 'none')}
      >
        {etat.aime ? '♥' : '♡'} {etat.total}
      </button>
      {erreur && <small style={{ color: '#ff3b30' }}>Action impossible, réessaie.</small>}
    </span>
  );
}
