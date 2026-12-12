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
#arcOnlineBattle{display:none!important}
@keyframes holoPulse{50%{transform:translateX(-50%) scale(1.09);opacity:.55}}
@keyframes holoScan{to{background-position:0 80px}}
@media(max-width:600px){#arcHolo{padding:11px}#arcHolo .hteams{grid-template-columns:1fr}#arcHolo .hunit{min-height:130px}}
`;
const st=document.createElement('style');st.textContent=css+"#arcHolo .battle-stage.fx-attack.from-left .fighter.caster .avatar{animation:lungeRight .62s cubic-bezier(.2,.8,.2,1) 1!important}\n#arcHolo .battle-stage.fx-attack.from-right .fighter.caster .avatar{animation:lungeLeft .62s cubic-bezier(.2,.8,.2,1) 1!important}\n#arcHolo .battle-stage.fx-attack.from-left .fighter.target .avatar{animation:hitRight .48s ease-out .48s 1!important}\n#arcHolo .battle-stage.fx-attack.from-right .fighter.target .avatar{animation:hitLeft .48s ease-out .48s 1!important}\n#arcHolo .battle-stage.fx-skill.from-left .fighter.caster .avatar{animation:spellCastRight .85s ease-out 1!important}\n#arcHolo .battle-stage.fx-skill.from-right .fighter.caster .avatar{animation:spellCastLeft .85s ease-out 1!important}\n#arcHolo .battle-stage .projectile{position:absolute;z-index:5;top:48%;width:18px;height:18px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0 15%,#a7f5ff 30%,#28bfff 58%,transparent 72%);filter:drop-shadow(0 0 10px #7ceeff);opacity:0}\n#arcHolo .battle-stage.from-left .projectile{left:28%;animation:boltRight .65s ease-in forwards}\n#arcHolo .battle-stage.from-right .projectile{right:28%;animation:boltLeft .65s ease-in forwards}\n#arcHolo .battle-stage.fx-skill .projectile{width:34px;height:34px;top:43%;background:radial-gradient(circle,#fff8ce 0 12%,#ffc65c 25%,#d05cff 55%,transparent 72%);filter:drop-shadow(0 0 18px #ffbd5c)}\n#arcHolo .battle-stage .hit-flash{position:absolute;z-index:4;inset:0;pointer-events:none;background:radial-gradient(circle at 75% 50%,#fff 0 1%,#ffdb8b99 2% 5%,transparent 22%);opacity:0}\n#arcHolo .battle-stage.from-right .hit-flash{background:radial-gradient(circle at 25% 50%,#fff 0 1%,#ffdb8b99 2% 5%,transparent 22%)}\n#arcHolo .battle-stage.fx-attack .hit-flash,#arcHolo .battle-stage.fx-skill .hit-flash{animation:flashHit .55s ease-out .55s 1}\n#arcHolo .battle-stage .clash{min-width:40px}\n@keyframes boltRight{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(270%,0) scale(1.7)}}\n@keyframes boltLeft{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(-270%,0) scale(1.7)}}\n@keyframes hitRight{0%,100%{transform:translateX(0)}40%{transform:translateX(25px) rotate(10deg) scale(.9)}}\n@keyframes hitLeft{0%,100%{transform:translateX(0)}40%{transform:translateX(-25px) rotate(-10deg) scale(.9)}}\n@keyframes spellCastRight{0%,100%{transform:translateX(0) scale(1)}40%{transform:translateX(12px) scale(1.2)}}\n@keyframes spellCastLeft{0%,100%{transform:translateX(0) scale(1)}40%{transform:translateX(-12px) scale(1.2)}}\n";document.head.appendChild(st);
const root=document.createElement('section');root.id='arcHolo';root.innerHTML=`
<h2>✦ PROJEÇÃO HOLOGRÁFICA · ARCANUM</h2><div class="hsub">Arena online 2×2 · quatro duelistas · duas alianças</div>
<div class="hstatus" id="hStatus">Entre em uma sala para materializar os combatentes.</div><div class="hturn" id="hTurn">Aguardando a abertura do portal</div><div class="action-banner" id="hActionBanner"><strong>CAMPO DE BATALHA</strong><small>As ações confirmadas aparecerão aqui para todos os duelistas.</small></div>
<div class="battle-stage" id="hStage"><div class="spell"></div><div class="fighters" id="hVisualA"></div><div class="clash">⚡</div><div class="fighters" id="hVisualB"></div></div>
<div class="hteams"><div class="hteam"><h3>✦ DUPLA A</h3><div class="hunits" id="hTeamA"></div></div><div class="hteam"><h3>✧ DUPLA B</h3><div class="hunits" id="hTeamB"></div></div></div>
<div class="hcontrols"><select id="hCard"><option value="0">Entidade 1</option><option value="1">Entidade 2</option><option value="2">Entidade 3</option></select><button class="primary" id="hSummon">✧ Invocar</button><select id="hTarget"></select><button id="hAttack">⚔ Atacar</button><button id="hPower">✦ Poder especial</button><button id="hGuard">🛡 Proteger dupla</button><button id="hEnd">Encerrar turno</button></div>
<div class="hlog" id="hLog">✦ O registro da batalha aparecerá aqui.</div>`;
const lobby=document.getElementById('arcOnlineLobby');if(lobby)lobby.insertAdjacentElement('afterend',root);else document.body.appendChild(root);
const $=id=>document.getElementById(id),api=()=>window.ArcanumOnline;let state=null,lastRoomId=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function unit(p,i,hp,me){const life=Math.max(0,Number(hp[i])||3000),active=p?.active,picks=(p?.deck||[]).map(c=>c.name).join(' · '),name=active?.name||(p?.name||p?.display_name||'Aguardando duelista'),detail=active?'ENTIDADE MANIFESTADA · ATQ '+active.atk+' / DEF '+active.def:(p?picks||'Escalação pendente':'Lugar livre');return '<div class="hunit '+(me?'hyou':'')+'"><div class="hsigil">'+(active?'✧':'◇')+'</div><b>'+esc(name)+'</b><small>'+esc(detail)+'</small><div class="hhp"><i style="width:'+Math.min(100,life/30)+'%"></i></div><small>♥ '+life+' PV '+(p?.guard?' · ESCUDO ATIVO':'')+'</small></div>';}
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
function renderStage(gs,ps,hp,seat){
 const stage=$('hStage'),action=gs.lastAction||{},last=(gs.log||[]).slice(-1)[0]||'';
 const fx=action.type==='skill'?'skill':action.type==='attack'?'attack':action.type==='summon'?'summon':action.type==='guard'?'guard':'';
 const fighter=(p,i)=>{const c=p?.active||p?.deck?.[0],name=c?.name||p?.name||p?.display_name||'Aguardando',style=entityStyle(name,c?.deck||''),classes=(i===seat?'mine ':'')+(action.seat===i+1?'caster ':'')+(action.targetSeat===i+1?'target ':'')+((hp[i]||0)<=0?'down':'');return '<div class="fighter '+classes+' style-'+style+'"><div class="avatar">'+(p?characterArt(p,i):'<svg viewBox="0 0 120 170"><circle cx="60" cy="65" r="32" fill="#24394a" stroke="#73dfff" stroke-dasharray="4 4"/><text x="60" y="75" text-anchor="middle" fill="#b9f4ff" font-size="32">?</text></svg>')+'</div><b>'+esc(name)+'</b><small>'+((hp[i]||0)>0?(p?.active?'⚔ '+(p.active.atk||0)+' ATQ':p?'Aguardando invocação':'Vaga livre'):'DERROTADO')+'</small><div class="title">'+esc(c?.deck||'')+'</div><small>POSIÇÃO '+(i+1)+' · '+Math.max(0,hp[i]||0)+' PV</small></div>';};
 $('hVisualA').innerHTML=[0,1].map(i=>fighter(ps[i],i)).join('');
 $('hVisualB').innerHTML=[2,3].map(i=>fighter(ps[i],i)).join('');
 const banner=$('hActionBanner');
 if(banner){const actor=action.actorName||'',entity=action.entityName||'',target=action.targetSeat?ps[action.targetSeat-1]?.name||'adversário':'',label=action.type==='attack'?'ATAQUE':action.type==='skill'?'PODER ESPECIAL':action.type==='summon'?'INVocAÇÃO':action.type==='guard'?'DEFESA':'AÇÃO';banner.innerHTML='<strong>'+(entity?esc(entity)+' · ':'')+label+'</strong><small>'+(actor?esc(actor)+' · ':'')+(target?'Alvo: '+esc(target)+' · ':'')+(action.damage?'DANO CONFIRMADO: '+action.damage+' · ':'')+esc(last)+'</small>';}
 if(action.eventId&&stage.dataset.action!==action.eventId){
  stage.dataset.action=action.eventId;
  const direction=Number(action.seat)<=2?'from-left':'from-right';
  stage.className='battle-stage'+(fx?' fx-'+fx:'')+' '+direction;
  stage.querySelectorAll('.projectile,.hit-flash').forEach(el=>el.remove());
  if(fx==='attack'||fx==='skill'){
   const bolt=document.createElement('div');bolt.className='projectile';stage.appendChild(bolt);
   const flash=document.createElement('div');flash.className='hit-flash';stage.appendChild(flash);
  }
  if(fx){void stage.offsetWidth;setTimeout(()=>{if(stage.dataset.action===action.eventId)stage.className='battle-stage';},1650);}
 }
}
function render(){const a=api();if(!a)return;const room=a.room,players=a.players||[],seat=a.seat;root.style.display=room?'block':'none';if(!room)return;const gs=state||room.game_state||{},ps=gs.players||[],waiting=room.status!=='playing'||!ps.length,slots=waiting?players.map(p=>({display_name:p.display_name,deck:[]})):ps,hp=gs.hp||[3000,3000,3000,3000];$('hTeamA').innerHTML=[0,1].map(i=>unit(slots[i],i,hp,seat===i)).join('');$('hTeamB').innerHTML=[2,3].map(i=>unit(slots[i],i,hp,seat===i)).join('');renderStage(gs,ps,hp,seat);const myTurn=!waiting&&seat!==null&&gs.turnSeat===seat+1&&gs.winner===null;$('hTurn').textContent=waiting?'Aguardando as quatro escalações e o início do duelo':gs.winner!==null?'🏆 Vitória da Dupla '+(gs.winner===0?'A':'B'):'RODADA '+(gs.round||1)+' · VEZ DA POSIÇÃO '+gs.turnSeat+(myTurn?' · SUA VEZ':'');$('hStatus').textContent=waiting?'Sala '+room.code+' · '+players.length+'/4 duelistas conectados. A projeção materializa quando a partida começar.':(myTurn?'Sua vez! Escolha uma ação holográfica.':'Combate em andamento · Sala '+room.code);const me=ps[seat]||null,deck=me?.deck||[];$('hCard').innerHTML=deck.map((c,i)=>'<option value="'+i+'">'+esc(c.name)+' · '+esc(c.deck)+'</option>').join('')||'<option value="0">Selecione suas cartas</option>';const foes=seat!==null&&seat<2?[3,4]:[1,2];$('hTarget').innerHTML=foes.filter(n=>(hp[n-1]||0)>0).map(n=>'<option value="'+n+'">Posição '+n+' · '+esc(ps[n-1]?.name||players[n-1]?.display_name||'Adversário')+'</option>').join('')||'<option value="0">Sem alvo disponível</option>';$('hSummon').disabled=!myTurn||!!me?.active||!deck.length;$('hAttack').disabled=!myTurn||!me?.active||!foes.some(n=>hp[n-1]>0);$('hPower').disabled=!myTurn||!me?.active||!!me?.skillUsed||!foes.some(n=>hp[n-1]>0);$('hGuard').disabled=!myTurn;$('hEnd').disabled=!myTurn;$('hCard').disabled=!myTurn||!!me?.active||!deck.length;$('hTarget').disabled=!myTurn||!foes.some(n=>hp[n-1]>0);$('hLog').innerHTML=(gs.log||[]).slice(-12).map(x=>'<p>✦ '+esc(x)+'</p>').join('')||'✦ A batalha ainda não começou.';}
async function send(payload){const a=api();if(!a?.room)throw Error('Entre em uma sala primeiro.');await a.sendAction(payload);}
$('hSummon').onclick=()=>send({type:'summon',cardIndex:Number($('hCard').value)}).catch(e=>$('hStatus').textContent=e.message);$('hAttack').onclick=()=>send({type:'attack',targetSeat:Number($('hTarget').value)}).catch(e=>$('hStatus').textContent=e.message);$('hPower').onclick=()=>send({type:'skill',targetSeat:Number($('hTarget').value)}).catch(e=>$('hStatus').textContent=e.message);$('hGuard').onclick=()=>send({type:'guard'}).catch(e=>$('hStatus').textContent=e.message);$('hEnd').onclick=()=>send({type:'end'}).catch(e=>$('hStatus').textContent=e.message);
function bind(){const a=api();if(!a)return false;a.onGameState(gs=>{if(gs){state=gs;render();}});if(a.room){if(a.room.id!==lastRoomId){lastRoomId=a.room.id;state=a.room.game_state||null;}render();}return true;}
const poll=setInterval(bind,700);window.addEventListener('beforeunload',()=>clearInterval(poll));
})();