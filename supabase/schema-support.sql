-- Support : les messages envoyés depuis le formulaire d'aide arrivent dans le bureau administrateur.
create table if not exists support_messages (
  id bigint generated always as identity primary key,
  auteur_id uuid not null references profiles(id) on delete cascade,
  sujet text not null check (char_length(sujet) between 1 and 120),
  message text not null check (char_length(message) between 1 and 2000),
  traite boolean not null default false,
  created_at timestamptz not null default now()
);
alter table support_messages enable row level security;
drop policy if exists support_envoyer on support_messages;
create policy support_envoyer on support_messages for insert with check (auteur_id = auth.uid());
drop policy if exists support_lire on support_messages;
create policy support_lire on support_messages for select using (auteur_id = auth.uid() or est_admin());
drop policy if exists support_traiter on support_messages;
create policy support_traiter on support_messages for update using (est_admin()) with check (est_admin());
grant insert, select, update on support_messages to authenticated;
