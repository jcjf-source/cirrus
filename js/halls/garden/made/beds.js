// The abandoned beds. Everything lying in the path is below ankle height.
// The spent cases still have the footprints of the survey's plinths.
import { at,polar } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C,S,origin } from '../flora.js';
import { blade,golden } from './leaves.js';
import { path,loop } from './metalwork.js';

const {sin,cos,PI,abs}=Math;
const peat=k=>k.paint('soil',0x463329);

function sprout(k,p,y,a,r) {
  const V=t=>k.v(at(p,a,r*.157*sin(5*t),r*.17*t),y+r*1.73*t);
  k.tube(path(12,V),t=>r*(.067-.039*t),k.paint('bark',0x5a8754));
  for(let i=0;i<6;i++) {
    const [x,h,z]=V(.26+i*.145),b=a+i*golden;
    blade(k,[x,z],b,h-k.y,r*(1.16-i*.128),r*(.51-i*.032),r*(.27+i*.049),
      k.paint('leaf',i<2?0x30614a:i<4?0x719344:0xc7cc69),{bow:.31*r,cup:.39,cols:4,rows:8});
  }
  const [x,h,z]=V(1);
  k.lustre([x,z],h-k.y,r*1.83,0xcbd879,.77);
}

// The two entrances replace two of the hexagon's six ledges. The two
// narrow ends each take a pair of trays so that there are still six.
export function trays(k,p,a,j) {
  const w=j%2?3.96:1.86;
  for(const t of j%2?[0]:S){
    const q=at(p,a,1.025*t);
    k.box(q,w,2.09,1.1,.34,C.copper,a);
    k.box(q,w-.097,2.001,1.44,.095,C.iron,a);
    k.box(q,w-.233,1.83,1.535,.041,peat(k),a);
    for(const s of S){
      k.box(at(q,a,s*(w-.134)/2),.127,2.07,1.444,.21,C.bronze,a);
      k.box(at(q,a,0,s*.972),w-.24,.129,1.444,.21,C.brass,a);
    }
    if(j===1)sprout(k,q,1.57,a-.64,1.49);
    else for(let i=-2;i<=2;i++)
      k.box(at(q,a,0,i*.322),w-.47,.052,1.575,.018,k.paint('soil',0x251e1b),a);
    k.box(at(q,a,0,1.057),.713,.04,1.177,.185,C.lime,a);
  }
}

function clod(k,q,y,r,j) {
  k.lump(k.v(q,y),[r,.065+.042*pick(j),r*.72],j,
    k.paint('soil',j%5?0x604738:0x9f7151),{detail:0,a:j*golden,rough:.15});
}

export function pit(k) {
  const p=origin(k);
  k.drum(p,8.61,.005,.04,peat(k),72);
  // One broken key in the rim, dark earth spilling out across the flagstones.
  for(let j=0;j<32;j++) {
    const t=j*11.25;
    if(j===15)continue;
    k.ring(p,9.12,.63,.004,j===14?.129:.101,C.lime,t,t+10.99,5);
    k.ring(p,8.526,.118,.007,.09,C.copper,t,t+10.99,5);
  }
  for(let j=0;j<138;j++) {
    const u=pick(j,3),v=pick(j,4),t=pick(j,6);
    const q=j>92 ? polar(p,8+5*u,174+21*(t-.5)) : polar(p,1.77+6.7*u,360*t);
    clod(k,q,j>92?.015:.055,.074+.33*v,j);
  }
  // A hollow, torn-out root ball, with bleached fibres caught in the mud.
  const rim=loop(64,t=>k.v(at(p,t,2.58+.37*sin(5*t)+.21*cos(13*t)),.071));
  for(let j=0;j<rim.length;j++)
    k.polygon([k.v(p,.054),rim[(j+1)%rim.length],rim[j]],k.paint('soil',0x211c19));
  for(let i=0;i<9;i++){
    const a=i*golden;
    const U=t=>k.v(at(p,a,2.14+(i%2?4.31:2.87)*t,.16*sin(10*t+i)+.48*t*t),.083+.022*sin(5*t));
    k.tube(path(14,U),t=>.085-.079*t,k.paint('bark',i%3?0xc4b090:0x816043),{n:6});
  }
}

// The walking surface is planed along the grain of a single pale root.
// Run the flutes out over the sides and under the water.
export function back(k) {
  const p=origin(k),wood=k.paint('bark',0xb5a087);
  const rows=path(52,u=>path(54,v=>{
    const x=u*104-52, z=(v-.5)*24, edge=abs(z)/12;
    const wave=sin(x*.34+z)+.44*cos(x*.86+z*1.3);
    const h=.037+edge*edge*.022*wave;
    return k.v(at(p,0,x,z),h);
  }));
  k.sheet(rows,wood,{flip:true,uv:(i,j)=>[i*.49,j*.238+.124*sin(i*.21+j*.36)],
    tone:(u,v)=>.78+.29*sin(v*PI)+.062*cos(77*v+6*u)});
  for(const s of S) {
    const side=path(46,u=>path(14,t=>{
      const x=104*u-52,z=12+sin(t*PI)*1.24+.237*cos(12*u+19*t);
      return k.v(at(p,0,x,z*s),.02-t*3.49);
    }));
    k.sheet(side,wood,{flip:s>0,along:true});
    for(let j=0;j<13;j++) {
      const line=path(58,t=>{
        const x=t*102-51,z=(j+.47)*.884+.243*sin(j+11*t)+.116*cos(j*.96+27*t);
        return k.v(at(p,0,x,z*s),.053+.017*abs(z)/12);
      });
      k.tube(line,t=>.012+.038*sin(t*PI)**2,k.paint('bark',j%3?0x876340:0xe6d8b9),{n:5,wide:1.64,up:[0,1,0]});
    }
  }
}

export function furrow(k) {
  const p=origin(k);
  k.box(p,6.18,66,.012,.031,peat(k));
  for(const s of S) {
    k.box(at(p,0,3.147*s),.33,66,.009,.091,C.bronze);
    k.box(at(p,0,0,33*s),6.614,.32,.009,.091,C.copper);
  }
  for(let j=0;j<85;j++){
    const q=at(p,0,(pick(j,2)-.5)*5.64,(pick(j,3)-.5)*65.1);
    clod(k,q,.047,.057+pick(j,4)*.13,j);
  }
  sprout(k,at(p,0,.964,-9),.041,.39,1.63);
}
