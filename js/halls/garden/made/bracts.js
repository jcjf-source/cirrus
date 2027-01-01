// The first leaves of the Warrant are protective bracts. They open
// before the buds do and still hang under the half-open canopy.
import { at, angle, lerp, polar, rad } from '../../hours/kit.js';
import { mix3 } from '../../sea/made/bench.js';
import { C, S, layer, root, sprays } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';
import { arcade } from './arcades.js';
import { cupola } from './rooflines.js';
import { blade } from './leaves.js';
import { pierLight, sash } from './wings.js';

const {PI,sin,cos,abs,ceil}=Math;

// A stiff, tapering midrib carries the folded blade. The pleats
// broaden and twist with the blade, turning down at the very tip.
function bract(k,p,a,y,l,w,rise,bow,roll,ivory) {
  const U=upright(k,p,a,y),coat=k.paint('bloom',ivory?0xfff5eb:0xe2e6a8);
  const heart=k.paint('bloom',ivory?0xcfac98:0x7d8a60)[1];
  const surface=(v,u,offset=0)=>{
    const arc=sin(PI*v),tip=v**5,r=w*(.013+.49*arc**.69)*(.67+.77*v);
    const lip=sin(13*u+5*v+a)*(.46*v+.17*tip)*arc**.4;
    const fold=(.17+.12*cos(7*u+4*v))*u*u+roll*u*(v-.31);
    const y=v*rise+bow*arc+r*fold+.32*cos(6*u)*arc+lip;
    return U(l*v-.36*u*u*arc-.42*tip,y+offset,r*u+v*v*roll*.28*w);
  };
  k.sheet(path(22,v=>path(14,u=>surface(v,2*u-1))),coat,{
    flip:true,uv:(i,j)=>[j/14,i/22],
    tint:v=>mix3(heart,coat[1],sin(v*PI/2)),
    tone:(v,u)=>.52+.45*v+.227*abs(2*u-1)+.095*sin(21*u+2*v),
  });
  k.tube(path(24,t=>surface(t,0,-.101*(1-t))),t=>.029+.27*(1-t)**1.39,
    k.paint('bloom',ivory?0xf0ce97:0x97a76e),{n:7});
  for(const s of S) {
    const lip=path(23,t=>surface(t,s));
    k.tube(lip,t=>.064-.027*t,k.paint('bloom',C.cream),{n:5,cap:false});
    for(const start of [.17,.36,.56]) {
      const vein=path(10,t=>surface(start+.35*t,s*.88*sin(t*1.46),-.047));
      k.tube(vein,t=>.064-.05*t,k.paint('bloom',0xe7d3af),{n:5,cap:false});
    }
  }
  if(ivory) {
    // A drop hangs from a fine, coiling fibre at the end of the blade.
    const [x,h,z]=surface(.989,0);
    const tendril=path(18,t=>[x+sin(t*PI)*.67*cos(t*4+a),h-t*(2.87+.69*sin(a)),
      z+sin(t*PI)*.67*sin(t*4+a)]);
    k.tube(tendril,t=>.058-.026*t,k.paint('bloom',C.cream),{n:5});
    stud(k,tendril.at(-1),.118,k.paint('glow',C.honey,.58));
  }
}

// A white side shoot winds round one of the three stems. The short,
// folded leaves run down into the bronze rim of the stock bed.
function sheath(k,p,a,h,r) {
  root(k,p,a,[[.14*r,1.41,.23*r,.27],[.23*r,2.39,.1*r,.49],
    [.192*r,h*.29,-.061*r,.37],[.084*r,h*.42,-.143*r,.43],
    [-.048*r,h*.56,-.172*r,.35],[-.126*r,h*.66,-.083*r,.22],[-.102*r,h*.81,0,.076]],C.white);
  for(let i=0;i<6;i++){
    const b=a+i*PI/3,q=at(p,b,.183*r);
    blade(k,q,b+.36,1.44,r*(.18+.029*sin(i*2)),r*.246,h*(.22+.058*sin(i*2.4)),
      k.paint('leaf',i%2?0xb6b979:0x92ae81),{cup:.56,lean:1.03,bow:1.52,bulge:-.73,rows:9,cols:6});
  }
}

