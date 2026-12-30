-- O álbum passou de 72 para 96 emblemas: a vitrine do ranking aceita os novos.
-- Pode rodar mais de uma vez. Enquanto não rodar, o site não envia emblema acima de 72.
alter table ped_interno.ranking_perfis drop constraint if exists ranking_perfis_emblemas_check;
alter table ped_interno.ranking_perfis add constraint ranking_perfis_emblemas_check
  check (cardinality(emblemas) <= 3 and 0 < all(emblemas) and 97 > all(emblemas));
