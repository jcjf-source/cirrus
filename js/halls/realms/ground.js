// Sheet edges come from the union of the plan polygons. Keep the coping
// off the bridge mouths and express every change of level on both sides.
import { ShapeUtils,Vector2 } from '../../three.js';
import { H as court,at,angle,box2,len,lerp,rad } from '../hours/kit.js';

const flags=[0xdad6cb,0xdad7ce,0xe2dfd3,0xd3d2c9,0xdddace,0xd9d5cc];
const point=q=>[q.x,q.y];

// Slice a field of flags along the outline, including the oblique
// corners. The continuous bed below them shows through the joints.
function clip(P,axis,cut,sign) {
  if(P.length<3)return [];
  const Q=[];
  let l=P.at(-1),u=(l[axis]-cut)*sign;
  for(const r of P){
    const v=(r[axis]-cut)*sign;
    if((v>0)!==(u>0))Q.push(lerp(l,r,u/(u-v)));
    if(v<=0)Q.push(r);
    l=r;u=v;
  }
  return Q.filter((p,i)=>len(p,Q[(i+1)%Q.length])>.001);
}
function paving(k,P,o,a) {
  if(k.c.paving)return k.c.paving(k,P,o,a);
  const H=k.palette??court;
  // Cut flags in the room's frame so their joints meet the coping squarely.
  if(a)P=P.map(([x,z])=>at([0,0],-a,x-o[0],z-o[1]));
  const tiles=H.tiles??flags;
  const x=P.map(q=>q[0]),z=P.map(q=>q[1]);
  const lo=Math.min(...x),top=Math.min(...z);
  const n=Math.ceil((Math.max(...x)-lo)/(H.dx??4.6)),m=Math.ceil((Math.max(...z)-top)/(H.dz??4.45));
  const w=(Math.max(...x)-lo)/n,d=(Math.max(...z)-top)/m;
  for(let i=0;i<n;i++){
    const strip=clip(clip(P,0,lo+i*w,-1),0,lo+(i+1)*w-.049,1);
    for(let j=0;j<m;j++){
      const tile=clip(clip(strip,1,top+j*d,-1),1,top+(j+1)*d-.046,1);
      if(tile.length>2) k.slab(a?tile.map(([x,z])=>at(o,a,x,z)):tile,-.062,.062,
        tiles[H.checkers?(i+j)%2:(i*13+j*17+i*j)%tiles.length]);
    }
  }
}

const area=P=>P.reduce((s,[x,z],i)=>{const [u,w]=P[(i+1)%P.length];return s+x*w-u*z;},0)/2;

// Most rooms narrow towards their middle. The middle of a curved walk lies
// out over the void, so a hollow outline steps in from its own edge instead.
function outline(P,o) {
  const n=P.length,A=area(P),side=Math.sign(A);
  const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
  const Q=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),hull=[];
  for(const pts of [Q,[...Q].reverse()]) {
    const line=[];
    for(const q of pts){while(line.length>1&&turn(line.at(-2),line.at(-1),q)<=0)line.pop();line.push(q);}
    hull.push(...line.slice(0,-1));
  }
  if(Math.abs(A)>.93*Math.abs(area(hull)))
    return {hollow:false,loop:s=>P.map(q=>lerp(o,q,s)),inset:(q,i,s)=>lerp(o,q,s)};
  const half=2*Math.abs(A)/P.reduce((s,q,i)=>s+len(q,P[(i+1)%n]),0);
  const normal=i=>{const a=angle(P[i],P[(i+1)%n]);return [-side*Math.sin(a),side*Math.cos(a)];};
  const loop=s=>P.map((q,i)=>{
    const a=normal((i+n-1)%n),b=normal(i),d=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]),t=(1-s)*half/d;
    return [q[0]+(a[0]+b[0])*t,q[1]+(a[1]+b[1])*t];
  });
  // A point on edge i.
  const inset=(q,i,s)=>{const v=normal(i);return [q[0]+v[0]*(1-s)*half,q[1]+v[1]*(1-s)*half];};
  const parts=ShapeUtils.triangulateShape(P.map(([x,z])=>new Vector2(x,z)),[]);
  return {hollow:true,loop,inset,parts};
}

// Blocks draws the top of a slab as a fan, which would fill the hollow side.
function course(k,shape,y,h,color,low,high=low) {
  const a=shape.loop(low),b=shape.loop(high);
  if(!shape.hollow)k.slab(a,y,h,color,b);
  else for(const t of shape.parts)k.slab(t.map(i=>a[i]),y,h,color,t.map(i=>b[i]));
}

