// What parts the great floors into places to fight in: broken walls of the older hall, racks, crates, tanks, a chimney. Each stands on a zone of the plan
// and fills it, and nothing of it reaches out of that zone at the height of a hero. What runs across the view stays under 1.3 m; what runs along it may be
// higher. Each room's are a mesh of their own, and have dice of their own, so that nothing else in the room moves when one of them does
import { rng, TAU } from '../../gfx.js';
import { closeArea } from '../pack.js';
import { pier } from '../gothic.js';
import { links } from '../wax.js';
import { H, sides, forge, iron, steel, oak, pine, tar, brass, bronze, copper, soot, ivory, flax } from './forge.js';
import { flow, blaze, steam, warm } from './molten.js';
import { spillOver, votives } from './melt.js';
import { mould, laid } from './furniture.js';
import { wheel, studs } from './sluice.js';
import { heavy } from './masses.js';

const { sin, cos, PI, max, min, round, abs, hypot, ceil } = Math;
const red = copper.map((v,i)=>v*[1.25,1.22,1.2][i]), tallow = ivory.map((v,i)=>v*[0.78,0.77,0.76][i]), brick = [0.47,0.29,0.21];
const kind = (id) => made[/^(?:hall|sluice|kilns|hearth|arcade|lights)-([a-z]+)-\d+$/.exec(id)?.[1]];
export const isDivider = (id) => !!kind(id);

// Everything a piece is built with. B: a block of stone in the frame of the piece, +X along it, +Z to the south when it is not turned
export function bench(c,p,q,A,M) {
  const yaw=-q.angle*PI/180, F=M.child([q.x,p.y,q.y],yaw), R=rng(round(abs(q.x*731+q.y*97))+11), { S,X }=A;
  const B=(u,y,v,w,h,d,tone=0.5,turn=0,more)=>{ const [x,Y,z]=F.world([u,y,v]); S.block(x,Y,z,w,h,d,yaw+turn,typeof tone==='number' ? tone*R(0.88,1.12):tone.map(t=>t*R(0.85,1.15)),more); };
  const out=(v)=>{ const a=F.world([0,0,0]), b=F.world([0,0,v]); return [b[0]-a[0],b[2]-a[2]]; }; // the way out on that side, on the plan
  const over=(u,y,v,w,l,more)=>spillOver(X,...F.world([u,y,v]),out(Math.sign(v)),w,l,{h:2.72,n:5,deep:0.3,out:0.08,...more});
  const light=(u,y,v,power,colour=0xffb25e,reach=7)=>{ const [x,Y,z]=F.world([u,y,v]); c.lamp(x,Y-c.base,z,power,colour,reach); };
  const candle=(u,y,v,r,l,o)=>X.candle(...F.world([u,y,v]),r,l,o);
  return { c,p,q,A,M,S,X,F,B,R,yaw,over,light,candle, W:q.w, D:q.h, T:q.height };
}
export const shade = (t,k) => (typeof t==='number' ? t*k:t.map(v=>v*k));
export const few = (k,L) => { for (const [u,y,v,r,l,o] of L) k.candle(u,y,v,r,l,o); };

// courses of stone from one end to the other, as high at each place as top(u) says. It is only ever broken from the top down
export function courses(k,top,{ w=k.W, d=k.D, u0=-w/2, each=0.34, long=1.05, tone=0.44, cap=0.17, b=0.035, v=0 }={}) {
  const { B,R }=k, high=[], n=ceil(max(...Array.from({length:60},(_,i)=>top(u0+w*(i+0.5)/60)))/each+0.01);
  for (let j=0;j<n;j++) {
    const m=max(1,round(w/long)), off=j%2 ? 0.5:0; for (let i=0;i<m+(off ? 1:0);i++) {
      const a=max(0,(i-off)/m), e=min(1,(i+1-off)/m); if (e-a<0.02) continue;
      const u=u0+w*(a+e)/2, t=top(u), L=w*(e-a); if ((j+1)*each>t+0.05) continue;
      const deep=d-(j ? 0.16:0)-R(0,0.05); B(u,(j+0.5)*each,v,L-0.014,each-0.008,deep,shade(tone,j ? 1:1.12),0,{b}); high.push([u-L/2,u+L/2,(j+1)*each]);
    }
  }
  const at=(u)=>high.reduce((h,[a,e,y])=>(u>a-0.01 && u<e+0.01 ? max(h,y):h),0);
  // the coping lies only where the wall still has its full height
  const full=Math.floor((max(...high.map(q=>q[2]))+0.01)/each)*each; if (cap) { const m=max(1,round(w/1.35)); for (let i=0;i<m;i++) { const u=u0+w*(i+0.5)/m, l=w/m; if ([-0.45,0,0.45].every(s=>at(u+s*l)>full-0.02)) { B(u,full+cap/2-0.004,v,l-0.016,cap,d-0.02,shade(tone,1.75),0,{b:0.05}); high.push([u-l/2,u+l/2,full+cap-0.004]); } } }
  return at;
}
// a stone that came off and lies on what is left of the wall, or at the foot of its broken end
const loose = (k,at,u,v,w,h,d,turn,tone=0.5) => k.B(u,at(u)+h/2-0.02,v,w,h,d,tone,turn,{b:0.06});

