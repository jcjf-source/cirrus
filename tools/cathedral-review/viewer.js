// Standalone plan review. This page has its own camera and does
// not import the game's controls, audio, network loader or player state.
import * as T from '../../js/three.js';
import { inner, finale, destination } from './levels.js';
import { build, studio, framed, whole } from './scene.js';
import { $, two, height, controls, gestures, plan } from './controls.js';
import { feedback } from './notes.js';
import { sea } from './sea-levels.js';
import { chart } from './chart.js';
import { tide } from './tide.js';
import * as fleet from '../../js/halls/sea.js';

const V=T.Vector3, clamp=T.MathUtils.clamp, deg=T.MathUtils.degToRad;
// A packaged copy selects its own catalogue, including in a file URL.
const query=new URLSearchParams(location.search);
const pair=document.body.dataset.review??(query.has('sea')?'sea':query.has('finale')?'finale':'inner');
const maritime=pair==='sea',levels=maritime?sea:pair==='finale'?finale:inner;
const opened=new Set();
let water=true;
const canvas=$('model'), cache=[], coarse=matchMedia('(pointer: coarse)');
let studio3d, model, notes, level=-1,room=0,view,retained;
let grid=false, surrounds=true, tool='', points=[], dirty=false,settle,timer;
let down=new Set(), joystick=[0,0],last=0, moving=false, footerId;
const selectLevel=maritime?chart(levels,go,stop):null;
controls();
const pressed=(name,on)=>$(name).setAttribute('aria-pressed',!!on);
function tip(text,time=0) {
  clearTimeout(timer);
  $('bubble').hidden=!text;
  $('bubble').textContent=text;
  if(time)timer=setTimeout(()=>tip(''),time);
}
function project(v) {
  const q=v.clone().project(studio3d.camera);
  return Math.abs(q.z)>1?null:[(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2];
}
function measure(){
  const [line,dotA,dotB]=$('measureLine').children;
  for(const e of [line,dotA,dotB]) e.style.display='none';
  $('reading').textContent='';
  if(!points.length)return;
  const [a,b]=points.map(project);
  for(const [p,dot] of [[a,dotA],[b,dotB]]) {
    if(!p)continue;
    dot.style.display='block';
    dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);
  }
  if(!a||!b)return;
  line.style.display='block';
  for(const [key,n] of Object.entries({x1:a[0],y1:a[1],x2:b[0],y2:b[1]})) line.setAttribute(key,n);
  const label=$('reading');
  label.textContent=points[0].distanceTo(points[1]).toFixed(2)+' m';
  label.style.left=(a[0]+b[0])*.5+'px';label.style.top=(a[1]+b[1])*.5-18+'px';
}
function render(){
  dirty=false;
  if(!studio3d||!view)return;
  if(maritime) view.water=water;
  studio3d.draw(view);measure();notes?.plot(level,studio3d.camera,view);
}
function draw(fast=false) {
  if(!studio3d||!view)return;
  clearTimeout(settle);
  view.fast=fast;
  if(maritime&&fast)view.time=performance.now()*.001;
  if(fast)settle=setTimeout(()=>draw(),155);
  if(!dirty){dirty=true;requestAnimationFrame(render);}
}
function locate() {
  const L=model.lay, p=L.P[room];
  const spot=view.walk?L.shapeOf(view.target.x,view.target.z):p;
  const q=spot??p, b=L.B.includes(q), item=L.items.get(q.id);
  const value=b?q.w*2+' m wide  ·  '+(q.s1-q.s0).toFixed(1)+' m span':
    (item.shape==='round'?item.w+' m diameter':item.w+' × '+item.h+' m')+'  ·  Floor '+height(q.y);
  if(view.overview) {
    footerId='all';
    $('index').textContent='Entire level';
    $('roomName').textContent=L.name;
    $('dims').textContent=L.P.length+' rooms  ·  '+L.B.length+' connections';
  } else if(footerId!==q.id) {
    footerId=q.id;
    $('index').textContent=b?(q.way==='main'?'Main route':q.way):'Room '+two(room+1)+' / '+two(L.P.length);
    $('roomName').textContent=q.called;
    $('dims').textContent=value+(item.clear?'  ·  '+item.clear+' m clear':'');
  }
  $('scaleText').textContent=view.overview?'Route overview':view.walk?'1.7 m eye height':view.cut?'Section +3.8 m':'1.8 m figure';
  const background=maritime?'Ships in view':'Cathedral in view';
  const state=view.surrounds&&!view.cut?background:'Background hidden';
  $('indicators').textContent=grid?'1 m grid  ·  5 m divisions':maritime?(water?'Water −0.34 m':'Water hidden')+'  ·  '+state:state;
  $('unseal').hidden=!view.walk||!L.canStrike(view.target);
  $('unseal').textContent=(coarse.matches?'':'E   ·   ')+levels[level].prompt;
}
function update(){
  for(const el of document.querySelectorAll('[data-level]')) el.setAttribute('aria-pressed',+el.dataset.level===level);
  for(const [name,choice] of Object.entries({grid,whole:view.overview,cut:view.cut,back:view.surrounds&&!view.cut,
    ruler:tool==='ruler',pin:tool==='pin',orbit:!view.walk,walk:view.walk})) pressed(name,choice);
  $('back').disabled=!!view.cut;
  if(maritime)pressed('water',water);
  document.body.classList.toggle('walking',!!view.walk);
  document.body.classList.toggle('placing',!!tool);
  $('hint').textContent=!studio3d?'Still view · Open in a WebGL 2 browser to walk':
    view.walk?(coarse.matches?'Left pad to move · Drag to look':'WASD to move · Drag to look · Shift to run'):
    coarse.matches?'Drag to turn · Pinch to zoom':'Drag to turn · Scroll to zoom · Right-drag to pan';
  locate();draw();
}
function chooseTool(name='') {
  tool=name;points=[];
  tip(name==='ruler'?'Select a surface to start measuring':name?'Select a surface to pin your note':'');
  update();
}
function stop(){
  joystick=[0,0];down.clear();moving=false;last=0;
  $('pad').firstElementChild.style.transform='';
}
function station() {
  const v=framed(model.lay.P[room],innerWidth/innerHeight,room===levels[level].start,maritime);
  return {...v,grid,surrounds,initial:true};
}
function eyeAt(marker,yaw) {
  const point=marker.clone();
  const L=model.lay;
  L.keep(point);
  const floor=L.ground(point.x,point.z);
  point.y=floor+1.7;
  return {target:point,marker:marker.clone(),yaw,pitch:-.085,radius:1,fov:74,floor,walk:true,grid,surrounds};
}
function go(i,j=levels[i].start,walk=false) {
  stop();
  if(i!==level) {
    // Keep only one sea chart and its GPU buffers alive. Revisit an
    // opened passage without retaining all twelve levels in memory.
    const old=model;
    level=i;
    model=maritime?build(levels[i].doc,!!studio3d,fleet,tide):(cache[i]??=build(levels[i].doc,!!studio3d));
    if(opened.has(i))model.lay.unseal();
    studio3d?.change(model);
    if(maritime)old?.dispose?.();
    selectLevel?.(i);
  }
  const count=model.lay.P.length;
  room=(j+count)%count;
  retained=undefined;
  footerId=null;
  view=station();
  if(walk) view=eyeAt(view.marker,model.lay.P[room].focus.yaw);
  chooseTool();
  roomLink();
  if(!studio3d) {
    const src=window.roomViews?.[level]?.[room];
    if(src) { $('still').alt=model.lay.P[room].called;$('still').src=src;$('still').hidden=false; }
  }
}
function roomLink(){
  const title=levels[level].doc.name,label=model.lay.P[room].called;
  if(maritime){
    try {history.replaceState(null,'','#'+levels[level].hash+'/'+(room+1));}
    catch { /* A local preview can disallow history changes. */ }
  }
  document.title='Cirrus · '+title+(title===label?'':' · '+label);
}
function orbit(){
  if(!view.walk)return;
  const marker=view.target.clone();
  marker.y-=1.7;
  view={...station(),initial:false,marker,target:marker.clone().add(new V(0,1.35,0)),yaw:view.yaw,pitch:.34,radius:10,floor:marker.y};
  stop();update();
}
function startWalk(){
  if(view.walk||!studio3d)return;
  const p=model.lay.P[room];
  const yaw=view.overview||view.cut?p.focus.yaw:view.yaw;
  const marker=view.marker??station().marker;
  view=eyeAt(marker,p.id==='sunken-porch'?deg(-84.5):p.id==='uncounted-door'?p.focus.yaw:yaw);retained=undefined;
  chooseTool();
}
function overview(){
  if(!studio3d)return;
  stop();
  if(view.overview)view=station();
  else view={...whole(model,innerWidth/innerHeight),grid};
  retained=undefined;chooseTool();
}
function cut(){
  if(!studio3d)return;
  if(view.cut) {
    view={...(retained??station()),grid,surrounds};
    retained=undefined;
  } else {
    const p=model.lay.P[room],q=model.lay.items.get(p.id);
    retained=view.overview?station():view;
    view={...station(),initial:false,target:new V(p.x,p.y,p.z),pitch:deg(72),yaw:deg(-12),cut:true,
      fov:48,radius:Math.max(25,q.h*1.48,q.w*1.32*innerHeight/innerWidth)};
  }
  stop();chooseTool();
}
function hide() {
  $('hud').hidden=!$('hud').hidden;$('show').hidden=!$('hud').hidden;
  $('pins').hidden=$('hud').hidden;$('overlay').hidden=$('hud').hidden;
}
function openDoor(){
  if(!view.walk||!model.lay.canStrike(view.target))return;
  model.lay.unseal();if(maritime)opened.add(level);studio3d.renderer.shadowMap.needsUpdate=true;
  const {P,B}=model.lay, secret=B.find(b=>b.way==='secret');
  locate();tip('Passage to '+P[secret.b].called+' opened',2200);draw();
}

