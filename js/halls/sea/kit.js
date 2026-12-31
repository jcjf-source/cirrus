// Scale studies for the stranded fleet. Local X follows the heading a,
// local Z faces the viewer. Everything above the first course is built
// from closed, vertex-coloured solids, including the individual links.
import { at, angle, lerp, len, box2, rad } from '../cathedral/blocks.js';
import { made } from './made/made.js';

export const S={
  salt:0xc9c9bc, chalk:0xe2e1cf, pale:0xc7c6b7, sand:0xb1aa95, shoal:0x8c9b91,
  stone:0x909796, wall:0x727c7c, oak:0xaa9175, timber:0x806e5e, tar:0x474a4b,
  iron:0x545f65, rust:0x936d54, brass:0xc39f67, amber:0xffc371, glass:0x6dabab,
  pearl:0xe7e3db, pink:0xc5a7a4, foam:0xb2d2ca,
};
export const WATER=-.34;

export function solid(k,p,w,d,a=0) {
  if(k.layer!=='surrounds') k.stop(box2(p,w,d,a));
}

export const pile=made('pile',(k,p,h=3,r=.34,y=0)=>{
  if(!y) {
    k.footing(p,r*2.08,r*2.08,.65);
    if(h>.5) solid(k,p,2*r,2*r);
  }
  k.drum(p,r,y,h,S.timber,8,r*.93);
  k.drum(p,r*1.08,y+h*.74,h*.105,S.iron,8);
  k.drum(p,r*.94,y+h-.034,.056,S.oak,8);
});

export const bollard=made('bollard',(k,p,a=0,s=1)=>{
  k.box(p,1.4*s,1.4*s,0,.25*s,S.wall,a);
  k.drum(p,.58*s,.23*s,.23*s,S.iron,8);
  k.drum(p,.4*s,.45*s,.82*s,S.tar,8,.44*s);
  k.drum(p,.59*s,1.26*s,.29*s,S.iron,8,.54*s);
  k.drum(p,.48*s,1.02*s,.14*s,S.rust,8);
  solid(k,p,1.4*s,1.4*s,a);
});

export const crate=made('crate',(k,p,a=0,s=1,y=0)=>{
  k.box(p,1.55*s,1.3*s,y,1.31*s,S.oak,a);
  for(const i of [-1,1]) k.box(at(p,a,i*.53*s),.14*s,1.35*s,y,1.35*s,S.timber,a);
  if(!y && s>.38) solid(k,p,1.6*s,1.35*s,a);
});

export const lamp=made('lamp',(k,p,h=3.4,s=1,y=0)=>{
  k.box(p,.7*s,.7*s,y,.23*s,S.iron);
  const lens=y+h-1.07*s;
  k.drum(p,.15*s,y+.18*s,Math.max(.04,lens-y-.1*s),S.tar,8,.115*s);
  k.drum(p,.35*s,lens,.13*s,S.brass,8);
  k.drum(p,.29*s,lens+.12*s,.62*s,S.amber,6);
  k.drum(p,.38*s,lens+.72*s,.35*s,S.iron,8,.08*s);
  if(!y) solid(k,p,.7*s,.7*s);
});

export const drum=made('drum',(k,p,r=1.75,h=2.5)=>{
  for(const [d,b,t,colour,end] of [[1,0,.14,S.wall,1],[.87,.14,.11,S.iron,.87],
    [.7,.25,.5,S.timber,.64],[.73,.34,.13,S.oak,.73],[.73,.49,.12,S.oak,.73],
    [.88,.74,.15,S.iron,.88],[.55,.89,.11,S.brass,.42]]) {
    k.drum(p,d*r,b*h,t*h,colour,12,end*r);
  }
  for(let i=0;i<3;i++) k.box(p,r*2.22,r*.155,.78*h,.084*h,S.timber,rad(i*60));
  solid(k,p,r*2,r*2);
});

