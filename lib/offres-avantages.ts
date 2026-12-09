// Avantages affichés pour une offre. Partagé entre le bureau administrateur et l'accueil,
// pour que l'accueil affiche toujours des avantages, même pour les offres créées avant cette règle.

const PRO = ['Toutes les formations incluses', 'Accompagnement personnalisé', 'Accès aux replays des sessions live', 'Priorité sur les nouvelles formations', 'Badge membre pro'];
const ANNUEL = ['Toutes les formations incluses', 'Accès aux sessions live', 'Replays illimités', 'Deux mois offerts par rapport au mensuel', 'Accès à la communauté'];
const MENSUEL = ['Accès aux formations', 'Accès à la communauté', 'Sans engagement, résiliable à tout moment'];

export function avantagesAffiches(feat: string[] | null | undefined, nom: string, per: string): string[] {
  if (feat && feat.length) return feat;
  const t = `${nom} ${per}`.toLowerCase();
  if (t.includes('pro')) return PRO;
  if (t.includes('annuel') || t.includes('an')) return ANNUEL;
  return MENSUEL;
}
