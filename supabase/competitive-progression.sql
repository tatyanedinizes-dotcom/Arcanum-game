-- ARCANUM — coleção permanente, progressão, campanha, fusões e invocações.
-- Execute DEPOIS de supabase/multiplayer-2v2.sql.
-- Ranking competitivo só pode ser liquidado por backend confiável (Edge Function/service_role).
create extension if not exists pgcrypto;

create table if not exists public.player_cards (
 id uuid primary key default gen_random_uuid(),
 player_id uuid not null references public.profiles(id) on delete cascade,
 card_code text not null,
 deck_type text not null check(deck_type in ('arcana','demons','goddesses')),
 level integer not null default 1 check(level between 1 and 100),
 xp integer not null default 0 check(xp>=0),
 copies integer not null default 1 check(copies>=0),
 acquired_at timestamptz not null default now(),
 unique(player_id,card_code)
);

create table if not exists public.arcanum_card_catalog (
 card_code text primary key,
 card_name text not null,
 deck_type text not null check(deck_type in ('arcana','demons','goddesses')),
 rarity text not null default 'common',
 enabled boolean not null default true
);
create table if not exists public.arcanum_fusion_recipes (
 id text primary key,
 name text not null,
 ingredients jsonb not null check(jsonb_typeof(ingredients)='array'),
 result_card_code text not null references public.arcanum_card_catalog(card_code),
 enabled boolean not null default true
);
create table if not exists public.arcanum_summon_recipes (
 id text primary key,
 name text not null,
 ingredients jsonb not null check(jsonb_typeof(ingredients)='array'),
 result_card_code text not null references public.arcanum_card_catalog(card_code),
 cooldown_hours integer not null default 24 check(cooldown_hours between 1 and 720),
 enabled boolean not null default true
);
-- Catálogo permanente inicial das 66 entidades jogáveis.
insert into public.arcanum_card_catalog(card_code,card_name,deck_type,rarity) values
('o_louco','O Louco','arcana','rare'),('o_mago','O Mago','arcana','epic'),('a_sacerdotisa','A Sacerdotisa','arcana','epic'),('a_imperatriz','A Imperatriz','arcana','epic'),('o_imperador','O Imperador','arcana','epic'),('o_hierofante','O Hierofante','arcana','rare'),('os_enamorados','Os Enamorados','arcana','epic'),('o_carro','O Carro','arcana','rare'),('a_justica','A Justiça','arcana','rare'),('o_eremita','O Eremita','arcana','rare'),('a_roda_da_fortuna','A Roda da Fortuna','arcana','epic'),('a_forca','A Força','arcana','rare'),('o_enforcado','O Enforcado','arcana','rare'),('a_morte','A Morte','arcana','epic'),('a_temperanca','A Temperança','arcana','rare'),('o_diabo','O Diabo','arcana','epic'),('a_torre','A Torre','arcana','rare'),('a_estrela','A Estrela','arcana','rare'),('a_lua','A Lua','arcana','epic'),('o_sol','O Sol','arcana','rare'),('o_julgamento','O Julgamento','arcana','epic'),('o_mundo','O Mundo','arcana','legendary'),
('belial','Belial','demons','epic'),('astaroth','Astaroth','demons','epic'),('lilith','Lilith','demons','legendary'),('abaddon','Abaddon','demons','epic'),('baal','Baal','demons','epic'),('mammon','Mammon','demons','rare'),('asmodeus','Asmodeus','demons','epic'),('samael','Samael','demons','epic'),('leviata','Leviatã','demons','legendary'),('belzebu','Belzebu','demons','epic'),('azazel','Azazel','demons','rare'),('paimon','Paimon','demons','epic'),('aamon','Aamon','demons','rare'),('andras','Andras','demons','rare'),('buer','Buer','demons','rare'),('furfur','Furfur','demons','rare'),('gremory','Gremory','demons','epic'),('marchosias','Marchosias','demons','rare'),('raum','Raum','demons','rare'),('sitri','Sitri','demons','rare'),('valak','Valak','demons','epic'),('agares','Agares','demons','rare'),
('sekhmet','Sekhmet','goddesses','legendary'),('isis','Ísis','goddesses','epic'),('hecate','Hécate','goddesses','epic'),('atena','Atena','goddesses','epic'),('kali','Kali','goddesses','legendary'),('persefone','Perséfone','goddesses','epic'),('iemanja','Iemanjá','goddesses','legendary'),('freyja','Freyja','goddesses','epic'),('inanna','Inanna','goddesses','epic'),('amaterasu','Amaterasu','goddesses','legendary'),('morrigan','Morrigan','goddesses','epic'),('brigid','Brigid','goddesses','rare'),('artemis','Ártemis','goddesses','rare'),('demeter','Deméter','goddesses','rare'),('afrodite','Afrodite','goddesses','epic'),('bastet','Bastet','goddesses','rare'),('nut','Nut','goddesses','rare'),('maat','Maat','goddesses','epic'),('tiamat','Tiamat','goddesses','legendary'),('ereshkigal','Ereshkigal','goddesses','epic'),('oxum','Oxum','goddesses','epic'),('durga','Durga','goddesses','legendary')
on conflict(card_code) do update set card_name=excluded.card_name,deck_type=excluded.deck_type,rarity=excluded.rarity,enabled=true;

