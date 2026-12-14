-- Droits et politiques pour les favoris de formations et les J'aime des modules.
-- Relançable sans risque. À exécuter dans Supabase > SQL Editor, après schema.sql.

grant select, insert, delete on favoris to authenticated;
grant select on favoris to anon;
grant select, insert, update, delete on module_reactions to authenticated;
grant select on module_reactions to anon;

alter table favoris enable row level security;
drop policy if exists favoris_lire on favoris;
create policy favoris_lire on favoris for select using (user_id = auth.uid());
drop policy if exists favoris_ecrire on favoris;
create policy favoris_ecrire on favoris for all using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table module_reactions enable row level security;
drop policy if exists reactions_lire on module_reactions;
create policy reactions_lire on module_reactions for select using (true);
drop policy if exists reactions_ecrire on module_reactions;
create policy reactions_ecrire on module_reactions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