// Recess the taller lantern between two low houses. All three share
// a plinth beyond the rail and leave the stem road open on the flank.
export function ridgeGarden(k,p) {
  layer(k,'surrounds',()=>{
    const bays=Array.from({length:10},(_,i)=>{
      const x=(4.5-i)*8.62,z=35.72-.24*Math.max(0,abs(x)-13);
      return d=>at(p,0,x,z+d);
    });
    const base=1.93;
    for(let j=0;j<9;j++){
      const L=bays[j],R=bays[j+1];
      const slab=(d,y,h,c)=>k.slab([L(-d),R(-d),R(10.3),L(10.3)],y,h,c);
      slab(2.24,-k.y-2,k.y+base+1.45,C.base);
      slab(2.56,base-.56,.38,C.lime);
      slab(2.48,base-.18,.18,C.bronze);
    }
    for(let i=0;i<3;i++){
      const span=bays.slice(3*i,3*i+4);
      const top=i===1?13.93:9.84;
      arcade(k,span,{base,top,style:i===1?'vine':'moon',seed:i+2,pond:-k.y-.34});
      if(i===1){
        cupola(k,span,top+.52,0xcbb5d9);
        for(const s of S){
          const q=at(p,0,s*4.31,35.72);
          const U=upright(k,q,PI);
          k.tube(path(10,t=>U(.99*s*t,top-2.93*(1-t)**2,2.58*t)),
            t=>.34+.26*t,k.coat(C.lime),{n:8});
          sprays(k,at(q,0,-.99*s,-2.57),top,3.72,PI,C.leaf);
        }
      }
    }
  });
  for(const s of S) {
    const q=at(p,0,19*s,11),a=s>0?PI:0;
    sheath(k,q,a,18.36,8);
    // One long blade folds towards the opposite bud. Its two shorter
    // neighbours turn back to the glass and to the head of the stem.
    bract(k,q,a+.31*s,13.36,13.62,8.41,.8*s,3.14,s*.72,true);
    bract(k,q,a+1.56*s,12.79,8.17,5.94,1.29,2.37,-s*.96,false);
    bract(k,q,a-1.05*s,14.87,11.29,6.33,1.6,3.44,-s*.75,true);
    bract(k,q,a+2.84*s,14.38,8.73,5.53,-.73,3.09,s*.76,true);
  }
}

// The pierced vessel is hung on three chains. The filigree sits proud
// of the amber lining and meets a different chain at every third panel.
export function hangingLamp(k,p,y,H,r) {
  const U=upright(k,p,0,y,r);
  const turn=(rows,c)=>k.lathe(p,y,rows.map(([d,h])=>[r*d,r*h]),k.coat(c),{n:18});
  turn([[.05,0],[.23,.42],[.19,.58],[.61,.92],[.89,1.22],[.91,1.43],[.71,1.8],
    [.45,1.97],[.42,2.11],[.57,2.24],[.49,2.58],[.16,2.93],[.02,3.16]],C.copper);
  turn([[.71,.99],[.925,1.29],[.94,1.46],[.71,1.84],[.5,1.94]],k.paint('glow',0xf9ac5c,.66));
  for(const [d,h] of [[.241,.49],[.63,.91],[.97,1.34],[.57,1.91],[.62,2.26]])
    k.drum(p,d*r,y+h*r,.106*r,C.brass,18);
  for(let i=0;i<9;i++){
    const t=i*2*PI/9,b=(d,h,w=0)=>U(d*cos(t)-w*sin(t),h,d*sin(t)+w*cos(t));
    for(const s of S) {
      k.tube(path(9,v=>b(.714+.24*sin(v*PI)-.16*v**4,.93+v,s*.29*sin(PI*v))),
        .059*r,k.coat(C.bronze),{n:5});
    }
    stud(k,b(.96,1.41),.087*r,k.coat(C.brass),6);
    if(i%3)continue;
    k.tube([b(1,.51),b(1.02,1.34),U(0,3.79)],.048*r,k.coat(C.brass),{n:6});
    const stone=at(p,t,r);
    k.lathe(stone,y,[[.015,.27],[.123,.34],[.137,.42],[.053,.67]]
      .map(([d,h])=>[r*d,r*h]),k.paint('bloom',C.lilac),{n:8});
    k.drum(stone,.082*r,y+.62*r,.075*r,C.brass,8);
  }
  turn([[.047,2.98],[.063,3.45],[.261,3.62],[.111,3.94]],C.brass);
  const drop=H-y-3.84*r,n=ceil(drop/(.38*r));
  for(let j=0;j<n;j++){
    const h=3.84+(j+.5)*drop/(n*r),a=.72+(j%2)*PI/2;
    const ring=loop(10,t=>U(.14*cos(a)*cos(t),h+.259*sin(t),.14*sin(a)*cos(t)));
    k.tube(ring,.052*r,k.coat(C.bronze),{n:5,closed:true});
  }
  k.drum(p,.23*r,H-.32*r,.4*r,C.brass,8,.31*r);
  if(k.part.id==='umbel-switchback')
    for(const a of [0,PI/2])k.box(p,2.18,.19,H-.068,.155,C.bronze,a);
  k.lustre(p,y+1.46*r,3.04*r,C.honey,.44);
}

