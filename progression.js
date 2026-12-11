/* ARCANUM — painel persistente de coleção, campanha, fusão e invocação */
(()=> {
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 #arcProgress{position:fixed;right:12px;top:12px;z-index:9997;width:min(350px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#171120;border:1px solid #d8b46b;border-radius:15px;padding:12px;color:#f5edf8;box-shadow:0 12px 40px #000b;font:13px system-ui}
 #arcProgress header{display:flex;justify-content:space-between;align-items:center;color:#f4d99f;font:18px Georgia}
 #arcProgress button{font:inherit;font-size:11px;padding:6px 9px;margin:3px;background:#30233d;color:#fff;border:1px solid #665274;border-radius:8px}
 #arcProgress .arc-progress-status{font-size:11px;color:#b9aabd;margin:8px 0}
 #arcProgress .arc-progress-section{border-top:1px solid #493852;margin-top:9px;padding-top:8px}
 #arcProgress .arc-progress-section h4{margin:0 0 7px;color:#f4d99f;font:15px Georgia}
 #arcProgress .arc-progress-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 #arcProgress .arc-progress-card{background:#100c17;border:1px solid #493852;border-radius:8px;padding:7px;min-width:0}
 #arcProgress .arc-progress-card b{display:block;color:#f4d99f;overflow-wrap:anywhere}
 #arcProgress .arc-progress-card small{display:block;color:#b9aabd;font-size:10px}
 #arcProgress .arc-progress-actions{display:flex;gap:4px;flex-wrap:wrap}
 #arcProgress.arc-progress-collapsed{width:auto;max-height:none}
 #arcProgress.arc-progress-collapsed #arcProgressBody{display:none}
 `;
 document.head.appendChild(style);
 const panel=document.createElement('section');panel.id='arcProgress';panel.className='arc-progress-collapsed';
 panel.innerHTML=`<header><span>✦ GRIMÓRIO PERSISTENTE</span><button id="arcProgressToggle">+</button></header>
 <div id="arcProgressBody">
 <div class="arc-progress-status" id="arcProgressStatus">Conecte-se à conta e configure as migrações para carregar sua coleção.</div>
 <div class="arc-progress-section"><h4>Moedas</h4><div id="arcProgressWallet">—</div></div>
 <div class="arc-progress-section"><h4>Minha coleção</h4><div class="arc-progress-grid" id="arcProgressCards"></div></div>
 <div class="arc-progress-section"><h4>Campanha</h4><div id="arcProgressMissions"></div></div>
 <div class="arc-progress-section"><h4>Fusões</h4><div id="arcProgressFusions"></div></div>
 <div class="arc-progress-section"><h4>Invocações especiais</h4><div id="arcProgressSummons"></div></div>
 </div>`;
 document.body.appendChild(panel);
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const status=s=>$('arcProgressStatus').textContent=s;
 let client=null,user=null,busy=false;
 $('arcProgressToggle').onclick=()=>{panel.classList.toggle('arc-progress-collapsed');$('arcProgressToggle').textContent=panel.classList.contains('arc-progress-collapsed')?'+':'−';if(!panel.classList.contains('arc-progress-collapsed'))refresh();};
 function sectionRows(rows,kind){
  if(!rows?.length)return '<small>Nenhum registro disponível.</small>';
  return rows.map(r=>{
   if(kind==='mission'){const done=(r.progress||0)>=(r.goal||1),claimed=!!r.claimed_at;return '<div class="arc-progress-card"><b>'+esc(r.title)+'</b><small>'+esc(r.description)+'</small><small>Progresso: '+(r.progress||0)+' / '+r.goal+' · '+r.reward_coins+' moedas</small>'+(r.reward_card_code?'<small>Recompensa: '+esc(r.reward_card_code)+'</small>':'')+(done&&!claimed?'<button data-claim="'+esc(r.id)+'">Resgatar</button>':claimed?'<small>✓ Resgatada</small>':'')+'</div>'; }
   const ingredients=(r.ingredients||[]).map(x=>(x.copies||1)+'× '+x.card_code).join(' + ');
   return '<div class="arc-progress-card"><b>'+esc(r.name)+'</b><small>'+esc(ingredients)+'</small><small>Recebe: '+esc(r.result_card_code)+(kind==='summon'?' · recarga '+r.cooldown_hours+'h':'')+'</small><button data-'+kind+'="'+esc(r.id)+'">'+(kind==='fusion'?'Fundir':'Invocar')+'</button></div>';
  }).join('');
 }
 async function refresh(){
  if(!client)return;
  const {data:auth}=await client.auth.getUser();user=auth?.user||null;
  if(!user){status('Faça login no ARCANUM para acessar a coleção permanente.');return;}
  if(busy)return;busy=true;
  try{
   const [cards,catalog,missions,defs,fusions,summons,wallet,cooldowns]=await Promise.all([
    client.from('player_cards').select('card_code,deck_type,level,xp,copies').eq('player_id',user.id).order('card_code'),
    client.from('arcanum_card_catalog').select('card_code,card_name'),
    client.from('arcanum_player_missions').select('mission_id,progress,claimed_at').eq('player_id',user.id),
    client.from('arcanum_campaign_missions').select('id,title,description,goal,reward_coins,reward_card_code').eq('enabled',true),
    client.from('arcanum_fusion_recipes').select('id,name,ingredients,result_card_code').eq('enabled',true),
    client.from('arcanum_summon_recipes').select('id,name,ingredients,result_card_code,cooldown_hours').eq('enabled',true),
    client.from('arcanum_wallets').select('coins').eq('player_id',user.id).maybeSingle(),
    client.from('arcanum_summon_cooldowns').select('recipe_id,ready_at').eq('player_id',user.id)
   ]);
   const firstError=[cards,catalog,missions,defs,fusions,summons,wallet,cooldowns].find(x=>x.error);
   if(firstError)throw firstError.error;
   const names=new Map((catalog.data||[]).map(x=>[x.card_code,x.card_name]));
   const owned=cards.data||[],prog=new Map((missions.data||[]).map(x=>[x.mission_id,x]));
   $('arcProgressWallet').textContent=String(wallet.data?.coins||0)+' moedas';
   $('arcProgressCards').innerHTML=owned.length?owned.map(c=>'<div class="arc-progress-card"><b>'+esc(names.get(c.card_code)||c.card_code)+'</b><small>'+esc(c.deck_type)+' · nível '+c.level+' · XP '+c.xp+'</small><small>Cópias: '+c.copies+'</small></div>').join(''):'<small>Você ainda não capturou cartas permanentemente. Complete missões quando a campanha estiver ativa.</small>';
   $('arcProgressMissions').innerHTML=sectionRows((defs.data||[]).map(d=>({...d,...(prog.get(d.id)||{progress:0,claimed_at:null})})),'mission');
   $('arcProgressFusions').innerHTML=sectionRows(fusions.data||[],'fusion');
   const cd=new Map((cooldowns.data||[]).map(x=>[x.recipe_id,x.ready_at]));
   $('arcProgressSummons').innerHTML=(summons.data||[]).map(r=>{const ready=cd.get(r.id),blocked=ready&&new Date(ready)>new Date();return '<div class="arc-progress-card"><b>'+esc(r.name)+'</b><small>'+esc((r.ingredients||[]).map(x=>(x.copies||1)+'× '+x.card_code).join(' + '))+'</small><small>Recebe: '+esc(r.result_card_code)+' · recarga '+r.cooldown_hours+'h</small>'+(blocked?'<small>Disponível em '+new Date(ready).toLocaleString()+'</small>':'<button data-summon="'+esc(r.id)+'">Invocar</button>')+'</div>';}).join('')||'<small>Nenhuma invocação cadastrada.</small>';
   status('Dados carregados do servidor. Cartas, moedas e recompensas são persistentes na conta.');
  }catch(e){status('Backend ainda não está pronto: '+(e.message||'verifique as migrações SQL.'));}
  finally{busy=false;}
 }
 panel.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  const op=b.dataset.claim?'arcanum_claim_campaign_mission':b.dataset.fusion?'arcanum_fuse_cards':b.dataset.summon?'arcanum_special_summon':null;
  const id=b.dataset.claim||b.dataset.fusion||b.dataset.summon;if(!op||!id)return;
  if(!client||!user){status('Faça login primeiro.');return;}
  b.disabled=true;status('Processando no servidor…');
  const {data,error}=await client.rpc(op,op==='arcanum_claim_campaign_mission'?{p_mission_id:id}:{p_recipe_id:id});
  if(error){status(error.message);b.disabled=false;return;}
  status('Operação concluída e salva na conta.');await refresh();
 });
 function init(){
  client=window.arcanumSupabase;
  if(!client){status('Aguardando configuração do Supabase.');return;}
  client.auth.onAuthStateChange(()=>refresh());
  refresh();
 }
 init();
})();
