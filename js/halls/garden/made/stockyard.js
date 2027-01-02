// The Pruning Spur keeps its grafting benches out over the water.
// Only the old planted beds touch the walk.
import { at, hoop, polar, rad } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, layer, leaf, lily, root, sprays } from '../flora.js';
import { finial, loop, path, upright } from './metalwork.js';
import { secateurs } from './propagation.js';

const { PI, sin, cos }=Math;
const wrap=0x75608e, cut=0xe5bd88, rings=0x976742;

function footing(k,p,a,w,d,h) {
  k.box(p,w-.68,d-.68,-6,h+5.48,C.base,a);
  k.box(p,w,d,h-.59,.32,C.lime,a);
  k.box(p,w+.094,d+.094,h-.29,.13,C.bronze,a);
  k.box(p,w-.13,d-.13,h-.17,.17,C.chalk,a);
}

// Pale sapwood, dark heartwood and eccentric rings on the freshly
// sawn end. Positive z points out through the clamping hoop.
function endGrain(k,p,a,y,r) {
  const U=upright(k,p,a,y,r);
  k.spindle(U(0,0,-.2),U(0,0,.038),[[.96*r,0],[r,.8],[.92*r,1],[0,1]],k.paint('bloom',cut,.92),{n:17});
  for(let i=1;i<6;i++) {
    const ring=loop(22,t=>{
      const R=(i+.061*sin(6*t)+.14*cos(2*t))*.159;
      return U(.15*(1-R)+R*cos(t),R*sin(t),.054);
    });
    k.tube(ring,r*.016,k.paint('bark',rings),{n:4,closed:true});
  }
  for(const t of [.52,2.44,4.21])k.tube(path(5,u=>{
    const R=.92-.46*u;
    return U(R*cos(t+sin(16*u)*.069),R*sin(t+sin(16*u)*.069),.072);
  }),u=>r*(.034-.027*u),k.paint('bark',0x583d2e),{n:4,cap:false});
}

// A trough of young growth, still in water. Broad leaves screen the
// ends of the trestles. Leave space beside the stock to see its cut.
function slips(k,p,a,w,c) {
  k.box(p,w,3.16,1.57,.71,C.stone,a);
  k.box(p,w+.14,3.27,2.21,.17,C.bronze,a);
  k.box(p,w-.36,2.84,2.38,.08,C.pool,a);
  const n=Math.floor(w/1.71);
  for(let i=0;i<n;i++){
    const q=at(p,a,w*((i+.5)/n-.5),.51*sin(5*i));
    const seed=pick(...q,w);
    for(let j=0;j<7;j++)leaf(k,q,a+j*2.4,2.46,1.23+.56*seed,.88,1.35+1.64*seed+.82*sin(j),C.sage,C.jade);
    if(i%2===0)lily(k,q,2.83,1.06+.39*seed,c,6);
    else sprays(k,at(q,a,0,1.59),2.6,2.27,a,seed<.6?C.cream:C.lilac);
  }
}

// A fork emerging from a wrapped joint. The short side is still
// dormant, the long side is carrying its first leaves.
function shoot(k,p,a,y,s,c) {
  const b=at(p,a,1.07*s,.33);
  root(k,p,a,[[0,y,0,.22],[.19*s,y+.94,.13,.19],[.87*s,y+1.55,.13,.13],
    [1.07*s,y+2.49,.33,.086],[1.63*s,y+3.39,.61,.047]],C.white);
  root(k,p,a,[[.17*s,y+.83,.066,.104],[-.67*s,y+1.63,.14,.091],[-.92*s,y+2.19,.03,.056]]);
  for(let i=0;i<7;i++)leaf(k,b,a+i*2.4,y+2.44,1.37+.34*sin(i),.79,.65+.24*i,C.sage,C.jade);
  lily(k,b,y+2.86,.93,c);
  for(let i=0;i<4;i++)k.drum(at(p,a,s*(i*.027),i*.019),.254,y+.117*i,.09,
    i===3?C.brass:k.paint('cloth',wrap),9);
}

