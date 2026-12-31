// Cast and cut details seen in silhouette against the clouds.
import { crag } from './masonry.js';
import { H, at, box2, hoop, orb, rod, solid } from './kit.js';

// All four recessed faces follow the same taper. The gilded collar is
// slipped over the shaft and pegged through the corners of the casting.
export function needle(k,p,h,w,a=0,y=0) {
  const foot=h*.181, cap=h*.117;
  const square=(r,b,t,c,R=r)=>k.slab(box2(p,w*r,w*r,a),y+b,t,c,box2(p,w*R,w*R,a));
  square(1.25,0,foot*.18,H.stone);
  square(1.2,foot*.18,foot*.14,H.brass,1.06);
  square(1.05,foot*.32,foot*.57,H.dark);
  square(1.12,foot*.89,foot*.11,H.bronze);
  k.record(p,w*1.25,w*1.25,y,foot,a,H.dark,'pedestal');
  if(!y)solid(k,p,w*1.25,w*1.25,a);
  const rise=h-foot-cap;
  square(.87,foot,rise,H.bronze,.44);
  k.record(p,w*.87,w*.87,y+foot,rise,a,H.bronze,'shaft');
  for(let i=0;i<4;i++){
    const t=a+i*Math.PI/2;
    const outline=(u,f)=>box2(at(p,t,0,w*(.435-u*.215)),f*w,.038*w,t);
    k.slab(outline(0,.76),y+foot,rise,H.shade,outline(1,.33));
    k.box(at(p,t,0,.527*w),.6*w,.043*w,y+foot*.41,foot*.375,H.iron,t);
    hoop(k,at(p,t,0,.55*w),y+foot*.61,.122*w,.037*w,.05*w,H.brass,t,0,360,12);
  }
  square(.5,h-cap,.12*cap,H.brass);
  square(.48,h-.88*cap,.88*cap,H.bronze,.012);
  k.record(p,.5*w,.5*w,y+h-cap,cap,a,H.brass,'point');
  for(const [f,r] of [[.32,.56],[.39,.51],[.78,.37]]){
    const z=y+foot+rise*f;
    k.drum(p,r*w,z-.047*w,.094*w,H.brass,12);
    k.drum(p,r*w*1.03,z-.028*w,.058*w,H.bronze,12);
    for(let i=0;i<8;i++)k.drum(at(p,a+Math.PI*i/4,r*w*.98),.052*w,z-.058*w,.116*w,H.gold,6);
  }
}

// Alternate the planes of interlocking eyes, including the first eye
// through the anchor and the last through the lug on the counterweight.
export function chain(k,p,top,bottom,a=0,size=.39) {
  const n=Math.max(1,Math.round((top-bottom)/(1.48*size)));
  const pitch=(top-bottom)/n,r=pitch/1.48;
  for(let i=0;i<n;i++)
    hoop(k,p,top-(i+.5)*pitch,r,.254*r,.34*r,i%2?H.iron:H.bronze,a+(i%2)*Math.PI/2,0,360,12);
}

export function pendant(k,p,top,drop,r,a=0) {
  const y=top-drop;
  chain(k,p,top,y+r*1.18,a,.263*r);
  k.drum(p,.335*r,y+.91*r,.391*r,H.bronze,10,.23*r);
  orb(k,p,y,r,a,H.brass);
  for(let i=0;i<4;i++)hoop(k,p,y,r*1.024,r*.058,r*.085,H.bronze,a+i*Math.PI/4,0,360,20);
  k.drum(p,r*1.037,y-.091*r,.182*r,H.bronze,24);
  k.drum(p,.246*r,y-1.32*r,.4*r,H.iron,8,.31*r);
}

// A corbel takes the load back to the masonry under the parapet.
export function hangingBay(k,p,a,drop,r=1.6){
  const end=at(p,a,0,1.43),root=at(p,a,0,-1.38);
  k.box(root,2.56,1.46,-4.1,4.12,H.stone,a);
  k.bar(root,end,2.8,-1.7,1.03,H.pale);
  k.bar(root,end,2.96,-1.22,.21,H.brass);
  for(const s of [-1,1])rod(k,at(root,a,s*.87),at(end,a,s*.87),-3.86,-1.36,.61,H.bronze);
  k.drum(end,.89,-2.21,1.54,H.bronze,8);
  pendant(k,end,-2.12,drop,r,a);
}

// The marble rim is cut level over a rough plinth. Each cluster of
// stone runs into the ledge above. Its long facets fall vertically.
export function outcrop(k,o,outline,y=-2.2,depth=16) {
  if(k.c.dressed){
    if(o[0]===k.part.x&&o[1]===k.part.z)k.crag=true;
    return crag(k,o,outline,y,depth);
  }
  for(const [i,p] of outline.entries()){
    const q=outline[(i+1)%outline.length],dx=q[0]-p[0],dz=q[1]-p[1];
    const a=Math.atan2(dz,dx),n=Math.ceil(Math.hypot(dx,dz)/3.76);
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n,m=[p[0]+dx*t,p[1]+dz*t];
      const f=(i*13+j*7)%11, l=depth*(.48+.049*f);
      const centre=u=>o.map((v,i)=>v+(m[i]-v)*u);
      const top=centre(.952+f*.0032), mid=centre(.926), end=centre(.79);
      const stone=(p,s)=>[[-1,-1],[.6,-1.4],[1,-.1],[.81,.8],[-.72,1.17],[-1.18,.45]]
        .map(([x,z])=>at(p,a,s*x,s*z));
      k.slab(stone(mid,1.85),y-l*.32,l*.32,H.base,stone(top,2.16));
      k.slab(stone(end,.38),y-l,.68*l,f%2?H.slate:H.dark,stone(mid,1.85));
    }
  }
}