function foundation(k,p,o) {
  const H=k.palette??court;
  const shape=outline(p.outline,o);
  const r=p.bound, h=Math.min(29,r*.88),deep=p.id==='thirteenth-dial';
  if(k.c.keel)k.c.keel(k,o,p.outline,h);
  else course(k,shape,-h-6,h-1.2,deep?H.shade:H.slate,.43,.82);
  course(k,shape,-7.2,4.85,H.base,.79,.925);
  course(k,shape,-2.35,.78,H.stone,.947,.99);
  course(k,shape,-1.57,.31,H.bronze,.993);
  course(k,shape,-1.26,.74,H.pale,1);
  course(k,shape,-.52,.47,H.seam,1.006);

  // Individual buttresses break up the silhouette in a view back
  // across the void. Their ends stop short of the foundation's keel.
  for(let i=0;i<p.outline.length;i++){
    const l=p.outline[i],q=p.outline[(i+1)%p.outline.length],a=angle(l,q);
    const n=Math.ceil(len(l,q)/8.4);
    for(let j=0;j<n;j++) {
      if(p.outline.length===40&&i%2===0)continue;
      const pos=lerp(l,q,(j+.5)/n),d=6.8+((j*7+i*11)%5)*.88;
      const head=shape.inset(pos,i,.964),foot=shape.inset(pos,i,.787);
      k.slab(box2(foot,1.77,1.96,a),-d,d-2.2,H.stone,box2(head,2.45,2.48,a));
      k.slab(box2(head,2.66,2.63,a),-2.23,.66,H.pale);
    }
  }
  if(k.fit) k.fit.decks.push({P:p.outline,y:p.y});
}

function coping(k,l,q,boss) {
  if(k.c.balustrade)return k.c.balustrade(k,l,q,boss);
  const H=k.palette??court;
  const d=len(l,q), a=angle(l,q);
  if(d<.16)return;
  const h=boss?.55:.78,n=Math.max(1,Math.round(d/5.4));
  k.bar(l,q,.64,-.21,.39,H.pale,'edge');
  k.bar(l,q,.57,h-.17,.17,H.marble,'edge');
  k.bar(l,q,.485,h-.208,.04,H.brass,'edge');
  const count=Math.max(1,Math.round(d/.99));
  for(let i=0;i<count;i++){
    const pt=lerp(l,q,(i+.5)/count);
    k.box(pt,.225,.253,.178,h-.37,H.stone,a,'baluster');
  }
  for(let i=0;i<n;i++){
    const u=lerp(l,q,(i+.5)/n);
    k.box(u,.56,.59,0,h-.08,H.marble,a,'coping');
    if(!boss) k.box(u,.64,.635,h-.09,.137,H.brass,a,'coping');
  }
}

export function deck(k,bed) {
  const H=k.palette??court;
  const p=k.part, lay=k.c.lay,q=lay.items.get(p.id),o=[p.x,p.z],P=p.outline;
  k.layer='deck'; p.surface=H.surface??'marble';
  // A recessed mechanism can supply its own foundation and surface.
  // The room perimeter and every bridge opening still come from the plan.
  if(bed)bed(k);
  else {
    foundation(k,p,o);
    paving(k,P,o,rad(q.angle||0));
  }
  const shape=outline(P,o);
  for(let i=0;i<P.length;i++) {
    const l=P[i],r=P[(i+1)%P.length];
    for(const [w,t,c] of [[.46,.049,H.stone],[.127,.073,H.brass]]){
      k.bar(shape.inset(l,i,1-t),shape.inset(r,i,1-t),w,-.055,.062,c,'paving');
    }
  }
  if(H.rails!==false)for(const e of lay.edges)if(e.source.item.id===p.id)coping(k,point(e.a),point(e.b),p.boss);
}

// Build a half-elliptical opening through the spandrel. The underside
// stays open between piers instead of walling off adjacent routes.
function vault(k,pos,a,t,u,y0,y1,w) {
  const H=k.palette??court;
  const L=u-t,n=Math.max(1,Math.round(L/24)),span=L/n;
  const radius=span/2, h=Math.min(12,radius*.86);
  const floor=s=>y0+(y1-y0)*(s-t)/L;
  for(let i=0;i<n;i++){
    const start=t+i*span, centre=pos(start+radius);
    if(h>2.8)k.c.archivolt?.(k,centre,a,radius,h,floor(start+radius),w);
    const pt=(j,depth=0)=>{
      const v=-Math.PI/2+j*Math.PI/12,x=(radius-depth)*Math.sin(v);
      return [x,floor(start+radius+x)-2.23-h+(h-depth)*Math.cos(v)];
    };
    for(let j=0;j<12;j++){
      const l=pt(j),q=pt(j+1);
      k.section(centre,a,[l,q,[q[0],floor(start+radius+q[0])-1.06],
        [l[0],floor(start+radius+l[0])-1.06]],2*w-.37,H.stone);
      k.section(centre,a,[l,q,pt(j+1,.73),pt(j,.73)],2*w+.08,H.pale);
    }
  }
  for(let i=0;i<=n;i++){
    const v=t+i*span,p=pos(v),y=floor(v),height=i===0||i===n?h+5.9:h+14.1;
    k.slab(box2(p,1.88,w*1.22,a),y-height,height-1.03,H.base,box2(p,3.1,w*2.03,a));
    k.slab(box2(p,3.15,w*2.14,a),y-3.74,.57,H.pale);
    k.slab(box2(p,3.21,w*2.18,a),y-3.18,.19,H.bronze);
  }
}

