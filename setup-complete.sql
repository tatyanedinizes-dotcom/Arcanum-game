-- ARCANUM — instalação inicial completa: perfis + backend + salas multiplayer 2x2
-- Cole TODO este arquivo no SQL Editor do projeto Supabase e execute uma vez.
-- Pode ser executado novamente para reaplicar funções/policies sem recriar as tabelas.

-- ARCANUM: esquema inicial para perfis, ranking e avatares online
-- Execute no SQL Editor do seu projeto Supabase.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Duelista' check (char_length(username) between 2 and 20),
  avatar_url text,
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  rank_points integer not null default 0 check (rank_points >= 0),
  tier text not null default 'BRONZE' check (tier in ('BRONZE','PRATA','OURO','CRISTAL','DIAMANTE')),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Perfis visíveis para todos" on public.profiles;
create policy "Perfis visíveis para todos" on public.profiles
for select using (true);

drop policy if exists "Jogador cria seu próprio perfil" on public.profiles;
create policy "Jogador cria seu próprio perfil" on public.profiles
for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Jogador atualiza seu próprio perfil" on public.profiles;
create policy "Jogador atualiza seu próprio perfil" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_arcanum_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'username',''), 'Duelista'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_arcanum_user_created on auth.users;
create trigger on_arcanum_user_created
after insert on auth.users
for each row execute procedure public.handle_new_arcanum_user();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('arcanum-avatars', 'arcanum-avatars', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Avatares públicos podem ser vistos" on storage.objects;
create policy "Avatares públicos podem ser vistos" on storage.objects
for select using (bucket_id = 'arcanum-avatars');

drop policy if exists "Jogador envia seu avatar" on storage.objects;
create policy "Jogador envia seu avatar" on storage.objects
for insert to authenticated with check (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Jogador atualiza seu avatar" on storage.objects;
create policy "Jogador atualiza seu avatar" on storage.objects
for update to authenticated using (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
) with check (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Jogador remove seu avatar" on storage.objects;
create policy "Jogador remove seu avatar" on storage.objects
for delete to authenticated using (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);


-- ================================================================
-- MULTIPLAYER 2x2
-- ================================================================

-- ARCANUM — multiplayer casual 2x2 (quatro jogadores)
-- Execute DEPOIS de supabase-schema.sql no SQL Editor do Supabase.
-- Este modo é amistoso; partidas ranqueadas exigem validação autoritativa adicional.

create extension if not exists pgcrypto;

create table if not exists public.arcanum_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  max_players smallint not null default 4 check (max_players = 4),
  game_state jsonb not null default '{}'::jsonb,
  state_version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.arcanum_rooms
  add column if not exists game_state jsonb not null default '{}'::jsonb;
alter table public.arcanum_rooms
  add column if not exists state_version bigint not null default 0;

create table if not exists public.arcanum_room_players (
  room_id uuid not null references public.arcanum_rooms(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  seat smallint not null check (seat between 1 and 4),
  display_name text not null default 'Duelista' check (char_length(display_name) between 2 and 24),
  ready boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key(room_id,player_id),
  unique(room_id,seat)
);

create table if not exists public.arcanum_room_events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.arcanum_rooms(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('chat','game_action','presence')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists arcanum_room_events_room_id_id
  on public.arcanum_room_events(room_id,id);

alter table public.arcanum_rooms enable row level security;
alter table public.arcanum_room_players enable row level security;
alter table public.arcanum_room_events enable row level security;

-- Remove permissive policies from older prototypes; writes must go through RPCs.
drop policy if exists "authenticated can create rooms" on public.arcanum_rooms;
drop policy if exists "host can update rooms" on public.arcanum_rooms;
drop policy if exists "player can join as self" on public.arcanum_room_players;
drop policy if exists "player can update own seat" on public.arcanum_room_players;
drop policy if exists "player can leave own seat" on public.arcanum_room_players;

create or replace function public.arcanum_is_room_member(p_room_id uuid)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
  select exists (
    select 1 from public.arcanum_room_players p
    where p.room_id=p_room_id and p.player_id=auth.uid()
  );
$$;
grant execute on function public.arcanum_is_room_member(uuid) to authenticated;

drop policy if exists "room members can read rooms" on public.arcanum_rooms;
create policy "room members can read rooms" on public.arcanum_rooms
  for select to authenticated using (public.arcanum_is_room_member(id));

drop policy if exists "members can read room players" on public.arcanum_room_players;
create policy "members can read room players" on public.arcanum_room_players
  for select to authenticated using (public.arcanum_is_room_member(room_id) or player_id=auth.uid());

drop policy if exists "room members can read events" on public.arcanum_room_events;
create policy "room members can read events" on public.arcanum_room_events
  for select to authenticated using (public.arcanum_is_room_member(room_id));

drop policy if exists "room members can send events" on public.arcanum_room_events;
create policy "room members can send events" on public.arcanum_room_events
  for insert to authenticated
  with check (player_id=auth.uid() and public.arcanum_is_room_member(room_id));

create or replace function public.arcanum_create_room(p_display_name text default 'Duelista')
returns table(room_id uuid, room_code text, seat smallint)
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_room public.arcanum_rooms%rowtype; v_code text;
begin
  if auth.uid() is null then raise exception 'Faça login para criar uma sala.'; end if;
  loop
    -- Código curto para sala; não depende da extensão pgcrypto nem do schema extensions.
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text || pg_backend_pid()::text),1,6));
    exit when not exists(select 1 from public.arcanum_rooms r where r.code=v_code and r.status<>'finished');
  end loop;
  insert into public.arcanum_rooms(code,host_id) values(v_code,auth.uid()) returning * into v_room;
  insert into public.arcanum_room_players(room_id,player_id,seat,display_name)
  values(v_room.id,auth.uid(),1,left(coalesce(nullif(trim(p_display_name),''),'Duelista'),24));
  return query select v_room.id,v_room.code,1::smallint;
end; $$;

create or replace function public.arcanum_join_room(p_code text,p_display_name text default 'Duelista')
returns table(room_id uuid, room_code text, seat smallint, player_count bigint)
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_room public.arcanum_rooms%rowtype; v_seat smallint;
begin
  if auth.uid() is null then raise exception 'Faça login para entrar numa sala.'; end if;
  select * into v_room from public.arcanum_rooms
    where code=upper(trim(p_code)) and status='waiting' for update;
  if not found then raise exception 'Sala não encontrada ou partida já iniciada.'; end if;
  select p.seat into v_seat from public.arcanum_room_players p
    where p.room_id=v_room.id and p.player_id=auth.uid();
  if v_seat is null then
    select n::smallint into v_seat from generate_series(1,4) n
      where not exists(select 1 from public.arcanum_room_players p where p.room_id=v_room.id and p.seat=n)
      order by n limit 1;
    if v_seat is null then raise exception 'Esta sala já está cheia.'; end if;
    insert into public.arcanum_room_players(room_id,player_id,seat,display_name)
    values(v_room.id,auth.uid(),v_seat,left(coalesce(nullif(trim(p_display_name),''),'Duelista'),24));
  end if;
  return query select v_room.id,v_room.code,v_seat,
    (select count(*) from public.arcanum_room_players p where p.room_id=v_room.id);
end; $$;

create or replace function public.arcanum_leave_room(p_room_id uuid)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
  delete from public.arcanum_room_players where room_id=p_room_id and player_id=auth.uid();
  if not exists(select 1 from public.arcanum_room_players where room_id=p_room_id) then
    delete from public.arcanum_rooms where id=p_room_id;
  end if;
end; $$;

create or replace function public.arcanum_start_match(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_room public.arcanum_rooms%rowtype; v_count integer;
begin
  select * into v_room from public.arcanum_rooms where id=p_room_id for update;
  if not found then raise exception 'Sala não encontrada.'; end if;
  if v_room.host_id<>auth.uid() then raise exception 'Somente quem criou a sala pode iniciar.'; end if;
  select count(*) into v_count from public.arcanum_room_players where room_id=p_room_id;
  if v_count<>4 then raise exception 'A partida precisa de exatamente quatro jogadores.'; end if;
  update public.arcanum_rooms
    set status='playing',game_state=jsonb_build_object(
      'phase','choosing',
      'fighters',jsonb_build_array(null,null,null,null),
      'hp',jsonb_build_array(3000,3000,3000,3000),
      'guard',jsonb_build_array(false,false,false,false),
      'cooldown',jsonb_build_array(0,0,0,0),
      'turn',0,'round',1,'log',jsonb_build_array('A arena foi aberta. Escolham suas entidades.'),
      'winner',null
    ),
    state_version=state_version+1,updated_at=now()
    where id=p_room_id;
  return jsonb_build_object('ok',true);
end; $$;

create or replace function public.arcanum_update_game(p_room_id uuid,p_state jsonb,p_action jsonb default '{}'::jsonb)
returns bigint language plpgsql security definer set search_path=public,pg_temp as $$
declare v_host uuid; v_status text; v_version bigint;
begin
  select host_id,status into v_host,v_status from public.arcanum_rooms where id=p_room_id for update;
  if v_host is null then raise exception 'Sala não encontrada.'; end if;
  if v_host<>auth.uid() then raise exception 'Somente o anfitrião sincroniza o estado da partida.'; end if;
  if v_status<>'playing' then raise exception 'A partida ainda não começou.'; end if;
  if jsonb_typeof(p_state)<>'object' then raise exception 'Estado de jogo inválido.'; end if;
  update public.arcanum_rooms set game_state=p_state,state_version=state_version+1,updated_at=now()
    where id=p_room_id returning state_version into v_version;
  if coalesce(p_action,'{}'::jsonb)<>'{}'::jsonb then
    insert into public.arcanum_room_events(room_id,player_id,event_type,payload)
    values(p_room_id,auth.uid(),'presence',jsonb_build_object('action',p_action,'version',v_version));
  end if;
  return v_version;
end; $$;

revoke all on function public.arcanum_is_room_member(uuid) from public, anon;
revoke all on function public.arcanum_create_room(text) from public, anon;
revoke all on function public.arcanum_join_room(text,text) from public, anon;
revoke all on function public.arcanum_leave_room(uuid) from public, anon;
revoke all on function public.arcanum_start_match(uuid) from public, anon;
revoke all on function public.arcanum_update_game(uuid,jsonb,jsonb) from public, anon;

grant execute on function public.arcanum_create_room(text) to authenticated;
grant execute on function public.arcanum_join_room(text,text) to authenticated;
grant execute on function public.arcanum_leave_room(uuid) to authenticated;
grant execute on function public.arcanum_start_match(uuid) to authenticated;
grant execute on function public.arcanum_update_game(uuid,jsonb,jsonb) to authenticated;

do $$ begin alter publication supabase_realtime add table public.arcanum_room_players;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.arcanum_room_events;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.arcanum_rooms;
exception when duplicate_object then null; when undefined_object then null; end $$;

