// The Archive has two scales. The furniture tells us where a reader
// worked. Twin-storey arches and crane rails carry the weight overhead.
import {piece,C,E,sides,at,angle,lerp,len,solid,hoop,rod,motion,trim,foot,lit,
  cabinet,contents,page,candle,lamp} from './craft.js';

export const pier=piece('pier',function(k,p,a,h,w=2.14,d=w,y=0,pale=false) {
  const shade=pale?C.pale:C.edge, cap=pale?C.linen:C.ash;
  if(!y)solid(k,p,w,d,a);
  k.box(p,w,d,y,.41,shade,a,'pier');
  k.box(p,w*.92,d*.92,y+.41,.45,cap,a,'pier');
  k.box(p,w*.76,d*.76,y+.86,h-1.67,shade,a,'pier');
  for(const s of sides)for(const t of sides) {
    const q=at(p,a,w*.352*s,d*.352*t);
    trim(k,q,.14*w,.14*d,y+.83,h-1.61,cap,a);
  }
  k.box(p,w*.94,d*.94,y+h-.84,.26,pale?C.steel:C.bronze,a,'pier');
  k.box(p,w,d,y+h-.59,.59,cap,a,'pier');
  for(const i of [1.18,h-1.32])trim(k,p,w*.86,d*.86,y+i,.15,pale?C.ash:C.steel,a);
});

// A small group of physical strokes, in the vertical plane. Unlike a
// printed label, the index letter hangs from a pair of iron ties.
const A=[[-.47,0,0,1],[0,1,.47,0],[-.31,.36,.31,.36]];
const strokes={
  A,'Æ':[[-.55,0,-.04,1],[-.04,1,-.04,0],[-.34,.39,-.04,.39],
    [-.04,1,.52,1],[-.04,.5,.43,.5],[-.04,0,.52,0]],
  Z:[[-.42,1,.42,1],[.42,1,-.42,0],[-.42,0,.42,0]],
  R:[[-.38,0,-.38,1],[-.38,1,.16,1],[.16,1,.39,.79],[.39,.79,.17,.54],[.17,.54,-.38,.54],[-.05,.54,.42,0]],
  G:[[.36,.89,-.22,.98],[-.22,.98,-.4,.67],[-.4,.67,-.4,.19],[-.4,.19,.04,0],[.04,0,.36,.16],[.36,.16,.36,.49],[.36,.49,.03,.49]],
  H:[[-.4,0,-.4,1],[.4,0,.4,1],[-.4,.5,.4,.5]],
  I:[[-.35,1,.35,1],[0,1,0,0],[-.35,0,.35,0]],
  K:[[-.34,0,-.34,1],[-.34,.48,.37,1],[-.15,.63,.4,0]],
  L:[[-.35,1,-.35,0],[-.35,0,.35,0]],
  T:[[-.45,1,.45,1],[0,1,0,0]],
};

export function letter(k,p,a,y,size,text,fall=1.5,swing=false) {
  const hook=y+size+fall;
  const draw=()=>{
    for(const s of sides) {
      const q=at(p,a,s*.34*size);
      rod(k,q,q,hook,y+size,.033*size,C.iron);
      trim(k,q,size*.1,size*.135,hook-size*.061,size*.089,C.brass,a);
    }
    if(!text)return;
    k.box(p,1.1*size,.091*size,y+.984*size,.076*size,C.bronze,a);
    for(const [x,h,z,t] of strokes[text]) {
      const q=at(p,a,x*size),r=at(p,a,z*size);
      rod(k,q,r,y+h*size,y+t*size,.142*size,C.bronze,.116*size);
      rod(k,q,r,y+h*size,y+t*size,.088*size,C.lightBrass,.136*size);
    }
  };
  if(swing)motion(k,p,hook,a,'swing',.47,draw,0,.042);
  else draw();
}

// A single trussed iron beam. Both chords extend to the same end shoes.
export const truss=piece('truss',function(k,p,a,w,y,h=1.37) {
  const n=Math.ceil(w/(1.41*h));
  for(const t of [0,h-.19])k.box(p,w,.58,y+t,.2,C.iron,a);
  for(let i=0;i<n;i++){
    const end=j=>at(p,a,w*((i+j)/n-.5));
    rod(k,end(0),end(1),y+(i%2?h-.09:.09),y+(i%2?.09:h-.09),.17,C.steel,.28);
  }
  for(const s of sides)k.box(at(p,a,s*(w-.39)/2),.43,.85,y-.07,h+.14,C.bronze,a);
});

