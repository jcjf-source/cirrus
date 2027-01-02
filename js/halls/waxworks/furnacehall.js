// What stands behind the open arches of the sluice crossing, past the edge of its floor: the halls that the wax comes from. A bay has a great
// cauldron over its fire with a chute that feeds it, or a stair to the gallery. Nobody can go in; one looks at it through the arches.
import { T } from '../../gfx.js';
import { arch, jambs, pier, wall, within } from '../gothic.js';
import { links } from '../wax.js';
import { mist } from '../air.js';
import { sides, iron, steel, oak, pine, tar, flax, brass, bronze } from './forge.js';
import { cauldron } from './furnaces.js';
import { bank, lantern } from './lights.js';
import { wheel } from './sluice.js';

const { sin, PI, atan2, hypot, min, max } = Math;
// a stone that lies between two places
export const slant = (S,a,b,w,h,tone,bevel=0.05) => { const [x,y,z]=b.map((v,i)=>v-a[i]), f=hypot(x,z); S.block((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,hypot(f,y),atan2(x,z),tone,{pitch:-atan2(y,f),b:bevel}); };

// e: the edge of the floor, lines: where the piers of its arcade stand, bays: what is in each bay ('kettle', 'stair' or nothing), high: how high the
// gallery lies over it, deep: how far back it goes
export function furnaceHall(c,p,S,X,M,e,lines,bays,high,deep=11.6) {
  const y=p.y, used=bays.flatMap((b,i)=>b ? [i]:[]), a=lines[used[0]]-0.9, b=lines[used.at(-1)+1]+0.9, mid=(a+b)/2, L=b-a, at=(u,v,h=0)=>{ const [x,z]=e.at(u,v); return [x,y+h,z]; }, n=[-e.n[0],-e.n[1]], yaw=atan2(n[0],n[1]);
  const run={...c.part(e,a,b),miter:undefined}; c.sole(S,run,deep+1,{down:6,more:0.3});
  // behind: a wall of two storeys with blind arches and slits that let the night in, and one at either end
  const back=c.edge(at(a,deep).toSpliced(1,1),at(b,deep).toSpliced(1,1),n,{y}), top=high-1, slit=within(0.8,2.1,0.9,0.1), centres=used.map(i=>(lines[i]+lines[i+1])/2), own=u=>{ const [x,z]=e.at(u,deep), [X0,Z0]=back.at(0), [X1,Z1]=back.at(1); return (x-X0)*(X1-X0)+(z-Z0)*(Z1-Z0); };
  wall(S,back,{y,top:y+top,v:0,d:1,w:1.5,h:0.68,tone:0.4,hole:(u,Y)=>centres.some((m,j)=>bays[used[j]]!=='stair' && sides.some(s=>Y>y+5.6 && slit(u-own(m+s*2.5),Y-y-5.6)))});
  for (const s of [a+0.45,b-0.45]) { const w=c.edge(at(s,2.5).toSpliced(1,1),at(s,deep-0.4).toSpliced(1,1),s<mid ? [-e.t[0],-e.t[1]]:e.t,{y}); wall(S,w,{y,top:y+top,d:0.9,w:1.5,h:0.68,tone:0.38}); }
  // its ceiling is the floor of the gallery: flags on great ribs, from a half pier at the back to the arcade in front
  const gap=used.length>1;
  { const k=max(1,Math.round(L/3)); for (let i=0;i<k;i++) for (const [v,d] of [[(2.6+deep*0.5+1.3)/2,deep*0.5-1.3],[(deep*1.5+1.3)/2+0.1,deep*0.5-0.7]]) { const q=at(a+(i+0.5)*L/k,v,top+0.3); S.part('web',()=>S.block(...q,L/k-0.02,0.62,d+0.1,e.yaw,0.36*c.R(0.9,1.1),{b:0.04})); } }
  for (const u of new Set(used.flatMap(i=>[lines[i],lines[i+1]]))) {
    const q=at(u,deep-0.75); pier(S,q[0],q[2],{y,h:5.2,r:0.55,yaw:e.yaw,n:6,tone:0.52}); let was=at(u,deep-0.8,5.2); for (let i=1;i<=9;i++) { const f=i/9, P=at(u,deep-0.8-(deep-3)*f,5.2+(top-5.5)*sin(f*PI*0.5)**0.7); S.part('rib',()=>slant(S,was,P,0.62,0.66,0.5)); was=P; } }
  for (const i of used) {
    const u=(lines[i]+lines[i+1])/2, w=lines[i+1]-lines[i]-1.7;
    if (bays[i]==='stair') flight(c,S,X,M,e,u,at,min(4.6,w-1.2),deep,top); else {
      // the cauldron, as large as those of the casting hall, on a hearth of fire brick
      const q=at(u,gap ? 5.3:5.6); cauldron(c,p,S,X,M,{id:'',x:q[0],y:q[2],w:gap ? 4.3:4.6,height:3.1,yaw,length:deep-6.6});
      for (const s of sides) { const g=at(u+s*(w/2-0.5),3.3); bank(X,g[0],y,g[2],1.3,1,0.3,6,{yaw}); }
      const f=at(u,3.2,2.4), g=at(u,deep-1.4,3); c.lamp(f[0],2.6,f[2],3.4,0xff8c3a,10); c.lamp(g[0],4.4,g[2],3,0xff7a2c,9); c.halo(g[0],3.4,g[2],8,0x8a3c12);
      if (!c.w.fit) mist(c,g[0],y+3.6,g[2]+0.8*n[1],9,8,0xc8622a,0.3);
    }
  }
}

// A stair between two carved strings, to a door under the gallery. Candles stand on its posts and down its sides
function flight(c,S,X,M,e,u,at,w,deep,top) {
  const N=14, v0=3.5, run=(deep-2-v0)/N, up=0.37, tall=N*up, y=e.y;
  for (let i=0;i<N;i++) {
    const h=(i+1)*up, q=at(u,v0+(i+0.5)*run,h/2); S.part('step',()=>{ S.block(q[0],q[1]-0.05,q[2],w,h-0.1,run+0.05,e.yaw,0.42); const t=at(u,v0+(i+0.5)*run-0.04,h-0.05); S.block(...t,w,0.1,run+0.1,e.yaw,0.72*c.R(0.92,1.06),{b:0.03}); for (const s of sides) { const o=at(u+s*(w/2+0.24),v0+(i+0.5)*run,(h+0.34)/2); S.block(...o,0.46,h+0.34,run+0.01,e.yaw,0.46,{b:0.02}); } });
    for (const s of sides) { const o=at(u+s*(w/2+0.24),v0+(i+0.5)*run,h+0.72); S.part('step',()=>S.add(new T.CylinderGeometry(0.1,0.065,0.66,7),o,{tone:0.64})); if (i%4===2) X.candle(o[0],y+h+1.03,o[2],0.09,c.R(0.25,0.6),{fire:0.9}); }
  }
  for (const s of sides) {
    const A=at(u+s*(w/2+0.24),v0-0.1,0.5), B=at(u+s*(w/2+0.24),v0+N*run,tall+0.42); S.part('step',()=>{ slant(S,A,B,0.6,0.16,0.66); slant(S,[A[0],A[1]+0.66,A[2]],[B[0],B[1]+0.66,B[2]],0.5,0.18,0.74); });
    const q=at(u+s*(w/2+0.24),v0-0.3); S.post(q[0],q[2],{y,h:1.7,w:0.62,yaw:e.yaw,tone:0.62}); bank(X,q[0],y+1.7,q[2],0.62,0.62,0.12,5,{size:0.1});
    const g=at(u+s*(w/2+0.3),v0-0.75); X.run(g[0],y+1.69,g[2],[-e.n[0],-e.n[1]],0.6,[[0,0.9,0.1],[0.18,0.5,0.06],[-0.2,0.6,0.07]],{join:0.5,deep:0.3});
  }
  const land=at(u,deep-1.2,tall/2); S.part('step',()=>S.block(land[0],land[1],land[2],w+1,tall,1.7,e.yaw,0.44));
  const o={...c.part(e,u-3,u+3),miter:undefined}, d={y:y+tall,w:1.9,spring:2.1,q:0.8,orders:3,t:0.2,deep:0.9,v:deep-0.55,tone:0.66,piece:0.5}; arch(S,o,d); jambs(S,o,d); const k=at(u,deep-0.48,tall+1.5); S.block(...k,1.9,3,0.06,e.yaw,[0.5,0.25,0.075],{glow:true,b:0});
  const l=at(u,v0+2.6); lantern(c,S,X,M,e,u,v0+2.4,top-3.4,[l[0],y+top,l[2]]); c.lamp(l[0],3.4,l[2],4.4,0xffa85c,11); const m=at(u,2.6); c.lamp(m[0],2,m[2],1.8,0xffb066,7);
}

// The crane on the roof of that hall, over the place where the gallery has come down. (x, y, z): its foot, yaw 0: its boom reaches along x
export function roofCrane(c,S,M,[x,y,z],yaw,reach=10) {
  const F=M.child([x,y,z],yaw); S.block(x,y+0.3,z,4.4,0.6,4.4,yaw,0.5,{b:0.08});
  for (const s of sides) { F.beam([-1.9,0.8,s*1.3],[1.9,0.8,s*1.3],0.42,0.42,tar); F.beam([s*1.3,1.1,-1.9],[s*1.3,1.1,1.9],0.4,0.36,tar); F.beam([s*1.7,1.1,0],[s*0.3,4.2,0],0.34,0.36,oak); F.beam([0,1.1,s*1.7],[0,4.2,s*0.3],0.36,0.34,oak); }
  F.box([0,5.0,0],[0.85,8.6,0.85],oak); for (const h of [1.6,4.2,6.4,8.9]) F.box([0,h,0],[0.98,0.24,0.98],iron);
  const tip=[reach,12.4,0], tail=[-2.8,6.4,0]; for (const s of sides) { F.beam([tail[0],tail[1],s*0.52],[tip[0],tip[1],s*0.3],0.46,0.24,pine); F.beam([0.3,4.8,s*0.4],[reach*0.5,9.4,s*0.4],0.3,0.28,oak); F.beam([tail[0]+0.4,tail[1]+0.1,s*0.5],[0,9.4,s*0.2],0.2,0.2,tar); }
  for (let i=1;i<8;i++) { const f=i/8; F.box([tail[0]+(tip[0]-tail[0])*f,tail[1]+(tip[1]-tail[1])*f,0],[0.2,0.34,0.9],tar); } F.rod([0,9.5,0],[tip[0]-0.3,tip[1]+0.3,0],0.07,flax,7); F.rod([0,9.5,0],[reach*0.55,10.1,0],0.06,flax,7); F.box([tail[0]+0.5,tail[1]-0.9,0],[1.6,1.5,1.5],iron);
  wheel(F.child([0,3.2,1.25],0),1.3,true); F.rod([0,3.2,-0.8],[0,3.2,1.3],0.14,steel); F.rod([0,3.2,0.4],[0,3.2,1.0],0.5,oak,18); wheel(F.child(tip,0),0.5);
  const a=F.world([reach,11.9,0]), b=F.world([reach,6.6,0]); links(S,b,a,0,0.24); const K=F.child([reach,4.6,0]); K.lathe([0,0,0],[[0,0],[0.7,0],[1.05,0.5],[1.15,1.2],[1.05,1.24],[0.95,0.6],[0,0.2]],bronze,22); K.ring([0,1.2,0],1.12,0.07,brass); for (const s of sides) K.rod([s*1.05,1.2,0],[0,2.1,0],0.05,iron,6);
  // the lamp of the man who worked it, and another at the brake
  for (const [u,h,v] of [[1.2,6.6,1.0],[-1.4,3.4,2.2]]) { const g=F.world([u,h,v]); F.rod([u,h+0.3,v],[u,h+0.9,v],0.02,iron,5); F.beam([0,h+0.9,0.2],[u,h+0.9,v],0.08,0.08,iron); F.lathe([u,h-0.3,v],[[0,0],[0.2,0],[0.22,0.08],[0.16,0.1],[0.16,0.5],[0.24,0.54],[0.06,0.72],[0,0.74]],brass,10); (c.w.wicks??=[]).push([g[0],g[1],g[2],0.5]); c.halo(g[0],g[1]-c.base,g[2],2.6,0xffb050); c.lamp(g[0],g[1]-c.base,g[2],3,0xffa850,9); }
}
