// Règle d'accès à un abonnement, calculée à partir des dates et non d'un simple booléen.
export type Abonnement = {
  debut: Date;
  fin: Date;
  annule?: boolean;   // annulé : accès maintenu jusqu'à la fin de la période payée
  suspendu?: boolean; // suspension manuelle : accès coupé immédiatement
};

export function accesActif(a: Abonnement | null | undefined, maintenant: Date): boolean {
  if (!a || a.suspendu) return false;
  return a.debut.getTime() <= maintenant.getTime() && maintenant.getTime() < a.fin.getTime();
}

// Durée d'une formule, en mois.
export const DUREE_FORMULE_MOIS: Record<'mensuel' | 'annuel', number> = { mensuel: 1, annuel: 12 };

// Date de fin à partir de la date de début et de la formule. Ajouter des mois sans débordement.
export function dateFin(debut: Date, formule: 'mensuel' | 'annuel'): Date {
  const d = new Date(debut.getTime());
  d.setMonth(d.getMonth() + DUREE_FORMULE_MOIS[formule]);
  return d;
}