-- Formas especiais desbloqueadas por receitas: não substituem a carta-base.
insert into public.arcanum_card_catalog(card_code,card_name,deck_type,rarity) values
('lilith_ascendida','Lilith Ascendida','demons','mythic'),
('iemanja_abissal','Iemanjá Abissal','goddesses','mythic'),
('sekhmet_incandescente','Sekhmet Incandescente','goddesses','mythic'),
('o_mundo_transcendente','O Mundo Transcendente','arcana','mythic')
on conflict(card_code) do nothing;

insert into public.arcanum_fusion_recipes(id,name,ingredients,result_card_code) values
('fusion_lilith','Coroa da Noite','[{"card_code":"lilith","copies":1},{"card_code":"astaroth","copies":1}]','lilith_ascendida'),
('fusion_mare','Maré Abissal','[{"card_code":"iemanja","copies":1},{"card_code":"leviata","copies":1}]','iemanja_abissal')
on conflict(id) do nothing;
insert into public.arcanum_summon_recipes(id,name,ingredients,result_card_code,cooldown_hours) values
('summon_sekhmet','Invocação Incandescente','[{"card_code":"sekhmet","copies":1},{"card_code":"o_sol","copies":1}]','sekhmet_incandescente',24),
('summon_world','Portal da Totalidade','[{"card_code":"o_mundo","copies":1},{"card_code":"a_roda_da_fortuna","copies":1}]','o_mundo_transcendente',48)
on conflict(id) do nothing;

create table if not exists public.arcanum_summon_cooldowns (
 player_id uuid not null references auth.users(id) on delete cascade,
 recipe_id text not null references public.arcanum_summon_recipes(id),
 ready_at timestamptz not null,
 primary key(player_id,recipe_id)
);
create table if not exists public.arcanum_campaign_missions (
 id text primary key,
 title text not null,
 description text not null,
 goal integer not null check(goal>0),
 reward_coins integer not null default 0 check(reward_coins>=0),
 reward_card_code text references public.arcanum_card_catalog(card_code),
 enabled boolean not null default true
);
create table if not exists public.arcanum_player_missions (
 player_id uuid not null references auth.users(id) on delete cascade,
 mission_id text not null references public.arcanum_campaign_missions(id),
 progress integer not null default 0 check(progress>=0),
 claimed_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(player_id,mission_id)
);
create table if not exists public.arcanum_wallets (
 player_id uuid primary key references auth.users(id) on delete cascade,
 coins bigint not null default 0 check(coins>=0),
 updated_at timestamptz not null default now()
);
create table if not exists public.arcanum_ranked_matches (
 id uuid primary key default gen_random_uuid(),
 room_id uuid not null unique references public.arcanum_rooms(id),
 winner_team text not null check(winner_team in ('A','B')),
 settled_at timestamptz not null default now(),
 result jsonb not null default '{}'::jsonb
);
create table if not exists public.arcanum_ranked_match_players (
 match_id uuid not null references public.arcanum_ranked_matches(id) on delete cascade,
 player_id uuid not null references auth.users(id),
 team text not null check(team in ('A','B')),
 points_delta integer not null,
 primary key(match_id,player_id)
);

alter table public.player_cards enable row level security;
alter table public.arcanum_wallets enable row level security;
alter table public.arcanum_player_missions enable row level security;
alter table public.arcanum_summon_cooldowns enable row level security;
alter table public.arcanum_ranked_matches enable row level security;
alter table public.arcanum_ranked_match_players enable row level security;
alter table public.arcanum_card_catalog enable row level security;
alter table public.arcanum_campaign_missions enable row level security;
alter table public.arcanum_fusion_recipes enable row level security;
alter table public.arcanum_summon_recipes enable row level security;

