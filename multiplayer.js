/* ARCANUM — sala multiplayer 2v2 via Supabase */
(()=> {
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 #arcOnlineLobby{position:fixed;z-index:9998;left:12px;top:12px;bottom:auto;width:min(360px,calc(100vw - 24px));max-height:62vh;overflow:auto;background:#171120;border:1px solid #d8b46b;border-radius:16px;padding:13px;color:#f5edf8;box-shadow:0 12px 40px #000b;font:13px system-ui}
 #arcOnlineLobby h3{margin:0 0 8px;color:#f4d99f;font:19px Georgia}
 #arcOnlineLobby input{width:100%;min-width:0;background:#100c17;color:white;border:1px solid #665274;border-radius:8px;padding:10px;margin:4px 0}
 #arcOnlineLobby button{padding:8px 10px;margin:3px 2px;font-size:12px}
 #arcOnlineLobby .arc-row{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
 #arcOnlineLobby .arc-seat{padding:8px;border:1px solid #554260;border-radius:8px;background:#100c17;min-width:0}
 #arcOnlineLobby .arc-seats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
 #arcOnlineLobby .arc-muted{color:#b9aabd;font-size:11px}
 #arcOnlineLobby .arc-status{padding:7px;background:#100c17;border-radius:8px;margin:7px 0;color:#d8b46b}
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
 <div class="arc-muted">Entre na sua conta para criar uma sala privada para quatro duelistas.</div>
 <div class="arc-row"><button id="arcCreateRoom" class="primary">＋ Criar sala</button><button id="arcCopyRoom">Copiar código</button></div>
 <div class="arc-row"><input id="arcRoomCode" maxlength="6" placeholder="Código da sala"><button id="arcEnterRoom">Entrar</button></div>
 <div class="arc-status" id="arcRoomStatus">Aguardando conexão.</div>
 <div id="arcRoomDetails" class="hidden"><div>Código: <strong class="arc-code" id="arcRoomCodeDisplay">------</strong></div><div class="arc-seats" id="arcRoomSeats"></div><div class="arc-row"><button id="arcStartMatch" class="primary">⚔ Iniciar partida (4/4)</button><button id="arcLeaveRoom">Sair da sala</button></div>
 <div class="arc-muted">Dupla A: lugares 1 e 2 · Dupla B: lugares 3 e 4.</div>
 <div class="arc-chat" id="arcRoomChat"></div><div class="arc-row"><input id="arcRoomChatInput" maxlength="300" placeholder="Mensagem para a sala"><button id="arcRoomChatSend">Enviar</button></div></div>
 </div>`;
 document.body.appendChild(box);
 const $=id=>document.getElementById(id);
 let sb=null,room=null,roomChannel=null,roomId=null,mySeat=null,players=[],lastEvent=0,onGameState=null,onAction=null;
 const say=(m)=>$('arcRoomStatus').textContent=m;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const username=()=>localStorage.getItem('arcanum_player_name')||'Duelista';
 function refreshSeats(){
  $('arcRoomDetails').classList.remove('hidden');
  $('arcRoomCodeDisplay').textContent=room.code;
  $('arcRoomSeats').innerHTML=[0,1,2,3].map(n=>{const p=players.find(x=>x.seat===n);return '<div class="arc-seat"><b>Posição '+(n+1)+' · Dupla '+(n<2?'A':'B')+'</b><br>'+(p?escape(p.username)+(p.user_id===sb.auth.getUser()?.data?.user?.id?' (você)':''):'<span class="arc-muted">Aguardando jogador…</span>')+'</div>';}).join('');
  $('arcStartMatch').disabled=players.length!==4||!players.some(p=>p.seat===0&&p.user_id===currentUserId);
  $('arcStartMatch').textContent=players.length===4?'⚔ Iniciar partida':'⚔ Aguardando '+(4-players.length)+' jogador(es)';
 }
 let currentUserId=null;
 async function loadRoom(){
  const [{data:r,error:re},{data:p,error:pe}]=await Promise.all([
   sb.from('arcanum_rooms').select('*').eq('id',roomId).single(),
   sb.from('arcanum_room_players').select('*').eq('room_id',roomId).order('seat')
  ]);
  if(re||pe){say((re||pe).message);return;}
  room=r;players=p;refreshSeats();
  if(room.status==='playing')say('Partida iniciada! A sala está em modo de batalha.');
  else say('Sala aberta. Compartilhe o código com seus três amigos.');
  if(room.game_state&&Object.keys(room.game_state).length&&onGameState)onGameState(room.game_state,room.state_version);
 }
 async function loadChat(){
  const {data,error}=await sb.from('arcanum_room_events').select('id,user_id,payload,created_at').eq('room_id',roomId).eq('event_type','chat').order('id').limit(80);
  if(error)return;
  $('arcRoomChat').innerHTML='';
  data.forEach(e=>appendChat(e.payload?.username||'Duelista',e.payload?.text||''));
  if(data.length)lastEvent=Math.max(lastEvent,...data.map(e=>e.id));
 }
 function appendChat(n,t){const p=document.createElement('p');p.innerHTML='<b>'+escape(n)+':</b> '+escape(t);$('arcRoomChat').appendChild(p);$('arcRoomChat').scrollTop=$('arcRoomChat').scrollHeight;}
 async function attachRoom(){
  if(roomChannel)await sb.removeChannel(roomChannel);
  roomChannel=sb.channel('arcanum-live-'+roomId);
  roomChannel.on('postgres_changes',{event:'*',schema:'public',table:'arcanum_room_players',filter:'room_id=eq.'+roomId},()=>loadRoom());
  roomChannel.on('postgres_changes',{event:'UPDATE',schema:'public',table:'arcanum_rooms',filter:'id=eq.'+roomId},payload=>{room=payload.new;loadRoom();});
  roomChannel.on('postgres_changes',{event:'INSERT',schema:'public',table:'arcanum_room_events',filter:'room_id=eq.'+roomId},payload=>{
   const e=payload.new;if(e.id<=lastEvent)return;lastEvent=e.id;
   if(e.event_type==='chat')appendChat(e.payload?.username||'Duelista',e.payload?.text||'');
   if(e.event_type==='game_action'){if(e.payload?.state&&onGameState)onGameState(e.payload.state,e.payload.version||0);else if(e.payload?.type&&onAction)onAction(e.payload,e.user_id);else if(e.payload?.action&&onAction)onAction(e.payload.action,e.user_id);}
  });
  const result=await roomChannel.subscribe();
  if(result!=='SUBSCRIBED')say('Sala criada, mas a atualização em tempo real não conectou. Confira a publicação Realtime.');
  await loadRoom();await loadChat();
 }
 async function requireClient(){
  sb=window.arcanumSupabase;
  if(!sb){say('Primeiro configure o projeto Supabase e entre na sua conta no jogo.');return false;}
  const {data,error}=await sb.auth.getUser();if(error||!data.user){say('Faça login na conta ARCANUM antes de criar ou entrar em uma sala.');return false;}
  currentUserId=data.user.id;return true;
 }
 $('arcCreateRoom').onclick=async()=>{
  if(!await requireClient())return;
  const {data,error}=await sb.rpc('arcanum_create_room',{p_username:username()});
  if(error){say('Não foi possível criar: '+error.message);return;}
  const row=Array.isArray(data)?data[0]:data;roomId=row.room_id;room={code:row.room_code};mySeat=row.seat;
  await attachRoom();say('Sala criada. Envie o código aos outros três jogadores.');
 };
 $('arcEnterRoom').onclick=async()=>{
  if(!await requireClient())return;
  const code=$('arcRoomCode').value.trim().toUpperCase();
  if(code.length!==6){say('O código precisa ter 6 caracteres.');return;}
  const {data,error}=await sb.rpc('arcanum_join_room',{p_code:code,p_username:username()});
  if(error){say('Não foi possível entrar: '+error.message);return;}
  const row=Array.isArray(data)?data[0]:data;roomId=row.room_id;mySeat=row.seat;room={code:row.room_code};
  await attachRoom();say('Você entrou na sala como jogador '+(mySeat+1)+'.');
 };
 $('arcStartMatch').onclick=async()=>{
  if(!roomId)return;const {error}=await sb.rpc('arcanum_start_match',{p_room_id:roomId});
  if(error)say(error.message);else say('Partida 2×2 iniciada. Preparando sincronização de jogo.');
 };
 $('arcLeaveRoom').onclick=async()=>{
  if(!roomId||!sb)return;const {error}=await sb.rpc('arcanum_leave_room',{p_room_id:roomId});
  if(error)say(error.message);if(roomChannel)await sb.removeChannel(roomChannel);
  roomChannel=null;roomId=null;room=null;players=[];$('arcRoomDetails').classList.add('hidden');say('Você saiu da sala.');
 };
 $('arcRoomChatSend').onclick=async()=>{
  const t=$('arcRoomChatInput').value.trim();if(!t||!roomId)return;
  const {error}=await sb.from('arcanum_room_events').insert({room_id:roomId,user_id:currentUserId,event_type:'chat',payload:{username:username(),text:t}});
  if(error)say('Falha ao enviar mensagem: '+error.message);else $('arcRoomChatInput').value='';
 };
 $('arcRoomChatInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('arcRoomChatSend').click();});
 $('arcCopyRoom').onclick=async()=>{if(!room?.code)return say('Crie ou entre em uma sala primeiro.');try{await navigator.clipboard.writeText(room.code);say('Código copiado: '+room.code);}catch(e){say('Código da sala: '+room.code);}};
 $('arcOnlineToggle').onclick=()=>{box.classList.toggle('arc-collapsed');$('arcOnlineToggle').textContent=box.classList.contains('arc-collapsed')?'+':'−';};
 window.ArcanumOnline={
  get room(){return room;},get players(){return players;},get seat(){return mySeat;},
  onGameState(fn){onGameState=fn;},
  onAction(fn){onAction=fn;},
  async publishState(state,action={}){if(!roomId||!sb)throw new Error('Entre em uma sala primeiro.');const {data,error}=await sb.rpc('arcanum_update_game',{p_room_id:roomId,p_state:state,p_action:action});if(error)throw error;return data;},
  async sendAction(action){if(!roomId||!sb)throw new Error('Entre em uma sala primeiro.');const {error}=await sb.from('arcanum_room_events').insert({room_id:roomId,user_id:currentUserId,event_type:'game_action',payload:action});if(error)throw error;},
 };
 window.addEventListener('beforeunload',()=>{if(roomChannel&&sb)sb.removeChannel(roomChannel);});
})();