// A few broken lights remain in their bronze setting, well above
// the open passages between the columns of each small bell.
function fractures(k,p,s) {
  for(const j of [1,2,3]) {
    const l=polar(p,4.44,j*36),r=polar(p,4.44,(j+1)*36);
    const U=upright(k,lerp(l,r,.5),angle(l,r));
    const points=[[-1.07,4.72],[-.76,4.87],[-.47,4.32],[-.17,4.66],
      [.29,3.67],[.41,4.08],[.81,4.29],[1.09,4.86]];
    const side=j%2?s:-s;
    const edge=points.map(([x,h],i)=>U(x*side,h+.29*sin(2*j+i*1.73+s)));
    // Seat the upper edge inside the circular bronze arch.
    const rows=points.map(([x],i)=>[edge[i],U(x*side,4.99+Math.sqrt(1.46-x*x))]);
    k.sheet(rows,k.paint('glass',0x9fc5e7));
    k.tube(edge,.022,k.paint('bloom',0xb1d0dd),{n:4,cap:false});
    k.tube([edge[3],U(.24*side,5.36),U(-.12*side,5.71),U(.06*side,6.09)],
      .018,k.paint('bloom',C.ice),{n:4,cap:false});
  }
}

// A half bell in the shade behind the two burst ones. The eye of
// the dome and the pendant are on the same axis as the hidden coffer.
export function shadeHouse(k,p) {
  const q=at(p,0,-8.31),R=18.66,h=10.16,base=.67,rise=6.34;
  const spoke=(i,r=R)=>polar(q,r,-153+18*i);
  const profile=(i,u)=>k.v(spoke(i,R*cos(u*1.31)),h+rise*sin(u*1.31));
  layer(k,'surrounds',()=>{
    for(let j=0;j<=7;j++) {
      const a=rad(-153+18*j),b=spoke(j);
      pierLight(k,b,a,base,h,.91);
      const rib=path(12,u=>profile(j,u));
      k.tube(rib,.189,k.coat(C.bronze),{n:7,cap:false});
      if(j===1||j===6) {
        root(k,b,a,[[.43,base,.71,.62],[-.43,3.11,.87,.52],[.56,7.38,.64,.39],
          [-.66,h,1.18,.28],[-.11,h+2.89,2.37,.17],[.21,h+4.21,3.65,.068]]);
        sprays(k,at(b,a,0,1.07),h,5.72,a,C.lilac);
      }
      if(j===7)continue;
      const d=spoke(j+1);
      k.bar(b,d,2.42,-k.y-2,k.y+base+2,C.slate);
      k.bar(b,d,2.69,base-.38,.41,C.lime);
      sash(k,b,d,base,h,k.paint('sash',0x514970,.54));
      k.sheet([rib,path(12,u=>profile(j+1,u))],k.paint('sash',0x635776,.62));
      for(let i=1;i<=6;i++){
        k.tube([profile(j,i/6),profile(j+1,i/6)],i===6?.26:.096,k.coat(C.copper),{n:5});
      }
    }
  });
  const eye=lerp(spoke(3,R*cos(1.31)),spoke(4,R*cos(1.31)),.5);
  hangingLamp(k,eye,4.75,h+rise*sin(1.31),1.34);
  for(const s of S)fractures(k,at(p,0,-4,s*8),s);
}

export function threshold(k,p) {
  sheath(k,p,.74,20.2,10);
  for(const s of S) {
    bract(k,p,PI*.5+s*.99,13.67,6.53,3.91,1.56,2.6,.97*s,true);
    bract(k,p,-PI*.5+s*.71,13.38,4.94,3.29,3.64,1.91,-.83*s,false);
  }
}
