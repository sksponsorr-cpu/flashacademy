-- Suivi des visionnages : temps regardé par un membre sur un module.
-- À exécuter dans Supabase > SQL Editor, après schema.sql.

create table if not exists visionnages (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  module_id bigint not null references modules(id) on delete cascade,
  course_id bigint not null references courses(id) on delete cascade,
  secondes int not null check (secondes between 0 and 60),
  created_at timestamptz not null default now()
);

create index if not exists visionnages_module_idx on visionnages (module_id, user_id, created_at);

alter table visionnages enable row level security;

-- Chacun enregistre ses propres visionnages, uniquement s'il a accès.
create policy visionnages_creer_propres on visionnages for insert
  with check (user_id = auth.uid() and a_acces());

-- Chacun lit les siens ; l'administrateur lit tout (pour les calculs de revenus).
create policy visionnages_lire on visionnages for select
  using (user_id = auth.uid() or est_admin());
