import { review } from './room.js';
import { placements } from './placement.js';
import { encounters as content } from './encounters.js';
import { attackMap } from './chart.js';

const $=id=>document.getElementById(id);
const all=sel=>Array.from(document.querySelectorAll(sel));
const cv=$('orbit');
const room=review(cv);
const pts=new Map();
let boss, step=0, angle='front', proposed=true, compare=false, pending=false;
const bits=()=>location.hash.slice(1).split('/');
const address=stage=>history.replaceState(null,'','#'+boss+(stage?'/plan/'+(step+1):angle==='front'?'':'/'+angle));

function updateMap(){
 const entry=content[boss], current=entry.steps[step];
 all('#steps button').forEach((t,i)=>t.setAttribute('aria-pressed',i===step));
 $('timing').textContent=current[1];$('beat').textContent=current[2];$('detail').textContent=current[3];
 $('back').disabled=step===0;$('next').textContent=step===3?'Start again ↺':'Next step →';
 $('maptitle').textContent=entry.title+' · '+current[2];
 $('mapdesc').textContent=compare?'Prototype lanes projected onto the reserved 40 m circle. Gold areas would be outside the attack.':current[3]+' North is up. The grid is spaced at five metres.';
 $('pattern').checked=compare;
 $('issue').textContent=compare?'Gold marks the edges the 35 × 32 m pattern would miss. That leaves up to 4 m beyond its ends and 2.5 m along its sides.':'Extend the warnings and damage to the edge of the 40 m circle. Leave only the marked 5 m gap.';
 $('overlay').innerHTML=attackMap(boss,step,compare);
}
function stage(i,keep=false){
   step=i;compare=false;updateMap();address(true);
   if(keep&&innerWidth<=740)$('plan').scrollIntoView({block:'start',behavior:'instant'});
}
function schedule(){
 if(pending||angle!=='orbit'||!room)return;
 pending=true;requestAnimationFrame(()=>{pending=false;if(angle==='orbit')room.redraw()});
}

