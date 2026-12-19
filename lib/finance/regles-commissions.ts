// Règles de comptage et de répartition des commissions. Fonctions pures : aucune base de données, aucun effet de bord.
// Le calcul est fait côté serveur ; les montants envoyés par le navigateur ne sont jamais utilisés.

export const REGLES = {
  partPlateforme: 0.6, // 60 % du revenu net pour FlashAcademy
  partFormateurs: 0.4, // 40 % du revenu net : enveloppe commune (formations et recettes)
  sourcesRevenus: ['formation', 'recette'] as const, // même modèle de calcul pour les formations et les recettes
  // Poids du document, uniquement pour les indicateurs retenus (visionnages validés, avis, likes).
  // Les poids sont normalisés : la somme utilisée est 55, donc chacun est divisé par 55.
  poids: { visionnages: 40, avis: 10, likes: 5 },
  maxVisionnagesParCompte: 3, // au-delà, les visionnages d'un compte pour une formation ne comptent plus
  maxAvisParCompte: 3, // à confirmer : le message indique « plus de 5 fois, 3 fois »
  maxLikesParCompte: 1, // un compte n'a le droit qu'à un like par formation
};

// Un compte compte seulement s'il a un forfait actif au moment de l'événement.
export function estEligible(abonnementActif: boolean, formationGratuite: boolean): boolean {
  return abonnementActif && !formationGratuite;
}

export type Evenements = {
  // Par compte et par formation : visionnages terminés, avis publiés, likes donnés.
  compte: string;
  formateur: string;
  formation: string;
  visionnagesTermines: number;
  avis: number;
  likes: number;
  abonnementActif: boolean;
  formationGratuite: boolean;
};

// Applique les plafonds par compte et filtre les comptes non éligibles.
export function compterValides(lignes: Evenements[]) {
  const valides = lignes
    .filter((l) => estEligible(l.abonnementActif, l.formationGratuite))
    .map((l) => ({
      ...l,
      visionnagesTermines: Math.min(l.visionnagesTermines, REGLES.maxVisionnagesParCompte),
      avis: Math.min(l.avis, REGLES.maxAvisParCompte),
      likes: Math.min(l.likes, REGLES.maxLikesParCompte),
    }));
  return valides;
}

// Répartit l'enveloppe des formateurs. Somme des commissions = enveloppe, jamais plus.
export function repartirCommissions(revenuNet: number, lignes: Evenements[]) {
  const enveloppe = Math.round(revenuNet * REGLES.partFormateurs);
  const valides = compterValides(lignes);

  // Totaux par formateur
  const parFormateur = new Map<string, { visionnages: number; avis: number; likes: number }>();
  for (const l of valides) {
    const c = parFormateur.get(l.formateur) || { visionnages: 0, avis: 0, likes: 0 };
    c.visionnages += l.visionnagesTermines;
    c.avis += l.avis;
    c.likes += l.likes;
    parFormateur.set(l.formateur, c);
  }

  const totalV = [...parFormateur.values()].reduce((s, c) => s + c.visionnages, 0);
  const totalA = [...parFormateur.values()].reduce((s, c) => s + c.avis, 0);
  const totalL = [...parFormateur.values()].reduce((s, c) => s + c.likes, 0);

  const scores = [...parFormateur.entries()].map(([formateur, c]) => {
    const pV = totalV ? c.visionnages / totalV : 0;
    const pA = totalA ? c.avis / totalA : 0;
    const pL = totalL ? c.likes / totalL : 0;
    const somme = REGLES.poids.visionnages + REGLES.poids.avis + REGLES.poids.likes;
    const score =
      (REGLES.poids.visionnages * pV + REGLES.poids.avis * pA + REGLES.poids.likes * pL) / somme;
    return { formateur, score };
  });

  const sommeScores = scores.reduce((s, x) => s + x.score, 0) || 1;
  const commissions = scores.map((x) => ({
    formateur: x.formateur,
    montant: Math.floor((enveloppe * x.score) / sommeScores),
  }));

  // Le reliquat d'arrondi reste dans l'enveloppe : on ne dépasse jamais 40 %.
  const distribue = commissions.reduce((s, c) => s + c.montant, 0);
  return {
    enveloppe,
    distribue,
    reliquat: enveloppe - distribue,
    commissions,
  };
}
