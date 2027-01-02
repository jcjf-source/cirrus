// The side galleries grow up the existing piers. Keep the spaces below
// the fanlights open, including the bays between the two mirrors.
import { at, hoop } from '../../hours/kit.js';
import { C, S, root, sprays } from '../flora.js';
import { golden, leaflet } from './leaves.js';
import { loop, path, stud, upright } from './metalwork.js';

const {PI,cos,sin}=Math;

// Plants take hold in the joint between the shoe and its upper course.
function floweringJoint(k,p,y,r,a,c) {
  for(let j=0;j<7;j++){
    const angle=a+j*.44-1.32,b=at(p,angle,r),side=angle+.44*cos(a+j);
    const tip=at(b,side,.44+.16*sin(j)),h=y+.53+.25*sin(a+4*j);
    const root=k.v(b,y),end=k.v(tip,h);
    k.tube([root,k.v(at(b,side,.24),h-.44),end],.04,k.paint('leaf',C.jade),{n:4,cap:false});
    for(let i=0;i<7;i++){
      const b=side+(i-3)*.49;
      leaflet(k,root,k.v(at(tip,b,.42+.42*cos(i*golden)),h-.38+.35*sin(i*4.26+j)),
        .49,k.paint('leaf',i%3?C.leaf:C.jade),.29,true);
    }
    if(j%3===1)continue;
    for(let i=0;i<6;i++)leaflet(k,end,k.v(at(tip,angle+i*PI/3,.29),h+.16),
      .23,k.paint('bloom',c),.116,true);
    stud(k,end,.09,k.paint('bloom',C.gold),6);
  }
}

// A pair of trained white trunks escapes the last row of slats.
// Shorter tendrils come down to the cornice in the gallery behind.
export function lilacWalk(k,p) {
  for(const s of S) {
    const q=at(p,0,16*s,12);
    const point=(x,z)=>at(q,0,-s*x,z);
    const branch=(points,c=C.white)=>root(k,q,0,points.map(([x,...b])=>[-s*x,...b]),c);
    for(const z of [-5,-15,-25]) {
      const mid=point(0,z);
      hoop(k,mid,7.21,5.22,.48,1.12,C.bronze,PI/2,-90,90,20);
      hoop(k,mid,7.21,5.08,.092,1.23,C.brass,PI/2,-90,90,20);
      for(const e of S){
        const b=point(0,z+e*2.5);
        hoop(k,b,7.21,2.58,.18,.37,C.iron,PI/2,-90,90,16);
      }
      hoop(k,mid,10.35,1.23,.154,.48,C.copper,PI/2,0,360,26);
      k.drum(mid,.102,7.16,4.97,C.bronze,8);
      k.drum(mid,.231,6.74,.57,C.brass,8,.32);
      stud(k,k.v(mid,6.61),.26,k.paint('glow',C.lilac,.76));
      stud(k,k.v(mid,10.35),.572,k.paint('glass',C.lilac,1.43),12);
    }
    branch([[.74,1.84,-.51,.27],[.89,3.02,-.53,.48],[.34,4.84,-.94,.68],
      [.98,6.43,-.76,.73],[1.32,7.52,.09,.62],[.77,9.17,.73,.48],
      [.22,11.35,.92,.49],[.97,12.53,.63,.35],[3.72,14.95,.37,.23],
      [6.27,16.67,.29,.079]]);
    branch([[.67,2.14,.83,.15],[1,3.11,.41,.33],[.9,4.96,-.42,.42],
      [.98,6.43,-.76,.46],[1.59,7.33,-1.41,.41],[3.03,8.78,-1.21,.38],
      [4.16,9.74,-.51,.23],[6.38,11.81,.06,.126],[7.67,13.52,.17,.043]],C.bark);
    branch([[.98,6.43,-.76,.33],[.56,7.75,-1.81,.49],[.32,8.81,-3.73,.42],
      [.43,10.63,-5.48,.37],[.58,11.73,-8.19,.22],[.76,11.73,-10.41,.06]]);
    branch([[.89,3.02,-.53,.28],[.87,4.14,-1.07,.26],[.38,5.82,-1.12,.19],
      [.65,6.59,-1.71,.18],[.98,7.36,-3.26,.128],[.78,6.53,-3.73,.032]],C.bark);
    branch([[.89,3.02,-.53,.27],[.95,2.48,-.97,.22],[.67,1.84,-1.09,.15],
      [.29,1.21,-1.04,.11],[.32,.53,-1.04,.044],[.74,.19,-1.13,.018]]);
    branch([[3.03,8.78,-1.21,.19],[4.24,9.17,-1.41,.21],[5.81,9.24,-.97,.18],
      [6.73,10.09,-.61,.081],[6.84,11.15,-.24,.022]]);
    for(const [x,y,z,l,a] of [[3.29,9.06,-1.13,4.69+.52*s,0],[.44,9.38,-4.29,4.1,PI/2],
      [6.23,11.64,.05,3.63-.54*s,.14],[.39,12.32,-14.94,5.13-.95*s,PI/2]])
      sprays(k,point(x,z),y,l,a,C.lilac);
    sprays(k,point(7.42,.13),13.16,2.29+.25*s,PI*.32,C.leaf);
    for(const z of [-10,-20])floweringJoint(k,point(0,z),.716,.92,s<0?.36:PI-.35,C.lilac);
    k.lustre(point(2.71,-1.99),6.12,7.81,C.lilac,1.27);
  }
}

