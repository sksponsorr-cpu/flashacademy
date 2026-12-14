-- Avis sur les formations, demandés à partir du 3e module puis du 4e module.
-- Relançable sans risque. À exécuter dans Supabase > SQL Editor, après schema.sql.

create table if not exists avis_formations (
  id bigint generated always as identity primary key,
  course_id bigint not null references courses(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  etape int not null check (etape in (3, 4)),
  etoiles int check (etoiles is null or etoiles between 1 and 5),
  commentaire text check (commentaire is null or char_length(commentaire) <= 500),
  avis_video text check (avis_video is null or char_length(avis_video) <= 500),
  created_at timestamptz not null default now(),
  unique (course_id, user_id, etape)
);

alter table avis_formations enable row level security;

drop policy if exists avis_lire on avis_formations;
create policy avis_lire on avis_formations for select using (true);

drop policy if exists avis_ecrire on avis_formations;
create policy avis_ecrire on avis_formations for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select on avis_formations to anon, authenticated;
grant insert, update, delete on avis_formations to authenticated;
