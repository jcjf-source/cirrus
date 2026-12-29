// 11. The working side of the instrument. The wind chests are joined
// with oak and copper. Players can walk right behind all three manuals.
import { box, cyl } from '../gfx.js';
import { BOTH, INK, PALE, SLATE, PEARL, WOOD, GOLD, BRASS, LEAD,
  frame, lintel, stone, rod, rib, arch } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { panels, plinth, pipe, rank, COPPER } from './carving.js';
import { gear, chain } from './mechanism.js';

const { PI, abs } = Math;

// Repetition of two and three dark keys, with individual bone caps and
// a strip of red felt. The actual moving lever lives on stairKeys.
function manual(K,x,y,z,n,pitch) {
  const width=n*pitch;
  stone(K,x,y-.063,z,width+.17,.162,.83,WOOD,0,'plank');
  for (let i=0;i<n;i++) {
    const u=x+pitch*(i-(n-1)*.5);
    stone(K,u,y+.045,z,pitch*.947,.076,.71,i%7===1 ? PALE : PEARL);
    if (i<n-1 && i%7!==2 && i%7!==6)
      stone(K,u+.5*pitch,y+.119,z-.109,pitch*.53,.112,.42,INK);
  }
  stone(K,x,y+.092,z-.353,width,.079,.073,[0x371224,0x901d3b]);
  stone(K,x,y-.06,z+.413,width+.13,.035,.041,GOLD);
}

function station(c,x,y,z,yaw) {
  c.mount(x,y,z,yaw,1,K=>{
    plinth(K,0,0,-.19,3.45,.12,1.92,.24,WOOD);
    plinth(K,0,.12,-.19,3.36,.08,1.86,.19,BRASS);
    for (const s of BOTH) {
      const u=1.45*s;
      const flank = [[.49,.22],[.51,.78],[.23,1.05],[-.19,1.31],[-.64,1.79],[-1,2.03]];
      const path = flank.map(([v,h])=>[v,h,u]);
      for (let i=1;i<path.length;i++) {
        const a = path[i-1], b = path[i];
        lintel(K,[u,a[1],a[0]],[u,b[1],b[0]],.21,.19,WOOD);
        rod(K,[u,a[1]+.087,a[0]],[u,b[1]+.087,b[0]],.036,GOLD);
      }
      for (const v of [.28,-.74]) shaft(K,u,.19,v,v>0 ? .64 : 1.54,.123,6);
      stone(K,u,1.14,-.49,.23,.22,.98,WOOD);
    }
    manual(K,0,1.33,-.59,21,.127);
    manual(K,0,1.71,-.96,21,.127);
    stone(K,0,1.95,-1.32,3.1,.13,.18,BRASS);
    // Expose the trackers and brass hinge shaft through the unpanelled
    // back. All the stationary woodwork clears the rear pivot of the key.
    for (let i=-5;i<=5;i++) {
      const u=.212*i;
      const a=[u,.46,-.74], b=[u,.73+.033*i,-.61];
      rod(K,a,b,.027,BRASS);
      rod(K,a,[u*1.18,1.61,-1.21],.018,PEARL);
      K.add(cyl(.069,.069,.046,8),GOLD,{p:a,r:[0,0,PI/2]});
    }
    rod(K,[-1.47,.46,-.74],[1.47,.46,-.74],.038,LEAD);
    stone(K,0,1.07,-.88,3.08,.072,.089,BRASS);
  });
  c.furniture('Keys',x,y+.21,z,yaw);
  const at=frame(x,y,z,yaw);
  for (const u of [-1.16,0,1.16]) c.solid(...at(u,0,-.53),.71);
}

// The four open backs lean toward the central passage. The high rank is
// fed from above the arch. Shorter return runs duck under the two wind boxes.
function rack(c,x,y,z,s) {
  const at=frame(x,y,z,.24*-s);
  c.mount(x,y,z,-s*.24,1,K=>{
    plinth(K,0,0,0,6.88,.32,2.26,.23,INK);
    panels(K,0,.33,.74,6.65,1.25,7);
    stone(K,0,1.58,0,6.82,.18,2.08,BRASS);
    for (const i of [-1,0,1]) {
      const h=6.57-i*s*.92;
      stone(K,i*3.24,.33+h/2,.85,.33,h,.42,WOOD,0,'plank');
      shaft(K,i*3.24,1.54,1.12,h-1.31,.163,6);
      stone(K,i*3.24,.27+h,.87,.55,.19,.67,GOLD);
    }
    for (const i of BOTH) {
      const u=i*1.62;
      lintel(K,[u-1.61,6.81-(i-1)*.45*s,.8],[u+1.61,6.81-(i+1)*.45*s,.8],.28,.34,WOOD);
      lintel(K,[u+1.53*s,2.22,.8],[u-1.53*s,5.49,.8],.23,.33,WOOD);
      for (let j=-3;j<=3;j++) {
        const a=u+j*.37;
        rod(K,[a,1.63,.73],[a,6.76-a*s*.28,.73],.026,j%2?GOLD:COPPER);
        stone(K,a,3.25,.74,.11,.22,.12,BRASS);
      }
    }
    for (const h of [2.31,4.71]) {
      stone(K,0,h,.94,6.48,.19,.29,WOOD);
      stone(K,0,h+.069,1.092,6.48,.028,.026,GOLD);
    }
    for (const i of BOTH) pipe(K,[[i*2.83,1.6,1.22],[i*2.83,2.14,1.33],
      [i*2.45,2.54,1.33],[i*1.1,2.54,1.33],[i*.87,1.23,1.33]],.14);
    gear(K,s*2.1,3.69,1.21,.82,20);
    gear(K,s*1.24,2.89,1.21,.42,12,GOLD);
  });
  for (const j of BOTH) c.put('Pipes',...at(j*1.6,1.67,-.17),PI-.24*s,1.2);
  c.furniture('Bellows',...at(0,.28,1.53),-.24*s);
  for (let i=-1;i<=1;i++) c.solid(...at(i*2.26,0,0),1.42);
  c.lantern(...at(s*2.69,0,1.69),.73);
}

