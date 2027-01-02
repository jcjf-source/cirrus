// What fills the great floors in from their walls: a loading bank piled with crates, racks with their tables, a fallen vault, a row of furnaces, cordwood,
// banks of candles; and the tall ends of the older arcade that hide one part of a floor from the next. Each fills its zone of the plan: whatever
// is not piled up is a step of stone that nobody climbs. A mass is highest against the wall and lowest towards the floor, +Z
import { rng, TAU } from '../../gfx.js';
import { arch, broken, pier, rise, wall, within } from '../gothic.js';
import { bench, courses, crates, few, logs, pan, shade, shelf } from './dividers.js';
import { H, sides, iron, steel, oak, pine, tar, bronze, soot, ivory, clay } from './forge.js';
import { blaze, warm } from './molten.js';
import { warmths } from '../trodden.js';
import { runs, votives } from './melt.js';
import { mould, laid } from './furniture.js';
import { polygon, contains } from '../../editor/geometry.js';

const { sin, cos, PI, max, min, round, abs } = Math;
const brick = [0.43,0.265,0.19], tallow = ivory.map((v,i)=>v*[0.74,0.72,0.7][i]);
const MASS = /-(stow|racks|fall|battery|cord|banks)-\d+$/;
// the small loose things along a wall are not set down where a mass is going to cover them
export function covered(c,x,z) { const L=c.masses ??= c.lay.plan.items.filter(q=>MASS.test(q.id)).map(q=>polygon(q)); return L.some(P=>contains(P,{x,y:z},0.2)); }

// a piece of the mass, with a frame, a size and dice of its own
// so many candles stand on them that the small ones have run no wax of their own
const plain = (X) => X.plain ??= { ...X, candle:(x,y,z,r,l,o)=>X.candle(x,y,z,r,l,r<0.19 ? { ...o,flow:false }:o) };
const part = (k,u,v,w,d,t,lift=0,a=0) => { const [X,,Z]=k.F.world([u,0,v]); return bench(k.c,{...k.p,y:k.p.y+lift},{...k.q,x:X,y:Z,w,h:d,height:t,angle:k.q.angle-a*180/PI},k.A,k.M); };
// the step of stone it all stands on
function step(k,h,tone=0.5) {
  const { W,D,B,R }=k, n=round(W/1.55), m=round(D/1.5);
  for (let i=0;i<n;i++) for (let j=0;j<m;j++) B(((i+0.5)/n-0.5)*W,h/2-0.01,((j+0.5)/m-0.5)*D,W/n-0.016,h-R(0,0.035),D/m-0.016,tone,0,{b:0.05});
}
const crowd = (k,u,y,v,w,d,form,a=0,drop=0.6) => votives(k.c,k.S,plain(k.X),k.F.child([u,0,v],a),w,y,d,form,{drop});

// one crate of planks in an iron frame. open: the tallow in it shows
function crate(A,w,h,d,tint,open) {
  A.box([0,h/2-0.01,0],[w-0.14,h-0.1,d-0.14],soot,0,0);
  for (const s of sides) for (const t of sides) A.box([s*(w/2-0.07),h/2,t*(d/2-0.07)],[0.15,h,0.15],iron,0,0.02);
  const rows=h>0.9 ? 3:2, a=h/rows; for (let j=0;j<rows;j++) for (const s of sides) { A.box([0,(j+0.5)*a,s*(d/2-0.05)],[w-0.14,a-0.05,0.08],tint,0,0.014); A.box([s*(w/2-0.05),(j+0.5)*a,0],[0.08,a-0.05,d-0.14],tint,0,0.014); }
  for (const s of sides) { A.beam([-w/2+0.12,0.12,s*(d/2+0.005)],[w/2-0.12,h-0.12,s*(d/2+0.005)],0.13,0.05,tint===oak ? pine:oak,0.014); A.box([0,h-0.07,s*(d/2-0.01)],[w,0.11,0.06],steel,0,0.012); A.box([s*(w/2-0.01),h-0.07,0],[0.06,0.11,d],steel,0,0.012); }
  if (!open) { for (let i=0;i<4;i++) A.box([((i+0.5)/4-0.5)*(w-0.06),h+0.03,0],[(w-0.06)/4-0.02,0.07,d-0.06],i%2 ? tint:pine,0,0.014); return h+0.065; }
  const n=3, m=2; for (let i=0;i<n;i++) for (let j=0;j<m;j++) A.box([((i+0.5)/n-0.5)*(w-0.3),h-0.02+(i*2+j)%3*0.05,((j+0.5)/m-0.5)*(d-0.3)],[(w-0.3)/n-0.03,0.3,(d-0.3)/m-0.03],(i+j)%3 ? ivory:tallow,0,0.06);
  return h+0.1;
}