drop policy if exists "arcanum cards own read" on public.player_cards;
create policy "arcanum cards own read" on public.player_cards for select to authenticated using(player_id=auth.uid());
drop policy if exists "arcanum wallet own read" on public.arcanum_wallets;
create policy "arcanum wallet own read" on public.arcanum_wallets for select to authenticated using(player_id=auth.uid());
drop policy if exists "arcanum missions own read" on public.arcanum_player_missions;
create policy "arcanum missions own read" on public.arcanum_player_missions for select to authenticated using(player_id=auth.uid());
drop policy if exists "arcanum cooldown own read" on public.arcanum_summon_cooldowns;
create policy "arcanum cooldown own read" on public.arcanum_summon_cooldowns for select to authenticated using(player_id=auth.uid());
drop policy if exists "arcanum catalog public read" on public.arcanum_card_catalog;
create policy "arcanum catalog public read" on public.arcanum_card_catalog for select to anon,authenticated using(enabled);
drop policy if exists "arcanum missions public read" on public.arcanum_campaign_missions;
create policy "arcanum missions public read" on public.arcanum_campaign_missions for select to anon,authenticated using(enabled);
drop policy if exists "arcanum fusion public read" on public.arcanum_fusion_recipes;
create policy "arcanum fusion public read" on public.arcanum_fusion_recipes for select to anon,authenticated using(enabled);
drop policy if exists "arcanum summon public read" on public.arcanum_summon_recipes;
create policy "arcanum summon public read" on public.arcanum_summon_recipes for select to anon,authenticated using(enabled);
drop policy if exists "arcanum ranked public read" on public.arcanum_ranked_matches;
create policy "arcanum ranked public read" on public.arcanum_ranked_matches for select to authenticated using(true);
drop policy if exists "arcanum ranked players public read" on public.arcanum_ranked_match_players;
create policy "arcanum ranked players public read" on public.arcanum_ranked_match_players for select to authenticated using(true);

-- Impede alterações diretas do navegador em cartas, moedas, missões, receitas e resultados.
revoke insert,update,delete on public.player_cards from anon,authenticated;
revoke insert,update,delete on public.arcanum_wallets,public.arcanum_player_missions,public.arcanum_summon_cooldowns from anon,authenticated;
revoke insert,update,delete on public.arcanum_card_catalog,public.arcanum_campaign_missions,public.arcanum_fusion_recipes,public.arcanum_summon_recipes from anon,authenticated;
revoke insert,update,delete on public.arcanum_ranked_matches,public.arcanum_ranked_match_players from anon,authenticated;
grant select on public.player_cards,public.arcanum_wallets,public.arcanum_player_missions,public.arcanum_summon_cooldowns to authenticated;
grant select on public.arcanum_card_catalog,public.arcanum_campaign_missions,public.arcanum_fusion_recipes,public.arcanum_summon_recipes to anon,authenticated;
grant select on public.arcanum_ranked_matches,public.arcanum_ranked_match_players to authenticated;

create or replace function public.arcanum_fuse_cards(p_recipe_id text)
returns jsonb language plpgsql security definer set search_path=public,auth
as $$
declare r public.arcanum_fusion_recipes%rowtype; ing jsonb; code text; qty integer; owned integer; result_name text;
begin
 if auth.uid() is null then raise exception 'Faça login para fundir cartas.'; end if;
 select * into r from public.arcanum_fusion_recipes where id=p_recipe_id and enabled for update;
 if not found then raise exception 'Receita de fusão indisponível.'; end if;
 for ing in select value from jsonb_array_elements(r.ingredients) loop
  code:=ing->>'card_code'; qty:=greatest(1,coalesce((ing->>'copies')::integer,1));
  select copies into owned from public.player_cards where player_id=auth.uid() and card_code=code for update;
  if coalesce(owned,0)<qty then raise exception 'Cartas insuficientes para a fusão: %.',code; end if;
 end loop;
 for ing in select value from jsonb_array_elements(r.ingredients) loop
  code:=ing->>'card_code'; qty:=greatest(1,coalesce((ing->>'copies')::integer,1));
  select copies into owned from public.player_cards where player_id=auth.uid() and card_code=code for update;
  if owned=qty then delete from public.player_cards where player_id=auth.uid() and card_code=code;
  else update public.player_cards set copies=copies-qty where player_id=auth.uid() and card_code=code; end if;
 end loop;
 select card_name into result_name from public.arcanum_card_catalog where card_code=r.result_card_code;
 insert into public.player_cards(player_id,card_code,deck_type,level,xp,copies)
 select auth.uid(),c.card_code,c.deck_type,1,0,1 from public.arcanum_card_catalog c where c.card_code=r.result_card_code
 on conflict(player_id,card_code) do update set copies=public.player_cards.copies+1;
 return jsonb_build_object('ok',true,'card_code',r.result_card_code,'card_name',result_name);