export function hanging(k,p,a,hook,w,h,kind='struck',drop=1) {
  const y=hook-h-drop;
  page(k,p,a,y,w,h,kind);
  k.box(p,w+.4,.23,y+h-.14,.175,C.bronze,a);
  for(const s of sides) {
    const q=at(p,a,s*w*.39);
    rod(k,q,q,hook,y+h-.41,.087,C.iron);
    k.box(q,.23,.31,y+h-.49,.42,C.brass,a);
  }
}

export function gantry(k,p,a,w,h,kind='struck',count=1) {
  for(const s of sides)pier(k,at(p,a,s*w*.5),a,h,2.31,2.51);
  truss(k,p,a,w+1.53,h);
  for(let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*w/(count+.31);
    hanging(k,at(p,a,x),a,h,Math.min(6.82,.7*w/count),h*(i%2?.53:.62),kind,1.21);
  }
}

export const rail=piece('rail',function(k,p,q,y,h=1.12) {
  const a=angle(p,q),n=Math.ceil(len(p,q)/.96);
  k.bar(p,q,.26,y,.15,C.iron);
  k.bar(p,q,.39,y+h-.18,.18,C.wood);
  for(let i=0;i<=n;i++){
    const w=i===0||i===n?.3:.139;
    k.box(lerp(p,q,i/n),w,w,y+.14,h-.31,C.iron,a);
  }
});

export const rib=piece('rib',function(k,p,a,y,r,d,w=.91,pale=false) {
  const n=r>8?20:12;
  hoop(k,p,y,r,w,d,pale?C.pale:C.edge,a,-90,90,n);
  hoop(k,p,y,r,.19,d+.15,pale?C.linen:C.ash,a,-90,90,n);
  hoop(k,p,y,r-w+.18,.19,d+.19,pale?C.ash:C.bronze,a,-90,90,n);
  k.section(p,a,[[-.61,y+r+.16],[.61,y+r+.16],[.36,y+r-w-.19],[-.36,y+r-w-.19]],d+.32,pale?C.bleached:C.ash);
});

export function opening(k,b,p,a,span) {
  if(!k.fit)return;
  const q=angle(b.A,b.C);
  k.fit.openings.push({what:b.id,a:at(b.A,q,-18),b:at(b.C,q,18),left:at(p,a,-span/2),right:at(p,a,span/2)});
}

// Place the gateway on the approach rather than on the nearest room
// axis. Positive inset puts both feet back on the landing.
export function threshold(k,id,inset=4) {
  const b=k.c.lay.road(id),a=angle(b.A,b.C)+E;
  return {p:at(b.A,a,0,inset-b.s0),a,b};
}

export function exit(k,inset=4) {
  const end=k.c.lay.plan.items.find(q=>q.type==='exit');
  const b={A:[k.part.x,k.part.z],C:[end.x,end.y],id:end.id};
  const a=angle(b.A,b.C)+E;
  return {p:at(b.C,a,0,-inset),a,b};
}

export function gate(k,{p,a,b},span=14,h=16,style='barred',text='') {
  const pale=style==='white',w=2.42,r=(span+1.34)/2,spring=h-r;
  opening(k,b,p,a,span);
  // Save the actual axis back into the room so the last part of its
  // floor stripe passes through the centre, even on a diagonal approach.
  (k.thresholds??=new Map()).set(b.id,at(p,a,0,2.24));
  for(const s of sides){
    const q=at(p,a,s*span/2);
    pier(k,q,a,spring,w,3,0,pale);
    for(const f of sides){
      const t=at(q,a,0,f*1.44);
      k.box(t,1.12,.96,3.22,.39,pale?C.ash:C.iron,a);
      lamp(k,t,3.61,1.89,a);
    }
  }
  rib(k,p,a,spring,r,2.59,1.39,pale);
  if(style==='barred'){
    const n=Math.floor(r/.79);
    for(let i=-n+1;i<n;i++){
      const u=i*(r-.98)/n,top=spring+Math.sqrt((r-1.15)**2-u*u);
      k.box(at(p,a,u),.143,.18,spring,top-spring+.24,C.iron,a);
    }
    k.box(p,span,.56,spring-.21,.33,C.iron,a);
    k.box(p,span,.62,spring-.23,.1,C.brass,a);
  }
  if(text)letter(k,p,a,h-6.15,4.17,text,1.38,style==='swing');
}

