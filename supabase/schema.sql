-- ============================================================
-- Flash Academy : schéma de la base Supabase
-- À exécuter UNE FOIS dans Supabase > SQL Editor > New query.
-- Ce fichier crée les tables, les règles de sécurité (RLS),
-- et les fonctions appelées par le code (activer_acces, stats_publiques, ...).
-- ============================================================

-- ---------- Fonctions utilitaires ----------

create or replace function est_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function a_acces() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and not banned and (sub or role = 'admin')
  );
$$;

-- ---------- Profils ----------

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Membre',
  role text not null default 'membre' check (role in ('membre', 'partenaire', 'admin')),
  sub boolean not null default false,
  banned boolean not null default false,
  validated boolean not null default false,
  head text,
  bio text,
  link text,
  photo text,
  certifie boolean not null default false,
  reseaux jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Catalogue ----------

create table if not exists categories (
  id bigint generated always as identity primary key,
  nom text not null,
  slug text not null unique,
  emoji text default '📘',
  description text,
  ordre int not null default 0
);

create table if not exists niches (
  id bigint generated always as identity primary key,
  categorie_id bigint references categories(id) on delete set null,
  nom text not null,
  description text,
  miniature text,
  ordre int not null default 0
);

create table if not exists courses (
  id bigint generated always as identity primary key,
  title text not null,
  level text not null default 'Débutant',
  emoji text,
  thumb text,
  niche_id bigint references niches(id) on delete set null,
  partner_id uuid references profiles(id) on delete set null,
  statut text not null default 'publie',
  modules_gratuits int not null default 1 check (modules_gratuits between 0 and 10),
  created_at timestamptz not null default now()
);

create table if not exists modules (
  id bigint generated always as identity primary key,
  course_id bigint not null references courses(id) on delete cascade,
  position int not null default 0,
  title text not null,
  duration text,
  video_url text,
  gratuit boolean not null default false,
  description text,
  ressources jsonb not null default '[]'::jsonb
);

