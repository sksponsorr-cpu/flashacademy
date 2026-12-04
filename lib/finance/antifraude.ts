// Filtrage des événements de visionnage avant tout calcul de commission.
export type Visionnage = {
  userId: string;
  formationId: number;
  moduleId: number;
  horodatage: number;      // ms
  secondesRegardees: number;
  dureeVideoSec: number;
};

const FENETRE_DOUBLON_MS = 30 * 60 * 1000; // même utilisateur, même module, dans les 30 min : un seul visionnage
const MAX_SESSIONS_PAR_JOUR = 20;
const MIN_SECONDES_VALIDES = 0.5; // en dessous : simple ouverture de page

export function filtrerVisionnages(evts: Visionnage[]) {
  const tries = [...evts].sort((a, b) => a.horodatage - b.horodatage);
  const derniere = new Map<string, number>();
  const parJour = new Map<string, number>();
  const retenus: Visionnage[] = [];
  let exclus = 0;

  for (const e of tries) {
    const cle = `${e.userId}:${e.moduleId}`;
    const jour = `${e.userId}:${new Date(e.horodatage).toISOString().slice(0, 10)}`;

    const dernier = derniere.get(cle);
    const doublon = dernier !== undefined && e.horodatage - dernier < FENETRE_DOUBLON_MS;
    const trop = (parJour.get(jour) || 0) >= MAX_SESSIONS_PAR_JOUR;
    const invalide =
      !Number.isFinite(e.secondesRegardees) ||
      e.secondesRegardees < MIN_SECONDES_VALIDES ||
      e.secondesRegardees > e.dureeVideoSec * 1.5; // temps impossible pour la durée de la vidéo

    if (doublon || trop || invalide) {
      exclus++;
      continue;
    }

    derniere.set(cle, e.horodatage);
    parJour.set(jour, (parJour.get(jour) || 0) + 1);
    retenus.push({ ...e, secondesRegardees: Math.min(e.secondesRegardees, e.dureeVideoSec) });
  }

  return { retenus, exclus };
}
