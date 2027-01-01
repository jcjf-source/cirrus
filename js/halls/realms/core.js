// A single set of plan overlays and geometry for Explore, Orbit, Plan
// and export. Each realm supplies its own architecture and room views.
import { rad } from '../hours/kit.js';
import { registers } from './stages.js';
import { fittedPlan, scoped } from './fitting.js';
import { Mason, marks, seal, visit, workshop } from './workshop.js';
import { deck, crossing } from './ground.js';
import { palettes } from './palettes.js';
import { suns,daylight } from './suns.js';
import { frame,within } from './frame.js';

function defaultView(lay,p){
  const next=lay.B.find(b=>lay.P[b.a]===p&&b.way==='main')??lay.B.find(b=>lay.P[b.b]===p);
  const d=next?.d??[0,-1],yaw=Math.atan2(-d[0],-d[1])*180/Math.PI;
  const [x,z]=p.enter??[0,0];
  return [[x,z,yaw,9,Math.min(11,p.r*.75)],[yaw+24,27,[p.x,p.y+4,p.z],p.bound*2.08,51]];
}

export function layout(realm,style) {
  const stages=registers[realm],palette=palettes[realm];
  const identify=doc=>{
    const first=doc.items.find(q=>q.type==='room');
    const found=stages.find(v=>v.first===first?.id);
    if(!found)throw Error('Unknown '+realm+' plan '+doc.name);
    return found;
  };
  const fitPlan=doc=>fittedPlan(doc,identify(doc),style.edits);
  // Where a room was drawn and how the plan has turned it since
  const drawn=(lay,p)=>frame(style.homes?.[p.id]??[p.x,p.z],[p.x,p.z],lay.items.get(p.id).angle||0);
  // A view belongs to the drawing of its room, so it turns with it
  function turned(spec,p,lay){
    const f=drawn(lay,p);
    if(f.still||!spec)return typeof spec==='function'?spec(p,lay):spec;
    const [[x,z,yaw,...play],[side,pitch,[u,y,w],...lens],look]=
      typeof spec==='function'?spec({...p,x:f.home[0],z:f.home[1]},lay):spec;
    const [X,Z]=f.turn([x,z]),[U,W]=f.out([u,w]);
    return [[X,Z,yaw-f.degrees,...play],[side-f.degrees,pitch,[U,y,W],...lens],look];
  }
  function view(lay){
    const {folder}=lay.visit=identify(lay.plan);
    lay.theme=realm;
    const boss=lay.plan.items.find(q=>q.type==='boss')?.parent;
    for(const [i,p] of lay.P.entries()){
      const spec=scoped(style.views,folder,p.id);
      const [[x,z,yaw,pitch,radius],preset,look]=
        turned(spec,p,lay)??defaultView(lay,p);
      if(i!==0)p.enter=[x,z];
      p.focus={yaw:rad(yaw),pitch:rad(pitch),radius};
      p.preset=preset;
      if(look)p.look=look;
      if(p.id===boss)p.boss=true;
    }
    const first=lay.P[0],side=first.x>0?1:-1;
    const x=side*(Math.max(...first.outline.map(p=>side*p[0]))+9.5);
    const berth=[x,first.y+1.2,first.z+5,0];
    const sky=suns(realm,folder);
    return {...first.focus,berth,aperture:1.54,tone:{expo:1,sat:.8,glow:.075},
      sky,lightFor:sky?base=>daylight(base,sky):undefined};
  }
  // A realm that is finished for its visitors brings a bench of its own (archive/made)
  const bench=(c,part,y)=>c.bench?.(part,y)??new Mason(c,part,y);
  function room(c,p){
    within(c,p,drawn(c.lay,p),furnish);
  }
  function furnish(c,p){
    const k=bench(c,p),q=c.lay.items.get(p.id);
    if(q.clear)for(const [x,z] of q.clearAt??[[p.x,p.z]])
      k.fit?.circles.push({what:p.id,x,z,radius:q.clear/2});
    (style.deck??deck)(k);
    k.layer='structure';
    scoped(style.rooms,k.folder,p.id)?.(k,p);
    marks(k);
    c.stage?.rooms[p.id]?.(k,p);
    k.flush();
  }
  function road(c,b){
    const k=bench(c,b,0);
    (style.crossing??crossing)(k,b);
    k.layer='structure';
    // A realm either lists its roads by name or has one rule for all of them
    (typeof style.roads==='function'?style.roads:scoped(style.roads,k.folder,b.id))?.(k,b);
    c.stage?.roads[b.id]?.(k,b);
    if(b.way==='secret')(style.seal??seal)(k,b);
    k.flush();
  }
  function beyond(c){
    const k=bench(c,{id:'Horizon'},0);
    k.layer='surrounds';
    style.back?.[k.folder]?.(k);
    c.stage?.back?.(k);
    if(c.water)c.water();
    else if(realm==='archive'){
      k.layer='water';
      k.slab([[-800,-800],[800,-800],[800,800],[-800,800]],-5.08,.08,0x172026);
    }
    k.flush();
  }
  const hall={fitPlan,view,workshop:(w,fade)=>{
    const c=workshop(w,fade,palette);
    return style.finish?.(c,w,fade)??c;
  },room,road,beyond};
  // A realm that is past its grey blocks is built by its own workshop when somebody walks through it. The review, the exports and the
  // fit tests go on measuring the grey one.
  const done=style.finished&&{workshop:w=>style.finished.workshop(w,palette),room:(c,p)=>style.finished.room(c,p,style),
    road:(c,b)=>style.finished.road(c,b,style),beyond:c=>style.finished.horizon(c)};
  return {...hall,setting:(w,fade,thin)=>visit(done&&!w.fit&&fade?done:hall,w,fade,thin)};
}
