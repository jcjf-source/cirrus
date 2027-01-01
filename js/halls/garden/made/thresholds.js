// From the last landing the two routes are visible on the far bank. The
// hot roof rises six metres. The cuttings are six metres down at the water.
import { at, hoop, rod } from '../../hours/kit.js';
import { C, S, layer, lantern, lily, root, sprays } from '../flora.js';
import { barrel, dome, screen } from '../glass.js';
import { banana, palm } from '../kew.js';
import { pad } from './blooms.js';
import { finial, path, upright } from './metalwork.js';

const {PI,sin,cos}=Math;

// Wisteria threads through each bay of the little conservatory.
// The brass runners below it put out pairs of inlaid violet seeds.
export function seedWalk(k,p,s) {
  const P=(x,z)=>at(p,0,s*x,z);
  const brass=k.paint('inlay',C.brass);
  const point=(z,u=0,y=.037)=>k.v(P(3.14+.41*sin(z*PI/4.73)+u,z),y);
  k.tube(path(48,t=>point((t-.5)*19.23)),.057,k.paint('inlay',C.copper),{n:6});
  for(const z of [-6,0,6]){
    root(k,P(10.73,z),0,[[0,9.77,-3.86,.173],[-.36*s,9.85,-2.31,.23],
      [-.62*s,8.09,-.81,.204],[-1.12*s,7.83,.42,.201],
      [-.86*s,9.29,2.13,.131],[0,9.87,3.89,.14]],C.bark);
    sprays(k,P(9.68,z+.34),7.89,3.62+.87*sin(z+s),PI/2,z?C.lilac:C.pearl);
    for(const e of S){
      const tip=(t,u)=>point(z+e*(.44+1.53*t),.34*sin(PI*t)+u*(.061+.32*sin(PI*t)));
      k.sheet(path(12,t=>S.map(u=>tip(t,u))),k.paint('mosaic',e===s?0xb99572:0x8e7794),{both:true});
      for(const u of S)k.tube(path(12,t=>tip(t,u)),.036,brass,{n:5});
    }
    k.ring(P(3.14+.41*sin(z*PI/4.73),z),.386,.142,.031,.018,C.brass,0,360,20);
  }
}

// The ends of the two inlaid tracks are a glazed roof in miniature and
// a water garden. The winding starts on the bridge side of the landing.
export function forkedWalk(k,p,q,a,s) {
  const hot=s<0, metal=k.paint('inlay',hot?C.bronze:0x9481b6);
  const ink=k.paint('mosaic',hot?0x7e623e:0x545571);
  const lead=k.paint('inlay',hot?C.brass:0xcebadb);
  const entry=at(p,0,-19,s*.83),dx=q[0]-entry[0],dz=q[1]-entry[1];
  const track=(t,u,h=.024)=>{
    const bend=t*t*(2-t),angle=Math.atan2(dz*t*(4-3*t),dx);
    return k.v(at(at(entry,0,dx*t,dz*bend),angle,0,u),h);
  };
  k.sheet(path(36,t=>[-.62,.62].map(w=>track(t,w))),ink,{flip:true});
  k.drum(entry,.71,.016,.022,ink,24);
  k.ring(entry,.71,.103,.037,.014,metal,0,360,24);
  k.drum(entry,.31,.036,.016,lead,20);
  for(const e of S){
    k.tube(path(36,t=>track(t,.68*e)),.051,metal,{n:5});
    k.tube(path(36,t=>track(t,e*.47,.032)),.026,lead,{n:5});
    for(let j=0;j<10;j++){
      const t=.026+j*.084;
      k.tube(path(8,u=>track(t+.082*u,e*.464*sin(u*PI),.031)),.025,metal,{n:4});
    }
  }
  const P=at(q,a,0,-.24);
  k.drum(P,4.08,.071,.012,hot?k.paint('glazing',C.honey):k.paint('water',C.deep),48);
  for (const [r,w,col] of [[4.43,.39,C.lime],[4.35,.11,metal],[4.13,.13,C.copper]])
    k.ring(P,r,w,.081,.018,col,0,360,64);
  for(const e of S){
    const foot=at(q,a,5.5*e);
    root(k,foot,a,[[.5*e,.04,.77,.19],[-.45*e,2.6,.52,.27],[-.51*e,4.36,-.33,.26],
      [.2*e,5.9,-.65,.2],[.64*e,7,.18,.17],[-.43*e,9.38,.78,.12],[-1.04*e,11.6,.68,.038]]);
    const lamp=at(q,a,e*5.5,1.37);
    k.bar(foot,lamp,.17,9.58,.11,C.copper);
    lantern(k,lamp,7.66,1.97,hot?C.honey:C.lilac);
  }
  if(hot) {
    for(let j=-3;j<=3;j++) {
      const z=Math.sqrt(4.05**2-j*j);
      for(const e of [0,PI/2]) {
        const b=d=>at(P,a+e,j,d);
        k.bar(b(-z),b(z),j%2?.071:.15,.083,.022,C.bronze);
      }
    }
  } else {
    for(let i=0;i<11;i++) {
      const t=.26+i*2.4,u=at(P,t,3.05+.33*sin(6*i));
      pad(k,u,.42+.22*cos(i),.081,t+PI,null,false);
      if(i%4===0)lily(k,u,.112,.338,i?C.pearl:C.lilac,6,t);
    }
  }
}

