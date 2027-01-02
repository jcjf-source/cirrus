// The same steel and glass in both views. All heights in this file, except
// the little reflecting pool, are measured from the *upper* walking surface.
import { at, hoop, motion, rad } from '../../hours/kit.js';
import { C, S, lantern, layer, leaf, lily, root } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';
import { pad } from './blooms.js';
import { roof } from './ironhouse.js';

const {PI,sin,cos}=Math;

export function waterGlass(k,p,reflect=true) {
  if(reflect)k.c.lay.mirror={level:k.y+.03};
  layer(k,reflect?'mirror':'water',()=>k.drum(p,8.04,.018,.012,C.pool,80));
  for(const [r,w,c] of [[8.52,.52,C.slate],[8.61,.1,C.brass],[8.12,.11,C.bronze]]) {
    k.ring(p,r,w,.023,.011,c,0,360,80);
  }
  for(let j=0;j<32;j++) {
    const t=j*PI/16;
    k.box(at(p,t,8.31),.17,j%4?.17:.29,.035,.008,C.brass,t+PI/4);
  }
  for(const a of [-2.33,-.58,.68,2.67]) {
    const b=at(p,a,6.55);
    for(let j=0;j<8;j++) pad(k,at(b,2.4*j+a,.17*j),.48-.035*j,.03,a+j,null,false);
    lily(k,b,.078,.38,a<0?C.pearl:C.lilac,6,a);
  }
}

// Spread the weight to the four masonry abutments beyond the lower walk.
// The open trusses leave at least 2.62 m overhead across the whole walk.
export function girders(k,p) {
  // A short stretch of the hot gallery beyond the glazed opening.
  // Its feet are on the far side of the quay, clear of the lower floor.
  const front=at(p,0,7.27,19.7),back=at(p,0,7.27,29.42);
  roof(k,front,back,0,9.12,4.52,1.07,C.honey,0);
  for(const q of [front,back]){
    hoop(k,q,4.52,9.37,.51,.71,C.bronze,0,-90,90,28);
    hoop(k,q,4.52,9.19,.139,.84,C.brass,0,-90,90,28);
    for(const s of S){
      const b=at(q,0,9.12*s);
      k.box(b,1.24,1.37,0,4.52,C.lime);
      for(const h of [0,3.89])k.box(b,1.46,1.58,h,.48,C.copper);
    }
  }
  k.box(at(p,0,3.4,24.7),29,11,-.28,.28,C.stone);
  for(const s of S) {
    const q=(x,z)=>at(p,0,x,s*z);
    k.box(q(0,8.36),24.86,.79,-.09,.38,C.lime);
    k.box(q(0,8.36),24.94,.89,.29,.14,C.bronze);
    k.box(q(0,8.36),24.94,.89,-.44,.1,C.copper);
    for(const e of S) {
      const U=upright(k,q(e*11.12,0));
      k.box(q(e*11.12,15.12),.86,14,-.54,.42,C.iron);
      k.box(q(e*11.12,15.12),.96,14,-.61,.12,C.brass);
      k.box(q(e*11.12,0),.51,16,-.29,.19,C.iron);
      k.box(q(e*12.1,16),.69,16,-1.01,1.1,C.bronze);
      k.box(q(e*12.1,16),.81,16,-.91,.13,C.brass);
      k.box(q(e*12.1,16),.87,16,.08,.19,C.lime);
      for(const u of [-.38,.38]) {
        const arch=path(22,t=>U(u,-.54-5.18*(1-t)**12,s*(21.73-t*12.82)));
        k.tube(arch,.131,k.coat(C.bronze),{n:6});
      }
      for(const u of [19.33,20.43,21.41]){
        const z=1-(21.73-u)/12.82;
        k.drum(q(e*11.12,u),.224,-.54-5.18*z**12,5.18*z**12+.22,C.copper,8);
      }
      // The old ironwork bears on the piers behind the garden wall.
      for(const y of [-4.62,-2.78,-1.96]){
        k.box(q(e*11.12,21.73),3.19,3.39,y,.21,C.copper);
        k.box(q(e*11.12,21.73),3.33,3.48,y+.161,.116,C.brass);
      }
    }
  }
}

