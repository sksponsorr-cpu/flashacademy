-- Code de vérification à l'inscription et à la connexion (interrupteur « code_connexion »).
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).
alter table profiles add column if not exists code_verifie boolean not null default true;

create table if not exists verifications_code (
  user_id uuid primary key references profiles(id) on delete cascade,
  code_hash text not null,
  expire timestamptz not null,
  tentatives integer not null default 0
);
alter table verifications_code enable row level security;
-- Aucune politique : seule la clé serveur lit et écrit cette table.

insert into reglages_emails (cle, actif, libelle) values ('code_connexion', false, 'Code de vérification à la connexion et à l''inscription')
on conflict (cle) do nothing;