function embankment(k,q,a,width,d,height) {
  const bottom=-k.y-.6;
  k.box(q,width,d,bottom,height-bottom-.51,C.slate,a);
  k.box(q,width+.31,d+.31,height-.51,.43,C.stone,a);
  k.box(q,width+.58,d+.58,height-.08,.08,C.chalk,a);
  for(const s of S)for(let j=-2;j<=2;j++) {
    const b=at(q,a,j*(width-2)*.25,d*.5*s);
    k.box(b,1.81,1.87,bottom,height-bottom-.29,C.base,a);
    k.box(b,2.17,2.18,height-.3,.33,C.lime,a);
  }
}

// In the far houses a second, backlit sash picks out the tracery
// through the planted side aisles. Keep the two centres differently lit.
function backlight(k,p,a,w,y,h,c) {
  const U=upright(k,p,a,y);
  k.sheet(path(7,t=>path(12,u=>U(w*(u-.5),h*t))),k.paint('glow',c),
    {tone:(v,u)=>.14+.62*sin(u*PI)**.77*(.5+.5*v)});
  for(let i=1;i<=5;i++)k.box(at(p,a,0,.06),w,.127,y+h*i/6,.082,C.copper,a);
  for(let i=0;i<=16;i++)k.box(at(p,a,w*(i/16-.5),.06),.082,.127,y,h,C.bronze,a);
}

// The glasshouse sits high enough for its boiler pipes to hang beneath
// the steps. The upper window is behind the curved, ribbed portico.
function hothouse(k,q,a) {
  const P=(x,z)=>at(q,a,x,z);
  embankment(k,q,a,35,28,6);
  barrel(k,q,a,21,24,19,4,C.honey,6,1.72);
  screen(k,P(0,3),a,20,13,4,C.honey,6);
  backlight(k,P(0,2.41),a,19.85,6.2,12.64,0xffa855);
  hoop(k,P(0,3),18.83,5.77,5.74,.17,k.paint('glow',0xffbf5f,.72),a,-90,90,24);
  hoop(k,P(0,3.25),18.83,4.03,.16,.18,C.bronze,a,-90,90,24);
  for(let i=-4;i<=4;i++){
    const t=i*PI/8;
    rod(k,P(0,3.3),P(5.77*sin(t),3.3),18.83,18.83+5.77*cos(t),.16,C.copper);
  }
  for(const e of S) {
    const b=P(14.19*e,0),h=e<0?24:18;
    k.lathe(b,6,[[2.58,0],[2.58,1.68],[1.78,3.19],[1.21,h-1.58],
      [1.71,h-.73],[1.71,h],[1.22,h],[1.22,h-1.38]],k.paint('wall',0xa35737),{n:12});
    for(const f of [.22,.7,.94])k.drum(b,2.14-.61*f,6+h*f,.52,C.bronze,12);
    k.mist(b,6+h,5.03,15);
    barrel(k,P(13.59*e,.86),a,6.46,20,11,2,C.amber,6,1.32);
    palm(k,P(6.84*e,7.81),10.12+e*1.76,a+e,8,6);
    banana(k,P(4.7*e,9.38),5.14-e,a-e,6);
    lantern(k,P(5*e,14),6,2.44,C.honey);
    k.tube([k.v(P(5*e,13.81),4.64),k.v(P(5*e,31),-1.23)],.46,k.coat(C.copper),{n:8});
  }
  // The steps end on a separate terrace across the pool.
  embankment(k,P(0,32.21),a,14.72,4.71,.24);
  for(let i=0;i<20;i++) {
    const z=14.2+.85*i,h=6-.287*i;
    k.box(P(0,z),9,.87,h-1.73,1.65,C.base,a);
    k.box(P(0,z),9.17,.87,h-.08,.08,C.chalk,a);
    for(const e of S) {
      k.box(P(4.15*e,z),.62,1,h-.22,.51,C.lime,a);
      if(i%4===0)k.box(P(4.15*e,z),.59,.62,-6.55,7.89+h,C.stone,a);
    }
  }
  for(const e of S){
    k.box(P(e*4.15,30.32),.68,.68,.24,1.65,C.stone,a);
    rod(k,P(4.15*e,14.2),P(4.15*e,30.32),7.34,1.89,.26,C.brass);
    lantern(k,P(e*4.15,30.32),1.9,1.34,C.honey);
  }
  for(const x of [-8,8])k.mist(P(x,13.3),6.31,3.9,9.64);
}