// A low wall with the stump of a pier at its whole end and a broken end that has come down to a few stones. By the pier a crowd of candles stands on the
// coping, and their wax has run down the south side
function kerb(k,tall=k.q.x%2>-0.2 ? 2.5:2.0) {
  const { W,D,T,R,F,S,X,c }=k, s=k.turned ?? (R()<0.5 ? -1:1), r=(D-0.06)/3, foot=r*3+0.02, w=W-foot+0.1, u0=s>0 ? -W/2+foot-0.1:-W/2, mid=u0+w/2, each=(T-0.19)/3; // s: on which side it is broken
  const [x,,z]=F.world([-s*(W/2-foot/2-0.01),0,0]); pier(S,x,z,{ y:k.p.y,h:tall,r,yaw:k.yaw,tone:0.6,capital:false,snapped:true });
  const at=courses(k,(u)=>{ const a=(u-mid)*s/w; return a>0.34 ? each*1.02:a>0.12 ? each*2.02:each*3.02; },{ u0,w,each,cap:0.19,d:D-0.14,tone:0.52,b:0.05 });
  for (const t of sides) k.B(mid,0.09,t*(D/2-0.11),w,0.18,0.2,0.62); // the foot of the wall steps out on both sides
  loose(k,at,mid+s*w*0.42,R(-0.15,0.15),0.72,0.4,0.66,R(-0.5,0.5),0.72); loose(k,at,mid+s*w*0.24,0.12,0.95,0.3,0.7,R(-0.25,0.25),0.8); loose(k,at,mid+s*w*0.3,-0.3,0.4,0.26,0.42,0.7,0.66);
  const h=at(mid-s*(w/2-0.3)); let e=0.6; while (e<2.3 && abs(at(mid-s*(w/2-e-0.15))-h)<0.02) e+=0.1; const u=mid-s*(w/2-e/2-0.05); votives(c,S,X,F.child([u,0,0]),e,h,D-0.5,[3,1,3,4][R(4)|0],{drop:0.9}); k.over(u,h,-D/2+0.08,e*0.7,0.5); k.light(u,h+1,1.1,2,0xffb25e,8); k.light(u,h+1,-1.1,1.1,0xffb25e,7);
  c.mark('soot',k.q.x,k.q.y,W*0.8); c.mark('grit',...((v)=>[v[0],v[2]])(F.world([mid+s*w*0.5,0,0.6])),2.8);
}
// where the wall turns into the aisle its last pier stands higher
function leg(k) { k.turned=k.F.world([1,0,0])[2]>k.F.world([0,0,0])[2] ? -1:1; kerb(k,2.9); }

// Racks of moulds, open on both sides, three boards high
export function shelf(k) {
  const { W,D,T,F,R,X }=k, n=W>4 ? 3:2, bay=(W-0.24)/n;
  for (let i=0;i<=n;i++) for (const t of sides) { const u=(i-n/2)*bay, v=t*(D/2-0.16); F.box([u,T/2,v],[0.18,T,0.18],oak); F.box([u,0.12,v],[0.27,0.24,0.27],iron); F.box([u,T-0.22,v],[0.24,0.12,0.24],iron); }
  for (let i=0;i<=n;i++) { const u=(i-n/2)*bay; F.box([u,T-0.08,0],[0.16,0.16,D-0.1],oak); F.beam([u,0.4,-D/2+0.16],[u,T-0.3,D/2-0.16],0.1,0.1,tar); }
  const tier=[0.3,0.3+(T-0.55)/3,0.3+(T-0.55)*2/3];
  for (const [j,y] of tier.entries()) {
    for (const t of sides) { F.box([0,y-0.11,t*(D/2-0.16)],[W,0.14,0.12],oak); F.box([0,y-0.03,t*D*0.21],[W-0.06,0.07,D*0.4],t>0 ? pine:oak); }
    for (let i=0;i<n;i++) {
      const u=(i+0.5-n/2)*bay, a=F.child([u,y+0.005,0],R(-0.06,0.06)), pick=(i*2+j+round(W))%3;
      if (pick===0) laid(F.child([u,y+0.005,0],R(-0.05,0.05)),5,3,bay*0.62,0.1); else { mould(k.c,a,bay*0.74,D*0.62,0.3,4,3,pick===1 ? 0.8:0.35,i+j); if (pick===1 && j<2) laid(a.child([0,0.34,0]),3,1,bay*0.5,0.09); }
    }
  }
  for (const s of sides) F.box([s*0.2,T+0.02,0],[W*0.5,0.06,D-0.2],pine);
  const y=T+0.05; few(k,[[-W*0.2,y,0.1,0.13,0.45,{fire:1.1}],[-W*0.2+0.27,y,-0.1,0.09,0.25],[W*0.28,y,0,0.1,0.3]]); k.over(-W*0.17,y,D/2-0.1,1,0.7);
  for (const s of sides) k.light(s*W*0.2,1.9,s*(D/2+0.9),1.1,0xffb260,6);
}

