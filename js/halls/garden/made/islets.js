// A few small gardens hang beyond the last trees. Keep the glass whole,
// and keep the silhouettes of the large instruments legible from below.
import { at, len } from '../../hours/kit.js';
import { skirts } from '../../realms/siting.js';
import { C, S } from '../flora.js';
import { golden, leaflet } from './leaves.js';
import { loop, path, upright } from './metalwork.js';

const { abs, cos, sin, PI, hypot } = Math;

const aspect={
  'two-shadows':17, 'the-hothouse':41, 'keep-it-dark':66, 'the-sun-trap':24,
  'the-cuttings':54, 'high-water':11, 'grafting-beds':82, 'the-sundial':28,
  'the-citadel':47, 'the-warrant':94, 'three-signs':79,
};

function sites(lay,{hall,p,half,deep,beside,taken,outlook},turn) {
  const choices=skirts(lay,{count:19,turn,clear:96});
  const view=(room,q)=>at([0,0],room.focus.yaw,q[0]-room.x,q[1]-room.z);
  const split=lay.P.find(r=>r.id==='garden-split');
  const vacant=q=>{
    if(len(q,p)<hypot(half,deep)+35||beside.some(v=>len(v,q)<51)||taken.some(v=>len(v,q)<53))return false;
    const [u,v]=view(hall,q);
    if(v<0&&abs(u)<36-v*.75)return false;
    if(outlook){
      const [x,z]=view(outlook,q);
      if(z<0&&abs(x)<23-z*.65)return false;
    }
    if(split&&q[0]>split.x&&abs(q[1]-split.z)<q[0]-split.x+34)return false;
    return true;
  };
  // Prefer open views from approaches. Keep the islands apart, even
  // when a long wall offers several neighbouring sites in the same gap.
  const seen=q=>lay.P.reduce((n,room)=>{
    if(!room.focus||room===hall)return n;
    const [u,v]=view(room,q),d=hypot(u,v);
    if(v>=0||abs(u)>-.83*v||d>214)return n;
    return n+(214-d)/100;
  },0);
  const open=choices.filter(({p})=>vacant(p)).map(s=>({...s,score:seen(s.p)}));
  const chosen=[];
  for(const spot of open.sort((a,b)=>b.score-a.score)){
    if(chosen.every(v=>len(v.p,spot.p)>143))chosen.push(spot);
    if(chosen.length===4)break;
  }
  return chosen;
}

// Each facet runs from the shallow grass ledge to a different depth at
// the break in the rock. Long pale roots trail below the last stone.
function crag(k,p,y,r,a,seed) {
  const U=upright(k,p,a,y,r),n=r>6?13:7;
  const section=(w,h,jitter)=>loop(n,(t,j)=>{
    const b=sin(j*4.26+seed),d=w*(1+.117*b+(.062+jitter*.6)*sin(j*1.4+seed));
    return U(d*cos(t)+h*.167,h+jitter*b,d*.87*sin(t)-.084*h);
  });
  const top=section(1,0,0),edge=section(.983,-.214,.09);
  const waist=section(.656,-.682,.193),foot=section(.247,-1.32,.311);
  const bottom=U(-.246+.37*cos(seed),-1.94+.26*sin(seed),.17);
  const turf=k.paint('leaf',0x617057),centre=U(0,0);
  for(let j=0;j<n;j++){
    const l=(j+1)%n;
    k.polygon([top[j],centre,top[l]],turf);
    for(const [m,b,c] of [[top,edge,C.stone],[edge,waist,C.base],[waist,foot,C.slate]]){
      const tone=.69+.27*sin(7*j+seed);
      k.polygon([m[j],m[l],b[l]],k.coat(c),tone);
      k.polygon([m[j],b[l],b[j]],k.coat(c),tone*.83);
    }
    k.polygon([foot[j],foot[l],bottom],k.coat(C.ink),.77);
    // Narrow splinters of rock project unevenly below the shelf.
    if(j%3===1) {
      const t=j*PI*2/n,f=.53+.127*sin(4*j+seed);
      const tip=U(f*cos(t)-.19,-1.27-.46*cos(seed+j*2.17),f*sin(t));
      k.spindle(waist[j],tip,[[.191*r,0],[.206*r,.24],[.14*r,.38],[.018*r,1],[0,1]],
        k.coat(C.slate),{n:5});
    }
  }
  if(r<6)return;
  for(let j=0;j<8;j++){
    const t=j*.805+seed;
    const b=at(p,t+a,r*(.74+.066*cos(t)));
    const h=r*(.063+.07*sin(4*t)**2);
    k.lathe(b,y,[[.134*r,-.018*r],[.153*r,.23*h],[.11*r,h],[0,1.12*h]],
      k.paint('leaf',j%3?0x486052:0x729268),{n:6});
  }
  for(let j=0;j<5;j++){
    const t=.41+1.27*j,T=upright(k,p,a+t,y,r);
    const vine=[T(.26,.034),T(.77,.018,.11),T(.94,-.037,.17),
      T(.99,-.367,.26),T(.83,-.62,.25),T(.73,-1.01,.08),
      T(.77,-1.3-.41*sin(t*2),-.114),T(.61,-1.72-.53*sin(t*2),-.08)];
    k.tube(vine,u=>r*(.076-.068*u),k.coat(j%2?C.bark:C.shadow),{n:5});
  }
}

