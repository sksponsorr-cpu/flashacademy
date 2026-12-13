-- Demandes de retrait : le partenaire demande, l'administrateur traite et effectue le paiement.
create table if not exists demandes_retrait (
  id bigint generated always as identity primary key,
  partenaire_id uuid not null references profiles(id) on delete cascade,
  montant_usd numeric(12,2) not null check (montant_usd >= 5),
  pays text not null,
  devise text not null,
  mode_paiement text not null,
  coordonnees text not null check (char_length(coordonnees) between 3 and 300),
  statut text not null default 'attente' check (statut in ('attente', 'paye', 'refuse')),
  created_at timestamptz not null default now()
);
alter table demandes_retrait enable row level security;
drop policy if exists retraits_creer on demandes_retrait;
create policy retraits_creer on demandes_retrait for insert with check (partenaire_id = auth.uid());
drop policy if exists retraits_lire on demandes_retrait;
create policy retraits_lire on demandes_retrait for select using (partenaire_id = auth.uid() or est_admin());
drop policy if exists retraits_traiter on demandes_retrait;
create policy retraits_traiter on demandes_retrait for update using (est_admin()) with check (est_admin());
grant insert, select, update on demandes_retrait to authenticated;