// Crates of tallow in iron frames. They stand close together, no two filled as high
export function crates(k) {
  const { W,D,T,F,R }=k, n=max(1,round(W/1.75)), step=W/n, lit=k.q.x>0===n>1 ? 0:n-1;
  for (let i=0;i<n;i++) {
    const w=step-0.1, d=D-0.12, h=i===(n>1 ? round(n/2):0) ? T-0.25:max(0.72,(T-0.25)*R(0.55,0.82)), A=F.child([(i-(n-1)/2)*step,0,0],0), rows=max(2,round(h/0.4)), tint=i%2 ? oak:pine;
    A.box([0,0.09,0],[w,0.18,d],tar); A.box([0,h*0.45,0],[w-0.18,h*0.8,d-0.18],soot,0,0);
    for (const s of sides) for (const t of sides) { A.box([s*(w/2-0.06),h/2+0.03,t*(d/2-0.06)],[0.13,h+0.06,0.13],iron); }
    for (let j=0;j<rows;j++) { const y=0.18+(j+0.5)*(h-0.2)/rows, a=(h-0.2)/rows-0.05; for (const s of sides) { A.box([0,y,s*(d/2-0.06)],[w-0.1,a,0.07],tint,0,0.015); A.box([s*(w/2-0.06),y,0],[0.07,a,d-0.1],tint,0,0.015); } }
    for (const s of sides) { A.box([0,h-0.08,s*(d/2-0.02)],[w,0.1,0.05],steel,0,0.012); A.box([s*(w/2-0.02),h-0.08,0],[0.05,0.1,d],steel,0,0.012); A.ring([0,h*0.55,s*(d/2+0.0)],0.1,0.024,bronze,0,12,5); }
    // the blocks as they were thrown in: one layer that is whole, and some on top of it
    const m=max(2,round(w/0.62)), e=max(2,round(d/0.6)), y=h-0.11; for (let a=0;a<m;a++) for (let b=0;b<e;b++) { const g=(a*5+b*3+i*7)%7; if (g===2 && !(a>=m-2 && b===e-1)) continue; A.box([((a+0.5)/m-0.5)*(w-0.2),y+(g===4 ? 0.03:0),((b+0.5)/e-0.5)*(d-0.2)],[(w-0.2)/m-0.02,0.26,(d-0.2)/e-0.02],g%3 ? ivory:tallow,0,0.06); }
    for (const [a,b,g] of [[-0.12,0.1,0.4],[0.2,-0.16,-0.3]]) A.box([a*w,y+0.24,b*d],[0.56,0.24,0.46],g>0 ? ivory:tallow,g,0.07);
    if (i===lit) { const t=h-0.02; few(k,[[(i-(n-1)/2)*step+w*0.28,t+0.04,d*0.28,0.12,0.4,{fire:1.1}],[(i-(n-1)/2)*step+w*0.28-0.24,t+0.04,d*0.3,0.08,0.22]]); k.over((i-(n-1)/2)*step+w*0.2,t+0.06,d/2+0.02,0.8,0.5); k.light((i-(n-1)/2)*step,h+1,d/2+0.5,1.3); }
  }
  k.c.mark('soot',k.q.x,k.q.y,W);
}

// A cistern of cut stone that stands over the canal. The wax comes in under it, drops its dirt, and goes on through the spout
function tank(k) {
  const { W,D,T,F,B,c }=k, t=0.34, each=(T-0.17)/3;
  for (const s of sides) courses(k,()=>T,{ d:t,v:s*(D/2-t/2-0.08),each,cap:0,tone:0.46 });
  for (const s of sides) for (let j=0;j<3;j++) B(s*(W/2-t/2-0.02),(j+0.5)*each,0,t,each-0.008,D-2*t-0.14,0.45);
  const y=T-0.09; for (const s of sides) { for (let i=0;i<5;i++) B((i-2)*W/5,y,s*(D/2-0.22),W/5-0.014,0.17,0.44,0.66,0,{b:0.05}); B(s*(W/2-0.22),y,0,0.44,0.17,D-0.9,0.66,0,{b:0.05}); }
  F.box([0,T*0.4,0],[W-0.7,T*0.7,D-0.8],soot,0,0);
  const at=F.world([0,T-0.24,0]); flow(c,at,D-0.86,W-0.86,k.yaw+H,0.25,-H,0.8,[0.7,0.55]); steam(c,F.world([-1,T-0.2,0]),0.5,2.4); steam(c,F.world([1.3,T-0.2,0]),0.4,2);
  for (const s of sides) { // the mouths of the canal, each with an iron lintel, and a paddle laid across
    F.box([0,0.36,s*(D/2-0.05)],[2.5,0.72,0.12],soot); F.box([0,0.78,s*(D/2-0.03)],[2.9,0.2,0.14],iron); studs(F.child([0,0.78,s*(D/2+0.03)],s>0 ? 0:PI),0,0,1,0.06); for (const e of sides) F.box([e*1.34,0.38,s*(D/2-0.03)],[0.2,0.76,0.14],iron);
  }
  F.beam([-2.3,T+0.02,-D/2+0.15],[-1.5,T+0.02,D/2-0.1],0.12,0.07,pine);
  few(k,[[2.7,T-0.01,0.75,0.14,0.45,{fire:1.1}],[2.95,T-0.01,0.5,0.09,0.25],[-2.95,T-0.01,-0.7,0.11,0.35]]); k.over(1.9,T,D/2-0.02,1.5,0.7); k.over(-2.0,T,D/2-0.02,1,0.45); k.over(0.2,T,-D/2+0.02,1.6,0.6);
  k.light(0,T+1.2,0,2.4,0xffa048,9);
}

