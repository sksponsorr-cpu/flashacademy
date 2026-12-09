import { calculerCommissions, calculerScoresFormations, revenuNet, type StatFormation } from '@/lib/finance/commissions';

// Répartition et pondérations issues de lib/finance/regles-commissions.ts :
// 60 % plateforme / 40 % formateurs ; visionnages 40, avis 10, likes 5 (sur 55, arrondi à 100).
export const REPARTITION = { flashacademy: 60, formateurs: 40 };
export const PONDERATIONS = { temps: 73, uniques: 0, completion: 0, likes: 9, avis: 18 };

export type Entree = { debut: string; fin: string; frais: number; remboursements: number; ajustements: number };

// Calcule l'aperçu d'une période à partir de la base. Ne modifie rien.
export async function calculerApercu(db: any, e: Entree) {
  const debut = new Date(e.debut + 'T00:00:00Z').toISOString();
  const fin = new Date(new Date(e.fin + 'T00:00:00Z').getTime() + 86400000).toISOString();

  const [{ data: paiements }, { data: cours }, { data: visions }, { data: modules }, { data: likes }, { data: commentaires }] = await Promise.all([
    db.from('paiements').select('montant').eq('status', 'successful').gte('created_at', debut).lt('created_at', fin),
    db.from('courses').select('id, partner_id').not('partner_id', 'is', null),
    db.from('visionnages').select('user_id, course_id, secondes').gte('created_at', debut).lt('created_at', fin),
    db.from('modules').select('id, course_id'),
    db.from('module_reactions').select('module_id, valeur').eq('valeur', 1),
    db.from('commentaires_module').select('module_id').gte('created_at', debut).lt('created_at', fin),
  ]);

  const encaisse = (paiements || []).reduce((a: number, p: any) => a + (p.montant || 0), 0);
  const revenu = revenuNet({ encaisse, frais: e.frais, remboursements: e.remboursements, ajustements: e.ajustements });

  const moduleCours = new Map<string, string>((modules || []).map((m: any) => [String(m.id), String(m.course_id)]));

  const stats: StatFormation[] = (cours || []).map((c: any) => {
    const v = (visions || []).filter((x: any) => String(x.course_id) === String(c.id));
    const apprenants = new Set(v.map((x: any) => x.user_id));
    const likesCours = (likes || []).filter((l: any) => moduleCours.get(String(l.module_id)) === String(c.id)).length;
    const avisCours = (commentaires || []).filter((m: any) => moduleCours.get(String(m.module_id)) === String(c.id)).length;
    return {
      formationId: Number(c.id),
      formateurId: String(c.partner_id),
      tempsValideSec: v.reduce((a: number, x: any) => a + (x.secondes || 0), 0),
      apprenantsUniques: apprenants.size,
      tauxCompletion: 0,
      likes: likesCours,
      nbAvis: avisCours,
      noteMoyenne: 0,
    };
  });

  const resultat = calculerCommissions({ revenuNet: revenu, repartition: REPARTITION, ponderations: PONDERATIONS, stats });
  return { encaisse, revenu, stats, resultat, scores: calculerScoresFormations(stats, PONDERATIONS) };
}
