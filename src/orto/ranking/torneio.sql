-- A mesma autorização de flashcards do aplicativo, uma por rodada.
begin;
create table ped_interno.torneio (
 usuario uuid references auth.users on delete cascade,
 modo text check(modo in ('cripta','torre')),
 partida text check(length(partida) between 1 and 100),
 nivel text not null check(nivel in ('normal','dificil')),
 andar integer not null default 1,
 em timestamptz not null default now(),
 primary key(usuario,modo,partida)
);
create table ped_interno.turnos (
 usuario uuid, modo text, partida text, rodada integer check(rodada>=0),
 chave uuid not null default gen_random_uuid(),
 primary key(usuario,modo,partida,rodada),
 foreign key(usuario,modo,partida) references ped_interno.torneio on delete cascade
);
alter table ped_interno.torneio enable row level security;
alter table ped_interno.turnos enable row level security;
revoke all on ped_interno.torneio,ped_interno.turnos from public,anon,authenticated;

create function public.ped_turno(p_modo text,p_partida text,p_nivel text,p_rodada integer,p_cartao text,p_andar integer)
returns integer language plpgsql volatile security definer set search_path='' as $$
declare
 eu uuid:=auth.uid();
 k uuid;
 resultado jsonb;
 aceito integer;
begin
 if eu is null or ped_acesso.atual() is not true then raise exception 'sem_conta'; end if;
 if not exists(select 1 from ped_interno.ranking_perfis where usuario=eu) then return null; end if;
 insert into ped_interno.torneio(usuario,modo,partida,nivel) values(eu,p_modo,p_partida,p_nivel) on conflict do nothing;
 perform 1 from ped_interno.torneio where usuario=eu and modo=p_modo and partida=p_partida and nivel=p_nivel for update;
 if not found then raise exception 'partida_invalida'; end if;
 insert into ped_interno.turnos(usuario,modo,partida,rodada) values(eu,p_modo,p_partida,p_rodada)
 on conflict do nothing returning chave into k;
 if k is not null then
   resultado:=public.ped_autorizar('flashcard',jsonb_build_array(jsonb_build_object('id',p_cartao,'chave',k)));
   if (resultado->'permitidas' ? k::text) is not true then raise exception 'limite'; end if;
 end if;
 select least(greatest(p_andar,1),1+count(*)/2,case when p_modo='torre' then 100 else 10000 end)
 into aceito from ped_interno.turnos where usuario=eu and modo=p_modo and partida=p_partida;
 update ped_interno.torneio set andar=aceito,em=now() where usuario=eu and modo=p_modo and partida=p_partida and andar<aceito;
 return aceito;
end $$;

create function public.ped_torneio(p_modo text,p_nivel text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or ped_acesso.atual() is not true then raise exception 'sem_conta'; end if;
 return (with melhores as (
   select distinct on(t.usuario) t.usuario,t.andar,t.em from ped_interno.torneio t
   where t.modo=p_modo and (p_nivel='todos' or (t.nivel=p_nivel and t.andar>1))
   order by t.usuario,t.andar desc,t.em
 ), lista as (
   select row_number() over(order by m.andar desc,m.em,m.usuario) posicao,r.apelido,m.andar valor,
     m.usuario=auth.uid() voce,r.emblemas
   from melhores m join ped_interno.ranking_perfis r on r.usuario=m.usuario join auth.users u on u.id=m.usuario
   where not exists(select 1 from ped_interno.ranking_ocultos o where o.usuario=m.usuario)
     and u.deleted_at is null and (u.banned_until is null or u.banned_until<now())
 )
 select coalesce(jsonb_agg(l order by posicao),'[]'::jsonb) from lista l where posicao<=50 or voce);
end $$;
revoke all on function public.ped_turno(text,text,text,integer,text,integer),public.ped_torneio(text,text) from public,anon;
grant execute on function public.ped_turno(text,text,text,integer,text,integer),public.ped_torneio(text,text) to authenticated;

-- Só publica o valor escolhido. Uma edição futura do cadastro não divulga outro serviço.
alter table ped_interno.ranking_perfis add column servico_publico text;
create function public.ped_servicos(periodo text,publicar boolean default null) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare
 eu uuid:=auth.uid();
 nome text;
begin
 if eu is null or ped_acesso.atual() is not true then raise exception 'sem_conta'; end if;
 if periodo not in ('geral','semana') then raise exception 'periodo'; end if;
 if publicar is not null then
   if publicar then
     select left(btrim(u.raw_user_meta_data#>>'{ped_formacao,servico}'),100) into nome from auth.users u where u.id=eu;
     if coalesce(nome,'')='' or nome ~ '[@<>]' then raise exception 'servico_invalido'; end if;
   end if;
   update ped_interno.ranking_perfis set servico_publico=nome where usuario=eu;
   if not found then raise exception 'sem_perfil'; end if;
 end if;
 return (with visiveis as (
   select r.apelido,r.servico_publico servico,count(*) over() n
   from ped_interno.ranking_ordem(periodo='semana') o
   join ped_interno.ranking_perfis r on r.usuario=o.usuario where o.posicao<=100
 ) select jsonb_build_object('meu',(select servico_publico from ped_interno.ranking_perfis where usuario=eu),
   'lista',coalesce(jsonb_agg(jsonb_build_object('apelido',apelido,'servico',servico))
     filter(where n>=3 and servico is not null),'[]'::jsonb)) from visiveis);
end $$;
revoke all on function public.ped_servicos(text,boolean) from public,anon;
grant execute on function public.ped_servicos(text,boolean) to authenticated;
commit;
