'use client';

// Information sur les cookies : le site n'utilise que les cookies nécessaires à la connexion.
// Le choix est mémorisé sur l'appareil ; rien n'est envoyé à des tiers.
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function BandeauCookies() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try { setVisible(!localStorage.getItem('cookies-ok')); } catch { setVisible(false); }
  }, []);
  if (!visible) return null;
  return (
    <div role="dialog" aria-label="Information sur les cookies" style={{ position: 'fixed', left: 12, right: 12, bottom: 96, zIndex: 40, maxWidth: 560, margin: '0 auto', padding: '16px 18px', borderRadius: 20, background: 'rgba(16,18,28,.92)', color: '#f4f5f8', border: '1px solid rgba(255,255,255,.1)', backdropFilter: 'blur(20px)', boxShadow: '0 20px 50px rgba(0,0,0,.4)', display: 'grid', gap: 12, fontSize: 14, lineHeight: 1.5 }}>
      <span>Ce site utilise des cookies nécessaires à votre connexion. Voir la <Link href="/confidentialite" style={{ color: '#7fa6ff' }}>politique de confidentialité</Link>.</span>
      <button type="button" onClick={() => { try { localStorage.setItem('cookies-ok', '1'); } catch {} setVisible(false); }} style={{ justifySelf: 'end', border: 0, borderRadius: 999, padding: '10px 18px', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#4f8cff,#8b5cf6)', cursor: 'pointer' }}>J’ai compris</button>
    </div>
  );
}
