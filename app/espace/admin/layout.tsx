import MenuEspace from '@/components/espace/MenuEspace';
import ModeEspace from '@/components/espace/ModeEspace';
import Link from 'next/link';

// Bureau administrateur : menu latéral unique pour tous les espaces d'administration.
export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <div className="espace-layout" style={{ display: 'grid', gap: 14 }}>
      <ModeEspace />
      <div className="espace-tete"><Link href="/espace">‹ Retour</Link><strong>Administration</strong></div>
      <MenuEspace
        titre="Administration"
        entrees={[
          { href: '/espace/admin', libelle: 'Bureau', icone: '🛠️' },
          { href: '/espace/admin/partenaires', libelle: 'Demandes partenaires', icone: '📋' },
          { href: '/espace/admin/commissions', libelle: 'Clôture des revenus', icone: '💰' },
          { href: '/espace/admin/retraits', libelle: 'Retraits', icone: '💸' },
          { href: '/espace/admin/support', libelle: 'Messages du support', icone: '💬' },
        ]}
      />
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
