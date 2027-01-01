import { Blocks, C, lerp, len, angle, at, box2 } from './blocks.js';
import { arch, pier } from './vault.js';

const on = p => [p.x,p.y];
const round = p => p.map(x=>Math.round(x*100)).join(',');
const center = p => [p.x,p.z];
const curb = (s,d) => [s.n.x*d,s.n.y*d];
const plus = (p,q) => [p[0]+q[0],p[1]+q[1]];

// Work from the exposed boundary of the floor union. A cut for a
// diagonal stair through an octagon can take part of two wall faces.
export function paving(c,p) {
  const k=new Blocks(c,p), P=p.outline, o=center(p), depth=Math.min(28,8+p.bound*.43);
  const inset=s=>P.map(v=>lerp(o,v,s));
  k.layer='deck';
  k.slab(inset(.6),-depth,depth-5,C.bed,inset(.94));
  k.slab(inset(.94),-5,2.9,C.base,P);
  k.slab(P,-2.1,1.62,C.ash);
  k.slab(P,-.48,.48,C.floor);
  const posts=new Set();
  const open=['ignace-drum','uncounted-rotunda','shadow-play'].includes(p.id);
  for(const e of c.lay.edges) {
    if(e.source.item.id!==p.id) continue;
    const l=on(e.a),r=on(e.b),d=len(l,r);
    if(d<.035) continue;
    const a=angle(l,r),mid=lerp(l,r,.5);
    const low=open && mid[1]>p.z+9;
    const side=(v,y,h,w,col)=>k.box(plus(mid,curb(e,v)),d+.036,w,y,h,col,a,'parapet');
    side(-.05,-.9,.52,.52,C.course);
    side(.01,-.45,.54,.56,C.light);
    side(0,.08,low?.4:.65,.42,C.course);
    side(0,low?.47:.72,.15,.56,low?C.brass:C.light);
    if(d>4 && !open) {
      side(.97,.002,.012,.13,C.seam);
      const n=Math.ceil(d/8);
      for(let i=0;i<=n;i++) {
        const u=lerp(l,r,i/n);
        if(posts.has(round(u)))continue;
        posts.add(round(u));
        k.box(u,.62,.62,0,1.15,C.stone,a,'post');
      }
    }
  }
  const dia=c.lay.items.get(p.id).clear;
  if(dia) {
    k.fit?.circles.push({what:p.id,x:p.x,z:p.z,radius:dia/2});
    // A low-contrast witness line at the exact promised fighting diameter.
    k.ring(o,dia/2+.07,.14,.012,.008,C.seam,0,360,96);
  }
  k.layer='structure';
  return k;
}

function drawFlight(k,b) {
  const a=angle(b.A,b.C), pos=(u,v=0)=>at(b.A,a,u,v);
  // The little tongues under either landing fill all the triangles where
  // a crossing enters obliquely. They are below the paving by 15 mm.
  for(const [i,part] of b.parts.entries()){
    const [t0,t1,h0,h1]=part;
    const l=i===0?0:t0, r=i===b.parts.length-1?b.L:t1;
    const slope=Math.abs(h1-h0)>.005, steps=slope?b.steps:1;
    k.rake(pos(l),pos(r),b.w*2,h0-2.32,h1-2.32,2.12,C.ash,'bridge');
    for(let j=0;j<steps;j++){
      const start=l+(r-l)*j/steps, end=l+(r-l)*(j+1)/steps;
      const top=h0+(h1-h0)*(j+.5)/steps-.015;
      k.bar(pos(start),pos(end),b.w*2,top-.38,.38,C.path,'tread');
      if(slope) {
        const t=h0<h1?start+.048:end-.048;
        k.bar(pos(t,-b.w),pos(t,b.w),.088,top,.01,C.seam,'nosing');
      }
    }
    for(const s of [-1,1]) {
      const v=s*(b.w-.96);
      if(!slope) k.bar(pos(t0+.04,v),pos(t1-.04,v),.18,h0-.008,.012,b.way==='main'?C.brass:C.seam,'inset');
    }
  }
  // Edge pieces can start or end beyond the centre-line cuts.
  // Split at each change of gradient, including the lower landing.
  for(const edge of k.c.lay.edges) {
    if(edge.source.item.id!==b.id) continue;
    const m=on(edge.a), n=on(edge.b);
    const t=p=>(p[0]-b.A[0])*b.d[0]+(p[1]-b.A[1])*b.d[1];
    const ta=t(m), tb=t(n);
    if(len(m,n)<.035) continue;
    const ts=[0,...b.parts.slice(1).map(([v])=>(v-ta)/(tb-ta)).filter(v=>v>0&&v<1),1].sort((x,y)=>x-y);
    const height=p=>edge.source.heightAt({x:p[0],y:p[1]});
    for(let j=1;j<ts.length;j++) {
      const p=lerp(m,n,ts[j-1]), q=lerp(m,n,ts[j]);
      if(len(p,q)<.015) continue;
      const y=height(p), h=height(q);
      k.rake(p,q,.54,y-.45,h-.45,.61,C.course,'parapet');
      k.rake(p,q,.35,y+.14,h+.14,.68,C.stone,'parapet');
      k.rake(p,q,.53,y+.81,h+.81,.18,C.light,'parapet');
      k.rake(p,q,.46,y-2.43,h-2.43,.43,C.base,'bridge');
    }
    const count=Math.ceil(len(m,n)/6.8);
    for(let i=0;i<=count;i++) {
      const p=lerp(m,n,i/count);
      k.box(p,.6,.61,height(p)-.12,1.47,C.light,a,'post');
    }
  }
}

