// The boiler is out in the campanile. Its flow and return pipes run
// along the parapet of the Long House, dropping under each doorway.
import { at } from '../../hours/kit.js';
import { C,S,origin,root,sprays } from '../flora.js';
import { golden,leaflet } from './leaves.js';
import { loop,path,stud,upright } from './metalwork.js';

const {PI,sin,cos}=Math;

// The tree has enveloped the first support of the last transverse rib.
// Its crown reaches over the vent, leaving space for the fully open lid.
export function whiteOak(k,p) {
  const q=at(p,0,-25,-25);
  root(k,q,0,[[0,0,0,.94],[.23,2.72,.31,1.08],[.77,6,1,1.78],[1.88,9,1.49,2.03],
    [1.11,12.72,1.31,2.43],[2.52,16.78,.32,2.08],[5.31,19.32,1.54,1.54],
    [8.47,19.97,1.41,1.32],[12.55,22.63,1.14,1.04],[18.11,23.71,1.64,.63],
    [22.63,27.47,1.52,.14]],C.white);
  // Narrower buttress roots follow the flutes of the iron column.
  for(let j=0;j<6;j++) {
    const a=j*PI/3;
    const level=(x,h,z,r,R,t)=>[x+R*cos(a+t),h,z+R*sin(a+t),r];
    root(k,q,0,[level(0,0,0,.18,.92,0),level(.12,2.4,.26,.29,1.05,.31),
      level(.74,5.94,.95,.54,1.57,.91),level(1.88,9,1.49,.49,2.02,1.23),
      level(1.17,12.58,1.28,.4,2.29,2.01),level(2.52,16.78,.32,.23,2.13,2.73),
      level(5.31,19.32,1.54,.068,1.45,3.44)],j%2?C.bark:C.white);
  }
  const twig=(points,size,n)=>{
    root(k,q,0,points,C.bark);
    const [x,y,z]=points.at(-1),b=at(q,0,x,z);
    for(let j=0;j<n;j++){
      const t=j*golden+y,r=size*(.56+.44*cos(3.84*j)**2);
      const tip=at(b,t,r),h=y+size*(.14+.34*sin(j));
      leaflet(k,k.v(b,y),k.v(tip,h),size*.59,k.paint('leaf',j%2?0x415b43:0x7b8e55),size*.27,true);
      for(let i=0;i<5;i++){
        const u=t+i*1.37,e=at(tip,u,size*(.23+.091*i));
        leaflet(k,k.v(tip,h),k.v(e,h+size*(i*.123-.11)),size*.31,
          k.paint(i%3?'bloom':'leaf',i%3?C.cream:0x33534a),size*.14,true);
      }
    }
    sprays(k,b,y,1.5*size,x*.36,C.cream);
  };
  twig([[1.86,9,1.49,1.3],[3.14,11.04,4.87,.94],[4.19,13.43,6.11,.72],
    [7.73,15.1,7.81,.55],[8.94,18.3,8.56,.21],[12.23,19.42,8.84,.06]],2.18,11);
  twig([[2.52,16.78,.32,1.2],[3.83,18.74,-3.11,.95],[7.49,20.91,-4.11,.71],
    [10.43,24.19,-6.52,.32],[13.48,24.03,-7.48,.14]],3.61,14);
  twig([[1.11,12.72,1.31,1.16],[5.84,15.27,3.38,.88],[9.57,15.87,4.09,.61],
    [12.33,17.38,2.89,.46],[15.48,17.29,3.63,.12]],2.36,11);
  twig([[5.31,19.32,1.54,1.13],[6.81,22.31,2.94,.8],[7.81,26.08,2.06,.61],
    [10.19,27.98,5.87,.34],[11.61,30.06,6.57,.09]],3.33,14);
  twig([[8.47,19.97,1.41,.98],[11.61,21.47,4.02,.77],[15.77,21.12,5.48,.45],
    [18.34,22.96,6.51,.19],[21.84,22.51,8.48,.065]],2.83,11);
  twig([[18.11,23.71,1.64,.54],[20.84,23.17,2.54,.32],[22.3,24.23,3.73,.24],
    [24.51,23.79,4.18,.078]],2.74,10);
  twig([[9.57,15.87,4.09,.46],[9.97,17.36,5.81,.26],[9.21,18.07,7.8,.05]],2.24,8);
  // The tips stop short of the three glass leaves even under full lift.
  root(k,q,0,[[5.84,15.27,3.38,.46],[8.13,14.67,3.83,.32],
    [10.61,15.11,5.33,.19],[12.16,14.19,5.39,.041]],C.white);
  k.lustre(at(q,0,4.4,3.2),10.13,8.68,C.cream,1.33);
}

