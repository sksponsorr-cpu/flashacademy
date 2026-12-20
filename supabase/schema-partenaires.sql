-- Formateurs : création de catégories et de niches, interrupteurs des e-mails partenaires.
-- Relançable sans risque. À exécuter dans le SQL Editor de Supabase (Run, sans rien sélectionner).
drop policy if exists categories_formateur_creer on categories;
create policy categories_formateur_creer on categories for insert to authenticated
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('partenaire', 'admin')));
drop policy if exists niches_formateur_creer on niches;
create policy niches_formateur_creer on niches for insert to authenticated
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('partenaire', 'admin')));
grant insert on categories, niches to authenticated;

insert into reglages_emails (cle, actif, libelle) values
  ('partenariat', false, 'E-mail d\'invitation au partenariat'),
  ('formation_publiee', false, 'E-mail au formateur quand sa formation est publiée')
on conflict (cle) do nothing;
