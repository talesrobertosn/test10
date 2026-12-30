-- Uma saída local libera a vaga, sem reativar sessões já descartadas.
create or replace function ped_acesso.atual() returns boolean
language sql stable security definer set search_path='' as $$
select exists (
  select 1 from auth.sessions s
  left join ped_acesso.ultima u on u.usuario=s.user_id
  where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid
    and (s.not_after is null or s.not_after>now())
    and (u.anterior is null or (s.created_at,s.id)>=(u.anterior_criada,u.anterior))
    and (select count(*) from auth.sessions n
      where n.user_id=s.user_id and (n.not_after is null or n.not_after>now())
        and (n.created_at,n.id)>(s.created_at,s.id))
      < case when exists (select 1 from ped_interno.administradores a where a.usuario=s.user_id)
        then case when (u.criada,u.sessao)>(s.created_at,s.id) then 0 else 1 end else 2 end
);
$$;

create or replace function ped_acesso.registrar() returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if not ped_acesso.atual() then return false; end if;
  -- Guardar o limite inferior das sessões válidas. Sair da mais nova e entrar
  -- novamente não deve expulsar o aparelho que permaneceu conectado.
  insert into ped_acesso.ultima as u (usuario,sessao,criada,anterior,anterior_criada)
  select user_id,id,created_at,coalesce(lead(id) over ordem,id),
    coalesce(lead(created_at) over ordem,created_at)
  from auth.sessions where user_id=auth.uid() and (not_after is null or not_after>now())
    and not exists (select 1 from ped_acesso.ultima p where p.usuario=auth.uid()
      and (p.anterior_criada,p.anterior)>(auth.sessions.created_at,auth.sessions.id))
  window ordem as (order by created_at desc,id desc)
  order by created_at desc,id desc limit 1
  on conflict(usuario) do update set
    sessao=excluded.sessao,criada=excluded.criada,
    anterior=excluded.anterior,anterior_criada=excluded.anterior_criada
  where (u.anterior is null or (excluded.anterior_criada,excluded.anterior)>=(u.anterior_criada,u.anterior))
    and (excluded.criada,excluded.sessao)>=(u.criada,u.sessao)
    and (u.sessao,u.anterior) is distinct from (excluded.sessao,excluded.anterior);
  return ped_acesso.atual();
end;
$$;