// Cast-iron covers flush with the paving. Steam escaping through the
// slots carries the same warm light as the high vents.
export function grating(k,p,a,l) {
  const iron=k.paint('inlay',0x493f37);
  k.box(p,l,1.52,.009,.016,k.paint('mosaic',0x493b30),a);
  for(const s of S) {
    k.box(at(p,a,0,s*.71),l+.16,.14,.018,.022,C.copper,a);
    k.box(at(p,a,0,s*.59),l,.077,.022,.021,C.brass,a);
    k.box(at(p,a,0,s*.18),l,.073,.021,.017,C.iron,a);
  }
  const count=Math.ceil(l/.29);
  for(let j=0;j<=count;j++){
    const x=l*(j/count-.5),q=at(p,a,x);
    k.box(q,j%5?.115:.18,1.2,.027,.013,j%5?iron:C.bronze,a);
    if(!(j%5))for(const s of S)k.drum(at(q,a,0,.42*s),.061,.041,.019,C.brass,6);
  }
  for(const s of S) k.mist(at(p,a,s*l*.317),.07,1.94,.86);
}

// Walk-on crown glass reveals the amber light under the gallery. The
// panes line up with the three raised skylights across the parapet.
export function roofLight(k,p,s) {
  const U=upright(k,p),col=s<0?0xffc065:0xffe8ba;
  const iron=k.paint('inlay',0x423731);
  for(let j=0;j<4;j++){
    const z=-5+2.5*j;
    const panel=y=>path(6,t=>path(8,u=>U((u-.5)*4.64,y,z+t*2.5)));
    k.sheet(panel(.019),k.paint('glow',col),{tone:(t,u)=>.055+.122*sin(t*PI)*sin(u*PI)});
    k.sheet(panel(.025),k.paint('glass',C.cream));
    k.box(at(p,0,0,z),4.64,.142,.029,.021,iron);
    for(const e of S){
      k.box(at(p,0,e*2.32,z+1.25),.171,2.5,.023,.031,C.bronze);
      k.box(at(p,0,e*2.15,z+1.25),.132,2.5,.021,.027,iron);
      k.drum(at(p,0,e*2.31,z+.31),.074,.054,.017,C.brass,7);
      k.bar(at(p,0,e*2.14,z),at(p,0,e*1.45,z+.72),.071,.033,.014,iron);
      k.bar(at(p,0,e*2.14,z+2.5),at(p,0,e*1.45,z+1.78),.071,.033,.014,iron);
    }
  }
  for(const x of [-1.46,-.71,0,.71,1.46])k.box(at(p,0,x),x?.089:.16,10,.028,.017,iron);
  k.box(at(p,0,0,5),4.64,.142,.029,.021,iron);
  for(const e of S)k.box(at(p,0,0,e*5.14),4.83,.161,.029,.021,C.bronze);
}

