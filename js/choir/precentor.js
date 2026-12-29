// 04. The conductor's balcony. The ribs open like an outsized brass
// fan on one pivot, higher on the treble side. The beat has its own slot.
import { T, cyl } from '../gfx.js';
import { BOTH, INK, LEAD, SLATE, PALE, BRASS, GOLD, WOOD, stone, rib, arch, rod } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { lightBay, rank, plinth, panels, COBALT, TIN, COPPER } from './carving.js';
import { chain, gear } from './mechanism.js';
import { thurible } from './casing.js';

const { PI, sin, cos, abs }=Math;

function crown(K,G) {
  const p=(a,r,z=0)=>[sin(a)*r,1.9+cos(a)*r,z];
  for (const [r,a,b] of [[5.29,-1.54,1.54],[7.73,-1.43,1.51],[9.81,-.64,1.44]]) {
    const path=Array.from({length:44},(_,i)=>p(a+(b-a)*i/43,r,-.22));
    rib(K,path,.156,BRASS,.18);
    rib(K,path.map(([x,y,z])=>[x,y+.051,z+.136]),.054,GOLD);
  }
  for (let i=-10;i<=10;i++) {
    const a=i*.148, l=(i<0?9.17:11.02) + (i%3===0 ? 1.67 : i%2===0 ? .67 : 0);
    const r=i%3===0?.16:.098;
    rod(K,p(a,1.2),p(a,l-.34),r+.049,BRASS,r,8);
    rod(K,p(a,3.76,r),p(a,l-.48,r),.056,GOLD,.027,5);
    for (const d of [5.27,7.77,l-.91]) K.add(cyl(r*1.39,r*1.45,.139,8),GOLD,{p:p(a,d),r:[0,0,-a]});
    K.add(new T.OctahedronGeometry(1),GOLD,{p:p(a,l-.07),r:[0,0,-a],s:[r*1.47,.97,r*1.42]});
  }
  // The narrow light is set back between two ranks. Its lower panels
  // are dark behind the conductor and the tip of the moving baton.
  plinth(K,0,0,.44,4.37,.46,2.18,.59,SLATE);
  stone(K,0,2.61,.41,3.85,4.49,.63,INK,0,'ashlar');
  lightBay(K,G,0,4.31,.53,2.87,4.34,COBALT);
  for (const s of BOTH) {
    const u=s*1.93;
    shaft(K,u,0,.77,6.55,.25);
    cap(K,u,6.49,.77,.29);
    // The shorter, darker pipes in front act as the teeth of the fan.
    rank(K,3.29*s,1.23,1.42,2.48,8,t=>3.88+s*t*1.07,TIN);
    panels(K,3.36*s,.17,1.64,2.66,1.61,4);
    plinth(K,s*5.91,0,.03,7.01,.69,1.78,.17,WOOD);
    plinth(K,s*5.91,.69,.03,7.13,.119,1.81,.18,GOLD);
  }
  ogive(K,0,6.49,.74,1.94,2.67,.23);
  arch(K,0,2.03,.78,1.59,2.1,.092,BRASS);
  for (const s of BOTH) stone(K,s*1.59,1.21,.79,.16,1.89,.2,BRASS);
  gear(K,0,2.11,.89,1.17,24);
}

function loft(c,{x,y,z}) {
  c.mount(x,y,z-1.22,0,1,crown);
  for (const s of BOTH) {
    for (const i of [0,1]) {
      const u=(3.47+i*3.65)*s;
      c.put('Pipes',x+u,y+.78,z-1.08,0,1.3,1.21);
      c.solid(x+u-.72,y,z-1.14,.99);
      c.solid(x+u+.72,y,z-1.14,.99);
    }
    c.solid(x+3.34*s,y,z+.37,1.36);
    c.solid(x+1.45*s,y,z-.61,1.15);
    c.put('Spire',x+9.22*s,y,z+.41,0);
    c.solid(x+9.22*s,y,z+.41,.63);
    c.put('Bellows',x+6.58*s,y,z+1.13,-s*.02,1.34);
    c.solid(x+6.58*s,y,z+1.12,1.13);
    c.put('Balcony',x+5.76*s,y-.25,z+5.05,0,1.2,1.21);
    c.mount(x+s*6.7,y,z+1.13,0,1,K=>{
      for (const u of BOTH) {
        stone(K,u*1.61,.98,0,.41,1.96,.55,WOOD,0,'plank');
        rod(K,[u*1.61,1.83,.03],[u*1.61,3.39,.03],.07,BRASS);
      }
      chain(K,[-1.61,3.37,.03],[1.61,3.37,.03],.49);
      gear(K,s*1.62,1.61,.46,.87,16,COPPER);
    });
    thurible(c,x+6.7*s,y+2.87,z+1.16,.75,.62);
  }
  c.solid(x,y,z-.44,1.2);
  c.furniture('Lectern',x-2.78,y,z+3.14,.19,1.1);
  c.furniture('Beat',x+2.65,y,z+3.04,-.08,1.2);
  c.lantern(x-6.49,y,z+3.97,.72);
  c.lantern(x+6.49,y,z+3.97,.72);
}

export function precentor(c,p) {
  if (!p.boss) return loft(c,p);
  const {x,y,z}=p;
  c.medallion(p,12.58,'beat');
  for (const s of BOTH) {
    // Low choir screens recede in an arc behind the playing field.
    for (let i=0;i<3;i++) {
      const a=s*(.55+i*.23);
      c.put('Lancet',x+18.96*sin(a),y-.21,z-18.96*cos(a),-a,.96+i*.12,1.08);
    }
    c.furniture('Censer',x+s*11.41,y,z-13.7);
    c.furniture('Pew',x+s*13.85,y,z-11.14,-s*.86);
    c.put('Flowers',x+s*13.63,y+.53,z-13.94,-s*.78);
    c.lantern(x+s*7.02,y,z-16.5,.84);
    c.put('Folio',x+s*10.84,y,z-12.93,-s*.56);
  }
}