// Crates of tallow as they came off the carts, stacked up the wall: three high at the back, one in front, and never in a straight line
function stow(k) {
  const { W,D,T,F,R }=k, lift=0.34; step(k,lift);
  const n=round(W/1.95), m=max(2,round(D/1.75)), a=W/n, b=(D-0.3)/m, H1=1.14, levels=max(1,round((T-lift)/H1)), peak=R(-0.25,0.25), tops=[];
  const tall=(i,j)=>{ const s=abs((i+0.5)/n-0.5-peak); return i<0||i>=n||j>=m ? 0:max(j===m-1 ? (i*5+round(abs(k.q.x)))%4===1 ? 0:1:1,round((levels-(s>0.42 ? 1.4:s>0.27 ? 0.7:0))*(1-j/(m-0.1)*0.95))); };
  for (let i=0;i<n;i++) for (let j=0;j<m;j++) {
    const u=((i+0.5)/n-0.5)*W, v=-D/2+0.1+(j+0.5)*b, L=tall(i,j); if (!L) { const A=F.child([u,lift,v],R(-0.3,0.3)); for (const [x,y,z] of [[-0.35,0,-0.25],[0.32,0,-0.2],[-0.1,0,0.35],[0,0.36,-0.1]]) A.box([x,y+0.18,z],[0.6,0.36,0.5],y ? ivory:tallow,R(-0.2,0.2),0.07); continue; }
    for (let y=0;y<L;y++) {
      const last=y===L-1, shown=last || y>=min(tall(i-1,j),tall(i+1,j),tall(i,j+1)); const A=F.child([u+R(-0.04,0.04),lift+y*(H1+0.065),v+R(-0.04,0.04)],R(-0.07,0.07));
      if (!shown) { A.box([0,H1/2,0],[a-0.3,H1+0.08,b-0.3],soot,0,0); continue; }
      const h=crate(A,a-0.17,last ? H1*R(0.82,1):H1,b-0.17,(i+y+j)%3 ? oak:pine,last && (i*3+j)%2===0); if (last) tops.push([u,lift+y*(H1+0.065)+h,v,L,j]);
    }
  }
  // the lights of whoever counts them
  const on=tops.filter(t=>t[4]>0).sort((p,q)=>q[3]-p[3] || p[0]-q[0]); for (const [i,t] of [on[0],on[on.length>>1],on.at(-1)].entries()) if (t) { few(k,[[t[0]-0.3,t[1]-0.03,t[2]+0.4,0.14,0.5,{fire:1.1}],[t[0]-0.02,t[1]-0.03,t[2]+0.5,0.1,0.28],[t[0]+0.24,t[1]-0.03,t[2]+0.42,0.12,0.38]]); k.over(t[0]-0.1,t[1]-0.02,t[2]+b/2-0.09,1.1,0.7); k.light(t[0],t[1]+1,t[2]+0.9,W<6 ? 1.1:2.3,0xffb25e,9); if (i>1) break; }
  for (const s of sides) k.over(s*W*0.3,lift+0.01,D/2,1.5,0.26); k.c.mark('soot',k.q.x,k.q.y,W);
}

