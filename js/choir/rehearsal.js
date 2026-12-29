// 02. The singers face one another, but the two ranks start at different
// points in the aisle. Beyond the nearer bank the path turns left and climbs.
import { BOTH, INK, SLATE, PALE, BRASS, GOLD, WOOD, frame, arch, stone, rod } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { caseRow, thurible, windowBay } from './casing.js';
import { lightBay, panels, rank, plinth, TIN, RUBY, COBALT } from './carving.js';

const { PI } = Math;

// A pair of four-metre bays. All six pews in a bay sit on *level*
// shelves, with open Gothic vaults beneath the taller two rows.
function stalls(c,x,y,z,yaw) {
  const at = frame(x,y,z,yaw);
  c.mount(x,y,z,yaw,1,K => {
    for (let i=0; i<3; i++) {
      const depth = -.68-1.1*i, h = .5+i;
      stone(K,0,h-.181,depth,8.24,.36,1.14,SLATE,0,'ashlar');
      stone(K,0,h-.072,depth,8.33,.086,1.19,GOLD);
      stone(K,0,h-.036,depth,8.22,.072,1.15,WOOD,0,'plank');
      for (const u of [-3,-1,1,3]) c.put('Pew',...at(u,h,depth),yaw);
      for (const u of [-4,0,4]) {
        stone(K,u,h/2,depth,.28,h,1.12,INK,0,'blocks');
        shaft(K,u,h,depth-.44,1.61,.116,6);
        cap(K,u,h+1.59,depth-.44,.139);
      }
      if (i===0) {
        stone(K,0,.14,-.23,8.29,.28,.48,INK);
        continue;
      }
      for (const u of [-2,2]) {
        arch(K,u,.06,depth,1.91,h-.37,.17,SLATE,.48,7);
        arch(K,u,.03,depth+.4,1.91,h-.38,.045,BRASS,.08,7);
      }
    }
    for (const s of BOTH) {
      // The aisle end follows the three steps; the high arched return
      // behind the seats leaves a slit of daylight in the undercroft.
      const u=4.11*s;
      for (let j=0;j<3;j++) {
        const h=j+1.17, d=-.73-j*1.1;
        stone(K,u,h*.5,d,.19,h,.94,WOOD,0,'plank');
        stone(K,u,h,d,.26,.12,1.02,BRASS);
        rod(K,[u,.69+j,d+.52],[u,1.68+j,d-.45],.057,GOLD,.069);
      }
      shaft(K,u,0,-3.88,4.38,.22);
      cap(K,u,4.38,-3.88,.22);
      ogive(K,s*2,1.74,-3.88,1.94,2.51,.2);
    }
    shaft(K,0,0,-3.88,4.61,.24);
    stone(K,0,3.68,-3.92,8.1,.43,.88,SLATE,0,'aged');
    panels(K,0,3.85,-3.9,8,1.1,10);
  });
  for (let i=-3;i<=3;i++) for (const z of [-.92,-2.36,-3.54])
    c.solid(...at(i*1.15,0,z),.91);
  c.shade(x,y,z,6.07,.45,2.12,yaw);
}

function choirDoor(c,{x,y,z}) {
  // A glimpse of the carved ends and the singers' tools at the turn.
  caseRow(c,x-5.27,y,z-.31,PI/2,2,{solid:true,open:1});
  c.put('Lancet',x-2.9,y,z+5.48,PI,1);
  c.put('Folio',x-2.02,y,z+3.14,-.49);
  c.furniture('Pew',x-2.13,y,z+4.21,PI-.16,1);
  c.tree(x+2.57,y,z+4.51,.88);
  c.lantern(x+3.47,y,z-4.51);
  c.lantern(x-3.44,y,z-4.51);
}

function upper(c,{x,y,z}) {
  for (const s of BOTH) {
    c.put('Lancet',x+s*7.53,y,z-1.83,-s*PI/2);
    c.put('Lancet',x+s*7.53,y,z+2.17,-s*PI/2);
    c.lantern(x+s*5.03,y,z-4.18,.75);
    c.furniture('Censer',x+s*6.65,y,z+2.62);
    c.put('Flowers',x+s*8.21,y+.073,z+.5,s*PI/2);
  }
  c.furniture('Bellows',x+5.44,y,z+.44,-1.04);
  c.furniture('Pew',x-5.66,y,z+1.55,1.5);
  c.furniture('Pew',x-5.66,y,z-.45,1.5);
  c.put('Folio',x-4.48,y,z+.96,.3);
}

export function rehearsal(c,p) {
  if (p.role==='west') return choirDoor(c,p);
  if (p.role==='choir') return upper(c,p);
  const {x,y,z}=p;
  stalls(c,x-4.38,y,z+2.74,PI/2);
  stalls(c,x+4.38,y,z-.62,-PI/2);
  // A nave with two clerestories. The cross ribs are open to moonlight.
  for (const s of BOTH) {
    const X=x+s*10.06;
    const mid=z+(s<0?2.74:-.62);
    caseRow(c,X,y,mid,-s*PI/2,2,{solid:true});
    for (let i=-1; i<=1; i++) {
      const Z=mid+i*4;
      if (i!==0) c.pier(X,y,Z,8.94,.47);
      if (i===0) {
        c.mount(X,y+7.54,Z,-s*PI/2,1,(K,G) => {
          rank(K,0,0,-.51,7.72,15,u=>4.9-2.52*Math.abs(u),TIN);
          lightBay(K,G,0,.23,.13,2.31,4.49,COBALT);
        });
      }
    }
    for (const i of [-1,1]) thurible(c,X-s*1.39,y+7.86,mid+i*3.52,2.91,.8);
    c.furniture('Censer',x+s*4.69,y,z+(s<0?7.87:4.63));
    c.lantern(x+s*4.41,y,z+(s<0?-2.92:-5.69),.89);
    c.put('Folio',x+s*3.66,y+.018,z+s*1.28,-.64*s);
  }
  for (const Z of [z-4.81,z+5.23]) {
    ogive(c.k,x,y+6.81,Z,10.74,6.61,.39);
    arch(c.k,x,y+6.41,Z,10.66,6.52,.089,GOLD);
    for (const s of BOTH) c.pier(x+10.74*s,y,Z,6.84,.45,false);
  }
  // Split the high window into three deep hoods. Face it down the nave,
  // keeping the passage to the left clear at the head of the turn.
  windowBay(c,x+1.1,y,z-9.31,0,1.42);
  c.light.window([x+1.1,y+7.7,z-9.1],[x-1.29,y,z+1.11],3.22,.88);
  for (const s of BOTH) {
    const X=x+1.1+s*4.63;
    c.put('Pipes',X,y+2.15,z-9.28,0,1);
    plinth(c.k,X,y,z-9.28,3.12,2.15,1.58,.22,SLATE);
    c.solid(X,y,z-9.32,1.29);
    c.solid(x+1.1+1.57*s,y,z-9.19,1.73);
  }
  // A single strike bell in the elbow of the dogleg. The player can
  // reach the whole width of the bell from the flat turn.
  plinth(c.k,x+1.92,y,z-6.74,4.29,.16,1.84,.36,PALE);
  c.furniture('Bell',x+1.92,y+.16,z-6.74,-.12);
  c.put('Lancet',x-10.91,y,z-7.03,PI/2,1);
  c.put('Lancet',x+8.26,y,z-8.38,-.58,1);
  c.put('Lancet',x+9.18,y,z+7.53,-2.53,1);
  c.tree(x-10.37,y,z-5.19,.97);
  c.tree(x+8.81,y,z+6.54,.86);
}
