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

/* Skin escolhido: YGO Omega — arena sci-fi azul, sem hologramas abstratos */
const omegaSkin = `
body{background:radial-gradient(ellipse at 50% 0%,#153b59 0,#081421 48%,#050a12 100%)!important;color:#eaf7ff!important}
.duel-mat{border:1px solid #39b9dc!important;border-radius:10px!important;background:linear-gradient(145deg,#102c43,#071522 55%,#0b2032)!important;box-shadow:inset 0 0 50px #06101c,0 0 24px #1c9dc744!important}
.duel-mat .mat-team{border:1px solid #287b9b!important;border-radius:5px!important;background:linear-gradient(135deg,#102b40ed,#091827f5)!important}
.duel-mat .enemy-team{border-color:#b44d70!important;background:linear-gradient(135deg,#351b35ed,#171626f5)!important}
.duel-mat .ally-team{border-color:#26a8bd!important;background:linear-gradient(135deg,#103849ed,#091827f5)!important}
.duel-mat .mat-heading{color:#8feaff!important;font:700 13px system-ui!important;letter-spacing:.12em!important;text-transform:uppercase}
.duel-mat .enemy-team .mat-heading{color:#ff9db7!important}
.duel-mat .mat-player{background:#071522cc!important;border:1px solid #347a95!important;border-radius:4px!important}
.duel-mat .mat-player>span{color:#8fb9ce!important}
.duel-mat .mat-slot{border:1px solid #3c88a5!important;border-radius:3px!important;background:linear-gradient(145deg,#153b54aa,#091827dd)!important;box-shadow:inset 0 0 12px #3abce51c!important}
.duel-mat .monster-row .mat-slot{border-color:#4ca6c3!important;background:linear-gradient(145deg,#16465fbb,#0b2032ee)!important}
.duel-mat .support-row .mat-slot{border-color:#35758e!important;background:linear-gradient(145deg,#102f42,#091827)!important;color:#8bd5e8!important}
.duel-mat .mat-center{color:#8feaff!important;border-block:1px solid #3184a2!important;font:800 12px system-ui!important;letter-spacing:.3em!important;text-shadow:0 0 12px #36c5ed88!important}
.duel-mat .mat-pile{border:1px solid #397f99!important;border-radius:3px!important;background:linear-gradient(145deg,#15374c,#091827)!important;color:#a8d7e8!important}
.duel-mat .fighter{border:1px solid #6bc7e4!important;border-radius:3px!important;background:linear-gradient(160deg,#174766,#0a1c30 80%)!important;box-shadow:inset 0 0 18px #3bbce533!important}
.duel-mat .fighter strong{color:#f2fbff!important;text-shadow:0 1px 5px #000!important}
.duel-mat .fighter small{color:#b9d8e8!important}
.duel-mat .fighter .statline span{background:#071522!important;border:1px solid #3986a2!important;color:#9beaff!important}
#arcDuelFeed{border:1px solid #2886a5!important;border-radius:5px!important;background:linear-gradient(100deg,#0b2132,#07111e)!important;color:#e8f8ff!important;box-shadow:inset 0 0 20px #06101c!important}
#arcDuelFeed strong{color:#80e7ff!important;font:800 12px system-ui!important;letter-spacing:.15em}
.duel-mat .mat-slot.arc-summon{animation:omegaSummon .7s ease-out!important}
.duel-mat .mat-slot.arc-hit{animation:omegaImpact .62s ease-out!important}
@keyframes omegaSummon{0%{transform:translateY(-32px) scale(.8);filter:brightness(2.4);box-shadow:0 0 30px #51e6ff}65%{transform:translateY(3px) scale(1.04);filter:brightness(1.7)}100%{transform:none;filter:none}}
@keyframes omegaImpact{0%,100%{transform:translateX(0);filter:none}18%{transform:translateX(-9px);filter:brightness(2.5) saturate(2)}38%{transform:translateX(9px)}58%{transform:translateX(-5px);filter:brightness(1.8)}}
@media(max-width:600px){.duel-mat .mat-heading{font-size:10px!important}.duel-mat .mat-slot{min-height:84px!important}.duel-mat .fighter .portrait{height:48px!important}}
`;
style.textContent += omegaSkin;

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
})();