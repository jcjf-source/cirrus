// Flush running gear, broad tram rails and the removable iron covers
// over the scrap line. The voids themselves are cut before the liners go in.
import { made } from './made/made.js';
import { F,at,angle,axis,centre,len,lerp,light,polar,rad,sides,solid,rail } from './works.js';

// Subtract a rectangular pocket from the top of the shared floor batch.
// Keep triangles outside the cut unchanged. Its lining and bottom are
// added by the room so the edge always has a return of the right depth.
export const pocket=made('pocket',function pocket(k,p,a,w,d,depth) {
  const deck=k.batches.get('deck');
  if(!deck)return;
  const {indices:I,positions:V,colors:C}=deck, out=[],c=Math.cos(a),s=Math.sin(a);
  const size=(w+d)*.5,low=k.y-depth;
  const planes=[[c,0,s,w/2],[-c,0,-s,w/2],[-s,0,c,d/2],[s,0,-c,d/2],[0,-1,0,depth]];
  const split=(poly,[u,v,t,b])=>{
    const inside=[],outside=[];
    const f=q=>u*(q[0]-p[0])+v*(q[1]-k.y)+t*(q[2]-p[1])-b;
    let l=poly.at(-1),x=f(l);
    for(const r of poly){
      const y=f(r);
      if((x>0)!==(y>0)){
        const pt=lerp(l,r,x/(x-y));
        inside.push(pt);outside.push(pt);
      }
      (y>0?outside:inside).push(r);l=r;x=y;
    }
    return [inside,outside];
  };
  function draw(poly){
    if(poly.length<3)return;
    const offset=V.length/3;
    for(const [x,y,z,r,g,b] of poly){V.push(x,y,z);C.push(r,g,b);}
    const p=poly[0];
    for(let j=2;j<poly.length;j++){
      const q=poly[j-1],r=poly[j];
      const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],u=r[0]-p[0],v=r[1]-p[1],t=r[2]-p[2];
      if(Math.hypot(y*t-z*v,z*u-x*t,x*v-y*u)>.00002)out.push(offset,offset+j-1,offset+j);
    }
  }
  for(let i=0;i<I.length;i+=3){
    const a=I[i]*3,b=I[i+1]*3,e=I[i+2]*3;
    if(Math.max(V[a+1],V[b+1],V[e+1])<low ||
       Math.min(V[a],V[b],V[e])>p[0]+size || Math.max(V[a],V[b],V[e])<p[0]-size ||
       Math.min(V[a+2],V[b+2],V[e+2])>p[1]+size || Math.max(V[a+2],V[b+2],V[e+2])<p[1]-size){
      out.push(I[i],I[i+1],I[i+2]);continue;
    }
    let rem=[a,b,e].map(j=>[V[j],V[j+1],V[j+2],C[j],C[j+1],C[j+2]]);
    for(const plane of planes){
      const [inner,outer]=split(rem,plane);
      draw(outer);rem=inner;if(!rem.length)break;
    }
  }
  deck.indices=out;
  const t=axis(p,a);
  k.box(p,w+.08,d+.08,-depth-.05,.16,F.coal,a);
  for(const side of sides){
    k.box(t(w*.5*side),.24,d+.14,-depth,depth,F.black,a);
    k.box(t(0,d*.5*side),w+.14,.24,-depth,depth,F.black,a);
  }
});

export const rails=made('rails',function rails(k,p,q,gauge=3.9) {
  const a=angle(p,q),L=len(p,q),n=Math.ceil(L/2.46);
  if(L<.3)return;
  for(let j=0;j<n;j++){
    const u=lerp(p,q,(j+.5)/n);
    k.box(u,.38,gauge+1.37,.025,.006,F.bronze,a);
    for(const s of sides)k.box(at(u,a,0,s*gauge*.5),.55,.78,.031,.004,F.iron,a);
  }
  for(const sign of sides){
    const ends=[p,q].map(t=>at(t,a,0,sign*gauge/2));
    k.bar(...ends,.45,.035,.005,F.black);
    k.bar(...ends,.208,.04,.006,F.steel);
  }
});
export const tram=made('tram',function tram(k,b) {
  for(const s of sides) {
    k.run(b,s*1.95,.49,F.black,.024);
    k.run(b,s*1.95,.245,F.steel,.033);
  }
});

export function run(k,id,inset,end=false,gauge=3.9){
  const b=k.c.lay.road(id),a=angle(b.A,b.C);
  const q=at(b.A,a,end?b.s1:b.s0);
  rails(k,q,at(q,a,end?inset:-inset),gauge);
}

