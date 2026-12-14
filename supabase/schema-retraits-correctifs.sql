-- Correctif retraits : une seule demande en attente par partenaire, même si deux clics arrivent en même temps.
-- Relançable sans risque. À exécuter dans Supabase > SQL Editor, après schema-retraits.sql.
create unique index if not exists demandes_retrait_une_attente
  on demandes_retrait (partenaire_id)
  where statut = 'attente';
