// Éléments visuels du tableau de bord : même langage que l'interface Facebook et Lumen Ads.
// Barre titre avec retour, tuiles défilantes à bordure bleue, graphique en ligne, cartes à dégradé,
// barres de progression et lignes à pastille. Mouvements doux (courbe Apple).
import Link from 'next/link';
import type { ReactNode } from 'react';

export function BarreTitre({ titre, sous, retour, droite }: { titre: string; sous?: string; retour?: string; droite?: ReactNode }) {
  return (
    <header style={{ display: 'grid', gridTemplateColumns: '44px 1fr 44px', alignItems: 'center', padding: '6px 0 14px', position: 'sticky', top: 0, zIndex: 5, background: 'var(--bg, #05060b)' }}>
      {retour ? <Link href={retour} aria-label="Retour" style={{ width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'inherit', textDecoration: 'none', fontSize: 22 }}>‹</Link> : <span />}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>{titre}</div>
        {sous && <div className="muted" style={{ fontSize: 13 }}>{sous}</div>}
      </div>
      <div style={{ justifySelf: 'end' }}>{droite}</div>
    </header>
  );
}

export function TuilesDefilantes({ items }: { items: { libelle: string; valeur: string; detail?: string; icone?: string; actif?: boolean }[] }) {
  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '4px 2px 10px', margin: '0 -2px', scrollbarWidth: 'none' }}>
      {items.map((t) => (
        <div key={t.libelle} style={{ flex: '0 0 62%', maxWidth: 240, scrollSnapAlign: 'start', borderRadius: 18, padding: '16px 18px', border: `2px solid ${t.actif ? '#1877f2' : 'var(--line)'}`, background: 'var(--card, #1c1c1e)', transition: 'border-color .35s cubic-bezier(.22,1,.36,1), transform .35s cubic-bezier(.22,1,.36,1)' }}>
          <div style={{ fontSize: 20, color: t.actif ? '#1877f2' : 'var(--muted)' }}>{t.icone}</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginTop: 10 }}>{t.libelle}</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{t.valeur}</div>
          {t.detail && <div style={{ fontSize: 13, color: '#31a24c', marginTop: 2 }}>{t.detail}</div>}
        </div>
      ))}
    </div>
  );
}

export function GraphiqueLigne({ valeurs, libelles }: { valeurs: number[]; libelles: string[] }) {
  const max = Math.max(1, ...valeurs);
  const w = 320, h = 120;
  const pts = valeurs.map((v, i) => `${(i / Math.max(1, valeurs.length - 1)) * w},${h - (v / max) * (h - 10) - 4}`);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="120" preserveAspectRatio="none" role="img" aria-label="Évolution">
        <polyline points={pts.join(' ')} fill="none" stroke="#1877f2" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}>
        {libelles.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
}

export function CarteSolde({ titre, montant, texte, action }: { titre: string; montant: string; texte: string; action?: ReactNode }) {
  return (
    <div style={{ borderRadius: 24, padding: '22px 22px 20px', color: '#fff', background: 'linear-gradient(135deg,#1d3bff 0%,#3b2fb8 60%,#5b2ca0 100%)', boxShadow: '0 24px 50px rgba(29,59,255,.28)' }}>
      <div style={{ fontSize: 14, opacity: .85 }}>{titre}</div>
      <div style={{ fontSize: 34, fontWeight: 750, letterSpacing: '-.02em', marginTop: 6 }}>{montant}</div>
      <div style={{ fontSize: 13, opacity: .75, marginTop: 6, lineHeight: 1.5 }}>{texte}</div>
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

export function BarreProgres({ valeur }: { valeur: number }) {
  const p = Math.max(0, Math.min(100, valeur));
  return (
    <div style={{ position: 'relative', height: 6, borderRadius: 99, background: 'var(--line)' }}>
      <div style={{ position: 'absolute', inset: 0, width: `${p}%`, borderRadius: 99, background: 'linear-gradient(90deg,#1d3bff,#8b5cf6)', transition: 'width .6s cubic-bezier(.22,1,.36,1)' }} />
    </div>
  );
}

export function LigneStatut({ libelle, statut, couleur = 'vert' }: { libelle: string; statut: string; couleur?: 'vert' | 'orange' | 'gris' }) {
  const c = couleur === 'vert' ? ['rgba(49,162,76,.14)', '#31a24c'] : couleur === 'orange' ? ['rgba(255,176,32,.16)', '#b26a00'] : ['rgba(120,120,128,.16)', 'var(--muted)'];
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
      <span style={{ fontSize: 15 }}>{libelle}</span>
      <span style={{ fontSize: 12, fontWeight: 700, padding: '5px 11px', borderRadius: 999, background: c[0], color: c[1], whiteSpace: 'nowrap' }}>{statut}</span>
    </div>
  );
}
