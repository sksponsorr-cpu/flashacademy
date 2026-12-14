-- Abonnements aux formateurs et favoris des recettes. Relançable sans risque.
create table if not exists abonnements (
  abonne_id uuid not null references profiles(id) on delete cascade,
  suivi_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (abonne_id, suivi_id),
  check (abonne_id <> suivi_id)
);
create table if not exists recette_favoris (
  recette_id bigint not null references recettes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recette_id, user_id)
);
alter table abonnements enable row level security;
alter table recette_favoris enable row level security;
drop policy if exists abonnements_lire on abonnements;
create policy abonnements_lire on abonnements for select using (abonne_id = auth.uid());
drop policy if exists abonnements_ecrire on abonnements;
create policy abonnements_ecrire on abonnements for all using (abonne_id = auth.uid()) with check (abonne_id = auth.uid());
drop policy if exists favoris_lire on recette_favoris;
create policy favoris_lire on recette_favoris for select using (user_id = auth.uid());
drop policy if exists favoris_ecrire on recette_favoris;
create policy favoris_ecrire on recette_favoris for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on abonnements, recette_favoris to authenticated;
grant select on abonnements, recette_favoris to anon;
