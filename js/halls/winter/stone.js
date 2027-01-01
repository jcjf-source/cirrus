// Snow settles on horizontal faces. Ice hangs from the exposed drip
// edges. Stone dressings are measured from the two spring points.
import {made} from './made/made.js';
import {at,rad,polar,angle,lerp,len,box2,rod as greyRod,hoop as greyHoop,solid,motion} from '../hours/kit.js';
export {at,rad,polar,angle,lerp,len,box2,solid,motion};
export const rod=made('rod',greyRod),hoop=made('hoop',greyHoop);
export const W={
  snow:0xf5f8fc, quartz:0xd3d8db, ash:0xa2abb5, granite:0x7c899a,
  slate:0x4e606f, night:0x223347, bronze:0x9c7144, gold:0xd8ab6b, pale:0xffdfa0,
  blue:0x598cae, deep:0x335d7b, frost:0x9bc8dc, clear:0xbbe1ec,
  timber:0x4c4040, coal:0x322a2c, orange:0xe77e26, fire:0xffad35, flame:0xffed94,
};
export const sides=[-1,1];
export const centre=k=>[k.part.x,k.part.z];
export const point=(p,a)=>(u,v=0)=>at(p,a,u,v);
export const row=(p,q,n)=>Array.from({length:n+1},(_,j)=>lerp(p,q,j/n));
export const arc=(p,r,b,e,n)=>Array.from({length:n+1},(_,j)=>polar(p,r,b+(e-b)*j/n));
export const heading=(p,q)=>angle(p,q)+Math.PI/2;
export function span(b){
  const a=angle(b.A,b.C),L=b.s1-b.s0;
  return {a,L,y:b.parts[0][2],pt:(t,v)=>at(b.A,a,b.s0+t,v)};
}

// A grounded chamfered block, with a separate base and snow cap.
export const plinth=made('plinth',function plinth(k,p,w,d,a,h,y=0,c=W.granite){
  k.box(p,w,d,y,h*.24,W.slate,a);
  k.box(p,w*.91,d*.91,y+h*.23,h*.52,c,a);
  k.box(p,w*.95,d*.95,y+h*.72,h*.16,W.ash,a);
  k.box(p,w,d,y+h*.87,h*.13,W.snow,a);
  if(!y)solid(k,p,w,d,a);
});

export const finial=made('finial',function finial(k,p,a,y,h,w){
  k.box(p,w,w,y,.18*h,W.ash,a);
  k.box(p,w*1.07,w*1.07,y+.17*h,.09*h,W.snow,a);
  k.slab(box2(p,.84*w,.84*w,a),y+.26*h,.67*h,W.slate,box2(p,.12*w,.12*w,a));
  k.record(p,.48*w,.48*w,y+.26*h,.67*h,a,W.slate,'crocket');
  k.drum(p,.132*w,y+.92*h,.091*h,W.gold,8,.026*w);
});

// Compound shafts flank each pier. A socket between the shafts takes
// the ribs. The square cap turns with the cross section of its bay.
export const pier=made('pier',function pier(k,p,a,h,w=2.4,y=0){
  const toe=Math.min(w*.77,h*.26),cap=Math.min(w*.57,h*.22);
  plinth(k,p,w,w,a,toe,y);
  k.box(p,w*.66,w*.66,y+toe-.03,h-cap-toe+.06,W.ash,a);
  for(const s of sides)for(const v of sides){
    const q=at(p,a,s*w*.29,v*w*.29);
    k.drum(q,.132*w,y+toe-.04,h-cap-toe+.12,W.quartz,8,.108*w,a);
    k.drum(q,.137*w,y+h-cap-.22,.24,W.bronze,8,.151*w,a);
  }
  k.box(p,.8*w,.8*w,y+h-cap,.3*cap,W.granite,a);
  k.box(p,.86*w,.86*w,y+h-.71*cap,.16*cap,W.gold,a);
  k.box(p,w,w,y+h-.56*cap,cap*.46,W.quartz,a);
  k.box(p,1.04*w,1.04*w,y+h-.12*cap,cap*.12,W.snow,a);
});

