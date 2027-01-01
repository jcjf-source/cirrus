// On the low walk the film of water takes an impression from each
// eclipse. Keep a small trail in world space. Reusing a room or
// jumping the camera must never draw steps between the two places.
import { Vector4 } from '../../../three.js';

const count=14, interval=.87, life=2.72;

export function steps(c) {
  const {lay,w}=c, walk=lay.at('wet-walk');
  const uniform={value:Array.from({length:count},()=>new Vector4(0,0,0,-life))};
  let X,Z,side=1,i=0;
  c.watching.push(({p})=>{
    const {x,z}=p;
    if(Math.abs(x-walk.x)>walk.bound||Math.abs(z-walk.z)>walk.bound||lay.shapeOf(x,z)!==walk){
      X=undefined;
      return;
    }
    const dx=x-X,dz=z-Z,d=Math.hypot(dx,dz);
    if(X===undefined||d>3.8) {
      X=x;Z=z;
      return;
    }
    if(d<interval)return;
    const u=dx/d,v=dz/d;
    for(let r=interval;r<=d;r+=interval){
      X+=interval*u;
      Z+=interval*v;
      uniform.value[i].set(X+side*.176*v,Z-side*.176*u,Math.atan2(v,u),w.time.value);
      i=(i+1)%count;
      side=-side;
    }
  });
  return uniform;
}

export const printHead=`
uniform vec4 steps[${count}];
float impression(vec2 p,vec2 axis) {
  vec2 q=vec2(dot(p,axis),dot(p,vec2(axis.y,-axis.x)));
  vec2 heel=(q+vec2(.137,.0))*vec2(11.2,10.);
  vec2 toe=(q-vec2(.083,.0))*vec2(6.1,8.57);
  float d=min(dot(toe,toe),dot(heel,heel));
  return 1.-smoothstep(.64,1.34,d);
}
`;

export const prints=`
for(int j=0;j<${count};j++) {
  vec4 where=steps[j];
  float age=season-where.w;
  vec2 q=vGarden.xz-where.xy;
  if(age<0.||age>=${life}||dot(q,q)>.31)continue;
  vec2 axis=vec2(cos(where.z),sin(where.z));
  float fade=1.-smoothstep(.13,${life},age);
  float sun=impression(q-vec2(.122,.066),axis);
  float moon=impression(q-vec2(-.122,.066),axis);
  outgoingLight*=1.-.58*fade*max(sun,moon);
  outgoingLight+=fade*(vec3(.12,.062,.016)*sun+vec3(.053,.068,.163)*moon);
}
`;
