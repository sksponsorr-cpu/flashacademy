-- Correctif recettes : favoris et abonnements aux formateurs.
-- Relançable sans risque. À exécuter dans Supabase > SQL Editor, après schema-recettes.sql et schema-correctifs-profil.sql.
-- NE PAS exécuter schema-abonnements-favoris.sql : sa partie « abonnements » entre en conflit avec la table des formules.

create table if not exists recette_favoris (
  recette_id bigint not null references recettes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recette_id, user_id)
);

alter table recette_favoris enable row level security;

drop policy if exists recette_favoris_lire on recette_favoris;
create policy recette_favoris_lire on recette_favoris for select using (user_id = auth.uid());

drop policy if exists recette_favoris_ecrire on recette_favoris;
create policy recette_favoris_ecrire on recette_favoris for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, delete on recette_favoris to authenticated;

-- Abonnements aux formateurs : droits nécessaires à la lecture et à l'écriture depuis les recettes.
grant select on abonnements_formateurs to anon, authenticated;
grant insert, delete on abonnements_formateurs to authenticated;

drop policy if exists abonnements_formateurs_ecrire on abonnements_formateurs;
create policy abonnements_formateurs_ecrire on abonnements_formateurs for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());
