// Only installed on the development route. Keep the game's input, orbit
// camera, stage transitions, map hit targets and keyboard bindings.
import { T, clamp } from '../../js/gfx.js';
import { PALETTES } from '../../js/data.js';
import { layout } from '../../js/realm_layout.js';
import { stopName, walkStop } from '../../js/explore.js';
import { lookout } from '../../js/lookout.js';
import { stages, nextStops, visit, visitLayout, site, outlines } from './plans.js';
import { boundary } from './edges.js';

const $=id=>document.getElementById(id);
const {max,min,hypot}=Math;
const charts=new Map();
function extents(loops,pad=2){
  const pts=loops.flat(), xs=pts.map(v=>v[0]),zs=pts.map(v=>v[1]);
  const x=min(...xs)-pad, z=min(...zs)-pad;
  return [x,z,max(...xs)-x+pad,max(...zs)-z+pad];
}

function seal(s){
  if(charts.has(s.id))return charts.get(s.id);
  const lay=s.id==='ruler'?layout(235,false,PALETTES.cloister.turn,3,'lamp',s.node,true):visitLayout(s.id);
  const loops=outlines(lay), end=lay.P.find(p=>p.boss);
  const paths=boundary(loops).paths.map(poly=>'M'+poly.map(([x,z])=>x.toFixed(2)+' '+z.toFixed(2)).join('L')+'Z').join('');
  const trail=lay.B.filter(b=>b.main!==false).map(b=>{
    const p=lay.P[b.a],q=lay.P[b.b];
    return `M${p.x} ${p.z}L${q.x} ${q.z}`;
  }).join('');
  const html=`<svg class="lamp-seal" viewBox="${extents(loops,5).join(' ')}" aria-hidden="true">
    <path d="${paths}" fill-rule="evenodd"/><path d="${trail}" class="lamp-line"/>
    <circle cx="0" cy="0" r="2.4"/><circle cx="${end.x}" cy="${end.z}" r="${s.node.boss?13.8:3.4}" class="lamp-mark"/>
  </svg>`;
  charts.set(s.id,html);
  return html;
}