// A viaduct seen from below is a series of arches with real pier bases.
// The deck, rather than the void underneath it, is the datum of a road.
function viaduct(k,b) {
  const a=angle(b.A,b.C), L=b.s1-b.s0, count=Math.max(1,Math.round(L/23)), span=L/count;
  const h=Math.min(...b.parts.flatMap(s=>s.slice(2)))-3, spring=h-span*.51;
  const atSpan=(i,s=0)=>at(b.A,a,b.s0+i*span,s);
  const bed=i=>k.c.lay.floor.roads.find(x=>x.item.id===b.id).heightAt({x:atSpan(i)[0],y:atSpan(i)[1]});
  for(let i=0;i<=count;i++) {
    const pt=atSpan(i);
    k.box(pt,2.6,b.w*1.95,spring-8,bed(i)-spring+6.4,C.base,a,'pier');
    k.box(pt,3.35,b.w*2.02,spring-.69,.7,C.ash,a,'pier');
    k.box(pt,3,b.w*1.92,spring-8.3,.6,C.bed,a,'pier');
    if(i<count) for(const s of [-1,1]){
      arch(k,atSpan(i,s*(b.w-1)),atSpan(i+1,s*(b.w-1)),spring,h-spring,
        {band:1.23,depth:1.99,color:C.base});
    }
  }
}

export function road(c,b) {
  const k=new Blocks(c,b,0), a=angle(b.A,b.C);
  k.layer='deck';
  drawFlight(k,b);
  k.layer='structure';
  if(b.way!=='secret') viaduct(k,b);
  const r=c.lay.floor.roads.find(q=>q.item.id===b.id);
  const y=t=>r.heightAt({x:at(b.A,a,t)[0],y:at(b.A,a,t)[1]});
  // Keep a continuous 3 m approach from beyond either end. The sealed
  // panels are tested separately before and after opening.
  if(b.way!=='secret') {
    for(const [t,sign] of [[b.s0,1],[b.s1,-1]]) k.fit?.approaches.push({
      what:b.id,a:at(b.A,a,t-3.25*sign),b:at(b.A,a,t+4*sign),width:3
    });
  }
  if(b.way==='secret') {
    const p=at(b.A,a,b.s0+.7), q=at(b.A,a,b.s1-1);
    for(const s of [-1,1]) {
      const mid=at(lerp(p,q,.5),a,0,s*(b.w+.78));
      k.box(mid,len(p,q),1.98,y(b.s0)-.65,5.9,C.base,a,'wall');
    }
  }
  cloister(k,b);
  k.flush();
}

