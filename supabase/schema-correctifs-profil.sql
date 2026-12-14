-- Correctifs : abonnés formateurs visibles, prix des recettes, suppression des recettes depuis le profil.
-- Relançable sans risque. À exécuter dans Supabase > SQL Editor, après schema-recettes.sql.

-- Sans ces droits, le compteur d'abonnés et le bouton « S'abonner » ne lisent rien côté navigateur.
grant select on abonnements_formateurs to anon, authenticated;
grant insert, delete on abonnements_formateurs to authenticated;

-- Recettes payantes : prix en francs CFA (0 = gratuite).
alter table recettes add column if not exists prix int not null default 0 check (prix >= 0);

-- Suppression par l'auteur ou l'administrateur (déjà prévue, relancée pour être sûr).
drop policy if exists recettes_supprimer on recettes;
create policy recettes_supprimer on recettes for delete using (auteur_id = auth.uid() or est_admin());
grant delete on recettes to authenticated;
