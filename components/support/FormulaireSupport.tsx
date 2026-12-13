'use client';

// Formulaire de contact du support : sujet, message, confirmation animée.
import { useState } from 'react';
import { envoyerSupport } from '@/app/espace/support/actions';

const SUJETS = ['Une formation', 'Mon paiement', 'Mon compte', 'Devenir partenaire', 'Autre'];

export default function FormulaireSupport() {
  const [sujet, setSujet] = useState('');
  const [message, setMessage] = useState('');
  const [etat, setEtat] = useState<'idle' | 'envoi' | 'ok' | 'erreur'>('idle');
  const [erreur, setErreur] = useState('');

  async function envoyer() {
    setEtat('envoi');
    const fd = new FormData();
    fd.set('sujet', sujet);
    fd.set('message', message);
    const r = await envoyerSupport(fd);
    if (r.ok) { setEtat('ok'); setMessage(''); setSujet(''); }
    else { setEtat('erreur'); setErreur(r.message || 'Envoi impossible.'); }
  }

  if (etat === 'ok') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36, animation: 'page-entree .6s cubic-bezier(.22,1,.36,1) both' }}>
        <div style={{ fontSize: 40 }}>✓</div>
        <h1 style={{ fontSize: 26 }}>Message envoyé</h1>
        <p className="muted">L’équipe te répond dans les 48 heures.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 620, margin: '0 auto', display: 'grid', gap: 18 }}>
      <div>
        <p style={{ color: '#4f8cff', letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, margin: 0 }}>Support</p>
        <h1 style={{ margin: '6px 0' }}>Écrire au support</h1>
        <p className="muted" style={{ margin: 0 }}>Décris ton problème. L’équipe le reçoit directement.</p>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {SUJETS.map((s) => (
          <button key={s} type="button" onClick={() => setSujet(s)} style={{ border: '1px solid var(--line)', background: sujet === s ? 'var(--text)' : 'transparent', color: sujet === s ? 'var(--bg)' : 'inherit', borderRadius: 999, padding: '9px 16px', font: 'inherit', fontSize: 14, cursor: 'pointer', transition: 'all .3s cubic-bezier(.22,1,.36,1)' }}>{s}</button>
        ))}
      </div>
      <textarea value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} rows={7} placeholder="Ton message" style={{ width: '100%', padding: 16, borderRadius: 18, border: '1px solid var(--line)', background: 'var(--card, #0f1220)', color: 'inherit', font: 'inherit', fontSize: 16, resize: 'vertical' }} />
      {erreur && <span style={{ color: '#ff5f57' }}>{erreur}</span>}
      <button type="button" onClick={envoyer} disabled={!sujet || !message.trim() || etat === 'envoi'} style={{ border: 0, borderRadius: 999, padding: 16, font: 'inherit', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer', opacity: !sujet || !message.trim() ? 0.4 : 1, transition: 'opacity .3s' }}>
        {etat === 'envoi' ? 'Envoi…' : 'Envoyer au support'}
      </button>
    </div>
  );
}
