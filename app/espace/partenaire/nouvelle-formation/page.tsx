import Link from 'next/link';
import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import ConstructeurFormation from '@/components/parcours/ConstructeurFormation';
import ChoixModulesGratuits from '@/components/ChoixModulesGratuits';
import { creerFormationPartenaire } from '../../actions';

export const dynamic = 'force-dynamic';

// Page dédiée : publier une formation, en étapes, hors du tableau de bord.
export default async function NouvelleFormation() {
  const { user, profil } = await session();
  if (!user) redirect('/connexion');
  if (!estPartenaire(profil)) redirect('/espace');

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', display: 'grid', gap: 18 }}>
      <Link href="/espace/partenaire" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 15 }}>‹ Espace partenaire</Link>
      <div>
        <p className="kicker" style={{ color: '#4f8cff', letterSpacing: '.14em', textTransform: 'uppercase', fontSize: 12, fontWeight: 700, margin: 0 }}>Nouvelle formation</p>
        <h1 style={{ margin: '6px 0 6px' }}>Publier une formation</h1>
        <p className="muted" style={{ margin: 0 }}>Trois étapes. Ta formation est examinée par l’administration avant publication.</p>
      </div>
      <div className="card" style={{ padding: 22 }}>
        <ConstructeurFormation action={creerFormationPartenaire}>
          <ChoixModulesGratuits defaut={1} />
        </ConstructeurFormation>
      </div>
    </div>
  );
}
