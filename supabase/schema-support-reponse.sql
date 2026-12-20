-- Réponses du support, envoyées par e-mail si l'interrupteur « support » est activé.
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).
alter table support_messages add column if not exists reponse text;
alter table support_messages add column if not exists reponse_at timestamptz;