export function plank(k,p,q,width=.36,y0=0,y1=0,depth=.23,col=S.oak) {
  const d=len(p,q),rise=y1-y0;
  if(Math.abs(rise)<=d*.4) {
    k.rake(p,q,width,y0,y1,depth,col,'timber');
    return;
  }
  // Raked stairs have vertical ends. Give steep frames, stays and
  // mast fragments square ends so that they keep their full thickness.
  const a=angle(p,q),tilt=Math.atan2(rise,d),half=depth/2;
  const u=-Math.sin(tilt)*half,h=Math.cos(tilt)*half;
  k.section(p,a,[[u,y0+half+h],[d+u,y1+half+h],[d-u,y1+half-h],[-u,y0+half-h]],width,col);
  k.record(lerp(p,q,.5),Math.hypot(d,rise),width,(y0+y1)/2,depth,a,col,'timber',tilt);
}

export const cable=made('cable',(k,p,q,y0,y1,drop=1.2,r=.065,col=S.tar)=>{
  const h=t=>y0+(y1-y0)*t-4*drop*t*(1-t);
  const n=drop?Math.min(16,Math.max(5,Math.ceil(len(p,q)/3))):1;
  for(let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n;
    plank(k,lerp(p,q,a),lerp(p,q,b),2*r,h(a)-r,h(b)-r,2*r,col);
  }
});

// Interlocked open iron links. Their long axes are tangent to the sagging
// chain. Successive links turn a quarter turn about that axis.
export const chain=made('chain',(k,p,q,y0,y1,drop=0,scale=1)=>{
  const a=angle(p,q), L=len(p,q), travel=Math.hypot(L,y1-y0,drop*2.22);
  const n=Math.max(1,Math.round(travel/(2.43*scale)));
  const step=travel/n, half=Math.min(1.6*scale,step*.69);
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n, c=lerp(p,q,t), y=k.y+y0+(y1-y0)*t-4*drop*t*(1-t);
    const tilt=Math.atan2(y1-y0-4*drop*(1-2*t),L), C=Math.cos(tilt),H=Math.sin(tilt);
    const b=i%2?rad(82):rad(-8),U=Math.cos(b),V=Math.sin(b);
    const point=(j,bore,face)=>{
      const phi=j*Math.PI/6, u=(half-bore*.31*scale)*Math.cos(phi);
      const v=(.775-bore*.33)*scale*Math.sin(phi), w=.146*face*scale;
      const h=v*V+w*U;
      const [x,z]=at(c,a,u*C-h*H,v*U-w*V);
      return [x,y+u*H+h*C,z];
    };
    for(let j=0;j<12;j++) {
      const rect=s=>[point(j,0,s),point(j+1,0,s),point(j+1,1,s),point(j,1,s)];
      k.shell(rect(-1),rect(1),i%5===1?S.rust:S.iron);
    }
  }
});

export const crane=made('crane',(k,p,a=0,s=1)=>{
  const pt=(x,z=0)=>at(p,a,x*s,z*s);
  k.box(p,3*s,3*s,0,.42*s,S.wall,a);
  solid(k,p,s*3,s*3,a);
  k.box(p,.84*s,.84*s,.4*s,7.6*s,S.timber,a);
  for(const sign of [-1,1]){
    plank(k,pt(sign*1.26),p,.42*s,.4*s,2.85*s,.38*s,S.oak);
    plank(k,pt(0,sign*1.26),p,.42*s,.4*s,2.85*s,.38*s,S.oak);
  }
  plank(k,pt(-1.56),pt(7.8),.65*s,6.1*s,6.84*s,.71*s,S.oak);
  plank(k,p,pt(4.75),.4*s,2.94*s,6.54*s,.51*s,S.timber);
  cable(k,p,pt(7.44),7.92*s,7.33*s,.24*s,.08*s);
  k.box(pt(7.37),.22*s,.21*s,3.82*s,3.23*s,S.iron,a);
  k.box(pt(7.37),.68*s,.57*s,3.45*s,.8*s,S.brass,a);
  k.box(pt(-1.19),.82*s,.87*s,5.18*s,1.27*s,S.iron,a);
  for(const h of [2.72,5.7,7.5]) k.box(p,1.06*s,1.06*s,h*s,.38*s,S.iron,a);
});

