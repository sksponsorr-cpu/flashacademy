import Link from 'next/link';
import { session } from '@/lib/session';
import { peutAcceder } from '@/lib/access';

export const dynamic = 'force-dynamic';

// Statistiques d'apprentissage personnelles. Calculées à partir de la base, uniquement pour la personne connectée.
export default async function MesStatistiques() {
  const { supabase, profil } = await session();
  const acces = peutAcceder(profil);

  const [progRes, coursRes, favRes, notesRes, aboRes] = await Promise.all([
    supabase.from('progress').select('module_id').eq('user_id', profil.id),
    supabase.from('courses').select('id, title, modules(id)').eq('statut', 'published'),
    supabase.from('favoris').select('course_id', { count: 'exact', head: true }).eq('user_id', profil.id),
    supabase.from('notes_modules').select('module_id', { count: 'exact', head: true }).eq('user_id', profil.id).neq('contenu', ''),
    supabase.from('abonnements').select('formule, fin, annule').eq('user_id', profil.id).order('fin', { ascending: false }).limit(1),
  ]);

  const faits = new Set((progRes.data || []).map((p: any) => p.module_id));
  const cours = (coursRes.data || []) as any[];

  // Par formation : modules terminés / modules total
  const detail = cours
    .map((c) => {
      const mods = (c.modules || []) as { id: number }[];
      const done = mods.filter((m) => faits.has(m.id)).length;
      return { id: c.id, titre: c.title, done, total: mods.length };
    })
    .filter((c) => c.done > 0);

  const modulesTotal = cours.reduce((a, c) => a + ((c.modules || []).length), 0);
  const modulesFaits = faits.size;
  const pctGlobal = modulesTotal ? Math.round((modulesFaits / modulesTotal) * 100) : 0;
  const formationsTerminees = detail.filter((d) => d.total > 0 && d.done === d.total).length;

  const abo = aboRes.data?.[0] as { formule: string; fin: string; annule: boolean } | undefined;

  return (
    <>
      <h1>Mes statistiques</h1>
      <p className="muted">Visibles uniquement par vous.</p>

      <div className="grid" style={{ marginTop: 12 }}>
        <div className="card"><div className="muted">Formations commencées</div><div style={{ fontSize: 26, fontWeight: 800 }}>{detail.length}</div></div>
        <div className="card"><div className="muted">Formations terminées</div><div style={{ fontSize: 26, fontWeight: 800 }}>{formationsTerminees}</div></div>
        <div className="card"><div className="muted">Modules terminés</div><div style={{ fontSize: 26, fontWeight: 800 }}>{modulesFaits} / {modulesTotal}</div></div>
        <div className="card"><div className="muted">Progression globale</div><div style={{ fontSize: 26, fontWeight: 800 }}>{pctGlobal} %</div></div>
        <div className="card"><div className="muted">Favoris</div><div style={{ fontSize: 26, fontWeight: 800 }}>{favRes.count ?? 0}</div></div>
        <div className="card"><div className="muted">Modules avec notes</div><div style={{ fontSize: 26, fontWeight: 800 }}>{notesRes.count ?? 0}</div></div>
        <div className="card">
          <div className="muted">Temps de visionnage</div>
          <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>Bientôt disponible</div>
          <div className="muted" style={{ fontSize: 12 }}>Mesuré uniquement lorsque le suivi vidéo sera activé.</div>
        </div>
      </div>

      <h2>Abonnement</h2>
      <div className="card">
        {abo ? (
          <>
            <strong>Formule {abo.formule}</strong>
            <div className="muted">
              {acces ? 'Actif' : 'Expiré'} · fin le {new Date(abo.fin).toLocaleDateString('fr-FR')}
              {abo.annule ? ' · résiliation demandée' : ''}
            </div>
          </>
        ) : (
          <div className="muted">{acces ? 'Accès actif (abonnement géré par l’administration).' : 'Aucun abonnement actif.'}</div>
        )}
        {!acces && <Link className="btn sm" href="/espace/offres" style={{ marginTop: 10 }}>Voir les abonnements</Link>}
      </div>

      <h2>Par formation</h2>
      {detail.length === 0 && <div className="card"><p className="muted">Commencez une formation pour voir votre progression ici.</p></div>}
      {detail.map((d) => {
        const pct = d.total ? Math.round((d.done / d.total) * 100) : 0;
        return (
          <Link key={d.id} href={`/espace/formations/${d.id}`} className="card lift" style={{ display: 'block' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <strong>{d.titre}</strong><span className="muted">{pct} %</span>
            </div>
            <div className="barre"><i style={{ display: 'block', height: '100%', width: `${pct}%`, borderRadius: 99, background: 'linear-gradient(90deg,var(--accent),var(--accent2))' }} /></div>
            <div className="muted" style={{ marginTop: 6 }}>{d.done} / {d.total} modules</div>
          </Link>
        );
      })}
    </>
  );
}
