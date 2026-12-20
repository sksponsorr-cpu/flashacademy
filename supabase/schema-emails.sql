-- Interrupteurs des e-mails automatiques. Tout est désactivé par défaut.
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).

create table if not exists reglages_emails (
  cle text primary key,
  actif boolean not null default false,
  libelle text not null
);

insert into reglages_emails (cle, actif, libelle) values
  ('achat', false, 'E-mail de confirmation après un achat'),
  ('abonnement', false, 'E-mail après un abonnement'),
  ('support', false, 'E-mail quand le support répond')
on conflict (cle) do nothing;

alter table reglages_emails enable row level security;

drop policy if exists reglages_emails_lire on reglages_emails;
create policy reglages_emails_lire on reglages_emails for select using (est_admin());
drop policy if exists reglages_emails_modifier on reglages_emails;
create policy reglages_emails_modifier on reglages_emails for update using (est_admin()) with check (est_admin());

grant select, update on reglages_emails to authenticated;
