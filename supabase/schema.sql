-- ARCANUM: esquema inicial para contas, coleção e ranking global.
-- Execute este arquivo no SQL Editor de um projeto Supabase novo.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 20),
  avatar text not null default '✦',
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  points integer not null default 0 check (points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_cards (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  card_code text not null,
  deck_type text not null check (deck_type in ('arcana','demons','goddesses')),
  level integer not null default 1 check (level between 1 and 100),
  xp integer not null default 0 check (xp >= 0),
  copies integer not null default 1 check (copies >= 1),
  acquired_at timestamptz not null default now(),
  unique (player_id, card_code)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  player_one uuid not null references public.profiles(id) on delete cascade,
  player_two uuid references public.profiles(id) on delete set null,
  winner_id uuid references public.profiles(id) on delete set null,
  mode text not null default 'training' check (mode in ('training','ranked','friendly')),
  result jsonb not null default '{}'::jsonb,
  played_at timestamptz not null default now(),
  check (winner_id is null or winner_id in (player_one, player_two))
);

create index if not exists player_cards_player_id_idx on public.player_cards(player_id);
create index if not exists matches_player_one_idx on public.matches(player_one);
create index if not exists matches_player_two_idx on public.matches(player_two);
create index if not exists profiles_points_idx on public.profiles(points desc);

alter table public.profiles enable row level security;
alter table public.player_cards enable row level security;
alter table public.matches enable row level security;

-- Perfis públicos para exibir nomes e classificação; cada jogador só altera o próprio perfil.
create policy "Profiles are readable by everyone"
  on public.profiles for select using (true);
create policy "Players insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Players update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- O navegador só pode definir identidade visual. Pontos e vitórias ficam protegidos
-- para não permitir que alguém altere o próprio ranking pelo console do navegador.
revoke insert, update on public.profiles from authenticated;
grant insert (id, username, avatar) on public.profiles to authenticated;
grant update (username, avatar) on public.profiles to authenticated;

-- Coleção privada: cada jogador vê e altera somente as próprias cartas.
create policy "Players read their own cards"
  on public.player_cards for select using (auth.uid() = player_id);
create policy "Players add their own cards"
  on public.player_cards for insert with check (auth.uid() = player_id);
create policy "Players update their own cards"
  on public.player_cards for update using (auth.uid() = player_id) with check (auth.uid() = player_id);
create policy "Players delete their own cards"
  on public.player_cards for delete using (auth.uid() = player_id);

-- Partidas só podem ser lidas por participantes. O cliente pode registrar treino próprio;
-- resultados competitivos precisarão ser validados por função segura no servidor antes de ativar ranking real.
create policy "Participants read their matches"
  on public.matches for select
  using (auth.uid() = player_one or auth.uid() = player_two);
create policy "Players create their own training matches"
  on public.matches for insert
  with check (auth.uid() = player_one and mode = 'training' and player_two is null);

-- Ranking público somente leitura. Pontos competitivos serão atualizados por lógica confiável no servidor.
create or replace view public.global_leaderboard
with (security_invoker = true) as
select
  id,
  username,
  avatar,
  wins,
  losses,
  points,
  row_number() over (order by points desc, wins desc, username asc) as position
from public.profiles;
