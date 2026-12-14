import MenuEspace from '@/components/espace/MenuEspace';
import ModeEspace from '@/components/espace/ModeEspace';
import Link from 'next/link';

// Espace formateur unique : vue d'ensemble, revenus, retraits, formations, statistiques, publication.
export default function LayoutPartenaire({ children }: { children: React.ReactNode }) {
  return (
    <div className="espace-layout" style={{ display: 'grid', gap: 14 }}>
      <ModeEspace />
      <div className="espace-tete"><Link href="/espace">‹ Retour</Link><strong>Espace formateur</strong></div>
      <MenuEspace
        titre="Espace formateur"
        entrees={[
          { href: '/espace/partenaire', libelle: 'Vue d’ensemble', icone: '🏠' },
          { href: '/espace/partenaire/revenus', libelle: 'Revenus', icone: '💰' },
          { href: '/espace/partenaire/retraits', libelle: 'Retraits', icone: '💸' },
          { href: '/espace/partenaire/nouvelle-formation', libelle: 'Publier une formation', icone: '➕' },
          { href: '/espace/formateur/statistiques', libelle: 'Statistiques', icone: '📊' },
        ]}
      />
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
