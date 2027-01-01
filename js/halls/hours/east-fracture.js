// Missing Bay Alley. The damaged end of each arch breaks across its
// thickness, exposing the core between two faces of dressed stone.
import { H, at, rad, solid, rod, hoop } from './kit.js';
import { arc, axes } from './east-frame.js';

const east=rad(90);

function shatteredTip(k,p,s){
  const t=axes(p,east);
  const point=(a,b,d)=>{
    const [x,z]=t(s*(6-b)*Math.sin(rad(a)),d);
    return [x,k.y+5.42+(3.9-b)*Math.cos(rad(a)),z];
  };
  // Successive radial beds terminate at different points in the span.
  // Jitter across the fracture too so it reads from the bridge side.
  const depths=[-.934,-.684,-.193,.305,.652,.937];
  const split=s>0?[
    [23,19,28,21,23,29],[16,27,21,15,24,19],[25,22,29,24,21,28],
    [27,31,25,28,19,22],[21,26,32,25,32,26],
  ]:[
    [32,26,31,27,19,26],[27,19,24,15,23,18],[21,25,14,21,16,24],
    [16,21,19,28,25,28],[23,16,23,18,28,21],
  ];
  const beds=[-.023,.164,.446,.681,.832];
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const bed=h=>{
      const q=[point(split[h][j],beds[h],depths[j]),
        point(37.52,beds[h],depths[j]),point(37.52,beds[h],depths[j+1]),
        point(split[h][j+1],beds[h],depths[j+1])];
      return s>0?q:q.reverse();
    };
    k.shell(bed(i+1),bed(i),i===0?H.marble:i===3?H.pale:(i+j)%2?H.stone:H.pale);
  }
  // Outer voussoirs with narrow mortar joints above the torn intrados.
  const band=(a,b,rx,ry,w,d,c,n)=>arc(k,p,east,5.42,rx,ry,w,d,c,s<0?-b:a,s<0?-a:b,n);
  band(37,90,6,3.9,.81,1.86,H.pale,8);
  band(28,90,6.14,4.04,.235,2.023,H.marble,10);
  band(34,90,5.327,3.227,.189,2.052,H.stone,8);
  band(38,90,5.251,3.151,.069,2.096,H.brass,8);
  for(let j=38;j<85;j+=9){
    const [x,y,z]=point(j,.39,0),[u,v,w]=point(j,-.125,0);
    rod(k,[x,z],[u,w],y-k.y,v-k.y,.059,H.stone,2.067);
  }
  // A riveted retaining strap has pulled away from the last intact
  // wedge. One of the hanging links remains in the eye of the strap.
  const tie=t(s*3.51,.71),bend=t(s*1.42,.737),eye=t(s*.82,.625);
  rod(k,tie,bend,7.98,8.405,.16,H.bronze,.233);
  rod(k,bend,eye,8.405,7.873,.162,H.brass,.235);
  hoop(k,eye,7.723,.224,.101,.16,H.bronze,east,0,360,12);
  const links=s>0?5:2;
  for(let j=0;j<links;j++)hoop(k,eye,7.407-.303*j,.214,.077,.088,
    j%2?H.iron:H.bronze,east+j*1.361,0,360,10);
}

function fragment(k,p,a,r,h,c){
  // A flat seat with a slanting upper break. Both rings are convex.
  const corners=[[-.48,-.08],[-.33,-.382],[.276,-.36],[.5,-.17],[.33,.333],[-.29,.313]];
  const shape=u=>corners.map(([x,z],j)=>{
    const [X,Z]=at(p,a,x*r*(1-u*.243)+u*r*.071,z*r*(1-u*.325));
    return [X,k.y+u*h*(.75+.37*x+.15*Math.cos(j*1.4)),Z];
  });
  k.shell(shape(0),shape(1),c);
  if(h>.34){
    k.record(p,r,.765*r,0,h,a,c,'fallen voussoir');
    solid(k,p,r,.765*r,a);
  }
}

