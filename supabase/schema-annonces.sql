-- Annonces de l'administrateur, envoyées par e-mail aux membres si l'interrupteur « annonces » est activé.
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).
create table if not exists annonces (
  id bigint generated always as identity primary key,
  titre text not null check (char_length(titre) between 1 and 120),
  message text not null check (char_length(message) between 1 and 4000),
  nb_envois integer not null default 0,
  created_at timestamptz not null default now()
);
insert into reglages_emails (cle, actif, libelle) values ('annonces', false, 'E-mail des annonces aux membres')
on conflict (cle) do nothing;
alter table annonces enable row level security;
drop policy if exists annonces_admin on annonces;
create policy annonces_admin on annonces for all using (est_admin()) with check (est_admin());
grant select, insert on annonces to authenticated;
