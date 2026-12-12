-- ARCANUM ONLINE ARENA — lobby 2x2 isolado das tabelas antigas.
-- Execute uma única vez no Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.arcanum_online_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  game_state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.arcanum_online_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.arcanum_online_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  team text generated always as (case when seat in (0,1) then 'A' else 'B' end) stored,
  username text not null default 'Duelista',
  joined_at timestamptz not null default now(),
  unique(room_id,user_id),
  unique(room_id,seat)
);

create table if not exists public.arcanum_online_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.arcanum_online_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('chat','game_action')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists arcanum_online_events_room_id_id
  on public.arcanum_online_events(room_id,id);

create or replace function public.arc_online_is_member(p_room_id uuid)
returns boolean language sql stable security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1 from public.arcanum_online_players op
    where op.room_id = p_room_id and op.user_id = auth.uid()
  );
$$;

alter table public.arcanum_online_rooms enable row level security;
alter table public.arcanum_online_players enable row level security;
alter table public.arcanum_online_events enable row level security;

drop policy if exists "arc online members read rooms" on public.arcanum_online_rooms;
create policy "arc online members read rooms" on public.arcanum_online_rooms
for select to authenticated using (public.arc_online_is_member(id));

drop policy if exists "arc online members read players" on public.arcanum_online_players;
create policy "arc online members read players" on public.arcanum_online_players
for select to authenticated using (public.arc_online_is_member(room_id));

drop policy if exists "arc online members read events" on public.arcanum_online_events;
create policy "arc online members read events" on public.arcanum_online_events
for select to authenticated using (public.arc_online_is_member(room_id));

drop policy if exists "arc online members send chat" on public.arcanum_online_events;
create policy "arc online members send chat" on public.arcanum_online_events
for insert to authenticated
with check (
  user_id = auth.uid()
  and event_type = 'chat'
  and public.arc_online_is_member(room_id)
);

create or replace function public.arc_online_create_room(p_username text default 'Duelista')
returns jsonb language plpgsql security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare v_room_id uuid; v_code text; v_name text;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta antes de criar uma sala.'; end if;
  v_name := left(coalesce(nullif(trim(p_username),''),'Duelista'),24);
  loop
    v_code := upper(substr(encode(gen_random_bytes(5),'hex'),1,6));
    exit when not exists(select 1 from public.arcanum_online_rooms r where r.code=v_code);
  end loop;
  insert into public.arcanum_online_rooms(code,host_id)
  values(v_code,auth.uid()) returning id into v_room_id;
  insert into public.arcanum_online_players(room_id,user_id,seat,username)
  values(v_room_id,auth.uid(),0,v_name);
  return jsonb_build_object('room_id',v_room_id,'code',v_code,'seat',0);
end;
$$;

create or replace function public.arc_online_join_room(p_code text,p_username text default 'Duelista')
returns jsonb language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare v_room public.arcanum_online_rooms%rowtype; v_seat smallint; v_name text;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta antes de entrar numa sala.'; end if;
  select * into v_room from public.arcanum_online_rooms
  where code=upper(trim(p_code)) and status='waiting' for update;
  if not found then raise exception 'Sala não encontrada ou partida já iniciada.'; end if;
  select seat into v_seat from public.arcanum_online_players
  where room_id=v_room.id and user_id=auth.uid();
  if v_seat is null then
    select n::smallint into v_seat from generate_series(0,3) n
    where not exists(
      select 1 from public.arcanum_online_players op
      where op.room_id=v_room.id and op.seat=n
    ) order by n limit 1;
    if v_seat is null then raise exception 'A sala já está cheia.'; end if;
    v_name := left(coalesce(nullif(trim(p_username),''),'Duelista'),24);
    insert into public.arcanum_online_players(room_id,user_id,seat,username)
    values(v_room.id,auth.uid(),v_seat,v_name);
  end if;
  return jsonb_build_object('room_id',v_room.id,'code',v_room.code,'seat',v_seat);
end;
$$;

create or replace function public.arc_online_start_room(p_room_id uuid)
returns boolean language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare v_host uuid; v_count integer;
begin
  select host_id into v_host from public.arcanum_online_rooms
  where id=p_room_id and status='waiting' for update;
  if v_host is null then raise exception 'Sala não encontrada ou já iniciada.'; end if;
  if v_host <> auth.uid() then raise exception 'Somente quem criou a sala pode iniciar.'; end if;
  select count(*) into v_count from public.arcanum_online_players where room_id=p_room_id;
  if v_count <> 4 then raise exception 'A arena precisa de quatro jogadores.'; end if;
  update public.arcanum_online_rooms
  set status='playing',
      game_state=jsonb_build_object(
        'phase','setup',
        'turn',0,
        'round',1,
        'hp',jsonb_build_array(3000,3000,3000,3000),
        'log',jsonb_build_array('A arena 2x2 foi iniciada.'),
        'winner',null
      ),
      updated_at=now()
  where id=p_room_id;
  return true;
end;
$$;

create or replace function public.arc_online_leave_room(p_room_id uuid)
returns boolean language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
begin
  delete from public.arcanum_online_players
  where room_id=p_room_id and user_id=auth.uid();
  if not exists(select 1 from public.arcanum_online_players where room_id=p_room_id) then
    delete from public.arcanum_online_rooms where id=p_room_id;
  end if;
  return true;
end;
$$;

revoke all on function public.arc_online_is_member(uuid) from public, anon;
revoke all on function public.arc_online_create_room(text) from public, anon;
revoke all on function public.arc_online_join_room(text,text) from public, anon;
revoke all on function public.arc_online_start_room(uuid) from public, anon;
revoke all on function public.arc_online_leave_room(uuid) from public, anon;
grant execute on function public.arc_online_is_member(uuid) to authenticated;
grant execute on function public.arc_online_create_room(text) to authenticated;
grant execute on function public.arc_online_join_room(text,text) to authenticated;
grant execute on function public.arc_online_start_room(uuid) to authenticated;
grant execute on function public.arc_online_leave_room(uuid) to authenticated;

grant select on public.arcanum_online_rooms,public.arcanum_online_players,public.arcanum_online_events to authenticated;
grant insert on public.arcanum_online_events to authenticated;

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_online_rooms') then
    alter publication supabase_realtime add table public.arcanum_online_rooms;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_online_players') then
    alter publication supabase_realtime add table public.arcanum_online_players;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_online_events') then
    alter publication supabase_realtime add table public.arcanum_online_events;
  end if;
end
$$;