// The training wires hold a fan of young stock flat against the frame.
// Keep the canopy open so the taller trees behind can still be seen.
function trained(k,p,a,w,h,c) {
  const atX=(x,z=0)=>at(p,a,x,z);
  const U=upright(k,p,a),r=w*.436,seed=pick(...p,w);
  for(const s of S){
    const q=atX(s*r);
    k.box(q,.55,.62,1.52,h-1.51,C.iron,a);
    for(const y of [1.54,h-.29]) {
      k.box(q,.87,.88,y,.43,C.bronze,a);
      k.box(q,.94,.92,y+.37,.096,C.brass,a);
    }
    finial(k,q,h,1.72,a);
    k.tube([U(s*r,h-1),U(s*(r-3.18),h-3.93)],.115,k.coat(C.bronze),{n:5});
  }
  k.box(p,w,.51,h-.52,.5,C.copper,a);
  k.box(p,w+.41,.68,h-.04,.17,C.brass,a);
  const stock=[[0,1.47,.58,1.17],[.81,h*.27,.79,.89],[-.49,h*.48,.61,.71],
    [-.41,h*.62,.49,.61],[.58,h*.79,.74,.53],[.39,h,.47,.39]];
  root(k,p,a,stock,C.white);
  for(let j=0;j<4;j++){
    const [x,y]=stock[j+1];
    k.tube([U(-r,y+.54),U(r,y+.54)],.066,k.coat(C.copper),{n:5});
    for(const s of S){
      const L=r*(.715+.214*sin(j+seed*PI+s*.48));
      root(k,p,a,[[x,y-.19,.63,.38],[x+s*1.21,y+.29,.88,.34],
        [s*L*.54,y+.63,.39,.24],[s*L*.81,y+.53,.41,.17],
        [s*L,y+.77,.57,.14],[s*(L+.47),y+1.98,.52,.076]],C.bark);
      const b=atX(s*L*.58,.26);
      for(const u of S)hoop(k,at(b,a,.13*u),y+.56,.44,.108,.115,C.brass,a+PI*.5,0,360,10);
      const t=atX(s*L,.57);
      for(let i=0;i<6;i++)leaf(k,t,a+i*2.4,y+.81,1.61,.91,1.46+sin(i+j),j%2?C.leaf:C.sage,C.jade);
      if((s+j)%2)sprays(k,t,y+1.16,2.14+seed*1.81,a,j?c:C.cream);
      else lily(k,t,y+1.24,1.11,c);
    }
  }
  shoot(k,atX(.39,.47),a,h-.12,seed>.5?1:-1,c);
  for(const s of S)sprays(k,atX(s*(r-.28),.22),h-.19,2.16+1.71*seed,a,s>0?c:C.leaf);
}

// White timber is stacked on two trestles, with its bindings left
// round it until a scion can be inserted in the fresh cut.
function bench(k,p,a,c) {
  const U=upright(k,p,a);
  for(const s of S){
    const q=at(p,a,s*3.31);
    k.box(q,.68,3.11,1.58,1.88,C.copper,a);
    k.box(q,.93,3.27,3.06,.37,C.brass,a);
  }
  k.box(p,10.37,3.66,3.39,.63,k.paint('bark',C.bark),a);
  k.box(p,10.52,3.77,3.33,.16,C.iron,a);
  for(let i=0;i<3;i++){
    const v=i===2?5.18:4.43,z=i===2?.22:i-.31;
    const x=3.91-.28*i;
    root(k,p,a,[[-4.46,v,z,.45],[-2,v+.1,z-.12,.45],[.52,v,z-.07,.47],[x,v,z,.46]],C.white);
    endGrain(k,at(p,a,x+.046,z),a-PI/2,v,.463);
    endGrain(k,at(p,a,-4.52,z),a+PI/2,v,.46);
  }
  for(const x of [-2.59,1.87]){
    for(const d of [0,.26])hoop(k,at(p,a,x+d,.19),4.69,1.09,.139,.207,d?C.brass:C.copper,
      a+PI/2,0,360,16);
  }
  shoot(k,at(p,a,-.48,.19),a,5.55,1,c);
  for(const x of [-4.36,4.36])k.tube([U(x,3.55,1.84),U(x,4.11,1.84)],.118,k.coat(C.copper),{n:5});
}

