// The exposed movements of the organ. Pinions have a bore, a stepped
// boss and open spokes; the axle goes all the way through both cheeks.
import { TAU, cyl, tor, box } from '../gfx.js';
import { Kit, lathe } from '../props.js';
import { put } from '../terrace_parts.js';
import { BOTH, BRASS, GOLD, LEAD, rod } from './stone.js';

const { PI, sin, cos, hypot }=Math;
export function gear(K,x,y,z,r,teeth,colour=BRASS) {
  const band = points => K.add(lathe(points.map(([u,v])=>[r*u,r*v]),teeth),colour,
    {p:[x,y,z],r:[PI/2,0,0],tex:['worn']});
  band([[.72,-.09],[.89,-.09],[.92,-.06],[.92,.06],[.89,.09],[.72,.09],[.72,-.09]]);
  band([[.11,-.16],[.23,-.16],[.29,-.08],[.29,.08],[.23,.16],[.11,.16],[.11,-.16]]);
  for (let i=0;i<teeth;i++) {
    const a=i*TAU/teeth;
    K.add(box(2.55*r/teeth,.14*r,.138*r),colour,{p:[x+.94*r*sin(a),y+.94*r*cos(a),z],r:[0,0,-a]});
    if (i%4!==0) continue;
    const p = (u,v)=>[x+u*r*sin(a),y+u*r*cos(a),z+v*r];
    rod(K,p(.19,0),p(.85,0),.081*r,colour,.05*r);
    K.add(cyl(.039*r,.039*r,.21*r,6),GOLD,{p:p(.792,0),r:[PI/2,0,0]});
  }
  for (const s of BOTH) K.add(tor(.865*r,.018*r,teeth),GOLD,{p:[x,y,z+s*.093*r]});
}

// Lift the moving piece out of the static batch. Cull and dispose it
// with the rest of the world. Reduced motion keeps the last known pose.
export function rotor(c,x,y,z,yaw,axis,angle,carve) {
  const K=new Kit();
  carve(K);
  const m=put(c.w,K,x,y,z,yaw,false);
  m.receiveShadow=true;
  c.w.anim.push((time,steady)=>{
    if (!steady) {
      m.rotation.set(0,yaw,0);
      m.rotation[axis]=angle(time);
      m.rotation.order='YXZ';
    }
  });
}

// A short chain uses real opposed links. On long runs the hanging cable
// takes the same catenary, with rings only at the two anchor points.
export function chain(k,a,b,sag=.48,thickness=.055) {
  const length=hypot(...a.map((x,i)=>x-b[i])), links=Math.max(2,Math.ceil(length/(thickness*4.3)));
  let previous=a;
  for (let i=0; i<links; i++) {
    const t=(i+1)/links, p=a.map((x,j)=>x+(b[j]-x)*t);
    p[1]-=4*sag*t*(1-t);
    rod(k,previous,p,thickness,LEAD,thickness,4);
    if (i%3===0 || i===links-1) k.add(tor(thickness*1.47,thickness*.51,7),BRASS,{p,r:[i%2*PI/2,0,0]});
    previous=p;
  }
}
