import MenuEspace from '@/components/espace/MenuEspace';

// Espace formateur unique : vue d'ensemble, revenus, retraits, formations, statistiques, publication.
export default function LayoutPartenaire({ children }: { children: React.ReactNode }) {
  return (
    <div className="espace-layout" style={{ display: 'grid', gap: 18 }}>
      <style>{`@media (min-width: 900px) { .espace-layout { grid-template-columns: 230px minmax(0,1fr); align-items: start; } }`}</style>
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