// Two stone cheeks with a gate of iron between them, let down into the canal. A wheel on the crossbeam winds its chains
function weir(k) {
  const { W,D,T,F,B,S,c }=k, a=W/2-0.75;
  for (const s of sides) {
    for (const [i,[h,w,d]] of [[0.36,1.5,D],[0.36,1.36,D-0.16],[0.36,1.36,D-0.16],[0.17,1.5,D]].entries()) { const y=[0.18,0.54,0.9,1.16][i]; for (const t of sides) B(s*a,y,t*d/4,w-(i%2)*0.02,h-0.008,d/2-0.012,i===3 ? 0.66:0.46,0,{b:0.04}); }
    F.box([s*1.62,(1.24+T)/2-0.02,0],[0.28,T-1.2,0.3],oak); F.box([s*1.62,1.36,0],[0.4,0.24,0.42],iron); F.beam([s*2.5,1.22,0],[s*1.66,T-0.35,0],0.16,0.18,oak); F.box([s*1.62,T-0.3,0],[0.36,0.14,0.4],iron);
    F.box([s*1.44,0.9,0],[0.14,1.8,0.36],iron);
  }
  F.box([0,T-0.12,0],[3.9,0.26,0.36],oak); for (const u of [-1.2,0,1.2]) F.box([u,T-0.12,0],[0.14,0.32,0.42],iron);
  F.box([0,0.72,0],[2.84,1.44,0.12],bronze); for (const y of [0.1,0.5,0.92,1.36]) F.box([0,y,0],[2.84,0.12,0.24],iron); for (const u of [-1.0,0,1.0]) F.box([u,0.72,0],[0.14,1.44,0.22],steel);
  for (const t of sides) studs(F.child([0,0.72,t*0.12],t>0 ? 0:PI),0,0,1,0.1);
  for (const s of sides) links(S,F.world([s*0.8,1.42,0]),F.world([s*0.8,T-0.2,0]),0.01,0.15);
  F.rod([0,T-0.12,0.1],[0,T-0.12,0.52],0.09,steel); wheel(F.child([0,T-0.12,0.5]),0.42,true);
  const [x,,z]=F.world([0,0,0]); warm(c,x,k.p.y+0.9,z,1);
  few(k,[[-a+0.1,1.25,0.5,0.15,0.55,{fire:1.1}],[-a-0.25,1.25,0.45,0.1,0.3],[-a+0.35,1.25,0.68,0.08,0.18],[a+0.1,1.25,-0.5,0.12,0.4]]); k.over(-a,1.26,D/2-0.02,1.2,0.75); k.over(a,1.26,D/2-0.02,0.8,0.35);
  k.light(-a,2.3,1.2,1.7); k.light(a,2.2,-1.1,1.3);
}

// Two copper pipes on brackets along a low coping, with a stop cock, and an elbow into the ground at each end
function pipes(k) {
  const { W,D,F }=k, each=0.33; courses(k,()=>0.68,{ each, cap:0.14, d:D, tone:0.42 });
  for (const [v,r,l,m] of [[-0.24,0.2,W/2-0.32,red],[0.26,0.14,W/2-0.62,bronze]]) {
    const y=0.8+r+0.04; F.rod([-l,y,v],[l,y,v],r,m,14); for (const s of sides) { F.rod([s*l,y,v],[s*(l+0.01),y,v],r*1.02,m,14); F.ring([s*(l-0.12),y,v],r*1.1,0.05,brass,[0,H,0],16,6); }
    for (let i=0;i<round(W/1.6);i++) { const u=((i+0.5)/round(W/1.6)-0.5)*(W-0.9); F.box([u,0.88,v],[0.14,0.22,r*2.3],iron); F.ring([u,y,v],r*1.05,0.035,iron,[0,H,0],16,5); }
  }
  const P=F.child([W*0.16,1.24-0.2,0.26]); P.rod([0,0,0],[0,0.3,0],0.06,brass,8); P.ring([0,0.3,0],0.2,0.03,iron,[H,0,0],16,6); for (const a of [0,H]) P.child([0,0.3,0],a).rod([-0.2,0,0],[0.2,0,0],0.022,iron,5);
  for (const s of sides) few(k,[[s*(W/2-0.16),0.81,0.25*s,0.1,0.34]]);
  k.over(W*0.26,0.82,D/2-0.02,1.1,0.5); k.over(-W*0.3,0.82,D/2-0.02,0.7,0.3); k.light(W*0.3,1.7,0.9,1.3); k.light(-W*0.3,1.7,0.9,1.1);
}

