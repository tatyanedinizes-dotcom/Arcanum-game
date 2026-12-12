-- ARCANUM — correção imediata da criação de salas
-- Execute uma única vez no SQL Editor do projeto Supabase wvkdtlsqzvgazogxvmoc.
-- Remove a dependência de gen_random_bytes(), que não está acessível no schema atual.

create or replace function public.arcanum_create_room(p_display_name text default 'Duelista')
returns table(room_id uuid, room_code text, seat smallint)
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_room public.arcanum_rooms%rowtype;
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'Faça login para criar uma sala.';
  end if;

  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text || pg_backend_pid()::text),1,6));
    exit when not exists (
      select 1 from public.arcanum_rooms r
      where r.code=v_code and r.status<>'finished'
    );
  end loop;

  insert into public.arcanum_rooms(code,host_id)
  values(v_code,auth.uid())
  returning * into v_room;

  insert into public.arcanum_room_players(room_id,player_id,seat,display_name)
  values(v_room.id,auth.uid(),1,left(coalesce(nullif(trim(p_display_name),''),'Duelista'),24));

  return query select v_room.id,v_room.code,1::smallint;
end;
$$;

grant execute on function public.arcanum_create_room(text) to authenticated;
