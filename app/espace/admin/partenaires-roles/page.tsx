import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estAdmin } from '@/lib/access';
import { basculerMembre } from '@/app/espace/actions';

export const dynamic = 'force-dynamic';

// Rubrique « Partenaires » : attribuer ou retirer le rôle partenaire, sur sa propre page.
export default async function RolesPartenaires() {
  const { supabase, profil } = await session();
  if (!estAdmin(profil)) redirect('/espace');
  const { data: membres } = await supabase.from('profiles').select('id,name,role').order('name');

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div>
        <p className="kicker" style={{ margin: 0 }}>Partenaires</p>
        <h1 style={{ margin: '4px 0 6px' }}>Rôle partenaire</h1>
        <p className="muted" style={{ margin: 0 }}>Attribuez ou retirez le rôle partenaire. Les demandes se traitent dans « Demandes partenaires ».</p>
      </div>
      <Link href="/espace/admin/partenaires" className="card lift" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
        <strong>Demandes partenaires</strong>
        <div className="muted">Vérifier les vidéos et valider ou refuser les demandes.</div>
      </Link>
      {(membres || []).map((m: any) => (
        <div key={m.id} className="card row">
          <div className="grow">
            <strong>{m.name}</strong>
            <div className="muted">{m.role === 'partenaire' ? 'Partenaire' : 'Membre'}</div>
          </div>
          <form action={basculerMembre}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="champ" value="partenaire" />
            <button className="btn ghost sm" type="submit">{m.role === 'partenaire' ? 'Retirer le rôle' : 'Rendre partenaire'}</button>
          </form>
        </div>
      ))}
    </div>
  );
}
