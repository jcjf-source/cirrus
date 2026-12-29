// 03. The reading floor is a sheet of stone set in an open book. Walk
// around the lectern, up either page and back across the head of the spine.
import { BOTH, INK, SLATE, PALE, GOLD, BRASS, WOOD, arch, rib, rod, stone } from './stone.js';
import { plinth, strip, rank, panels, TIN, RUBY } from './carving.js';
import { shaft, cap } from './architecture.js';
import { windowBay } from './casing.js';
import { FULL } from './route.js';

const { PI } = Math;
const parchment = [0x94806d, 0xfce5b4], cut = [0xa38864, 0xe7ce96];
const clamp = t=>Math.min(1,Math.max(0,t));

function leaf(K,s) {
  // Look along -Z: the front and back edges curl up near the clasps.
  // The outer leaves splay fourteen degrees in plan round a straight
  // walking surface. The two brass corner caps embrace the whole stack.
  const width = z => 15.02+10.5*clamp((-z-7.6)/10.5)*Math.tan(14*PI/180);
  const height = z => 4*clamp((-z-8.05)/FULL);
  const stops=[6.37,5.57,3,.4,-3,-5.4,-8.05,-10.1,-12.4,-14.63,-8.05-FULL,-18.1,-20.49,-24.32,-28.6,-29.27];
  const ts=[0,.059,.13,.21,.34,.49,.68,.79,.88,.96,1];
  const page=(u,z,i)=>{
    const t=i/7, w=width(z)-.69*t;
    // The leaf lies beneath the altar. Only its upturned edge rises
    // above the paving, clear of the slotted rail on the walkable side.
    const curl=.48*Math.sin(u*PI)**.71 + .59*u**5;
    const paper=.066*Math.sin(z*1.83 + t*13.7)*Math.sin(PI*t);
    return [s*(1.03+(w-1.03)*u),height(z)-1.96+t*1.36+curl+paper,z];
  };
  for (let i=0;i<8;i++) {
    const colour = i===0 ? WOOD : i%2 ? parchment : cut;
    for (const z of [stops[0],stops.at(-1)]) {
      const front = ts.map(u => page(u,z,i));
      strip(K,front,front.map(([x,y,z]) => [x,y-.21,z]),colour,'aged');
      strip(K,front,front.map(([x,y,z]) => [x,y,z+(z>0?-.79:.97)]),colour);
    }
    const side = stops.map(z=>page(1,z,i));
    strip(K,side,side.map(([x,y,z])=>[x,y-.2,z]),colour,'aged');
    strip(K,side,side.map(([x,y,z])=>[x-s*(i===7?4.84:.86),y-.1,z]),colour);
    if (i===0) {
      for (let j=1;j<stops.length;j++) {
        strip(K,ts.map(u=>page(u,stops[j-1],i)),ts.map(u=>page(u,stops[j],i)),WOOD,'plank');
        rod(K,side[j-1],side[j],.095,GOLD,.095,6);
      }
    }
  }
  for (const z of [5.82,-28.76]) {
    const u = width(z);
    for (const t of [0,1]) {
      const y = height(z)-1.37+t*1.44;
      stone(K,s*(u-.99),y,z,2.32,.19,1.66,GOLD);
      stone(K,s*(u-1.19),y+.12,z,.77,.072,.84,BRASS);
    }
    stone(K,s*(u+.07),height(z)-.7,z,.15,1.39,1.66,BRASS);
  }
  // Several deep flying brackets. Sight through them from the other branch.
  for (const z of [4.89,-3,-10.27,-18.3,-26.54]) {
    const y=height(z), a=width(z);
    shaft(K,s*6.84,y-11.65,z,10,.58);
    const path=[[6.86,-8.43],[7.24,-6.32],[7.97,-4.78],[9.31,-3.52],[11.2,-2.62],[a-2,-1.78],[a-.72,-1.49]]
      .map(([u,h])=>[u*s,y+h,z]);
    rib(K,path,.26,SLATE,.4,8);
    rib(K,path.map(([x,y,z])=>[x,y,z+.376]),.078,GOLD);
    for (const X of [9.62,11.3,a-1.24]) rod(K,[X*s,y-1.1,z],[s*6.88,y-6.2,z],.143,BRASS,.23);
  }
}