function photo() {
  if(!room.interactive && angle==='orbit') angle='front';
  const spin=angle==='orbit', keep=spin&&!cv.hidden&&cv.dataset.boss===boss;
  all('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(proposed)===b.dataset.show));
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',angle===b.dataset.view));
  $('spin').disabled=!room.interactive;
  $('state').textContent=proposed?'Proposed placement':'Current greybox';
  $('expand').hidden=spin;
  $('save').hidden=spin;
  $('still').hidden=spin;
  cv.hidden=!spin;
  if(spin){
    room.orbit(boss,proposed,keep);
    cv.dataset.boss=boss;
  } else {
    const img=$('still');
    img.src=room.picture(boss,angle,proposed);
    img.alt=proposed?content[boss][angle==='side'?'side':'front']:placements[boss].room+' with a player for scale.';
    $('save').href=img.src;
    $('save').download=boss+'-'+angle+(proposed?'-study':'-room')+'.jpg';
  }
  $('busy').hidden=true;
  $('hint').hidden=!spin&&room.interactive&&angle!=='melee';
  $('hint').textContent=spin?'Drag to turn. Pinch or scroll to zoom. Use the arrow keys and + or − on a keyboard.':
      angle==='melee'?'Suggested melee view with the game’s 43° lens. Frame the player and active target together.':
      'Orbit needs WebGL 2. The four fixed views and the attack plan are available here.';
}
function select(id,stage0=0){
  boss=id;
  const info=content[id], {level,index,room:name,name:title}=placements[id];
  step=stage0;compare=false;
  all('[data-b]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.b===id));
  for(const key of ['hook','course','arrival','access','test'])$(key).textContent=info[key];
  $('loc').textContent=level.number+'  ·  '+level.doc.name+'  /  '+name;
  $('title').textContent=title;
  document.title=title+' · The Silent Sea';
  $('room').href='../index.html?sea#'+level.hash+'/'+(index+1);
  $('explore').href='../../../?explore=sea&stage='+level.hash+'&at='+(index+1)+'&look';
  $('room').hidden=$('explore').hidden=location.protocol==='file:';
  $('land').setAttribute('href',room.plan(boss));
 $('steps').replaceChildren(...info.steps.map(([name],i)=>{
   const t=document.createElement('button');
   t.innerHTML='<span>0'+(i+1)+'</span>'+name;t.onclick=()=>stage(i);return t;
 }));
 photo();updateMap();
}
function route(){
 const [key,section,detail]=bits();
 angle=['front','side','deck','orbit','melee'].includes(section)?section:'front';
 select(key==='vesper'?'vesper':'undertow',/^[1-4]$/.test(detail)?Number(detail)-1:0);
 if(section==='plan')requestAnimationFrame(()=>$('plan').scrollIntoView({block:'start'}));
}
all('[data-b]').forEach(t=>t.onclick=()=>{
 if(t.dataset.b===boss){scrollTo(0,0);address(false);return}
 const plan=$('plan').getBoundingClientRect();
 const stay=plan.top<innerHeight*.3&&plan.bottom>innerHeight*.35;
 select(t.dataset.b);address(stay);
 if(stay)$('plan').scrollIntoView({block:'start'});else scrollTo(0,0);
});
all('[data-show]').forEach(t=>t.onclick=()=>{proposed=t.dataset.show==='true';photo()});
all('[data-view]').forEach(t=>t.onclick=()=>{angle=t.dataset.view;address(false);photo()});
$('sequence').onclick=e=>{e.preventDefault();address(true);$('plan').scrollIntoView({block:'start'})};
$('return').onclick=e=>{e.preventDefault();address(false);scrollTo(0,0)};
$('next').onclick=()=>stage((step+1)%4,true);
$('back').onclick=()=>stage(Math.max(0,step-1),true);
$('pattern').onchange=e=>{
 compare=e.target.checked;updateMap();
 if(innerWidth<=740)$('plan').scrollIntoView({block:'start'});
};
$('expand').onclick=()=>{$('large').src=$('still').src;$('large').alt=$('still').alt;$('full').showModal()};
$('dismiss').onclick=()=>$('full').close();
$('full').onclick=e=>{if(e.target!==$('large'))$('full').close()};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target===$('orbit')||$('full').open)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.closest('#plan')){
   e.preventDefault();stage((step+(e.key==='ArrowRight'?1:3))%4);all('#steps button')[step].focus({preventScroll:true});
 }
});
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
function rotate(dx=0,dy=0,t=1){
 if(!room||!room.view)return;
 const a=room.view;
 a.yaw-=dx;a.pitch=clamp(a.pitch+dy,-.138,1.398);
 a.radius=clamp(a.radius*t,18,84);schedule();
}
function span(){const [a,b]=Array.from(pts.values());return Math.max(3,Math.hypot(a[0]-b[0],a[1]-b[1]))}
cv.onpointerdown=e=>{e.preventDefault();cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointermove=e=>{
 const from=pts.get(e.pointerId);if(!from)return;
 const dist=pts.size===2?span():null;
 pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(dist)rotate(0,0,dist/span());
 else if(pts.size===1)rotate((e.clientX-from[0])*.008,(e.clientY-from[1])*.006);
};
cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>pts.delete(e.pointerId);
cv.addEventListener('wheel',e=>{e.preventDefault();rotate(0,0,Math.exp(clamp(e.deltaY,-188,188)*.0014))},{passive:false});
cv.onkeydown=e=>{
 const delta={ArrowLeft:[.13,0],ArrowRight:[-.13,0],ArrowUp:[0,.09],ArrowDown:[0,-.09],'+':[0,0,.86],'=':[0,0,.86],'-':[0,0,1.15]}[e.key];
 if(delta){e.preventDefault();rotate(...delta)}
};
cv.addEventListener('webglcontextlost',()=>{room.loseContext();photo()});
window.addEventListener('resize',()=>{if(angle==='orbit')room.resize()});
window.addEventListener('hashchange',route);
route();
