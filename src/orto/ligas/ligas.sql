-- Depois das migrações de acesso e ranking. A inscrição privada independe do perfil público.
begin;
create table ped_interno.ligas (
 id uuid primary key default gen_random_uuid(),
 nome text not null check (length(nome) between 3 and 60 and nome !~ '[<>@]'),
 codigo text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),12)),
 dono uuid not null references auth.users on delete cascade,
 criada timestamptz not null default now()
);
create table ped_interno.membros (
 liga uuid references ped_interno.ligas on delete cascade,
 usuario uuid references auth.users on delete cascade,
 ficha uuid unique not null default gen_random_uuid(),
 apelido text not null check (apelido ~ '^[[:alnum:]À-ÖØ-öø-ÿ][[:alnum:]À-ÖØ-öø-ÿ .''-]{0,22}[[:alnum:]À-ÖØ-öø-ÿ.]$'),
 entrada timestamptz not null default now(),
 primary key(liga,usuario)
);
create unique index nome_na_liga on ped_interno.membros(liga,lower(apelido));
create index minhas_ligas on ped_interno.membros(usuario);
alter table ped_interno.ligas enable row level security;
alter table ped_interno.membros enable row level security;
revoke all on ped_interno.ligas,ped_interno.membros from public,anon,authenticated;

create function ped_interno.placar_liga(grupo uuid,semanal boolean)
returns table(posicao bigint,apelido text,total integer,voce boolean,dono boolean,ficha uuid)
language sql stable security definer set search_path='' as $$
 select row_number() over(order by pontos desc,m.entrada,m.ficha),m.apelido,pontos,
   m.usuario=auth.uid(),l.dono=m.usuario,
   case when l.dono=auth.uid() and m.usuario<>auth.uid() then m.ficha end
 from ped_interno.membros m join ped_interno.ligas l on l.id=m.liga
 left join public.ped_progresso p on p.usuario=m.usuario
 cross join lateral ped_interno.ranking_contar(p.dados) c
 cross join lateral (select case when semanal then c.semana else c.geral end as pontos) t
 where m.liga=grupo and exists(select 1 from ped_interno.membros a where a.liga=grupo and a.usuario=auth.uid())
$$;
revoke all on function ped_interno.placar_liga(uuid,boolean) from public,anon,authenticated;

create function public.ped_ligas(acao text,d jsonb) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare
 eu uuid:=auth.uid();
 acesso jsonb:=ped_interno.meu_acesso(eu);
 liberado boolean:=(acesso->>'assinante')::boolean or not (acesso->>'limite_ativo')::boolean;
 grupo uuid:=(d->>'id')::uuid;
 alvo ped_interno.ligas;
 nome_liga text:=btrim(d->>'nome');
 sou_membro boolean;
 n integer;
begin
 if eu is null or ped_acesso.atual() is not true then raise exception 'sem_conta'; end if;
 if acao='lista' then
   return jsonb_build_object('liberado',liberado,'ligas',coalesce((
     select jsonb_agg(jsonb_build_object('id',l.id,'nome',l.nome,'dono',l.dono=eu,
       'membros',(select count(*) from ped_interno.membros m where m.liga=l.id),
       'placar',case when liberado then (select jsonb_build_object('lider',max(r.apelido) filter(where r.posicao=1),
         'posicao',max(r.posicao) filter(where r.voce)) from ped_interno.placar_liga(l.id,false) r) end)
       order by l.criada)
     from ped_interno.ligas l join ped_interno.membros a on a.liga=l.id where a.usuario=eu),'[]'::jsonb));
 end if;
 if acao in ('criar','entrar') then
   if liberado is not true then raise exception 'premium_necessario'; end if;
   perform pg_advisory_xact_lock(hashtext('liga:'||eu::text));
   if (select count(*) from ped_interno.membros where usuario=eu)>=20 then raise exception 'limite_membros'; end if;
 end if;
 if acao='criar' then
   if (select count(*) from ped_interno.ligas where dono=eu)>=5 then raise exception 'limite_ligas'; end if;
   insert into ped_interno.ligas(nome,dono) values(nome_liga,eu) returning id into grupo;
 elsif acao in ('previa','entrar') then
   select * into alvo from ped_interno.ligas where codigo=upper(btrim(d->>'codigo')) for update;
   if not found then raise exception 'convite_invalido'; end if;
   grupo:=alvo.id;
   select count(*),count(*) filter(where usuario=eu)>0 into n,sou_membro from ped_interno.membros where liga=grupo;
   if acao='previa' then
     return jsonb_build_object('id',grupo,'nome',alvo.nome,'membros',n,'inscrito',sou_membro,'liberado',liberado,
       'criador',(select apelido from ped_interno.membros where liga=grupo and usuario=alvo.dono));
   end if;
   if sou_membro then return to_jsonb(grupo); end if;
   if n>=300 then raise exception 'liga_cheia'; end if;
 end if;
 if acao in ('criar','entrar') then
   insert into ped_interno.membros(liga,usuario,apelido) values(grupo,eu,btrim(d->>'apelido'));
   return to_jsonb(grupo);
 end if;
 select * into alvo from ped_interno.ligas where id=grupo for update;
 if not found or not exists(select 1 from ped_interno.membros where liga=grupo and usuario=eu)
 then raise exception 'acesso_negado'; end if;
 -- Sair continua disponível após o fim do plano.
 if acao='sair' then
   if alvo.dono=eu then delete from ped_interno.ligas where id=grupo;
   else delete from ped_interno.membros where liga=grupo and usuario=eu; end if;
 elsif liberado is not true then raise exception 'premium_necessario';
 elsif acao='placar' then
   return jsonb_build_object('nome',alvo.nome,'codigo',alvo.codigo,'dono',alvo.dono=eu,
     'linhas',(select jsonb_agg(r order by r.posicao) from ped_interno.placar_liga(grupo,d->>'periodo'='semana') r));
 elsif acao='apelido' then
   update ped_interno.membros set apelido=btrim(d->>'apelido') where liga=grupo and usuario=eu;
 elsif alvo.dono<>eu then raise exception 'acesso_negado';
 elsif acao='renomear' then update ped_interno.ligas set nome=nome_liga where id=grupo;
 elsif acao='remover' then
   delete from ped_interno.membros where liga=grupo and ficha=(d->>'ficha')::uuid and usuario<>eu;
   if not found then raise exception 'acesso_negado'; end if;
 else raise exception 'acao_invalida'; end if;
 return 'true'::jsonb;
exception when unique_violation then raise exception 'apelido_em_uso';
end $$;
revoke all on function public.ped_ligas(text,jsonb) from public,anon;
grant execute on function public.ped_ligas(text,jsonb) to authenticated;
commit;