// Three tall racks along the wall, no two as high, and before them what the work of the day needs: a pan, moulds, tallow
function racks(k) {
  const { W,D,T,F }=k, lift=0.26, n=max(2,round(W/4.6)), a=W/n; step(k,lift,0.46);
  for (let i=0;i<n;i++) shelf(part(k,((i+0.5)/n-0.5)*W,-D/2+0.95,a-0.25,1.6,(T-lift)*[1,0.8,0.92][(i+n)%3],lift));
  const deep=D-2.3, v=D/2-deep/2-0.2; if (deep<1) return;
  for (let i=0;i<n;i++) {
    const u=((i+0.5)/n-0.5)*W, w=a-0.9;
    if (i%3===0) crates(part(k,u,v,w,min(deep,2),1.1,lift)); else if (i%3===1) pan(part(k,u,v,w,min(deep,2.3),1.05,lift));
    else { const A=F.child([u,lift,v]); for (const s of sides) A.box([0,0.07,s*deep*0.28],[w,0.14,0.2],oak); for (const [x,y,z,full] of [[-0.3,0.14,-0.24,0.9],[0.3,0.14,-0.22,0.4],[-0.28,0.14,0.26,1],[0.3,0.14,0.27,0.7],[-0.1,0.56,-0.2,1],[0.25,0.56,0.1,0.8]]) mould(k.c,A.child([x*w,y,z*deep],x*0.3),w*0.42,deep*0.4,0.42,4,3,full,round(x*9)); laid(A.child([-0.25*w,0.58,0.3*deep],0.2),5,3,1.1,0.1); few(k,[[u+w*0.35,lift+0.58,v+deep*0.3,0.13,0.5,{fire:1.1}],[u+w*0.27,lift+0.58,v+deep*0.36,0.09,0.25]]); k.over(u+w*0.3,lift+0.58,v+deep*0.46,1,0.5); k.light(u,2,v+1.2,2.2); }
  }
  k.over(W*0.1,lift+0.01,D/2,2,0.2);
}

// A bay of the old vault that came down against the wall. The stones of its ribs lie as they fell; somebody has cleared the floor up to its foot, and
// others have put their candles on it ever since
function fall(k) {
  const { W,D,T,F,B,S,R,X,c }=k, n=round(W/1.12), m=round(D/1.05), s0=R(TAU), crest=(u)=>0.72+0.28*sin(u*0.55+s0)*cos(u*0.21+s0*2), top=(u,v)=>{ const q=(v+D/2)/D, e=min(1,(W/2-abs(u))/2.2); return max(0.42,T*crest(u)*(1-q)**1.15*(0.35+0.65*e)+0.3); };
  const grey=()=>R(0.4,0.68), b=D/m; for (let j=0;j<m;j++) for (let i=0,N=n+j%2;i<N;i++) {
    const lo=max(-W/2,((i-(j%2)/2)/n-0.5)*W), hi=min(W/2,((i+1-(j%2)/2)/n-0.5)*W), a=hi-lo, u=(lo+hi)/2, v=((j+0.5)/m-0.5)*D, h=top(u,v), last=j===m-1||i===0||i===N-1;
    B(u,h/2-0.14,v,a+0.02,max(0.2,h-0.28),b+0.02,0.34,0,{b:0.02}); const t=last ? R(0.3,0.5):R(0.36,0.8), turn=last ? R(-0.3,0.3):R(TAU);
    B(u+(last ? 0:R(-0.2,0.2)),h-t*0.3,v+(last ? -0.06:R(-0.2,0.2)),a*(last ? 0.82:R(0.7,1.3)),t,b*(last ? 0.78:R(0.65,1.2)),grey(),turn,{b:R(0.05,0.13),pitch:R(-0.3,0.3),roll:R(-0.3,0.3)});
    if (!last && R()<0.4) B(u+R(-0.3,0.3),h+t*0.5,v+R(-0.2,0.2),R(0.35,0.95),R(0.26,0.5),R(0.3,0.6),grey(),R(TAU),{b:0.08,pitch:R(-0.4,0.4),roll:R(-0.2,0.2)});
  }
  // two ribs of the vault: wedge after wedge, down the slope
  for (const [q,l,t] of [[-0.24,7,0.35],[0.2,6,-0.3]]) for (let i=0;i<l;i++) { const a=i/l, v=-D/2+0.9+a*(D-1.9), u=q*W+t*3*sin(a*2.1), y=top(u,v); B(u,y+0.3,v,0.84,0.78,(D-1.9)/l+0.12,0.86,t*cos(a*2.1)+R(-0.08,0.08),{b:0.1,pitch:0.34*T/D+R(-0.05,0.05)}); }
  // the stump of its pier still stands at the wall, and a drum of it has rolled down
  const r=min(0.62,D*0.14), u1=-W*0.06, [x,,z]=F.world([u1,0,-D/2+r*1.7]); pier(S,x,z,{y:k.p.y,h:T+1.1,r,yaw:k.yaw,tone:0.66,capital:false,snapped:true}); const face=Math.atan2(...((a,b)=>[a[0]-b[0],a[2]-b[2]])(F.world([0,0,1]),F.world([0,0,0])));
  runs(X,x,z,r*1.15,k.p.y+T*0.45,k.p.y+T+0.9,face,{half:1.1,foot:0,thick:0.16,lip:r*0.3});
  const spot=(u,v,w,form)=>{ const y=top(u,v)+0.12; B(u,y+0.08,v,w,0.3,0.95,0.66,0,{b:0.06}); crowd(k,u,y+0.23,v,w,0.9,form); k.light(u,y+1.3,v+0.9,2.3,0xffb25e,9); };
  spot(-W*0.36,D*0.12,2.0,3); spot(W*0.06,D*0.02,2.3,1); spot(W*0.37,D*0.16,1.8,3); c.mark('grit',k.q.x,k.q.y,W*0.8);
}

