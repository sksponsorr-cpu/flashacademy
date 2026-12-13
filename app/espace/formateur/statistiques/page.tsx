import { redirect } from 'next/navigation';
import { session } from '@/lib/session';
import { BarreTitre, TuilesDefilantes, GraphiqueLigne, CarteSolde, BarreProgres } from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
const heures = (s: number) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);

export default async function StatistiquesFormateur() {
  const { supabase, user, profil } = await session();
  if (!user) redirect('/connexion');
  if (profil?.role !== 'partenaire' && profil?.role !== 'admin') redirect('/espace');

  const { data: cours } = await supabase.from('courses').select('id, title').eq('partner_id', user.id);
  const ids = (cours || []).map((c: any) => c.id);
  const jours = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400000));

  const [{ count: abonnes }, { data: revenus }, { data: visions }] = await Promise.all([
    supabase.from('abonnements_formateurs').select('*', { count: 'exact', head: true }).eq('formateur_id', user.id),
    supabase.from('lignes_commission').select('montant').eq('formateur_id', user.id),
    ids.length ? supabase.from('visionnages').select('course_id, secondes, created_at').in('course_id', ids) : Promise.resolve({ data: [] as any[] }),
  ]);

  const totalRevenu = (revenus || []).reduce((a: number, l: any) => a + (l.montant || 0), 0);
  const totalSecondes = (visions || []).reduce((a: number, v: any) => a + (v.secondes || 0), 0);
  const parJour = jours.map((d) => {
    const debut = new Date(d); debut.setHours(0, 0, 0, 0);
    const fin = new Date(debut.getTime() + 86400000);
    return (visions || []).filter((v: any) => new Date(v.created_at) >= debut && new Date(v.created_at) < fin).reduce((a: number, v: any) => a + (v.secondes || 0), 0);
  });
  const parCours = (cours || []).map((c: any) => ({ titre: c.title, s: (visions || []).filter((v: any) => v.course_id === c.id).reduce((a: number, v: any) => a + (v.secondes || 0), 0) }));
  const maxCours = Math.max(1, ...parCours.map((c) => c.s));

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <BarreTitre titre="Statistiques" sous="14 derniers jours" retour="/espace/partenaire" />

      <TuilesDefilantes items={[
        { libelle: 'Temps regardé', valeur: heures(totalSecondes), icone: '👁', actif: true },
        { libelle: 'Revenus', valeur: fcfa(totalRevenu), icone: '＄' },
        { libelle: 'Abonnés', valeur: String(abonnes || 0), icone: '👥' },
        { libelle: 'Formations', valeur: String((cours || []).length), icone: '🎓' },
      ]} />

      <section className="card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Temps regardé par jour</div>
        {totalSecondes === 0 && <p className="muted" style={{ margin: '0 0 10px', fontSize: 14 }}>Aucun visionnage enregistré sur ces 14 jours. Le graphique se remplira dès que tes formations seront regardées.</p>}
        <GraphiqueLigne valeurs={parJour} libelles={[jours[0], jours[6], jours[13]].map((d) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))} />
      </section>

      <CarteSolde titre="Revenus validés" montant={fcfa(totalRevenu)} texte="Montants des périodes clôturées par l’administration. Les revenus en cours apparaissent après clôture." />

      <section>
        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Par formation</div>
        {parCours.length === 0 && <p className="muted">Publie une formation pour voir ses statistiques ici.</p>}
        {parCours.map((c) => (
          <div key={c.titre} className="card" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 15 }}>
              <span style={{ wordBreak: 'break-word' }}>{c.titre}</span>
              <span className="muted">{heures(c.s)}</span>
            </div>
            <div style={{ marginTop: 10 }}><BarreProgres valeur={(c.s / maxCours) * 100} /></div>
          </div>
        ))}
      </section>
    </div>
  );
}