export const rock=made('rock',(k,p,a=0,w=4,d=2.5,h=1.8)=>{
  const ring=(u,v)=>Array.from({length:7},(_,i)=>{
    const t=i*2*Math.PI/7;
    return at(p,a,w*u*Math.cos(t),d*v*Math.sin(t));
  });
  k.slab(ring(.5,.5),-.18,h*.84+.18,S.stone,ring(.44,.42));
  k.slab(ring(.44,.42),h*.84,h*.16,S.pale,ring(.34,.32));
  k.record(p,w*.82,d*.82,0,h,a,S.stone,'rock');
  if(h>.5) solid(k,p,w,d,a);
});

export const rail=made('rail',(k,p,q,h=1.16)=>{
  const n=Math.max(1,Math.ceil(len(p,q)/4.8));
  for(let i=0;i<=n;i++) pile(k,lerp(p,q,i/n),h+.16,.19);
  k.bar(p,q,.26,h-.19,.19,S.oak);
  k.bar(p,q,.15,h*.4,.15,S.timber);
  if(h>.52) solid(k,lerp(p,q,.5),len(p,q),.27,angle(p,q));
});

// A stranded prow, split on one side. The keel seats the diagonal ribs
// and the torn strakes turn back towards the prow at the waterline.
export const wreck=made('wreck',(k,p,a=0,s=1)=>{
  const pt=(x,z)=>at(p,a,x*s,z*s);
  const piece=(x,z,u,v,b,t,w,h,col)=>plank(k,pt(x,z),pt(u,v),w*s,b*s,t*s,h*s,col);
  k.box(p,1.3*s,6.52*s,-.35*s,1.3*s,S.tar,a,'keel');
  piece(0,1.42,0,3.17,.27,7.83,.74,.47,S.oak);
  for(const sign of [-1,1]) {
    const deck=[];
    for(let i=0;i<4;i++){
      const z=-2.99+i*1.64,x=sign*(3.28-i*i*.174), h=4.8+i*.48;
      piece(.15*sign,z,.77*x,z,.21,2.18,.49,.61,S.timber);
      piece(.77*x,z,x,z,2.1,h-(sign>0&&i===1?2.46:0),.48,.56,S.oak);
      deck.push({x,z,h});
    }
    deck.push({x:0,z:2.91,h:7.06});
    for(let i=1;i<deck.length;i++) {
      const l=deck[i-1],r=deck[i];
      for(const f of [.3,.54,.82]) {
        if(f>.6&&sign>0&&i<3)continue;
        const t=.63+f*.4;
        piece(l.x*t,l.z,r.x*t,r.z,l.h*f,r.h*f,.32,.83,f>.6?S.timber:S.tar);
      }
    }
  }
  solid(k,p,7.3*s,6.7*s,a);
});

// Fluted, faceted valves with a single contrasting pearl between them.
export const shell=made('shell',(k,p,a=0,s=1)=>{
  const pos=(x,z,h)=>{
    const [u,v]=at(p,a,x*s,z*s);return [u,k.y+h*s,v];
  };
  k.box(p,3.4*s,3.14*s,-.22*s,.62*s,S.wall,a);
  const valve=(i,r,upper,extra)=>{
    const t=rad((i-7)*10), u=2.8*r*Math.sin(t),v=r*Math.cos(t);
    return upper?pos(u,-1.62+v*1.82,.22+r*2.64+v*.38+extra):
      pos(u,-1.59+v*3.59,.21+r*r*.58+extra);
  };
  for(const upper of [false,true]) for(let i=0;i<14;i++) {
    for(const r of [.07,.48]) {
      const edge=d=>{
        const pt=(j,t)=>valve(j,t,upper,d+(j%2 ? .095 : 0)*t);
        return [pt(i,r),pt(i+1,r),pt(i+1,r===.07 ? .48 : 1),pt(i,r===.07 ? .48 : 1)];
      };
      k.shell(edge(-.22),edge(0),i%2?S.pearl:S.pink);
    }
  }
  const q=at(p,a,0,.53*s);
  for(let j=0;j<6;j++){
    const radius=i=>Math.max(.08,.83*Math.sin(i*Math.PI/6))*s;
    const h=i=>(1.1-.83*Math.cos(i*Math.PI/6))*s;
    k.drum(q,radius(j),h(j),h(j+1)-h(j),S.pearl,12,radius(j+1));
  }
  solid(k,p,5.5*s,4.2*s,a);
});
