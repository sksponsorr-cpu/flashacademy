// Catégories et mots-clés générés automatiquement : le membre n'a rien à nommer.
const REGLES: [string, string[]][] = [
  ['#TikTok', ['tiktok', 'tik tok', 'reels']],
  ['#Montage', ['montage', 'monter', 'capcut', 'premiere', 'motion']],
  ['#Monétisation', ['monétis', 'monetis', 'revenu', 'gagner', 'argent', 'rpm']],
  ['#SaaS', ['saas', 'application', 'logiciel', 'app ']],
  ['#IA', ['ia ', 'intelligence artificielle', 'prompt', 'claude', 'chatgpt']],
  ['#Vente', ['vente', 'vendre', 'produit', 'boutique', 'client']],
  ['#Formation', ['formation', 'module', 'cours', 'apprendre']],
];

// Déduit les catégories à partir du texte. Aucune saisie de la part de la personne.
export function categoriser(texte: string): string[] {
  const t = ` ${texte.toLowerCase()} `;
  const tags = REGLES.filter(([, mots]) => mots.some((m) => t.includes(m))).map(([tag]) => tag);
  return tags.length ? tags : ['#Communauté'];
}
