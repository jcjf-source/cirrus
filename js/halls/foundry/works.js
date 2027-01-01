// The Foundry uses the same bay and plate measurements from the rail
// to the roof. Coordinates are plan metres, heights relative to the deck.
import { made } from './made/made.js';
import { at,angle,box2,lerp,len,rad,solid,rod as greyRod,hoop as greyHoop,orb as greyOrb,wheel as greyWheel } from '../hours/kit.js';
export { at,angle,box2,lerp,len,rad,polar,solid,motion } from '../hours/kit.js';
export const rod=made('rod',greyRod),hoop=made('hoop',greyHoop),orb=made('orb',greyOrb),wheel=made('wheel',greyWheel);

export const F={
  stone:0x998e81, ash:0x837d76, pale:0xc5b7a2, white:0xddd0b6, slate:0x615e5b,
  iron:0x45434a, steel:0x827977, lead:0x575259, black:0x2c2b30, coal:0x1d1c20,
  copper:0xaa6748, rust:0x764635, bronze:0x896345, brass:0xca9354, gold:0xe3b66c,
  teal:0x477b79, oxide:0x69938a, pool:0x366573, glass:0x98b3bb, mist:0xb2cbd0,
  ember:0xd3410b, fire:0xff7a13, hot:0xffc64a, whiteHot:0xffedaf,
};
export const sides=[-1,1], axis=(p,a=0)=>(x=0,z=0)=>at(p,a,x,z);
export const line=(p,q,n)=>Array.from({length:n+1},(_,i)=>lerp(p,q,i/n));
export const centre=k=>[k.part.x,k.part.z];
export const face=(p,q)=>angle(p,q)-Math.PI/2;
export function light(k,draw){
  const old=k.layer;
  if(old!=='surrounds')k.layer='light';
  try{draw();}finally{k.layer=old;}
}

// Track orientation is taken from the fitted bridge, including the run
// back onto the landing. Local Z faces back along the approach.
export function approach(k,id,inset=0,end=false){
  const b=k.c.lay.road(id), d=angle(b.A,b.C);
  const p=at(b.A,d,end?b.s1+inset:b.s0-inset),a=d+(end?-1:1)*Math.PI/2;
  return {p,a,t:axis(p,a),b};
}
export function opening(k,id,left,right){
  if(!k.fit)return;
  const {lay}=k.c,b=lay.road(id),d=angle(b.A,b.C);
  k.fit.openings.push({what:k.part.id+' / '+id,
    a:at(b.A,d,-lay.P[b.a].bound),b:at(b.C,d,lay.P[b.b].bound),left,right});
  const p=lerp(left,right,.5);
  k.fit.approaches.push({what:k.part.id+' / '+id,a:at(p,d,-3),b:at(p,d,3),width:3});
}
export function routeGate(k,id,inset,end=false,h=14,iron=false,w=2.4){
  const o=approach(k,id,inset,end);
  const span=2*o.b.w+w+.8;
  const posts=arch(k,o.p,o.a,span,h,w,iron);
  opening(k,id,...posts);
  return {...o,span,posts};
}

// A blind or pierced Gothic head, struck with the compass from the
// spring line. Both intrados and projecting ribs use the same radii.
export const lancet=made('lancet',function lancet(k,p,a,span,h,rise,d,col=F.stone,trim=F.pale){
  const r=span/2, y=h-rise, R=(r*r+rise*rise)/(2*r),t=axis(p,a);
  const half=Math.atan2(rise,R-r),n=r>6?10:7;
  const pt=(i,s)=>[s*(r-R*(1-Math.cos(half*i/n))),y+R*Math.sin(half*i/n)];
  const top=h+Math.min(r*.21,1.23),band=Math.min(r*.126,.41);
  for(const s of sides)for(let i=0;i<n;i++){
    const l=pt(i,s),q=pt(i+1,s);
    k.section(p,a,[l,q,[q[0],top],[l[0],top]],d,col);
    rod(k,t(l[0]),t(q[0]),l[1],q[1],band,trim,d+.22);
  }
  k.box(p,span,d+.34,top-.11,.27,F.iron,a);
  k.box(p,span,d+.49,top+.15,.17,F.brass,a);
  k.box(p,span,d+.61,top+.31,.37,trim,a);
  k.section(p,a,[[-band*.67,h-band],[band*.67,h-band],[band*1.22,top],[band*-1.22,top]],d+.44,F.bronze);
});

