// A pair of brass leaves closes the garden's side passages. The masonry,
// hinges and fanlight stay on the bridge when the two leaves are struck.
import { at,hoop } from '../../hours/kit.js';
import { C,S } from '../flora.js';
import { finial,loop,path,stud,upright } from './metalwork.js';

const {PI,cos,sin}=Math;
const iron=0x302d31,patina=0x31524b;

export function door(k,b,p,a,h,w) {
  const U=upright(k,p,a,h);
  const gold=k.coat(C.brass),copper=k.coat(C.copper),dark=k.paint('metal',iron);
  const pipe=(path,r=.035,c=gold,n=6)=>k.tube(path,r,c,{n,cap:false});

  k.layer='structure';
  const bay=w/2+(b.w-w/2+.24)*.5;
  for(const s of S) {
    const q=at(p,a,bay*s);
    k.box(q,1.93,1.94,h+4.78,.18,C.copper,a);
    k.box(q,1.73,1.79,h+4.96,.14,C.lime,a);
    finial(k,q,h+5.1,1.47,a);
    for(const e of S){
      const x=bay*s,t=at(p,a,x,.68*e);
      k.box(t,1.18,.133,h+.52,3.06,k.paint('stone',0x899686),a);
      hoop(k,t,h+2.79,.511,.089,.24,C.bronze,a,-90,90,14);
      for(const d of S) {
        const v=at(t,a,d*.47);
        k.lathe(v,h+.47,[[.147,0],[.174,.186],[.098,.268],[.101,2.02],
          [.143,2.14],[.129,2.32]],k.coat(C.lime),{n:8});
        k.drum(v,.157,h+.69,.099,C.brass,8);
        const curl=path(10,u=>U(x+.36*d*sin(u*PI),.83+2.17*u,.79*e));
        pipe(curl,.037);
      }
      stud(k,U(x,1.91,.82*e),.107,gold,7);
      pipe(path(11,u=>U(s*(1.14+1.84*u),4.86+.74*(1-u)**2,e*.294)),.071,copper);
    }
  }
  for(let i=-3;i<=3;i++) {
    const t=PI*i/8;
    pipe([U(0,4.81),U(1.07*sin(t),4.81+1.07*cos(t))],.061,copper);
  }
  stud(k,U(0,4.85),.325,k.paint('glow',C.honey,.67));
  finial(k,p,h+6.01,.96,a);
  for(let j=-14;j<=14;j++)
    k.box(at(p,a,.252*j),.147,1.73,h+4.327,.14,C.brass,a);

  // Recess the lock into the two leaves. Even the raised studs have
  // to fit inside the 1.2 m depth of the closed gate in the plan.
  k.layer='panel';
  k.box(p,w,.36,h,4.13,dark,a);
  for(const y of [.16,3.79])k.box(p,w,.54,h+y,.208,C.bronze,a);
  for(const e of S){
    const V=(x,y,d=0)=>U(x,y,(.25+d)*e);
    for(const s of S) {
      const q=at(p,a,s*.99,e*.209);
      k.box(q,1.934,.086,h+.314,3.419,k.paint('metal',patina),a);
      for(let j=0;j<4;j++) {
        const x=s*(.121+j*.524);
        pipe([V(x,.349),V(x,3.71)],.046,copper);
      }
      for(const d of S){
        const z=2+d*1.39;
        const tip=path(14,u=>V(s*(1.84-u*1.63),z-d*.318*sin(u*PI),.063));
        pipe(tip,.046);
        const sprig=path(14,u=>V(s*(1.84-u*1.42),z-d*(.967*u+.41*sin(u*PI)),.067));
        pipe(sprig,.034);
        stud(k,sprig.at(-1),.089,copper);
        k.box(at(p,a,1.86*s,.31*e),.36,.147,h+z-.118,.236,C.bronze,a);
        stud(k,V(1.86*s,z,.125),.074);
      }
    }
    k.tube([V(0,2),V(0,2,.097)],1.02,dark,{n:36});
    const dial=(t,r,d)=>V(sin(t)*r,2+cos(t)*r,d);
    for(const r of [.84,1.037])k.tube(loop(32,t=>dial(t,r,.118)),.057,gold,{n:6,closed:true});
    for(let j=0;j<24;j++) {
      const t=j*PI/12;
      pipe([dial(t,.858,.109),dial(t,1,.11)],j%3?.021:.043,copper,4);
    }
    for(const s of S){
      const c=k.paint('glow',s<0?C.amber:C.lilac,.84);
      const arc=(v,R)=>V(.31*s+sin(v)*R,2+cos(v)*R,.117);
      k.tube(path(18,t=>arc(s*(.019+.462*t)*2*PI,.451)),.06,c,{n:6});
      stud(k,V(s*.28,2,.153),.138,gold);
    }
  }
}
