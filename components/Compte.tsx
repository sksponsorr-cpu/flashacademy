'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// Bloc « offre limitée » : compte à rebours réel + places restantes + appel à l'action.
// Les données viennent de l'administration (date de fin et nombre de places).
export default function Compte({ fin, places }: { fin: string; places: number }) {
  const [reste, setReste] = useState<number | null>(null);

  useEffect(() => {
    if (!fin) return;
    const calc = () => setReste(Math.max(0, new Date(fin).getTime() - Date.now()));
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [fin]);

  if (!fin || reste === null || reste === 0) return null;

  const h = Math.floor(reste / 3600000);
  const m = Math.floor((reste % 3600000) / 60000);
  const s = Math.floor((reste % 60000) / 1000);
  const deux = (n: number) => String(n).padStart(2, '0');

  const unites: [string, string][] = [[deux(h), 'Heures'], [deux(m), 'Minutes'], [deux(s), 'Secondes']];

  return (
    <section style={{ marginTop: 40 }}>
      <div style={{ maxWidth: 720, margin: '0 auto', borderRadius: 28, padding: 'clamp(28px,5vw,48px) clamp(20px,5vw,44px)', background: 'radial-gradient(120% 80% at 50% 0%,rgba(79,140,255,.18),transparent 60%), var(--card, #0f1220)', border: '1px solid rgba(79,140,255,.25)', boxShadow: '0 30px 80px rgba(29,59,255,.18)', textAlign: 'center' }}>
        <span style={{ display: 'inline-block', padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(79,140,255,.4)', color: '#7fa6ff', fontSize: 12, fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase' }}>
          Offre limitée
        </span>

        <h2 style={{ fontSize: 'clamp(26px,4.4vw,38px)', lineHeight: 1.15, letterSpacing: '-.02em', margin: '22px 0 12px' }}>
          {places > 0 ? (
            <>Plus que <span style={{ color: '#4f8cff' }}>{places} places</span> restantes</>
          ) : (
            <>Places limitées</>
          )}
          <br />
          pour rejoindre l’accompagnement
        </h2>

        <p style={{ color: '#9aa1b5', fontSize: 16, lineHeight: 1.6, margin: '0 auto', maxWidth: 520 }}>
          Le tarif de lancement disparaît à la fin du compte à rebours.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, margin: '30px 0 32px', flexWrap: 'wrap' }}>
          {unites.map(([val, label], i) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ minWidth: 92, padding: '16px 10px 12px', borderRadius: 18, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.03)' }}>
                <b style={{ display: 'block', fontSize: 38, fontWeight: 700, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{val}</b>
                <small style={{ display: 'block', marginTop: 4, color: '#9aa1b5', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase' }}>{label}</small>
              </div>
              {i < 2 && <span aria-hidden style={{ color: '#4a5068', fontSize: 28, fontWeight: 300 }}>:</span>}
            </div>
          ))}
        </div>

        <Link href="#offres" style={{ display: 'inline-block', width: 'min(100%,420px)', padding: '18px 24px', borderRadius: 999, background: 'linear-gradient(135deg,#1d3bff,#3b7bff)', color: '#fff', fontWeight: 700, fontSize: 17, textDecoration: 'none', boxShadow: '0 14px 34px rgba(29,59,255,.4)' }}>
          Réserver ma place →
        </Link>
      </div>
    </section>
  );
}
