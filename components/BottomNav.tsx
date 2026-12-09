import Link from 'next/link';
import Icone from '@/components/Icone';

const liens = [
  ['/espace', '🏠', 'Accueil'],
  ['/espace/membres', '👥', 'Membres'],
  ['/espace/messages', '💬', 'Messages'],
  ['/espace/formations', '🎓', 'Formations'],
  ['/espace/profil', '👤', 'Profil'],
];

export default function BottomNav() {
  return (
    <nav className="tabbar">
      {liens.map(([href, ico, label]) => (
        <Link key={href} href={href}>
          <span><Icone e={ico} /></span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