// One chimney for the whole floor: fire brick on a stone foot, a firebox with a grate in each of its sides, and above the throat a shaft that has lost
// its crown. It rises out of the light of its own fires
function stack(k) {
  const { W,T,B,F,R,c }=k, r=W/2, ring=(y,a,h,tone,piece,b,hole)=>{ for (let f=0;f<4;f++) { const G=f*H, n=max(1,round(a*2/piece)), off=round(y/h)%2 ? 0.5:0; for (let i=0;i<n+(off ? 1:0);i++) { const lo=max(0,(i-off)/n), hi=min(1,(i+1-off)/n); if (hi-lo<0.03) continue; const u=(lo+hi-1)*a, l=(hi-lo)*2*a; if (hole?.(u,y)) continue; const d=0.46, v=a-d/2; B(u*cos(G)+v*sin(G),y,-u*sin(G)+v*cos(G),l-0.014,h-0.01,d-R(0,0.05),tone,G,{b,jit:0.16}); } } };
  ring(0.24,r,0.48,0.5,1.2,0.05,(u)=>abs(u)<0.9);
  const mouth=(u,y)=>abs(u)<0.95-(y>1.5 ? 0.5*(y-1.5):0) && y<1.95;
  for (let y=0.48+0.16;y<2.5;y+=0.32) ring(y,r-0.16,0.32,brick,0.72,0.03,mouth);
  ring(2.53,r,0.26,0.6,1.3,0.05);
  // the throat draws in, and the shaft goes up from it
  for (let i=0;i<5;i++) ring(2.82+i*0.32,r-0.3-i*0.19,0.32,brick,0.7,0.03);
  const top=T-0.4; for (let y=4.42,i=0;y<top;y+=0.32,i++) ring(y,1.16,0.32,brick.map(v=>v*(1-0.05*min(i,6))),0.66,0.03,(u,Y)=>Y>top-1.3 && (u*0.9+Y-top+1.1)*(1+0.3*sin(u*9))>0.55);
  ring(6.2,1.3,0.24,0.5,1.3,0.05);
  F.box([0,2.2,0],[r*1.5,1.0,r*1.5],soot,0,0); F.box([0,0.2,0],[r*1.7,0.4,r*1.7],soot,0,0);
  for (const y of [3.0,5.3]) { const a=y<4 ? r-0.24:1.2; for (let f=0;f<4;f++) { const A=F.child([0,y,0],f*H); A.box([0,0,a],[a*2+0.08,0.16,0.07],iron); } }
  for (let f=0;f<4;f++) { const A=F.child([0,0,0],f*H);
    for (const s of sides) A.box([s*0.98,0.98,r-0.1],[0.2,1.96,0.2],iron); A.box([0,2.0,r-0.1],[2.2,0.22,0.24],iron); A.box([0,0.36,r-0.12],[2.0,0.16,0.3],iron);
    for (let i=-3;i<=3;i++) A.rod([i*0.26,0.36,r-0.1],[i*0.26,0.98,r-0.1],0.035,iron,6); A.box([0,0.98,r-0.1],[1.9,0.07,0.09],steel);
    for (const [u,y] of [[-0.45,0.5],[0.1,0.52],[0.5,0.48],[-0.15,0.7]]) A.rod([u-0.3,y,r-0.75],[u+0.34,y+0.06,r-0.55],0.11,tar,8);
    const [x,y,z]=A.world([0,0.62,r-0.75]); blaze(c,x,y,z,0.42); k.X.R(); const [X,,Z]=A.world([0,0,r+1.2]); c.lamp(X,1.5,Z,2.4,0xff8a34,8.5); c.mark('soot',X,Z,4.4);
  }
}

// split logs between two posts, sawn ends outwards
export function logs(k) {
  const { W,D,T,F,R,c }=k, r=k.log ?? 0.17, n=Math.floor((W-0.6)/(r*2.02)), rows=Math.floor((T-0.3)/(r*1.76));
  for (const s of sides) { for (const t of sides) { F.box([s*(W/2-0.12),T/2,t*(D/2-0.25)],[0.17,T,0.17],oak); F.box([s*(W/2-0.12),0.13,t*(D/2-0.25)],[0.24,0.26,0.24],iron); } F.box([s*(W/2-0.12),T-0.14,0],[0.13,0.14,D-0.3],oak); F.box([0,0.1,s*(D/2-0.35)],[W-0.1,0.2,0.2],tar); }
  const fall=(u)=>1-0.45*max(0,(u-0.1)*1.6); // it has been taken from at one end
  for (let j=0;j<rows;j++) for (let i=0;i<n-j%2;i++) {
    const u=(i-(n-1-j%2)/2)*r*2.03; if (j>=rows*fall(u/W) ) continue; const y=0.2+r+j*r*1.76, a=R(-0.06,0.1), q=r*R(0.9,1.02);
    F.rod([u,y,-D/2+0.08+a],[u,y,D/2-0.1+a*0.5],q,tar,8); for (const e of [[-D/2+0.07+a,-0.02],[D/2-0.1+a*0.5,0.02]]) { F.rod([u,y,e[0]],[u,y,e[0]+e[1]],q*0.86,pine,8); F.rod([u,y,e[0]+e[1]],[u,y,e[0]+e[1]*1.4],q*0.45,oak,7); }
  }
  c.mark('grit',k.q.x,k.q.y,W*0.9); if (!k.dark) for (const t of sides) k.light(0,1.8,t*(D/2+1.1),1.6,0xffa058,8);
}