function bed(c,{x,y,z}) {
  const rear = z-5.75;
  c.mount(x,y,rear,0,1,K=>{
    for (const s of BOTH) {
      shaft(K,s*3.19,0,0,7.53,.46);
      cap(K,s*3.19,7.52,0,.49);
      rod(K,[s*3.19,7.5,0],[s*1.31,4.91,0],.12,BRASS);
      stone(K,s*3.19,1.16,.43,.46,2.32,.34,WOOD);
    }
    ogive(K,0,6.81,0,3.19,4.71,.37);
    arch(K,0,6.89,-.98,3.19,4.71,.21,SLATE,.25);
    stone(K,0,4.84,0,6.44,.31,1.65,WOOD,0,'plank');
    stone(K,0,4.98,0,6.44,.087,1.69,GOLD);
    rank(K,0,5.07,0,5.63,17,v=>5.41-3.18*abs(v));
    for (const s of BOTH) {
      const edge = [[0,8.49],[.82,8.06],[1.57,7.53],[2.32,7.42],[3.19,7.73]].map(([u,h])=>[s*u,h,.51]);
      rib(K,edge,.145,WOOD,.19);
      rib(K,edge.map(([u,h,v])=>[u,h+.135,v]),.051,GOLD,.078);
    }
  });
  for (const s of BOTH) {
    rack(c,x+6.54*s,y,z-4.37,s);
    c.put('Lancet',x+10.46*s,y,z+.13,-s*PI/2);
    c.solid(x+3.19*s,y,rear,.62);
    c.put('Flowers',x+s*7.99,y+.62,z+6.77,.39*s);
    c.lantern(x+s*6.34,y,z+5.86,.89);
  }
  for (const i of [-1,0,1]) station(c,x+i*4.8,y,z+(i?-1.29:.91),-i*.27);
}

function service(c,{x,y,z}) {
  // Cross the maintenance gallery under the tracker run to reach the
  // steps of ivory. The front of this organ is only visible from below.
  c.mount(x,y,z+8.78,0,1,K=>{
    for (let i=-1;i<=1;i++) {
      const u=i*4;
      panels(K,u,0,-.86,3.95,2.56,4);
      stone(K,u,1.23,0,3.91,2.51,1.58,INK,0,'ashlar');
      if (i) rank(K,u,2.51,.21,3.72,9,v=>3.22+v*i*1.36);
      ogive(K,u,-5.77,0,2,4.42,.31);
      for (const s of BOTH) {
        stone(K,u+s*1.82,-6.57,0,.32,10.62,1.5,SLATE,0,'blocks');
        stone(K,u+s*1.82,-3.39,.83,.11,5.32,.24,GOLD);
      }
    }
  });
  for(let i=-3;i<=3;i++) c.solid(x+i*1.73,y,z+8.78,1.18);
  c.mount(x,y,z-6.31,0,1,K=>{
    for (const s of BOTH) {
      shaft(K,s*5.67,0,0,5.17,.45);
      cap(K,s*5.67,5.16,0,.41);
      chain(K,[0,5.17,.66],[s*5.69,5.17,.66],.62);
    }
    for (const h of [4.81,5.47]) stone(K,0,h,0,11.57,.28,1.42,WOOD,0,'plank');
    for (let i=-16; i<=16;i++) rod(K,[i*.33,4.81,0],[i*.33,5.48,0],.031,GOLD);
    for (const s of BOTH) {
      for (let i=0;i<11;i++) {
        const a=s*(3.47+.174*i), b=s*(3.56+.114*i);
        rod(K,[a,5.44,0],[b,6.61,-5.21],.038,BRASS);
        rod(K,[b,6.61,-5.21],[a,6.84,-14.13],.038,BRASS);
      }
      stone(K,s*4.09,6.58,-5.2,1.71,.23,.88,WOOD);
      stone(K,s*4.31,6.81,-14.13,2.12,.18,.87,BRASS);
      stone(K,s*3.64,2.21,-5.2,.44,8.63,.56,WOOD);
      stone(K,s*3.64,-1.93,-5.2,1.21,.27,1.46,SLATE);
      lintel(K,[s*3.64,-1.93,-5.2],[s*2.73,.43,-5.2],.33,.48,BRASS);
      rod(K,[s*3.62,3.91,-5.21],[s*5.67,4.98,0],.092,GOLD);
    }
  });
  for (const s of BOTH) {
    c.solid(x+s*5.67,y,z-6.31,.71);
    c.lantern(x+s*4.01,y,z-8.73,.81);
    c.furniture('Pew',x+s*4.13,y,z+6.79,PI+s*.17);
  }
  c.furniture('Wreck',x+6.9,y,z+.52,1.52,1.32);
  c.put('Tools',x+6.46,y+.04,z+2.47,-.36);
  c.furniture('Censer',x+7.62,y,z-4.02);
  c.lantern(x-7.81,y,z-4.02,.78);
}

export function silentKeys(c,p) {
  if (p.role==='service') service(c,p);
  else bed(c,p);
}
