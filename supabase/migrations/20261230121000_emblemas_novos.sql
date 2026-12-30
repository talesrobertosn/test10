-- O álbum passou de 48 para 72 emblemas: a vitrine do ranking aceita os novos.
alter table ped_interno.ranking_perfis drop constraint ranking_perfis_emblemas_check;
alter table ped_interno.ranking_perfis add constraint ranking_perfis_emblemas_check
  check (cardinality(emblemas) <= 3 and 0 < all(emblemas) and 73 > all(emblemas));