// Furnaces in a row, one built on to the next over the years. Their mouths light the floor before them
function battery(k) {
  const { W,D,T,F,B,R,c }=k, n=round(W/3), a=W/n, hearth=1.15, d=D-hearth, v0=-D/2+d/2, front=D/2-hearth, high=min(2.75,T*0.62);
  // the hearth: one step of stone as long as the row
  const m=round(W/1.3); for (let i=0;i<m;i++) B(((i+0.5)/m-0.5)*W,0.15,D/2-hearth/2,W/m-0.014,0.3,hearth,0.52,0,{b:0.05});
  F.box([0,high/2,v0-0.1],[W-0.8,high-0.1,d-1.1],soot,0,0);
  const mouth=(u,y)=>{ const x=((u/W+0.5)*n)%1*a-a/2; return abs(x)<0.78-(y>1.25 ? 0.75*(y-1.25):0) && y<1.95; };
  for (let j=0,y=0;y<high-0.1;j++,y+=0.34) { const N=round(W/0.8), off=j%2 ? 0.5:0, tone=j===0 ? 0.5:brick; for (let i=0;i<N+(off ? 1:0);i++) { const p=max(0,(i-off)/N), q=min(1,(i+1-off)/N), u=((p+q)/2-0.5)*W; if (q-p<0.02 || mouth(u,y+0.17)) continue; B(u,y+0.17,front-0.28,(q-p)*W-0.014,0.33,0.56-R(0,0.06),tone,0,{b:0.03}); }
    for (const s of sides) for (let i=0;i<3;i++) B(s*(W/2-0.25),y+0.17,-D/2+(i+0.5)*(d-0.56)/3,0.5-R(0,0.05),0.33,(d-0.56)/3-0.014,tone,0,{b:0.03}); }
  const y1=Math.ceil((high-0.1)/0.34)*0.34; for (let i=0;i<m;i++) B(((i+0.5)/m-0.5)*(W+0.02),y1+0.1,v0+0.04,W/m-0.014,0.22,d+0.06,0.62,0,{b:0.05});
  for (let i=0;i<n;i++) {
    const u=((i+0.5)/n-0.5)*W, A=F.child([u,0,front]);
    for (const s of sides) A.box([s*0.84,0.9,-0.02],[0.17,1.8,0.2],iron); A.box([0,1.98,0],[1.95,0.2,0.24],iron); A.box([0,0.38,-0.05],[1.6,0.14,0.3],iron); for (let g=-2;g<=2;g++) A.rod([g*0.3,0.34,0],[g*0.3,0.95,0],0.035,iron,6); A.box([0,0.95,0],[1.6,0.07,0.09],steel);
    for (const [x,y] of [[-0.4,0.5],[0.1,0.52],[0.45,0.48],[-0.1,0.7]]) A.rod([x-0.3,y,-0.62],[x+0.3,y+0.06,-0.45],0.11,tar,7);
    const [x,y,z]=A.world([0,0.58,-0.55]); blaze(c,x,y,z,0.36); k.light(u,1.9,front+2.4,i%2 ? 2.4:1.5,0xffa45a,14); const [wx,,wz]=A.world([0,0,2]); c.mark('soot',wx,wz,4);
    // above it a hood that draws in, and a chimney: some have lost their heads
    const t=i%2 ? T*0.84:T+0.9, e=0.72; for (let y=y1+0.2+0.17,j=0;y<t;y+=0.34,j++) { const q=max(e,1.3-j*0.2); for (let f=0;f<4;f++) { const G=f*H; for (const s of sides) { if (y>t-0.5 && (f+s+j)%3===0) continue; const X=s*q/2, V=q-0.2; B(u+X*cos(G)+V*sin(G),y,v0-0.1-X*sin(G)+V*cos(G),q-0.012,0.33,0.4,brick.map(v=>v*(1-0.04*min(j,6))),G,{b:0.03}); } } }
    if (i<n-1) { const b=F.child([u+a/2,0.3,D/2-0.55],R(-0.2,0.2)); for (let j=0;j<3;j++) for (let g=0;g<4-j;g++) b.rod([(g-(3-j)/2)*0.34,0.16+j*0.28,-0.36],[(g-(3-j)/2)*0.34,0.16+j*0.28,0.4],0.155,tar,8); }
  }
  // their heat lies on the wall behind, and far out over the flags
  for (let i=0;i<=n;i++) for (const [y,d,e] of [[y1+0.9,front-0.6,2.6],[T+2.2,-D/2+0.1,4]]) { const [x,,z]=F.world([(i/n-0.5)*W,0,d]); (c.washes ??= []).push([x,k.p.y+y,z,e]); }
  if (!c.w.fit) { const [x,,z]=F.world([0,0,D/2+6]); warmths(c.w,k.p.y,[[x,z,W*1.8,20,1,k.yaw]],0xffa458); }
  crowd(k,-a/2*(n%2 ? 1:2),y1+0.21,front-0.4,1.5,0.7,3); k.over(-a/2*(n%2 ? 1:2),y1+0.2,front,1.2,0.9);
}