// Pointed arch from two arcs tangent to the verticals. Recalculate
// the crown at each radius, including the outer snow and fillet.
function archForm(r,rise) {
  const H=Math.max(r*1.07,rise),scale=rise/H;
  const R=(r*r+H*H)/(2*r);
  return (s,t,pad=0)=>{
    const u=R+pad,a=t*Math.acos((R-r)/u);
    return [s*(r-R+u*Math.cos(a)),scale*u*Math.sin(a)];
  };
}
export const rib=made('rib',function rib(k,p,a,r,y,rise,width=.77,d=1.6,opt={}){
  const xy=archForm(r,rise),n=r>=3?10:6;
  const band=(s,i,v)=>{const [x,h]=xy(s,i/n,v);return [x,h+y];};
  for(const s of sides){
    const end=opt.end??(opt.breach?(s<0?7:5):n);
    for(let i=0;i<Math.min(n,end);i++){
      const layer=(l,u,depth,c)=>k.section(p,a,[
        band(s,i,l),band(s,i+1,l),band(s,i+1,u),band(s,i,u)
      ],depth,c);
      const colour=opt.col??(i%4===2?W.quartz:W.ash);
      layer(0,width,d,colour);
      if(!opt.simple){
        layer(width*.11,width*.31,d+.19,W.quartz);
        layer(width*.51,width*.62,d+.077,W.gold);
        layer(width*.84,width*1.03,d+.22,W.snow);
      }
      const q=band(s,i,width*.5),u=band(s,i+1,width*.5);
      const dx=u[0]-q[0],dy=u[1]-q[1];
      k.record(at(p,a,(q[0]+u[0])/2),Math.hypot(dx,dy)+.03,d,(q[1]+u[1]-width)/2,
        width,a,colour,'arch stone',Math.atan2(dy,dx));
    }
  }
});

// Tall lancets sit on a sill. The jambs below them remain independent
// supports and can carry a second walk beneath the window.
export const windowBay=made('windowBay',function windowBay(k,p,a,w,sill,h,d=.46){
  const rise=Math.min(w*.78,h*.45),leg=h-rise,r=w*.5;
  const cell=archForm(r,rise),q=at(p,a,0,-.22);
  k.box(q,w,d,sill,leg,W.deep,a);
  for(const s of sides){
    for(let i=0;i<7;i++){
      const left=cell(s,i/7),right=cell(s,(i+1)/7);
      k.section(q,a,[[0,leg+sill],[left[0],leg+sill+left[1]],
        [right[0],leg+sill+right[1]]],d,i%2?W.blue:W.deep);
      k.record(at(q,a,right[0]/2),Math.abs(right[0])+.01,d,sill+leg+left[1],
        right[1]-left[1],a,W.blue,'lancet');
    }
    const tx=s*r*.5;
    k.box(at(p,a,tx),r-.45,d*.4,sill+.28,leg-.32,W.blue,a);
    k.box(at(p,a,tx),.11,d+.23,sill+.26,leg,W.frost,a);
    rib(k,at(p,a,tx),a,r*.45,sill+leg-.06,rise*.48,.2,d+.23,{simple:true,col:W.quartz});
  }
  k.box(p,.24,d+.24,sill,leg+.1,W.quartz,a);
  k.box(p,w+.42,d+.56,sill-.22,.32,W.snow,a);
  for(const s of sides)k.box(at(p,a,s*r),.34,d+.45,sill,leg+.07,W.quartz,a);
  rib(k,p,a,r,sill+leg,rise,.46,d+.4);
  hoop(k,p,sill+h-rise*.36,r*.251,.14,d+.26,W.frost,a,0,360,16);
});

export const fang=made('fang',function fang(k,p,y,r,h,a=0){
  // y is the tip, not the lip.
  k.drum(p,.027,y,h*.84,W.blue,6,r,a);
  k.drum(p,r,y+h*.83,h*.17,W.frost,6,r*.72,a);
});
export const frost=made('frost',function frost(k,p,q,y,size=1.8){
  const a=angle(p,q),l=len(p,q),count=Math.floor(l/.6);
  for(let j=0;j<count;j++){
    const h=size*(.27+.73*(.5+.5*Math.sin(j*2.29+.32))**2);
    fang(k,lerp(p,q,(j+.5)/count),y-h,.195+(j%3)*.034,h+.06,a);
  }
});

