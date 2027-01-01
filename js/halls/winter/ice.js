// The fallen nave narrows as it descends. Snow survives on ledges,
// along the rail and in the shade of the piers. The centre is rubbed ice.
import {made} from './made/made.js';
import {deck as foundation, crossing as viaduct} from '../realms/ground.js';
import {W,sides,centre,angle,box2,at,len,lerp,polar,fang,arcade,row,span} from './stone.js';

const iceSheet=[0x98b9cb,0x9dbed1,0x9cb8ce,0xa8c4d1,0x9bb6c9];
const darkIce=[0x60849a,0x5c8199,0x6186a1,0x69899e];
const bare=new Set(['sexton-court','yselle-court','skater-court','stranger-court']);
const glacial=new Set(['slit-deck','icicle-rotunda','bear-court','last-aisle-court','shrine-row-e',
  'melt-run-se','steam-gallery-e','crown-ice','statue-wall-w','sunken-ante','thaw-exit-nw','outer-ridge-se',
  'burial-shelf-court','niche-shelf-e','blue-window-deck','ember-altar-court','ember-step-s']);

// Cut a real, rectangular opening through the deck courses. Splitting
// each convex prism at the four faces leaves clean reveals for the lining.
function clip(P,i,value,s){
  const out=[];
  let q=P.at(-1);
  for(const p of P){
    if((p[i]<value)!==(q[i]<value)){
      const t=(value-q[i])/(p[i]-q[i]);
      out.push(lerp(q,p,t));
    }
    if((p[i]-value)*s>=0)out.push(p);
    q=p;
  }
  return out.filter((p,i)=>Math.hypot(...p.map((v,j)=>v-out[(i+1)%out.length][j]))>.0005);
}
function socket(k,q,draw){
  const batch=k.batch,raw=batch.face;
  const cuts=[[0,q.x-q.w/2,-1],[0,q.x+q.w/2,1],[2,q.y-q.h/2,-1],[2,q.y+q.h/2,1]];
  batch.face=function(P,c,s){
    if(cuts.some(([i,d,v])=>P.every(p=>v*(p[i]-d)>=0)))return raw.call(batch,P,c,s);
    let rest=P;
    for(const [i,d,v] of cuts){
      const part=clip(rest,i,d,v);
      if(part.length>=3)raw.call(batch,part,c,s);
      rest=clip(rest,i,d,-v);
      if(rest.length<3)return;
    }
  };
  try{draw();}finally{delete batch.face;}
}

// Faceted, six-sided seracs. The broken face and shoulder follow one
// shear direction, and the crystals separate only at their summits.
export const shard=made('shard',function shard(k,p,a,w,d,h,y=0,rake=0,c=W.blue,snow=true){
  const base=(r,v)=>[[-.5,-.14],[-.23,-.5],[.37,-.5],[.5,.18],[.18,.5],[-.4,.5]]
    .map(([u,z])=>at(p,a,u*r*w+v,z*r*d));
  const l=base(1,0),m=base(.84,rake*.63),t=base(.42,rake);
  k.slab(l,y,h*.74,c,m);
  k.slab(m,y+h*.74,h*.26,W.frost,t);
  if(k.layer!=='surrounds')
    k.record(at(p,a,rake*.42),w*.71,d*.77,y,h,a,c,'column of ice');
  if(snow)k.slab(t,y+h,.16,W.snow);
  // A thin triangular cleave catches light on the exposed side.
  const tip=lerp(t[4],t[5],.57),v=k.y+y;
  k.batch.face([[m[4][0],v+h*.74,m[4][1]],[tip[0],v+h+.01,tip[1]],
    [m[5][0],v+h*.74,m[5][1]]],W.clear);
  if(y===0&&k.layer!=='surrounds')k.stop(l);
});

export const drift=made('drift',function drift(k,p,a,w,d,h=.45,y=0){
  const ring=(r,s)=>[[-.5,-.14],[-.39,-.38],[-.06,-.5],[.34,-.42],[.5,.02],
    [.39,.32],[.14,.48],[-.26,.42],[-.48,.19]].map(([x,z])=>at(p,a,w*x*r,d*(z*r+s)));
  const m=ring(.65,-.08);
  k.slab(ring(1,0),y-.14,h*.68+.14,W.snow,m);
  k.slab(m,y+h*.68,h*.32,W.snow,ring(.27,-.15));
});

// The trapped bronze only appears on fracture lines. Do not generate
// footprints, telegraph rings or bright cracks on a duel's fighting floor.
export const fracture=made('fracture',function fracture(k,pts,w=.22,y=.022,c=W.deep){
  for(let j=1;j<pts.length;j++){
    const l=pts[j-1],q=pts[j],a=angle(l,q);
    const r=w*(1-(j-1)/pts.length);
    k.slab([at(l,a,0,-r),at(q,a,0,-.68*r),at(q,a,0,.68*r),at(l,a,0,r)],y,.004,c);
    if(j===1)k.bar(l,q,w*.61,y+.004,.005,W.bronze);
  }
});