// Cordwood for all those fires, two ricks deep
function cord(k) {
  const { W,D,T }=k, n=max(2,round(W/4)), lift=0.2; step(k,lift,0.42);
  for (let i=0;i<n;i++) { const u=((i+0.5)/n-0.5)*W; for (const [v,t] of [[-D/4+0.02,T-lift-(i%2)*0.5],[D/4-0.02,(T-lift)*(i%2 ? 0.74:0.5)]]) { const q=part(k,u,v,W/n-0.16,D/2-0.16,max(0.95,t),lift); q.log=0.23; q.dark=true; logs(q); } k.light(u,T+0.6,D/2+0.9,2.1,0xffa058,10); }
  crowd(k,-W*0.1,lift,D/2-0.22,0.9,0.3,0);
}

// An altar of the chandlers: steps of stone one over the other, as wide as the mass, and on every step years of candles and what has run from them.
// A broken screen stands behind it
function banks(k) {
  const { W,D,T,B,X,F,c }=k, n=T>2.3 ? 4:3, t=min(T,n*0.62), turn=round(abs(k.q.x)); const deep=(D-(D>3.6 ? 0.8:0))/n;
  for (let i=0;i<n;i++) {
    const w=W-i*1.15, d=D-i*deep, v=-i*deep/2, y0=i*t/n, h=t/n, m=max(2,round(w/1.35)); for (let j=0;j<m;j++) { B(((j+0.5)/m-0.5)*w,y0+h/2-0.05,v,w/m-0.014,h-0.1,d,0.44,0,{b:0.04}); B(((j+0.5)/m-0.5)*w,y0+h-0.055,v+0.02,w/m-0.012,0.12,d+0.02,0.66,0,{b:0.04}); }
    const row=v+d/2-deep/2, parts=max(1,round(w/4.1)); for (let j=0;j<parts;j++) { const form=[3,1,4,2,3,0,1][(j*3+i*2+turn)%7]; crowd(k,((j+0.5)/parts-0.5)*(w-0.3),y0+h,row,w/parts-0.5,min(0.95,deep-0.1),form,0,min(y0+h,1)); }
  }
  for (const s of sides) { const e=F.child([s*(W/2-0.5),0,0],s*H); votives(c,k.S,plain(X),e,D-1,t/n,0.6,s>0 ? 1:3,{drop:0.4}); k.light(s*W*0.27,t+1.1,D*0.3,3,0xffc88a,11); }
  if (D>3.6) { const g=part(k,0,-D/2+0.42,W-1.6,0.8,T+1.2), w=W-1.6; courses(g,(u)=>T+1.2-1.5*abs(sin(u*0.9+turn))**2-(abs(u)>w*0.36 ? 0.8:0),{d:0.72,each:0.4,cap:0,tone:0.46}); }
  const y=t, u=W*0.1*(turn%2 ? 1:-1); for (const [x,r,l] of [[0,0.3,1.7],[0.5,0.2,1.15],[-0.45,0.22,1.3],[0.85,0.14,0.7]]) X.candle(...F.world([u+x,y,-D/2+(D>3.6 ? 1.15:0.5)]),r,l,{fire:1.2}); c.mark('soot',k.q.x,k.q.y,W);
}

