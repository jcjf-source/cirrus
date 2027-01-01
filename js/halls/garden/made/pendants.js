// White roots descending through the glass. Each group grows from an
// existing pier, lantern chain or arch, well above the walking surface.
import { at, hoop } from '../../hours/kit.js';
import { C, S, lantern, root } from '../flora.js';
import { loop, path, stud } from './metalwork.js';
import { dew } from './wells.js';

const {sin,cos,PI}=Math;
const tau=2*PI;

function tassel(k,q,y,h,turn,n) {
  for(let j=0;j<n;j++){
    const t=turn+j*2.4,L=h*(.71+.29*cos(j*2.36+turn)),r=.19+.41*sin(t)**2;
    const strand=path(12,b=>k.v(at(q,t,r*(b+.45*sin(5*b)),.23*sin(8*b)),y-L*b));
    k.tube(strand,u=>.118-.098*u,k.paint('bark',j%2?C.white:C.shadow),{n:6});
    if(j%3===0)stud(k,strand.at(-1),.086,k.paint('glow',C.ice,.49));
  }
}

export function wetArch(k,p) {
  for(const s of S) {
    root(k,p,0,[[s*13.74,11.16,-11,.71],[s*11.1,16.79,-10.76,.83],
      [s*8.12,17.41,-10.28,.68],[s*5.35,14.97,-8.31,.45],[s*6.17,10.57,-6.33,.346],
      [s*4.64,7.83,-5.22,.219],[s*4.98,5.13,-4.68,.047]],C.white);
    root(k,p,0,[[s*8.1,17.38,-10.34,.48],[s*8.63,14.67,-9.01,.36],
      [s*6.29,11.46,-6.4,.31],[s*4.33,10.08,-6.94,.192],[s*3.89,6.12,-6.31,.04]],C.bark);
    root(k,p,0,[[s*10.2,16.65,-10.73,.29],[s*7.3,18.03,-10.32,.37],
      [s*4.64,20.73,-10.51,.28],[s*1.38,22.21,-10.34,.09]],C.bark);
    for(const [x,h,z,l] of [[7.97,17.08,-10.26,4.7],[5.36,14.96,-8.27,4.58],
      [6.12,10.56,-6.37,5.71],[4.69,7.83,-5.22,4.14],[4.44,10.01,-6.92,3.17]])
      tassel(k,at(p,0,s*x,z),h,l,z+s,5);
    const q=at(p,0,s*4.98,-4.68);
    stud(k,k.v(q,5.13),.114,k.paint('glow',C.ice,.84));
    dew(k,q,5.13,s<0?0:1.34);
  }
}

// A pale skein strung between the iron columns. The brass loops hang
// clear of the porcelain faces on the three black chains in each aisle.
export function garlands(k,p) {
  for(const s of S)for(const z of [-10,0,10]){
    const q=at(p,0,s*18,z);
    for(const d of S) {
      root(k,q,0,[[0,12.41,5*d,.33],[-s*.72,11.61,d*4.27,.38],
        [-s*.97,10.31,d*2.67,.23],[-s*1.31,10.75,d*.95,.21],
        [-s*.66,11.37,-d*.14,.094]],d===1?C.bark:C.white);
      tassel(k,at(q,0,-s*.97,d*2.67),10.31,2.3+sin(z+d),s+d,5);
    }
    for(let j=0;j<11;j++){
      hoop(k,q,12.49-.38*j,.316,.089,.113,C.bronze,j*PI/2,0,360,12);
    }
  }
}

