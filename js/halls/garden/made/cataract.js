// In the Cuttings the sea comes through a rock shelf, under the
// propagation houses. Leave the passages open between the outcrops.
import { at, polar, rad } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, layer, leaf, lily, root, sprays } from '../flora.js';
import { pad } from './blooms.js';
import { spillway, waterRoot } from './cascade.js';
import { wing } from './wings.js';
import { rill } from './terraces.js';

const {PI,sin,cos,min,ceil}=Math;

function shelf(k,p,a,w,h,stock=false) {
  const q=(x,z)=>at(p,a,x,z),seed=pick(...p,h),foot=-.34;
  const cliff=k.paint('stone',0x454843);
  const rock=(x,y,z,rx,ry,rz,i,d=2)=>{
    const u=pick(i,y,seed),c=[0x5f5e54,0x495257,0x6e6b5e,0x616053][i%4];
    k.lump(k.v(q(x,z),y),[rx,ry,rz],u*9,k.paint('stone',c),{
      detail:d,flat:.69+.26*u,rough:.14,base:-1.18,a:a+u*.62});
  };
  // The high pool pours both ways. A second, narrower fall faces
  // the walk back from the trough. Keep the whole pool inside its
  // rock shelf even where the sides are visible from the bridge.
  k.box(q(0,-3.22),w,5.59,-4,h+3.91,cliff,a);
  k.box(q(0,-3.04),w+.39,6.22,h-.117,.128,k.paint('water',C.pool),a);
  const cut=w*.167*(seed-.5),reverse=stock||w>9.36,n=ceil(w/3.71);
  for(let i=0;i<=n;i++){
    const u=pick(i,h,seed),x=w*(i/n-.5);
    rock(x,h*.36,-5.89,3.22,h*(.62+.23*u),2.39+1.87*u,3+i);
    rock(x-.48,1.07,-8.12,2.39,2.88+2.42*u,2.76,i,1);
    if(!reverse||Math.abs(x-cut)>w*.23) {
      rock(x+.29,h*.84,-5.89,3.16,h*(.24+.13*u),3.21,5+i);
      const v=q(x,-8.03);
      for(let j=0;j<8;j++)leaf(k,v,a+j*2.41,h*.81,1.64+.44*u,1.16,1.27+sin(j),C.leaf,C.jade);
      if(i%2===0)sprays(k,v,h*.94,3.37+2.39*u,a+PI,C.leaf);
    }
    rock(x,h*.71,-3.72,3.41,h*.34,2.12,7+i);
  }
  if(reverse)spillway(k,q(cut,-6.15),a+PI,h,foot,w*.51,4.87,true);
  const out=min(3.82,1.47+h*.13);
  for(const s of S){
    const x=s*(w*.5+1.79);
    const crest=pick(x,h);
    rock(x,h*.37,-1.48,3.54,h*(.63+.17*crest),3.66,s+5);
    rock(x+s*.57,h*.87,-2.82,3.73,h*(.24+.18*crest),4.2,s+4);
    rock(x-s*.74,h*.19,1.32,2.14,h*.43,2.19,s+3);
    // On each flank, smaller blocks step down to the outwash.
    for(let j=0;j<4;j++){
      const u=pick(x,j),f=.14+.19*j;
      rock(x+s*(1.29+2.53*(1-f)),h*f,-1.54-4.71*u,2.87+.68*u,h*.26,3.76,6+j);
    }
    for(let i=0;i<6;i++){
      const u=pick(i,x);
      rock(x+s*(u*3-1.76),u*1.43,1.89+2.46*pick(i,h),.92+.61*u,1.6+u,1.84,i,1);
    }
    for(let j=0;j<3;j++){
      const b=q(x+s*(j-1),-.74-.56*j),y=h*(.98+.091*pick(j,seed));
      for(let i=0;i<8;i++)leaf(k,b,a+i*2.4,y,1.75+.38*sin(i*j),.96,.98+cos(i),C.leaf,C.jade);
      if(j===1)lily(k,b,y+.64,1.17,C.pearl);
    }
    const t=q(x-s*.51,.81);
    sprays(k,t,h+.61,3.12+2*seed,a,s<0?C.pearl:C.leaf);
    if(s>0&&stock) {
      // The returning stair skirts the north end of the mist gallery.
      // Keep the lowest fork on the rock side of its balustrade.
      waterRoot(k,q(x,-1.87),a,h+1.42,foot,5.71,k.part.id==='waterfall-bay-w'?.91:1.22);
    }
  }
  for(let i=0;i<4;i++) {
    const u=pick(i,h),size=.46+u*.63;
    rock((i-1.5)*w*.23,h*.32,-1.46,size*2.64,h*.67,1.19+1.31*u,4+i);
  }
  if(w>9.7) {
    const split=.39+seed*.29;
    const x=w*(split-.5);
    rock(x,h*.58,-1.04,1.23,h*.71,2.11,7);
    for(const s of S) {
      const dx=s<0?split:1-split;
      spillway(k,q(x+s*w*dx*.5,0),a,h,foot,dx*w-.26,out+s*.21,true);
    }
  } else spillway(k,p,a,h,foot,w,out,true);
  for(let i=0;i<12;i++){
    const x=w*(pick(...p,i)-.5),u=pick(i,w,seed);
    pad(k,q(x,5.44+1.3*u),.32+.34*u,foot,i+seed,null,false);
  }
}