// What is left of the screen wall that once parted this floor: broad courses with a pointed window in them, a pier at each end, all broken off at
// another height. One does not see through it, only past it. Candles stand on the sill
function ruin(k) {
  const { W,D,T,F,S,X,R,c }=k, y=k.p.y, r=D*0.31, at=(u)=>{ const [x,,z]=F.world([u,0,0]); return [x,z]; }, O=F.world([0,0,0]), N=F.world([0,0,-1]), e=c.edge(at(-W/2),at(W/2),[N[0]-O[0],N[2]-O[2]],{y});
  const L=W-2*r*1.5, w=min(3,L*0.56), q=0.8, spring=T*0.43, head=spring+rise(w,q)+0.55, hole=within(w,spring,q), side=R()<0.5 ? -1:1, sill=1.2, jag=broken(-0.9,0.1,round(abs(k.q.x*3)),0.8);
  const top=(u)=>y+(abs(u)<w/2+0.7 ? max(head,T+jag(u)*0.7):T+jag(u)-max(0,u*side-w/2)*0.9);
  wall(S,e,{from:-W/2+r*1.1,to:W/2-r*1.1,y,top,w:1.05,h:0.46,d:D-0.42,tone:0.48,hole:(u,Y)=>Y-y>sill && hole(u,Y-y)});
  arch(S,e,{y,w,spring,q,orders:2,t:0.27,deep:D-0.16,back:0.12,tone:0.66,hood:false});
  for (const s of sides) { const [x,z]=at(s*(W/2-r*1.5)), h=s===side ? T*0.72:T*1.04; pier(S,x,z,{y,h,r,yaw:k.yaw,tone:0.64,capital:false,snapped:true}); if (s!==side) runs(X,x,z,r*1.15,y+0.3,y+h-0.3,k.yaw+(k.turned ?? 0),{half:1.3,foot:0.2,thick:0.16,lip:r*0.3}); }
  const n=3; for (let i=0;i<n;i++) k.B(((i+0.5)/n-0.5)*(w+0.1),sill+0.12,0,(w+0.1)/n-0.012,0.2,D-0.1,0.68,0,{b:0.05});
  for (const s of sides) { crowd(k,-s*w*0.05,sill+0.215,s*0.3,w-0.4,0.5,s>0 ? 3:1,s>0 ? 0:PI,0.8); k.light(0,2.5,s*(D/2+1),2.7,0xffb25e,10); k.B(0,0.1,s*(D/2-0.12),W-r*6,0.2,0.24,0.6,0,{b:0.04}); }
  c.mark('soot',k.q.x,k.q.y,W*0.8); c.mark('grit',...at(side*W*0.45),3);
}

// A pier of a gate that is gone. The first stones of its arch still lean out from the head of it, and wax has come down all of it
function post(k) {
  const { W,T,F,S,X,R,c,B }=k, y=k.p.y, r=W/3.05, [x,,z]=F.world([0,0,0]), s=k.q.x<0 ? 1:-1; pier(S,x,z,{y,h:T,r,yaw:k.yaw,tone:0.62,capital:T>5});
  if (T>5) { for (const [i,[u,h]] of [[0.25,0.3],[0.55,0.86],[0.98,1.34]].entries()) B(s*u,T+h,0,0.66,0.6,1.1-i*0.14,0.66,0,{roll:-s*(0.2+i*0.24),b:0.05}); B(-s*0.45,T+0.25,0,0.7,0.5,1.0,0.58,0,{b:0.06}); }
  runs(X,x,z,r*1.2,y+0.3,y+T*0.9,k.yaw,{half:1.35,foot:r*0.3,thick:0.2,lip:r*0.4}); runs(X,x,z,r*1.2,y+T*0.4,y+T*0.9,k.yaw+PI,{half:1,foot:0,thick:0.15,lip:r*0.3});
  for (const t of sides) k.light(0,2.3,t*2,2.2,0xffb25e,9); c.mark('soot',k.q.x,k.q.y,5);
}

export function heavy() { return { stow,racks,fall,battery,cord,banks,ruin,post }; }