// Vertical wells are lined in black steel. A shut one has a load-bearing
// grate. The grilled cover over the level-one conveyor is also walkable.
export const grille=made('grille',function grille(k,p,a,w,d,heat=false,open=false){
  const t=axis(p,a),n=Math.ceil(w/.42);
  if(!open){
    const floor=()=>k.box(p,w,d,.024,.004,heat?F.ember:F.coal,a);
    if(heat)light(k,floor);else floor();
  }
  for(let j=1;j<n;j++)k.box(t(w*(j/n-.5)),.123,d,open?-.16:.029,open?.194:.005,F.iron,a);
  for(const s of sides){
    k.box(t(w*.5*s),.28,d+.32,.035,.011,F.steel,a);
    k.box(t(0,d*.5*s),w,.27,.035,.011,F.steel,a);
    k.box(t(0,d*.247*s),w,.14,open?-.29:.033,open?.33:.007,F.slate,a);
  }
});

export const channel=made('channel',function channel(k,p,q,w=1.26,hot=true){
  const a=angle(p,q);
  k.bar(p,q,w+.63,.025,.005,F.black);
  const draw=()=>{
    k.bar(p,q,w,.03,.005,hot?F.ember:F.pool);
    k.bar(p,q,w*.55,.035,.004,hot?F.fire:F.oxide);
    if(hot)k.bar(p,q,w*.19,.039,.004,F.hot);
  };
  if(hot)light(k,draw);else draw();
  for(const s of sides)k.bar(at(p,a,0,s*(w*.5+.14)),at(q,a,0,s*(w*.5+.14)),.16,.034,.009,F.steel);
});

export const pit=made('pit',function pit(k,p,a,w,d,water=false,depth=2.8,lip=.47,inset=0) {
  const t=axis(p,a);
  pocket(k,p,a,w,d,depth);
  const surface=water?-.68:-depth+.13;
  const draw=()=>k.box(p,w,d,surface-.21,.21,water?F.pool:F.fire,a);
  if(water){
    const old=k.layer;
    k.layer='water';draw();k.layer=old;
  }else light(k,draw);
  w-=inset*2;d-=inset*2;
  for(const s of sides){
    k.box(t(0,s*d*.5),w+.7,.55,-.14,lip+.14,F.slate,a);
    k.box(t(s*w*.5),.55,d,-.14,lip+.14,F.slate,a);
    rail(k,t(-w/2,s*d/2),t(w/2,s*d/2),lip);
    rail(k,t(s*w/2,-d/2),t(s*w/2,d/2),lip);
    k.box(t(0,s*d*.24),w,.13,surface-.04,.084,water?F.oxide:F.ember,a);
  }
  solid(k,p,w+.7,d+.7,a);
});

// Pattern plates are quieter than the live warning positions. Leave
// dark fasteners around their circumference even on the Riveter's deck.
export const turntable=made('turntable',function turntable(k,p,r,{sectors=16,heated=false,core=true,steel=false}={}){
  const ring=(R,w,c,y=.032)=>k.ring(p,R*r,w*r,y,.005,c,0,360,sectors*3);
  for(let i=0;i<sectors;i++){
    const a=360*i/sectors,b=360*(i+1)/sectors;
    const q=(s,t)=>polar(p,r*s,t);
    k.slab([q(.686,a+.23),q(.965,a+.23),q(.965,b-.23),q(.686,b-.23)],.025,.004,
      i%2?F.slate:steel?F.lead:F.ash);
    const t=(a+b)/2;
    k.box(q(.833,a),r*.01,r*.24,.03,.008,F.bronze,rad(a));
    k.drum(q(.892,t),r*.016,.033,.006,F.iron,8);
    if(heated&&i%2===0){
      k.ring(p,r*.857,r*.082,.029,.006,F.rust,a+2,b-2,5);
      for(const j of [-1,0,1])k.box(q(.814,t+j*3.2),r*.018,r*.103,.035,.008,F.black,rad(t+j*3.2));
    }
  }
  ring(1,.042,F.iron);ring(.96,.009,F.brass,.038);ring(.707,.047,F.bronze,.037);
  ring(.67,.018,F.iron,.042);
  if(!core)return;
  ring(.49,.016,F.bronze);
  ring(.283,.028,F.steel);
  k.drum(p,r*.24,.031,.008,F.lead,16);
  k.drum(p,r*.186,.039,.006,F.bronze,12);
});
export function hub(k,r,opts) {turntable(k,centre(k),r,opts);}
