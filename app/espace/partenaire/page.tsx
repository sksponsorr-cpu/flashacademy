import { redirect } from 'next/navigation';
import Link from 'next/link';
import { session } from '@/lib/session';
import { estPartenaire } from '@/lib/access';
import { modifierModulesGratuitsPartenaire } from '../actions';
import ChoixModulesGratuits, { libelleModulesGratuits } from '@/components/ChoixModulesGratuits';
import { libelleStatut } from '@/lib/statuts';
import { BarreTitre, TuilesDefilantes, CarteSolde } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

const pastille = (statut: string) => {
  const publie = (statut || 'published') === 'published';
  return { texte: libelleStatut(statut), fond: publie ? 'rgba(49,162,76,.14)' : 'rgba(255,176,32,.16)', couleur: publie ? '#31a24c' : '#b26a00' };
};

export default async function Partenaire() {
  const { supabase, profil } = await session();
  if (!estPartenaire(profil)) redirect('/espace');
  const { data } = await supabase.from('courses').select('id,title,thumb,level,modules_gratuits,statut,modules(id)').eq('partner_id', profil.id);
  const formations = data || [];
  const publiees = formations.filter((c: any) => (c.statut || 'published') === 'published').length;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <BarreTitre titre="Espace partenaire" sous="Tes formations et tes revenus" />

      <TuilesDefilantes items={[
        { libelle: 'Formations', valeur: String(formations.length), icone: '🎓', actif: true },
        { libelle: 'Publiées', valeur: String(publiees), icone: '✅' },
        { libelle: 'En attente', valeur: String(formations.length - publiees), icone: '⏳' },
      ]} />

      <CarteSolde
        titre="Mes revenus"
        montant="Clôtures"
        texte="Consulte le détail des périodes et des montants validés par l’administration."
        action={<Link href="/espace/partenaire/revenus" style={{ display: 'inline-block', background: '#fff', color: '#1d3bff', fontWeight: 700, padding: '11px 18px', borderRadius: 999, textDecoration: 'none' }}>Voir mes revenus</Link>}
      />

      <div style={{ display: 'grid', gap: 10 }}>
        <Link href="/espace/partenaire/nouvelle-formation" className="card lift" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
          <span><strong style={{ display: 'block' }}>Publier une formation</strong><span className="muted" style={{ fontSize: 14 }}>Informations, modules et vidéos</span></span>
          <span style={{ color: '#4f8cff', fontSize: 24 }}>›</span>
        </Link>
        <Link href="/espace/partenaire/vue" className="card lift" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'inherit', textDecoration: 'none' }}>
          <span><strong style={{ display: 'block' }}>Vue générale</strong><span className="muted" style={{ fontSize: 14 }}>Formations, publications et statuts</span></span>
          <span style={{ color: '#4f8cff', fontSize: 24 }}>›</span>
        </Link>
      </div>

      <section>
        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Mes formations</div>
        {formations.length === 0 && <p className="muted">Tu n’as pas encore publié de formation.</p>}
        <div style={{ display: 'grid', gap: 10 }}>
          {formations.map((c: any) => {
            const p = pastille(c.statut);
            return (
              <div key={c.id} className="card lift" style={{ display: 'grid', gap: 12, padding: 16 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  {c.thumb && <img src={c.thumb} alt="" loading="lazy" style={{ width: 96, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 14, flexShrink: 0 }} />}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong style={{ display: 'block', wordBreak: 'break-word' }}>{c.title}</strong>
                    <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{(c.modules || []).length} module(s){c.level ? ` · ${c.level}` : ''}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, marginTop: 8, display: 'inline-block', padding: '5px 11px', borderRadius: 999, background: p.fond, color: p.couleur }}>{p.texte}</div>
                  </div>
                </div>
                <details>
                  <summary style={{ cursor: 'pointer', color: '#4f8cff', fontWeight: 600, fontSize: 14 }}>{libelleModulesGratuits(c.modules_gratuits ?? 1)} · modifier</summary>
                  <form action={modifierModulesGratuitsPartenaire} style={{ marginTop: 10 }}>
                    <input type="hidden" name="id" value={c.id} />
                    <ChoixModulesGratuits defaut={c.modules_gratuits ?? 1} />
                    <button className="btn block" style={{ marginTop: 8 }} type="submit">Enregistrer</button>
                  </form>
                </details>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
