-- ============================================================
-- Programme partenaire : demandes, vidéos de preuve, décision.
-- À exécuter dans Supabase > SQL Editor, après schema.sql.
-- ============================================================

create table if not exists demandes_partenaire (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  niche text not null,
  types text[] not null default '{}',
  naissance date not null,
  plateformes text[] not null default '{}',
  revenus text not null,
  video_camera text not null,
  video_ecran text not null,
  date_preuve date not null,
  statut text not null default 'attente' check (statut in ('attente', 'ok', 'ko')),
  motif text,
  created_at timestamptz not null default now(),
  decide_at timestamptz
);

alter table demandes_partenaire enable row level security;

-- Le membre voit et crée sa propre demande, sans pouvoir la modifier après envoi.
create policy demandes_lire_propres on demandes_partenaire for select using (user_id = auth.uid() or est_admin());
create policy demandes_creer_propre on demandes_partenaire for insert with check (user_id = auth.uid() and statut = 'attente');

-- L'administrateur peut décider (valider ou refuser).
create policy demandes_decider_admin on demandes_partenaire for update using (est_admin()) with check (est_admin());

-- Bucket privé pour les vidéos de preuve : jamais public.
insert into storage.buckets (id, name, public) values ('preuves', 'preuves', false)
on conflict (id) do nothing;

-- Chacun dépose dans son propre dossier (le nom du dossier = son identifiant).
create policy preuves_depot_propre on storage.objects for insert to authenticated
  with check (bucket_id = 'preuves' and (storage.foldername(name))[1] = auth.uid()::text);
create policy preuves_lire_propres on storage.objects for select to authenticated
  using (bucket_id = 'preuves' and ((storage.foldername(name))[1] = auth.uid()::text or est_admin()));
