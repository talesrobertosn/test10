-- Não reabrir sessões já encerradas pela regra anterior.
alter table ped_acesso.ultima add column anterior uuid, add column anterior_criada timestamptz;
insert into ped_acesso.ultima as u (usuario,sessao,criada)
select distinct on (user_id) user_id,id,created_at from auth.sessions
order by user_id,created_at desc,id desc
on conflict(usuario) do update set sessao=excluded.sessao,criada=excluded.criada
where (excluded.criada,excluded.sessao)>(u.criada,u.sessao);
update ped_acesso.ultima set anterior=sessao,anterior_criada=criada
where anterior is null and anterior_criada is null;

create or replace function ped_acesso.atual() returns boolean
language sql stable security definer set search_path='' as $$
select exists (
  select 1 from auth.sessions s
  left join ped_acesso.ultima u on u.usuario=s.user_id
  where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid
    and (s.not_after is null or s.not_after>now())
    and (u.anterior is null or (s.created_at,s.id)>=(u.anterior_criada,u.anterior))
    -- O cadastro de administradores é consultado diretamente para evitar recursão.
    and (select count(*) from (
      select n.id from auth.sessions n where n.user_id=s.user_id
        and (n.created_at,n.id)>(s.created_at,s.id)
      union
      select u.sessao where (u.criada,u.sessao)>(s.created_at,s.id)
    ) novas) < case when exists (
      select 1 from ped_interno.administradores a where a.usuario=s.user_id
    ) then 1 else 2 end
);
$$;

create or replace function ped_acesso.registrar() returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not ped_acesso.atual() then return false; end if;
  -- A ordem é a do login, nunca a da renovação do token. Guardar os dois
  -- limites mesmo após logout impede que uma sessão descartada volte.
  insert into ped_acesso.ultima as u (usuario,sessao,criada)
  select user_id,id,created_at from auth.sessions
  where user_id=auth.uid() and id=(auth.jwt()->>'session_id')::uuid
  on conflict(usuario) do update set
    anterior=case when (excluded.criada,excluded.sessao)>(u.criada,u.sessao) then u.sessao else excluded.sessao end,
    anterior_criada=least(u.criada,excluded.criada),
    sessao=case when (excluded.criada,excluded.sessao)>(u.criada,u.sessao) then excluded.sessao else u.sessao end,
    criada=greatest(u.criada,excluded.criada)
  where excluded.sessao<>u.sessao and
    (u.anterior is null or (excluded.criada,excluded.sessao)>(u.anterior_criada,u.anterior));
  return ped_acesso.atual();
end;
$$;
create or replace function public.ped_sessao_atual(registrar boolean default false)
returns boolean language sql security invoker set search_path='' as $$
  select case when registrar then ped_acesso.registrar() else ped_acesso.atual() end
$$;
revoke all on function ped_acesso.atual(),ped_acesso.registrar(),public.ped_sessao_atual(boolean) from public,anon,authenticated;
grant execute on function ped_acesso.atual(),ped_acesso.registrar(),public.ped_sessao_atual(boolean) to authenticated;
drop policy if exists sessao_ativa on public.ped_progresso;
create policy sessao_ativa on public.ped_progresso as restrictive for all to authenticated
using ((select ped_acesso.atual())) with check ((select ped_acesso.atual()));

-- Instalações anteriores mantêm a confirmação também nas políticas de leitura do acervo.
do $mig$
begin
  if to_regprocedure('anestesio_privado.conta_confirmada()') is not null then
    create or replace function anestesio_privado.conta_confirmada() returns boolean
    language sql stable security definer set search_path='' as $$
      select ped_acesso.atual() and exists (
        select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
          and not u.is_anonymous and u.deleted_at is null
          and (u.banned_until is null or u.banned_until<now())
          and u.raw_app_meta_data->>'provider' in ('email','google')
      )
    $$;
  end if;
end;
$mig$;
notify pgrst,'reload schema';
