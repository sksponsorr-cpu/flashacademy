'use client';

// Menu des espaces (formateur, administrateur) : même présentation que le menu de l'accueil.
// Un bouton ☰ ouvre un panneau latéral avec les rubriques ; le bouton Retour est dans l'en-tête.
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

export type Entree = { href: string; libelle: string; icone: string };

export default function MenuEspace({ titre, entrees }: { titre: string; entrees: Entree[] }) {
  const chemin = usePathname();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const actif = (href: string) => chemin === href.split('?')[0] || chemin.startsWith(href.split('?')[0] + '/');

  return (
    <>
      <div className="espace-tete" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" onClick={() => setOuvert(true)} aria-label={`Menu ${titre}`} className="burger" style={{ border: 0, background: 'var(--card)', borderRadius: 14, width: 44, height: 44, cursor: 'pointer', display: 'grid', placeItems: 'center', fontSize: 20 }}>☰</button>
        <strong style={{ fontSize: 18, flex: 1, minWidth: 0 }}>{titre}</strong>
        <button type="button" onClick={() => router.back()} className="retour-tete" style={{ border: '1px solid var(--line)', background: 'var(--card)', color: 'inherit', borderRadius: 999, padding: '8px 14px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}>‹ Retour</button>
      </div>

      <div className={`overlay ${ouvert ? 'open' : ''}`} onClick={() => setOuvert(false)} />
      <nav className={`drawer ${ouvert ? 'open' : ''}`} aria-label={titre}>
        <h4>{titre}</h4>
        {entrees.map((e) => (
          <Link key={e.href} href={e.href} onClick={() => setOuvert(false)} className="nav-item" aria-current={actif(e.href) ? 'page' : undefined}>
            <span className="ico" aria-hidden>{e.icone}</span>{e.libelle}
          </Link>
        ))}
      </nav>

    </>
  );
}