// Each fan of amber glass brings its mullions to a single convex lens.
// A slender ring of clear glass separates the lens from the radial panes.
function sunburst(k,p,r) {
  const a=PI/2,y=13.5-r-.63*1.65,U=upright(k,p,a,y);
  const rise=1.49;
  const centre=(t,R,z=0)=>U(R*sin(t),rise+R*cos(t),z);
  const edge=(t,R=r-.22)=>U(R*sin(t),R*cos(t));
  const bronze=k.coat(C.copper),brass=k.coat(C.brass);
  hoop(k,p,y,r-.147,.173,.84,C.brass,a,-90,90,28);
  hoop(k,p,y+rise,1.38,.21,.48,C.copper,a,0,360,28);
  hoop(k,p,y+rise,1.23,.068,.55,C.brass,a,0,360,28);
  hoop(k,p,y+rise,1.07,.121,.44,C.bronze,a,0,360,28);
  for(let j=-6;j<6;j++) {
    const t=u=>(j+u)*PI/12;
    const panel=path(4,u=>[centre(t(u),1.317),edge(t(u))]);
    k.sheet(panel,k.paint('glass',j%2?C.amber:C.honey,1.23),{tone:(u,v)=>1.34-.53*v});
    k.tube(panel[0],.093,bronze,{n:6});
    k.tube(path(8,u=>edge(t(u),r-.22-.494*sin(PI*u))),.061,brass,{n:5});
  }
  k.tube([centre(PI/2,1.317),edge(PI/2)],.093,bronze,{n:6});
  for(const s of S) {
    k.sheet(path(5,f=>loop(24,t=>centre(t,.034+.981*f,s*(.27-.26*f*f)))),
      k.paint('glass',C.honey,1.7),{around:true});
    k.tube([U(0,r-.26,s*.32),U(0,rise+1.34,s*.24)],.051,brass,{n:5});
  }
  stud(k,U(0,rise),.575,k.paint('glow',C.amber,1.31),14);
  k.lustre(p,y+rise,5.94,C.honey,.86);
}

export function amberLight(k,p) {
  const r=31/6;
  for(const s of S){
    const q=at(p,0,s*19.5);
    for(const j of [-2,0,2])sunburst(k,at(q,0,0,j*r),r);
    for(const z of [-r,r]) {
      const b=at(q,0,0,z),U=upright(k,b);
      floweringJoint(k,b,.53,.69,s<0?.37:PI+.14,C.cream);
      for(const y of [2.86,6.88]){
        k.drum(b,.81,y,.238,C.copper,16);
        k.drum(b,.87,y+.21,.094,C.brass,16);
      }
      for(const e of S) {
        k.tube(path(14,t=>U(.686*cos(PI*t)*e,3+4*t,.686*sin(PI*t)*e)),
          .084,k.coat(C.brass),{n:6});
      }
    }
  }
}

