'use client';

// Zone de publication d'un texte : le membre écrit, les catégories sont déduites automatiquement.
import { useState } from 'react';
import { publierTexte } from '@/app/espace/recettes/actions';

export default function ComposerTexte() {
  const [texte, setTexte] = useState('');
  const [etat, setEtat] = useState<'idle' | 'envoi' | 'ok' | 'erreur'>('idle');
  const [erreur, setErreur] = useState('');

  async function publier() {
    setEtat('envoi');
    const r = await publierTexte(texte);
    if (r.ok) { setTexte(''); setEtat('ok'); setTimeout(() => setEtat('idle'), 2200); }
    else { setEtat('erreur'); setErreur(r.message || 'Publication impossible.'); }
  }

  return (
    <div className="card" style={{ display: 'grid', gap: 10, padding: 16 }}>
      <textarea value={texte} maxLength={1000} onChange={(e) => setTexte(e.target.value)} rows={3} placeholder="Partage une astuce, une recette, une idée…" style={{ width: '100%', padding: 12, borderRadius: 16, border: '1px solid var(--line)', background: 'var(--card2, #131829)', color: 'inherit', font: 'inherit', resize: 'vertical' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <span className="muted" style={{ fontSize: 13 }}>{etat === 'ok' ? 'Publié ✓' : erreur && etat === 'erreur' ? erreur : `${texte.length}/1000`}</span>
        <button type="button" onClick={publier} disabled={!texte.trim() || etat === 'envoi'} style={{ border: 0, borderRadius: 999, padding: '10px 18px', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer', opacity: !texte.trim() ? 0.4 : 1 }}>{etat === 'envoi' ? 'Envoi…' : 'Publier'}</button>
      </div>
    </div>
  );
}
