// Shared details of the lower, ice-bound arm of the church.
import {W,point,span,portal,plinth,pier,rib,finial,frost,sides} from './stone.js';
import {shard,drift} from './ice.js';
import {singer} from './relics.js';
import {made} from './made/made.js';

export const half=Math.PI/2;

// The landing continues along the last bearing of the bridge. Register
// its centreline too, since most of the jambs stand inside the room.
export function entry(k,id,inset,h=16,w=2.48,broken=false) {
  const b=k.c.lay.road(id),{a,pt,L}=span(b),out=k.c.lay.P[b.a]===k.part;
  const t=out?-inset:L+inset;
  const route={id,A:pt(Math.min(-inset,-3)),C:pt(L+Math.max(inset,3))};
  const centre=pt(t),face=a+(out?half:-half),q=point(centre,face);
  if(h)portal(k,centre,face,b.w+.24*w,h,w,route,0,broken);
  k.fit?.approaches.push({what:id+' landing',a:pt(t-3),b:pt(t+3),width:3});
  return {p:centre,q,a:face,b,route};
}

// A recess cut into blue ice. The robe and book stand just behind
// a faceted face, with darker ice behind and the shoulders unburied.
export const niche=made('niche',function niche(k,p,a,h=12,w=10,y=0,wings=false) {
  const q=point(p,a),foot=.108*h,statue=.615*h;
  const pl=.91*w,shaft=.175*w,span=(w-shaft)/2,r=span-.315*shaft;
  plinth(k,p,pl,4.74,a,foot,y);
  for(const s of sides){
    pier(k,q(s*span,1.63),a,.655*h,shaft,y);
    shard(k,q(s*.306*w,-.51),a,w*.34,3.15,(s<0?.93:.86)*h,y+foot,-s*.31);
    finial(k,q(s*span,1.63),a,y+.655*h,.4*h,.63*shaft);
  }
  k.box(q(0,-1.66),w*.81,1.46,y+foot,.865*h,W.deep,a);
  singer(k,p,a,statue,y+foot,wings);
  const layer=k.layer;
  k.layer='steam';
  shard(k,q(0,.38),a,.74*w,3.21,.779*h,y+foot,-.15,W.blue,false);
  k.layer=layer;
  rib(k,q(0,1.63),a,r,y+.654*h,.303*h,.73,1.21);
  k.box(p,w,4.63,y+h-.19,.51,W.granite,a);
  k.box(p,w+.1,4.75,y+h+.31,.21,W.snow,a);
  frost(k,q(-.35*w,2.13),q(.35*w,2.13),y+h-.14,1.7);
  drift(k,q(-.16*w,1.52),a,w*.51,2.72,.47,y+foot);
});

// The projecting shoulders of a tall, inclined serac are solid too.
// The printed base is hexagonal. Extend its body beneath the overhang.
export function ice(k,p,a,w,d,h,rake=0,c=W.blue){
  shard(k,p,a,w,d,h,0,rake,c);
  const q=point(p,a);
  const l=.42*rake-.355*w,r=.42*rake+.355*w;
  k.stop([q(l,-.385*d),q(r,-.385*d),q(r,.385*d),q(l,.385*d)]);
}
