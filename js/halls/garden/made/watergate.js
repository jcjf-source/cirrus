// The garden's two feeder channels share a rack and handwheel. The
// reservoir behind the grille is beyond the stone railing. Only a film
// of water reaches the walk and both runs drain around the dry chest.
import { at, hoop } from '../../hours/kit.js';
import { C, S, layer, leaf, lily, sprays } from '../flora.js';
import { finial, loop, path, stud, tracery, upright } from './metalwork.js';
import { pad } from './blooms.js';
import { spillway } from './cascade.js';

const {PI,sin,cos}=Math;

function casing(k,p,a) {
  const q=(x,z)=>at(p,a,x,z),U=upright(k,p,a);
  for(const y of [1.36,5.47,7.94]){
    k.box(q(0,.34),9.88,.17,y-.13,.26,C.copper,a);
    k.box(q(0,.39),9.78,.15,y+.08,.077,C.brass,a);
    for(let i=-4;i<=4;i++)stud(k,U(i,y,.459),.108,k.coat(C.brass),6);
  }
  for(let i=-4;i<4;i++)tracery(k,(x,y)=>U(i+.5+x,5.61+y,.25),.533,2.23);
  k.box(q(0,.91),12.34,.24,8.33,.24,C.bronze,a);
  k.box(p,12.86,2.19,9.13,.21,C.chalk,a);
  k.box(p,12.97,2.24,9.31,.132,C.brass,a);
  for(const s of S) {
    // The winding chain runs up the outer cheek of each pier.
    const b=q(s*5.14,.41);
    for(const y of [.94,7.36]) {
      k.box(b,1.68,1.76,y,.62,C.lime,a);
      k.box(b,1.72,1.83,y+.54,.14,C.brass,a);
    }
    for(const d of [-.46,.46])k.drum(q(s*5.14+d,.89),.13,1.58,5.96,C.bronze,8);
    for(const y of [2.06,6.88])k.box(q(s*5.14,.99),1.26,.38,y,.23,C.copper,a);
    for(let j=0;j<17;j++) {
      const h=1.53+.382*j,x=s*5.95;
      const ring=loop(10,t=>U(x+(j%2?.04:.151)*cos(t),h+.284*sin(t),.55+(j%2?.151:.04)*cos(t)));
      k.tube(ring,.06,k.coat(C.bronze),{n:5,closed:true});
    }
    k.box(q(s*3.39,.19),2.24,.32,4.17,.32,C.iron,a);
    k.box(q(s*3.39,.23),2.24,.48,4.37,.14,C.brass,a);
    spillway(k,q(s*3.39,.33),a,4.29,.98,1.99,.94);
    k.box(q(s*3.39,1.28),2.18,.66,.92,.071,C.pool,a);
    spillway(k,q(s*3.39,1.59),a,.981,.021,2.06,1.26);
  }
  const face=q(0,1.41);
  for(const r of [.77,2.27])hoop(k,face,4.89,r,.084,.127,C.brass,a,0,360,36);
  for(let j=0;j<6;j++){
    const t=(j+.5)*PI/3;
    tracery(k,(x,y)=>U((.71+y)*cos(t)-x*sin(t),4.89+(.71+y)*sin(t)+x*cos(t),1.23),.79,1.42);
  }
  // Rack emerging through its guide above the lintel.
  k.box(p,1.62,1.61,9.4,.49,C.copper,a);
  k.box(p,1.71,1.72,9.85,.14,C.brass,a);
  k.box(p,.79,.84,9.91,2.45,C.iron,a);
  for(let i=0;i<7;i++)k.box(q(0,.43),.77,.3,10.07+i*.314,.13,C.bronze,a);
  finial(k,p,12.29,2.08,a);
}

function reservoir(k,p,a) {
  const q=(x,z)=>at(p,a,x,z);
  k.box(q(0,-12.83),32.64,9.74,-6,11.97,C.base,a);
  k.box(q(0,-12.64),32.64,9.96,5.89,.53,C.lime,a);
  k.box(q(0,-12.54),32.69,10.32,6.31,.23,C.bronze,a);
  k.box(q(0,-12.48),32.68,10.41,6.51,.137,C.pool,a);
  spillway(k,q(0,-7.27),a,6.61,-.34,10.7,1.62,true);
  for(const s of S) {
    const high=q(10.22*s,-14.39);
    k.box(high,10.63,7.21,6.42,3.53,C.base,a);
    k.box(high,10.73,7.82,9.66,.48,C.lime,a);
    k.box(high,10.87,8.03,10.12,.19,C.bronze,a);
    k.box(high,10.71,8.23,10.27,.17,C.pool,a);
    for(const d of S){
      const end=q(s*(10.22+4.53*d),-9.16);
      k.drum(end,1.56,-4,14.64,C.lime,10,1.33);
      k.drum(end,1.53,10.47,.48,C.copper,10);
      k.drum(end,1.61,10.93,.28,C.chalk,10);
      for(let i=0;i<8;i++)leaf(k,end,a+i*2.4,11.19,2.36,1.45,2.85+sin(i+d),C.sage,C.jade);
      lily(k,end,11.54,1.47,d>0?C.lilac:C.pearl);
      sprays(k,at(end,a,0,1.51),11.34,3.36+s*d,a,d>0?C.cream:C.lilac);
    }
    spillway(k,q(s*10.22,-10.24),a,10.41,6.64,6.34,1.74);
    spillway(k,q(s*10.22,-7.27),a,6.61,-.34,6.98,1.56,true);
  }
}

function runoff(k,p,a,s) {
  const U=upright(k,p,a),q=(x,z)=>at(p,a,s*x,z);
  // One end of each narrow catchment meets the slot drain at the
  // gate. The other curls back under the existing raised lily bed.
  const rows=path(40,t=>{
    const z=1.55+14.46*t,outer=6.02+3.64*sin(PI*.76*t);
    const inner=2.24+1.21*sin(PI*t)**2+5.83*t**6;
    return [inner,outer,z];
  });
  const strip=(u,v,h,c)=>k.sheet(rows.map(([x,d,z])=>[u(x,d),v(x,d)].map(r=>U(s*r,h,z))),
    k.coat(c),{flip:s<0});
  strip(x=>x,(x,d)=>d,.018,k.paint('water',C.pool));
  strip(x=>x-.29,x=>x,.022,C.chalk);
  strip(x=>x-.36,x=>x-.28,.023,C.bronze);
  strip((x,d)=>d,(x,d)=>d+.14,.022,C.bronze);
  for(let i=0;i<15;i++){
    const b=q(5.63+1.42*sin(i*2.4),4.68+.59*i);
    pad(k,b,.33+.15*sin(i),.02,i*2.4,null,false);
    if(i%5===0)lily(k,b,.062,.43,i%2?C.lilac:C.pearl,5);
  }
}

export function watergate(k,p,a) {
  // The jets spread as they hit the lower pool. Keep even the loose
  // spray on the far side of the back rail.
  layer(k,'surrounds',()=>reservoir(k,at(p,a,0,-1.27),a));
  casing(k,p,a);
  for(const s of S)runoff(k,p,a,s);
}