export function splice(k,p) {
  const U=upright(k,p);
  const profile=[[-.77,.66],[-.77,.68],[-.82,.72],[-.75,.63],[-.74,.63],
    [-.69,.59],[-.66,.57],[1.21,1.06],[1.46,1.19],[1.46,1.28],[1.46,1.16],
    [.91,.97],[-.19,.56]];
  for(let i=0;i<4;i++){
    const line=path(120,t=>{
      const x=24*t-12,u=Math.abs(x),j=Math.min(11,Math.floor(u)),f=u-j;
      const [h,r]=profile[j].map((n,b)=>n+(profile[j+1][b]-n)*f);
      const a=x*.814+i*PI/2+.32*sin(x*1.12);
      return U(x,h+r*.422*cos(a),r*.61*sin(a)+.54*sin(.87*x)*Math.min(1,(12-u)*.19));
    });
    const radius=t=>{
      const u=Math.abs(24*t-12),j=Math.min(11,Math.floor(u));
      return .6*(profile[j][1]+(profile[j+1][1]-profile[j][1])*(u-j));
    };
    k.tube(line,radius,k.paint('bark',[C.white,C.bark,C.white,C.shadow][i],1.83),{n:13});
  }
  // A pair of smaller roots doubles back around the eye. The knot is
  // broad in plan and shallow in section, leaving headroom underneath.
  for(const s of S){
    const curl=path(42,t=>{
      const x=(t-.5)*11.92;
      return U(x,-.83+s*.398*sin(x*1.63),.08+s*(1.44*cos(x*.88)+.27*sin(x*2.1))*sin(PI*t));
    });
    k.tube(curl,t=>.156+.16*sin(t*PI),k.paint('bark',C.white,1.84),{n:9});
  }
  // The two cheeks of the short repair fit around the thinner wood.
  // Follow its flattened section so the clasp stays below the grille.
  const centre=(t,x,d=0)=>U(3.6+x,-.79+(.65+d)*cos(t),(.988+d)*sin(t));
  for(const s of S){
    const band=(t,u,d)=>centre(s*(.147+t*2.86),u,d);
    const brass=k.coat(C.brass);
    k.sheet(path(28,t=>[-.47,.47].map(x=>band(t,x,0))),k.coat(C.copper),{both:true});
    for(const e of S)k.tube(path(28,t=>band(t,e*.41,.023)),.058,brass,{n:6});
    for(let j=0;j<=6;j++)stud(k,band((j+.26)/6.52,0,.046),.093,brass);
  }
}

export function grille(k,p) {
  const q=(x,z)=>at(p,0,x,z);
  // One large missing light over the crossing. Tensioned bronze wire
  // spans the opening at walking height in both directions.
  const U=upright(k,p);
  for(const s of S) {
    for(const [d,w,c] of [[5.95,.27,C.copper],[5.77,.082,C.brass]]){
      k.box(q(s*d,-2),w,12,-.114,.124,c);
      k.box(q(0,-2+s*d),12,w,-.157,.167,c);
    }
    const rim=path(16,t=>U(s*(5.8-2.33*(1-cos(PI*.5*t))),-.088,
      -2+s*(5.8-2.62*(1-sin(PI*.5*t)))));
    k.tube(rim,.075,k.coat(C.brass),{n:6});
    const shard=[[5.86,5.86],[2.11,5.86],[3.72,5.32],[3.34,4.99],
      [4.51,4.81],[5.86,1.57]].map(([x,z])=>U(s*x,-.111,-2+s*z));
    for(let i=1;i<shard.length-1;i++)k.polygon([shard[0],shard[i],shard[i+1]],k.paint('glass',C.ice));
    k.tube(shard.slice(1),.041,k.paint('glow',C.ice,.61),{n:5});
  }
  for(let i=-6;i<=6;i++) {
    k.box(q(i*.86,-2),.037,11.74,-.062,.053,C.iron);
    k.box(q(0,i*.86-2),11.74,.037,-.055,.05,C.copper);
  }
  for(let i=-4;i<4;i++)for(let j=-2;j<2;j++){
    if(i>=-2&&i<2&&j<1)continue;
    if((i< -2||i>=2)&&(j===-1||j===0))continue;
    if(j===-2)continue;
    const U=upright(k,q(1.5+i*3,2+j*4));
    for(const s of S){
      k.tube(path(7,t=>U((t-.5)*2.92,-.043,s*1.94*sin(PI*t))),.037,k.coat(C.bronze),{n:5});
      k.tube(path(7,t=>U(s*1.44*sin(PI*t),-.046,(t-.5)*3.94)),.035,k.coat(C.copper),{n:5});
    }
    k.tube(loop(16,t=>U(.57*cos(t),-.042,.79*sin(t))),.039,k.coat(C.brass),{n:5,closed:true});
    for(const d of [-.5,.5]) k.box(q(1.5+i*3+d,2+j*4),.049,4,-.15,.143,C.iron);
  }
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    if(Math.abs(i)<2&&(j===-1||j===0))continue;
    if(Math.abs(i)===3&&j===0)continue;
    const x=q(i*3,j*4);
    k.box(x,.39,.39,.004,.014,C.bronze,PI/4);
    k.drum(x,.116,.016,.024,C.brass,8);
  }
}

