-- Gains affiliés : liens de parrainage des formateurs, clics, inscrits et validations (10 % fixe, en dollars).
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).

create table if not exists affiliation_liens (
  id bigint generated always as identity primary key,
  formateur_id uuid not null references profiles(id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  created_at timestamptz not null default now()
);
create table if not exists affiliation_clics (
  id bigint generated always as identity primary key,
  lien_id bigint not null references affiliation_liens(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists affiliation_inscrits (
  id bigint generated always as identity primary key,
  lien_id bigint not null references affiliation_liens(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  valide boolean not null default false,
  montant_usd numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

alter table affiliation_liens enable row level security;
alter table affiliation_clics enable row level security;
alter table affiliation_inscrits enable row level security;

drop policy if exists aff_liens_lire on affiliation_liens;
create policy aff_liens_lire on affiliation_liens for select using (formateur_id = auth.uid() or est_admin());
drop policy if exists aff_liens_creer on affiliation_liens;
create policy aff_liens_creer on affiliation_liens for insert with check (formateur_id = auth.uid());
drop policy if exists aff_clics_lire on affiliation_clics;
create policy aff_clics_lire on affiliation_clics for select using (exists (select 1 from affiliation_liens l where l.id = lien_id and (l.formateur_id = auth.uid() or est_admin())));
drop policy if exists aff_inscrits_lire on affiliation_inscrits;
create policy aff_inscrits_lire on affiliation_inscrits for select using (exists (select 1 from affiliation_liens l where l.id = lien_id and (l.formateur_id = auth.uid() or est_admin())));

grant select, insert on affiliation_liens to authenticated;
grant select on affiliation_clics, affiliation_inscrits to authenticated;
grant insert on affiliation_clics to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