export function pipes(k,L,door) {
  const p=origin(k);
  for(const side of S){
    const axis=z=>at(p,0,side*17.08,z);
    const run=(start,end)=>{
      if(end-start<2.5)return;
      const V=(z,y)=>k.v(axis(z),y), h=1.67;
      const elbow=(x,s)=>path(5,t=>V(x+s*(.57-.57*cos(t*PI/2)),h-.57+.57*sin(t*PI/2)));
      const tube=[V(start,-1),...elbow(start,1),...elbow(end,-1).reverse(),V(end,-1)];
      k.tube(tube,.361,k.paint('metal',0xb56438),{n:12});
      for(let j=start+1;j<=end-1;j+=4.6) {
        k.spindle(V(j-.14,h),V(j+.14,h),[[.382,0],[.46,.16],[.46,.84],[.382,1]],k.coat(C.brass));
        k.box(axis(j),.34,.21,.92,.59,C.iron);
      }
    };
    let start;
    for(let z=-L/2;z<=L/2;z++) {
      if(!door(axis(z))&&z<L/2) start??=z;
      else if(start!==undefined) {
        run(start,z-1);
        start=undefined;
      }
    }
  }
}

// A pair of cast risers, a porcelain pressure dial and a wheel valve.
// The front of each face points into the walk, even in the two end bays.
export function regulator(k,q,a,j) {
  const U=(x,y,z=0)=>k.v(at(q,a,x,z),y);
  const iron=k.coat(C.iron),gold=k.coat(C.brass),brass=k.paint('metal',0xaa5d32);
  for(const s of S){
    const p=at(q,a,s*.73);
    k.lathe(p,1,[[.56,0],[.56,.14],[.341,.29],[.341,3.1],[.36,3.41]],brass,{n:12});
    for(const y of [1.52,2.58,4.11])k.drum(p,.433,y,.19,C.brass,12);
  }
  k.tube([U(-.73,4.39),U(-.64,4.63),U(-.43,4.73),U(.43,4.73),U(.64,4.63),U(.73,4.39)],
    .35,brass,{n:10});
  k.tube([U(0,4.77),U(0,5.4)],.14,gold,{n:8});
  gauge(k,U,j);
  k.tube([U(-.73,3.26),U(.73,3.26)],.21,iron,{n:9});
  k.tube([U(0,3.26),U(0,3.26,.89)],.17,gold);
  const wheel=theta=>U(.76*cos(theta),3.26+.76*sin(theta),.79);
  k.tube(loop(22,wheel),.086,k.paint('metal',0xba462c),{closed:true});
  for(let i=0;i<5;i++)k.tube([U(0,3.26,.67),wheel(i*2*PI/5)],.054,gold,{n:5});
  k.mist(at(q,a,.66,1.8),.12,1.22,.44);
  k.mist(at(q,a,-1.2,3.6),.04,1.53,.32);
}

export function pressure(k,p,a) {
  const U=upright(k,at(p,a,0,1.47),a);
  for(const s of S){
    k.tube([U(s*1.4,4.41,-1.43),U(s*1.4,4.41,-.19),U(s*1.22,4.41),
      U(s*.21,4.41),U(0,4.41)],.146,k.coat(C.copper),{n:8});
    k.tube([U(s*.66,4.41),U(s*.85,4.41)],.199,k.coat(C.brass),{n:8});
  }
  k.tube([U(0,4.41),U(0,5.33)],.146,k.coat(C.copper),{n:8});
  gauge(k,U,Math.round(p[0]+p[1]));
}

function gauge(k,U,j) {
  const iron=k.coat(C.iron),gold=k.coat(C.brass),brass=k.paint('metal',0xaa5d32);
  const dial=(t,r,z)=>U(sin(t)*r,5.77+cos(t)*r,z);
  k.spindle(U(0,5.77,-.22),U(0,5.77,.264),[[.64,0],[.756,.14],[.75,.9],[.691,1],[.611,1]],gold,{n:24});
  k.tube([U(0,5.77,-.22),U(0,5.77,.231)],.65,k.paint('stone',0xffedc5,1.18),{n:24});
  for(let i=-9;i<=9;i++) {
    const mark=r=>dial(i*.243,r,.242);
    k.tube([mark(.421+(i%3?.061:0)),mark(.579)],.023,i>6?brass:iron,{n:4,cap:false});
  }
  const t=j%3===0?1.25:-.65;
  k.tube([dial(t,-.151,.25),dial(t,.472,.25)],u=>.052-.036*u,iron,{n:5});
  stud(k,dial(0,0,.27),.08,brass);
}