export const course=made('course',function course(k,p,a,w,d,y,h=.64,col=F.pale) {
  k.box(p,w*.93,d*.93,y,h*.32,F.slate,a);
  k.box(p,w*.96,d*.96,y+h*.31,h*.23,F.bronze,a);
  k.box(p,w,d,y+h*.53,h*.47,col,a);
});

export const pinnacle=made('pinnacle',function pinnacle(k,p,a,y,w=1.5,h=4,col=F.slate){
  k.box(p,w,w,y,h*.13,F.pale,a);
  k.box(p,w*.91,w*.91,y+h*.13,h*.06,F.brass,a);
  k.slab(box2(p,w*.84,w*.84,a),y+h*.19,h*.77,col,box2(p,w*.04,w*.04,a));
  k.record(p,w*.8,w*.8,y+h*.19,h*.77,a,col,'spire');
  k.drum(p,w*.066,y+h*.94,h*.16,F.brass,6,w*.016,a);
});

export const pier=made('pier',function pier(k,p,a,h,w=2.5,d=w,iron=false,y=0){
  const t=axis(p,a), c=iron?F.iron:F.stone, trim=iron?F.lead:F.pale;
  const foot=Math.min(h*.18,w*.47);
  k.box(p,w,d,y,foot*.52,c,a,'pier');
  k.box(p,w*.94,d*.94,y+foot*.51,foot*.35,trim,a);
  k.box(p,w*.89,d*.89,y+foot*.85,foot*.15,F.bronze,a);
  k.box(p,w*.7,d*.73,y+foot*.99,h-1.92*foot,c,a,'pier');
  for(const s of sides){
    k.box(t(0,d*.369*s),w*.29,.098,y+foot,h-2*foot,iron?F.black:F.slate,a);
    for(const v of sides)k.box(t(v*w*.313,d*.333*s),w*.157,d*.156,
      y+foot,h-1.97*foot,trim,a);
  }
  course(k,p,a,w,d,y+h-foot,foot,trim);
  if(!y)solid(k,p,w,d,a);
});

export function arch(k,p,a,span,h,w=2.6,iron=false,y=0){
  const t=axis(p,a), pts=sides.map(s=>t(s*span/2));
  const d=1.22*w,rise=Math.min(span*.635,h*.53);
  for(const q of pts){
    pier(k,q,a,h-rise+.27,w,d,iron,y);
    k.box(q,w*.79,d*.81,y+h-rise+.25,rise+Math.min(span*.105,1.23)+.4,iron?F.iron:F.stone,a);
    k.box(q,w*.86,d*.84,y+h+Math.min(span*.105,1.23)+.63,.39,iron?F.steel:F.pale,a);
  }
  lancet(k,p,a,span-w*.47,y+h,rise,d*.63,iron?F.black:F.stone,iron?F.steel:F.pale);
  return pts;
}

export function arcade(k,pts,h=15,w=2.37,iron=false,y=0) {
  const last=pts.length-1,d=w*1.14;
  const rise=Math.min(h*.52,Math.min(...pts.slice(1).map((q,i)=>len(pts[i],q)))*.63);
  pts.forEach((p,i)=>{
    const a=angle(pts[Math.max(0,i-1)],pts[Math.min(i+1,last)]);
    pier(k,p,a,h-rise+.29,w,d,iron,y);
    k.box(p,w*.84,d*.84,y+h-rise+.23,rise+.98,iron?F.iron:F.stone,a);
    if(!i)return;
    const u=pts[i-1];
    lancet(k,lerp(u,p,.5),angle(u,p),len(u,p)-w*.46,y+h,rise,d*.61,
      iron?F.black:F.stone,iron?F.steel:F.pale);
  });
}

