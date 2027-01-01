// The fittings on a specimen case, the collector and both halves of a
// broken pin use the same turned brass profiles. Local +z faces the viewer.
import { at } from '../../hours/kit.js';
import { C, S } from '../flora.js';

export const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
export const loop=(n,f)=>Array.from({length:n},(_,i)=>f(2*Math.PI*i/n,i));

export function upright(k,p,a=0,y=0,scale=1) {
  return (x,h,z=0)=>k.v(at(p,a,x*scale,z*scale),y+h*scale);
}

export function stud(k,q,r,coat=k.coat(C.brass),n=8) {
  const [x,y,z]=q;
  k.lathe([x,z],y-k.y,[[.02*r,-r],[.76*r,-.63*r],[r,0],[.76*r,.63*r],[.02*r,r]],coat,{n});
}

export function finial(k,p,y,h,a=0) {
  const rows=[[.19,0],[.21,.05],[.20,.12],[.094,.15],[.081,.25],[.135,.34],
    [.15,.43],[.11,.51],[.072,.56],[.097,.61],[.06,.69],[.003,1]];
  k.lathe(p,y,rows.map(([r,u])=>[r*h,u*h]),k.coat(C.brass),{n:12,a,flute:.17,lobes:6});
  k.drum(p,.147*h,y+.172*h,.061*h,C.copper,10,.117*h,a);
}

// Curled lips of two leaves meet in the middle of a lancet. The narrow
// return curls are soldered to the rim and carry a single contrasting bead.
export function tracery(k,point,w,h,tone=C.brass) {
  for(const s of S) {
    const tip=path(9,t=>point(s*w*Math.sin(t*Math.PI)*(.4+.51*t),h*(.13+.87*t)));
    k.tube(tip,w*.055,k.coat(tone),{n:5});
    const curl=path(10,t=>{
      const r=.35-.23*t,theta=1.64*Math.PI*t;
      return point(s*w*(.32+r*Math.cos(theta)),h*(.55+r*.44*Math.sin(theta)));
    });
    k.tube(curl,w*.043,k.coat(C.bronze),{n:5});
    stud(k,curl.at(-1),.079*w,k.coat(tone),6);
  }
  k.tube([point(0,0),point(0,h*.8)],.046*w,k.coat(C.bronze),{n:6});
  stud(k,point(0,.73*h),.131*w,k.coat(C.cream),8);
}