// A wide pan of tallow over a brick hearth
export function pan(k) {
  const { W,D,T,F,B,c }=k, h=T-0.34, each=h/2, a=W/2-0.04, b=D/2-0.04;
  for (let j=0;j<2;j++) for (const s of sides) { const n=round(W/0.62); for (let i=0;i<n;i++) { const u=((i+0.5)/n-0.5)*2*a; if (j===0 && s>0 && abs(abs(u)-W*0.22)<0.32) continue; B(u,(j+0.5)*each,s*(b-0.17),2*a/n-0.012,each-0.008,0.32,brick,0,{b:0.03}); } const m=round(D/0.6); for (let i=0;i<m;i++) B(s*(a-0.17),(j+0.5)*each,((i+0.5)/m-0.5)*(2*b-0.68),0.32,each-0.008,(2*b-0.68)/m-0.012,brick,0,{b:0.03}); }
  F.box([0,h*0.45,0],[W-0.7,h*0.86,D-0.7],soot,0,0);
  for (const s of sides) { F.box([s*W*0.22,0.16,b-0.3],[0.5,0.3,0.2],soot); const [x,y,z]=F.world([s*W*0.22,0.16,b-0.1]); (c.w.flames??=[]).push([x,y,z,0.3]); warm(c,x,y+0.2,z,0.8); const [X,,Z]=F.world([s*W*0.22,0,b+0.7]); c.lamp(X,0.9,Z,0.7,0xff9a4c,4.5); }
  for (const s of sides) { F.box([0,h+0.15,s*(b-0.1)],[W-0.14,0.3,0.1],red); F.box([0,h+0.31,s*(b-0.09)],[W-0.02,0.07,0.16],brass); F.box([s*(a-0.1),h+0.15,0],[0.1,0.3,D-0.24],red); F.box([s*(a-0.09),h+0.31,0],[0.16,0.07,D-0.1],brass); for (const t of [-0.3,0.3]) F.ring([s*(a-0.02),h+0.1,t],0.1,0.024,iron,[0,H,0],12,5); }
  F.box([0,h+0.05,0],[W-0.3,0.1,D-0.3],bronze);
  flow(c,F.world([0,h+0.22,0]),D-0.36,W-0.36,k.yaw+H,0.2,-H,0.8,[0.6,0.45]); F.beam([-W*0.3,h+0.38,-b+0.05],[-W*0.1,h+0.38,b-0.04],0.14,0.05,pine); steam(c,F.world([W*0.1,T,0]),0.6,2.6);
  k.over(W*0.24,h+0.35,b-0.02,1.1,0.55); k.light(0,T+1.3,0.3,1.8,0xffa850,8); c.mark('soot',k.q.x,k.q.y,W*1.2);
}

// the wall of an older kiln, two bricks thick, with a stone coping where it is whole
function bricks(k) {
  const { W,D,T,R,c }=k, s=R()<0.5 ? -1:1, each=(T-0.16)/round((T-0.16)/0.26), top=(u)=>{ const a=u*s/W; return (T-0.16)*(a>0.36 ? 0.34:a>0.2 ? 0.6:a>0.04 ? 0.84:1)+0.01; }, at=courses(k,top,{ each,long:0.66,cap:0.16,tone:brick,b:0.03,d:D-0.1 });
  for (const t of sides) k.B(0,0.11,t*(D/2-0.1),W,0.22,0.2,0.56);
  for (const [u,v,w,h,d,a] of [[0.43,0.1,0.6,0.28,0.44,0.5],[0.28,-0.2,0.5,0.22,0.4,-0.7],[0.3,0.28,0.44,0.22,0.4,0.2]]) loose(k,at,s*u*W,v*D*0.6,w,h,d,a,shade(brick,1.3));
  const u=-s*W*0.3, y=at(u); few(k,[[u,y,0.2,0.16,0.55,{fire:1.1}],[u+0.3,at(u+0.3),-0.1,0.1,0.3],[u-0.3,at(u-0.3),0.05,0.12,0.4],[u+0.1,y,-0.35,0.09,0.22]]); k.over(u,y,D/2-0.06,1.3,0.7);
  for (const t of sides) k.light(u,2,t*(D/2+0.9),1.6,0xffa650,8); c.mark('soot',k.q.x,k.q.y,W); c.mark('grit',...((w)=>[w[0],w[2]])(k.F.world([s*W*0.4,0,0])),2.6);
}