end $$;

create or replace function public.arcanum_special_summon(p_recipe_id text)
returns jsonb language plpgsql security definer set search_path=public,auth
as $$
declare r public.arcanum_summon_recipes%rowtype; ing jsonb; code text; qty integer; owned integer; ready timestamptz;
begin
 if auth.uid() is null then raise exception 'Faça login para invocar.'; end if;
 select * into r from public.arcanum_summon_recipes where id=p_recipe_id and enabled for update;
 if not found then raise exception 'Invocação indisponível.'; end if;
 select ready_at into ready from public.arcanum_summon_cooldowns where player_id=auth.uid() and recipe_id=p_recipe_id for update;
 if ready>now() then raise exception 'Invocação em recarga até %.',ready; end if;
 for ing in select value from jsonb_array_elements(r.ingredients) loop
  code:=ing->>'card_code'; qty:=greatest(1,coalesce((ing->>'copies')::integer,1));
  select copies into owned from public.player_cards where player_id=auth.uid() and card_code=code for update;
  if coalesce(owned,0)<qty then raise exception 'Você não possui os ingredientes: %.',code; end if;
 end loop;
 for ing in select value from jsonb_array_elements(r.ingredients) loop
  code:=ing->>'card_code'; qty:=greatest(1,coalesce((ing->>'copies')::integer,1));
  select copies into owned from public.player_cards where player_id=auth.uid() and card_code=code for update;
  if owned=qty then delete from public.player_cards where player_id=auth.uid() and card_code=code;
  else update public.player_cards set copies=copies-qty where player_id=auth.uid() and card_code=code; end if;
 end loop;
 insert into public.player_cards(player_id,card_code,deck_type,level,xp,copies)
 select auth.uid(),c.card_code,c.deck_type,1,0,1 from public.arcanum_card_catalog c where c.card_code=r.result_card_code
 on conflict(player_id,card_code) do update set copies=public.player_cards.copies+1;
 insert into public.arcanum_summon_cooldowns(player_id,recipe_id,ready_at)
 values(auth.uid(),p_recipe_id,now()+make_interval(hours=>r.cooldown_hours))
 on conflict(player_id,recipe_id) do update set ready_at=excluded.ready_at;
 return jsonb_build_object('ok',true,'card_code',r.result_card_code,'ready_at',now()+make_interval(hours=>r.cooldown_hours));
end $$;

create or replace function public.arcanum_claim_campaign_mission(p_mission_id text)
returns jsonb language plpgsql security definer set search_path=public,auth
as $$
declare m public.arcanum_campaign_missions%rowtype; p public.arcanum_player_missions%rowtype;
begin
 if auth.uid() is null then raise exception 'Faça login para receber recompensas.'; end if;
 select * into m from public.arcanum_campaign_missions where id=p_mission_id and enabled;
 if not found then raise exception 'Missão indisponível.'; end if;
 select * into p from public.arcanum_player_missions where player_id=auth.uid() and mission_id=p_mission_id for update;
 if not found or p.progress<m.goal then raise exception 'Missão ainda não concluída.'; end if;
 if p.claimed_at is not null then raise exception 'Esta recompensa já foi recebida.'; end if;
 update public.arcanum_player_missions set claimed_at=now(),updated_at=now() where player_id=auth.uid() and mission_id=p_mission_id;
 insert into public.arcanum_wallets(player_id,coins) values(auth.uid(),m.reward_coins)
 on conflict(player_id) do update set coins=public.arcanum_wallets.coins+excluded.coins,updated_at=now();
 if m.reward_card_code is not null then
  insert into public.player_cards(player_id,card_code,deck_type,level,xp,copies)
  select auth.uid(),c.card_code,c.deck_type,1,0,1 from public.arcanum_card_catalog c where c.card_code=m.reward_card_code
  on conflict(player_id,card_code) do update set copies=public.player_cards.copies+1;
 end if;
 return jsonb_build_object('ok',true,'coins',m.reward_coins,'card_code',m.reward_card_code);