// The gardener above patched the root with a gilt splint. Seen from
// beneath, a wick passes through its empty socket instead of a fixing.
export function splint(k,p) {
  const U=upright(k,p),q=(x,z)=>at(p,0,x,z);
  for(const s of S) {
    const b=q(9.07*s,0);
    for(const x of [-.68,.68]) {
      hoop(k,at(b,0,x),1.46,1.87,.18,.11,C.bronze,PI/2,11,349,40);
    }
    for(let i=-3;i<=3;i++){
      const t=i*PI/8;
      for(const e of S){
        const u=9.07*s;
        // Square-headed rivets on each half of the split saddle.
        const v=r=>U(u,1.46+r*sin(t),e*r*cos(t));
        k.spindle(v(1.76),v(1.93),[[.16,0],[.177,.7],[.137,1],[0,1]],k.coat(C.brass),{n:4,a:PI/4});
        stud(k,v(1.93),.08,k.coat(C.copper),6);
      }
    }
    for(const d of [0,PI*.71,1.5*PI]){
      const points=path(14,t=>{
        const x=6.21+t*1.98,h=.65+.77*sin(t*PI*.54),a=d+3.4*t;
        return U(s*x,h+.99*cos(a),.24+1.11*sin(a));
      });
      k.tube(points,.071,k.coat(C.brass),{n:6});
    }
    for(const e of S){
      const z=1.87*e;
      for(let j=0;j<7;j++){
        const b=q(s*(9.65+.27*j),z-.31*cos(j));
        leaf(k,b,e*(j*.92+s),.27,1.05+.18*j,.49+.12*(j%3),.88+.63*(j%3),C.sage,C.leaf);
        if(j%4===1)lily(k,b,.31,.723+.07*sin(j),e<0?C.pearl:C.lilac,7);
      }
      // New white shoots clasp the joists on the side away from the sun.
      root(k,p,0,[[2.97*s,-.93,0,.272],[4.38*s,-1.09,.97*e,.287],
        [6.81*s,-.84,1.58*e,.239],[8.21*s,-.671,2.22*e,.166],
        [9.23*s,-.47,4.4*e,.096],[10.98*s,-.51,4.79*e,.036]],C.white);
      root(k,p,0,[[6.54*s,-.84,1.51*e,.129],[7.81*s,-.91,2.71*e,.103],
        [7.2*s,-.55,4.18*e,.084],[6.03*s,-.34,4.14*e,.027]],C.bark);
      root(k,p,0,[[1.04*s,-.86,.33*e,.21],[2.71*s,-1.31,.62*e,.19],
        [3.61*s,-1.23,1.09*e,.13],[4.45*s,-.77,1.84*e,.104],
        [4.28*s,-.36,3.49*e,.067],[3.36*s,-.29,4.14*e,.027]],C.white);
      for(let j=0;j<4;j++){
        leaf(k,q(s*(8.31+.24*j),e*(2.39+.47*j)),j*1.13+e,-.57,1.27,.63,-.62,C.sage,C.jade);
      }
    }
  }

  const eye=q(-2.22,-1.98);
  // Keep everything between the plinth and the socket flush with the grille.
  k.box(q(-4.42,-1.98),4.42,.72,-.087,.114,C.copper);
  for(const d of [-.24,.24])k.box(q(-4.42,-1.98+d),4.45,.076,.027,.016,C.brass);
  for(const x of [-5.59,-4.49,-3.39])k.box(q(x,-1.98),.24,.24,.027,.019,C.gold,PI/4);
  k.ring(eye,.56,.21,-.29,.34,C.brass,0,360,28);
  k.ring(eye,.39,.08,-.34,.39,C.iron,0,360,28);

  const violet=k.paint('cloth',0x9d66eb,1.61);
  for(const u of [-.165,.165]){
    k.tube(path(38,t=>{
      const angle=t*4*PI;
      return U(-9.09+u+.14*t,1.46+1.89*cos(angle),1.89*sin(angle));
    }),.087,violet,{wide:1.64,face:[1,0,0],n:6});
  }
  const cord=[[-9.14,1.52,1.91],[-8.74,1.05,2.04],[-7.95,.46,1.99],[-6.65,.36,2.16],
    [-6.08,.28,2.12],[-5.94,.058,1.99],[-4.5,.063,1.96],[-3.13,.062,2.04],[-2.28,.05,1.98],
    [-2.18,-.21,1.97],[-2.29,-.65,1.88],[-2.17,-1.02,1.34],[-2.32,-1.46,.89],
    [-2.52,-1.54,.17],[-2.58,-1.39,-.72],[-2.46,-1.08,-1.24],[-2.14,-.57,-.79],
    [-1.97,-.63,.16],[-1.83,-1.07,.86],[-2.03,-1.27,1.53],[-2.47,-1.27,1.57],
    [-2.62,-1.02,1.04],[-2.35,-.98,.79]].map(([x,y,z])=>U(x,y,-z));
  k.tube(cord,t=>t>.21&&t<.42?.036:.123,violet,{wide:1.65,n:8});
  k.tube(cord.map(([x,y,z])=>[x,y-.042,z+.094]),.021,k.paint('glow',C.lilac),{n:5});
  for(const d of [-.126,.126]){
    const strand=path(42,t=>{
      const u=t*2*PI+.23;
      return U(-2.26+d+.32*t,-.789+.583*cos(u),-.45+1.079*sin(u));
    });
    k.tube(strand,.093,violet,{wide:1.44,face:[1,0,0],n:8});
    k.tube(strand.map(([x,y,z])=>[x+.101,y+.054,z]),.023,k.paint('glow',C.lilac),{n:4});
  }
  // The wick doubles back to a small lamp. Its mounting plate is slung
  // from four intersections of the wire mesh, just below the walk.
  const lamp=q(-1.47,-4.09);
  for(const x of [-1.72,-.86])for(const z of [-4.58,-3.72])
    k.tube([U(x,-.035,z),U(-1.47,-.224,-4.09)],.044,k.coat(C.copper),{n:5});
  k.drum(lamp,.099,-.56,.463,C.brass,8);
  k.drum(lamp,.28,-.319,.17,C.bronze,8);
  lantern(k,lamp,-1.58,1.08,C.lilac);
  for(const s of S) {
    const strand=path(24,t=>U(-2.39+.92*t+.143*s*cos(PI*t*3),-1.07+.48*t-.47*sin(t*PI)
      +.124*s*sin(t*PI*3),-.99-3.1*t+.089*s));
    k.tube(strand,t=>.116-.052*t,violet,{n:7,wide:1.41});
    k.tube(strand.map(([x,y,z])=>[x+.049*s,y-.073,z]),.021,k.paint('glow',C.lilac),{n:5});
  }
  k.lustre(q(-2.39,-1.99),-1.36,2.25,C.lilac,.39);
}