// The other house opens onto a low pool. The roots wrap the stone
// spouts before disappearing into the same water seen from the Cuttings.
function cuttings(k,q,a) {
  const P=(x,z)=>at(q,a,x,z),U=upright(k,q,a);
  embankment(k,q,a,38,27,-4.8);
  dome(k,q,12,12,12,C.lilac,{y:-4.8,tall:.61,w:1.67});
  for(const s of S) {
    const b=P(s*13,6),h=s>0?7.3:5.1;
    k.box(b,7.11,11,-4.86,h+4.73,C.slate,a);
    k.box(b,7.68,11.64,h-.21,.61,C.lime,a);
    k.box(b,6.93,11.55,h+.4,.05,k.paint('water',C.pool),a);
    k.sheet(path(12,t=>path(5,u=>U(13*s+(2*u-1)*(2.47+.37*t),
      h+.45-(h+7)*t*t,11.79+3.3*t+.09*sin(u*7+t*6)))),k.paint('fall',C.glass));
    root(k,q,a,[[16*s,-6.38,12.43,.52],[17*s,-1.36,12.1,1.19],[16.73*s,3.46,9.66,1.48],
      [14.2*s,7.99,9.7,1.17],[10*s,10.82,9.1,.99],[6.1*s,12.4,8.48,.82],
      [3.4*s,12.8+.74*s,7,.54],[s,14.54,3,.06]],C.white);
    root(k,q,a,[[16.73*s,3.46,9.66,.87],[11*s,6.58,11,.7],[9*s,4.28,13,.51],
      [8.1*s,.11,13.54,.43],[6*s,-6.36,14,.21]],C.bark);
    for(const [x,y,z] of [[6,12.4,8.48],[10,10.66,9.1],[14,7.97,9.71]])sprays(k,P(s*x,z),y,5.49+s,a,C.lilac);
    for(const [x,z] of [[13,7.3],[16,5.2],[10.77,8.75]])banana(k,P(s*x,z),3.69+s,a+x,h+.47);
    sprays(k,P(s*4.2,10.8),7.38,5.62,a,C.lilac);
    for(const [x,y,z] of [[13,h+.47,9],[6,-4.79,12.1],[3,-6.34,21]])lily(k,P(s*x,z),y,2.67,C.pearl);
    lantern(k,P(4*s,12),-4.8,4.2,C.lilac);
    k.mist(P(13*s,15),-6.28,4.18,3.54);
  }
  screen(k,P(0,0),a,22,10,4,C.lilac,-4.78);
  backlight(k,P(0,-.7),a,21.8,-4.78,9.93,0xab93fc);
  k.drum(q,3.02,14.13,1.21,C.copper,24,.47);
  finial(k,q,15.22,3.24);
}

export function beyond(k,p,s) {
  // Keep a strip of open water visible past the end rail on both arms.
  // Unlike the arches on this terrace the far bank has no walking deck.
  const a=PI/2+s*.448;
  layer(k,'surrounds',()=>{
    if(s<0)hothouse(k,at(p,a,0,-66),a);
    else cuttings(k,at(p,a,0,-57),a);
  });
}
