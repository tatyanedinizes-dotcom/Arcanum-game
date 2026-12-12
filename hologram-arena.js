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
#arcHolo .battle-stage{position:relative;min-height:300px;margin:14px 0;padding:24px 12px;display:grid;grid-template-columns:minmax(0,1fr) 54px minmax(0,1fr);align-items:center;gap:8px;overflow:hidden;border:1px solid #347e9a;border-radius:16px;background:radial-gradient(ellipse at 50% 50%,#163b50 0,#091626 58%,#050b14 100%);box-shadow:inset 0 0 45px #42c8ff22}
#arcHolo .battle-stage:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 49.6%,#72eaff33 50%,transparent 50.4%),repeating-linear-gradient(0deg,transparent 0 28px,#73eaff0b 29px 30px);pointer-events:none}
#arcHolo .fighters{position:relative;z-index:1;display:flex;justify-content:space-around;gap:6px}
#arcHolo .fighter{width:49%;min-width:0;text-align:center;transition:filter .2s}
#arcHolo .fighter.caster .avatar{animation:entityStrike .55s ease-out 2}
#arcHolo .fighter.target .avatar{animation:entityRecoil .55s ease-out 2}
#arcHolo .fighter.caster b{color:#ffe29a;text-shadow:0 0 12px #ffd36b}
#arcHolo .fighter.target b{color:#ffb1b8}
#arcHolo .action-banner{margin:8px 0 12px;padding:12px;border:1px solid #6ab9d4;border-radius:12px;background:linear-gradient(100deg,#102b40,#211b35);text-align:center;box-shadow:0 0 18px #42c8ff22}
#arcHolo .action-banner strong{display:block;color:#fff0bd;font:17px Georgia}
#arcHolo .action-banner small{display:block;color:#b9e8f5;margin-top:4px}
#arcHolo .fighter .avatar{height:190px}
#arcHolo .battle-stage.fx-attack .fighters:first-child .fighter:first-child .avatar,#arcHolo .battle-stage.fx-attack .fighters:last-child .fighter:first-child .avatar{animation:none}
#arcHolo .battle-stage.fx-skill .fighter .avatar{filter:none}
#arcHolo .battle-stage.fx-skill .fighter.caster .avatar{filter:drop-shadow(0 0 24px #ffc66d) brightness(1.2)}
#arcHolo .fighter .avatar{height:150px;display:grid;place-items:center;filter:drop-shadow(0 0 12px #61dfff);animation:floatEntity 2.8s ease-in-out infinite;transform-origin:50% 90%}
#arcHolo .fighter .avatar{position:relative;isolation:isolate}
#arcHolo .fighter .avatar:after{content:"";position:absolute;z-index:-1;left:8%;right:8%;top:12%;bottom:4%;border-radius:48%;opacity:0;pointer-events:none}
#arcHolo .fighter .avatar svg{height:100%;max-width:100%;overflow:visible}
#arcHolo .fighter.style-flame .avatar:after{background:radial-gradient(ellipse,#ffb33b88,#f0442580 35%,transparent 72%)}
#arcHolo .fighter.style-shadow .avatar:after{background:radial-gradient(ellipse,#a05cff99,#24113e88 45%,transparent 72%)}
#arcHolo .fighter.style-storm .avatar:after{background:repeating-conic-gradient(from 0deg,#b8faffaa 0 3deg,transparent 4deg 28deg)}
#arcHolo .fighter.style-nature .avatar:after{background:radial-gradient(ellipse,#8dff9c88,#176b4b77 42%,transparent 72%)}
#arcHolo .fighter.style-tide .avatar:after{background:radial-gradient(ellipse,#53d9ff99,#174d9b88 42%,transparent 72%)}
#arcHolo .fighter.style-cosmos .avatar:after{background:radial-gradient(ellipse,#fff1a888,#8a54ff88 35%,transparent 72%)}
#arcHolo .battle-stage.fx-skill .fighter.caster .avatar:after{opacity:1;animation:entityPower .85s ease-out 2}
#arcHolo .battle-stage.fx-attack .fighter.caster .avatar:after{opacity:.9;animation:entityStrike .55s ease-out}
#arcHolo .battle-stage.fx-attack .fighter.target .avatar{animation:entityRecoil .55s ease-out}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-flame .avatar{filter:drop-shadow(0 0 25px #ff692e)}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-shadow .avatar{filter:drop-shadow(0 0 25px #a05cff)}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-storm .avatar{filter:drop-shadow(0 0 25px #a8faff)}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-nature .avatar{filter:drop-shadow(0 0 25px #7bff9a)}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-tide .avatar{filter:drop-shadow(0 0 25px #42caff)}
#arcHolo .battle-stage.fx-skill .fighter.caster.style-cosmos .avatar{filter:drop-shadow(0 0 25px #ffe5a0)}
#arcHolo .fighter .avatar .cape{transform-origin:50% 15%;animation:capeSway 2.4s ease-in-out infinite}
#arcHolo .fighter .avatar .weapon{transform-origin:70% 70%;animation:weaponGlow 1.8s ease-in-out infinite}
#arcHolo .fighter .avatar .eyes{filter:drop-shadow(0 0 5px #fff)}
#arcHolo .fighter .avatar .wings{transform-origin:50% 55%;animation:wingBeat 2.2s ease-in-out infinite}
#arcHolo .fighter .avatar .aura{animation:auraPulse 2s ease-in-out infinite}
#arcHolo .fighter.down .avatar{filter:grayscale(1);opacity:.45}
#arcHolo .fighter .title{font-size:10px;color:#e8c77d;margin-top:-3px}
#arcHolo .fighter b{display:block;font:12px Georgia;color:#e8fbff;overflow-wrap:anywhere}
#arcHolo .fighter small{display:block;color:#a6d9e8;font-size:10px}
#arcHolo .fighter.down{opacity:.25;filter:grayscale(1)}
#arcHolo .fighter.mine .avatar{filter:drop-shadow(0 0 15px #e6c46c)}
#arcHolo .clash{position:relative;z-index:2;text-align:center;font-size:32px;color:#c9f8ff;text-shadow:0 0 18px #68eaff;animation:clashPulse 1.8s infinite}
#arcHolo .battle-stage.fx-attack .clash{animation:impact .48s ease-out 2}
#arcHolo .battle-stage.fx-skill .clash{color:#ffd98b;text-shadow:0 0 12px #fff,0 0 35px #ff8b38;animation:spellBurst .8s ease-out 2}
#arcHolo .battle-stage.fx-summon .fighter .avatar{animation:summonIn .8s ease-out}
#arcHolo .battle-stage.fx-attack .fighters:first-child .fighter:first-child .avatar{animation:fighterStrike .55s ease-in-out}
#arcHolo .battle-stage.fx-attack .fighters:last-child .fighter:first-child .avatar{animation:fighterRecoil .55s ease-in-out}
#arcHolo .battle-stage.fx-skill .fighter .avatar{filter:drop-shadow(0 0 22px #ffc66d) brightness(1.2)}
#arcHolo .battle-stage.fx-guard .fighter .avatar{filter:drop-shadow(0 0 18px #77bfff)}
#arcHolo .battle-stage .spell{position:absolute;z-index:3;inset:0;pointer-events:none;opacity:0}
#arcHolo .battle-stage.fx-attack .spell{opacity:1;background:radial-gradient(circle at 50% 50%,#fff 0 2%,#75eaffaa 3% 6%,transparent 24%);animation:flashHit .55s}
#arcHolo .battle-stage.fx-skill .spell{opacity:1;background:radial-gradient(circle at 50% 50%,#fff8c9 0 2%,#ffb347bb 4% 12%,#9d54ff66 24%,transparent 48%);animation:spellBurst .8s}
@keyframes floatEntity{50%{transform:translateY(-8px)}}
@keyframes capeSway{50%{transform:skewX(-5deg) scaleX(1.04)}}
@keyframes weaponGlow{50%{filter:drop-shadow(0 0 12px #fff) brightness(1.5)}}
@keyframes wingBeat{50%{transform:scaleX(1.12) rotate(-3deg)}}
@keyframes auraPulse{50%{opacity:.35;transform:scale(1.13)}}
@keyframes entityPower{0%{transform:scale(.35) rotate(-25deg);opacity:0}45%{transform:scale(1.35) rotate(12deg);opacity:1}100%{transform:scale(1.8);opacity:0}}
@keyframes entityStrike{0%{transform:scale(.5);opacity:0}45%{transform:scale(1.25);opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes entityRecoil{0%,100%{transform:translateX(0)}40%{transform:translateX(-22px) rotate(-9deg) scale(.92)}}
@keyframes fighterStrike{0%,100%{transform:translateX(0) rotate(0)}35%{transform:translateX(20px) rotate(8deg) scale(1.08)}}
@keyframes fighterRecoil{0%,100%{transform:translateX(0)}45%{transform:translateX(-15px) rotate(-7deg)}}
@keyframes clashPulse{50%{transform:scale(1.2);opacity:.65}}
@keyframes impact{50%{transform:scale(1.9) rotate(25deg)}}
@keyframes spellBurst{0%{transform:scale(.3);opacity:.2}55%{transform:scale(1.4);opacity:1}100%{transform:scale(1.9);opacity:0}}
@keyframes flashHit{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
@keyframes summonIn{0%{transform:scale(.1);opacity:0}70%{transform:scale(1.25)}100%{transform:scale(1);opacity:1}}
@keyframes lungeRight{50%{transform:translateX(24px) scale(1.15)}}
@keyframes lungeLeft{50%{transform:translateX(-24px) scale(1.15)}}
@media(max-width:600px){#arcHolo .battle-stage{grid-template-columns:1fr 38px 1fr;min-height:190px;padding:12px 4px}#arcHolo .fighter .avatar{height:112px;font-size:40px}#arcHolo .clash{font-size:23px}}
/* A arena multiplayer é renderizada pelo tabuleiro online; não ocultar #arcOnlineBattle. */
@keyframes holoPulse{50%{transform:translateX(-50%) scale(1.09);opacity:.55}}
@keyframes holoScan{to{background-position:0 80px}}
@media(max-width:600px){#arcHolo{padding:11px}#arcHolo .hteams{grid-template-columns:1fr}#arcHolo .hunit{min-height:130px}}
`;
const st=document.createElement('style');st.textContent=css+"#arcHolo .battle-stage.fx-attack.from-left .fighter.caster .avatar{animation:lungeRight .62s cubic-bezier(.2,.8,.2,1) 1!important}\n#arcHolo .battle-stage.fx-attack.from-right .fighter.caster .avatar{animation:lungeLeft .62s cubic-bezier(.2,.8,.2,1) 1!important}\n#arcHolo .battle-stage.fx-attack.from-left .fighter.target .avatar{animation:hitRight .48s ease-out .48s 1!important}\n#arcHolo .battle-stage.fx-attack.from-right .fighter.target .avatar{animation:hitLeft .48s ease-out .48s 1!important}\n#arcHolo .battle-stage.fx-skill.from-left .fighter.caster .avatar{animation:spellCastRight .85s ease-out 1!important}\n#arcHolo .battle-stage.fx-skill.from-right .fighter.caster .avatar{animation:spellCastLeft .85s ease-out 1!important}\n#arcHolo .battle-stage .projectile{position:absolute;z-index:5;top:48%;width:18px;height:18px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0 15%,#a7f5ff 30%,#28bfff 58%,transparent 72%);filter:drop-shadow(0 0 10px #7ceeff);opacity:0}\n#arcHolo .battle-stage.from-left .projectile{left:28%;animation:boltRight .65s ease-in forwards}\n#arcHolo .battle-stage.from-right .projectile{right:28%;animation:boltLeft .65s ease-in forwards}\n#arcHolo .battle-stage.fx-skill .projectile{width:34px;height:34px;top:43%;background:radial-gradient(circle,#fff8ce 0 12%,#ffc65c 25%,#d05cff 55%,transparent 72%);filter:drop-shadow(0 0 18px #ffbd5c)}\n#arcHolo .battle-stage .hit-flash{position:absolute;z-index:4;inset:0;pointer-events:none;background:radial-gradient(circle at 75% 50%,#fff 0 1%,#ffdb8b99 2% 5%,transparent 22%);opacity:0}\n#arcHolo .battle-stage.from-right .hit-flash{background:radial-gradient(circle at 25% 50%,#fff 0 1%,#ffdb8b99 2% 5%,transparent 22%)}\n#arcHolo .battle-stage.fx-attack .hit-flash,#arcHolo .battle-stage.fx-skill .hit-flash{animation:flashHit .55s ease-out .55s 1}\n#arcHolo .battle-stage .clash{min-width:40px}\n@keyframes boltRight{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(270%,0) scale(1.7)}}\n@keyframes boltLeft{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(-270%,0) scale(1.7)}}\n@keyframes hitRight{0%,100%{transform:translateX(0)}40%{transform:translateX(25px) rotate(10deg) scale(.9)}}\n@keyframes hitLeft{0%,100%{transform:translateX(0)}40%{transform:translateX(-25px) rotate(-10deg) scale(.9)}}\n@keyframes spellCastRight{0%,100%{transform:translateX(0) scale(1)}40%{transform:translateX(12px) scale(1.2)}}\n@keyframes spellCastLeft{0%,100%{transform:translateX(0) scale(1)}40%{transform:translateX(-12px) scale(1.2)}}\n";document.head.appendChild(st);
const style3d=document.createElement('style');style3d.textContent=`#arcHolo .battle-stage{min-height:360px!important;isolation:isolate}#arcHolo .arcanum-3d-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block}#arcHolo .battle-stage.three-ready .fighter .avatar{display:none}#arcHolo .battle-stage.three-ready .fighters{z-index:2;align-items:flex-end;pointer-events:none}#arcHolo .battle-stage.three-ready .fighter{width:49%;padding-top:245px;background:linear-gradient(0deg,#071322dd,transparent);border-radius:8px}#arcHolo .battle-stage.three-ready .fighter b{font-size:13px;text-shadow:0 2px 6px #000}#arcHolo .battle-stage.three-ready .clash{z-index:3;align-self:center;text-shadow:0 0 20px #fff,0 0 35px #53dfff}@media(max-width:600px){#arcHolo .battle-stage{min-height:300px!important;padding:8px 2px!important;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr)!important}#arcHolo .battle-stage.three-ready .fighter{padding-top:205px}#arcHolo .battle-stage.three-ready .fighter b{font-size:10px}#arcHolo .battle-stage.three-ready .fighter small{font-size:8px}}`;document.head.appendChild(style3d);
const boardStyle=document.createElement('style');
boardStyle.textContent=`
#arcHolo .hboard{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0;padding:10px;border:1px solid #347e9a;border-radius:14px;background:linear-gradient(145deg,#0b1725,#101021);box-shadow:inset 0 0 28px #38bde51a}
#arcHolo .hboard-hint{grid-column:1/-1;color:#9eb4c5;font-size:10px;text-align:center;padding:0 0 4px}
#arcHolo .hseat{min-width:0;padding:8px;border:1px solid #4d5269;border-radius:10px;background:#111827}
#arcHolo .hseat-head{display:flex;justify-content:space-between;gap:5px;margin-bottom:7px;color:#e8d5a5;font-size:11px}
#arcHolo .hseat-head b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#arcHolo .hzone-lanes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#arcHolo .hzone{min-width:0;min-height:145px;border:1px dashed #6d8190;border-radius:8px;background:#07101bcc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:5px;color:#8da7b7;cursor:pointer;font:inherit}#arcHolo .hzone-controls{display:flex;gap:2px;width:100%}#arcHolo .hzone-controls button{font-size:8px;padding:4px 2px;min-width:0;flex:1}#arcHolo .hzone.selected{outline:2px solid #f4d99f}#arcHolo .hzone:disabled{opacity:.72;cursor:default}#arcHolo .hzone:not(:disabled):active{border-color:#f4d99f;background:#242033}
#arcHolo .hzone small{font-size:9px;letter-spacing:.06em}
#arcHolo .hzone.active-zone{border-style:solid;border-color:#d8b46b;background:#242033}
#arcHolo .hboard-card{width:76px;min-height:104px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;border:1px solid #d8b46b;border-radius:7px;background:linear-gradient(145deg,#49334e,#12182a);color:#fff2cf;box-shadow:0 0 12px #d8b46b33}
#arcHolo .hboard-card b{font:11px Georgia;overflow-wrap:anywhere}
#arcHolo .hboard-card span{font-size:9px;color:#c5d6e5}
#arcHolo .hboard-card.attack{border-color:#e4a85d;box-shadow:0 0 14px #e4a85d44}
#arcHolo .hboard-card.defense{transform:rotate(90deg);border-color:#78bfff;box-shadow:0 0 14px #78bfff44}
#arcHolo .hzone.empty{opacity:.72}
@media(max-width:600px){#arcHolo .hboard{gap:5px;padding:6px}#arcHolo .hseat{padding:5px}#arcHolo .hzone{min-height:112px;padding:3px}#arcHolo .hboard-card{width:58px;min-height:82px;padding:4px 2px}#arcHolo .hboard-card b{font-size:9px}#arcHolo .hboard-card span{font-size:8px}#arcHolo .hseat-head{font-size:9px}}
`;
document.head.appendChild(boardStyle);
const root=document.createElement('section');root.id='arcHolo';root.innerHTML=`
<h2>✦ PROJEÇÃO HOLOGRÁFICA · ARCANUM</h2><div class="hsub">Arena online 2×2 · quatro duelistas · duas alianças</div>
<div class="hstatus" id="hStatus">Entre em uma sala para materializar os combatentes.</div><div class="hturn" id="hTurn">Aguardando a abertura do portal</div><div class="action-banner" id="hActionBanner"><strong>CAMPO DE BATALHA</strong><small>As ações confirmadas aparecerão aqui para todos os duelistas.</small></div>
<div class="battle-stage" id="hStage"><div class="spell"></div><div class="fighters" id="hVisualA"></div><div class="clash">⚡</div><div class="fighters" id="hVisualB"></div></div>
<div class="hboard" id="hBoard" aria-label="Campo de cartas dos quatro duelistas"></div>
<div class="hteams"><div class="hteam"><h3>✦ DUPLA A</h3><div class="hunits" id="hTeamA"></div></div><div class="hteam"><h3>✧ DUPLA B</h3><div class="hunits" id="hTeamB"></div></div></div>
<div class="hcontrols"><select id="hCard"><option value="0">Entidade 1</option><option value="1">Entidade 2</option><option value="2">Entidade 3</option></select><button class="primary" id="hSummon">✧ Invocar</button><select id="hEntity"><option value="0">Atacante 1</option></select><button id="hPosition" type="button" hidden>🛡 Posição: ataque</button><select id="hTarget"></select><button id="hAttack">⚔ Atacar</button><button id="hPower">✦ Poder especial</button><button id="hGuard">🛡 Proteger dupla</button><button id="hAiTurn">✦ IA tática: jogar meu turno</button><button id="hEnd">Encerrar turno</button></div>
<div class="hlog" id="hLog">✦ O registro da batalha aparecerá aqui.</div>`;
const lobby=document.getElementById('arcOnlineLobby');if(lobby)lobby.insertAdjacentElement('afterend',root);else document.body.appendChild(root);
const $=id=>document.getElementById(id),api=()=>window.ArcanumOnline;let state=null,lastRoomId=null,aiRunning=false,aiAttemptKey='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function unit(p,i,hp,me){const rawLife=hp?.[i],life=Math.max(0,rawLife===undefined?3000:(Number.isFinite(Number(rawLife))?Number(rawLife):3000)),active=p?.active,picks=(p?.deck||[]).map(c=>c.name).join(' · '),name=active?.name||(p?.name||p?.display_name||'Aguardando duelista'),detail=active?'ENTIDADE MANIFESTADA · ATQ '+active.atk+' / DEF '+active.def:(p?picks||'Escalação pendente':'Lugar livre');return '<div class="hunit '+(me?'hyou':'')+'"><div class="hsigil">'+(active?'✧':'◇')+'</div><b>'+esc(name)+'</b><small>'+esc(detail)+'</small><div class="hhp"><i style="width:'+Math.min(100,life/30)+'%"></i></div><small>♥ '+life+' PV '+(p?.guard?' · ESCUDO ATIVO':'')+'</small></div>';}
function entityStyle(name,deck){
 const s=(name+' '+deck).toLowerCase();
 if(/fogo|chama|inferno|brasa|sek(h)?met|vulc|drag[aã]o/.test(s))return 'flame';
 if(/sombra|trevas|morte|caveira|lilith|abiss|dem[oô]nio|infernal/.test(s))return 'shadow';
 if(/raio|tempest|trov[aã]o|vento|urano|zeus|thor/.test(s))return 'storm';
 if(/mar|[aá]gua|oceano|onda|lua|iemanj[aá]|jana[ií]na|poseidon/.test(s))return 'tide';
 if(/floresta|terra|natureza|erva|fertilidade|gaia|flora/.test(s))return 'nature';
 const palette=['flame','shadow','storm','nature','tide','cosmos'];let h=0;for(let i=0;i<name.length;i++)h=(h*33+name.charCodeAt(i))>>>0;return palette[h%palette.length];
}
function characterArt(p,i){
 const c=p?.active||p?.deck?.[0]||{},name=c.name||p?.name||'Entidade',deck=c.deck||p?.deck?.[0]?.deck||'';
 let hash=0;for(let n=0;n<name.length;n++)hash=(hash*31+name.charCodeAt(n))>>>0;
 const hue=hash%360,accent='hsl('+hue+' 78% 66%)',deep='hsl('+hue+' 48% 23%)';
 const demon=/dem[oô]nio/i.test(deck),goddess=/deus/i.test(deck),wing=demon||goddess;
 const head=demon?'#c98e80':goddess?'#d9b28a':'#d0b19b';
 const horns=demon?'<path d="M43 40 Q23 8 32 7 Q48 13 51 34 M77 40 Q97 8 88 7 Q72 13 69 34" fill="'+accent+'" stroke="#241326" stroke-width="3"/>':'';
 const crown=goddess?'<path d="M35 32 L42 12 53 27 60 7 67 27 78 12 85 34" fill="none" stroke="'+accent+'" stroke-width="5" stroke-linejoin="round"/>':'';
 const wings=wing?'<g class="wings" fill="'+deep+'" stroke="'+accent+'" stroke-width="2"><path d="M42 67 Q4 27 5 66 Q8 101 45 110 L54 91Z"/><path d="M78 67 Q116 27 115 66 Q112 101 75 110 L66 91Z"/></g>':'';
 return '<svg viewBox="0 0 120 170" role="img" aria-label="'+esc(name)+'"><defs><linearGradient id="body'+i+'" x1="0" x2="1" y1="0" y2="1"><stop stop-color="'+accent+'"/><stop offset="1" stop-color="'+deep+'"/></linearGradient><radialGradient id="glow'+i+'"><stop stop-color="'+accent+'" stop-opacity=".65"/><stop offset="1" stop-color="'+accent+'" stop-opacity="0"/></radialGradient></defs><ellipse class="aura" cx="60" cy="92" rx="56" ry="75" fill="url(#glow'+i+')"/>'+wings+horns+crown+'<g class="cape"><path d="M37 67 Q60 52 83 67 L105 151 Q61 169 15 151Z" fill="'+deep+'" stroke="'+accent+'" stroke-width="2"/><path d="M43 75 L60 145 77 75" fill="none" stroke="'+accent+'" stroke-opacity=".6" stroke-width="3"/></g><path d="M39 59 Q60 46 81 59 L91 113 76 129 44 129 29 113Z" fill="url(#body'+i+')" stroke="#e8d4a9" stroke-width="2"/><path d="M43 40 Q42 20 60 20 Q79 20 78 41 L73 59 Q60 72 47 58Z" fill="'+head+'" stroke="#332334" stroke-width="2"/><path d="M43 38 Q45 14 63 17 Q82 18 79 42 L71 33 Q60 26 48 39Z" fill="#24182b"/><g class="eyes" fill="'+accent+'"><ellipse cx="51" cy="44" rx="4" ry="2.5"/><ellipse cx="69" cy="44" rx="4" ry="2.5"/></g><path d="M51 53 Q60 59 69 53" fill="none" stroke="#542d36" stroke-width="2"/><path d="M38 68 L18 102 28 111 47 84 M82 68 L102 102 92 111 73 84" fill="none" stroke="'+head+'" stroke-width="9" stroke-linecap="round"/><g class="weapon" stroke="'+accent+'" stroke-width="4" stroke-linecap="round"><path d="M95 79 L110 27"/><path d="M103 34 L116 42 108 48"/></g><path d="M48 128 L43 158 M72 128 L78 158" stroke="#21182b" stroke-width="12" stroke-linecap="round"/><path d="M33 160 L50 160 M70 160 L88 160" stroke="'+accent+'" stroke-width="6" stroke-linecap="round"/></svg>';
}

/* Arena 3D procedural: modelos articulados reais em Three.js, sem sprites SVG. */
let THREE=null,scene3d=null,camera3d=null,renderer3d=null,actors3d=[],clock3d=0,last3dEvent='',fx3d=null,resize3d=null;
const palette3d={flame:0xff713b,shadow:0xb18aff,storm:0x9ceeff,nature:0x79e49a,tide:0x4abfff,cosmos:0xffd77b};
function mat3d(color,metalness=.15,roughness=.48,emissive=0){return new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?0.35:0});}
function mesh3d(g,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
function makeActor3d(p,index){
 const c=p?.active||p?.deck?.[0]||{},name=c.name||p?.name||p?.display_name||'Entidade',style=entityStyle(name,c.deck||''),glow=palette3d[style]||0x9ceeff;
 const group=new THREE.Group(),body=mat3d(style==='shadow'?0x332448:0x51405e,.35),cloth=mat3d(glow,.35,.34,glow),skin=mat3d(0xc99579),dark=mat3d(0x171323,.25),gold=mat3d(0xe4c477,.75,.25,0x6a4510);
 const torso=mesh3d(new THREE.CylinderGeometry(.34,.48,.92,12),body,group,0,1.35,0);torso.rotation.z=-.03;
 mesh3d(new THREE.SphereGeometry(.27,18,14),skin,group,0,2.12,0);
 mesh3d(new THREE.SphereGeometry(.29,18,14,0,Math.PI*2,0,Math.PI*.56),dark,group,0,2.19,0);
 mesh3d(new THREE.BoxGeometry(.12,.035,.035),cloth,group,-.105,2.12,.245);
 mesh3d(new THREE.BoxGeometry(.12,.035,.035),cloth,group,.105,2.12,.245);
 const cape=mesh3d(new THREE.ConeGeometry(.68,1.42,8,1,true),cloth,group,0,1.12,-.25);cape.rotation.x=Math.PI;
 const armL=new THREE.Group();armL.position.set(-.42,1.72,0);group.add(armL);
 mesh3d(new THREE.CylinderGeometry(.12,.105,.62,9),skin,armL,0,-.3,0);
 mesh3d(new THREE.SphereGeometry(.13,10,8),gold,armL,0,-.64,.02);
 const armR=new THREE.Group();armR.position.set(.42,1.72,0);group.add(armR);
 mesh3d(new THREE.CylinderGeometry(.12,.105,.62,9),skin,armR,0,-.3,0);
 mesh3d(new THREE.SphereGeometry(.13,10,8),gold,armR,0,-.64,.02);
 const legL=new THREE.Group();legL.position.set(-.2,.92,0);group.add(legL);
 mesh3d(new THREE.CylinderGeometry(.15,.12,.62,9),dark,legL,0,-.3,0);
 mesh3d(new THREE.BoxGeometry(.26,.16,.4),gold,legL,0,-.62,.1);
 const legR=new THREE.Group();legR.position.set(.2,.92,0);group.add(legR);
 mesh3d(new THREE.CylinderGeometry(.15,.12,.62,9),dark,legR,0,-.3,0);
 mesh3d(new THREE.BoxGeometry(.26,.16,.4),gold,legR,0,-.62,.1);
 // Adornos distintos por grimório e nome da entidade.
 const demon=/dem[oô]nio/i.test(c.deck||p?.deck?.[0]?.deck||''),goddess=/deus/i.test(c.deck||p?.deck?.[0]?.deck||'');
 if(demon){for(const side of [-1,1]){const horn=mesh3d(new THREE.ConeGeometry(.105,.55,8),gold,group,side*.19,2.52,-.02);horn.rotation.z=side*-.42;}}
 else if(goddess){const crown=mesh3d(new THREE.TorusGeometry(.3,.045,8,24),gold,group,0,2.43,0);crown.rotation.x=Math.PI/2;for(let k=0;k<5;k++)mesh3d(new THREE.ConeGeometry(.045,.22,6),gold,group,(k-2)*.12,2.59-Math.abs(k-2)*.035,0);}
 else {mesh3d(new THREE.TorusGeometry(.31,.035,8,24),cloth,group,0,2.38,0).rotation.x=Math.PI/2;}
 // Asas tridimensionais para demónios e deusas.
 if(demon||goddess){for(const side of [-1,1]){const wing=mesh3d(new THREE.SphereGeometry(.48,.12===0?8:12,10),cloth,group,side*.58,1.65,-.18);wing.scale.set(.85,1.35,.18);wing.rotation.z=side*-.5;}}
 const weapon=mesh3d(new THREE.CylinderGeometry(.035,.05,.95,8),gold,group,.68,1.42,.05);weapon.rotation.z=-.2;
 mesh3d(new THREE.OctahedronGeometry(.16),cloth,group,.78,1.94,.05);
 const aura=mesh3d(new THREE.TorusGeometry(.72,.018,6,40),cloth,group,0,.08,0);aura.rotation.x=Math.PI/2;
 group.userData={name,style,glow,armL,armR,legL,legR,cape,weapon,aura,baseX:index<2?-1:1,baseY:0};
 return group;
}
async function init3d(){
 if(renderer3d)return true;
 try{
  THREE=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
  const stage=$('hStage');if(!stage)return false;
  scene3d=new THREE.Scene();scene3d.fog=new THREE.Fog(0x071322,11,26);
  camera3d=new THREE.PerspectiveCamera(36,1,.1,80);camera3d.position.set(0,5.1,14.2);camera3d.lookAt(0,1.05,0);
  renderer3d=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer3d.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer3d.setSize(stage.clientWidth,stage.clientHeight);
  renderer3d.outputColorSpace=THREE.SRGBColorSpace;renderer3d.toneMapping=THREE.ACESFilmicToneMapping;renderer3d.toneMappingExposure=1.2;
  renderer3d.domElement.className='arcanum-3d-canvas';stage.prepend(renderer3d.domElement);stage.classList.add('three-ready');
  scene3d.add(new THREE.HemisphereLight(0x9edfff,0x24122f,2.1));
  const key=new THREE.DirectionalLight(0xffdfb0,3.2);key.position.set(-4,8,7);scene3d.add(key);
  const rim=new THREE.PointLight(0x35cfff,24,18);rim.position.set(0,4,-4);scene3d.add(rim);
  const floor=mesh3d(new THREE.CylinderGeometry(5.8,5.8,.22,64),mat3d(0x101d31,.65,.3,0x09223b),scene3d,0,-.15,0);
  for(let r=1;r<=3;r++){const ring=mesh3d(new THREE.TorusGeometry(1.35*r,.018,6,90),mat3d(r===2?0x4bdcff:0x8c65c9,.5,.3,r===2?0x1d7fa0:0x44226d),scene3d,0,-.025+r*.003,0);ring.rotation.x=Math.PI/2;}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const pillar=mesh3d(new THREE.CylinderGeometry(.12,.18,2.4,8),mat3d(0x26354d,.55),scene3d,Math.cos(a)*5.05,1.05,Math.sin(a)*3.1);const orb=mesh3d(new THREE.IcosahedronGeometry(.17,1),mat3d(0x66dfff,.4,.2,0x35bfff),scene3d,pillar.position.x,2.35,pillar.position.z);}
  actors3d=[0,1,2,3].map(i=>{const a=makeActor3d(null,i);scene3d.add(a);return a;});
  resize3d=()=>{if(!renderer3d)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);camera3d.aspect=w/h;camera3d.updateProjectionMatrix();renderer3d.setSize(w,h,false);};
  if(window.ResizeObserver){new ResizeObserver(resize3d).observe(stage);}else window.addEventListener('resize',resize3d);
  const animate=()=>{if(!renderer3d)return;requestAnimationFrame(animate);const t=performance.now()/1000;
   actors3d.forEach((a,i)=>{const u=a.userData;a.position.y=.045+Math.sin(t*2.1+i)*.07;a.rotation.y=(i<2?.13:-.13)+Math.sin(t*.7+i)*.045;u.armL.rotation.x=Math.sin(t*2+i)*.12;u.armR.rotation.x=Math.sin(t*2.1+i+1)*.12;u.legL.rotation.x=Math.sin(t*2+i)*.08;u.legR.rotation.x=-Math.sin(t*2+i)*.08;u.cape.rotation.z=Math.sin(t*1.6+i)*.08;u.aura.rotation.z=t*.22;});
   if(fx3d){const f=fx3d,elapsed=t-f.start,actor=actors3d[f.from],target=actors3d[f.to];if(actor){actor.position.x=[-2.25,-.75,.75,2.25][f.from]+(f.dir*(Math.sin(Math.min(1,elapsed/.48)*Math.PI)*.95));actor.userData.armR.rotation.x=-Math.sin(Math.min(1,elapsed/.48)*Math.PI)*1.8;}if(target&&elapsed>.34){target.rotation.z=Math.sin(Math.min(1,(elapsed-.34)/.3)*Math.PI)*.28;}if(elapsed>1.15){fx3d=null;actors3d.forEach((a,i)=>{a.position.x=[-2.25,-.75,.75,2.25][i];a.rotation.z=0;});}}
   renderer3d.render(scene3d,camera3d);
  };actors3d.forEach((a,i)=>a.position.x=[-2.25,-.75,.75,2.25][i]);animate();
  return true;
 }catch(e){console.warn('ARCANUM 3D indisponível:',e);const status=$('hStatus');if(status)status.textContent='A cena 3D não carregou neste navegador. Verifique a ligação à internet e recarregue.';return false;}
}
function render3dActors(ps,hp,action){
 if(!renderer3d){init3d().then(ok=>{if(ok)render3dActors(ps,hp,action);});return;}
 actors3d.forEach((actor,i)=>{const p=ps[i],c=p?.active||p?.deck?.[0]||{},name=c.name||p?.name||p?.display_name||'Entidade';const old=actor.userData.name;if(old!==name){const fresh=makeActor3d(p,i);scene3d.remove(actor);actors3d[i]=fresh;scene3d.add(fresh);fresh.position.x=[-2.25,-.75,.75,2.25][i];}actors3d[i].visible=!!p;actors3d[i].userData.aura.material.emissiveIntensity=(hp[i]||0)>0?.5:.05;});
 if(action?.eventId&&action.eventId!==last3dEvent){last3dEvent=action.eventId;if(action.type==='attack'||action.type==='skill'){const from=Math.max(0,Math.min(3,(Number(action.seat)||1)-1)),to=Math.max(0,Math.min(3,(Number(action.targetSeat)||((from<2)?3:1))-1));fx3d={from,to,dir:from<2?1:-1,start:performance.now()/1000};}}
}

function renderStage(gs,ps,hp,seat){
 const stage=$('hStage'),action=gs.lastAction||{},last=(gs.log||[]).slice(-1)[0]||'';
 render3dActors(ps,hp,action);
 const fx=action.type==='skill'?'skill':action.type==='attack'?'attack':action.type==='summon'?'summon':action.type==='guard'?'guard':'';
 const fighter=(p,i)=>{const c=p?.active||p?.deck?.[0],name=c?.name||p?.name||p?.display_name||'Aguardando',style=entityStyle(name,c?.deck||''),classes=(i===seat?'mine ':'')+(action.seat===i+1?'caster ':'')+(action.targetSeat===i+1?'target ':'')+((hp[i]||0)<=0?'down':'');return '<div class="fighter '+classes+' style-'+style+'"><div class="avatar">'+(p?characterArt(p,i):'<svg viewBox="0 0 120 170"><circle cx="60" cy="65" r="32" fill="#24394a" stroke="#73dfff" stroke-dasharray="4 4"/><text x="60" y="75" text-anchor="middle" fill="#b9f4ff" font-size="32">?</text></svg>')+'</div><b>'+esc(name)+'</b><small>'+((hp[i]||0)>0?(p?.active?'⚔ '+(p.active.atk||0)+' ATQ · '+((p.position||'attack')==='defense'?'🛡 DEFESA':'⚔ ATAQUE'):p?'Aguardando invocação':'Vaga livre'):'DERROTADO')+'</small><div class="title">'+esc(c?.deck||'')+'</div><small>POSIÇÃO '+(i+1)+' · '+Math.max(0,hp[i]||0)+' PV</small></div>';};
 $('hVisualA').innerHTML=[0,1].map(i=>fighter(ps[i],i)).join('');
 $('hVisualB').innerHTML=[2,3].map(i=>fighter(ps[i],i)).join('');
 const banner=$('hActionBanner');
 if(banner){const actor=action.actorName||'',entity=action.entityName||'',target=action.targetSeat?ps[action.targetSeat-1]?.name||'adversário':'',label=action.type==='attack'?'ATAQUE':action.type==='skill'?'PODER ESPECIAL':action.type==='summon'?'INVocAÇÃO':action.type==='guard'?'DEFESA':'AÇÃO';banner.innerHTML='<strong>'+(entity?esc(entity)+' · ':'')+label+'</strong><small>'+(actor?esc(actor)+' · ':'')+(target?'Alvo: '+esc(target)+' · ':'')+(action.damage?'DANO CONFIRMADO: '+action.damage+' · ':'')+esc(last)+'</small>';}
 if(action.eventId&&stage.dataset.action!==action.eventId){
  stage.dataset.action=action.eventId;
  const direction=Number(action.seat)<=2?'from-left':'from-right';
  stage.className='battle-stage'+(renderer3d?' three-ready':'')+(fx?' fx-'+fx:'')+' '+direction;
  stage.querySelectorAll('.projectile,.hit-flash').forEach(el=>el.remove());
  if(fx==='attack'||fx==='skill'){
   const bolt=document.createElement('div');bolt.className='projectile';stage.appendChild(bolt);
   const flash=document.createElement('div');flash.className='hit-flash';stage.appendChild(flash);
  }
  if(fx){void stage.offsetWidth;setTimeout(()=>{if(stage.dataset.action===action.eventId)stage.className='battle-stage'+(renderer3d?' three-ready':'');},1650);}
 }
}
function renderBoard(ps,seat,hp,myTurn){
 const board=$('hBoard');if(!board)return;
 const signature=JSON.stringify({players:ps.map(p=>({name:p?.name,display_name:p?.display_name,entities:p?.entities,active:p?.active,position:p?.position,guard:p?.guard})),hp,seat,myTurn});
 if(board.dataset.signature===signature)return;
 board.dataset.signature=signature;
 board.innerHTML='<div class="hboard-hint">Cada duelista pode controlar até três entidades. Escolha ATAQUE ou DEFESA individualmente.</div>'+[0,1,2,3].map(i=>{
  const p=ps[i]||{},entities=Array.isArray(p.entities)?p.entities:(p.active?[{card:p.active,position:p.position||'attack'}]:[]),name=p.name||p.display_name||('Duelista '+(i+1)),life=Math.max(0,Number(hp[i])||0),mine=i===seat&&myTurn;
  const slots=[0,1,2].map(j=>{
   const e=entities[j],card=e?.card||null,pos=e?.position||'attack',can=mine&&!!card;
   const body=card?'<div class="hboard-card '+pos+'"><b>'+esc(card.name)+'</b><span>ATQ '+Number(card.atk||0)+'</span><span>DEF '+Number(card.def||0)+'</span></div>':'<span>ESPAÇO LIVRE</span>';
   const controls=card?'<div class="hzone-controls"><button type="button" data-position="attack" data-seat="'+i+'" data-entity-index="'+j+'" '+(!can?'disabled':'')+'>⚔</button><button type="button" data-position="defense" data-seat="'+i+'" data-entity-index="'+j+'" '+(!can?'disabled':'')+'>🛡</button></div>':'';
   return '<div class="hzone '+(card?'active-zone':'empty')+' '+(card&&mine&&Number($("hEntity")?.value||0)===j?'selected':'')+'">'+body+controls+'</div>';
  }).join('');
  return '<section class="hseat"><div class="hseat-head"><b>POSIÇÃO '+(i+1)+' · '+esc(name)+'</b><span>♥ '+life+'</span></div><div class="hzone-lanes">'+slots+'</div></section>';
 }).join('');
}
function render(){
 const a=api();if(!a)return;const room=a.room,players=a.players||[],seat=a.seat;
 root.style.display=room?'block':'none';if(!room)return;
 const gs=state||room.game_state||{},ps=gs.players||[],waiting=room.status!=='playing'||!ps.length,slots=waiting?players.map(p=>({display_name:p.display_name,deck:[]})):ps,hp=gs.hp||[3000,3000,3000,3000];
 $('hTeamA').innerHTML=[0,1].map(i=>unit(slots[i],i,hp,seat===i)).join('');
 $('hTeamB').innerHTML=[2,3].map(i=>unit(slots[i],i,hp,seat===i)).join('');
 renderStage(gs,ps,hp,seat);
 const myTurn=!waiting&&seat!==null&&gs.turnSeat===seat+1&&gs.winner===null;
 const oracleMatch=gs.mode==='solo_ai';
 $('hAiTurn').hidden=oracleMatch;
 $('hEnd').textContent=oracleMatch?'Encerrar turno · vez do Oráculo':'Encerrar turno';
 $('hTurn').textContent=waiting?'Aguardando as quatro escalações e o início do duelo':gs.winner!==null?(oracleMatch?(gs.winner===0?'🏆 VOCÊ DERROTOU O ORÁCULO':'☠ O ORÁCULO VENCEU'):'🏆 Vitória da Dupla '+(gs.winner===0?'A':'B')):'RODADA '+(gs.round||1)+' · '+(oracleMatch?(gs.turnSeat===1?'SUA VEZ':'VEZ DO ORÁCULO'):'VEZ DA POSIÇÃO '+gs.turnSeat)+(myTurn&&!oracleMatch?' · SUA VEZ':'');
 $('hStatus').textContent=waiting?'Sala '+room.code+' · '+players.length+'/4 duelistas conectados.':(myTurn?'Sua vez! Escolha uma ação holográfica.':oracleMatch&&gs.turnSeat===3?'O Oráculo está analisando o campo…':'Combate em andamento · Sala '+room.code);
 renderBoard(ps,seat,hp,myTurn);
 const previousCard=$('hCard').value,previousEntity=$('hEntity').value,previousTarget=$('hTarget').value;
 const me=ps[seat]||null,deck=me?.deck||[],entities=Array.isArray(me?.entities)?me.entities:(me?.active?[{card:me.active,position:me.position||'attack'}]:[]);
 const used=entities.map(e=>Number(e.cardIndex)).filter(Number.isInteger),available=deck.map((c,i)=>({c,i})).filter(x=>!used.includes(x.i));
 $('hCard').innerHTML=available.map(x=>'<option value="'+x.i+'">'+esc(x.c.name)+' · '+esc(x.c.deck)+'</option>').join('')||'<option value="">Todas invocadas</option>';if(available.some(x=>String(x.i)===previousCard))$('hCard').value=previousCard;
 $('hEntity').innerHTML=entities.map((e,i)=>'<option value="'+i+'">'+esc(e.card?.name||'Entidade '+(i+1))+' · '+(e.position==='defense'?'DEF':'ATQ')+'</option>').join('')||'<option value="0">Nenhum atacante</option>';if(entities[Number(previousEntity)])$('hEntity').value=previousEntity;
 const foes=seat!==null&&seat<2?[2,3]:[0,1],targets=[];
 foes.filter(i=>Number(hp[i]||0)>0).forEach(i=>{
  const enemy=ps[i]||{},enemyEntities=Array.isArray(enemy.entities)?enemy.entities:(enemy.active?[{card:enemy.active}]:[]);
  if(enemyEntities.length)enemyEntities.forEach((e,j)=>targets.push({value:(i+1)+':'+j,label:'Posição '+(i+1)+' · '+(e.card?.name||'Entidade '+(j+1))+' · '+(e.position==='defense'?'DEF':'ATQ')}));
  else targets.push({value:(i+1)+':0',label:'Posição '+(i+1)+' · ataque direto'});
 });
 $('hTarget').innerHTML=targets.map(t=>'<option value="'+t.value+'">'+esc(t.label)+'</option>').join('')||'<option value="">Sem alvo disponível</option>';if(targets.some(t=>t.value===previousTarget))$('hTarget').value=previousTarget;
 const selected=entities[Number($('hEntity').value)||0],hasAttack=entities.some(e=>e.position==='attack'&&!e.attacked);
 $('hPosition').textContent='🛡 Posição: '+(entities[0]?.position==='defense'?'defesa':'ataque');$('hPosition').disabled=true;$('hPosition').hidden=true;
 $('hSummon').disabled=!myTurn||entities.length>=3||!available.length;
 $('hEntity').disabled=!myTurn||!entities.length;
 $('hAttack').disabled=!myTurn||!selected||selected.position!=='attack'||!!selected.attacked||!targets.length;
 $('hPower').disabled=!myTurn||!selected||selected.position!=='attack'||!!selected.skillUsed||!!selected.attacked||!targets.length;
 $('hGuard').disabled=!myTurn;$('hAiTurn').disabled=!myTurn||oracleMatch;$('hEnd').disabled=!myTurn;
 $('hCard').disabled=!myTurn||entities.length>=3||!available.length;$('hTarget').disabled=!myTurn||!targets.length;
 $('hLog').innerHTML=(gs.log||[]).slice(-12).map(x=>'<p>✦ '+esc(x)+'</p>').join('')||'✦ A batalha ainda não começou.';
}
root.addEventListener('click',e=>{
 const zone=e.target.closest('#hBoard [data-position]');if(!zone||Number(zone.dataset.seat)!==api()?.seat)return;
 send({type:'set_position',entityIndex:Number(zone.dataset.entityIndex),position:zone.dataset.position}).catch(err=>$('hStatus').textContent=err.message);
});
root.addEventListener('dragstart',e=>{
 const card=e.target.closest('#hBoard [data-drag-card]');if(!card)return;
 e.dataTransfer?.setData('text/plain','arcanum-active-card');
});
root.addEventListener('dragover',e=>{if(e.target.closest('#hBoard [data-position]'))e.preventDefault();});
root.addEventListener('drop',e=>{
 const zone=e.target.closest('#hBoard [data-position]');if(!zone||Number(zone.dataset.seat)!==api()?.seat)return;
 e.preventDefault();send({type:'set_position',position:zone.dataset.position}).catch(err=>$('hStatus').textContent=err.message);
});
async function send(payload){const a=api();if(!a?.room)throw Error('Entre em uma sala primeiro.');await a.sendAction(payload);}
$('hSummon').onclick=()=>send({type:'summon',cardIndex:Number($('hCard').value)}).catch(e=>$('hStatus').textContent=e.message);$('hAttack').onclick=()=>{const [targetSeat,targetEntityIndex]=String($('hTarget').value).split(':').map(Number);send({type:'attack',entityIndex:Number($('hEntity').value),targetSeat,targetEntityIndex}).catch(e=>$('hStatus').textContent=e.message);};$('hPower').onclick=()=>{const [targetSeat,targetEntityIndex]=String($('hTarget').value).split(':').map(Number);send({type:'skill',entityIndex:Number($('hEntity').value),targetSeat,targetEntityIndex}).catch(e=>$('hStatus').textContent=e.message);};$('hGuard').onclick=()=>send({type:'guard'}).catch(e=>$('hStatus').textContent=e.message);
$('hAiTurn').onclick=async()=>{
 const a=api();if(!a?.room||a.seat===null)return;
 let gs=state||a.room.game_state;
 if(!gs||gs.turnSeat!==a.seat+1||gs.winner!==null){$('hStatus').textContent='A IA só pode agir durante o seu turno.';return;}
 const btn=$('hAiTurn');btn.disabled=true;btn.textContent='✦ IA calculando…';
 const act=async payload=>{const r=await send(payload);gs=r?.state||state||gs;await new Promise(resolve=>setTimeout(resolve,350));};
 try{
  let me=gs.players?.[a.seat];if(!me)throw new Error('Sua posição não foi encontrada.');
  $('hStatus').textContent='IA analisando sua escalação e o campo adversário…';
  let entities=Array.isArray(me.entities)?me.entities:[];const cards=me.deck||[],used=entities.map(e=>Number(e.cardIndex));
  if(entities.length<3){const options=cards.map((c,i)=>({c,i})).filter(x=>!used.includes(x.i)).sort((x,y)=>Number(y.c.atk||0)-Number(x.c.atk||0));if(options.length){await act({type:'summon',cardIndex:options[0].i});me=gs.players[a.seat];entities=me.entities||[];}}
  for(let i=0;i<entities.length;i++){const e=entities[i];if(e.position!=='attack'){await act({type:'set_position',entityIndex:i,position:'attack'});me=gs.players[a.seat];entities=me.entities||[];}}
  const hp=gs.hp||[3000,3000,3000,3000],foes=a.seat<2?[2,3]:[0,1];
  for(let i=0;i<entities.length;i++){me=gs.players[a.seat];const attacker=me.entities?.[i];if(!attacker||attacker.attacked||attacker.position!=='attack')continue;const targetSeat=foes.filter(j=>Number(hp[j]||0)>0).sort((x,y)=>Number(hp[x])-Number(hp[y]))[0];if(targetSeat===undefined)break;const enemy=gs.players[targetSeat],enemyEntities=enemy?.entities||[],targetEntityIndex=enemyEntities.length?0:0;const useSkill=!attacker.skillUsed&&Number(attacker.card?.atk||0)>=500;await act({type:useSkill?'skill':'attack',entityIndex:i,targetSeat:targetSeat+1,targetEntityIndex});}
  if((state||gs).winner===null&&(state||gs).turnSeat===a.seat+1)await act({type:'end'});
  $('hStatus').textContent='IA tática concluiu o turno. Confira o registro e a jogada no campo.';
 }catch(e){$('hStatus').textContent='IA tática: '+(e.message||e);}
 finally{btn.textContent='✦ IA tática: jogar meu turno';btn.disabled=!(state||gs)?.turnSeat||((state||gs).turnSeat!==a.seat+1)||(state||gs).winner!==null;}
};
$('hEnd').onclick=()=>send({type:'end'}).catch(e=>$('hStatus').textContent=e.message);
async function maybeRunOracle(){
 const a=api(),gs=state||a?.room?.game_state;
 if(!a?.room||a.seat!==0||gs?.mode!=='solo_ai'||gs.turnSeat!==3||gs.winner!==null){aiAttemptKey='';return;}
 const key=a.room.id+':'+(gs.round||1)+':'+gs.turnSeat;
 if(aiRunning||aiAttemptKey===key)return;
 aiRunning=true;aiAttemptKey=key;$('hStatus').textContent='O Oráculo está escolhendo sua jogada…';
 try{
  const result=await a.takeAiTurn();
  if(result?.state){state=result.state;render();}
 }catch(e){$('hStatus').textContent='O Oráculo não conseguiu concluir a jogada: '+(e.message||e)+'. Recarregue a arena para tentar novamente.';}
 finally{aiRunning=false;}
}
function bind(){const a=api();if(!a)return false;a.onGameState(gs=>{if(gs){state=gs;render();if(gs.mode==='solo_ai'&&gs.turnSeat===3&&gs.winner===null)maybeRunOracle();}});if(a.room){if(a.room.id!==lastRoomId){lastRoomId=a.room.id;state=a.room.game_state||null;}render();if(state?.mode==='solo_ai'&&state.turnSeat===3&&state.winner===null)maybeRunOracle();}return true;}
const poll=setInterval(bind,700);window.addEventListener('beforeunload',()=>clearInterval(poll));
})();