// A high loading gallery with an open ladder. Its feet lie outside the
// master case footprint; provide a close-fitting stop under the incline.
export const ladder=piece('ladder',function(k,p,a,y,h,w=1.68) {
  const run=h*.18,u=at(p,a,0,run);
  for(const s of sides) {
    const v=at(p,a,s*w*.5);
    rod(k,at(v,a,0,run),v,y,y+h,.21,C.wood,.24);
    hoop(k,at(v,a,0,run),y+.26,.31,.14,.18,C.bronze,a+E,0,360,10);
  }
  for(let i=1;i<h/.63;i++)k.box(at(p,a,0,run*(1-.63*i/h)),w,.25,y+.63*i,.129,C.wood,a);
  if(!y)solid(k,lerp(p,u,.5),w+.31,run+.66,a);
});

export function bank(k,p,a,w,h,n,kind='books',d=3,climb=-1) {
  const bays=cabinet(k,p,a,w,h,d,kind,n);
  const face=at(p,a,0,d/2);
  k.box(face,w+.24,.67,h-.46,.24,C.bronze,a);
  if(climb>=0)ladder(k,at(bays[climb],a,0,d*.5+.29),a,0,h-.35);
  if(h>11){
    k.box(face,w+.22,2.41,h*.49,.38,C.wood,a);
    const ends=sides.map(s=>at(face,a,w*.49*s,1.06));
    rail(k,...ends,h*.49+.38);
    for(const x of [-.36,0,.36]) {
      const q=at(face,a,w*x);
      rod(k,q,at(q,a,0,1.08),h*.49-1.46,h*.49,.26,C.bronze);
    }
  }
  return bays;
}

// Place the arcade at the water's edge beyond the coping. Its gallery
// has an open back only when a sightline was explicitly requested.
export const facade=piece('facade',function(k,p,a,n,span=12,h=23,kind='books') {
  const pale=kind==='white',bay=[],spring=h-span*.5-1.32,depth=4.62;
  const wall=at(p,a,0,-1.08);
  foot(k,wall,span*n+3,6.56,a);
  k.box(wall,span*n+3,depth,0,.83,pale?C.pale:C.shale,a);
  for(let i=0;i<=n;i++){
    const q=at(p,a,(i-n/2)*span);
    pier(k,q,a,h,2.87,3.83,.83,pale);
    if(i===n)continue;
    const t=at(q,a,span/2);
    bay.push(t);
    if(kind!=='open'){
      const back=at(t,a,0,-2.48);
      k.box(back,span,2.12,.83,h-.44,pale?C.pale:C.umber,a);
      const front=at(t,a,0,-1.42);
      if(kind==='window'){
        const w=span-3.18;
        lit(k,()=>trim(k,front,w,.12,h*.43,h*.46,C.window,a));
        for(let j=-2;j<=2;j++)trim(k,at(front,a,j*w/5,.13),.18,.35,h*.43,h*.46,C.steel,a);
        for(const y of [.47,.57,.78])trim(k,front,w,.48,y*h,.19,C.iron,a);
        contents(k,front,a,w,1,h*.32,'books',i);
      }else if(kind==='books'||kind==='drawers'){
        for(const j of [0,1])contents(k,front,a,span-2.37,1+j*h*.4,h*.39,kind,i+j*n);
      }else if(kind==='white'){
        hanging(k,t,a,h-.27,span*.65,h*.72,'white');
      }else{
        for(let j=-4;j<=4;j++)trim(k,at(front,a,j*(span-2.41)/9,.11),.19,.41,.83,h-.44,C.iron,a);
      }
    }
    rib(k,t,a,spring,span*.5+.61,2.14,1.11,pale);
    const low=h*.39;
    rib(k,t,a,low-span*.42,span*.5+.4,2.03,.81,pale);
    k.box(t,span,4.11,low+.14,.67,pale?C.linen:C.oak,a);
    rail(k,at(t,a,-span*.49,1.74),at(t,a,span*.49,1.74),low+.81);
    if(kind!=='white'&&kind!=='open')lamp(k,at(t,a,0,1.37),low+.81,2.33,a);
  }
  for(const [y,d,c] of [[h-1.15,3.81,pale?C.pale:C.iron],[h-.61,4.27,pale?C.bleached:C.ash]])
    k.box(p,n*span+3.21,d,y,.77,c,a);
  return bay;
});


