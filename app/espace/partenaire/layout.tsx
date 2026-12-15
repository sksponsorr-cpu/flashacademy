import MenuEspace from '@/components/espace/MenuEspace';
import ModeEspace from '@/components/espace/ModeEspace';
import Link from 'next/link';
import './partenaire.css';

// Espace formateur unique : vue d'ensemble, revenus, retraits, formations, statistiques, publication.
export default function LayoutPartenaire({ children }: { children: React.ReactNode }) {
  return (
    <div className="espace-layout" style={{ display: 'grid', gap: 14 }}>
      <ModeEspace />
      <div className="espace-tete"><strong>Espace formateur</strong></div>
      <MenuEspace
        titre="Espace formateur"
        entrees={[
          { href: '/espace/partenaire', libelle: 'Vue d’ensemble', icone: '🏠' },
          { href: '/espace/partenaire/formations', libelle: 'Mes formations', icone: '🎓' },
          { href: '/espace/partenaire/statistiques', libelle: 'Statistiques', icone: '📊' },
          { href: '/espace/partenaire/performances', libelle: 'Performances', icone: '📈' },
          { href: '/espace/partenaire/avis', libelle: 'Avis', icone: '⭐' },
          { href: '/espace/partenaire/commentaires', libelle: 'Commentaires', icone: '💬' },
          { href: '/espace/partenaire/revenus', libelle: 'Revenus', icone: '💰' },
          { href: '/espace/partenaire/retraits', libelle: 'Retraits', icone: '💸' },
          { href: '/espace/partenaire/gains', libelle: 'Mes gains affiliés', icone: '🔗' },
          { href: '/espace/partenaire/nouvelle-formation', libelle: 'Publier une formation', icone: '➕' },
        ]}
      />
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