create table if not exists cours_formateurs (
  course_id bigint not null references courses(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  primary key (course_id, profile_id)
);

create table if not exists favoris (
  user_id uuid not null references profiles(id) on delete cascade,
  course_id bigint not null references courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists progress (
  user_id uuid not null references profiles(id) on delete cascade,
  module_id bigint not null references modules(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table if not exists notes_modules (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  module_id bigint not null references modules(id) on delete cascade,
  contenu text not null,
  created_at timestamptz not null default now()
);

-- ---------- Commentaires et réactions ----------

create table if not exists commentaires_module (
  id bigint generated always as identity primary key,
  module_id bigint not null references modules(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  contenu text not null check (char_length(contenu) between 1 and 1000),
  parent_id bigint references commentaires_module(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists comment_likes (
  comment_id bigint not null references commentaires_module(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  primary key (comment_id, user_id)
);

create table if not exists module_reactions (
  module_id bigint not null references modules(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  valeur smallint not null check (valeur in (1, -1)),
  primary key (module_id, user_id)
);

-- ---------- Abonnements et paiements ----------

create table if not exists offers (
  id bigint generated always as identity primary key,
  name text not null,
  price int not null default 0,
  per text,
  feat text[] not null default '{}',
  best boolean not null default false
);

create table if not exists abonnements (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  formule text,
  fin timestamptz,
  annule boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists paiements (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  offre_id bigint references offers(id) on delete set null,
  montant int not null default 0,
  pays text,
  transaction_id text unique,
  flashpay_ref text,
  status text not null default 'en_attente',
  created_at timestamptz not null default now()
);

create table if not exists abonnements_formateurs (
  follower_id uuid not null references profiles(id) on delete cascade,
  formateur_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, formateur_id)
);

create table if not exists periodes_commission (
  id bigint generated always as identity primary key,
  debut date,
  fin date,
  cloturee_le timestamptz
);

create table if not exists lignes_commission (
  id bigint generated always as identity primary key,
  formateur_id uuid not null references profiles(id) on delete cascade,
  periode_id bigint references periodes_commission(id) on delete cascade,
  montant int not null default 0,
  score numeric
);

-- ---------- Communauté ----------

create table if not exists messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references profiles(id) on delete cascade,
  receiver_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists stories (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists recipes (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  time text,
  ingredients text,
  steps text,
  created_at timestamptz not null default now()
);

create table if not exists photos (
  id bigint generated always as identity primary key,
  user_id uuid references profiles(id) on delete cascade,
  url text,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

create table if not exists ami_consignes (
  id bigint generated always as identity primary key,
  type text,
  titre text,
  contenu text,
  fichier text,
  mime text,
  created_at timestamptz not null default now()
);

create table if not exists ami_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  contenu text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Règles de sécurité (RLS) : la base refuse ce que le code ne doit pas faire.
-- ============================================================

alter table profiles enable row level security;
alter table categories enable row level security;
alter table niches enable row level security;
alter table courses enable row level security;
alter table modules enable row level security;
alter table cours_formateurs enable row level security;
alter table favoris enable row level security;
alter table progress enable row level security;
alter table notes_modules enable row level security;
alter table commentaires_module enable row level security;
alter table comment_likes enable row level security;
alter table module_reactions enable row level security;
alter table offers enable row level security;
alter table abonnements enable row level security;
alter table paiements enable row level security;
alter table abonnements_formateurs enable row level security;
alter table periodes_commission enable row level security;
alter table lignes_commission enable row level security;
alter table messages enable row level security;
alter table posts enable row level security;
alter table stories enable row level security;
alter table recipes enable row level security;
alter table photos enable row level security;
alter table settings enable row level security;
alter table ami_consignes enable row level security;
alter table ami_messages enable row level security;

-- Profils : tout le monde lit (noms, photos, rôles) ; chacun modifie le sien ; l'admin peut tout.
create policy profiles_lecture on profiles for select using (true);
create policy profiles_modif_soi on profiles for update using (id = auth.uid() or est_admin()) with check (id = auth.uid() or est_admin());
create policy profiles_creation_soi on profiles for insert with check (id = auth.uid());

-- Catalogue : lecture publique ; écriture réservée à l'admin.
create policy categories_lecture on categories for select using (true);
create policy categories_admin on categories for all using (est_admin()) with check (est_admin());
create policy niches_lecture on niches for select using (true);
create policy niches_admin on niches for all using (est_admin()) with check (est_admin());
create policy courses_lecture on courses for select using (true);
create policy courses_admin on courses for all using (est_admin() or partner_id = auth.uid()) with check (est_admin() or partner_id = auth.uid());
create policy modules_lecture on modules for select using (true);
create policy modules_admin on modules for all using (est_admin()) with check (est_admin());
create policy cours_formateurs_lecture on cours_formateurs for select using (true);
create policy cours_formateurs_admin on cours_formateurs for all using (est_admin()) with check (est_admin());
create policy offers_lecture on offers for select using (true);
create policy offers_admin on offers for all using (est_admin()) with check (est_admin());
create policy settings_lecture on settings for select using (true);
create policy settings_admin on settings for all using (est_admin()) with check (est_admin());

-- Données personnelles : chacun ne voit et n'écrit que les siennes.
create policy favoris_soi on favoris for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy progress_soi on progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notes_soi on notes_modules for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy reactions_lecture on module_reactions for select using (true);
create policy reactions_soi on module_reactions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy abo_form_lecture on abonnements_formateurs for select using (true);
create policy abo_form_soi on abonnements_formateurs for all using (follower_id = auth.uid()) with check (follower_id = auth.uid());
create policy abonnements_soi on abonnements for select using (user_id = auth.uid() or est_admin());
create policy paiements_soi on paiements for select using (user_id = auth.uid() or est_admin());
create policy paiements_creation on paiements for insert with check (user_id = auth.uid());
create policy commissions_lecture on lignes_commission for select using (formateur_id = auth.uid() or est_admin());
create policy periodes_lecture on periodes_commission for select using (true);
create policy messages_prives on messages for select using (sender_id = auth.uid() or receiver_id = auth.uid() or est_admin());
create policy messages_envoi on messages for insert with check (sender_id = auth.uid() and a_acces());
create policy ami_messages_soi on ami_messages for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ami_consignes_lecture on ami_consignes for select using (true);
create policy ami_consignes_admin on ami_consignes for all using (est_admin()) with check (est_admin());

-- Publications : lecture publique ; chacun crée et supprime les siennes.
create policy posts_lecture on posts for select using (true);
create policy posts_soi on posts for all using (author_id = auth.uid() or est_admin()) with check (author_id = auth.uid() or est_admin());
create policy stories_lecture on stories for select using (true);
create policy stories_soi on stories for all using (author_id = auth.uid() or est_admin()) with check (author_id = auth.uid() or est_admin());
create policy recipes_lecture on recipes for select using (true);
create policy recipes_soi on recipes for all using (author_id = auth.uid() or est_admin()) with check (author_id = auth.uid() or est_admin());
create policy photos_lecture on photos for select using (true);
create policy photos_soi on photos for all using (user_id = auth.uid() or est_admin()) with check (user_id = auth.uid() or est_admin());

-- Commentaires : lecture publique ; réservés aux abonnés pour écrire ;
-- seul l'auteur modifie ; l'auteur ou l'admin supprime.
create policy commentaires_lecture on commentaires_module for select using (true);
create policy commentaires_ecriture on commentaires_module for insert with check (user_id = auth.uid() and a_acces());
create policy commentaires_modif_auteur on commentaires_module for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy commentaires_suppr on commentaires_module for delete using (user_id = auth.uid() or est_admin());

create policy likes_lecture on comment_likes for select using (true);
create policy likes_soi on comment_likes for all using (user_id = auth.uid()) with check (user_id = auth.uid() and a_acces());

-- ============================================================
-- Fonctions appelées par le code
-- ============================================================

-- Active l'accès après paiement réussi. Idempotente : relancer ne double rien.
create or replace function activer_acces(p_tx text) returns void
language plpgsql security definer set search_path = public as $$
declare
  p paiements%rowtype;
  o offers%rowtype;
begin
  select * into p from paiements where transaction_id = p_tx;
  if not found then raise exception 'Paiement introuvable'; end if;
  if p.status = 'successful' then return; end if;

  select * into o from offers where id = p.offre_id;

  update paiements set status = 'successful' where id = p.id;
  update profiles set sub = true where id = p.user_id;
  insert into abonnements (user_id, formule, fin)
  values (p.user_id, coalesce(o.name, 'Abonnement'), now() + interval '1 month');
end;
$$;

-- Accès démo : ouvre l'accès à la personne connectée (à retirer avant mise en production si besoin).
create or replace function activer_acces_demo() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  update profiles set sub = true where id = auth.uid();
end;
$$;

-- Chiffres publics affichés sur l'accueil.
create or replace function stats_publiques() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'membres', (select count(*) from profiles),
    'modules_termines', (select count(*) from progress),
    'formations', (select count(*) from courses where statut = 'publie')
  );
$$;

grant execute on function activer_acces(text) to service_role;
grant execute on function activer_acces_demo() to authenticated;
grant execute on function stats_publiques() to anon, authenticated;

-- ============================================================
-- Stockage des images (bucket « photos »)
-- ============================================================
insert into storage.buckets (id, name, public) values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy photos_public_lecture on storage.objects for select using (bucket_id = 'photos');
create policy photos_upload_connectes on storage.objects for insert to authenticated with check (bucket_id = 'photos');
create policy photos_maj_propre on storage.objects for update to authenticated using (bucket_id = 'photos' and owner = auth.uid());
create policy photos_suppr_propre on storage.objects for delete to authenticated using (bucket_id = 'photos' and (owner = auth.uid() or est_admin()));