// Two flanges carry a crossed web. The ends are the actual column axes.
export const truss=made('truss',function truss(k,p,a,w,y,h=1.8,d=1.2){
  const t=axis(p,a),n=Math.max(2,Math.round(w/(h*1.34)));
  for(const r of [0,.79]){
    k.box(p,w,d,y+h*r,h*.21,F.black,a);
    k.box(p,w,d+.09,y+h*(r+.035),h*.046,F.bronze,a);
  }
  for(let j=0;j<n;j++){
    const l=t((j/n-.5)*w),q=t(((j+1)/n-.5)*w);
    rod(k,l,q,y+.17*h,y+.84*h,.134*h,F.iron,d*.7);
    rod(k,l,q,y+.84*h,y+.17*h,.103*h,F.steel,d*.52);
    if(j)k.box(l,.17*h,d*.76,y+.18*h,.65*h,F.bronze,a);
  }
});

export function frame(k,p,a,span,h,w=2.35,d=3.06,y=0){
  const t=axis(p,a),pts=sides.map(s=>t(s*span/2)),beam=Math.min(2.36,h*.15);
  for(const [i,s] of sides.entries()){
    const q=pts[i];
    pier(k,q,a,h-beam+.2,w,d,true,y);
    k.box(q,w*.92,d*.75,y+h-beam,beam,F.steel,a);
    rod(k,q,t((span/2-Math.min(4,span*.18))*s),y+h*.59,y+h-beam*.8,w*.21,F.bronze,d*.47);
  }
  truss(k,p,a,span+w*.85,y+h-beam,beam,d*.6);
  return pts;
}

// A box girder with bolted cheeks and a cap. Short raised stocks and
// transport crates are aligned with the rails they serve.
export const plinth=made('plinth',function plinth(k,p,a,w,d,h=1.15,col=F.iron,y=0){
  k.box(p,w,d,y,h*.24,F.slate,a);
  k.box(p,w*.92,d*.91,y+h*.24,.57*h,col,a);
  k.box(p,w*.95,d*.97,y+h*.81,h*.19,F.steel,a);
  if(!y)solid(k,p,w,d,a);
});

export const apron=made('apron',function apron(k,p,a,w,d,h=5){
  k.box(p,w,d,-1.2,1.2,F.stone,a);
  k.box(p,w*.92,d*.94,-1.79,.63,F.iron,a);
  k.slab(box2(p,w*.74,d*.7,a),-h,h-1.78,F.slate,box2(p,w*.88,d*.9,a));
  k.fit?.decks.push({P:box2(p,w,d,a),y:k.y});
});

export const chain=made('chain',function chain(k,p,top,bottom,r=.12,a=0){
  k.drum(p,r*.71,bottom,top-bottom,F.black,6);
  const n=Math.max(2,Math.round((top-bottom)/(r*4)));
  for(let i=0;i<n;i++){
    const y=bottom+(i+.5)*(top-bottom)/n;
    k.box(p,r*2.1,r*.78,y-(top-bottom)/n*.41,(top-bottom)/n*.82,F.steel,a+(i%2)*Math.PI/2);
  }
});

export const lamp=made('lamp',function lamp(k,p,a=0,h=5.5,base=0){
  const r=Math.min(h*.084,.63);
  k.box(p,r*2.55,r*2.55,base,.16*h,F.slate,a);
  if(!base)solid(k,p,r*2.55,r*2.55,a);
  k.drum(p,r*.48,base+.16*h,h*.5,F.iron,8,r*.32);
  k.drum(p,r,base+.61*h,.07*h,F.bronze,6,r*.83,a);
  light(k,()=>k.drum(p,r*.73,base+.68*h,.198*h,F.hot,6,r*.91,a));
  for(let j=0;j<6;j++){
    const b=a+j*Math.PI/3;
    rod(k,at(p,b,r*.81),at(p,b,r*.98),base+.68*h,base+.88*h,r*.16,F.iron);
  }
  k.drum(p,r*1.14,base+.875*h,.124*h,F.iron,6,r*.08,a);
});

export const rail=made('rail',function rail(k,p,q,y=0,h=1.16,a=angle(p,q)){
  const n=Math.ceil(len(p,q)/1.02);
  k.bar(p,q,.31,y,.21,F.iron);
  k.bar(p,q,.23,y+h-.22,.16,F.iron);
  k.bar(p,q,.29,y+h-.06,.09,F.bronze);
  for(let i=0;i<=n;i++){
    const w=i===0||i===n?.32:.144;
    k.box(lerp(p,q,i/n),w,w,y+.19,h-.28,F.steel,a);
  }
});