// Each bay is described by the centres of its two piers. Turn the
// square feet towards the bisector of adjacent bays on a curve.
export const arcade=made('arcade',function arcade(k,pts,h=15,{w=2,y=0,glass=false,spires=false,ice=true,breach=-1}={}){
  const spring=.61*h;
  for(let i=0;i<pts.length;i++){
    const P=pts[i],Q=pts[i+1],axis=angle(pts[i-1]??P,Q??P);
    pier(k,P,axis,spring,w,y);
    if(spires)finial(k,P,axis,y+spring,h*.46,.63*w);
    if(!Q)continue;
    const r=(len(P,Q)-.67*w)/2,a=angle(P,Q),v=lerp(P,Q,.5);
    const split=breach===i;
    rib(k,v,a,r,y+spring,h-spring,.42*w,w*.65,{breach:split});
    if(!split&&glass)windowBay(k,v,a,r*1.85,y+spring-.13,h-spring-.34);
    if(!split){
      k.bar(P,Q,w*.71,y+h+w*.36,.27,W.granite);
      k.bar(P,Q,w*.8,y+h+w*.36+.26,.2,W.snow);
      if(ice)frost(k,at(P,a,w*.34,w*.31),at(Q,a,-w*.34,w*.31),y+h+w*.38,1.7);
    }
  }
});

export function portal(k,p,a,r,h,w,route,y=0,broken=false){
  const rise=Math.min(h*.48,r*1.21),spring=h-rise;
  const jamb=s=>at(p,a,s*(r+w*.34));
  if(route)k.fit?.openings.push({what:k.part.id+' / '+route.id,a:route.A,b:route.C,left:jamb(-1),right:jamb(1)});
  for(const s of sides){
    pier(k,jamb(s),a,spring,w,y);
    finial(k,jamb(s),a,y+spring,.43*h,w*.67);
  }
  rib(k,p,a,r,y+spring,rise,w*.51,w*.62,{breach:broken});
}

// A freestanding portal just inside a room or on a raised bridge bay.
export function threshold(k,id,back=6,h=15,w=2.4,broken=false){
  const b=k.c.lay.road(id),s=k.c.lay.P[b.a]===k.part?1:-1;
  const {a,pt,L}=span(b),p=pt(s>0?-back:L+back);
  const t=a+Math.PI/2;
  portal(k,p,t,b.w+w*.22,h,w,b,0,broken);
}

export const bowl=made('bowl',function bowl(k,p,a=0,r=1.28,y=0,h=1.12){
  plinth(k,p,1.52*r,1.52*r,a,h,y,W.ash);
  k.drum(p,.62*r,y+h,.38*r,W.bronze,12,r,a);
  k.drum(p,r,y+h+.37*r,.13*r,W.gold,12,r*.93,a);
  k.drum(p,.86*r,y+h+.5*r,.1*r,W.coal,12);
  const before=k.layer;
  k.layer='light';
  for(let j=0;j<7;j++){
    const q=j===6?p:polar(p,.4*r,j*60);
    const ht=(j===6?1.56:j%2?.65:.91)*r,base=y+h+.58*r;
    k.drum(q,.31*r,base,ht,j===6?W.flame:W.orange,6,.034,a);
    k.drum(q,.25*r,base+.13*r,ht*.59,W.fire,6,.03,a);
  }
  k.layer=before;
});

export const pew=made('pew',function pew(k,p,a,w=5){
  for(const s of sides)k.box(at(p,a,s*(w*.5-.41)),.38,1.2,0,.89,W.timber,a);
  k.box(p,w,1.22,.62,.21,W.timber,a);
  k.box(at(p,a,0,-.47),w,.24,.78,.88,W.coal,a);
  k.box(at(p,a,0,-.47),w,.39,1.62,.135,W.snow,a);
  solid(k,p,w,1.31,a);
});
