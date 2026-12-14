-- Droits d'accès aux tables utilisées par les recettes et les espaces. Relançable sans risque.
grant usage on schema public to anon, authenticated, service_role;
grant select on profiles, recettes, recette_likes, recette_commentaires to anon, authenticated, service_role;
grant insert, delete on recettes, recette_likes, recette_commentaires to authenticated;
grant usage, select on all sequences in schema public to authenticated, service_role;
