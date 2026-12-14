'use client';

// Menu latéral des espaces (partenaire et administrateur) : sur ordinateur, une colonne à gauche ;
// sur téléphone, des pastilles défilantes en haut. Mouvements doux, élément actif mis en évidence.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export type Entree = { href: string; libelle: string; icone: string };

export default function MenuEspace({ titre, entrees }: { titre: string; entrees: Entree[] }) {
  const chemin = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const actif = (href: string) => (href === chemin || (href !== '/' && chemin.startsWith(href + '/')) ? true : chemin === href);
  return (
    <aside className="menu-espace">
      <button type="button" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: '10px 14px', background: 'var(--card)', color: 'inherit', font: 'inherit', fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}>
        ☰ {titre} : menu
      </button>
      <style>{`
        .menu-espace { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 4px 0 14px; flex-direction: row; }
        .menu-espace::-webkit-scrollbar { display: none; }
        .menu-espace a { display: flex; align-items: center; gap: 10px; white-space: nowrap; padding: 11px 15px; border-radius: 999px; color: var(--muted); text-decoration: none; font-weight: 600; font-size: 14px; border: 1px solid var(--line); transition: background .35s cubic-bezier(.22,1,.36,1), color .35s, transform .35s cubic-bezier(.34,1.56,.64,1); }
        .menu-espace a:active { transform: scale(.95); }
        .menu-espace a.on { color: #fff; background: linear-gradient(135deg,#4f8cff,#8b5cf6); border-color: transparent; box-shadow: 0 10px 26px rgba(79,140,255,.35); }
        .menu-espace .titre { display: none; }
      `}</style>
      {ouvert && (
      <div style={{ display: 'grid', gap: 8, width: '100%' }}>
      {entrees.map((e) => (
        <Link key={e.href} href={e.href} onClick={() => setOuvert(false)} className={actif(e.href) ? 'on' : ''} style={{ justifyContent: 'flex-start' }}>
          <span aria-hidden>{e.icone}</span>{e.libelle}
        </Link>
      ))}
      </div>
      )}
    </aside>
  );
}