// A low eave of boxes and candles borders each well. A dark grate caps
// the well inside the walking footprint. The full pool outside is open.
export function well(k,p,a,w=5,d=4) {
  solid(k,p,w,d,a);
  k.box(p,w,d,0,.22,C.edge,a);
  k.box(p,w-.36,d-.36,.22,.036,C.ink,a);
  for(const s of sides) {
    k.box(at(p,a,s*(w-.36)/2),.36,d,.22,.19,C.bronze,a);
    k.box(at(p,a,0,s*(d-.36)/2),w,.36,.22,.19,C.bronze,a);
    for(const v of [-1,0,1])candle(k,at(p,a,v*.31*w,s*(d-.36)/2),.41,(v===s?.81:.5));
  }
  for(let i=1;i<8;i++)trim(k,at(p,a,w*(i/8-.5)),.092,d-.54,.26,.074,C.iron,a);
}

export const tiles=piece('tiles',function(k,p,a,n=3,m=3,d=2.83) {
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const q=at(p,a,d*(i-(n-1)/2),d*(j-(m-1)/2));
    trim(k,q,d-.03,d-.03,.017,.005,C.edge,a);
    trim(k,q,d-.25,d-.25,.022,.005,C.stone,a);
    for(const s of sides)for(const t of sides)
      trim(k,at(q,a,s*d*.33,t*d*.33),.19,.19,.027,.003,C.shale,a);
  }
});

export const cupboard=piece('cupboard',function(k,p,a,kind='drawers',h=9.53) {
  cabinet(k,p,a,23.48,h,3.56,kind,3);
  for(const s of sides){
    const q=at(p,a,10.2*s,9.26);
    cabinet(k,q,a-s*E,14.72,h*.83,3.05,kind,2);
  }
  const beam=at(p,a,0,9.26);
  truss(k,beam,a,21.5,h*.83,1.06);
  for(const s of sides)hanging(k,at(beam,a,s*5.4),a,h*.83,3.8,h*.37,'struck',.81);
});

// Distant retaining walls enclose the same body of water as the near
// piers. Leave the central roof open for high-angle exploration.
export const enclosure=piece('enclosure',function(k,white=false) {
  const outline=k.c.lay.P.flatMap(p=>p.outline);
  const low=[],high=[];
  for(const i of [0,1]){
    const values=outline.map(p=>p[i]);
    low.push(Math.min(...values)-27);
    high.push(Math.max(...values)+27);
  }
  const mid=lerp(low,high,.5),masonry=white?C.pale:C.shale;
  for(let i=0;i<4;i++){
    const a=i*E,w=high[i%2]-low[i%2],d=high[1-i%2]-low[1-i%2];
    const p=at(mid,a,0,-d/2),n=Math.ceil(w/24),span=w/n;
    foot(k,p,w+3,5,a);
    for(let j=0;j<n;j++){
      const q=at(p,a,span*(j+.5-n/2));
      k.box(q,span+.015,4,0,65,masonry,a);
      const t=at(q,a,0,2.13);
      k.box(t,span*.82,.48,2,34,white?C.bone:C.iron,a);
      for(let v=-2;v<=2;v++)
        trim(k,at(t,a,v*span*.138,.32),span*.114,.19,28,21,white?C.bleached:C.ash,a);
      for(const h of [0,14,28,50])k.box(q,span+.12,5.71,h,1.13,white?C.linen:C.edge,a);
      k.box(at(q,a,-span/2,2),2.96,5.42,0,53,masonry,a);
      hoop(k,t,27,span*.497,1.82,2.21,white?C.ash:C.edge,a,-90,90,10);
    }
  }
});