// The lid travels on a toothed quadrant concentric with the hinge, so
// the shoes stay on the rails from the low position up to the 62° stop.
export function skylight(k,p,a,y,w,d,pitch) {
  // Put the hinge on the ridge of the vent, with a closed pane behind
  // it and a bank of open louvres below. The three lids share a sill.
  const court=k.part.id==='hothouse-court', middle=court&&Math.abs(k.part.x-p[0])<1;
  const rise=middle?2.36:1.49, run=.534*d, back=.41*d;
  const axis=at(p,a,0,.36*d), height=y+rise;
  const U=upright(k,axis,a,height),open=rad(pitch),lift=rad(12),angle=open-lift;
  const iron=k.paint('metal',0x372f2c),brass=k.coat(C.brass),stone=k.coat(C.lime);
  const hinge=w*.5, beam=(u,v,b,h,c)=>k.beam([u,v],b,h,c);
  const foot=x=>U(x,-rise,run),ridge=x=>U(x,0),heel=x=>U(x,-rise,-back);
  beam(foot(-hinge),foot(hinge),.42,.29,stone);
  beam(heel(-hinge),heel(hinge),.37,.27,stone);
  k.sheet([[-hinge,hinge].map(heel),[-hinge,hinge].map(ridge)],k.paint('glazing',C.glass));
  for(let j=-2;j<=2;j++)beam(heel(j*w/6),ridge(j*w/6),.12,.13,brass);
  for(let j=0;j<5;j++){
    const t=(j+.5)/5;
    const step=x=>U(x,-t*rise-.11,t*run-.19);
    beam(step(-hinge),step(hinge),.38,.121,iron);
    k.tube([step(-hinge),step(hinge)],.087,k.coat(C.copper),{n:6});
  }
  k.box(at(axis,a,0,.31),w-.47,2.38,y-.08,.08,k.paint('glow',C.honey,1.37),a);
  for(const i of [-.495,-.175,.175,.495]){
    const x=w*i;
    const outside=Math.abs(i)>.4;
    beam(foot(x),ridge(x),outside?.34:.19,.27,outside?stone:brass);
    if(!outside)continue;
    beam(heel(x),ridge(x),.34,.27,stone);
    k.polygon([foot(x),ridge(x),heel(x)],k.paint('glass',C.amber));
    k.tube([ridge(x),U(x,-rise)],.13,k.coat(C.bronze));
  }
  const rack=(x,t,r)=>U(x,r*sin(t),r*cos(t));
  k.spindle(U(-w*.51,0),U(w*.51,0),[[0,0],[.26,0],[.26,1],[0,1]],iron);
  for(const s of S){
    const x=w*.466*s, end=open+.079;
    // The guide extends down the rafter to its foot. Only the centreline
    // of the slider runs through the gap between the two toothed cheeks.
    beam(foot(x),rack(x,0,.68*d),.26,.21,k.coat(C.bronze));
    beam(ridge(x),rack(x,0,.68*d),.21,.18,iron);
    for(const e of S) {
      const u=x+e*.116;
      k.tube(path(15,t=>rack(u,t*end,.68*d)),.099,k.coat(C.bronze));
      for(let j=0;j<=14;j++){
        const t=j*end/14;
        k.tube([rack(u,t,.695*d),rack(u,t,.731*d)],.065,brass,{n:4});
      }
    }
    for(const e of S) k.spindle(U(x+e*.3,0),U(x+e*.54,0),
      [[.32,0],[.38,.2],[.39,.75],[.31,1],[.23,1]],brass);
  }

  motion(k,axis,height,a-PI/2,'swing',.32,()=>{
    const pane=(u,v,z=0)=>U(u*w,v*d*sin(angle)-z*cos(angle),v*d*cos(angle)+z*sin(angle));
    // Leave an open slot by each outside stile for the toothed guide.
    // Pale amber glass on the west wing grades into lilac on the east.
    const east=court?p[0]>k.part.x:p[1]<k.part.z;
    const colour=middle?[0xf8c37a,0xffe5a7,0xf5d595,0xffdec1]:east?
      [0xffdfa2,0xfff1bc,0xecdbcd,0xb9b6ec]:[0xe0a55e,0xf8c988,0xffe4a5,0xf1d5ad];
    for(let j=0;j<4;j++){
      const x=j*.215-.43,col=colour[j];
      k.sheet(path(5,t=>path(4,u=>pane(x+u*.215,t,-.04))),
        k.paint('glow',col),{tone:(v,u)=>.139+.25*v+.16*sin(PI*u)*sin(PI*v)});
      k.sheet(path(5,t=>path(4,u=>pane(x+u*.215,t,.01+.059*sin(PI*u)*sin(PI*t)))),
        k.paint('glass',col,1.18));
    }
    for(const t of [0,.5,1]){
      beam(pane(-.507,t),pane(.507,t),t===.5?.15:.32,t===.5?.16:.34,iron);
      for(const s of S)k.tube([pane(-.5,t,s*.138),pane(.5,t,s*.138)],.052,brass,{n:5});
    }
    for(let j=0;j<=4;j++){
      const u=j*.215-.43;
      beam(pane(u,0),pane(u,1),j%4?.15:.21,j%4?.15:.27,iron);
      for(const s of S)k.tube([pane(u,0,s*.087),pane(u,1,s*.087)],.043,brass,{n:5});
      if(j%4===0)for(const t of [.064,.925]){
        const e=j===4?-1:1;
        k.tube([pane(u,t,.177),pane(u+.037*e,t,.177)],.108,k.coat(C.copper),{n:6});
        stud(k,pane(u,t,.22),.089,brass,6);
      }
    }
    for(const s of S) {
      beam(pane(s*.5,0),pane(s*.5,1),.203,.247,iron);
      for(const [from,to] of [[0,.59],[.784,1]]){
        const line=t=>[pane(s*.43,t),pane(s*.5,t)];
        k.sheet([line(from),line(to)],k.paint('glass',C.amber,1.43));
        const [x,y]=line(from||to);
        beam(x,y,.137,.133,brass);
      }
      k.spindle(pane(s*.417,.68),pane(s*.514,.68),[[.12,0],[.21,.08],[.16,.21],
        [.073,.26],[.073,.75],[.16,.81],[.22,.97],[0,1]],brass);
    }
  },p[0]*.15+p[1]*.06,lift);
}

