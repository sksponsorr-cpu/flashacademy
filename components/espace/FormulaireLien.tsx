'use client';

import { useState, useTransition } from 'react';
import { creerLienAffilie } from '@/app/espace/partenaire/gains/actions';

export default function FormulaireLien() {
  const [nom, setNom] = useState('');
  const [message, setMessage] = useState('');
  const [enCours, demarrer] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        demarrer(async () => {
          const fd = new FormData();
          fd.set('nom', nom);
          const r = await creerLienAffilie(fd);
          setMessage(r.ok ? 'Lien créé.' : r.message || 'Erreur.');
          if (r.ok) setNom('');
        });
      }}
      style={{ display: 'grid', gap: 8, background: '#fff', color: '#111', borderRadius: 20, padding: 16 }}
    >
      <strong>Nouveau lien</strong>
      <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex : Lien TikTok" maxLength={80} style={{ padding: '12px 14px', borderRadius: 14, border: '1px solid #ddd', font: 'inherit' }} />
      <button type="submit" disabled={enCours || !nom.trim()} style={{ border: 0, borderRadius: 999, padding: 14, fontWeight: 700, color: '#fff', background: '#e0262c', cursor: 'pointer' }}>{enCours ? 'Création…' : 'Créer le lien'}</button>
      {message && <small style={{ color: '#555' }}>{message}</small>}
    </form>
  );
}
