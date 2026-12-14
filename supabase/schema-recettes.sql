-- Recettes : textes, vidéos courtes (60 s max) et PDF (100 Mo max), publiés par les partenaires.
-- À exécuter dans Supabase > SQL Editor, après schema.sql et schema-partenaire.sql.

create table if not exists recettes (
  id bigint generated always as identity primary key,
  auteur_id uuid not null references profiles(id) on delete cascade,
  titre text not null check (char_length(titre) between 1 and 120),
  description text,
  type text not null check (type in ('texte', 'video', 'pdf')),
  fichier text,
  duree_sec int check (duree_sec is null or duree_sec <= 60),
  created_at timestamptz not null default now()
);

alter table recettes enable row level security;

-- Tout le monde lit les recettes publiées ; seuls les partenaires et l'administrateur publient.
create policy recettes_lire on recettes for select using (true);
drop policy if exists recettes_publier on recettes;
create policy recettes_publier on recettes for insert
  with check (auteur_id = auth.uid() and (type = 'texte' or est_admin() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'partenaire')));
create policy recettes_supprimer on recettes for delete using (auteur_id = auth.uid() or est_admin());

grant select on recettes to anon, authenticated;
grant insert, delete on recettes to authenticated;

-- Fichiers (vidéos et PDF) : bucket privé, 100 Mo maximum par fichier.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recettes', 'recettes', false, 104857600, array['video/mp4', 'video/quicktime', 'video/webm', 'application/pdf'])
on conflict (id) do update set file_size_limit = 104857600, allowed_mime_types = array['video/mp4', 'video/quicktime', 'video/webm', 'application/pdf'];

create policy recettes_fichiers_depot on storage.objects for insert to authenticated
  with check (bucket_id = 'recettes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy recettes_fichiers_lire on storage.objects for select to authenticated
  using (bucket_id = 'recettes' and (storage.foldername(name))[1] = auth.uid()::text or est_admin());

-- J'aime sur les recettes (une seule fois par personne).
create table if not exists recette_likes (
  recette_id bigint not null references recettes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recette_id, user_id)
);
alter table recette_likes enable row level security;
drop policy if exists recette_likes_lire on recette_likes;
create policy recette_likes_lire on recette_likes for select using (true);
drop policy if exists recette_likes_soi on recette_likes;
create policy recette_likes_soi on recette_likes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select on recette_likes to anon, authenticated;
grant insert, delete on recette_likes to authenticated;

-- Commentaires sur les recettes (150 caractères maximum).
create table if not exists recette_commentaires (
  id bigint generated always as identity primary key,
  recette_id bigint not null references recettes(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  contenu text not null check (char_length(contenu) between 1 and 150),
  created_at timestamptz not null default now()
);
alter table recette_commentaires enable row level security;
drop policy if exists recette_com_lire on recette_commentaires;
create policy recette_com_lire on recette_commentaires for select using (true);
drop policy if exists recette_com_ecrire on recette_commentaires;
create policy recette_com_ecrire on recette_commentaires for insert with check (user_id = auth.uid());
drop policy if exists recette_com_supprimer on recette_commentaires;
create policy recette_com_supprimer on recette_commentaires for delete using (user_id = auth.uid() or est_admin());
grant select on recette_commentaires to anon, authenticated;
grant insert, delete on recette_commentaires to authenticated;

-- Miniatures des formations : image choisie dans la galerie, stockée dans un espace public en lecture.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('miniatures', 'miniatures', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists miniatures_depot on storage.objects;
create policy miniatures_depot on storage.objects for insert to authenticated
  with check (bucket_id = 'miniatures' and (storage.foldername(name))[1] = auth.uid()::text);

-- Catégories automatiques (déduites du texte, sans saisie).
alter table recettes add column if not exists tags text[] not null default '{}';

-- Miniature facultative : si absente, l'aperçu de la vidéo est affiché.
alter table recettes add column if not exists miniature text;

-- Liens ajoutés par l'auteur (un lien = une entrée, commençant par https://).
alter table recettes add column if not exists liens text[] not null default '{}';
