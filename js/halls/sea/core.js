// Build the same physical layout for Explore, the review and the GLBs.
import * as T from '../../three.js';
import { levelFrom } from '../../plan_level.js';
import { Blocks, at, rad, angle, polar } from '../cathedral/blocks.js';
import { ports, labelSeaItem } from './stages.js';
import { WATER, S, solid } from './kit.js';
import { deck, crossing } from './ground.js';
import { Finished } from './made/bench.js';
import { around, dress } from './made/dress.js';
import { ABOARD, aboard } from './made/crossings.js';
import { Relief } from './made/relief.js';
import { brink, ledges } from './made/debris.js';
import { floorOf } from './made/shore.js';

export function layout({rooms,views,edits,back,skyline}) {
  function fitPlan(doc) {
    const items=doc.items.map(q=>labelSeaItem(Object.hasOwn(edits,q.id)?{...q,...edits[q.id]}:q));
    const fitted={...doc,items};
    // Some of the sketched doors are askew, or lie entirely within the
    // starting room. Centre the door across the actual neck of its road.
    const plan=levelFrom(fitted), b=plan.B.find(t=>t.way==='secret');
    const a=angle(b.A,b.C);
    const [x,y]=at(b.A,a,b.s0+Math.min(4.1,(b.s1-b.s0)*.25));
    fitted.items=fitted.items.map(q=>q.type==='door'?{...q,x,y,angle:(a*180/Math.PI+90)%180}:q);
    return fitted;
  }
  function view(lay) {
    lay.port=ports.find(port=>lay.at(port.first));
    const boss=lay.plan.items.find(q=>q.type==='boss')?.parent;
    for(const p of lay.P) {
      const [[x,z,yaw,pitch,radius],preset]=views[p.id];
      p.enter=[x,z];
      p.focus={yaw:rad(yaw),pitch:rad(pitch),radius};
      p.preset=preset;
      if(p.id===boss) p.boss=true;
    }
    // Moor the player's airship outboard. Several first causeways
    // leave by the east quay where the generic berth would sit.
    const quay=lay.P[0],s=quay.x>0?1:-1;
    const x=s*(Math.max(...quay.outline.map(q=>s*q[0]))+8.5);
    const berth=[x,1.2,quay.z+4,0];
    return {...quay.focus,berth,aperture:1.48,tone:{expo:1.02,sat:.74,glow:.08}};
  }
  function workshop(w,seeThrough,sea) {
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.97});
    material.name='Silent Sea greybox';
    if(seeThrough) material.onBeforeCompile=seeThrough;
    // where water stands on a floor, so that the floor stays level there
    const laid=[];
    const finished=!w.fit&&!!seeThrough;
    return {
      w,lay:w.lay,laid,relief:finished?new Relief(w.lay):null,look:{},watching:[],material:()=>material,water:WATER,sea:!sea||!finished?sea:Object.assign(Object.create(sea),{pool(x,z,rx,rz,a,y){laid.push([x,z,Math.max(rx,rz)]);sea.pool(x,z,rx,rz,a,y);}}),
      // The review, the exports and the tests measure the grey model. A visitor walks through the finished level.
      finished,fires:[],panel:null,
      ground(){},finish(){},dispose(){material.dispose();}
    };
  }
  const bench=(c,part,y)=>c.finished?new Finished(c,part,y):new Blocks(c,part,y);
  function room(c,p) {
    const k=bench(c,p);
    deck(k); k.layer='structure';
    rooms[p.id](k);
    marks(k);
    if(c.finished) {
      dress(k);
      // Decks have hogged, paving has sunk a little, and the salt has drifted.
      const kind=floorOf(k),high=kind==='rings'?0:kind==='slate'?.45:p.surface==='wood'?.6:kind==='salt'?(k.masonry?2.4:3.7):k.masonry?.4:3.7;
      const pools=c.laid;
      if(high) c.relief.shape(p,{high,heavy:[...k.heavy,...pools],clear:(c.lay.items.get(p.id).clear??0)/2});
      if(high>1.5) ledges(k);
    }
    k.flush();
  }
  function road(c,b) {
    const k=bench(c,b,0);
    crossing(k,b);
    if(b.way==='secret') shutter(k,b);
    if(k.finished) brink(k,b);
    k.flush();
    if(k.finished&&ABOARD[b.id]) { const ship=bench(c,b,0); ship.level=true; aboard(ship,b); ship.flush(); }
  }
  function beyond(c) {
    const folder=c.lay.port.folder;
    const k=bench(c,{id:'Outer shoals'},0);
    k.layer='surrounds';back[folder]?.(k);
    k.flush();
    skyline?.(c,bench);
    if(c.finished){const far=bench(c,{id:'Salt flats'},0);around(far);far.flush();}
  }
  return {fitPlan,view,workshop,room,road,beyond};
}

