// Règles des retraits : une seule source de vérité pour l'affichage ET le serveur.
export const RETRAIT = {
  min: 5, // dollars
  max: 1000, // dollars
  fraisPct: 0.02, // 2 % de frais, prélevés sur le montant demandé
  mode: 'Mobile money',
};

// Pays acceptés et opérateurs mobile money proposés pour chacun.
// À vérifier avec les opérateurs réellement connectés avant mise en production.
export const PAYS_RETRAIT: { nom: string; operateurs: string[] }[] = [
  { nom: 'Cameroun', operateurs: ['Orange Money', 'MTN MoMo'] },
  { nom: 'Bénin', operateurs: ['MTN MoMo', 'Moov Money'] },
  { nom: 'Guinée', operateurs: ['Orange Money', 'MTN MoMo'] },
  { nom: 'Mali', operateurs: ['Orange Money', 'Moov Money'] },
  { nom: 'Burkina Faso', operateurs: ['Orange Money', 'Moov Money'] },
  { nom: 'RD Congo', operateurs: ['Orange Money', 'Airtel Money', 'M-Pesa'] },
  { nom: 'Congo Brazzaville', operateurs: ['MTN MoMo', 'Airtel Money'] },
  { nom: 'Angola', operateurs: ['Unitel Money'] },
  { nom: 'Rwanda', operateurs: ['MTN MoMo', 'Airtel Money'] },
  { nom: 'Côte d’Ivoire', operateurs: ['Orange Money', 'MTN MoMo', 'Moov Money', 'Wave'] },
  { nom: 'Sénégal', operateurs: ['Orange Money', 'Wave'] },
  { nom: 'Togo', operateurs: ['Moov Money', 'T-Money'] },
  { nom: 'France', operateurs: ['Orange Money'] },
  { nom: 'Zambie', operateurs: ['MTN MoMo', 'Airtel Money'] },
];

export function operateursDe(pays: string): string[] {
  return PAYS_RETRAIT.find((p) => p.nom === pays)?.operateurs ?? [];
}

// Montant net après frais, arrondi au centime.
export function calculerRetrait(montant: number) {
  const frais = Math.round(montant * RETRAIT.fraisPct * 100) / 100;
  const net = Math.round((montant - frais) * 100) / 100;
  return { montant, frais, net };
}

// Numéro : chiffres uniquement (un + initial accepté), entre 8 et 15 chiffres.
export function numeroValide(numero: string): boolean {
  const n = numero.replace(/[\s.-]/g, '');
  return /^\+?\d{8,15}$/.test(n);
}
