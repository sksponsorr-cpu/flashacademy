-- Retraits par mobile money : frais, net, opérateur et numéro. Relançable sans risque.
-- À exécuter dans Supabase > SQL Editor, après schema-retraits.sql et schema-retraits-correctifs.sql.
alter table demandes_retrait add column if not exists frais_usd numeric(12,2) not null default 0;
alter table demandes_retrait add column if not exists net_usd numeric(12,2) not null default 0;
alter table demandes_retrait add column if not exists operateur text;
alter table demandes_retrait add column if not exists nom_compte text;
alter table demandes_retrait add column if not exists numero_mobile text;
alter table demandes_retrait drop constraint if exists demandes_retrait_montant_max;
alter table demandes_retrait add constraint demandes_retrait_montant_max check (montant_usd between 5 and 1000);