end $$;

-- Progresso de missão e XP são escritos apenas por backend confiável após validar eventos.
create or replace function public.arcanum_record_progress(p_player_id uuid,p_mission_id text,p_amount integer,p_card_code text default null,p_xp integer default 0)
returns boolean language plpgsql security definer set search_path=public,auth
as $$
begin
 if p_amount<0 or p_xp<0 then raise exception 'Progresso inválido.'; end if;
 insert into public.arcanum_player_missions(player_id,mission_id,progress)
 values(p_player_id,p_mission_id,p_amount)
 on conflict(player_id,mission_id) do update set progress=public.arcanum_player_missions.progress+excluded.progress,updated_at=now();
 if p_card_code is not null and p_xp>0 then
  update public.player_cards set xp=xp+p_xp,level=least(100,1+floor((xp+p_xp)/100.0)::integer)
  where player_id=p_player_id and card_code=p_card_code;
 end if;
 return true;
end $$;

-- Liquidação competitiva exclusiva do backend (Edge Function com service_role).
-- Não concedemos EXECUTE a authenticated: o navegador nunca decide quem venceu.
create or replace function public.arcanum_finalize_ranked_match(p_room_id uuid,p_winner_team text,p_result jsonb default '{}'::jsonb)
returns uuid language plpgsql security definer set search_path=public,auth
as $$
declare v_match uuid; p record; delta integer;
begin
 if p_winner_team not in ('A','B') then raise exception 'Equipe vencedora inválida.'; end if;
 if not exists(select 1 from public.arcanum_rooms where id=p_room_id and status='playing') then raise exception 'Sala não está em partida.'; end if;
 if (select count(*) from public.arcanum_room_players where room_id=p_room_id)<>4 then raise exception 'Partida não tem quatro participantes.'; end if;
 insert into public.arcanum_ranked_matches(room_id,winner_team,result) values(p_room_id,p_winner_team,coalesce(p_result,'{}'::jsonb)) returning id into v_match;
 for p in select user_id,team from public.arcanum_room_players where room_id=p_room_id loop
  delta:=case when p.team=p_winner_team then 25 else -15 end;
  insert into public.arcanum_ranked_match_players(match_id,player_id,team,points_delta) values(v_match,p.user_id,p.team,delta);
  update public.profiles set rank_points=greatest(0,rank_points+delta),
    wins=wins+case when delta>0 then 1 else 0 end,
    losses=losses+case when delta<0 then 1 else 0 end,
    tier=case when greatest(0,rank_points+delta)>=5000 then 'DIAMANTE'
              when greatest(0,rank_points+delta)>=2500 then 'CRISTAL'
              when greatest(0,rank_points+delta)>=1000 then 'OURO'
              when greatest(0,rank_points+delta)>=400 then 'PRATA' else 'BRONZE' end
  where id=p.user_id;
 end loop;
 update public.arcanum_rooms set status='finished',updated_at=now() where id=p_room_id;
 return v_match;
end $$;

revoke all on function public.arcanum_fuse_cards(text) from public,anon;
revoke all on function public.arcanum_special_summon(text) from public,anon;
revoke all on function public.arcanum_claim_campaign_mission(text) from public,anon;
revoke all on function public.arcanum_record_progress(uuid,text,integer,text,integer) from public,anon,authenticated;
revoke all on function public.arcanum_finalize_ranked_match(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.arcanum_fuse_cards(text) to authenticated;
grant execute on function public.arcanum_special_summon(text) to authenticated;
grant execute on function public.arcanum_claim_campaign_mission(text) to authenticated;
grant execute on function public.arcanum_record_progress(uuid,text,integer,text,integer) to service_role;
grant execute on function public.arcanum_finalize_ranked_match(uuid,text,jsonb) to service_role;

-- Missões iniciais de campanha; progresso só aumenta após validação server-side.
insert into public.arcanum_campaign_missions(id,title,description,goal,reward_coins,reward_card_code)
values
 ('first_victory','Primeira vitória','Vença seu primeiro duelo de campanha.',1,250,'o_louco'),
 ('arena_veteran','Veterano da arena','Conclua dez duelos de campanha.',10,1000,'lilith'),
 ('entity_master','Mestre das entidades','Evolua uma entidade até o nível 10.',1,750,'iemanja')
on conflict(id) do update set title=excluded.title,description=excluded.description,goal=excluded.goal,reward_coins=excluded.reward_coins,reward_card_code=excluded.reward_card_code;