// A beehive kiln of the same age. Half its dome has come down, and one looks into the fire that somebody still keeps in it
function oven(k) {
  const { W,T,F,S,R,c,p,q }=k, r=W/2-0.04, each=0.25, n=Math.floor(T/each), prof=(h)=>h<0.9 ? r-(h<0.3 ? 0:0.14):(r-0.14)*Math.sqrt(max(0.1,1-((h-0.9)/2.1)**2));
  const crest=(a)=>T*(0.62+0.38*cos(a-PI+0.5))+0.1*sin(a*5); // highest at the back, low towards whoever comes from the south
  for (let j=0;j<n;j++) { const y=(j+0.5)*each, a0=prof(y), m=round(TAU*a0/0.56); for (let i=0;i<m;i++) { const a=(i+(j%2)*0.5)*TAU/m, A=Math.atan2(sin(a),cos(a)); if (abs(A)<0.5 && y<1.05) continue; if (j>1 && y+each/2>max(crest(a),abs(A)<0.85 ? 1.3:0.5)) continue;
    const d=0.44, x=q.x+sin(a)*(a0-d/2), z=q.y+cos(a)*(a0-d/2); S.block(x,p.y+y,z,2*a0*sin(PI/m)-0.012,each-0.008,d,a,j<1 ? 0.52:brick.map(v=>v*R(0.8,1.35)),{b:0.025}); } }
  for (const s of sides) F.box([s*0.98,0.55,r-0.42],[0.26,1.1,0.5],iron); F.box([0,1.13,r-0.36],[2.2,0.2,0.56],iron);
  F.rod([0,0,0],[0,0.3,0],r-0.4,soot,22); for (let i=0;i<7;i++) { const a=i*0.9, [u,v]=[sin(a)*0.75,cos(a)*0.75]; F.rod([u,0.32,v],[-u*0.2,0.72,-v*0.2],0.11,tar,7); }
  const [x,y,z]=F.world([0,0.42,0]); blaze(c,x,y,z,0.62); k.light(0,1.3,r+0.9,1.7,0xffa458,9); k.light(0,2.8,0,1.5,0xffa458,12); steam(c,F.world([0,1.4,0]),0.5,4.5,true); c.mark('soot',q.x,q.y+1.4,6);
}

// The great balance. One pan is down on its blocks with a load of tallow, and on the other lie the weights
function scale(k) {
  const { W,D,T,F,S,c }=k, a=W/2-0.95, dip=0.24;
  F.box([0,0.16,0],[1.5,0.32,D-0.1],oak); for (const t of sides) { F.box([0,0.17,t*(D/2-0.2)],[1.6,0.36,0.2],iron); F.beam([0,0.3,t*(D/2-0.25)],[0,T*0.62,t*0.1],0.16,0.18,oak); }
  F.box([0,T/2,0],[0.34,T,0.34],oak); F.box([0,T-0.16,0],[0.46,0.3,0.46],iron); F.rod([0,T-0.3,-0.3],[0,T-0.3,0.36],0.09,brass,12);
  F.beam([-a-0.3,T-0.32-dip,0.27],[a+0.3,T-0.32+dip,0.27],0.16,0.26,oak); F.beam([-0.5,T-0.32-dip*0.4,0.27],[0.5,T-0.32+dip*0.4,0.27],0.2,0.34,iron); F.rod([0,T-0.3,0.27],[0,T-1.0,0.33],0.03,brass,6,0.01);
  for (const s of sides) {
    const y=s<0 ? 0.3:0.3+dip*2, h=T-0.4+s*dip, G=F.child([s*a,0,0.1]), e=0.74; G.box([0,y,0],[1.7,0.12,1.5],pine); for (const t of sides) { G.box([t*0.8,y,0],[0.12,0.18,1.56],iron); G.box([0,y,t*0.72],[1.7,0.18,0.1],iron); }
    F.ring([s*a,h-0.04,0.2],0.12,0.035,iron,0,14,6); for (const u of sides) for (const v of sides) links(S,G.world([u*e,y+0.08,v*0.66]),F.world([s*a,h-0.1,0.2]),0.01,0.13);
    for (const t of sides) G.box([0,(y-0.06)/2,t*0.4],[1.2,y-0.06,0.24],oak); // the blocks it comes down on
    if (s<0) for (let i=0;i<9;i++) { const j=i>5 ? 1:0; G.box([(i%3-1)*0.5,y+0.19+j*0.27,j ? 0.05:(i<3 ? -0.3:0.3)],[0.47,0.26,0.5],i%4===1 ? tallow:ivory,0.05*(i%3-1),0.06); } else for (const [u,v,r,l] of [[-0.35,0.1,0.22,0.42],[0.15,-0.2,0.18,0.34],[0.35,0.3,0.14,0.26]]) { G.rod([u,y+0.05,v],[u,y+0.05+l,v],r,iron,14,r*0.86); G.ring([u,y+0.08+l,v],0.08,0.022,steel,0,10,5); }
  }
  few(k,[[0.45,0.34,0.55,0.13,0.4,{fire:1.1}],[0.62,0.34,0.3,0.09,0.24]]); k.over(0.45,0.36,D/2-0.06,0.7,0.26); for (const t of sides) k.light(t*0.8,2,t*1.5,1.5,0xffb25e,7.5); c.mark('soot',k.q.x,k.q.y,W);
}

