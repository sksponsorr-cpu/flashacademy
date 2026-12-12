'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icone from '@/components/Icone';

const liens = [
  ['/espace', '🏠', 'Accueil'],
  ['/espace/membres', '👥', 'Membres'],
  ['/espace/messages', '💬', 'Messages'],
  ['/espace/formations', '🎓', 'Formations'],
  ['/espace/profil', '👤', 'Profil'],
];

export default function BottomNav() {
  const chemin = usePathname();
  return (
    <nav className="tabbar">
      {liens.map(([href, ico, label]) => (
        <Link key={href} href={href} aria-current={chemin === href ? 'page' : undefined}>
          <span><Icone e={ico} /></span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
