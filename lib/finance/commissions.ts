// Moteur de répartition des commissions. Fonctions pures : aucune lecture de base ici.
// Tous les montants sont en FCFA entiers. Les arrondis sont toujours vers le bas,
// donc la somme des commissions ne peut jamais dépasser l'enveloppe des formateurs.

export type Repartition = { flashacademy: number; formateurs: number }; // pourcentages, somme = 100
export type Ponderations = {
  temps: number;      // temps de visionnage validé
  uniques: number;    // apprenants uniques
  completion: number; // taux de complétion
  likes: number;
  avis: number;       // avis et évaluations
}; // somme = 100

export type StatFormation = {
  formationId: number;
  formateurId: string;
  tempsValideSec: number;   // déjà filtré par l'anti-fraude
  apprenantsUniques: number;
  tauxCompletion: number;   // 0 à 1
  likes: number;
  nbAvis: number;
  noteMoyenne: number;      // 0 à 5
};

export type LigneCommission = {
  formateurId: string;
  score: number;
  part: number;            // 0 à 1
  montant: number;         // FCFA entier
};

export type ResultatCommissions = {
  revenuNet: number;
  partFlashacademy: number;
  enveloppeFormateurs: number;
  lignes: LigneCommission[];
  reste: number;           // part non distribuée (arrondis), jamais redistribuée en silence
};

export const SOMME_REPARTITION = 100;
export const SOMME_PONDERATIONS = 100;

const verifierPourcentages = (p: Repartition) => {
  if (p.flashacademy < 0 || p.formateurs < 0 || p.flashacademy + p.formateurs !== SOMME_REPARTITION) {
    throw new Error('La répartition doit être positive et totaliser 100 %.');
  }
};

const verifierPonderations = (p: Ponderations) => {
  const valeurs = Object.values(p);
  if (valeurs.some((v) => v < 0) || valeurs.reduce((a, b) => a + b, 0) !== SOMME_PONDERATIONS) {
    throw new Error('Les pondérations doivent être positives et totaliser 100 %.');
  }
};

// Normalisation par le maximum de la période : la meilleure formation vaut 1.
// Un indicateur nul pour toutes les formations vaut 0 partout (pas de division par zéro).
const normaliser = (valeurs: number[]) => {
  const max = Math.max(0, ...valeurs);
  return valeurs.map((v) => (max > 0 ? v / max : 0));
};

export function calculerScoresFormations(stats: StatFormation[], p: Ponderations) {
  verifierPonderations(p);
  const temps = normaliser(stats.map((s) => s.tempsValideSec));
  const uniques = normaliser(stats.map((s) => s.apprenantsUniques));
  const completion = normaliser(stats.map((s) => s.tauxCompletion));
  const likes = normaliser(stats.map((s) => s.likes));
  // Avis : note moyenne pondérée par le nombre d'avis, puis normalisée.
  const avis = normaliser(stats.map((s) => (s.nbAvis > 0 ? (s.noteMoyenne / 5) * s.nbAvis : 0)));

  return stats.map((s, i) => ({
    formationId: s.formationId,
    formateurId: s.formateurId,
    score:
      (p.temps / 100) * temps[i] +
      (p.uniques / 100) * uniques[i] +
      (p.completion / 100) * completion[i] +
      (p.likes / 100) * likes[i] +
      (p.avis / 100) * avis[i],
  }));
}

export function calculerCommissions(params: {
  revenuNet: number;
  repartition: Repartition;
  ponderations: Ponderations;
  stats: StatFormation[];
}): ResultatCommissions {
  const { revenuNet, repartition, ponderations, stats } = params;
  verifierPourcentages(repartition);
  if (!Number.isFinite(revenuNet) || revenuNet < 0) throw new Error('Revenu net invalide.');

  const revenu = Math.floor(revenuNet);
  const partFlashacademy = Math.floor((revenu * repartition.flashacademy) / 100);
  const enveloppe = Math.floor((revenu * repartition.formateurs) / 100);

  const scores = calculerScoresFormations(stats, ponderations);

  // Score total par formateur.
  const parFormateur = new Map<string, number>();
  for (const s of scores) {
    parFormateur.set(s.formateurId, (parFormateur.get(s.formateurId) || 0) + s.score);
  }
  const total = [...parFormateur.values()].reduce((a, b) => a + b, 0);

  const lignes: LigneCommission[] = [...parFormateur.entries()]
    .filter(([, score]) => score > 0)
    .map(([formateurId, score]) => {
      const part = total > 0 ? score / total : 0;
      return { formateurId, score, part, montant: Math.floor(enveloppe * part) };
    })
    .sort((a, b) => b.montant - a.montant || a.formateurId.localeCompare(b.formateurId));

  const distribue = lignes.reduce((a, l) => a + l.montant, 0);

  return {
    revenuNet: revenu,
    partFlashacademy,
    enveloppeFormateurs: enveloppe,
    lignes,
    reste: enveloppe - distribue,
  };
}

// Revenu net = encaissé - frais - remboursements + ajustements (validés par l'administration).
export function revenuNet(params: { encaisse: number; frais: number; remboursements: number; ajustements: number }) {
  const { encaisse, frais, remboursements, ajustements } = params;
  const net = encaisse - frais - remboursements + ajustements;
  return Math.max(0, Math.floor(net));
}
