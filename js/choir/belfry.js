// 07. Leave the stairBell's cracked mouth and torn shackle open to
// the sky. Its retired tongue is on trestles, off to the right.
import { T, tor, cyl } from '../gfx.js';
import { Kit, propMat } from '../props.js';
import { BOTH, INK, SLATE, PALE, GOLD, BRASS, LEAD, WOOD, stone, arch, rib, rod } from './stone.js';
import { shaft, cap, ogive } from './architecture.js';
import { rank, foil, plinth, SEA, TIN, RUBY } from './carving.js';
import { thurible } from './casing.js';
import { chain } from './mechanism.js';

const { PI }=Math;
const axle=8.2, size=1.5;

function clevis(K,G) {
  // The piers step past each other, so each presents a leading edge
  // to the wind. Two wide ledges seat the old belfry, clear of the path.
  for (const s of BOTH) {
    const u=s*3.19, d=.46*s;
    plinth(K,u,0,d,2.37,.34,3.19,.44,SLATE);
    plinth(K,u,.34,d,2.29,.13,3.02,.39,GOLD);
    stone(K,u,5.38,d,1.26,9.94,2.24,SLATE,0,'blocks');
    plinth(K,s*2.56,0,0,1.97,2.36,2.41,.36,INK);
    plinth(K,s*2.56,2.36,0,2.22,axle-3.72*size-2.36,2.66,.31,PALE);
    for (const t of BOTH) {
      shaft(K,u+.65*s*t,0,d+1.03,10.46,.216,6);
      shaft(K,u,0,d+.97*t,10.43,.368);
      cap(K,u+.65*s*t,10.46,d+1.03,.237);
    }
    cap(K,u,10.42,d,.56);
    stone(K,u,10.33,d,1.93,.36,2.77,PALE);
    stone(K,u,10.59,d,1.86,.111,2.67,GOLD);
    // A little open rank hangs from the outer face of each tower.
    const face=d+1.46;
    plinth(K,u,4.08,face,1.49,.31,1.06,.22,BRASS);
    rank(K,u,4.37,face,1.26,4,v=>2.42-v*v*.7,TIN);
    arch(K,u,6.29,face,.67,1.17,.139,GOLD,.24);
    for (const t of BOTH) stone(K,u+.67*t,5.31,face,.13,2.08,.48,BRASS);
    // Both sides are pinned through the axle. The oak stays clear of
    // the moving cup, including the two lengths of chain still on it.
    rod(K,[s*1.66,axle,0],[s*4.11,axle,0],.231,SEA,.213,12);
    stone(K,s*2.42,axle,0,1.94,.82,.78,WOOD,0,'plank');
    for(const a of [2.49,2.85]) stone(K,s*a,axle,0,.103,.92,.91,BRASS);
    for (const q of [0,1]) {
      const band=[[3.53,7.81],[4.03,7.13],[5.16,6.33],[6.97,5.27],[8.01,4.02],[8.33,2.32]];
      const curve=band.map(([x,y])=>[x*s,y+q*1.79,.3*s]);
      rib(K,curve,.209,SLATE,.5,8);
      rib(K,curve.map(([x,y,z])=>[x,y,z+.44]),.058,GOLD);
    }
    shaft(K,s*8.26,0,.31*s,5.27,.49);
    cap(K,s*8.26,5.28,.31*s,.45);
  }
  for (const z of [-.81,.81]) {
    ogive(K,0,9.52,z,3.26,4.48,.364);
    arch(K,0,9.29,z,3.19,2.37,.148,BRASS,.158);
    foil(K,G,0,12.27,z,.732,RUBY,6);
    for (const s of BOTH) {
      arch(K,s*1.64,9.39,z,1.55,1.16,.057,GOLD);
      foil(K,G,s*1.44,11.64,z,.415,RUBY,4);
    }
  }
  stone(K,0,14.01,0,.56,.23,2.27,PALE);
  cap(K,0,14.09,0,.19);
}

function brokenLinks(c,body) {
  // A short chain on either side of the split lip. The cup carries
  // their anchor with it; no chain drops down the middle of the throat.
  const bell=body.getObjectByName('bell');
  for (const s of BOTH) {
    const K=new Kit(), count=s<0?4:6;
    for (let i=0;i<count;i++) {
      K.add(tor(.074,.019,9),i===0?BRASS:LEAD,{p:[0,-.101*i,0],s:[.77,1.28,1],r:[0,PI*i/2,0]});
    }
    const shackle=new T.Mesh(K.build(),propMat());
    shackle.position.set(.61*s,-1.922,.419);
    bell.add(shackle);
    c.w.anim.push((t,steady)=>{
      if (!steady) shackle.rotation.x=-bell.rotation.x+.104*Math.sin(3.4*t+s);
    });
  }
}

function tower(c,{x,y,z}) {
  const body=c.put('Bell',x,y+axle-3.72*size,z,0,size);
  brokenLinks(c,body);
  c.mount(x,y,z,0,1,clevis);
  for (const s of BOTH) {
    for (const u of [2.37,3.44]) for (const v of [-.59,.61]) c.solid(x+u*s,y,z+v+s*.32,.86);
    c.solid(x+s*8.26,y,z+.31*s,.72);
    c.put('Flowers',x+3.03*s,y+2.39,z+1.57+.43*s,0,1.24);
    c.put('Spire',x+8.72*s,y,z-1.1,0);
    c.solid(x+s*8.72,y,z-1.1,.59);
    c.mount(x+5.74*s,y,z+.68*s,0,1,K=>chain(K,[-s*2.21,6.17,0],[s*2.46,4.53,0],1.18));
    thurible(c,x+s*5.96,y+4.09,z+.68*s,1.91,.92);
  }
  c.furniture('Tongue',x+5.29,y,z+3.26,-.69,1.3);
  c.put('Tools',x+4.48,y,z+2.49,-.74);
  c.lantern(x-5.63,y,z+3.17,.9);
  c.put('Wreck',x-6.97,y,z-2.53,.77);
}

export function belfry(c,p) {
  if (!p.boss) return tower(c,p);
  const {x,y,z}=p;
  c.medallion(p,12.18,'bell');
  for (const s of BOTH) {
    for (const [u,d] of [[8.64,16.38],[11.94,14.25]]) c.put('Lancet',x+s*u,y,z-d,-s*.59,1);
    c.lantern(x+s*6.21,y,z-16.79,1.04);
    c.lantern(x+s*15.8,y,z-8.39,.72);
    c.furniture('Censer',x+s*13.46,y,z-11.44);
    c.put('Buttress',x+s*18.84,y-4.12,z-8.28,-s*.96);
  }
}
