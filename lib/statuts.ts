// Libellés des statuts de formation (affichés aux formateurs et à l'administration).
export const LIBELLES_STATUT: Record<string, string> = {
  draft: 'Brouillon',
  submitted: 'En attente de validation',
  under_review: 'En cours de révision',
  approved: 'Approuvée',
  rejected: 'Refusée',
  published: 'Publiée',
  archived: 'Archivée',
};

export const libelleStatut = (s?: string | null) => LIBELLES_STATUT[s || 'published'] || 'Publiée';