// Steam drifts out under the gilded apron as the leaves lift. The
// mechanism sits high enough for the full width of the way to stay open.
export function valance(k,p) {
  for(const s of S){
    const U=upright(k,p),z=s*2.69;
    k.box(at(p,0,0,z),32.12,.28,5.706,.158,C.copper);
    k.box(at(p,0,0,z),32.24,.314,5.863,.084,C.brass);
    for(const e of S){
      const d=e*12.34;
      k.tube(path(14,t=>U(e*(12.33-4.67*t),3.17+2.548*sin(t*PI/2),z*.58)),.117,k.coat(C.brass));
      const b=at(p,0,d,z);
      stud(k,k.v(b,6.133),.376,k.coat(C.bronze),10);
      stud(k,k.v(at(b,0,0,.347*s),6.133),.154,k.coat(C.brass));
    }
    for(let j=-4;j<=4;j++) {
      const x=2.741*j;
      const crest=path(10,t=>U(x+1.37*cos(PI*t),5.74-.68*sin(PI*t),z));
      k.tube(crest,.069,k.coat(C.copper),{n:5});
      k.tube([U(x,5.11,z),U(x,5.81,z)],.051,k.coat(C.brass),{n:5});
      if(j%3===0)stud(k,U(x,5.03,z),.154,k.paint('glow',C.amber,.963),7);
    }
    lantern(k,at(p,0,s*8.11),3.718,1.98,C.honey);
  }
}

export function manifold(k,p,a) {
  const U=upright(k,p,a);
  for(const s of S) {
    k.tube(path(8,t=>U(1.4*s*(.76+.24*cos(t*PI/2)),6.75+sin(t*PI/2),.19)),.243,k.coat(C.copper));
    for(const h of [1.53,5.83,6.71])k.drum(at(p,a,s*1.4),.334,h,.125,C.brass,9);
    for(let i=0;i<9;i++){
      const h=1.86+i*.7;
      k.tube([U(-1.07,h,s*1.27),U(1.07,h,s*1.27)],.046,k.coat(C.brass),{n:5});
    }
  }
  k.lathe(p,8.52,[[1.03,0],[.86,.16],[.84,.45],[.97,.51],[.97,.67],[.72,.67],[.72,.23]],
    k.coat(C.copper),{n:20});
  k.drum(p,.73,8.75,.047,k.paint('glow',C.honey));
  k.lustre(p,8.92,2.89,C.honey,.44);
}