// The two faces left at the break in the south colonnade share the
// same floor levels. Long ties remain let into the surviving piers.
export function breach(k,p,a,deep){
  const t=axes(p,a);
  for(const [i,y] of [7.01,11.77,16.39].entries()){
    const h=[.46,.31,.61][i],d=(deep?[2.08,1.39,2.31]:[.86,1.37,.68])[i];
    // Split each floor across the grain. One end of every stone is
    // still embedded in the old cross wall at the spring line.
    for(let j=0;j<8;j++){
      const x=(j-4)*.598;
      const lip=b=>d*(.81+.12*Math.sin(5*b+2*i)+.14*Math.cos(2*b+i));
      const slab=(u,v)=>[t(x,-.283),t(x+.597,-.283),t(x+.597,v),t(x,u)];
      const u=lip(j),v=lip(j+1);
      k.slab(slab(u,v),y,h,j%3?H.pale:H.stone,slab(u+.15*Math.cos(j),v-.14*Math.sin(j)));
      if(j<2||j>5){
        const r=.495-.173*Math.cos(2.4*j+i);
        k.box(t(x+.3,u*.45),.579,u*.84,y+h,r,H.marble,a);
        const front=u*.757;
        const shard=[[x+.02,y+h+r],[x+.585,y+h+r],[x+.559,y+h+r*1.32],
          [x+.28,y+h+r*(1.81+.43*Math.sin(j+1.2*i))],[x+.011,y+h+r*1.17]];
        k.section(t(0,front*.5),a,shard,front,H.pale);
      }
    }
    for(const s of [-1,1]){
      const step=t(1.8*s,d*.746),root=t(1.8*s,.084);
      k.box(t(1.8*s,d*.342),.26,d*.89,y-.184,.19,H.bronze,a,'floor tie');
      rod(k,root,step,y-.35-d*.65,y-.152,.15,H.bronze,.191);
      k.box(root,.354,.29,y-.48-d*.65,d*.65+.33,H.iron,a);
      if(s<0&&deep){
        const tip=t(-1.8,d+.13);
        rod(k,step,tip,y-.144,y-.377,.104,H.bronze);
        rod(k,tip,t(-1.913,d+.21),y-.377,y-1.16,.103,H.bronze);
      }
    }
    if(i===2)continue;
    const top=i?16.39:11.77;
    k.box(t(0,.008),4.66,.216,y+h,top-y-h,H.stone,a);
    // Doorways are visible in the exposed section of both upper floors.
    k.box(t(0,.122),1.576,.055,y+h,2.63,H.ink,a);
    for(const s of [-1,1]){
      k.box(t(s*1.57,.277),1.51,.431,y+h,top-y-h,H.pale,a);
      k.box(t(s*.816,.476),.251,.29,y+h,2.71,H.marble,a);
    }
    k.box(t(0,.325),1.89,.37,y+h+2.62,top-y-h-2.62,H.pale,a);
    k.box(t(0,.45),2.144,.495,y+h+2.61,.263,H.stone,a);
    // Cracks start at the torn joist and fork across the limestone.
    const s=i===0?-1:1;
    for(const line of [
      [[2.21,.12],[1.69,.91],[1.78,1.19],[1.27,2.09],[1.35,2.51],[1.13,2.98]],
      [[1.78,1.19],[1.99,1.43],[2.07,1.89]],
    ]){
      for(let j=1;j<line.length;j++){
        const [x,z]=line[j-1],[X,Z]=line[j],w=.083-.011*j;
        const points=[[x-w,z],[x,z],[X,Z],[X-.86*w,Z]];
        k.section(t(0,.497),a,points.map(([u,v])=>[s*u,y+h+v]),.019,H.slate);
      }
    }
  }
  if(deep){
    // Keep the fall on the avenue side of the pier. This leaves the
    // full nine metres of the stair free even at the bend in the route.
    for(const [x,z,r,h] of [[-2.99,.35,1.55,.87],[-2.19,.97,.98,.77],[-3.46,1.43,.89,.56]]){
      fragment(k,t(x,z),x,r,h,H.marble);
    }
    for(let i=0;i<32;i++){
      const r=.078+.329*((i*7)%29)/29;
      fragment(k,t(-3.11+1.34*Math.sin(i*3.8),.75+.91*Math.cos(i*2.4)),i,r,.67*r,H.pale);
    }
  }
}

export function ruin(k,p,s){
  shatteredTip(k,p,s);
  // Fallen arch stones and splinters stop well short of the landing.
  const origin=at(p,east,4.19*s);
  for(const [i,[x,z,r,h]] of [[-.67,-.88,2.09,1.47],[.842,-.31,1.34,.88],
    [-1.894,.16,1.15,.718],[.421,-2.051,.983,.743],[-.33,.473,.741,.423]].entries()){
    const q=at(origin,0,x*s,z*s),a=rad(32*i+s*24);
    fragment(k,q,a,r,h,i%2?H.stone:H.marble);
  }
  for(let i=0;i<50;i++){
    const a=rad(137.51*i),r=.112+.351*(.5+.5*Math.cos(1.701*i))**2;
    const q=at(origin,0,3.39*Math.cos(a),s*(1.78*Math.sin(a)-.617));
    const u=.34+.66*((i*23)%47)/46;
    fragment(k,[origin[0]+(q[0]-origin[0])*u,origin[1]+(q[1]-origin[1])*u],
      a,r,r*.61,i%3?H.pale:H.stone);
  }
}