// One bay of the arcade. The stump of its pier stands; the stones of the arch lie beside it in the order they fell in, the keystone last
function arch(k) {
  const { W,D,T,F,B,S,R,c }=k, r=0.5, x=W/2-r*1.55, [X,,Z]=F.world([x,0,-D/2+r*1.6]);
  pier(S,X,Z,{ y:k.p.y,h:T-0.5,r,yaw:k.yaw,tone:0.72,capital:false,snapped:true });
  const n=7, C=[-W/2+1.95,D/2-0.5], Q=1.6; for (let i=0;i<n;i++) { const a=PI*(1-i*0.155), u=C[0]+Q*cos(a), v=C[1]-Q*sin(a)*1.0, t=R(-0.07,0.07); B(u,0.34,v,0.78,0.68,0.66,0.78,a-H+t,{b:0.09}); if (i%3===1) B(u+0.02,0.68+0.2,v+0.03,0.56,0.42,0.5,0.84,a-H+0.4,{b:0.09}); }
  B(-W/2+1.75,0.2,D/2-0.5,0.8,0.4,0.6,0.74,0.35,{b:0.08}); B(x-0.1,0.24,D/2-0.45,0.9,0.48,0.66,0.76,-0.3,{b:0.1});
  few(k,[[-W/2+1.7,0.39,D/2-0.5,0.13,0.42,{fire:1.1}],[-W/2+1.95,0.39,D/2-0.36,0.08,0.2]]); k.light(-0.3,1.7,1.6,2.2,0xffc07a,8); k.light(x,2,-0.9,0.9,0xffc07a,6); c.mark('grit',k.q.x,k.q.y,4.6); c.mark('crack',...((w)=>[w[0],w[2]])(F.world([-1,0,1.2])),4.4);
}

// Steps of stone crowded with new candles, higher in the middle
function lights(k) {
  const { W,D,T,F,B,S,X,c }=k, tiers=[[W,D,0.46],[W-1.5,D-0.7,0.92],[W-3.1,D-1.2,T-0.28]]; let y=0;
  for (const [w,d,h] of tiers) { const n=max(1,round(w/1.25)); for (let i=0;i<n;i++) for (const s of sides) B(((i+0.5)/n-0.5)*w,(y+h)/2-0.05,s*d/4,w/n-0.014,h-y-0.1,d/2-0.01,0.44,0,{b:0.04}); for (let i=0;i<n;i++) B(((i+0.5)/n-0.5)*w,h-0.055,0,w/n-0.012,0.11,d,0.66,0,{b:0.04}); y=h; }
  votives(c,S,X,F.child([0,0,0]),tiers[2][0],T-0.28,tiers[2][1],3,{drop:0.9}); // the row along the top, then the steps at its ends and sides
  for (const s of sides) { const e=F.child([s*(W/2-0.38),0,0],s*H); votives(c,S,X,e,D-0.3,0.46,0.7,s>0 ? 1:2,{drop:0.4}); votives(c,S,X,F.child([s*((W-1.5)/2-0.38),0,0],s*H),D-0.9,0.92,0.7,s>0 ? 3:1,{drop:0.5}); few(k,[[s*0.9,0.47,s*(D/2-0.18),0.11,0.5],[s*0.64,0.47,s*(D/2-0.19),0.08,0.28],[-s*0.3,0.47,s*(D/2-0.18),0.09,0.36]]); k.light(s*1.2,T+0.8,s*(D/2+0.9),2.2,0xffc98a,9); }
}

// the foot of a screen of stone: its sill, the stumps of its mullions, and candles in the lights between them
function screen(k) {
  const { W,D,T,B,R }=k, h=0.72, n=round(W/0.95); courses(k,()=>h,{ each:h/2,cap:0.15,tone:0.48 });
  const y=h+0.14; for (let i=0;i<=n;i++) { const u=(i/n-0.5)*(W-0.5), end=i===0||i===n, l=end ? (i ? 0.34:T-y+0.25):[0.55,0.2,0.66,0.3,0.48][i%5]*(T-y)/0.66; B(u,y+0.06,0,0.44,0.14,0.54,0.62,0,{b:0.05}); B(u,y+0.12+l/2,0,end ? 0.36:0.2,l,end ? 0.44:0.34,0.6,0,{b:0.05}); if (l>0.4) B(u+0.03,y+0.12+l+0.04,0.02,0.16,0.14,0.24,0.6,0.3,{b:0.05,roll:0.2}); }
  for (let i=0;i<n;i++) { const u=((i+0.5)/n-0.5)*(W-0.5); if (i%3===1) { k.candle(u,y,-0.1,0.09,R(0.3,0.5)); continue; } few(k,[[u-0.1,y,0.1,0.12,R(0.4,0.7),{fire:1.1}],[u+0.14,y,-0.08,0.08,R(0.18,0.3)]]); }
  for (const s of sides) { k.over(s*W*0.22,y+0.01,s*(D/2-0.02),1.2,0.5); k.light(s*W*0.25,1.9,s*1.1,1.5,0xffc98a,7.5); }
}

const made = { oven,kerb,leg,shelf,crates,tank,weir,pipes,stack,logs,pan,bricks,scale,arch,lights,screen,...heavy() };

export function dividers(c,p) {
  const list=c.lay.plan.items.filter(q=>q.type==='zone' && q.parent===p.id && kind(q.id)); if (!list.length) return;
  const id='dividers '+p.id, A=c.area(id), M=forge(c,A.S,id), dice=c.R; c.R=rng(1409+list.length);
  for (const q of list) kind(q.id)(bench(c,p,q,A,M));
  M.flush(); closeArea(c,id); c.R=dice;
}