export function pruning(k,p) {
  const a=-PI/2;
  // The cut stock grows out of the water, with a new fork sprouting
  // below the vice and a spray of flowers from the last harvest.
  for(const [i,t] of [238,281,311].entries()) {
    const q=polar(p,18.7,t),v=rad(t),h=[8.44,11.24,6.38][i],s=i%2?-1:1;
    const x=[1.81,-1.17,2.32][i],r=[.55,.77,.59][i];
    root(k,q,v,[[0,1.04,0,1.13],[.71*s,h*.44,.38,1.09],[-.42*s,h*.79,.55,.89],
      [0,h,.86,.79],[x,h+.98,1.61,r+.042],[x,h+.98,2.11,r+.01],[x,h+.98,2.54,r]],C.white);
    endGrain(k,at(q,v,x,2.63),v,h+.98,r);
    for(const d of S){
      root(k,q,v,[[.35*s,h*.49,.41,.55],[.83*d,2.78,1.09,.51],
        [1.74*d,1.64,1.33,.41],[2.83*d,1.12,1.21,.21]],C.bark);
      const b=at(q,v,d*1.6,.44);
      for(let j=0;j<6;j++)leaf(k,b,v+2.4*j,1.29,1.51,1.06,1.77+sin(i+j),C.leaf,C.jade);
    }
    if(i===1)shoot(k,at(q,v,x,1.66),v,h+1.52,-1,C.cream);
    else sprays(k,at(q,v,x,1.92),h+.76,2.94,v,i?C.cream:C.lilac);
    for(const u of [-.33,.33])k.ring(at(q,v,-.43*s,.58),1.18,.54,h*.78+u,.48,C.copper,0,360,20);
    k.box(at(q,v,-.43*s,.56),3.53,1.12,h*.78-.15,.48,C.bronze,v);
    for(const side of S) {
      const r=at(q,v,-.43*s+side*1.62,.56);
      k.drum(r,.189,h*.78-1.21,2.59,C.iron,8);
      for(const y of [-1.3,1.27])k.drum(r,.253,h*.78+y,.33,C.brass,8);
    }
    root(k,q,v,[[.35*s,h*.46,.39,.59],[-2.11*s,h*.64,.41,.53],
      [-3.12*s,h*.71,.17,.31],[-3.41*s,h*.83,.42,.19]]);
    shoot(k,at(q,v,-3.41*s,.42),v,h*.83,-s,i===1?C.lilac:C.pearl);
    sprays(k,at(q,v,-3.12*s,.31),h*.71,2.31+.45*i,v,i===1?C.cream:C.lilac);
  }
  const rear=at(p,0,-33.31,4.61);
  footing(k,rear,a,39.45,9.27,1.58);
  for(const s of S){
    const q=at(rear,a,9.43*s,-2.91);
    trained(k,q,a,18.49,16.81+1.49*s,s>0?C.cream:C.lilac);
    bench(k,at(q,a,0,4.83),a,C.cream);
    slips(k,at(q,a,7.42*s,4.21),a,4.01,s<0?C.cream:C.lilac);
  }
  const work=at(p,0,12.46,-27.32);
  footing(k,work,0,17.33,6.72,1.58);
  bench(k,at(work,0,-2.69),0,C.lilac);
  const shears=at(work,0,5);
  k.box(shears,6.51,4.59,1.58,.41,C.stone);
  secateurs(k,shears,0,1.17);
}

// The two pierced bronze pointers stand on a single dial across the
// water. Frame them in the arch on the way out to the next garden.
export function sundial(k,p) {
  const q=at(p,0,-72,-3.61),a=-PI/2;
  layer(k,'surrounds',()=>{
    for(const [r,y,h,c] of [[18.81,-9,15,C.base],[21.62,5.26,1.69,C.lime],
      [22.3,6.92,.41,C.bronze],[22.86,7.32,.63,C.chalk]])k.drum(q,r,y,h,c,48);
    for(let i=0;i<20;i++){
      const u=polar(q,18.61,18*i);
      k.drum(u,1.96,-3.2,8.6,C.stone,8,1.07);
      k.drum(u,1.57,4.57,.72,C.copper,8);
      k.drum(u,.43,7.88,i%5?.92:2.11,C.brass,8,.09);
    }
    for(const s of S) {
      const v=at(q,a,8.79*s),U=upright(k,v,a);
      footing(k,v,a,10.19,6.36,9.46);
      for(const x of [-4,3.11]){
        k.section(v,a,[[x*s,9.46],[(x+1.24)*s,9.46],[5.81*s,24.61]],1.42,C.copper);
        k.tube([U(x*s,9.46,.78),U(5.81*s,24.61,.78)],.31,k.coat(C.brass));
      }
      k.section(v,a,[[.72*s,16.57],[5.02*s,16.57],[5.81*s,24.61]],1.43,C.bronze);
      for(const [x,y,r] of [[.76,11.86,2.62],[1.74,15.38,1.57]]) {
        const b=at(v,a,x*s,.38);
        hoop(k,b,y,r,.61,1.32,C.brass,a,0,360,24);
      }
    }
  });
}
