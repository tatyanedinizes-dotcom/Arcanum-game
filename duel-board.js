(()=>{'use strict';
const css=`
/* ARCANUM — duelo em tabuleiro legível */
#arenaStage{display:none!important}
.duel-mat{display:grid!important;gap:8px!important;margin:14px 0!important;padding:12px!important;border:2px solid #9a7946!important;border-radius:16px!important;background:radial-gradient(ellipse at 50% 50%,#26364a 0,#111a2b 62%,#090d18 100%)!important;box-shadow:inset 0 0 35px #000b,0 12px 30px #0008!important}
.duel-mat .mat-team{padding:10px!important;border:1px solid #92784e!important;border-radius:12px!important;background:linear-gradient(145deg,#19283bdf,#0d1421ee)!important;min-width:0}
.duel-mat .enemy-team{border-color:#9c5364!important;background:linear-gradient(145deg,#351b2cdd,#111321ee)!important}
.duel-mat .ally-team{border-color:#438f9d!important}
.duel-mat .mat-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#f5d99e;font: bold 13px Georgia}
.duel-mat .mat-player{margin-top:8px;padding:8px;border-radius:9px;background:#080e19aa;border:1px solid #ffffff1c}
.duel-mat .mat-player>span{display:block;color:#b9c9d8;font-size:10px;letter-spacing:.08em;text-transform:uppercase;margin:4px 0}
.duel-mat .zone-row{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important;margin:6px 0 10px!important}
.duel-mat .mat-slot{min-width:0;min-height:110px!important;padding:4px!important;border:1px solid #8e9ba866!important;border-radius:8px!important;background:linear-gradient(145deg,#243348aa,#101827cc)!important;display:flex;align-items:stretch;justify-content:center;overflow:hidden}
.duel-mat .mat-slot:empty:after{content:'ZONA';color:#718096;font-size:9px;align-self:center}
.duel-mat .empty-mat-zone{width:100%;min-height:100px!important;border:1px dashed #9aa8b966!important;background:#111b2b99!important;color:#c7d2df!important;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:22px}
.duel-mat .empty-mat-zone small{font-size:9px}
.duel-mat .fighter{width:100%!important;min-height:100px!important;height:100%!important;padding:4px!important;border-radius:6px!important;display:flex!important;justify-content:flex-end!important}
.duel-mat .fighter .portrait{height:64px!important;max-width:100%!important;object-fit:contain!important}
.duel-mat .fighter strong,.duel-mat .fighter b{font-size:10px!important;line-height:1.15!important}
.duel-mat .fighter small{font-size:8px!important;line-height:1.15!important}
.duel-mat .fighter .statline{gap:3px!important;flex-wrap:wrap!important;justify-content:center}
.duel-mat .fighter .statline span{font-size:8px!important;padding:2px 3px!important}
.duel-mat .support-slot{min-height:42px!important;align-items:center;color:#8fa1b5;font-size:9px}
.duel-mat .mat-sidezones{display:flex;gap:5px;justify-content:flex-end}
.duel-mat .mat-pile{font-size:8px;padding:5px 7px;border:1px solid #63758a;border-radius:5px;color:#aab8c8}
.duel-mat .mat-center{text-align:center;padding:8px;color:#f3d49a;font: bold 12px Georgia;letter-spacing:.12em;border-block:1px solid #a68a55}
#arcDuelFeed{border:1px solid #8d744c;border-radius:12px;background:#080d17;color:#e8edf5;padding:11px;margin:10px 0;min-height:70px}
#arcDuelFeed strong{color:#f5d99e;font: bold 13px Georgia}
#arcDuelFeed p{margin:5px 0 0;font-size:12px;line-height:1.4}
.duel-mat .mat-slot.arc-summon{animation:arcSummon .65s ease-out}
.duel-mat .mat-slot.arc-hit{animation:arcHit .65s ease-out}
@keyframes arcSummon{0%{transform:translateY(-28px) scale(.75);filter:brightness(2)}65%{transform:translateY(4px) scale(1.05);filter:brightness(1.5)}100%{transform:none;filter:none}}
@keyframes arcHit{0%,100%{transform:translateX(0);filter:none}20%{transform:translateX(-8px);filter:brightness(2) sepia(1) saturate(4)}45%{transform:translateX(8px)}70%{transform:translateX(-4px);filter:brightness(1.6)}}
@media(max-width:600px){
 .duel-mat{padding:6px!important;gap:6px!important}
 .duel-mat .mat-team{padding:6px!important}
 .duel-mat .mat-player{padding:4px!important}
 .duel-mat .zone-row{gap:3px!important}
 .duel-mat .mat-slot{min-height:83px!important;padding:2px!important}
 .duel-mat .fighter{min-height:78px!important;padding:2px!important}
 .duel-mat .fighter .portrait{height:45px!important}
 .duel-mat .fighter strong,.duel-mat .fighter b{font-size:8px!important}
 .duel-mat .fighter small{font-size:7px!important}
 .duel-mat .mat-heading{font-size:11px}
}
`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

/* REFERÊNCIA 1 — estrutura de duelo clássica, reinterpretada na identidade sombria ARCANUM */
const arcanumDuelingbookSkin = `
body{background:radial-gradient(ellipse at 50% -18%,#38243d 0,#17101e 44%,#09070e 100%)!important;color:#f5edf8!important}
.duel-mat{position:relative!important;display:flex!important;flex-direction:column!important;gap:8px!important;padding:12px!important;border:2px solid #8e7048!important;border-radius:12px!important;background:linear-gradient(145deg,#17271f,#0b1713 55%,#11101a)!important;box-shadow:inset 0 0 38px #000b,0 12px 32px #0009!important;overflow:hidden!important}
.duel-mat:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#ffffff04 0 1px,transparent 1px 5px),radial-gradient(ellipse at 50% 50%,#b5a06a0c,transparent 70%)}
.duel-mat .mat-team{position:relative!important;z-index:1;padding:9px!important;border:1px solid #667b5d!important;border-radius:7px!important;background:linear-gradient(145deg,#1d3429ed,#14251dee)!important;min-width:0!important}
.duel-mat .enemy-team{border-color:#9b5b67!important;background:linear-gradient(145deg,#34202bed,#211722f5)!important}
.duel-mat .ally-team{border-color:#9a8052!important;background:linear-gradient(145deg,#263226ed,#171d19f5)!important}
.duel-mat .mat-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin-bottom:7px!important;color:#e8c98c!important;font:700 12px Georgia!important;letter-spacing:.1em!important}
.duel-mat .enemy-team .mat-heading{color:#eaa0a8!important}
.duel-mat .mat-player{position:relative!important;margin-top:7px!important;padding:7px!important;border:1px solid #75866a88!important;border-radius:5px!important;background:#0d1712bb!important;min-width:0!important}
.duel-mat .mat-player>span{display:block!important;color:#c3b69b!important;font-size:9px!important;letter-spacing:.1em!important;text-transform:uppercase!important;margin:4px 0!important}
.duel-mat .zone-row{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important;margin:6px 0 9px!important;min-width:0!important}
.duel-mat .mat-slot{position:relative!important;min-width:0!important;min-height:116px!important;aspect-ratio:5/7!important;padding:4px!important;border:1px solid #87977a!important;border-radius:4px!important;background:linear-gradient(145deg,#263d30dd,#15271fdd)!important;display:flex!important;align-items:stretch!important;justify-content:center!important;overflow:hidden!important;box-shadow:inset 0 0 12px #0008!important}
.duel-mat .monster-row .mat-slot{border-color:#b29a6c!important;background:linear-gradient(145deg,#344333,#1c2b21)!important}
.duel-mat .support-row .mat-slot{min-height:56px!important;aspect-ratio:5/2!important;border-style:dashed!important;border-color:#788b7c!important;background:linear-gradient(145deg,#1d3028,#12221c)!important;color:#d0c3a6!important;font-size:9px!important}
.duel-mat .mat-slot:empty:after{content:"ZONA LIVRE";color:#91a18e;font:8px system-ui;letter-spacing:.08em;align-self:center;text-align:center}
.duel-mat .empty-mat-zone{width:100%!important;min-height:100px!important;border:1px dashed #9aa8b966!important;background:#111b2b99!important;color:#c7d2df!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;font-size:19px!important}
.duel-mat .empty-mat-zone small{font-size:8px!important}
.duel-mat .fighter{width:100%!important;min-width:0!important;min-height:100px!important;height:100%!important;padding:4px!important;border:1px solid #c5a36d!important;border-radius:3px!important;background:linear-gradient(160deg,#49334f,#19121f)!important;display:flex!important;justify-content:flex-end!important}
.duel-mat .fighter .portrait{height:68px!important;max-width:100%!important;object-fit:contain!important}
.duel-mat .fighter strong,.duel-mat .fighter b{font-size:9px!important;line-height:1.15!important;color:#ffe4a9!important}
.duel-mat .fighter small{font-size:8px!important;line-height:1.15!important;color:#e4d4c2!important}
.duel-mat .fighter .statline{gap:2px!important;flex-wrap:wrap!important;justify-content:center!important}
.duel-mat .fighter .statline span{font-size:8px!important;padding:2px 3px!important;background:#100b18!important;border:1px solid #806347!important;color:#f5d99e!important}
.duel-mat .mat-center{position:relative!important;z-index:1;text-align:center!important;padding:8px 4px!important;color:#e3c17e!important;font:700 11px Georgia!important;letter-spacing:.2em!important;border-block:1px solid #92774c!important;text-shadow:0 0 12px #d8b46b55!important}
.duel-mat .mat-sidezones{display:flex!important;gap:5px!important;justify-content:flex-end!important;flex-wrap:wrap!important}
.duel-mat .mat-pile{min-width:55px!important;font-size:8px!important;padding:5px 7px!important;border:1px solid #79694e!important;border-radius:4px!important;color:#d7c6a5!important;background:#171b17!important}
#arcDuelFeed{border:1px solid #8d744c!important;border-radius:8px!important;background:linear-gradient(110deg,#17101f,#0b0a10)!important;color:#e8edf5!important;padding:11px!important;margin:10px 0!important;min-height:70px!important;box-shadow:inset 0 0 20px #0008!important}
#arcDuelFeed strong{color:#f5d99e!important;font:700 12px Georgia!important;letter-spacing:.1em!important}
#arcDuelFeed p{margin:5px 0 0!important;font-size:12px!important;line-height:1.4!important}

/* Mão e controles como área fixa de decisão do duelista */
#hand{display:flex!important;flex-wrap:nowrap!important;gap:9px!important;overflow-x:auto!important;overflow-y:hidden!important;padding:8px 4px 12px!important;scroll-snap-type:x proximity!important;-webkit-overflow-scrolling:touch!important}
#hand>button{flex:0 0 142px!important;min-width:142px!important;max-width:142px!important;padding:5px!important;border:1px solid #8e7048!important;border-radius:7px!important;background:linear-gradient(155deg,#30233a,#120e18)!important;scroll-snap-align:start!important;white-space:normal!important}
#hand>button.sel{outline:2px solid #e4c27e!important;box-shadow:0 0 18px #d8b46b66!important;transform:translateY(-4px)!important}
#hand .card{min-height:208px!important;width:100%!important;border-radius:4px!important}
.panel:has(#hand){border-color:#806347!important;background:linear-gradient(145deg,#21182b,#100c16)!important}
.panel:has(#hand)>.actions{display:flex!important;gap:7px!important;flex-wrap:wrap!important}
.panel:has(#hand)>.actions button{border-radius:6px!important;border-color:#806347!important;background:linear-gradient(145deg,#30233d,#17111f)!important;font-size:12px!important}
.panel:has(#hand)>.actions button.danger{border-color:#a04d5d!important;background:linear-gradient(145deg,#512532,#25121b)!important}
.panel:has(#hand)>.actions button.primary{border-color:#c49b58!important;background:linear-gradient(145deg,#6e5030,#302017)!important}
@media(max-width:600px){#hand>button{flex-basis:128px!important;min-width:128px!important;max-width:128px!important}#hand .card{min-height:190px!important}}

.duel-mat .mat-slot.arc-summon{animation:arcSummon .65s ease-out!important}
.duel-mat .mat-slot.arc-hit{animation:arcHit .65s ease-out!important}
@keyframes arcSummon{0%{transform:translateY(-28px) scale(.75);filter:brightness(2)}65%{transform:translateY(4px) scale(1.05);filter:brightness(1.5)}100%{transform:none;filter:none}}
@keyframes arcHit{0%,100%{transform:translateX(0);filter:none}20%{transform:translateX(-8px);filter:brightness(2) sepia(1) saturate(4)}45%{transform:translateX(8px)}70%{transform:translateX(-4px);filter:brightness(1.6)}}
@media(max-width:600px){
 .duel-mat{padding:5px!important;gap:6px!important}
 .duel-mat .mat-team{padding:5px!important}
 .duel-mat .mat-player{padding:4px!important}
 .duel-mat .zone-row{gap:3px!important}
 .duel-mat .mat-slot{min-height:78px!important;padding:2px!important}
 .duel-mat .support-row .mat-slot{min-height:39px!important}
 .duel-mat .fighter{min-height:74px!important;padding:2px!important}
 .duel-mat .fighter .portrait{height:44px!important}
 .duel-mat .fighter strong,.duel-mat .fighter b{font-size:7px!important}
 .duel-mat .fighter small{font-size:6px!important}
 .duel-mat .mat-heading{font-size:10px!important}
 .duel-mat .mat-pile{min-width:0!important;padding:4px!important;font-size:7px!important}
}
`;
style.textContent += arcanumDuelingbookSkin;

const board=document.querySelector('.duel-mat'),stage=document.getElementById('arenaStage');
if(!board)return;
if(stage)board.parentNode.insertBefore(board,stage);
const feed=document.createElement('section');feed.id='arcDuelFeed';feed.innerHTML='<strong>⚔ REGISTRO DO COMBATE</strong><p>O campo está pronto. Invoque uma entidade para começar.</p>';
board.insertAdjacentElement('afterend',feed);
const fields=[['pfield','SEU CAMPO'],['cfield','CAMPO DO ORÁCULO']];
const seen=new Map();
function nameIn(slot){return slot.querySelector('strong,b')?.textContent?.trim()||slot.innerText.trim().split('\n')[0]||'Entidade';}
function announce(title,detail){feed.innerHTML='<strong>⚔ '+title+'</strong><p>'+detail+'</p>';}
function watchField(id,label){
 const el=document.getElementById(id);if(!el)return;
 const snapshot=()=>Array.from(el.children).map(n=>n.innerText.trim()).join('|');
 seen.set(id,snapshot());
 new MutationObserver(()=>{
  const before=seen.get(id)||'',after=snapshot();if(before===after)return;seen.set(id,after);
  const old=before.split('|'),now=after.split('|');
  let changed=-1;for(let i=0;i<Math.max(old.length,now.length);i++)if(old[i]!==now[i]){changed=i;break;}
  if(changed<0)return;
  const slot=el.children[changed];if(!slot)return;
  slot.classList.remove('arc-summon','arc-hit');void slot.offsetWidth;
  const added=now[changed]&&!old[changed];
  slot.classList.add(added?'arc-summon':'arc-hit');
  if(added){const n=nameIn(slot);announce(label+' · INVOCAÇÃO',n+' entrou na zona '+(changed+1)+'.');}
  else if(old[changed]&&!now[changed])announce(label+' · CAMPO ALTERADO','A entidade da zona '+(changed+1)+' saiu do campo.');
  else announce(label+' · COMBATE','A zona '+(changed+1)+' foi atualizada. Confira os pontos ATQ/DEF da carta.');
 });
}
fields.forEach(([id,label])=>watchField(id,label));
const log=document.getElementById('log');
if(log)new MutationObserver(()=>{
 const line=log.lastElementChild?.textContent?.replace(/^›\s*/,'').trim();if(!line)return;
 const short=line.length>150?line.slice(0,147)+'…':line;
 // Mantém a fala da partida objetiva, sem substituir regras ou resultados do motor.
 if(/dano|atac|golpe|destr|defendeu|invoc|poder|habilidade|turno/i.test(short))announce('AÇÃO RESOLVIDA',short);
}).observe(log,{childList:true});

/* CORREÇÃO DE SELEÇÃO: não restaurar automaticamente as três primeiras cartas.
   Antes, ao esvaziar a equipe, renderTeamPicks() preenchia novamente as três
   primeiras e impedia montar uma equipe diferente do zero. */
const arcOriginalTeamPicks = renderTeamPicks;
renderTeamPicks = function(){
 const list = source[chosen] || [];
 const host = el('teamPicks');
 if(!host) return;
 host.innerHTML = list.map(c =>
  '<div class="team-pick '+(selectedTeam.includes(c[0])?'active':'')+'">'+
  portrait(c[0])+'<b>'+escapeHtml(c[0])+'</b>'+
  '<small>ATQ '+c[3]+' · DEF '+c[4]+'</small>'+
  '<button type="button" data-team="'+escapeHtml(c[0])+'">'+
  (selectedTeam.includes(c[0])?'✓ Na equipe':'Adicionar')+'</button></div>'
 ).join('');
 host.querySelectorAll('button[data-team]').forEach(button=>{
  button.addEventListener('click',event=>{
   event.preventDefault();
   const name=button.dataset.team;
   if(selectedTeam.includes(name)) selectedTeam=selectedTeam.filter(x=>x!==name);
   else if(selectedTeam.length<3) selectedTeam.push(name);
   renderTeamPicks();
  });
 });
 const count=selectedTeam.length;
 const ready=count===3;
 const counter=el('teamCounter'); if(counter) counter.textContent=count+' de 3 escolhidas';
 const startButton=el('start'); if(startButton) startButton.disabled=!ready;
 const entryReady=el('entryReady'); if(entryReady) entryReady.textContent=ready?'Equipe pronta para o combate':'Escolha mais '+(3-count)+' entidade(s)';
 const summary=el('entrySummary'); if(summary) summary.textContent=count+' de 3 selecionadas · '+chosen;
};

})();