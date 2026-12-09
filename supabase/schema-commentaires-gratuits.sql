-- Commentaires et likes sur les modules gratuits, pour tout membre connecté.
-- À exécuter dans Supabase > SQL Editor, après schema.sql (sans rien sélectionner).

create or replace function peut_commenter(p_module bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select a_acces() or exists (select 1 from modules m where m.id = p_module and m.gratuit);
$$;

drop policy if exists commentaires_ecriture on commentaires_module;
create policy commentaires_ecriture on commentaires_module for insert
  with check (user_id = auth.uid() and peut_commenter(module_id));

drop policy if exists likes_soi on comment_likes;
create policy likes_soi on comment_likes for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from commentaires_module c where c.id = comment_id and peut_commenter(c.module_id)
  ));
