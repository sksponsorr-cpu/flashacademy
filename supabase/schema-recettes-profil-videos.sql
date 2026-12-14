-- Recettes sur le profil : vues, modification par l'auteur. Relançable sans risque.
-- À exécuter dans Supabase > SQL Editor, après schema-recettes.sql.

create table if not exists recette_vues (
  id bigint generated always as identity primary key,
  recette_id bigint not null references recettes(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table recette_vues enable row level security;

drop policy if exists recette_vues_ajouter on recette_vues;
create policy recette_vues_ajouter on recette_vues for insert with check (user_id is null or user_id = auth.uid());

grant insert on recette_vues to anon, authenticated;

-- L'auteur peut modifier le titre et la description de sa recette.
drop policy if exists recettes_modifier on recettes;
create policy recettes_modifier on recettes for update using (auteur_id = auth.uid() or est_admin()) with check (auteur_id = auth.uid() or est_admin());

grant update on recettes to authenticated;