// A small open belvedere with an octagonal drum, or a glass cold frame
// with a tall, narrow roof. Both sit on a single piece of coping stone.
function shelter(k,p,a,y,r,kind) {
  const h=r*(kind?1.04:.82),w=r*(kind?.83:1.06);
  const B=(x,z)=>at(p,a,x*w,z*w),U=upright(k,p,a,y,w);
  k.box(p,1.25*w,1.05*w,y,.106*w,C.lime,a);
  k.box(p,1.16*w,.99*w,y+h-.07*w,.079*w,C.stone,a);
  k.box(p,1.21*w,1.05*w,y+h,.056*w,C.lime,a);
  for(const s of S){
    for(const e of S){
      const b=B(s*.464,e*.39);
      k.box(b,w*.136,w*.135,y+.1*w,h-.17*w,C.lime,a);
      k.box(b,w*.181,w*.176,y+h-.166*w,w*.105,C.stone,a);
    }
    if(!kind)k.box(B(s*.464,0),w*.11,w*.121,y+.1*w,h-.17*w,C.base,a);
    // An arched opening keeps the sky visible through the small house.
    k.tube(path(12,t=>U(.46*cos(t*PI),h/w-.48+.423*sin(t*PI),s*.39)),
      .064*w,k.coat(C.stone),{n:5});
  }
  const base=y+h+.05*w;
  if(kind){
    k.lathe(p,base,[[.49*w,0],[.497*w,.155*w],[.394*w,.346*w],[.222*w,.486*w],
      [.11*w,.5*w],[.049*w,.826*w],[0,.861*w]],k.coat(C.copper),{n:8,a});
  } else {
    const roof=(t,u)=>U(.521*cos(PI*t),h/w+.056+.646*sin(PI*t),u);
    k.sheet(path(12,t=>[-.49,.49].map(u=>roof(t,u))),k.paint('glazing',C.ice),{both:true});
    for(const z of [-.485,0,.485])k.tube(path(12,t=>roof(t,z)),.036*w,k.coat(C.bronze),{n:5});
    k.box(p,.084*w,1.08*w,base+.61*w,.121*w,C.iron,a);
  }
}

function topiary(k,p,a,y,r) {
  const U=upright(k,p,a,y,r);
  k.tube([U(0,0),U(-.12,.36),U(.057,.71)],f=>r*(.137-.056*f),k.coat(C.bark),{n:6});
  for(let i=0;i<6;i++) {
    const t=i*golden,w=i?.584:.127,h=1.86-.174*i;
    const branch=[U(.057,.71),U(w*cos(t)*.72,h*.86,w*sin(t)*.63),
      U(w*cos(t),h,w*sin(t))];
    k.tube(branch,f=>r*(.069-.046*f),k.coat(C.bark),{n:5});
    const crown=at(p,a+t,r*w);
    for(let j=0;j<12;j++) {
      const u=a+t+j*golden,b=at(crown,u,r*(.39+.096*sin(4*j)));
      const height=y+r*(h+.142+.131*sin(j)),tip=k.v(b,height);
      leaflet(k,branch.at(-1),tip,r*.36,k.paint('leaf',i%2?0x306658:0x587568),r*.153);
      const tail=k.v(at(b,u+.73,r*.144),height-r*(.16+.084*sin(j*3.6)));
      leaflet(k,tip,tail,r*.149,k.paint(j%3?'leaf':'bloom',j%3?0x5c7b51:i%2?C.lilac:C.cream),r*.07);
    }
  }
}

export function islets(k,y,places) {
  const turn=aspect[k.folder];
  if(turn===undefined)return;
  const clusters=sites(k.c.lay,places,turn);
  for(const [j,{p,a,i}] of clusters.entries()){
    const seed=i+turn,r=8.9+1.76*cos(seed*1.213),top=y+31.8+7.9*sin(seed*.91);
    crag(k,p,top,r,a,seed);
    const type=(turn+j)%3;
    if(type===2)topiary(k,p,a+.76,top,r*.79);
    else shelter(k,p,a+.42*cos(seed),top,r,type);
    // Smaller outcrops carry the eye away from the pavilion.
    const s=j%2?-1:1;
    crag(k,at(p,a,s*r*1.93,r*.81),top-.83*r,r*.317,a+.8,seed+.56);
    if(j%2)crag(k,at(p,a,s*r*2.86,r*.24),top-.53*r,r*.173,a-.4,seed-.71);
    if(j===0||j===3){
      const U=upright(k,p,a,top);
      k.sheet(path(9,t=>[-1,1].map(u=>U(.79*u*(1+t*.47),-t*t*(top-y+.24),
        r*.74+3.3*t+.38*sin(t*PI)))),k.paint('fall',C.ice),{both:true});
    }
  }
}