// Position witnesses have no collision. The single coffer in each
// hidden room occupies the same footprint in all three representations.
function marks(k) {
  k.layer='marks';
  for(const q of k.c.lay.plan.items) {
    if(q.parent!==k.part.id||k.finished&&q.type!=='treasure')continue;
    const p=[q.x,q.y];
    if(q.type==='treasure') {
      k.box(p,1.6,.94,0,.7,S.tar);
      k.box(p,1.65,.99,.7,.2,S.brass);
      for(const s of [-1,1]) k.box([q.x+s*.53,q.y],.14,1,.08,.86,S.iron);
      solid(k,p,1.63,.99);
    } else if(q.type==='start'||q.type==='exit'){
      k.ring(p,1.7,.16,.034,.018,q.type==='exit'?S.brass:S.iron,0,360,32);
    } else if(q.type==='boss'||q.type==='enemy') {
      const r=q.type==='boss'?1.4:q.id.includes('champ') ? .87 : .59;
      for(let i=0;i<(q.count??1);i++) {
        const v=q.count>1?polar(p,q.radius,i*360/q.count+90):p;
        k.ring(v,r,.096,.033,.013,S.iron,0,360,20);
        k.drum(v,r*.26,.032,.014,S.brass,10);
      }
    }
  }
}

// The two cheeks and overhead beam stay in place after the shutter
// opens. Only the central leaves and their single collider disappear.
function shutter(k,b) {
  const {lay}=k.c, d=lay.plan.items.find(q=>q.type==='door'), p=[d.x,d.y];
  const a=angle(b.A,b.C)+Math.PI/2, y=lay.ground(...p);
  k.layer='structure';
  const gap=d.w/2,side=b.w-gap+.22;
  for(const sign of [-1,1]) {
    const q=at(p,a,sign*(gap+side/2));
    k.box(q,side,.91,y-.54,4.54,S.timber,a,'jamb');
    solid(k,q,side,.91,a);
    for(const h of [.28,3.29]) k.box(q,side,1.08,y+h,.21,S.iron,a);
  }
  k.box(p,b.w*2+.81,1.16,y+3.88,.57,S.tar,a);
  k.layer='panel';
  if(k.finished) k.c.panel={parts:[],set visible(v){for(const m of this.parts)m.visible=v;}};
  const iron=['d-chain-locker','d-powder-hulk'].includes(d.id);
  const tint=d.id==='d-pearl-fissure'?S.pearl:d.id==='d-chart-shack'?S.salt:iron?S.iron:S.oak;
  k.box(p,d.w,.54,y,3.91,S.tar,a,'door');
  for(let i=0;i<8;i++) k.box(at(p,a,(i-3.5)*.5),.462,.61,y,3.91,tint,a,'door');
  for(const h of [.33,3.18]) k.box(p,d.w,.71,y+h,.27,S.iron,a);
  k.box(p,.095,.75,y+.6,2.59,S.brass,a);
  lay.canStrike=({x,z})=>lay.doors().length>0 && Math.hypot(x-d.x,z-d.y)<4;
  lay.unseal=()=>{lay.open(d.id);k.c.panel.visible=false;};
  k.c.watching.push(({p})=>{
    if(lay.canStrike(p) && (p.act?.id==='attack'&&p.act.t>.12||p.act?.id==='dodge'))lay.unseal();
  });
}
