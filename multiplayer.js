/* ARCANUM — sala multiplayer 2v2 via Supabase; campos alinhados a multiplayer-schema.sql */
(()=> {
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 #arcOnlineLobby{position:fixed;z-index:9998;left:12px;top:12px;width:min(360px,calc(100vw - 24px));max-height:62vh;overflow:auto;background:#171120;border:1px solid #d8b46b;border-radius:16px;padding:13px;color:#f5edf8;box-shadow:0 12px 40px #000b;font:13px system-ui}
 #arcOnlineLobby h3{margin:0 0 8px;color:#f4d99f;font:19px Georgia}
 #arcOnlineLobby input{width:100%;min-width:0;background:#100c17;color:white;border:1px solid #665274;border-radius:8px;padding:10px;margin:4px 0}
 #arcOnlineLobby button{padding:8px 10px;margin:3px 2px;font-size:12px}
 #arcOnlineLobby .arc-row{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
 #arcOnlineLobby .arc-seat{padding:8px;border:1px solid #554260;border-radius:8px;background:#100c17;min-width:0}
 #arcOnlineLobby .arc-seats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
 #arcOnlineLobby .arc-muted{color:#b9aabd;font-size:11px}
 #arcOnlineLobby .arc-status{padding:7px;background:#100c17;border-radius:8px;margin:7px 0;color:#d8b46b;overflow-wrap:anywhere}
 #arcOnlineLobby .arc-chat{height:95px;overflow:auto;background:#0d0a12;border:1px solid #493852;border-radius:8px;padding:7px;margin:6px 0}
 #arcOnlineLobby .arc-chat p{margin:3px 0;overflow-wrap:anywhere}
 #arcOnlineLobby .arc-code{font:22px Georgia;color:#f4d99f;letter-spacing:.18em}
 #arcOnlineLobby.arc-collapsed{width:auto;max-height:none}
 #arcOnlineLobby.arc-collapsed #arcOnlineBody{display:none}
 `;
 document.head.appendChild(style);
 const box=document.createElement('section');box.id='arcOnlineLobby';box.className='arc-collapsed';
 box.innerHTML=`<header class="arc-row" style="justify-content:space-between"><h3>✦ ARENA ONLINE · 2×2</h3><button id="arcOnlineToggle">+</button></header>
 <div id="arcOnlineBody">
 <div class="arc-muted">Crie uma sala privada e convide três amigos. Lugares 1–2: Dupla A; lugares 3–4: Dupla B.</div>
 <div class="arc-row"><button id="arcCreateRoom" class="primary">＋ Criar sala</button><button id="arcCopyRoom">Copiar código</button></div>
 <div class="arc-row"><input id="arcRoomCode" maxlength="6" placeholder="Código de 6 letras/números"><button id="arcEnterRoom">Entrar</button></div>
 <div class="arc-status" id="arcRoomStatus">Aguardando conexão. Entre ou crie uma conta no painel de conta do jogo.</div>
 <div id="arcRoomDetails" hidden><div>Código: <strong class="arc-code" id="arcRoomCodeDisplay">------</strong></div><div class="arc-seats" id="arcRoomSeats"></div><div class="arc-row"><button id="arcStartMatch" class="primary">⚔ Iniciar partida (4/4)</button><button id="arcLeaveRoom">Sair da sala</button></div>
 <div class="arc-muted">O anfitrião inicia quando os quatro lugares estiverem ocupados.</div>
 <div class="arc-chat" id="arcRoomChat"></div><div class="arc-row"><input id="arcRoomChatInput" maxlength="300" placeholder="Mensagem para a sala"><button id="arcRoomChatSend">Enviar</button></div></div>
 </div>`;
 document.body.appendChild(box);
 const $=id=>document.getElementById(id);
 let sb=null,room=null,roomChannel=null,roomId=null,mySeat=null,players=[],lastEvent=0,onGameState=null,onAction=null,currentUserId=null;
 const say=m=>$('arcRoomStatus').textContent=m;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const username=()=>String(localStorage.getItem('arcanum_player_name')||'Duelista').trim().slice(0,24)||'Duelista';
 function refreshSeats(){
  $('arcRoomDetails').hidden=false;
  $('arcRoomCodeDisplay').textContent=room.code;
  $('arcRoomSeats').innerHTML=[1,2,3,4].map(n=>{const p=players.find(x=>Number(x.seat)===n);return '<div class="arc-seat"><b>Posição '+n+' · Dupla '+(n<=2?'A':'B')+'</b><br>'+(p?escape(p.display_name)+(p.player_id===currentUserId?' (você)':''):'<span class="arc-muted">Aguardando jogador…</span>')+'</div>';}).join('');
  $('arcStartMatch').disabled=players.length!==4||!room||room.host_id!==currentUserId||room.status!=='waiting';
  $('arcStartMatch').textContent=players.length===4?'⚔ Iniciar partida':'⚔ Aguardando '+(4-players.length)+' jogador(es)';
 }
 async function requireClient(){
  sb=window.arcanumSupabase;
  if(!sb){say('Conexão Supabase não carregou. Atualize o jogo e tente novamente.');return false;}
  const {data,error}=await sb.auth.getUser();
  if(error||!data?.user){say('Entre na sua conta ARCANUM antes de criar ou entrar numa sala.');return false;}
  currentUserId=data.user.id;return true;
 }
 async function loadRoom(){
  const [{data:r,error:re},{data:p,error:pe}]=await Promise.all([
   sb.from('arcanum_rooms').select('*').eq('id',roomId).single(),
   sb.from('arcanum_room_players').select('*').eq('room_id',roomId).order('seat')
  ]);
  if(re||pe){say((re||pe).message||'Falha ao carregar sala.');return;}
  room=r;players=p||[];refreshSeats();
  say(room.status==='playing'?'Partida iniciada! Escolham as entidades na arena.':'Sala aberta. Compartilhe o código com seus três amigos.');
  if(room.game_state&&Object.keys(room.game_state).length&&onGameState)onGameState(room.game_state,room.state_version);
 }
 function appendChat(n,t){const p=document.createElement('p');p.innerHTML='<b>'+escape(n)+':</b> '+escape(t);$('arcRoomChat').appendChild(p);$('arcRoomChat').scrollTop=$('arcRoomChat').scrollHeight;}
 async function loadChat(){
  const {data,error}=await sb.from('arcanum_room_events').select('id,player_id,payload,created_at').eq('room_id',roomId).eq('event_type','chat').order('id').limit(80);
  if(error)return;
  $('arcRoomChat').innerHTML='';
  (data||[]).forEach(e=>appendChat(e.payload?.username||'Duelista',e.payload?.text||''));
  if(data?.length)lastEvent=Math.max(lastEvent,...data.map(e=>Number(e.id)));
 }
 async function attachRoom(){
  if(roomChannel)await sb.removeChannel(roomChannel);
  roomChannel=sb.channel('arcanum-live-'+roomId);
  roomChannel.on('postgres_changes',{event:'*',schema:'public',table:'arcanum_room_players',filter:'room_id=eq.'+roomId},()=>loadRoom());
  roomChannel.on('postgres_changes',{event:'UPDATE',schema:'public',table:'arcanum_rooms',filter:'id=eq.'+roomId},payload=>{
   room=payload.new;if(room.game_state&&onGameState)onGameState(room.game_state,room.state_version);loadRoom();
  });
  roomChannel.on('postgres_changes',{event:'INSERT',schema:'public',table:'arcanum_room_events',filter:'room_id=eq.'+roomId},payload=>{
   const e=payload.new;if(Number(e.id)<=lastEvent)return;lastEvent=Number(e.id);
   if(e.event_type==='chat')appendChat(e.payload?.username||'Duelista',e.payload?.text||'');
   if(e.event_type==='game_action'&&e.payload?.type&&onAction)onAction(e.payload,e.player_id);
  });
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(new Error('Tempo esgotado ao conectar o Realtime.')),10000);
   roomChannel.subscribe(status=>{if(status==='SUBSCRIBED'){clearTimeout(timer);resolve();}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){clearTimeout(timer);reject(new Error('Realtime não habilitado para as tabelas da arena.'));}});
  });
  await loadRoom();await loadChat();
 }
 $('arcCreateRoom').onclick=async()=>{
  try{if(!await requireClient())return;say('Criando sala…');
   const {data,error}=await sb.rpc('arcanum_create_room',{p_display_name:username()});
   if(error)throw error;const row=Array.isArray(data)?data[0]:data;
   roomId=row.room_id;mySeat=Number(row.seat)-1;room={id:roomId,code:row.room_code,host_id:currentUserId,status:'waiting'};
   await attachRoom();say('Sala criada! Envie o código aos outros três jogadores.');
  }catch(e){say('Não foi possível criar a sala: '+e.message);}
 };
 $('arcEnterRoom').onclick=async()=>{
  try{if(!await requireClient())return;const code=$('arcRoomCode').value.trim().toUpperCase();
   if(!/^[A-Z0-9]{6}$/.test(code)){say('O código precisa ter 6 caracteres.');return;}
   say('Entrando na sala…');const {data,error}=await sb.rpc('arcanum_join_room',{p_code:code,p_display_name:username()});
   if(error)throw error;const row=Array.isArray(data)?data[0]:data;
   roomId=row.room_id;mySeat=Number(row.seat)-1;room={id:roomId,code:row.room_code,status:'waiting'};
   await attachRoom();say('Você entrou como jogador '+Number(row.seat)+'.');
  }catch(e){say('Não foi possível entrar: '+e.message);}
 };
 $('arcStartMatch').onclick=async()=>{
  try{if(!roomId)return;say('Iniciando partida…');const {error}=await sb.rpc('arcanum_start_match',{p_room_id:roomId});if(error)throw error;await loadRoom();say('Partida 2×2 iniciada. Escolham suas entidades!');}
  catch(e){say('Não foi possível iniciar: '+e.message);}
 };
 $('arcLeaveRoom').onclick=async()=>{
  try{if(!roomId||!sb)return;const {error}=await sb.rpc('arcanum_leave_room',{p_room_id:roomId});if(error)throw error;
   if(roomChannel)await sb.removeChannel(roomChannel);roomChannel=null;roomId=null;room=null;players=[];mySeat=null;$('arcRoomDetails').hidden=true;say('Você saiu da sala.');
  }catch(e){say('Falha ao sair: '+e.message);}
 };
 $('arcRoomChatSend').onclick=async()=>{
  const t=$('arcRoomChatInput').value.trim();if(!t||!roomId)return;
  const {error}=await sb.from('arcanum_room_events').insert({room_id:roomId,player_id:currentUserId,event_type:'chat',payload:{username:username(),text:t}});
  if(error)say('Falha ao enviar mensagem: '+error.message);else{$('arcRoomChatInput').value='';appendChat('Você',t);}
 };
 $('arcRoomChatInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('arcRoomChatSend').click();});
 $('arcCopyRoom').onclick=async()=>{if(!room?.code)return say('Crie ou entre numa sala primeiro.');try{await navigator.clipboard.writeText(room.code);say('Código copiado: '+room.code);}catch(e){say('Código da sala: '+room.code);}};
 $('arcOnlineToggle').onclick=()=>{box.classList.toggle('arc-collapsed');$('arcOnlineToggle').textContent=box.classList.contains('arc-collapsed')?'+':'−';};
 window.ArcanumOnline={
  get room(){return room;},get players(){return players;},get seat(){return mySeat;},
  onGameState(fn){onGameState=fn;if(room?.game_state&&Object.keys(room.game_state).length)fn(room.game_state,room.state_version);},
  onAction(fn){onAction=fn;},
  async publishState(state,action={}){if(!roomId||!sb)throw new Error('Entre numa sala primeiro.');const {data,error}=await sb.rpc('arcanum_update_game',{p_room_id:roomId,p_state:state,p_action:action});if(error)throw error;return data;},
  async sendAction(action){if(!roomId||!sb||mySeat===null)throw new Error('Entre numa sala primeiro.');const {error}=await sb.from('arcanum_room_events').insert({room_id:roomId,player_id:currentUserId,event_type:'game_action',payload:action});if(error)throw error;}
 };
 window.addEventListener('beforeunload',()=>{if(roomChannel&&sb)sb.removeChannel(roomChannel);});
})();