function binding(c,p) {
  const {x,y,z}=p;
  c.mount(x,y,z,0,1,K=>{
    for (const s of BOTH) {
      leaf(K,s);
      panels(K,3.52*s,-.64,-8.09,5.72,4.52,4);
      stone(K,3.54*s,3.81,-8.26,5.8,.44,.89,PALE,0,'ashlar');
      stone(K,3.54*s,4.05,-8.22,5.8,.065,.92,GOLD);
      stone(K,3.54*s,1.61,-12.4,5.8,4.53,8.21,INK,0,'blocks');
      stone(K,3.54*s,3.74,-12.4,5.8,.52,8.22,SLATE,0,'ashlar');
      for (let i=0;i<3;i++) {
        const u=(i*1.79+1.91)*s;
        arch(K,u,2.23,-7.69,.86,1.21,.096,GOLD,.16,7);
        for (const t of BOTH) shaft(K,u+.8*t,0,-7.65,2.33,.106,6);
      }
      // A row of studs on the return where the book meets the second floor.
      for (let i=0; i<=8; i++) stone(K,s*(1.22+i*.604),4.08,-8.58,.21,.144,.24,GOLD);
      for (const u of [.75,.92]) stone(K,s*u,.014,.02,.048,.025,14.8,GOLD);
      c.put('Buttress',x+s*9.16,y-5.84,z+2.97,s*PI*.37);
    }
    // Brass spine curling over the upper landing. A broad dark line
    // between two narrow ridges leaves the gilt edges readable far off.
    const back = [[6.4,-1.73],[6.46,-.07],[6.36,.01],[-6.72,.01],[-7.15,.14],[-7.38,.48],
      [-7.4,3.46],[-7.52,3.84],[-7.92,4.18],[-8.56,4.31],[-15.65,4.31],[-16.43,4.26],[-17.02,4.012]];
    const seam = (u,off=0)=>back.map(([v,h])=>[u,h+off,v-off]);
    strip(K,seam(-.79),seam(.79),BRASS,'aged');
    for (const s of BOTH) {
      strip(K,seam(.79*s),seam(.79*s,-.23),GOLD);
      const edge=seam(.76*s,.01);
      for(let i=1;i<edge.length;i++) rod(K,edge[i-1],edge[i],.057,GOLD);
      strip(K,seam(.56*s,.02),seam(.64*s,.02),GOLD);
    }
    for (let i=0; i<5; i++) stone(K,0,.59+i*.67,-7.26,1.56,.11,.31,GOLD);
    // Low gilded octagonal lectern base. No loose folio blocks the loop.
    plinth(K,0,0,0,3.26,.184,2.36,.64,SLATE);
    plinth(K,0,.18,0,3.03,.063,2.23,.51,GOLD);
  });
  c.medallion(p,4.11,'folio');
  c.furniture('Lectern',x,y+.24,z);
  c.shade(x,y,z,2.9,.71,2.27);
  for (const s of BOTH) {
    c.put('Folio',x+s*1.98,y+.018,z-.43*s,s*1.16);
    c.lantern(x+s*5.16,y,z-6.07,.77);
    const X=x+s*11.95, Z=z+.48*s;
    c.furniture('Bell',X,y,Z,-s*1.14);
    c.put('Flowers',x+s*14.86,y+.12,z-3.92,s*PI/2);
    c.furniture('Pew',x+s*10.41,y,z+5.42,-s*2.7);
    c.put('Folio',x+s*9.37,y,z+4.31,.79);
  }
}

function head(c,p) {
  const {x,y,z}=p;
  for (const s of BOTH) {
    const u = 6.34*s;
    windowBay(c,x+u,y,z-4.97,-s*.026,.986,RUBY);
    for (const a of [-1.49,0,1.49]) c.solid(x+u+a,y,z-4.98,.96);
    const X=x+s*10.98;
    c.mount(X,y,z-3.67,-s*.64,1,K=>{
      panels(K,0,.15,0,5.21,1.81,7);
      rank(K,0,1.98,-.07,4.95,11,v=>4.92+2.03*s*v,TIN);
      for (const i of BOTH) {
        shaft(K,i*2.71,0,0,4.61,.29);
        cap(K,i*2.71,4.6,0,.28);
      }
    });
    for (const a of [-1.9,0,1.9]) c.solid(X+.81*a,y,z-3.67+.59*s*a,1.04);
    c.lantern(x+s*3.9,y,z-2.91,.89);
    c.furniture('Censer',x+s*12.96,y,z+1.08);
    c.put('Flowers',x+s*14.81,y+.14,z+2.97,s*PI/2);
  }
  stone(c.k,x,y+.003,z,1.56,.023,11.86,BRASS);
  for (const s of BOTH) stone(c.k,x+s*.734,y+.006,z,.066,.023,11.94,GOLD);
}

export function openBook(c,p) {
  if (p.role==='pages') binding(c,p);
  else head(c,p);
}