export function tour(g,ui,floorPlan,moveTo){
  const bar=$('walk-tools'),book=$('walk-book'),pages=$('walk-pages'),name=$('walk-name');
  const label=$('walk-caption'),wide=$('walk-view'),eye=$('walk-look');
  const extra=document.createElement('button'),go=document.createElement('button');
  document.body.classList.add('exploring','lamp-tour');
  extra.id='lamp-view';go.id='lamp-next';
  extra.type=go.type='button';
  bar.append(extra,go);
  const params=new URLSearchParams(location.search);
  let stage=site(g.s.node),mode='walk',bounds,hide=false,last,paused=false,timer,dissolve,initialized=false;
  let next=null,showStages=params.has('stages');
  const visited=new Set();
  const hint=(s,force=false)=>{
    if(!s||hide&&!force)return;
    clearTimeout(timer);
    label.textContent=s;
    label.classList.add('show');
    timer=setTimeout(()=>label.classList.remove('show'),3450);
  };
  const controls=value=>{
    hide=value;
    document.body.classList.toggle('walk-clear',value);
    if (value)hint(ui.i.touch?'Tap to show controls':'Click or press H to show controls',true);
    else label.classList.remove('show');
  };
  const camera=lookout(g,ui,eye,hint,()=>{set('walk');write()});
  const here=()=>{
    const i=g.world.platformAt(g.p.x,g.p.z);
    if(i<0)return -1;
    const {P}=g.world.lay;
    let closest=i,dist=Infinity;
    for(let j=0;j<P.length;j++){
      const d=hypot(g.p.x-P[j].x,g.p.z-P[j].z);
      if(d<dist&&(j===i||d<P[j].r)){closest=j;dist=d}
    }
    return closest;
  };
  const write=()=>{
    if(!initialized||g.leaving)return;
    const search=new URLSearchParams({explore:'lamps',stage:stage.slug});
    const i=here();
    if(i>0)search.set('at',i===g.bossAt?'arena':i+1);
    if(g.practice.wide)search.set('wide','');
    if(camera.active)search.set('look','');
    if(mode==='plan')search.set('plan','');
    if(mode==='vista')search.delete('at');
    if(g.s.job==='huntsman')search.set('class',g.s.job);
    history.replaceState(null,'','?'+search);
    document.title=stage.title+' · The Thousand Lamps';
  };
  function set(m){
    mode=m;
    dissolve=undefined;
    extra.textContent=m==='vista'?'Plan':m==='plan'?'Walk':'Vista';
    extra.setAttribute('aria-label',m==='vista'?'View floor plan':m==='plan'?'Return to player':'View the approach');
    wide.textContent=g.practice.wide?'Close view':'Wide view';
    wide.setAttribute('aria-pressed',String(!!g.practice.wide));
  }
  function orient(start){
    last=null;
    next=null;
    go.hidden=true;
    bounds=extents(outlines(g.world.lay),6.5);
    name.textContent=stage.title;
    visited.add(stage.id);
    name.title='All stages · Esc';
    name.setAttribute('aria-label',stage.title+' · Choose stage');
    const travelling=g.practice.wide||camera.active||start&&params.has('at');
    set(start&&params.has('plan')?'plan':travelling||!g.world.lay.vista?'walk':'vista');
    hint(stage.hint);
    last=here();
  }
  function grid(){
    const help=ui.i.touch?'Use the stick to move. Tap the stage name for this menu.':'WASD to move. Esc for stages. H to hide controls.';
    return `<div class="lamp-grid">${stages.map(s=>`<button type="button" data-place="${s.id}" aria-current="${stage===s}" ${visited.has(s.id)?'data-visited':''}>
       ${seal(s)}<span><small>${s.region}</small><b>${s.title}</b></span>
    </button>`).join('')}</div><footer><span>${visited.size} of ${stages.length} visited · ${help}</span>
      <button data-map>Map</button><button data-hide>Hide controls</button></footer>`;
  }
  const jump=s=>`<button data-place="${s.id}">${s.title} <span aria-hidden="true">›</span></button>`;
  function guide(){
    const i=here();
    return `<div class="walk-guide">${floorPlan(g,camera.yaw)}
      <section><h3>Travel to</h3>${g.world.lay.P.map((p,j)=>`<button data-step="${j}" aria-current="${i===j?'location':'false'}">
          <span class="walk-number">${j+1}</span>${p.stop|| (p.boss?stage.title:stopName('lamps',p,j))}</button>`).join('')}</section>
      <section><h3>Continue to</h3>${nextStops[stage.id].map(id=>jump(site(id))).join('')}</section></div>
      <footer><span>${stage.hint}</span><button data-stages>All stages</button></footer>`;
  }
  const close=()=>{
    if(!book.open)return;
    book.close();g.paused=paused;
  };
  function open(page='stages'){
    if(g.leaving||!initialized)return;
    if(hide)controls(false);
    const map=page==='map';
    $('walk-heading').textContent=map?stage.title:'The Thousand Lamps';
    pages.innerHTML=map?guide():grid();
    if(!book.open){
      paused=g.paused;ui.drop();g.paused=true;book.showModal();
    }
    book.scrollTop=0;
    $('walk-close').focus({preventScroll:true});
  }
  async function change(s){
    if(!s||g.leaving)return;
    close();ui.drop();
    if(s===stage){
      moveTo(g,ui,0);
    }else{
      const ok=await g.depart(visit(g.account,s));
      if(!ok){hint('Could not load this walk. Try again.');return;}
      stage=s;g.practice.preview=stage.node;
    }
    camera.reset();
    g.practice.wide=false;
    orient(false);
    write();
  }
  function update(){
    if(!initialized||g.leaving||g.paused||g.mode!=='play')return;
    if(showStages){showStages=false;open();return}
    const i=here(),lay=g.world.lay,p=lay.P[i];
    if(i>=0&&last!==i){
      last=i;
      hint(p.stop|| (p.boss?stage.title:stopName('lamps',p,i)));
    }
    const exits=lay.gates||[{i:g.bossAt,id:'clue'}];
    const near=exits.find(e=>{
      const q=lay.P[e.i];
      return !e.locked&&hypot((e.x??q.x)-g.p.x,(e.z??q.z)-g.p.z)<(q.court||q.boss&&stage.id==='ruler'?10:5.6);
    });
    const dest=near&&mode==='walk'?site(near.id):null;
    if(next!==dest){
      next=dest;
      go.hidden=!next;
      if(next)go.textContent=next.title+'  ›';
    }
  }
  name.onclick=()=>open();
  $('walk-chart').onclick=()=>open('map');
  $('walk-close').onclick=close;
  go.onclick=()=>change(next);
  book.oncancel=e=>{e.preventDefault();close()};
  book.onclick=e=>{
    if(e.target===book)return close();
    const btn=e.target.closest('[data-place],[data-step],[data-map],[data-stages],[data-hide]');
    if(!btn)return;
    if(btn.hasAttribute('data-map'))return open('map');
    if(btn.hasAttribute('data-stages'))return open();
    if(btn.hasAttribute('data-hide')){close();controls(true);return}
    if(btn.dataset.place)return change(site(btn.dataset.place));
    const i=Number(btn.dataset.step);
    if(g.world.lay.P[i]){
      close();set('walk');moveTo(g,ui,i);last=null;update();write();
    }
  };
  book.onkeydown=e=>{
    if(ui.keyActions.get(e.code)==='chart'&&!e.repeat&&!['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();e.stopPropagation();
      if(pages.querySelector('.walk-map'))close();else open('map');
    }
  };
  wide.onclick=()=>{
    camera.reset();g.practice.wide=!g.practice.wide;set('walk');write();
  };
  extra.onclick=()=>{
    camera.reset();g.practice.wide=false;
    set(mode==='walk'?'vista':mode==='vista'?'plan':'walk');
    write();
  };
  let tap;
  g.r.domElement.addEventListener('pointerdown',e=>{if(hide&&e.isPrimary)tap=e});
  g.r.domElement.addEventListener('pointerup',e=>{
    if(hide&&tap?.pointerId===e.pointerId&&hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)controls(false);
    tap=null;
  });
  addEventListener('keydown',e=>{if(hide&&e.key==='Tab')controls(false)});
  const from=new T.Vector3(),q=new T.Quaternion(),prev=new T.Vector2();
  let openingFov;
  function frame(c){
    const w=g.world,p=g.p,lay=w?.lay;
    if(!lay||!p)return;
    if(initialized&&!g.leaving){
      const diff=hypot(p.x-prev.x,p.z-prev.y);
      const manual=camera.active||g.practice.wide;
      if(mode!=='walk'&&(p.moving>.04||p.act||diff>.025||manual)){
        const glide=mode==='vista'&&openingFov&&!manual&&!g.feedback.steady&&hypot(p.x,p.z)<4;
        set('walk');
        if(glide)dissolve=performance.now();
      }
      prev.set(p.x,p.z);
      if(manual||diff>2.6)dissolve=undefined;
      if(mode==='plan'){
        const [x,z,dx,dz]=bounds;
        const h=91,span=max(dz*.615,dx*.58/c.aspect);
        c.position.set(x+dx/2,h,z+dz/2+3);
        c.lookAt(x+dx/2,0,z+dz/2);
        c.fov=360*Math.atan(span/h)/Math.PI;
        c.updateProjectionMatrix();
      }else if(mode==='vista'){
        const [x,y,z,u,v,d,fov]=lay.vista||[0,8,26,0,17,-100,48];
        const tall=clamp(1-c.aspect,0,.64);
        c.position.set(x,y,z+tall*6);
        c.lookAt(u,v,d);
        c.fov=fov+tall*24;
        c.updateProjectionMatrix();
        from.copy(c.position);q.copy(c.quaternion);openingFov=c.fov;
      }else if(dissolve!==undefined){
        const t=clamp((performance.now()-dissolve)/740,0,1),a=1-t*t*(3-2*t);
        c.position.lerp(from,a);c.quaternion.slerp(q,a);c.fov+=(openingFov-c.fov)*a;
        c.updateProjectionMatrix();
        if(t===1)dissolve=undefined;
      }
    }else prev.set(p.x,p.z);
    w.setting?.walkFrame?.(p,c,mode,g.feedback.steady,hint,g);
  }
  return {
    camera,open,update,frame,toggleView:()=>wide.click(),
    toggleControls(){if(!g.leaving&&!g.paused)controls(!hide)},
    start(){
      bar.hidden=false;
      const i=walkStop(params.get('at'),g.world.lay.P);
      if(i>=0)moveTo(g,ui,i);
      if(params.has('look'))camera.start();
      initialized=true;
      prev.set(g.p.x,g.p.z);
      orient(true);
      write();
    }
  };
}
