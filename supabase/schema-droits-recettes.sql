-- Droits d'accès aux tables des recettes. Relançable sans risque.
grant usage on schema public to anon, authenticated, service_role;
grant select on recettes, recette_likes, recette_commentaires to anon, authenticated, service_role;
grant insert, delete on recettes, recette_likes, recette_commentaires to authenticated;
grant usage, select on all sequences in schema public to authenticated, service_role;