function edge(k,l,r,y,a) {
  if(k.c.balustrade)return k.c.balustrade(k,l,r,false,y);
  const H=k.palette??court;
  const d=len(l,r);
  if(d<.09)return;
  const n=Math.max(1,Math.ceil(d/6.8));
  k.rake(l,r,.6,y(l)-1.16,y(r)-1.16,1.32,H.pale,'edge');
  k.rake(l,r,.65,y(l)-.88,y(r)-.88,.137,H.bronze,'edge');
  k.rake(l,r,.38,y(l)+.688,y(r)+.688,.177,H.marble,'coping');
  k.rake(l,r,.315,y(l)+.621,y(r)+.621,.076,H.brass,'coping');
  for(let i=0;i<=n;i++){
    const p=lerp(l,r,(i+.038)/(n+.076));
    k.box(p,.49,.519,y(p)-.1,.956,H.stone,a,'coping');
  }
  const count=Math.ceil(d/1.23);
  for(let i=0;i<count;i++){
    const p=lerp(l,r,(i+.5)/count);
    k.box(p,.174,.221,y(p)+.116,.574,H.pale,a,'baluster');
  }
}

export function crossing(k,b,begin=0,finish=b.L) {
  const H=k.palette??court;
  const lay=k.c.lay,r=lay.floor.roads.find(q=>q.item.id===b.id);
  const a=angle(b.A,b.C),pos=(t,v=0)=>at(b.A,a,t,v), hand=b.id==='p-pivot-dial';
  const dark=b.id==='p-pit-dial'||b.id==='p-dial-slot';
  k.layer='deck';b.surface=hand||dark?'stone':H.surface??'marble';
  const treads=H.treads??H.tiles??flags;
  for(const [i,[t0,t1,y,h]] of b.parts.entries()){
    const l=i===0?begin:t0,u=i===b.parts.length-1?finish:t1,slope=Math.abs(y-h)>.01;
    k.rake(pos(l),pos(u),2*b.w,y-1.43,h-1.43,1.29,hand||dark?H.bronze:H.stone,'deck');
    if(hand) {
      k.bar(pos(l),pos(u),b.w*2,y-.185,.171,H.brass,'deck');
      continue;
    }
    const n=slope?b.steps:Math.max(1,Math.ceil((u-l)/3.26));
    for(let j=0;j<n;j++) {
      const start=l+(u-l)*j/n,end=l+(u-l)*(j+1)/n;
      const top=y+(h-y)*(j+.5)/n-.022;
      if(k.c.ashlar&&!slope&&!dark)k.c.ashlar(k,b,a,pos,start,end,top,treads,i+j);
      else k.bar(pos(start),pos(end-(slope?.003:.049)),2*b.w,top-.284,.284,
        dark?H.iron:treads[(i+j)%treads.length],'tread');
      if(slope){
        const t=y<h?start+.074:end-.074;
        k.bar(pos(t,-b.w),pos(t,b.w),.114,top,.021,j%6?H.stone:H.brass,'nosing');
      }
    }
    if(!slope)for(const s of [-1,1]) {
      const line=v=>pos(v,s*(b.w-.89));
      k.bar(line(l),line(u),.143,y-.145,.134,H.brass,'paving');
    }
  }
  if(b.way!=='secret')for(const [t,s] of [[b.s0,1],[b.s1,-1]]) {
    k.fit?.approaches.push({what:b.id,a:pos(t-s*3.25),b:pos(t+s*4),width:3});
  }
  // The clock hand has its own brass girder, gear train and pendulum.
  if(hand)return;
  for(const [l,u,y,h] of b.parts){
    if(h===y && u-l>6 && H.vaults!==false)vault(k,pos,a,l,u,y,h,b.w);
  }
  const y=p=>r.heightAt({x:p[0],y:p[1]});
  const t=p=>(p[0]-b.A[0])*b.d[0]+(p[1]-b.A[1])*b.d[1];
  for(const e of lay.edges){
    if(e.source!==r)continue;
    const l=point(e.a),q=point(e.b),d=t(q)-t(l);
    if(Math.abs(d)<.01)continue;
    const stops=[0,...b.parts.slice(1).map(([u])=>(u-t(l))/d).filter(s=>s>0&&s<1),1].sort((x,z)=>x-z);
    if(H.rails!==false)for(let i=1;i<stops.length;i++)edge(k,lerp(l,q,stops[i-1]),lerp(l,q,stops[i]),y,a);
  }
}
