(()=>{'use strict';
const css=`
#arcHolo{margin:18px 0;padding:16px;border:1px solid #9deaff;border-radius:18px;background:radial-gradient(ellipse at 50% 35%,#15334a,#080d1a 72%);box-shadow:0 0 28px #42c8ff33,inset 0 0 30px #42c8ff12;color:#e8faff;position:relative;overflow:hidden}
#arcHolo:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#7ee8ff08 0 1px,transparent 1px 5px);animation:holoScan 7s linear infinite}
#arcHolo h2{font:24px Georgia;color:#b9f4ff;margin:0 0 5px;text-shadow:0 0 12px #5adfff}
#arcHolo .hsub{font-size:12px;color:#a6cbdc}
#arcHolo .hstatus{margin:12px 0;padding:10px;border:1px solid #3c8eaa;border-radius:10px;background:#071522;color:#c8f5ff;text-align:center}
#arcHolo .hturn{font:18px Georgia;color:#c8f5ff;text-align:center;margin:10px 0}
#arcHolo .hteams{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#arcHolo .hteam{border:1px solid #326a85;border-radius:13px;padding:10px;background:#0b1b2b}
#arcHolo .hteam h3{margin:0 0 8px;font:15px Georgia;color:#9deaff}
#arcHolo .hunits{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#arcHolo .hunit{min-width:0;min-height:145px;border:1px solid #347e9a;border-radius:12px;padding:9px 6px;text-align:center;background:radial-gradient(ellipse at 50% 25%,#225a76,#0b1728 72%);position:relative;overflow:hidden;box-shadow:inset 0 0 18px #65dfff18}
#arcHolo .hunit:before{content:"";position:absolute;width:82px;height:82px;left:50%;top:12px;transform:translateX(-50%);border:1px solid #8cecff88;border-radius:50%;box-shadow:0 0 18px #57dfff77,inset 0 0 18px #57dfff33;animation:holoPulse 2.8s ease-in-out infinite}
#arcHolo .hsigil{position:relative;font-size:30px;color:#c8f8ff;text-shadow:0 0 15px #70e8ff;margin:5px 0}
#arcHolo .hunit b{display:block;position:relative;color:#e5fbff;font:15px Georgia;overflow-wrap:anywhere}
#arcHolo .hunit small{display:block;position:relative;color:#a9d8e8;font-size:10px;margin-top:4px;overflow-wrap:anywhere}
#arcHolo .hhp{height:7px;background:#263b50;border-radius:9px;overflow:hidden;margin:9px 2px 3px}
#arcHolo .hhp i{display:block;height:100%;background:linear-gradient(90deg,#2cbbbd,#c2fbff);box-shadow:0 0 10px #74edff;transition:width .4s}
#arcHolo .hcontrols{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0;align-items:center}
#arcHolo button,#arcHolo select{border:1px solid #4d9db7;border-radius:9px;padding:9px 11px;background:#10283b;color:#e8fbff;font:inherit}
#arcHolo button.primary{background:linear-gradient(120deg,#17617a,#123349);border-color:#9deaff}
#arcHolo button:disabled{opacity:.35}
#arcHolo .hlog{max-height:150px;overflow:auto;background:#071522;border:1px solid #28546b;border-radius:10px;padding:9px;font-size:12px;color:#b8dce9}
#arcHolo .hlog p{margin:4px 0}
#arcHolo .hyou{outline:2px solid #c5f7ff;box-shadow:0 0 18px #62dfff66}
#arcHolo .battle-stage{position:relative;min-height:230px;margin:14px 0;padding:20px 12px;display:grid;grid-template-columns:1fr 70px 1fr;align-items:center;gap:8px;overflow:hidden;border:1px solid #347e9a;border-radius:16px;background:radial-gradient(ellipse at 50% 50%,#163b50 0,#091626 58%,#050b14 100%);box-shadow:inset 0 0 45px #42c8ff22}
#arcHolo .battle-stage:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 49.6%,#72eaff33 50%,transparent 50.4%),repeating-linear-gradient(0deg,transparent 0 28px,#73eaff0b 29px 30px);pointer-events:none}
#arcHolo .fighters{position:relative;z-index:1;display:flex;justify-content:space-around;gap:6px}
#arcHolo .fighter{width:48%;min-width:0;text-align:center;transition:filter .2s}
#arcHolo .fighter .avatar{height:92px;display:grid;place-items:center;font-size:52px;filter:drop-shadow(0 0 12px #61dfff);animation:floatEntity 2.8s ease-in-out infinite}
#arcHolo .fighter b{display:block;font:12px Georgia;color:#e8fbff;overflow-wrap:anywhere}
#arcHolo .fighter small{display:block;color:#a6d9e8;font-size:10px}
#arcHolo .fighter.down{opacity:.25;filter:grayscale(1)}
#arcHolo .fighter.mine .avatar{filter:drop-shadow(0 0 15px #e6c46c)}
#arcHolo .clash{position:relative;z-index:2;text-align:center;font-size:32px;color:#c9f8ff;text-shadow:0 0 18px #68eaff;animation:clashPulse 1.8s infinite}
#arcHolo .battle-stage.fx-attack .clash{animation:impact .48s ease-out 2}
#arcHolo .battle-stage.fx-skill .clash{color:#ffd98b;text-shadow:0 0 12px #fff,0 0 35px #ff8b38;animation:spellBurst .8s ease-out 2}
#arcHolo .battle-stage.fx-summon .fighter .avatar{animation:summonIn .8s ease-out}
#arcHolo .battle-stage.fx-attack .fighters:first-child .fighter:first-child{animation:lungeRight .45s ease-in-out}
#arcHolo .battle-stage.fx-attack .fighters:last-child .fighter:first-child{animation:lungeLeft .45s ease-in-out}
#arcHolo .battle-stage.fx-guard .fighter .avatar{filter:drop-shadow(0 0 18px #77bfff)}
#arcHolo .battle-stage .spell{position:absolute;z-index:3;inset:0;pointer-events:none;opacity:0}
#arcHolo .battle-stage.fx-attack .spell{opacity:1;background:radial-gradient(circle at 50% 50%,#fff 0 2%,#75eaffaa 3% 6%,transparent 24%);animation:flashHit .55s}
#arcHolo .battle-stage.fx-skill .spell{opacity:1;background:radial-gradient(circle at 50% 50%,#fff8c9 0 2%,#ffb347bb 4% 12%,#9d54ff66 24%,transparent 48%);animation:spellBurst .8s}
@keyframes floatEntity{50%{transform:translateY(-8px)}}
@keyframes clashPulse{50%{transform:scale(1.2);opacity:.65}}
@keyframes impact{50%{transform:scale(1.9) rotate(25deg)}}
@keyframes spellBurst{0%{transform:scale(.3);opacity:.2}55%{transform:scale(1.4);opacity:1}100%{transform:scale(1.9);opacity:0}}
@keyframes flashHit{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
@keyframes summonIn{0%{transform:scale(.1);opacity:0}70%{transform:scale(1.25)}100%{transform:scale(1);opacity:1}}
@keyframes lungeRight{50%{transform:translateX(24px) scale(1.15)}}
@keyframes lungeLeft{50%{transform:translateX(-24px) scale(1.15)}}
@media(max-width:600px){#arcHolo .battle-stage{grid-template-columns:1fr 38px 1fr;min-height:190px;padding:12px 4px}#arcHolo .fighter .avatar{height:76px;font-size:40px}#arcHolo .clash{font-size:23px}}
#arcOnlineBattle{display:none!important}
@keyframes holoPulse{50%{transform:translateX(-50%) scale(1.09);opacity:.55}}
@keyframes holoScan{to{background-position:0 80px}}
@media(max-width:600px){#arcHolo{padding:11px}#arcHolo .hteams{grid-template-columns:1fr}#arcHolo .hunit{min-height:130px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const root=document.createElement('section');root.id='arcHolo';root.innerHTML=`
<h2>✦ PROJEÇÃO HOLOGRÁFICA · ARCANUM</h2><div class="hsub">Arena online 2×2 · quatro duelistas · duas alianças</div>
<div class="hstatus" id="hStatus">Entre em uma sala para materializar os combatentes.</div><div class="hturn" id="hTurn">Aguardando a abertura do portal</div>
<div class="battle-stage" id="hStage"><div class="spell"></div><div class="fighters" id="hVisualA"></div><div class="clash">⚡</div><div class="fighters" id="hVisualB"></div></div>
<div class="hteams"><div class="hteam"><h3>✦ DUPLA A</h3><div class="hunits" id="hTeamA"></div></div><div class="hteam"><h3>✧ DUPLA B</h3><div class="hunits" id="hTeamB"></div></div></div>
<div class="hcontrols"><select id="hCard"><option value="0">Entidade 1</option><option value="1">Entidade 2</option><option value="2">Entidade 3</option></select><button class="primary" id="hSummon">✧ Invocar</button><select id="hTarget"></select><button id="hAttack">⚔ Atacar</button><button id="hPower">✦ Poder especial</button><button id="hGuard">🛡 Proteger dupla</button><button id="hEnd">Encerrar turno</button></div>
<div class="hlog" id="hLog">✦ O registro da batalha aparecerá aqui.</div>`;
const lobby=document.getElementById('arcOnlineLobby');if(lobby)lobby.insertAdjacentElement('afterend',root);else document.body.appendChild(root);
const $=id=>document.getElementById(id),api=()=>window.ArcanumOnline;let state=null,lastRoomId=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function unit(p,i,hp,me){const life=Math.max(0,Number(hp[i])||3000),active=p?.active,picks=(p?.deck||[]).map(c=>c.name).join(' · '),name=active?.name||(p?.name||p?.display_name||'Aguardando duelista'),detail=active?'ENTIDADE MANIFESTADA · ATQ '+active.atk+' / DEF '+active.def:(p?picks||'Escalação pendente':'Lugar livre');return '<div class="hunit '+(me?'hyou':'')+'"><div class="hsigil">'+(active?'✧':'◇')+'</div><b>'+esc(name)+'</b><small>'+esc(detail)+'</small><div class="hhp"><i style="width:'+Math.min(100,life/30)+'%"></i></div><small>♥ '+life+' PV '+(p?.guard?' · ESCUDO ATIVO':'')+'</small></div>';}
function renderStage(gs,ps,hp,seat){
 const stage=$('hStage'),icon=p=>{const d=p?.active?.deck||p?.deck?.[0]?.deck||'';return /dem[oô]nio/i.test(d)?'👹':/deus/i.test(d)?'👑':p?.active?'🜂':'◇';};
 const fighter=(p,i)=>'<div class="fighter '+(i===seat?'mine ':'')+((hp[i]||0)<=0?'down':'')+'"><div class="avatar">'+icon(p)+'</div><b>'+esc(p?.active?.name||p?.name||p?.display_name||'Aguardando')+'</b><small>'+((hp[i]||0)>0?(p?.active?'⚔ '+(p.active.atk||0)+' ATQ':'Aguardando invocação'):'DERROTADO')+'</small></div>';
 $('hVisualA').innerHTML=[0,1].map(i=>fighter(ps[i],i)).join('');
 $('hVisualB').innerHTML=[2,3].map(i=>fighter(ps[i],i)).join('');
 const last=(gs.log||[]).slice(-1)[0]||'',fx=/poder especial|despertou/i.test(last)?'skill':/atacou|causou .* dano/i.test(last)?'attack':/invocou/i.test(last)?'summon':/prote[cç][aã]o/i.test(last)?'guard':'';
 if(last&&last!==stage.dataset.last){stage.dataset.last=last;stage.className='battle-stage'+(fx?' fx-'+fx:'');if(fx){void stage.offsetWidth;setTimeout(()=>{if(stage)stage.className='battle-stage';},1150);}}
}
function render(){const a=api();if(!a)return;const room=a.room,players=a.players||[],seat=a.seat;root.style.display=room?'block':'none';if(!room)return;const gs=state||room.game_state||{},ps=gs.players||[],waiting=room.status!=='playing'||!ps.length,slots=waiting?players.map(p=>({display_name:p.display_name,deck:[]})):ps,hp=gs.hp||[3000,3000,3000,3000];$('hTeamA').innerHTML=[0,1].map(i=>unit(slots[i],i,hp,seat===i)).join('');$('hTeamB').innerHTML=[2,3].map(i=>unit(slots[i],i,hp,seat===i)).join('');renderStage(gs,ps,hp,seat);const myTurn=!waiting&&seat!==null&&gs.turnSeat===seat+1&&gs.winner===null;$('hTurn').textContent=waiting?'Aguardando as quatro escalações e o início do duelo':gs.winner!==null?'🏆 Vitória da Dupla '+(gs.winner===0?'A':'B'):'RODADA '+(gs.round||1)+' · VEZ DA POSIÇÃO '+gs.turnSeat+(myTurn?' · SUA VEZ':'');$('hStatus').textContent=waiting?'Sala '+room.code+' · '+players.length+'/4 duelistas conectados. A projeção materializa quando a partida começar.':(myTurn?'Sua vez! Escolha uma ação holográfica.':'Combate em andamento · Sala '+room.code);const me=ps[seat]||null,deck=me?.deck||[];$('hCard').innerHTML=deck.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+' · '+esc(c.deck)+'</option>').join('')||'<option value="0">Selecione suas cartas</option>';const foes=seat!==null&&seat<2?[3,4]:[1,2];$('hTarget').innerHTML=foes.filter(n=>(hp[n-1]||0)>0).map(n=>'<option value="'+n+'">Posição '+n+' · '+esc(ps[n-1]?.name||players[n-1]?.display_name||'Adversário')+'</option>').join('')||'<option value="0">Sem alvo disponível</option>';$('hSummon').disabled=!myTurn||!!me?.active||!deck.length;$('hAttack').disabled=!myTurn||!me?.active||!foes.some(n=>hp[n-1]>0);$('hPower').disabled=!myTurn||!me?.active||!!me?.skillUsed||!foes.some(n=>hp[n-1]>0);$('hGuard').disabled=!myTurn;$('hEnd').disabled=!myTurn;$('hCard').disabled=!myTurn||!!me?.active||!deck.length;$('hTarget').disabled=!myTurn||!foes.some(n=>hp[n-1]>0);$('hLog').innerHTML=(gs.log||[]).slice(-12).map(x=>'<p>✦ '+esc(x)+'</p>').join('')||'✦ A batalha ainda não começou.';}
async function send(payload){const a=api();if(!a?.room)throw Error('Entre em uma sala primeiro.');await a.sendAction(payload);}
$('hSummon').onclick=()=>send({type:'summon',cardIndex:Number($('hCard').value)}).catch(e=>$('hStatus').textContent=e.message);$('hAttack').onclick=()=>send({type:'attack',targetSeat:Number($('hTarget').value)}).catch(e=>$('hStatus').textContent=e.message);$('hPower').onclick=()=>send({type:'skill',targetSeat:Number($('hTarget').value)}).catch(e=>$('hStatus').textContent=e.message);$('hGuard').onclick=()=>send({type:'guard'}).catch(e=>$('hStatus').textContent=e.message);$('hEnd').onclick=()=>send({type:'end'}).catch(e=>$('hStatus').textContent=e.message);
function bind(){const a=api();if(!a)return false;a.onGameState(gs=>{if(gs){state=gs;render();}});if(a.room){if(a.room.id!==lastRoomId){lastRoomId=a.room.id;state=a.room.game_state||null;}render();}return true;}
const poll=setInterval(bind,700);window.addEventListener('beforeunload',()=>clearInterval(poll));
})();