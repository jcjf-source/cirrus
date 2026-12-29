// 06. The upper bearing is common to the front and back wheels and
// the arm between them. Step past the swing on either side of the lane.
import { tor, cyl } from '../gfx.js';
import { travel } from '../night_motion.js';
import { BOTH, INK, SLATE, PALE, BRASS, GOLD, LEAD, stone, rib, arch, rod } from './stone.js';
import { plinth, rank, foil, TIN, SEA, OPAL } from './carving.js';
import { shaft, cap, ogive } from './architecture.js';
import { chain, gear, rotor } from './mechanism.js';
import { thurible } from './casing.js';

const { PI, sin, cos }=Math;
const pivot=7.6, lane=3.6, clear=lane+2.5;

function housing(K,G) {
  for (const s of BOTH) {
    // The weight comes down *outside* the two 2.5 m side paths. Knees
    // kick in above head height, leaving the 9.2 m yoke free to ring.
    const u=s*(clear+.97);
    plinth(K,u,0,0,1.93,.41,3.97,.23,SLATE);
    stone(K,u,2.48,0,1.12,4.21,2.86,INK,0,'blocks');
    stone(K,u,4.71,0,1.32,.31,2.91,SLATE);
    for (const t of BOTH) {
      shaft(K,u,0,1.34*t,5.45,.456);
      cap(K,u,5.45,1.34*t,.41);
      const d=1.02*t;
      const sweep=[[7.12,2.46],[6.24,3.53],[5.86,4.12],[5.04,4.71],[4.26,4.84]]
        .map(([x,y])=>[x*s,y,d]);
      rib(K,sweep,.27,SLATE,.28);
      rib(K,sweep.map(([x,y,z])=>[x,y,z+.28*t]),.074,GOLD);
      shaft(K,s*4.31,4.49,d,3.97,.332);
      cap(K,s*4.31,8.48,d,.374);
      rod(K,[u,4.57,d],[s*4.29,8.23,d],.123,BRASS,.213);
      chain(K,[u,5.42,d],[s*4.29,8.29,d],.86);
    }
    stone(K,s*4.32,6.47,0,.46,3.21,1.92,SLATE,0,'ashlar');
    // Brass and fluted tin on the inner face of the abutment.
    rank(K,u,.5,1.92,1.15,4,v=>2.43+.34*v,TIN);
    arch(K,u,3.27,1.93,.69,.93,.103,GOLD);
    for (const a of BOTH) stone(K,u+a*.67,1.92,1.94,.13,2.92,.22,BRASS);
    shaft(K,s*10.57,0,0,3.16,.38);
    cap(K,s*10.57,3.16,0,.26);
    rib(K,[[10.57*s,2.34,0],[10.14*s,3.18,0],[9.44*s,3.9,0],[8.24*s,4.47,0],[u,4.89,0]],.252,SLATE,.51);
  }
  for (const s of BOTH) {
    const z=1.02*s;
    stone(K,0,7.23,z,8.48,.48,.54,INK,0,'ashlar');
    stone(K,0,7.44,z,8.59,.11,.62,GOLD);
    ogive(K,0,4.62,z,4.3,2.46,.31);
    arch(K,0,4.42,z,4.26,2.3,.088,BRASS);
    ogive(K,0,7.52,z,3.53,4.46,.321);
    arch(K,0,7.48,z,3.07,3.97,.073,GOLD);
    arch(K,0,7.43,z,1.64,2.51,.167,BRASS,.217);
    foil(K,G,0,10.36,z,.798,OPAL,5);
    for (const t of BOTH) rod(K,[0,9.39,z],[2.08*t,9.99,z],.058,BRASS);
  }
  // The drive axle and the two counterwheel bearings run all the way
  // through the housing. Neither bearing intersects the path of the bob.
  for (const i of [-1,0,1]) {
    const r=i?.146:.233, y=i?8.11:pivot;
    rod(K,[i*2,y,-1.97],[i*2,y,1.97],r,SEA,r,12);
    for (const s of BOTH) {
      K.add(cyl(r*1.34,r*1.65,.176,12),GOLD,{p:[i*2,y,s*1.96],r:[PI/2,0,0]});
      K.add(tor(r*2.48,.067,20),BRASS,{p:[i*2,y,s*1.89]});
    }
  }
}

function escapement(c,x,y,z) {
  c.mount(x,y,z,0,1,housing);
  // Pivot is -.42 along the scaled hanger, .06 in front of its origin.
  c.put('Pendulum',x,y+pivot+.42*1.4,z-.06*1.4,0,1.4);
  for (const s of BOTH) {
    const wheel = s*1.61;
    rotor(c,x,y+pivot,z+wheel,0,'z',t=>travel('arm',t),K=>gear(K,0,0,0,1.34,32,BRASS));
    rotor(c,x+2*s,y+8.11,z+wheel,0,'z',t=>PI/16-2*travel('arm',t),K=>gear(K,0,0,0,.805,16,SEA));
    for (const d of [-1.21,0,1.21]) c.solid(x+s*(clear+.97),y,z+d,.87);
    c.solid(x+s*10.57,y,z,.44);
    c.put('Flowers',x+s*7.7,y+1.79,z+1.42,0,1.05);
    thurible(c,x+s*9.39,y+3.89,z,1.58,.72);
    c.put('Lancet',x+s*10.92,y,z-4.16,-s*PI/2);
  }
}

// The worn index on the flagstones spans the seven-metre sweep. The
// exterior paths are deliberately left plain, even when viewed from above.
function scale(c,x,y,z) {
  const k=c.k;
  for (const t of BOTH) {
    const d=z+t*1.46;
    stone(k,x,y+.004,d,2*lane,.018,.216,INK);
    for (const i of BOTH) stone(k,x,y+.011,d+i*.107,2*lane,.018,.042,GOLD);
    for (let i=-12;i<=12;i++) {
      stone(k,x+i*.294,y+.008,d,.059,.022,i%4?.102:.216,BRASS);
    }
  }
  for (let i=-9;i<=9;i++) {
    const a=i*.0612;
    const u=x+6.88*sin(a), v=z+6.88*cos(a)-6.19;
    stone(k,u,y+.006,v,.086,.018,i%3?.13:.39,PALE,a);
  }
}

export function pendulum(c,p) {
  const {x,y,z}=p;
  if (p.role==='tide') {
    for (const s of BOTH) {
      c.lantern(x+s*5.03,y,z+3.51,.88);
      c.put('Buttress',x+s*7.66,y-4.42,z,s*PI/2);
      c.put('Spire',x+s*6.91,y,z-.11,0,.92);
      c.solid(x+s*6.91,y,z-.11,.62);
    }
    c.furniture('Wreck',x-4.56,y,z-2.17,.76);
    c.put('Tools',x+4.85,y,z-.33,.31);
    return;
  }
  escapement(c,x,y,z);
  scale(c,x,y,z);
  c.furniture('Censer',x-8.58,y,z+4.83);
  c.furniture('Censer',x+9.16,y,z+5.56);
  c.tree(x-8.08,y,z-7.28,1.04);
  c.lantern(x-4.38,y,z-8.46,.83);
  c.lantern(x+4.38,y,z-8.46,.83);
}
