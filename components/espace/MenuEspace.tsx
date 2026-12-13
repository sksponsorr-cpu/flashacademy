'use client';

// Menu latéral des espaces (partenaire et administrateur) : sur ordinateur, une colonne à gauche ;
// sur téléphone, des pastilles défilantes en haut. Mouvements doux, élément actif mis en évidence.
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type Entree = { href: string; libelle: string; icone: string };

export default function MenuEspace({ titre, entrees }: { titre: string; entrees: Entree[] }) {
  const chemin = usePathname();
  const actif = (href: string) => (href === chemin || (href !== '/' && chemin.startsWith(href + '/')) ? true : chemin === href);
  return (
    <aside className="menu-espace">
      <style>{`
        .menu-espace { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 2px 0 14px; }
        .menu-espace::-webkit-scrollbar { display: none; }
        .menu-espace a { display: flex; align-items: center; gap: 10px; white-space: nowrap; padding: 11px 15px; border-radius: 999px; color: var(--muted); text-decoration: none; font-weight: 600; font-size: 14px; border: 1px solid var(--line); transition: background .35s cubic-bezier(.22,1,.36,1), color .35s, transform .35s cubic-bezier(.34,1.56,.64,1); }
        .menu-espace a:active { transform: scale(.95); }
        .menu-espace a.on { color: #fff; background: linear-gradient(135deg,#4f8cff,#8b5cf6); border-color: transparent; box-shadow: 0 10px 26px rgba(79,140,255,.35); }
        .menu-espace .titre { display: none; }
        @media (min-width: 900px) {
          .menu-espace { flex-direction: column; overflow: visible; position: sticky; top: 92px; padding: 16px; border-radius: 24px; border: 1px solid var(--line); background: rgba(16,18,28,.6); backdrop-filter: blur(20px); }
          .menu-espace .titre { display: block; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); padding: 4px 8px 8px; }
          .menu-espace a { border-radius: 16px; border: 0; }
        }
      `}</style>
      <span className="titre">{titre}</span>
      {entrees.map((e) => (
        <Link key={e.href} href={e.href} className={actif(e.href) ? 'on' : ''}>
          <span aria-hidden>{e.icone}</span>{e.libelle}
        </Link>
      ))}
    </aside>
  );
}
