import { levelFrom } from '../../plan_level.js';
import { at,angle,rad } from './kit.js';
import { daylight } from './daylight.js';
import { courts } from './stages.js';
import { deck,crossing } from './ground.js';
import { skyline } from './skyline.js';
import { fittings,keyhole } from './fittings.js';
import { crag } from './masonry.js';
import { seal } from '../realms/workshop.js';
import { CourtMason as Mason,workshop } from './surfaces.js';

export function layout({rooms,views,edits,roads,back}) {
  function fitPlan(doc) {
    const {folder}=courts.find(hour=>doc.items.some(q=>q.id===hour.first));
    const items=doc.items.map(q=>{
      const edit=edits[folder+'/'+q.id]??edits[q.id];
      return edit?{...q,...(typeof edit==='function'?edit(doc):edit)}:q;
    });
    const fitted={...doc,items};
    // Put each seal across the neck of the passage, clear of the outer
    // curve. The central leaves and their collision open together.
    const b=levelFrom(fitted).B.find(b=>b.way==='secret'), a=angle(b.A,b.C);
    const [x,y]=at(b.A,a,b.s0+Math.min(3.8,(b.s1-b.s0)/4));
    fitted.items=items.map(q=>q.type==='door'?{...q,x,y,angle:a*180/Math.PI+90}:q);
    return fitted;
  }
  function view(lay) {
    lay.visit=lay.hour=courts.find(q=>lay.at(q.first));
    const boss=lay.plan.items.find(q=>q.type==='boss')?.parent;
    for(const p of lay.P){
      const [[x,z,yaw,pitch,radius],preset,narrow]=views[p.id];
      if(p!==lay.P[0]) p.enter=[x,z];
      p.focus={yaw:rad(yaw),pitch:rad(pitch),radius};
      if(narrow){
        const [turn,tilt,distance]=narrow;
        p.focus.narrow={yaw:rad(turn),pitch:rad(tilt),radius:distance};
      }
      p.preset=preset;
      if(p.id===boss) p.boss=true;
    }
    const quay=lay.P[0],s=quay.x>0?1:-1;
    const x=s*(Math.max(...quay.outline.map(q=>s*q[0]))+9.5);
    const berth=[x,quay.y+1.2,quay.z+5,0];
    return {...quay.focus,berth,aperture:1.54,...daylight(lay.hour)};
  }
  function room(c,p) {
    const k=new Mason(c,p);
    deck(k); k.layer='structure';
    rooms[p.id](k);
    if(!k.crag){
      k.layer='structure';
      crag(k,[p.x,p.z],p.outline,-2.2,Math.min(p.bound*.84,28));
    }
    fittings(k);
    k.flush();
  }
  function road(c,b) {
    const k=new Mason(c,b,0);
    crossing(k,b);k.layer='structure';
    (roads[k.folder+'/'+b.id]??roads[b.id])?.(k,b);
    if(b.way==='secret') {
      seal(k,b);
      keyhole(k,b);
    }
    k.flush();
  }
  function beyond(c) {
    const k=new Mason(c,{id:'Outer galleries'},0);
    k.layer='surrounds';back[k.folder]?.(k);
    k.flush();
    const far=new Mason(c,{id:'The orbit of the city'},0);
    far.layer='surrounds';skyline(far);
    far.flush();
  }
  return {fitPlan,view,workshop,room,road,beyond};
}
