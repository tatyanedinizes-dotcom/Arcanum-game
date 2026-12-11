-- ARCANUM — compatibilidade do perfil existente + salas 2×2.
-- Execute DEPOIS de supabase-schema.sql (raiz) ou supabase/schema.sql.
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists rank_points integer not null default 0 check (rank_points >= 0);
alter table public.profiles add column if not exists tier text not null default 'BRONZE'
 check (tier in ('BRONZE','PRATA','OURO','CRISTAL','DIAMANTE'));
update public.profiles set rank_points=coalesce(rank_points,0),tier=coalesce(tier,'BRONZE');

-- O navegador só pode criar/editar nome e avatar; estatísticas competitivas são servidor-only.
revoke insert, update on public.profiles from authenticated;
grant select on public.profiles to authenticated, anon;
grant insert (id, username, avatar_url) on public.profiles to authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;

create extension if not exists pgcrypto;
create table if not exists public.arcanum_rooms (
 id uuid primary key default gen_random_uuid(),
 code text not null unique,
 host_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'waiting' check(status in ('waiting','playing','finished','cancelled')),
 mode text not null default '2v2' check(mode='2v2'),
 game_state jsonb not null default '{}'::jsonb,
 state_version bigint not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.arcanum_room_players (
 room_id uuid not null references public.arcanum_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 seat smallint not null check(seat between 0 and 3),
 team text generated always as (case when seat in (0,1) then 'A' else 'B' end) stored,
 username text not null default 'Duelista',
 joined_at timestamptz not null default now(),
 primary key(room_id,user_id),unique(room_id,seat)
);
create table if not exists public.arcanum_room_events (
 id bigint generated always as identity primary key,
 room_id uuid not null references public.arcanum_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 event_type text not null check(event_type in ('chat','game_action','system')),
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists arcanum_room_events_room_id_id_idx on public.arcanum_room_events(room_id,id);
create or replace function public.arcanum_is_room_member(p_room_id uuid)
returns boolean language sql stable security definer set search_path=public,auth
as $$ select exists(select 1 from public.arcanum_room_players p where p.room_id=p_room_id and p.user_id=auth.uid()) $$;

alter table public.arcanum_rooms enable row level security;
alter table public.arcanum_room_players enable row level security;
alter table public.arcanum_room_events enable row level security;
drop policy if exists "Room members read rooms" on public.arcanum_rooms;
create policy "Room members read rooms" on public.arcanum_rooms for select to authenticated using(public.arcanum_is_room_member(id));
drop policy if exists "Room members read players" on public.arcanum_room_players;
create policy "Room members read players" on public.arcanum_room_players for select to authenticated using(public.arcanum_is_room_member(room_id));
drop policy if exists "Room members read events" on public.arcanum_room_events;
create policy "Room members read events" on public.arcanum_room_events for select to authenticated using(public.arcanum_is_room_member(room_id));
drop policy if exists "Room members send events" on public.arcanum_room_events;
create policy "Room members send events" on public.arcanum_room_events for insert to authenticated with check(user_id=auth.uid() and public.arcanum_is_room_member(room_id));

create or replace function public.arcanum_create_room(p_username text default 'Duelista')
returns table(room_id uuid,room_code text,seat smallint)
language plpgsql security definer set search_path=public,auth,extensions
as $$
declare v_id uuid;v_code text;
begin
 if auth.uid() is null then raise exception 'Faça login para criar uma sala.';end if;
 loop
  v_code:=upper(substr(encode(gen_random_bytes(5),'hex'),1,6));
  exit when not exists(select 1 from public.arcanum_rooms r where r.code=v_code);
 end loop;
 insert into public.arcanum_rooms(code,host_id) values(v_code,auth.uid()) returning id into v_id;
 insert into public.arcanum_room_players(room_id,user_id,seat,username) values(v_id,auth.uid(),0,left(coalesce(nullif(trim(p_username),''),'Duelista'),20));
 return query select v_id,v_code,0::smallint;
end $$;

create or replace function public.arcanum_join_room(p_code text,p_username text default 'Duelista')
returns table(room_id uuid,room_code text,seat smallint,team text)
language plpgsql security definer set search_path=public,auth
as $$
declare v_room public.arcanum_rooms%rowtype;v_seat smallint;
begin
 if auth.uid() is null then raise exception 'Faça login para entrar em uma sala.';end if;
 select * into v_room from public.arcanum_rooms where code=upper(trim(p_code)) for update;
 if not found then raise exception 'Sala não encontrada.';end if;
 if v_room.status<>'waiting' then raise exception 'Esta partida já começou ou terminou.';end if;
 if exists(select 1 from public.arcanum_room_players p where p.room_id=v_room.id and p.user_id=auth.uid()) then
  return query select v_room.id,v_room.code,p.seat,p.team from public.arcanum_room_players p where p.room_id=v_room.id and p.user_id=auth.uid();return;
 end if;
 select gs::smallint into v_seat from generate_series(0,3) gs
 where not exists(select 1 from public.arcanum_room_players p where p.room_id=v_room.id and p.seat=gs)
 order by gs limit 1;
 if v_seat is null then raise exception 'Sala cheia: são exatamente 4 jogadores.';end if;
 insert into public.arcanum_room_players(room_id,user_id,seat,username) values(v_room.id,auth.uid(),v_seat,left(coalesce(nullif(trim(p_username),''),'Duelista'),20));
 return query select v_room.id,v_room.code,v_seat,case when v_seat in(0,1) then 'A' else 'B' end;
end $$;

create or replace function public.arcanum_start_match(p_room_id uuid)
returns boolean language plpgsql security definer set search_path=public,auth
as $$
declare v_count integer;
begin
 if not public.arcanum_is_room_member(p_room_id) then raise exception 'Você não pertence a esta sala.';end if;
 if not exists(select 1 from public.arcanum_rooms where id=p_room_id and host_id=auth.uid() and status='waiting') then raise exception 'Somente o anfitrião pode iniciar.';end if;
 select count(*) into v_count from public.arcanum_room_players where room_id=p_room_id;
 if v_count<>4 then raise exception 'A arena precisa de 4 jogadores para começar.';end if;
 update public.arcanum_rooms set status='playing',updated_at=now(),state_version=state_version+1 where id=p_room_id;
 return true;
end $$;

create or replace function public.arcanum_update_game(p_room_id uuid,p_state jsonb,p_action jsonb default '{}'::jsonb)
returns bigint language plpgsql security definer set search_path=public,auth
as $$
declare v_version bigint;
begin
 if not public.arcanum_is_room_member(p_room_id) then raise exception 'Você não pertence a esta sala.';end if;
 update public.arcanum_rooms set game_state=p_state,state_version=state_version+1,updated_at=now()
 where id=p_room_id and status='playing' returning state_version into v_version;
 if v_version is null then raise exception 'A partida não está em andamento.';end if;
 insert into public.arcanum_room_events(room_id,user_id,event_type,payload)
 values(p_room_id,auth.uid(),'game_action',jsonb_build_object('action',coalesce(p_action,'{}'::jsonb),'state',p_state,'version',v_version));
 return v_version;
end $$;

create or replace function public.arcanum_leave_room(p_room_id uuid)
returns boolean language plpgsql security definer set search_path=public,auth
as $$
begin
 delete from public.arcanum_room_players where room_id=p_room_id and user_id=auth.uid();
 update public.arcanum_rooms set status='cancelled',updated_at=now() where id=p_room_id and host_id=auth.uid() and status='waiting';
 return true;
end $$;
grant execute on function public.arcanum_create_room(text) to authenticated;
grant execute on function public.arcanum_join_room(text,text) to authenticated;
grant execute on function public.arcanum_start_match(uuid) to authenticated;
grant execute on function public.arcanum_update_game(uuid,jsonb,jsonb) to authenticated;
grant execute on function public.arcanum_leave_room(uuid) to authenticated;
grant select on public.arcanum_rooms,public.arcanum_room_players,public.arcanum_room_events to authenticated;
grant insert on public.arcanum_room_events to authenticated;
do $$
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_rooms') then alter publication supabase_realtime add table public.arcanum_rooms;end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_room_players') then alter publication supabase_realtime add table public.arcanum_room_players;end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='arcanum_room_events') then alter publication supabase_realtime add table public.arcanum_room_events;end if;
end $$;
