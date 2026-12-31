// The red rule runs over each riser and makes a square turn on the
// landing. The unmarked way is always left to the player to discover.
import {C,E,sides,at,angle,lerp,len,box2,solid,trim,candle,lamp,contents,rod} from './craft.js';
import {opening,truss,rib,hanging} from './hall.js';
import {seal as latch} from '../realms/workshop.js';

const line=[[.68,.029,C.bronze],[.47,.034,C.edge],[.29,.039,C.red]];

function stripe(k,p,q) {
  const a=angle(p,q),d=len(p,q);
  if(d<.02)return;
  for(const [w,y,c] of line)trim(k,lerp(p,q,.5),d+w,w,y,.004,c,a);
}

function point(k,id) {
  if(Array.isArray(id))return id;
  const b=k.c.lay.road(id),start=k.c.lay.P[b.a]===k.part;
  const p=at(b.A,angle(b.A,b.C),start?b.s0:b.s1);
  const q=k.thresholds?.get(id);
  if(q)stripe(k,p,q);
  return q??p;
}

export function rule(k,...points) {
  const path=points.map(v=>point(k,v));
  for(let i=1;i<path.length;i++)stripe(k,path[i-1],path[i]);
}

// Join two sockets through the room on orthogonal strips. The offset
// moves the turn toward a specific counter or away from the fight.
export function corner(k,inlet,outlet,turn,vertical=false) {
  const p=point(k,inlet),q=point(k,outlet);
  if(vertical)rule(k,p,[p[0],turn],[q[0],turn],q);
  else rule(k,p,[turn,p[1]],[turn,q[1]],q);
}

function post(k,p,a,y,w=2.34,d=w) {
  k.box(p,w,d,-8,8+y,C.shale,a,'footing');
  k.fit?.decks.push({P:box2(p,w,d,a),y});
  k.box(p,w*1.08,d*1.08,y-1.24,.82,C.edge,a);
  k.box(p,w*1.11,d*1.11,y-.42,.42,C.stone,a);
}

function station(k,b,t,kind) {
  const length=b.s1-b.s0,target=b.s0+t*length,a=angle(b.A,b.C)+E;
  const shelf=kind==='b'||kind==='d',drums=kind==='i',r=b.w+(shelf?1.75:1.21);
  const inset=shelf?5.24:1.82;
  const bays=b.parts.filter(([l,h,y,z])=>y===z&&h-l>=2*inset)
    .map(([l,h,y])=>[Math.max(l+inset,Math.min(h-inset,target)),y])
    .sort(([u],[v])=>Math.abs(u-target)-Math.abs(v-target));
  if(!bays.length||Math.abs(bays[0][0]-target)>Math.min(10,length*.36))return;
  const [s,y]=bays[0],p=at(b.A,a,0,-s);
  // At a fork the common deck carries the whole junction. A separate
  // tower here would occupy the opening to the adjoining road.
  for(const side of sides) {
    const q=at(p,a,r*side);
    const corners=box2(q,shelf?3.42:2.28,shelf?9.34:2.28,a);
    if([q,...corners].some(v=>k.c.lay.shapeOf(...v)))return;
  }
  const h=kind==='l'?2.14:11.72,white=kind==='w';
  opening(k,b,p,a,r*2);
  for(const side of sides){
    const q=at(p,a,r*side);
    post(k,q,a,y,shelf?3.26:2.47,shelf?9.24:2.47);
    if(shelf){
      k.box(q,3.12,9.21,y,h,C.umber,a);
      const u=at(q,a,-1.58*side);
      for(const v of [-4.37,4.37])k.box(at(u,a,0,v),.44,.54,y,h,C.wood,a);
      contents(k,u,a+side*E,8.32,y+.59,h-1.29,kind==='b'?'books':'drawers',side+1);
      for(const dy of [0,h-.52])k.box(q,3.41,9.22,y+dy,.52,dy?C.bronze:C.umber,a);
      solid(k,q,3.69,9.22,a);
    } else {
      k.box(q,1.84,1.86,y,k.c?.made?h-.03:h,white?C.pale:C.iron,a,'jamb'); // finished, it ends under its plate, not level with it
      for(const v of [0,.56,h-.38])k.box(q,2.23,2.23,y+v,.38,white?C.linen:C.umber,a);
      if(kind==='l')lamp(k,q,y+h,2.56,a);
      if(drums){
        k.drum(q,1.61,y+h,2.76,C.ink,12);
        k.drum(q,1.72,y+h+2.76,.42,C.brass,12);
      }
    }
  }
  if(kind==='l')return;
  if(kind==='v'||shelf)rib(k,p,a,y+h,r+.62,1.87,1.36);
  else {
    truss(k,p,a,r*2+.83,y+h);
    if(kind==='p'||white)hanging(k,p,a,y+h,4.64,6.08,white?'white':'struck');
    if(kind==='c') {
      for(const s of sides) {
        const q=at(p,a,s*r*.43);
        rod(k,q,q,y+h,y+h-3.26,.087,C.iron);
        k.drum(q,1.23,y+h-3.55,.3,C.bronze,10);
        for(const t of [-1,0,1])candle(k,at(q,a,t*.59),y+h-3.25,t?.61:.98);
      }
    }
  }
}

// B and D are shelf and drawer galleries, P a hanging proof, V a
// stone vault, C a candle gantry, I ink drums, L lamps, W blank linen.
// A single red rule follows the measured main route until it reaches
// the unlettered gallery. Side routes and white linen stay unmarked.
export function passages(n,profile) {
  return Object.fromEntries(Array.from(profile,(type,i)=>['p-a'+n+'-'+(i+1),(k,b)=>{
    if(b.way==='main'&&type!=='W')for(const [w,y,c] of line)k.run(b,0,w,c,y+.022);
    const l=b.s1-b.s0,t=type.toLowerCase();
    const count=Math.max(1,Math.round(l/29));
    for(let j=0;j<count;j++)station(k,b,(j+.5)/count,j%2&&count>2?'l':t);
  }]));
}

// Give the common breakable panel a local face. Its new parts belong to
// the same removable batch. The empty last bay has no print or gold.
export function seal(k,b) {
  latch(k,b);
  const d=k.c.lay.plan.items.find(t=>t.type==='door'),p=[d.x,d.y];
  const a=angle(b.A,b.C)+E,y=k.c.lay.ground(...p);
  const q=at(p,a,0,.59),blank=k.folder==='behind-the-veil';
  k.box(q,d.w-.12,.16,y+.13,3.87,blank?C.linen:C.oak,a);
  if(!blank)contents(k,at(q,a,0,.1),a,d.w-.27,y+.24,3.57,
    ['admissions','the-catalogue','keep-it-dark','the-warrant'].includes(k.folder)?'drawers':'books');
}