// Two light, open ribs lean from the northern screen to the back of the
// petal plinths. The ties between them run high above the camera.
export function trestle(k,p) {
  const ribs=[];
  for(const s of S){
    const x0=-4.75+8*s,x1=9*s,y=11.64,q=at(p,0,x1,19.13);
    const rib=(t,u=0,v=0)=>[x0+(x1-x0)*(.5-.5*cos(t))+.93*u,
        y+1.45*(.5+.5*cos(t))+(12.76+v)*sin(t),.065-(19.065+v)*cos(t)];
    const U=upright(k,p),pt=(...args)=>U(...rib(...args));
    ribs.push(t=>pt(t,-s));
    k.drum(q,.57,.82,y-.8,C.iron,12,.41);
    for(const h of [1.14,6.12,10.21,y-.34]){
      k.drum(q,.77,h,.28,C.bronze,12);
      k.drum(q,.81,h+.24,.092,C.brass,12);
    }
    k.box(q,2.36,1.17,y-.26,.34,C.copper);
    for(const e of S){
      k.tube(path(36,t=>pt(PI*t,e)),.182,k.coat(C.iron),{n:7});
      k.tube(path(36,t=>pt(PI*t,e,-.183)),.061,k.coat(C.brass),{n:5});
    }
    for(let j=0;j<18;j++) {
      const edge=(t,u)=>pt((t+j)*PI/18,u);
      k.sheet(path(3,t=>[edge(t,-1),edge(t,1)]),k.paint('glass',j%3?C.ice:C.honey));
      k.tube([edge(0,-1),edge(0,1)],.102,k.coat(C.copper),{n:5});
      k.tube(path(9,t=>edge(t,(j%2?1:-1)*(.273+.72*sin(t*PI)))),.069,k.coat(C.brass),{n:5});
    }
    const limb=(points,c=C.white)=>root(k,q,0,points.map(([x,...b])=>[s*x,...b]),c);
    limb([[1.99,.78,-.61,.173],[.8,1.34,-.62,.44],[-.37,2.81,-.55,.71],
      [.14,4.81,.63,.6],[.74,6.67,-.36,.61],[.14,7.72,-.61,.53],
      [-.84,9.59,-.58,.52],[-.37,11.63,-.79,.48],[.23,13.41,-1.18,.32]]);
    limb([[-1.91,.79,-.73,.18],[-.83,1.42,-.6,.374],[-.37,2.81,-.55,.43],
      [.11,3.83,-.84,.32],[.76,5.21,-1.23,.18],[.74,6.67,-.36,.128]],C.bark);
    limb([[.74,6.67,-.36,.38],[-.51,7.14,-1.13,.43],[-2.21,8.56,-1.69,.34],
      [-3.46,8.76,-1.96,.16],[-4.13,8.52,-2.65,.042]]);
    root(k,p,0,path(12,t=>[...rib(PI-.116-1.34*t,.51*sin(15*t),-.89*cos(12*t)),.38-.33*t]),C.bark);
    const pier=at(p,0,x0,-19);
    // The last support lands on the end of the screen. Fold its roots
    // in towards the glass and cantilever the outer rail on a brass shoe.
    k.box(pier,2.73,1.47,13,.29,C.copper);
    k.box(pier,2.84,1.56,13.27,.13,C.brass);
    const clasp=(t,u,v,r)=>{
      const [x,h,z]=rib(t,u,v);
      return [x-x0,h,z+19,r];
    };
    root(k,pier,0,[[s>0?.41:1.73,1.12,.49,.16],[.31,1.97,.48,.538],[-.47,4.88,.41,.42],
      [.62,7.41,.38,.61],[.19,9.33,-.26,.56],[-.34,12.84,.14,.57],
      [.34,15.46,.88,.47],clasp(.37,.98,-.51,.32),clasp(.59,.8,-.37,.235),
      clasp(.77,.41,-.06,.19),clasp(.96,-.36,.16,.057),clasp(1.08,-.91,0,.018)],C.white);
    root(k,pier,0,[[-2.31,1.08,.48,.13],[-1.62,1.24,.59,.24],[.31,1.97,.48,.32],
      [.58,4.14,.53,.233],[-.36,5.96,.71,.14],[.19,7.73,.82,.05]],C.bark);
    for(const x of [-2,s>0?-4.61:2])floweringJoint(k,at(pier,0,x,.18),1.16,.51,-PI/2,C.cream);
    sprays(k,at(q,0,-s*2.36,-1.73),8.54,3.68+.66*s,.13,C.cream);
    sprays(k,at(p,0,x0,-18.45),12.96,5.62-.74*s,.31,C.leaf);
    const [x,h,z]=rib(.57,.8,-.37);
    sprays(k,at(p,0,x,z),h,4.07+.45*s,PI*.36,C.cream);
  }
  for(const i of [4,9,14])k.tube(ribs.map(f=>f(i*PI/18)),.178,k.coat(C.bronze),{n:8});
}
