-- Affiliation : enregistrement du parrain à l'inscription, et validation automatique au paiement (10 %, en dollars).
-- Relançable sans risque. À exécuter après schema-affiliation.sql (Run, sans rien sélectionner).

-- 1. Taux de conversion FCFA → dollars (à mettre à jour selon le taux réel)
create table if not exists affiliation_config (
  cle text primary key,
  valeur numeric not null
);
insert into affiliation_config (cle, valeur) values ('fcfa_par_dollar', 600), ('taux_commission', 0.10)
on conflict (cle) do nothing;

-- 2. Parrain mémorisé sur le profil
alter table profiles add column if not exists parrain_lien_id bigint references affiliation_liens(id) on delete set null;

-- 3. Appelé à l'inscription : enregistre l'inscrit pour le lien du parrain
create or replace function enregistrer_parrainage(p_slug text) returns void
language plpgsql security definer set search_path = public as $$
declare
  lien_id bigint;
begin
  if auth.uid() is null then return; end if;
  select id into lien_id from affiliation_liens where slug = p_slug;
  if lien_id is null then return; end if;
  if exists (select 1 from profiles where id = auth.uid() and parrain_lien_id is not null) then return; end if;
  update profiles set parrain_lien_id = lien_id where id = auth.uid();
  insert into affiliation_inscrits (lien_id, user_id, valide) values (lien_id, auth.uid(), false);
end;
$$;
grant execute on function enregistrer_parrainage(text) to authenticated;

-- 4. Validation au paiement réussi : 10 % du montant, converti en dollars
create or replace function valider_affiliation_paiement() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  lien bigint;
  taux numeric;
  commission numeric;
  fcfa_par_dollar numeric;
begin
  if new.status = 'successful' and (old.status is distinct from 'successful') then
    select parrain_lien_id into lien from profiles where id = new.user_id;
    if lien is not null then
      select valeur into taux from affiliation_config where cle = 'taux_commission';
      select valeur into fcfa_par_dollar from affiliation_config where cle = 'fcfa_par_dollar';
      commission := round((new.montant * taux / fcfa_par_dollar)::numeric, 2);
      update affiliation_inscrits set valide = true, montant_usd = commission
        where id = (select id from affiliation_inscrits where lien_id = lien and user_id = new.user_id order by created_at limit 1);
      if not found then
        insert into affiliation_inscrits (lien_id, user_id, valide, montant_usd) values (lien, new.user_id, true, commission);
      end if;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists paiement_valide_affiliation on paiements;
create trigger paiement_valide_affiliation after update of status on paiements
  for each row execute function valider_affiliation_paiement();
