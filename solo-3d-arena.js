(()=>{'use strict';
const css=`
#arenaStage{position:relative;min-height:470px!important;overflow:hidden!important;isolation:isolate;background:radial-gradient(ellipse at 50% 35%,#29304d,#090b18 70%)!important;border:1px solid #9a7a48!important;border-radius:20px!important;box-shadow:0 18px 50px #0009,inset 0 0 60px #7c54b533}
#arenaStage .arcanum-duel-world{position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block}
#arenaStage .stage-topline,#arenaStage .stage-combatants,#arenaStage #stageStatus{position:relative;z-index:2}
#arenaStage .stage-topline{background:linear-gradient(90deg,#090b18dd,#20152ddd,#090b18dd);padding:10px 14px;border-bottom:1px solid #b88d4b88}
#arenaStage .stage-combatants{position:absolute;left:0;right:0;bottom:42px;display:grid;grid-template-columns:1fr 44px 1fr;align-items:end;gap:8px;padding:0 12px;pointer-events:none}
#arenaStage .stage-unit{background:linear-gradient(0deg,#070914ed,#11182caa,transparent)!important;border:0!important;box-shadow:none!important;min-height:125px;padding:72px 5px 8px!important;text-align:center!important}
#arenaStage .stage-unit .holo-projection{display:none!important}
#arenaStage .stage-unit b{font: bold 15px Georgia!important;color:#ffe0a0!important;text-shadow:0 2px 6px #000}
#arenaStage .stage-unit small{color:#e5e2f5!important;text-shadow:0 2px 5px #000}
#arenaStage .stage-vs{font:26px Georgia;color:#ffdf9a;text-shadow:0 0 18px #ffae47;align-self:center}
#arenaStage #stageStatus{margin:0!important;padding:9px 12px;background:#070914df;border-top:1px solid #94774788;color:#f0e2c6;font-size:12px}
#arenaStage .stage-topline span{color:#9deaff}
@media(max-width:600px){#arenaStage{min-height:390px!important}#arenaStage .stage-combatants{bottom:42px;grid-template-columns:1fr 28px 1fr;padding:0 4px}#arenaStage .stage-unit{padding-top:55px!important;min-height:105px}#arenaStage .stage-unit b{font-size:11px!important}#arenaStage .stage-vs{font-size:19px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const stage=document.getElementById('arenaStage');if(!stage)return;
let THREE,renderer,scene,camera,actors=[],clock=0,attackAt=0,attackSide=0,prevText='',raf=0,observer;
const mats={gold:0xe6bf70,blue:0x42c8ff,red:0xff674f,violet:0xa78bfa};
const mat=(c,m=.25,r=.45,e=0)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e,emissiveIntensity:e?.32:0});
function add(g,m,p,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function fighter(side){
 const root=new THREE.Group(),metal=mat(side?0x382344:0x243b52,.72,.28),cloth=mat(side?0x9a3e68:0x3c9ec4,.4,.32,side?0x421027:0x0b3854),skin=mat(0xc99579),gold=mat(mats.gold,.8,.2,0x684315),dark=mat(0x171421,.2);
 add(new THREE.CylinderGeometry(.42,.55,.92,12),metal,root,0,1.35,0);
 add(new THREE.SphereGeometry(.27,20,16),skin,root,0,2.1,0);
 add(new THREE.SphereGeometry(.29,20,12,0,Math.PI*2,0,Math.PI*.52),dark,root,0,2.2,0);
 for(const x of [-.105,.105])add(new THREE.SphereGeometry(.035,8,8),mat(side?0xff7ac4:0x8ff4ff,.2,.1,0x55ccff),root,x,2.12,.25);
 const cape=add(new THREE.ConeGeometry(.68,1.45,9,1,true),cloth,root,0,1.08,-.28);cape.rotation.x=Math.PI;
 const limbs=[];
 for(const x of [-.22,.22]){const leg=new THREE.Group();leg.position.set(x,.92,0);root.add(leg);add(new THREE.CylinderGeometry(.14,.11,.62,9),dark,leg,0,-.3,0);add(new THREE.BoxGeometry(.27,.15,.4),gold,leg,0,-.62,.12);limbs.push(leg);}
 const arms=[];
 for(const x of [-.43,.43]){const arm=new THREE.Group();arm.position.set(x,1.72,0);root.add(arm);add(new THREE.CylinderGeometry(.12,.1,.65,9),skin,arm,0,-.3,0);add(new THREE.SphereGeometry(.14,10,8),gold,arm,0,-.64,.02);arms.push(arm);}
 // shoulder plates, chest sigil, crown/horns and weapon
 for(const x of [-.42,.42]){const pa=add(new THREE.SphereGeometry(.23,12,8),gold,root,x,1.7,0);pa.scale.set(1,.7,1);}
 add(new THREE.OctahedronGeometry(.17),gold,root,0,1.45,.42);
 for(let k=0;k<5;k++){const spike=add(new THREE.ConeGeometry(.045,.22,6),gold,root,(k-2)*.12,2.48-Math.abs(k-2)*.035,0);}
 const blade=add(new THREE.CylinderGeometry(.025,.055,1.05,8),gold,root,.72,1.48,.08);blade.rotation.z=-.22;
 const tip=add(new THREE.ConeGeometry(.09,.28,8),mat(0xdffaff,.4,.1,0x66ccff),root,.84,2.12,.08);tip.rotation.z=-.22;
 const ring=add(new THREE.TorusGeometry(.8,.025,8,64),mat(side?0xff6ba5:0x61dfff,.5,.2,side?0x7d1749:0x0d608b),root,0,.07,0);ring.rotation.x=Math.PI/2;
 const halo=add(new THREE.TorusGeometry(.42,.035,8,32),gold,root,0,2.58,0);halo.rotation.x=Math.PI/2;
 root.userData={arms,limbs,cape,ring,baseX:side?2.1:-2.1,side};root.position.x=root.userData.baseX;return root;
}
function build(){
 scene=new THREE.Scene();scene.fog=new THREE.Fog(0x0b1020,12,28);
 camera=new THREE.PerspectiveCamera(38,1,.1,80);camera.position.set(0,5.4,14.5);camera.lookAt(0,1,0);
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.domElement.className='arcanum-duel-world';renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;stage.prepend(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xb7d8ff,0x24102e,2));
 const key=new THREE.DirectionalLight(0xffdfb1,3.3);key.position.set(-4,8,7);scene.add(key);
 for(const [color,x] of [[0x38caff,-4],[0xff548e,4]]){const l=new THREE.PointLight(color,30,15);l.position.set(x,4,1);scene.add(l);}
 add(new THREE.CylinderGeometry(6.7,7,.28,72),mat(0x171c30,.8,.3,0x121a38),scene,0,-.18,0);
 for(let i=1;i<=4;i++){const ring=add(new THREE.TorusGeometry(i*1.22,.025,8,100),mat(i%2?0x9875d9:0x3ac9e9,.6,.22,i%2?0x39245e:0x0b4961),scene,0,-.02+i*.002,0);ring.rotation.x=Math.PI/2;}
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*5.8,z=Math.sin(a)*4.2;const p=add(new THREE.CylinderGeometry(.18,.28,2.7,8),mat(0x30364f,.7,.3),scene,x,1.15,z);add(new THREE.IcosahedronGeometry(.22,1),mat(i%2?0x5edaff:0xffc56d,.3,.2,0x398acb),scene,x,2.65,z);}
 // floating rune shards and stars
 const starGeo=new THREE.BufferGeometry(),pts=[];for(let i=0;i<180;i++)pts.push((Math.random()-.5)*18,Math.random()*7+.2,(Math.random()-.5)*12);starGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb8dfff,size:.035,transparent:true,opacity:.8})));
 actors=[fighter(0),fighter(1)];actors.forEach(a=>scene.add(a));
 const resize=()=>{const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};new ResizeObserver(resize).observe(stage);resize();
 observer=new MutationObserver(()=>syncNames());observer.observe(document.getElementById('stagePlayer'),{childList:true,subtree:true,characterData:true});observer.observe(document.getElementById('stageEnemy'),{childList:true,subtree:true,characterData:true});syncNames();
 const tick=()=>{if(!renderer)return;raf=requestAnimationFrame(tick);const t=performance.now()/1000;actors.forEach((a,i)=>{const u=a.userData;a.position.y=.04+Math.sin(t*2+i)*.07;a.rotation.y=(i?-.16:.16)+Math.sin(t*.8+i)*.05;u.arms[0].rotation.x=Math.sin(t*2+i)*.12;u.arms[1].rotation.x=Math.sin(t*2.1+i)*.12;u.limbs[0].rotation.x=Math.sin(t*2+i)*.07;u.limbs[1].rotation.x=-Math.sin(t*2+i)*.07;u.cape.rotation.z=Math.sin(t*1.5+i)*.07;u.ring.rotation.z=t*.3;});if(attackAt){const dt=t-attackAt;if(dt<.85){const a=actors[attackSide],b=actors[1-attackSide];a.position.x=a.userData.baseX+(attackSide?-.95:.95)*Math.sin(Math.min(1,dt/.38)*Math.PI);a.userData.arms[1].rotation.x=-Math.sin(Math.min(1,dt/.38)*Math.PI)*1.8;if(dt>.28)b.rotation.z=Math.sin(Math.min(1,(dt-.28)/.3)*Math.PI)*.3;}else{attackAt=0;actors.forEach(a=>{a.position.x=a.userData.baseX;a.rotation.z=0;});}}renderer.render(scene,camera);};tick();
}
function syncNames(){const p=document.getElementById('stagePlayer')?.innerText||'',e=document.getElementById('stageEnemy')?.innerText||'';const signature=p+'|'+e;if(signature===prevText)return;prevText=signature;const text=(p+' '+e).toLowerCase();attackSide=/oráculo|belial|hécate|atena/.test(text)&&/destruiu|atacou|golpe|dano|poder|invocou/.test(text)?1:0;attackAt=performance.now()/1000;const status=document.getElementById('stageStatus')?.innerText||'';const enemy=document.querySelector('#stageEnemy b')?.textContent||'Oráculo';const player=document.querySelector('#stagePlayer b')?.textContent||'Duelista';document.querySelector('#stageEnemy b')?.setAttribute('data-arena-name',enemy);document.querySelector('#stagePlayer b')?.setAttribute('data-arena-name',player);stage.dataset.lastAction=status.slice(0,90);}
import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js').then(mod=>{THREE=mod;build();}).catch(err=>{console.warn('Arena 3D falhou ao carregar',err);const s=document.getElementById('stageStatus');if(s)s.textContent='A cena 3D precisa de ligação à internet para carregar. O duelo continua normalmente.';});
window.addEventListener('beforeunload',()=>{if(raf)cancelAnimationFrame(raf);if(observer)observer.disconnect();if(renderer)renderer.dispose();});
})();