// From the balcony the glowing radial panes are visible twice. Leave
// the centre open to the sky and the same gap in the reflected ceiling.
export function canopy(k,p) {
  const r=19.88,y=21.06,n=24,brass=k.coat(C.bronze),iron=k.coat(C.iron);
  const dome=(a,t,b=0)=>k.v(at(p,a,r*cos(t*1.361)),y+10.8*sin(t*1.361)+b);
  for(let i=0;i<n;i++){
    const a=tau*i/n,da=tau/n;
    const hue=i%3===0?0xffd794:i%2===0?0x9ad5da:0xbdc0ea;
    for(let j=0;j<5;j++){
      const rows=path(4,u=>[a,a+da].map(t=>dome(t,(u+j)/5)));
      k.sheet(rows,k.paint('glow',hue,.095+.056*j+.019*(i%2)));
    }
    k.tube(path(20,t=>dome(a,t,-.13)),i%3?.187:.346,iron,{n:8});
    k.tube(path(16,t=>dome(a,t,-.32)),.096,brass,{n:6});
    for(const s of S) {
      const arc=path(12,t=>dome(a+da*(.5+s*.49*sin(PI*t)),.201+t*.597,-.108));
      k.tube(arc,.096,brass,{n:6});
    }
    const q=at(p,a,r);
    stud(k,k.v(q,y-.79),.31,k.paint('glow',C.cream,.87));
    if(i%3===0){
      root(k,p,a,[[r,21,0,.86],[18.53,19.66,-1.22,.67],[17.88,16.36,1.43,.48],
        [18.94,12.94,-1.86,.23],[17.57,10.69,.05,.061]],C.bark);
      tassel(k,at(p,a,17.88,1.43),16.36,6.1,a,6);
    }
  }
  for(let j=0;j<=5;j++){
    const rim=!j||j===5;
    k.tube(loop(96,t=>dome(t,j/5,-.28)),rim?.6:.188,iron,{n:8,closed:true});
    k.tube(loop(96,t=>dome(t,j/5,rim?-.81:-.411)),.105,brass,{n:6,closed:true});
  }
  // The two buttresses descend into the lily bowls, inside the stone
  // feet. Their upper forks catch the front of the drum.
  for(const s of S){
    root(k,p,0,[[s*16.23,.46,-15.07,1.23],[s*17.09,6.83,-14,1.59],
      [s*16.12,12.74,-11.87,1.4],[s*13.59,17.43,-13.59,1.55],
      [s*14.06,21.35,-14.06,1.32],[s*12.29,26.19,-12.27,.74]],C.white);
    root(k,p,0,[[s*15.92,10.37,-12.72,1.11],[s*17.68,14.63,-7.41,1.23],
      [s*18.44,15.61,-1.62,1.13],[s*17.37,18.35,6.61,.85],
      [s*17.14,21.28,9.94,.54]],C.bark);
    root(k,p,0,[[s*13.59,17.43,-13.59,.84],[s*10.72,16.4,-16.7,.67],
      [s*6.31,18.64,-17.37,.53],[s*2.69,20.98,-19.44,.24]],C.bark);
  }
}

export function chandelier(k,p) {
  const q=at(p,0,0,-11.5),brass=k.coat(C.brass),metal=k.coat(C.copper);
  // An old bough ties the two lamp standards together. The dropped
  // ring hangs from its fork on six smaller, winding roots.
  for(const s of S) {
    root(k,p,0,[[s*8,10.48,-14,1.14],[s*7.76,13.37,-13.93,1.02],
      [s*5.2,14.59,-12.92,1.31],[s*3.1,16.21,-11.01,1.19],
      [-s*.38,16.69,-11.36,.96],[-s*3.27,15.85,-11.95,.37]],C.bark);
    root(k,p,0,[[s*8,11.19,-13.55,.48],[s*5.63,12.79,-12.84,.53],
      [s*4.85,15.12,-12.37,.53],[s*1.17,17.12,-11.43,.37],
      [-s*.26,16.29,-11.02,.18]],C.white);
    k.ring(at(p,0,s*8,-14),1.47,.43,11.12,.45,C.bronze,0,360,18);
  }
  for(let j=0;j<6;j++){
    const a=j*tau/6,r=4.35,g=at(q,a,r);
    root(k,q,a,[[.03,16.52,0,.64],[1.97,14.11,.77,.71],[2.28,11.96,-.21,.52],
      [3.77,10.74,-.51,.38],[r,9.13,0,.33],[4.97,6.81,.29,.083]],j%2?C.white:C.shadow);
    root(k,q,a,[[.83,15.34,.53,.29],[1.22,13.77,1.03,.24],
      [2.52,11.71,-.46,.21],[3.21,10.29,-.91,.094],[3.23,8.37,-.58,.036]],C.bark);
    tassel(k,at(q,a,3.76,-.49),10.76,5+.9*j%2,a,5);
    const H=j%2?6.54:5.32;
    k.tube([k.v(g,9.46),k.v(g,H+1.39)],.063,metal,{n:7});
    lantern(k,g,H,1.41,C.honey,a);
    stud(k,k.v(g,9.09),.41,brass);
    k.tube(path(24,t=>k.v(at(q,a+t*tau/6,r),9.18-.89*sin(t*PI))),.064,brass,{n:6});
  }
  for(const [h,r,c] of [[9.1,.22,metal],[9.37,.094,brass],[8.89,.096,brass]])
    k.tube(loop(72,t=>k.v(at(q,t,4.35),h)),r,c,{n:8,closed:true});
  root(k,q,0,[[0,16.5,0,.64],[-.72,12.62,-.38,.55],[.39,10.4,.53,.48],[0,8.57,0,.3]],C.white);
  k.drum(q,.37,7.43,1.52,C.bronze,12,.19);
  lantern(k,q,3.92,3.72,C.cream);
}