// Walk in short substeps so a slow frame cannot carry the eye through a
// door or the thin edge of a pier. Ground includes the stair gradients.
function startMotion(){
  if(!view.walk||moving)return;
  moving=true;last=performance.now()-16;
  requestAnimationFrame(move);
}
function move(now) {
  if(!view.walk||!moving)return;
  const dt=clamp((now-last)/1000,0,.09);last=now;
  const has=(...keys)=>keys.some(key=>down.has(key))?1:0;
  const x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+joystick[0];
  const z=has('KeyW','ArrowUp')-has('KeyS','ArrowDown')+joystick[1];
  const v=Math.hypot(x,z);
  if(v===0){moving=false;draw();return;}
  const d=Math.min(v,1)*dt*(has('ShiftLeft','ShiftRight')?12.8:5.7);
  const steps=Math.ceil(d/.13)||1;
  const c=Math.cos(view.yaw),s=Math.sin(view.yaw);
  const dx=(c*x-s*z)*d/v/steps,dz=(-s*x-c*z)*d/v/steps;
  const L=model.lay,t=view.target;
  for(let j=0;j<steps;j++){ t.x+=dx;t.z+=dz;L.keep(t); }
  view.floor=L.ground(t.x,t.z);t.y=view.floor+1.7;
  const i=L.room(t.x,t.z);
  if(i>=0&&room!==i){room=i;roomLink();}
  locate();draw(true);requestAnimationFrame(move);
}
function select(x,y){
  if(!tool||!studio3d)return;
  const hit=studio3d.pick(x,y);
  if(!hit){tip('Select a visible surface',1600);return;}
  if(tool==='pin'){chooseTool();notes.capture(hit);return;}
  if(points.length===2)points=[];
  points.push(hit.point);tip(points.length===1?'Select the second point':'');
  measure();
}
function inspect() {
  if(tool==='pin'){chooseTool();return;}
  chooseTool();$('notes').showModal();
}
function setup(){
  gestures(canvas,{
    turn(dx,dy){
      const rate=coarse.matches?.006:.0044;
      view.initial=false;
      view.yaw-=dx*rate;
      view.pitch=clamp(view.pitch+dy*rate,-1.52,1.565);
      draw(true);
    },
    pan(dx,dy){
      if(view.walk||!studio3d)return;
      view.initial=false;
      const pixels=2*view.radius*Math.tan(deg(view.fov*.5))/innerHeight;
      const basis=studio3d.camera.matrixWorld;
      view.target.addScaledVector(new V().setFromMatrixColumn(basis,0),-dx*pixels)
        .addScaledVector(new V().setFromMatrixColumn(basis,1),dy*pixels);
      draw(true);
    },
    zoom(factor){if(!view.walk){view.initial=false;view.radius=clamp(view.radius*factor,.9,maritime?2200:750);draw(true);}},
    stick(x,y){joystick=[x,y];startMotion();},
    select,
    centre(x,y){
      if(view.walk||tool||!studio3d)return;
      const hit=studio3d.pick(x,y);
      if(!hit)return;
      view.initial=false;
      view.target.copy(hit.point);
      view.radius=clamp(hit.distance*.69,2,view.radius); draw();
    }
  });
  notes=feedback({
    levels,realm:maritime?'The Silent Sea':'The Thousand Lamps',
    key:maritime?'cirrus-silent-sea-notes-1':levels===finale?'cirrus-cathedral-finale-notes-1':'cirrus-cathedral-greybox-notes-1',
    redraw:draw,place:()=>chooseTool('pin'),
    snapshot:()=>({
      level,room,water,label:levels[level].number+' / '+two(room+1)+' · '+model.lay.P[room].called,
      target:view.target.toArray(),yaw:view.yaw,pitch:view.pitch,radius:view.radius,
      fov:view.fov,walk:view.walk,cut:view.cut,grid,surrounds:view.surrounds,overview:view.overview,floor:view.floor
    }),
    restore(n){
      go(n.level,n.room);
      water=n.water!==false;grid=!!n.grid;surrounds=!!n.surrounds;
      view={...view,...n,initial:false,target:new V(...n.target)};
      update();
    }
  });
}
for(const b of document.querySelectorAll('[data-level]')) {
  const i=+b.dataset.level, {doc,number}=levels[i], tag=document.createElement('span');
  tag.textContent=number;
  b.append(tag,' '+doc.name);
  b.onclick=()=>{if(i!==level)go(i);};
}
$('next').onclick=()=>go(level,room+1,view.walk);
$('prev').onclick=()=>go(level,room-1,view.walk);
$('map').onclick=()=>{stop();plan(model.lay,room,i=>go(level,i,view.walk),view.walk?view.target:null);};
$('help').onclick=()=>{stop();$('guide').showModal();};
$('show').onclick=hide;
$('orbit').onclick=orbit;
$('walk').onclick=startWalk;
$('grid').onclick=()=>{view.grid=grid=!grid;update();};
$('back').onclick=()=>{
  view.surrounds=!view.surrounds;
  if(!view.overview)surrounds=view.surrounds;
  update();
};
if(maritime)$('water').onclick=()=>{water=!water;update();};
$('whole').onclick=overview;
$('cut').onclick=cut;
$('ruler').onclick=()=>chooseTool(tool==='ruler'?'':'ruler');
$('pin').onclick=inspect;
$('reset').onclick=()=>go(level,room);
$('unseal').onclick=openDoor;
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{tip('Full screen is unavailable in this browser',2000);}
};
const keys={KeyV:'whole',KeyG:'grid',KeyB:'back',KeyC:'cut',KeyM:'map',KeyR:'ruler',KeyN:'pin',KeyE:'unseal',
  KeyF:'full',Digit0:'reset',BracketLeft:'prev',BracketRight:'next',Slash:'help'};