// What stands along a way: whole bays, or what is left of them.
export function cloister(k,b) {
  // Open bridge, intact cloister or a line of snapped transverse ribs.
  const bay=b.id==='gallery-to-nave'?15:b.id==='drum-to-apse'?20:b.way==='secret'?7.7:11.5;
  const a=angle(b.A,b.C), r=k.c.lay.floor.roads.find(q=>q.item.id===b.id);
  const y=t=>r.heightAt({x:at(b.A,a,t)[0],y:at(b.A,a,t)[1]});
  const n=Math.max(1,Math.floor((b.s1-b.s0-5)/bay));
  const open=['threshold-to-nave','nave-to-tower','vestibule-to-east','vestibule-to-west','inner-to-drum',
    'late-to-benches','stage-to-apse','hoist-to-stage','lamps-to-crane','rotunda-to-exit'].includes(b.id);
  const cloister=['aisle-to-saint','portal-to-vestibule','porch-to-aisle',
    'door-to-lamps','benches-to-cutting','aisles-to-rotunda'].includes(b.id);
  const broken=['drum-to-apse','gallery-to-nave','west-to-inner',
    'hoist-to-apse','crane-to-rotunda','lamps-to-aisles'].includes(b.id);
  // The acute gallery approach reaches the wall on its right first.
  const farMargin=b.id==='gallery-to-nave'?10:4.5;
  const stations=[];
  for(let i=0;i<=n;i++) {
    const t=b.s0+4.5+(b.s1-b.s0-4.5-farMargin)*i/n, v=y(t);
    const clipped=broken && (i%3!==0 && i!==n);
    const support=(open || clipped)?1.65: b.way==='secret'?1.1:1.85;
    const spring=b.way==='secret'?4.4:cloister?9.6:8.2;
    const pts=[-1,1].map(s=>at(b.A,a,t,s*(b.w+support*.31)));
    const hs=pts.map((p,j)=>{
      const size=open?1.25+((i+j)%3===0?.74:0):clipped && i%2===j?2.05+i%4:spring;
      if(k.carve) {
        k.box(p,support*1.15,support*1.15,v-2.5,2.5,C.base,a,'footing');
        k.c.lay.block(box2(p,support*1.05,support*1.05,a));
        pier(k,p,size,support,a,{y:v,snapped:size!==spring});
        return size;
      }
      k.box(p,support,support,v-2.5,2.57,C.base,a,'footing');
      k.box(p,support,support,v,.52,C.course,a,'pier');
      k.box(p,support*.82,support*.82,v+.47,size-.5,C.stone,a,'pier');
      k.box(p,support*.96,support*.96,v+size-.2,.25,C.light,a,'pier');
      return size;
    });
    if(!open) arch(k,...pts,v+spring,(b.w+support*.22)*1.26,{
      band:support*.39,depth:support*.68,trim:cloister,
      cut:clipped?hs.map(h=>h===spring?.42:0):[1,1]
    });
    if(cloister && stations.length) for(const j of [0,1]){
      const prev=stations.at(-1);
      arch(k,prev[j],pts[j],v+spring,len(prev[j],pts[j])*.58,{depth:.94,band:.72});
    }
    stations.push(pts);
  }
}

export function props(k) {
  const {lay}=k.c, p=k.part;
  k.layer='marks';
  for(const item of lay.plan.items.filter(q=>q.parent===p.id)){
    const loc=[item.x,item.y];
    if(item.type==='treasure') {
      k.box(loc,1.6,.94,0,.7,C.iron);
      k.box(loc,1.64,.97,.7,.19,C.brass);
      k.box(loc,.21,.1,.52,.32,C.light,0);
      k.stop(box2(loc,1.6,.94));
    }
    if(item.type==='exit'||item.type==='start') {
      k.ring(loc,1.7,.17,.021,.016,item.type==='exit'?C.mark:C.iron,0,360,32);
    }
    if(item.type==='boss'||item.type==='enemy') {
      // These discs are position witnesses, never obstacles or live foes.
      const r=item.type==='boss'?1.35:item.id.startsWith('champion')?.94:.61;
      for(let i=0;i<(item.count??1);i++){
        const mark=item.count>1?at(loc,Math.PI*2*i/item.count,item.radius):loc;
        k.ring(mark,r,.095,.026,.01,C.iron,0,360,24);
        k.drum(mark,r*.25,.026,.02,C.brass,12);
      }
    }
  }
  k.layer='structure';
}

// Hidden routes stay closed until tested. Opening the panel in the
// review model and striking it in Explore remove the same collider.
export function partition(k,id,insert) {
  const {lay}=k.c, door=lay.items.get(id);
  const p=[door.x,door.y], a=door.angle*Math.PI/180;
  const grate=id==='furnace-secret-door';
  const wall=lay.floor.walls[0].source.item;
  for(const e of lay.floor.walls) {
    const u=on(e.a),v=on(e.b);
    k.bar(u,v,wall.width,0,wall.height,grate&&!k.carve?C.iron:C.ash,'wall');
    k.bar(u,v,wall.width+.23,wall.height-.22,.25,C.light);
    if(k.carve) k.dressed(u,v,wall.width,wall.height,p);
  }
  k.bar(at(p,a,-2.02),at(p,a,2.02),.85,4.45,wall.height-4.45,C.course,'lintel');
  k.layer='panel';
  if(insert) insert(k,p,a);
  else if(grate) {
    for(let i=-4;i<=4;i++) k.box(at(p,a,i*.46),.15,.62,0,4.46,C.iron,a,'grate');
    for(const y of [.17,1.63,4.07]) k.box(p,4,.74,y,.21,C.recess,a,'grate');
  } else {
    for(const s of [-1,1]) k.box(at(p,a,s*1.035),1.94,.8,0,4.45,C.ash,a,'door');
    k.box(p,.125,.76,0,4.45,C.brass,a,'crack');
  }
  k.layer='structure';
  const near=({x,z})=>Math.hypot(x-door.x,z-door.y)<4.0;
  lay.canStrike=o=>lay.doors().length>0 && near(o);
  lay.unseal=()=>{
    lay.open(door.id);
    if(k.c.panel) k.c.panel.visible=false;
  };
  k.c.watching.push(({p})=>{
    if(!lay.canStrike(p)) return;
    if(p.act?.id==='attack' && p.act.t>.12 || p.act?.id==='dodge') lay.unseal();
  });
}
