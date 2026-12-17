-- Ressources réelles des modules (PDF et fichiers Skill), stockées dans Supabase Storage.
insert into storage.buckets (id, name, public, file_size_limit)
values ('formation-ressources', 'formation-ressources', true, 104857600)
on conflict (id) do update set public = true, file_size_limit = 104857600;

drop policy if exists formation_ressources_upload_soi on storage.objects;
create policy formation_ressources_upload_soi on storage.objects
  for insert to authenticated
  with check (bucket_id = 'formation-ressources' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists formation_ressources_update_soi on storage.objects;
create policy formation_ressources_update_soi on storage.objects
  for update to authenticated
  using (bucket_id = 'formation-ressources' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'formation-ressources' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists formation_ressources_delete_soi on storage.objects;
create policy formation_ressources_delete_soi on storage.objects
  for delete to authenticated
  using (bucket_id = 'formation-ressources' and (storage.foldername(name))[1] = auth.uid()::text);