if(maritime)Object.assign(keys,{KeyL:'catalog',KeyT:'water',PageUp:'prevLevel',PageDown:'nextLevel'});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)) {
    if(view.walk) {e.preventDefault();down.add(e.code);startMotion();}
    return;
  }
  if(e.repeat)return;
  if(e.code==='Escape') {
    if($('hud').hidden)hide();
    else if(tool)chooseTool();
    else if(view.walk)orbit();
    else if(view.cut)cut();
    else if(view.overview)overview();
    return;
  }
  if(/^Digit[1-9]$/.test(e.code)&&Number(e.code.slice(-1))<=model.lay.P.length)go(level,Number(e.code.slice(-1))-1,view.walk);
  else if(e.code==='KeyH') hide();
  else if(keys[e.code]){e.preventDefault();$(keys[e.code]).click();}
});
addEventListener('keyup',e=>down.delete(e.code));
addEventListener('blur',stop);
addEventListener('resize',()=>{
  studio3d?.resize();
  if(view?.initial)view=station();
  if(view?.overview)view={...whole(model,innerWidth/innerHeight),grid,surrounds:view.surrounds};
  draw();
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();tip('Graphics interrupted. Waiting for the browser to recover.');});
canvas.addEventListener('webglcontextrestored',()=>{tip('');studio3d.renderer.shadowMap.needsUpdate=true;draw();});
try {
  studio3d=studio(canvas);
  studio3d.resize();setup();
} catch(error) {
  console.warn('3D preview unavailable',error);
  studio3d=null;
  $('tools').hidden=true;$('scale').hidden=true;$('walk').disabled=true;$('orbit').disabled=true;
  if(maritime && window.roomViews){
    $('walk').hidden=true;$('orbit').hidden=true;
    const label=document.createElement('span');
    label.textContent='Still view';label.className='still-label';$('modes').prepend(label);
    if(window.roomGallery)$('modes').insertAdjacentHTML('beforeend','<a href="Views/" class="still-gallery">Room gallery</a>');
  }
  for(const b of $('tools').querySelectorAll('button'))b.disabled=true;
}
function fromLink() {
  go(...destination(levels,location.hash));
}
addEventListener('hashchange',fromLink);
fromLink();
$('status').hidden=!!(studio3d||window.roomViews);
$('status').textContent='Enable WebGL 2 to inspect the model. The room plan is still available.';
