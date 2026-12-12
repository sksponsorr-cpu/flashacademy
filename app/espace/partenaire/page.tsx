import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import ConstructeurFormation from '@/components/parcours/ConstructeurFormation';
import { creerFormationPartenaire, modifierModulesGratuitsPartenaire } from '../actions';
import ChoixModulesGratuits, { libelleModulesGratuits } from '@/components/ChoixModulesGratuits';
import { libelleStatut } from '@/lib/statuts';

export const dynamic = 'force-dynamic';

export default async function Partenaire() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');
  const { data } = await supabase.from('courses').select('id,title,thumb,level,modules_gratuits,statut,modules(id)').eq('partner_id', profil.id);

  return (
    <>
      <h1>Espace partenaire</h1>
      <p className="muted" style={{ marginTop: -6 }}>Bienvenue. Suis tes formations et tes revenus au même endroit.</p>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', margin: '18px 0' }}>
        <div className="card"><span className="muted" style={{ fontSize: 13 }}>Formations</span><strong style={{ display: 'block', fontSize: 26 }}>{(data || []).length}</strong></div>
        <div className="card"><span className="muted" style={{ fontSize: 13 }}>Publiées</span><strong style={{ display: 'block', fontSize: 26 }}>{(data || []).filter((c: any) => (c.statut || 'published') === 'published').length}</strong></div>
      </div>
      <Link href="/espace/partenaire/vue" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
        <strong>Vue générale</strong>
        <div className="muted">Formations, publications et statuts</div>
      </Link>
      <Link href="/espace/partenaire/revenus" className="card" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
        <strong>Mes revenus</strong>
        <div className="muted">Période en cours et historique des montants validés</div>
      </Link>
      <details className="card" open>
        <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--accent)' }}>Publier une formation</summary>
        <p className="muted" style={{ margin: '8px 0 0' }}>Votre formation est envoyée à l’administration. Elle devient visible dès sa validation.</p>
        <div style={{ marginTop: 14 }}>
          <ConstructeurFormation action={creerFormationPartenaire}>
            <ChoixModulesGratuits defaut={1} />
          </ConstructeurFormation>
        </div>
      </details>
      <h2 style={{ marginTop: 28 }}>Mes formations</h2>
      {(data || []).length === 0 && <p className="muted">Tu n’as pas encore publié de formation. Utilise le formulaire ci-dessus pour commencer.</p>}
      {(data || []).map((c: any, i: number) => (
        <div key={c.id} className="card lift" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12, animationDelay: `${i * 60}ms` }}>
          <div style={{ display: 'grid', gridTemplateColumns: c.thumb ? '112px minmax(0,1fr)' : 'minmax(0,1fr)', gap: 14, alignItems: 'center' }}>
            {c.thumb && <img src={c.thumb} alt="" loading="lazy" style={{ width: 112, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12 }} />}
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', wordBreak: 'break-word' }}>{c.title}</strong>
              <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                {(c.modules || []).length} module(s) · {libelleModulesGratuits(c.modules_gratuits ?? 1)}{c.level ? ` · ${c.level}` : ''}
              </div>
              <div style={{ marginTop: 8 }}><span className="tag">{libelleStatut(c.statut)}</span></div>
            </div>
          </div>
          <details style={{ marginTop: 8 }}>
            <summary style={{ cursor: 'pointer', color: 'var(--accent)' }}>Modifier les modules gratuits</summary>
            <form action={modifierModulesGratuitsPartenaire}>
              <input type="hidden" name="id" value={c.id} />
              <ChoixModulesGratuits defaut={c.modules_gratuits ?? 1} />
              <button className="btn block" style={{ marginTop: 8 }} type="submit">Enregistrer</button>
            </form>
          </details>
        </div>
      ))}
    </>
  );
}
