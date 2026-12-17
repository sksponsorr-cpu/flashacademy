-- Assure la présence de la table utilisée par le compteur de vues du fil Recettes.
-- Le compteur est lu et écrit côté serveur avec le client Supabase service.
create table if not exists public.recette_vues (
  id bigint generated always as identity primary key,
  recette_id bigint not null references public.recettes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists recette_vues_recette_created_idx
  on public.recette_vues (recette_id, created_at desc);

create index if not exists recette_vues_user_recette_created_idx
  on public.recette_vues (user_id, recette_id, created_at desc);

alter table public.recette_vues enable row level security;
