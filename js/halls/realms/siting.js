// Where things can stand. Both helpers read the finished floor, so a room or
// a horizon can be dressed without a table of coordinates for each plan.
import { angle, at, len, lerp } from '../hours/kit.js';

function near(p,a,b) {
  const dx=b[0]-a[0],dz=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1);
  return len(p,lerp(a,b,Math.max(0,Math.min(1,t))));
}

// Walk round a room a little inside its edge. Skip the mouth of every road,
// and anything that would leave less than a full lane between two objects.
export function border(k,{inset=3,step=12,size=3,from=.5},draw) {
  const {lay}=k.c,p=k.part,n=p.outline.length,out=[];
  const roads=lay.B.filter(b=>lay.P[b.a]===p||lay.P[b.b]===p);
  const area=p.outline.reduce((s,[x,z],i)=>{const [u,w]=p.outline[(i+1)%n];return s+x*w-u*z;},0);
  const edges=p.outline.map((l,i)=>[l,p.outline[(i+1)%n]]),total=edges.reduce((s,[l,r])=>s+len(l,r),0);
  const count=Math.max(1,Math.round(total/step));
  for(let j=0;j<count;j++) {
    let t=(j+from)*total/count,i=0;
    while(i<n-1&&t>len(...edges[i]))t-=len(...edges[i++]);
    const [l,r]=edges[i],a=angle(l,r),q=at(l,a,t,area>0?inset:-inset);
    if(edges.some(e=>near(q,...e)<inset-.05))continue;
    if(roads.some(b=>near(q,b.A,b.C)<b.w+size*.75+.7))continue;
    if(out.some(v=>len(q,v)<size+4))continue;
    if(len(q,[p.x,p.z])<7)continue;
    out.push(q);
    draw(q,area>0?a:a+Math.PI,out.length-1);
  }
  return out;
}

// How far a point is from the nearest floor
export const gap=(lay,p)=>Math.min(
  ...lay.P.flatMap(r=>r.outline.map((l,i)=>near(p,l,r.outline[(i+1)%r.outline.length]))),
  ...lay.B.map(b=>near(p,b.A,b.C)-b.w));

// Come in towards the plan from each bearing and stop a given distance short
// of its floors. The middle of the plan is never used, so nothing that stands
// here can come between the camera and a room.
export function skirts(lay,{count=6,clear=24,turn=0,only=()=>true}) {
  const xs=lay.P.map(p=>p.x),zs=lay.P.map(p=>p.z);
  const c=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2];
  const spots=[];
  for(let i=0;i<count;i++) {
    if(!only(i))continue;
    const a=(turn+i*360/count)*Math.PI/180,ray=d=>[c[0]+d*Math.sin(a),c[1]-d*Math.cos(a)];
    let d=560;
    while(d>40&&gap(lay,ray(d-6))>clear)d-=6;
    spots.push({p:ray(d),a,i});
  }
  return spots;
}

// The open sky a court looks out on, straight past the camera of its key view
export function beyond(lay,id,distance,clear) {
  const p=lay.at(id),yaw=p.focus.yaw;
  let d=distance;
  const spot=()=>[p.x-d*Math.sin(yaw),p.z-d*Math.cos(yaw)];
  while(d<700&&gap(lay,spot())<clear)d+=8;
  return {p:spot(),a:-yaw};
}