export function mistGallery(k,p) {
  const a=-PI/2;
  layer(k,'surrounds',()=>shelf(k,at(p,0,-36,2.8),a,17,20.08,true));
  for(const s of S) {
    const q=at(p,0,-19,2+s*11);
    // An aerial root holds the stone arch; the smaller forks follow
    // the shaft down to the existing foot, clear of the south stair.
    root(k,q,0,[[0,6.09,0,.81],[-1.09,9.62,-s,.81],[.4,12.87,-s*2.47,.67],
      [1.07,15.04,-s*4.32,.49],[-.15,16.82,-s*7.47,.33],[-.33,17.72,-s*10.21,.16]],C.white);
    root(k,q,0,[[.14,12.56,-s*2.4,.34],[1.28,10.26,-s*1.28,.32],
      [1.03,8.31,-s*1.05,.18],[.51,4.19,-s*.55,.086]],C.bark);
  }
  // The pool turns back along the foot of the arch. Its centre is dry.
  rill(k,p,13.61,3.94,221,312,C.pearl);
  rill(k,p,19.16,4.46,249,292,C.lilac,5);
  rill(k,p,13.57,5.14,52,90,C.lilac);
}

export function cataract(k,p) {
  // The low curved line of the long falls is seen behind the three bays
  // from the stairs. The highest water breaks just over the central bay.
  for(const [t,d,w,h] of [[7,38,10.81,12.62],[28,42,11.16,18.29],[47,44,13.04,23.19],[61.6,41,6.2,14.52]]) {
    layer(k,'surrounds',()=>shelf(k,polar(p,d,t),rad(t),w,h,t===7||t===47));
  }
  // Across the court the widest notch in the cliff is flanked by two
  // conservatories. The water behind the foremost basins stays open.
  wing(k,p,37.8,151,191,3.09,14.73,11.52,3,C.ice,[1,3]);
  wing(k,p,37.8,253,314,3.09,14.73,11.52,5,C.ice,[0,3]);
  for(const [t,d,w,h] of [[200,39,8.27,11.39],[223,42,15.28,14.54],[244,39,7.19,10.8]]){
    layer(k,'surrounds',()=>shelf(k,polar(p,d,t),rad(t),w,h,true));
  }
  // Drain the specimen tables outside the 34 m procession floor.
  for(const [lo,hi] of [[166,198],[225,257],[283,317]]){
    rill(k,p,18.84,7.51,lo,hi,lo<200?C.lilac:C.pearl);
  }
}
