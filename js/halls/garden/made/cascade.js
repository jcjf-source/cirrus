// Water runs over the lip towards local +z. A stream leaving a horizontal
// sill travels a distance proportional to the square root of its drop.
import { at } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, root, sprays } from '../flora.js';
import { path, upright } from './metalwork.js';

const {PI, sin, cos, min, max, ceil, sqrt}=Math;

export function spillway(k,p,a,high,low,width,run,rough=false) {
  const U=upright(k,p,a),drop=high-low,seed=pick(...p,high);
  const colour=k.paint('fall',C.ice),thick=rough?.48:.083;
  const n=max(6,ceil(width*2.4)),m=rough?14:8;
  // The meniscus rolls over the top. Long drops thin, break into
  // smaller strands and spread again just before hitting the water.
  const spout=(u,t,extra=0)=>{
    const side=2*u-1, groove=sin(19*u+seed*4)+.48*cos(36*u+3*t);
    const flare=rough?.073*t*(.7*sin(19*u+seed*9)+.43*cos(t*11+side)):0;
    const x=side*width*(.5-.066*sin(t*PI)+.051*t*t+flare);
    const z=run*t+thick*t*(.87*groove+extra);
    return U(x,high+.035-drop*t*t+thick*.281*groove*(1-t),z);
  };
  k.sheet(path(m,t=>path(n,u=>spout(u,t))),colour,{both:true});
  if(rough) {
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,s=pick(seed,j);
      const d=.46+s*2.92;
      const ribbon=path(m,t=>spout(u+.038*t*sin(t*8+j),t,d));
      k.tube(ribbon,t=>.019+(.043+.117*s)*(1-t*.61),colour,{n:4,cap:false});
    }
  }
  for(const s of S){
    const x=at(p,a,s*width*.28,run);
    if(rough)k.mist(at(x,a,0,1.4),low-.14,min(width*.77,4.2),min(drop*.37,6.37));
    const R=min(width*.35,run*.91);
    for(let i=0;i<2;i++){
      const r=R*(.69+.46*i);
      const ring=path(16,t=>{
        const b=(1.06*t-.02)*PI;
        return [r,r+.027+.015*i].map(d=>k.v(at(x,a,1.44*d*cos(b),d*sin(b)),low+.043+.009*i));
      });
      k.sheet(ring,colour);
    }
  }
  const spray=rough?ceil(width*3.2):8;
  for(let j=0;j<spray;j++){
    const r=pick(j,seed),u=(j+.5)/spray;
    const size=min(sqrt(drop)*.44,width*.44);
    const bow=path(6,t=>U(width*(u-.5)+size*t*cos(11*j)*.6,
      low+size*(.29+.59*r)*4*t*(1-t),run+size*t*(.32+.95*pick(j,high))));
    k.tube(bow,t=>min(.082,.063*size)*(1.05-.72*t),colour,{n:4,cap:false});
  }
}

// A twisted trunk binds the masonry. Its feet spread across the pool,
// fork at the lip and turn into the water. All lengths follow the wet
// side of the wall, including the little feeders.
export function waterRoot(k,p,a,h,y,length,size=1,crown=0) {
  const seed=pick(...p,h),hand=seed>.5?1:-1;
  const lean=pick(...p,length)*3.7-1.85, twist=pick(h,...p);
  const pos=([x,v,z,r])=>[hand*(x*size+lean*sin(v*PI)),y+(h-y)*v,z*length,r*size];
  // The crown comes up behind the panes, follows the shoulder of
  // the glazing, then folds round the front of the capital.
  const crest=crown?[
    [hand*size*(4+twist),h-1.46,-crown*1.92,.16*size],
    [hand*size*2.4,h+.66*crown,-crown*1.78,.52*size],
    [hand*size*(1.7+twist),h+crown+.21,-crown,.63*size],
    [hand*size*.61,h+.76*crown,-.27*crown,.81*size],
    [-hand*size*.13,h+.47*crown,.38,.87*size],
  ]:[[-hand*1.41,h-1.24,-2.83,.32],[.28,h+.76,-1.32,.93*size]];
  const limb=(pts,c=C.bark)=>root(k,p,a,pts.map(pos),c);
  const stock=[[0,1,.13,.92],[-.61,.82,.19,.94],[.53,.63,.158,.88],[.37,.42,.21,.76],
    [1.37,.26,.28,.59],[2.16,.19,.52,.49],[1.39,.097,.7,.39],[2.78,.046,.94,.18],[3.06,-.067,1,.073]];
  root(k,p,a,crest.concat(stock.map(pos)),C.white);
  limb([[-.33,.93,.136,.61],[.48,.81,.191,.64],[1.07,.61,.197,.49],[.02,.41,.293,.41],
    [-.91,.26,.34,.39],[-2.69,.16,.41,.33],[-3.39,.091,.57,.29],[-3.1,-.062,.68,.062]]);
  limb([[.46,.49,.201,.61],[1.11,.38,.16,.47],[2.36,.31,.21,.36],
    [3.33,.22,.17,.28],[4.09,.126,.28,.2],[5.92,-.069,.34,.058]]);
  // Two thinner, darker strands wind around the same stock.
  for(const s of S) {
    const line=[];
    for(let j=0;j<13;j++){
      const i=j>>1,[x,v,z,r]=stock[i],next=stock[i+1];
      const b=1.13*j+twist*PI,d=.93*r*s*size;
      const [X,Y,Z]=pos([x,v,z,r].map((u,m)=>j%2?(u+next[m])*.5:u));
      line.push([X+d*cos(b),Y+.17*d*sin(b),Z+d*sin(b),size*(.242-.016*j)]);
    }
    root(k,p,a,line,s<0?C.shadow:C.white);
  }
  if(crown) {
    const [x,H,z]=crest[3];
    root(k,p,a,[[x,H,z,.47],[hand*1.28,h+.63,.49,.42],[hand*(2.28+twist),h-.71,.82,.32],
      [hand*3.76,h-1.07,.84,.19],[hand*5.2,h-2.31,.49,.071]],C.bark);
    sprays(k,at(p,a,hand*3.71,.84),h-1,2.92+1.19*twist,a,seed<.5?C.leaf:C.lilac);
  }
  limb([[1.18,.267,.29,.45],[-.39,.18,.41,.31],[-.53,.079,.54,.18],[.28,-.059,.63,.082]],C.shadow);
  for(let j=0;j<5;j++) {
    const v=pick(j,seed),s=j%2?-1:1,x=s<0?-2.71:1.56;
    const z=s<0?.411:.69;
    limb([[x,s<0?.162:.102,z,.21],[x+.61*sin(j),.107,z+.11,.136],
      [x+s*(.61+2*v),.037,z+.18,.1],[x+s*(.42+2.34*v),-.07,z+.22,.022]],j%2?C.white:C.bark);
  }
}
