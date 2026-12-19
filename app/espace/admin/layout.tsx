import MenuEspace from '@/components/espace/MenuEspace';
import ModeEspace from '@/components/espace/ModeEspace';
import Link from 'next/link';

// Bureau administrateur : menu latéral unique pour tous les espaces d'administration.
export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <div className="espace-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, padding: '16px 16px 120px', boxSizing: 'border-box', width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
      <ModeEspace />
      <div className="espace-tete"><strong>Administration</strong></div>
      <MenuEspace
        titre="Administration"
        entrees={[
          { href: '/espace/admin?s=catalogue', libelle: 'Catalogue', icone: '🗂️' },
          { href: '/espace/admin?s=formations', libelle: 'Formations', icone: '🎓' },
          { href: '/espace/admin?s=membres', libelle: 'Membres', icone: '👥' },
          { href: '/espace/admin?s=offres', libelle: 'Offres', icone: '✨' },
          { href: '/espace/admin?s=accueil', libelle: 'Accueil', icone: '🏠' },
          { href: '/espace/admin?s=partenaires', libelle: 'Partenaires', icone: '💼' },
          { href: '/espace/admin/partenaires', libelle: 'Demandes partenaires', icone: '📋' },
          { href: '/espace/admin/commissions', libelle: 'Clôture des revenus', icone: '💰' },
          { href: '/espace/admin/retraits', libelle: 'Retraits', icone: '💸' },
          { href: '/espace/admin/support', libelle: 'Messages du support', icone: '💬' },
          { href: '/espace/live', libelle: 'Live & Rendez-vous', icone: '🔴' },
        ]}
      />
      <div style={{ minWidth: 0, maxWidth: '100%', overflowX: 'hidden' }}>{children}</div>
    </div>
  );
}