function cornice(k,p,o){
  const q=k.c.lay.items.get(p.id),lifts=q.level<0?1.26:1;
  let j=0;
  for(const e of k.c.lay.edges){
    if(e.source.item.id!==p.id)continue;
    const l=[e.a.x,e.a.y],r=[e.b.x,e.b.y],run=len(l,r),a=angle(l,r);
    const n=Math.max(1,Math.ceil(run/7));
    if(run>.16)k.bar(l,r,1.16,-1.08,1.03,W.granite,'drip course');
    for(let i=0;i<n;i++,j++){
      const m=lerp(l,r,(i+.5)/n);
      if(run/n<2.5)continue;
      const d=Math.min(run/n*1.05,8.5),h=5+((j*17)%11)*lifts;
      const foot=lerp(m,o,.21);
      k.slab(box2(foot,d*.34,2,a),-h-1,h,W.granite,box2(m,d,.93,a));
      if(j%3===1||q.level<0){
        const v=at(m,a,-.16*d,.19);
        fang(k,v,-h*.79,d*.17,h*.79-.74,a);
        fang(k,at(m,a,.173*d),-h*.56,d*.14,h*.56-.41,a);
      }
      if(!bare.has(p.id)&&j%2===0){
        drift(k,lerp(m,o,1.12/len(m,o)),a,d*.91,1.71,.21);
      }
    }
  }
}

export function deck(k){
  const p=k.part,o=centre(k),q=k.c.lay.items.get(p.id);
  k.layer='deck';
  if(bare.has(p.id)||glacial.has(p.id)){
    k.palette={...k.palette,tiles:bare.has(p.id)?darkIce:iceSheet,dx:6,dz:6};
    p.surface='stone';
  }
  if(p.id==='slit-deck')socket(k,k.c.lay.items.get('z-w1-slit'),()=>foundation(k));
  else foundation(k);
  cornice(k,p,o);
  if(bare.has(p.id)){
    k.layer='ice';
    k.slab(p.outline,.009,.01,0x51748c);
    k.c.lay.ice={level:p.y+.019};
    return;
  }
  // Flush mosaic with a clear centre. Keep the radius on the planned
  // fighting diameter even where the room is an octagon or rectangle.
  if(q.clear){
    const r=q.clear/2;
    k.ring(o,r+.14,.22,.01,.005,W.granite,0,360,64);
    k.ring(o,r+.36,.09,.01,.005,W.quartz,0,360,64);
    if(!glacial.has(p.id)){
      for(let i=0;i<32;i++){
        const t=i*360/32;
        k.slab([polar(o,r*.16,t),polar(o,r*.807,t+2),polar(o,r*.928,t+5.63),
          polar(o,r*.807,t+9)],.006,.004,i%2?0xbaceda:0xc4d4e2);
      }
      for(const R of [.16,.79,.935])k.ring(o,r*R,.085,.011,.005,W.quartz,0,360,64);
    }
  }
}

export function crossing(k,b){
  viaduct(k,b);
  const {pt,a,L}=span(b),r=k.c.lay.floor.roads.find(r=>r.item.id===b.id);
  const floor=p=>r.heightAt({x:p[0],y:p[1]});
  const n=Math.max(1,Math.floor(L/5));
  for(const s of sides)for(let j=0;j<n;j++){
    const v=pt((j+.5)*L/n,s*(b.w+.12));
    if((j+1)%3===0)continue;
    const l=1.92+.79*((j*7+2)%5);
    fang(k,v,floor(v)-l,.458,l-.26,a);
    fang(k,at(v,a,.67),floor(v)-l*.7,.24,l*.7-.22,a);
  }
}

// The crags on the rim continue down into the crypt as the visit drops.
// Galleries standing on their own ice shelves show the old roof datum.
export function cliffs(k){
  const {lay}=k.c,drop=Math.min(...lay.P.map(p=>p.y));
  const coords=lay.P.flatMap(p=>p.outline),X=coords.map(p=>p[0]),Z=coords.map(p=>p[1]);
  const bounds=[Math.min(...X)-89,Math.max(...X)+89,Math.min(...Z)-89,Math.max(...Z)+89];
  for(const s of sides)for(let i=-2;i<=2;i++){
    const east=i===2||i===-2,a=east?Math.PI/2:0;
    const p=east?[bounds[s>0?1:0],i*67]:[i*138,bounds[s>0?3:2]];
    const inward=east?s:-s;
    const y=drop-17+9*((i*i+(s+1)/2)%3);
    const section=(w,d)=>[[-.5,-.26],[-.34,-.5],[.33,-.5],[.5,-.32],
      [.5,.29],[.36,.5],[-.38,.5],[-.5,.28]].map(([x,z])=>at(p,a,x*w,z*d));
    const top=section(92,51),joint=section(76,38);
    k.slab(section(49,27),y-104,78,W.slate,joint);
    k.slab(joint,y-26,26,W.granite,top);
    k.slab(top,y,.87,W.snow);
    k.fit?.decks.push({P:top,y:y+.87});
    const l=at(p,a,-34,15*inward),r=at(p,a,34,15*inward);
    const nave=(i+s)%2!==0;
    if(nave)arcade(k,row(l,r,5),22,{w:3.14,y:y+.87,spires:true,ice:false});
    for(let j=-4;j<=4;j++){
      const v=at(p,a,j*8.57,-inward*(6+4*Math.sin(j*2+i)));
      const h=9+13*Math.cos((j+i)*.8)**2+((j+2*i)**2%7)*3;
      shard(k,v,a,12,19,h,y+.72,.15*h*Math.sign(i||s),j%2?W.granite:W.ash);
      const ledge=at(p,a,j*8.13,inward*20);
      if(!nave)shard(k,ledge,a,10.9,10,h*.56,y+.62,-3,W.blue);
      const down=17+(j+6)%3*8,lip=at(ledge,a,0,4.1*inward);
      const radius=2.34+.57*((i+j+6)%3);
      k.drum(lip,radius*.89,y-.63,1.29,W.frost,8,radius,a);
      k.drum(lip,radius,y+.65,.22,W.snow,8,radius*.94,a);
      fang(k,lip,y-down,radius,down+.18,a);
    }
  }
}
