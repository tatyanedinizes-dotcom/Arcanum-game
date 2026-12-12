CREATE OR REPLACE FUNCTION public.arcanum_ai_take_turn(p_room_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_room public.arcanum_rooms%rowtype;
  v_human_seat integer;
  v_state jsonb;
  v_players jsonb;
  v_hp jsonb;
  v_human jsonb;
  v_bot jsonb;
  v_human_entities jsonb;
  v_bot_entities jsonb;
  v_card jsonb;
  v_entity jsonb;
  v_target_entity jsonb;
  v_card_index integer;
  v_i integer;
  v_target_idx integer;
  v_best_idx integer;
  v_best_power integer;
  v_power integer;
  v_target_power integer;
  v_defense integer;
  v_damage integer;
  v_removed boolean;
  v_msg text;
  v_event_id bigint;
  v_last_event bigint := 0;
  v_last_action jsonb := '{}'::jsonb;
  v_log jsonb;
  v_winner integer := null;
  v_round integer;
begin
  if v_uid is null then raise exception 'Faça login para continuar a batalha.'; end if;
  select * into v_room from public.arcanum_rooms where id=p_room_id for update;
  if not found or v_room.status<>'playing' then raise exception 'Partida não encontrada ou encerrada.'; end if;
  select seat into v_human_seat from public.arcanum_room_players
  where room_id=p_room_id and player_id=v_uid;
  if v_human_seat<>1 then raise exception 'Somente o duelista desta partida pode solicitar a jogada do Oráculo.'; end if;

  v_state:=v_room.game_state;
  if v_state->>'mode'<>'solo_ai' or coalesce((v_state->>'turnSeat')::integer,0)<>3
     or (v_state->'winner' is not null and v_state->'winner'<>'null'::jsonb) then
    raise exception 'O Oráculo não está autorizado a jogar neste momento.';
  end if;
  v_players:=v_state->'players';
  v_hp:=v_state->'hp';
  v_human:=v_players->0;
  v_bot:=v_players->2;
  v_human_entities:=coalesce(v_human->'entities','[]'::jsonb);
  v_bot_entities:=coalesce(v_bot->'entities','[]'::jsonb);
  v_log:=coalesce(v_state->'log','[]'::jsonb);

  -- The Oracle reveals one new card per round, preferring the card indexed by the round.
  v_card_index:=least(2,greatest(0,coalesce((v_state->>'round')::integer,1)-1));
  if exists(
    select 1 from jsonb_array_elements(v_bot_entities) e
    where (e->>'cardIndex')::integer=v_card_index
  ) then
    v_card_index:=null;
    for v_i in 0..2 loop
      if not exists(
        select 1 from jsonb_array_elements(v_bot_entities) e
        where (e->>'cardIndex')::integer=v_i
      ) then
        v_card_index:=v_i;
        exit;
      end if;
    end loop;
  end if;
  if v_card_index is not null then
    v_card:=v_bot->'deck'->v_card_index;
    v_entity:=jsonb_build_object('cardIndex',v_card_index,'card',v_card,'position','attack','skillUsed',false,'attacked',false);
    v_bot_entities:=v_bot_entities||jsonb_build_array(v_entity);
    v_msg:=coalesce(v_card->>'name','Entidade do Oráculo')||' foi invocada pelo Oráculo.';
    insert into public.arcanum_room_events(room_id,player_id,event_type,payload)
    values(p_room_id,v_uid,'game_action',jsonb_build_object('type','summon','actor','ai','seat',3,'cardIndex',v_card_index,'cardName',v_card->>'name'))
    returning id into v_event_id;
    v_last_event:=v_event_id;
    v_log:=v_log||jsonb_build_array(v_msg);
    v_last_action:=jsonb_build_object('type','summon','seat',3,'targetSeat',1,'entityIndex',jsonb_array_length(v_bot_entities)-1,'actorName','Oráculo do ARCANUM','entityName',v_card->>'name','damage',0,'at',(extract(epoch from clock_timestamp())*1000)::bigint,'eventId',v_event_id::text);
  end if;

  -- Resolve each Oracle entity once. Reverse iteration keeps indexes stable if a fighter is destroyed.
  if jsonb_array_length(v_bot_entities)>0 then
    for v_i in reverse jsonb_array_length(v_bot_entities)-1..0 loop
      if v_i>=jsonb_array_length(v_bot_entities) then continue; end if;
      v_entity:=v_bot_entities->v_i;
      if coalesce(v_entity->>'position','attack')<>'attack' or coalesce((v_entity->>'attacked')::boolean,false) then continue; end if;
      v_power:=greatest(100,round(coalesce((v_entity->'card'->>'atk')::numeric,1000)*case when coalesce((v_entity->>'skillUsed')::boolean,false) then 1 else 1.5 end)::integer);
      v_entity:=jsonb_set(v_entity,'{attacked}','true'::jsonb,true);
      if not coalesce((v_entity->>'skillUsed')::boolean,false) then
        v_entity:=jsonb_set(v_entity,'{skillUsed}','true'::jsonb,true);
      end if;
      v_bot_entities:=jsonb_set(v_bot_entities,array[v_i::text],v_entity,true);
      v_damage:=0;
      v_removed:=false;
      v_target_idx:=null;
      v_target_entity:=null;

      if jsonb_array_length(v_human_entities)>0 then
        select (x.ord-1)::integer,x.value
        into v_target_idx,v_target_entity
        from jsonb_array_elements(v_human_entities) with ordinality as x(value,ord)
        order by case when coalesce(x.value->>'position','attack')='defense'
          then coalesce((x.value->'card'->>'def')::integer,0)
          else coalesce((x.value->'card'->>'atk')::integer,0) end asc
        limit 1;

        if coalesce(v_target_entity->>'position','attack')='defense' then
          v_defense:=greatest(0,coalesce((v_target_entity->'card'->>'def')::integer,0));
          if v_power>v_defense then
            v_human_entities:=v_human_entities-v_target_idx;
            v_msg:=coalesce(v_entity->'card'->>'name','Entidade do Oráculo')||' destruiu a defesa de '||coalesce(v_target_entity->'card'->>'name','sua entidade')||'.';
          elsif v_power<v_defense then
            v_damage:=v_defense-v_power;
            v_hp:=jsonb_set(v_hp,'{2}',to_jsonb(greatest(0,(v_hp->>2)::integer-v_damage)),true);
            v_msg:=coalesce(v_target_entity->'card'->>'name','Sua defesa')||' resistiu e causou '||v_damage||' de dano ao Oráculo.';
          else
            v_msg:='Sua defesa resistiu ao ataque do Oráculo.';
          end if;
        else
          v_target_power:=greatest(0,coalesce((v_target_entity->'card'->>'atk')::integer,0));
          if v_power>v_target_power then
            v_damage:=v_power-v_target_power;
            v_human_entities:=v_human_entities-v_target_idx;
            v_hp:=jsonb_set(v_hp,'{0}',to_jsonb(greatest(0,(v_hp->>0)::integer-v_damage)),true);
            v_msg:=coalesce(v_entity->'card'->>'name','Entidade do Oráculo')||' destruiu '||coalesce(v_target_entity->'card'->>'name','sua entidade')||' e causou '||v_damage||' de dano.';
          elsif v_power<v_target_power then
            v_damage:=v_target_power-v_power;
            v_bot_entities:=v_bot_entities-v_i;
            v_removed:=true;
            v_hp:=jsonb_set(v_hp,'{2}',to_jsonb(greatest(0,(v_hp->>2)::integer-v_damage)),true);
            v_msg:=coalesce(v_entity->'card'->>'name','Entidade do Oráculo')||' foi destruída e o Oráculo recebeu '||v_damage||' de dano.';
          else
            v_bot_entities:=v_bot_entities-v_i;
            v_human_entities:=v_human_entities-v_target_idx;
            v_removed:=true;
            v_msg:='As duas entidades se destruíram mutuamente.';
          end if;
        end if;
      else
        v_damage:=v_power;
        v_hp:=jsonb_set(v_hp,'{0}',to_jsonb(greatest(0,(v_hp->>0)::integer-v_damage)),true);
        v_msg:=coalesce(v_entity->'card'->>'name','Entidade do Oráculo')||' causou '||v_damage||' de dano direto.';
      end if;

      insert into public.arcanum_room_events(room_id,player_id,event_type,payload)
      values(p_room_id,v_uid,'game_action',jsonb_build_object('type','skill','actor','ai','seat',3,'targetSeat',1,'entityIndex',v_i,'targetEntityIndex',coalesce(v_target_idx,0),'damage',v_damage,'message',v_msg))
      returning id into v_event_id;
      v_last_event:=v_event_id;
      v_log:=v_log||jsonb_build_array(v_msg);
      v_last_action:=jsonb_build_object('type','skill','seat',3,'targetSeat',1,'entityIndex',v_i,'targetEntityIndex',coalesce(v_target_idx,0),'actorName','Oráculo do ARCANUM','entityName',v_entity->'card'->>'name','damage',v_damage,'at',(extract(epoch from clock_timestamp())*1000)::bigint,'eventId',v_event_id::text);
      if not v_removed and v_i<jsonb_array_length(v_bot_entities) then
        v_bot_entities:=jsonb_set(v_bot_entities,array[v_i::text],v_entity,true);
      end if;
      exit; -- The Oracle makes one attack per turn; the player gets a response window.
    end loop;
  end if;

  -- Refresh the human side for its next turn.
  if jsonb_array_length(v_human_entities)>0 then
    for v_i in 0..jsonb_array_length(v_human_entities)-1 loop
      v_human_entities:=jsonb_set(v_human_entities,array[v_i::text,'attacked'],'false'::jsonb,true);
    end loop;
  end if;
  v_human:=jsonb_set(v_human,'{entities}',v_human_entities,true);
  v_human:=jsonb_set(v_human,'{active}',coalesce(v_human_entities->0->'card','null'::jsonb),true);
  v_human:=jsonb_set(v_human,'{position}',to_jsonb(coalesce(v_human_entities->0->>'position','attack')),true);
  v_bot:=jsonb_set(v_bot,'{entities}',v_bot_entities,true);
  v_bot:=jsonb_set(v_bot,'{active}',coalesce(v_bot_entities->0->'card','null'::jsonb),true);
  v_bot:=jsonb_set(v_bot,'{position}',to_jsonb(coalesce(v_bot_entities->0->>'position','attack')),true);
  v_players:=jsonb_set(v_players,'{0}',v_human,true);
  v_players:=jsonb_set(v_players,'{2}',v_bot,true);

  if jsonb_array_length(v_log)>18 then
    select jsonb_agg(x.value order by x.ord) into v_log
    from jsonb_array_elements(v_log) with ordinality as x(value,ord)
    where x.ord>jsonb_array_length(v_log)-18;
  end if;

  v_state:=jsonb_set(v_state,'{players}',v_players,true);
  v_state:=jsonb_set(v_state,'{hp}',v_hp,true);
  v_state:=jsonb_set(v_state,'{log}',v_log,true);
  v_state:=jsonb_set(v_state,'{lastProcessedEventId}',to_jsonb(v_last_event::text),true);
  v_state:=jsonb_set(v_state,'{lastAction}',v_last_action,true);

  if (v_hp->>0)::integer+(v_hp->>1)::integer<=0 then
    v_winner:=1;
    v_state:=jsonb_set(v_state,'{winner}',to_jsonb(v_winner),true);
    v_state:=jsonb_set(v_state,'{phase}','"finished"'::jsonb,true);
  elsif (v_hp->>2)::integer+(v_hp->>3)::integer<=0 then
    v_winner:=0;
    v_state:=jsonb_set(v_state,'{winner}',to_jsonb(v_winner),true);
    v_state:=jsonb_set(v_state,'{phase}','"finished"'::jsonb,true);
  else
    v_round:=coalesce((v_state->>'round')::integer,1)+1;
    v_state:=jsonb_set(v_state,'{round}',to_jsonb(v_round),true);
    v_state:=jsonb_set(v_state,'{turnSeat}','1'::jsonb,true);
  end if;

  update public.arcanum_rooms
  set game_state=v_state,state_version=state_version+1,updated_at=now()
  where id=p_room_id;
  return jsonb_build_object('ok',true,'state',v_state);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.arcanum_create_ai_match(p_display_name text DEFAULT 'Duelista'::text, p_cards jsonb DEFAULT '[]'::jsonb)
 RETURNS TABLE(room_id uuid, room_code text, seat smallint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_room public.arcanum_rooms%rowtype;
  v_code text;
  v_name text := left(coalesce(nullif(trim(p_display_name),''),'Duelista'),24);
  v_card jsonb;
  v_bot_deck jsonb := jsonb_build_array(
    jsonb_build_object('name','Guardião do Vazio','deck','Oráculo','type','Guardião','description','Uma sentinela que protege os portais esquecidos.','atk',1100,'def',1500),
    jsonb_build_object('name','Serpente do Eclipse','deck','Oráculo','type','Sombra','description','Ataca quando a luz abandona o campo.','atk',1500,'def',1000),
    jsonb_build_object('name','Oráculo Carmesim','deck','Oráculo','type','Arcano','description','A entidade suprema do grimório do Oráculo.','atk',1900,'def',1400)
  );
  v_players jsonb;
  v_state jsonb;
begin
  if v_uid is null then raise exception 'Faça login para enfrentar o Oráculo.'; end if;
  if jsonb_typeof(p_cards) <> 'array' or jsonb_array_length(p_cards) <> 3 then
    raise exception 'Escolha exatamente três entidades antes de desafiar o Oráculo.';
  end if;
  for v_card in select value from jsonb_array_elements(p_cards) loop
    if coalesce(v_card->>'name','') = ''
       or coalesce(v_card->>'atk','') !~ '^[0-9]+$'
       or coalesce(v_card->>'def','') !~ '^[0-9]+$'
       or (v_card->>'atk')::integer not between 0 and 9999
       or (v_card->>'def')::integer not between 0 and 9999 then
      raise exception 'Uma das entidades escolhidas tem atributos inválidos.';
    end if;
  end loop;

  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text || pg_backend_pid()::text),1,6));
    exit when not exists(select 1 from public.arcanum_rooms r where r.code=v_code and r.status<>'finished');
  end loop;

  insert into public.arcanum_rooms(code,host_id) values(v_code,v_uid) returning * into v_room;
  insert into public.arcanum_room_players(room_id,player_id,seat,display_name)
  values(v_room.id,v_uid,1,v_name);

  insert into public.arcanum_room_events(room_id,player_id,event_type,payload)
  values(v_room.id,v_uid,'presence',jsonb_build_object('kind','loadout','username',v_name,'cards',p_cards));

  v_players := jsonb_build_array(
    jsonb_build_object('id',v_uid::text,'name',v_name,'deck',p_cards,'entities','[]'::jsonb,'active',null,'position','attack','guard',false,'skillUsed',false),
    'null'::jsonb,
    jsonb_build_object('id','ARCANUM_ORACLE','name','Oráculo do ARCANUM','isAI',true,'deck',v_bot_deck,'entities','[]'::jsonb,'active',null,'position','attack','guard',false,'skillUsed',false),
    'null'::jsonb
  );
  v_state := jsonb_build_object(
    'phase','active','mode','solo_ai','round',1,'turnSeat',1,
    'hp',jsonb_build_array(3000,0,3000,0),'players',v_players,
    'winner',null,'lastProcessedEventId','0',
    'log',jsonb_build_array('O portal se abriu. Você desafiará o Oráculo do ARCANUM em um duelo individual. Você começa.')
  );
  update public.arcanum_rooms
  set status='playing',game_state=v_state,state_version=state_version+1,updated_at=now()
  where id=v_room.id;

  return query select v_room.id,v_room.code,1::smallint;
end;
$function$
;

revoke all on function public.arcanum_create_ai_match(text,jsonb) from public, anon;
grant execute on function public.arcanum_create_ai_match(text,jsonb) to authenticated;
revoke all on function public.arcanum_ai_take_turn(uuid) from public, anon;
grant execute on function public.arcanum_ai_take_turn(uuid) to authenticated;
