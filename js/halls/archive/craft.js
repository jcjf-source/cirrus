// Walnut, ink and paper. All measurements in metres. Front faces look
// down the local +Z axis. A bookcase, its ladder and its collision use
// the same plane, even when it follows a curved wall.
import {at, angle, len, lerp, polar, rad, box2, solid, hoop, rod, motion, wheel} from '../hours/kit.js';
export {at, angle, len, lerp, polar, rad, box2, solid, hoop, rod, motion, wheel};

export const E=Math.PI/2, S=Math.PI, W=-E;
export const sides=[-1,1];
export const C={
  bone:0xc8b79c, stone:0x796f63, ash:0x9c8d77, edge:0x675846, shale:0x48443f, dark:0x29272a,
  oak:0x614333, wood:0x865d42, burl:0xa0734e, leather:0x713933, umber:0x462c28, recess:0x211c1f,
  iron:0x3c393b, steel:0x665e56, bronze:0x815936, brass:0xb0834f, lightBrass:0xcfaa6b,
  cream:0xd4be93, paper:0xe9d5b0, linen:0xe7dfca, bleached:0xf6f1e1, pale:0xc3bdb0,
  print:0x684f43, black:0x251e23, ink:0x171820, red:0xa82b27, cord:0x721e20, wax:0xc24331,
  coal:0xee9448, flame:0xffe3a2, window:0xe3d8b6, gold:0xffcc62,
};

// A piece with a finished version (made/kit.js, or a level's own in made/arrival.js and its neighbours). For a visitor the grey piece
// runs unseen, so that what blocks the way is the same in both models, and the finished one is drawn in its place.
export function piece(name,grey) {
  return function(k,...args) {
    const fine=k.muted?null:k.made?.[name];
    if(!fine)return grey(k,...args);
    if(fine.after){const kept=grey(k,...args);fine.after(k,...args);return kept;}
    const kept=k.quiet(()=>grey(k,...args));
    fine(k,...args);
    return kept;
  };
}

export function lit(k,draw) {
  const saved=k.layer;
  k.layer='light';
  draw();
  k.layer=saved;
}

// Small relief is part of its host. The shelf and the writing face
// carry the contact and the solid, down to the floor.
export function trim(k,p,w,d,y,h,c,a=0) {
  k.slab(box2(p,w,d,a),y,h,c);
}

export function ringStop(k,p,r,n=16,a=0) {
  if(k.layer!=='surrounds')k.stop(Array.from({length:n},(_,i)=>at(p,a+2*S*i/n,r)));
}

// A large low drum needs the actual faces for contact. A single square
// proxy would also occupy the gaps outside its corners.
export function plinth(k,p,r,y,h,c,n=12,t=r,phase=S/n) {
  const step=2*S/n,R=Math.max(r,t);
  const loop=v=>Array.from({length:n},(_,i)=>at(p,phase+step*i,v));
  k.slab(loop(r),y,h,c,loop(t));
  for(let j=0;j<n/2;j++)
    k.record(p,R*2*Math.cos(S/n),R*2*Math.sin(S/n),y,h,phase+step*(j+.5),c,'plinth');
}

export const foot=piece('foot',function(k,p,w,d,a=0) {
  const span=Math.max(1.5,k.y+8);
  k.box(p,w,d,-span,span,C.shale,a,'footing');
  trim(k,p,w+.11,d+.11,-1.37,.42,C.edge,a);
  k.fit?.decks.push({P:box2(p,w,d,a),y:k.y});
});

export function frame(k,p,a,w,d,y,h,base=C.oak,edge=C.bronze) {
  k.box(p,w,d,y,h,base,a);
  for(const s of sides)trim(k,at(p,a,s*(w-.15)/2),.15,d+.06,y,h,edge,a);
  for(const t of [y,y+h-.14])trim(k,p,w,d+.075,t,.14,edge,a);
}

// Two eyelets on the left, a torn bottom corner on the right. The
// margins are real cut-outs. The same sheet turns up in every hall.
export const page=piece('page',function(k,p,a,y,w,h,kind='struck') {
  const blank=kind==='white'||kind==='blank', marked=kind!=='white';
  const color=kind==='white'?C.bleached:C.paper,d=.07;
  const part=(xy,c=color,depth=d,ctr=p)=>k.section(ctr,a,xy.map(([x,v])=>[(x-.5)*w,y+(1-v)*h]),depth,c);
  const rect=(x,u,t,b)=>part([[x,t],[u,t],[u,b],[x,b]]);
  if(marked) {
    rect(0,.047,0,1);
    rect(.143,.77,0,1);
    let top=0;
    for(const v of [.22,.69]){
      const r=.048*w/h;
      rect(.047,.143,top,v-r);
      for(const s of sides)for(const t of sides){
        const x=.095+s*.048,z=v+t*r;
        part([[x,z],[x,v],[.095+s*.034,v+t*r*.707],[.095,z]]);
      }
      top=v+r;
    }
    rect(.047,.143,top,1);
    part([[.77,0],[1,0],[1,.84],[.77,1]]);
  } else {
    part([[0,0],[.35,0],[.35,.97],[0,1]]);
    part([[.35,0],[.74,0],[.74,1],[.35,.97]]);
    part([[.74,0],[1,0],[1,.95],[.74,1]]);
  }
  k.record(p,w,d,y,h,a,color,'sheet');
  if(blank)return;
  for(let j=0;j<16;j++){
    const short=(j*7)%9, v=.11+j*.046;
    trim(k,at(p,a,-w*.009*short,.039),w*(.64-.019*short),.015,y+h*(1-v),h*(j?.01:.025),C.print,a);
  }
  if(kind==='struck') {
    const q=at(p,a,0,.057),seed=Math.abs(Math.round(p[0]*3+p[1]*7))%5;
    for(const [v,t] of [[.165+.031*seed,.051-.024*seed],[.69-.023*seed,.013*seed-.027]]) {
      part([[.1,v],[.94,v+t],[.93,v+.09+t],[.16,v+.086]],C.black,.021,q);
      for(const x of [.24,.29,.81]) {
        const z=v+t*x+.08;
        part([[x,z],[x+.019,z],[x+.007,z+.1*(1+x)]],C.black,.021,q);
      }
    }
    if(seed%2)part([[.18,.49],[.77,.37],[.86,.42],[.24,.55]],C.black,.021,q);
    else if(seed!==2)part([[.18,.34],[.89,.49],[.84,.57],[.21,.41]],C.black,.021,q);
  }
});

// A taper and its luminous wick. The flame is shaped to stay legible
// among dark shelves from the high game camera.
export const candle=piece('candle',function(k,p,y,h=.68,r=.112) {
  k.drum(p,r*1.12,y,h*.09,C.bronze,7);
  k.drum(p,r,y+.085*h,h*.915,C.cream,7,r*.89);
  lit(k,()=>{
    k.drum(p,r*.81,y+h,h*.24,C.coal,6,r*1.02);
    k.drum(p,r,y+1.24*h,h*.32,C.flame,6,.012);
  });
});

export const lamp=piece('lamp',function(k,p,y,h=2.5,a=0) {
  const r=.18*h,neck=y+.66*h;
  k.drum(p,r*.86,y,.08*h,C.bronze,8,r*.57);
  k.drum(p,r*.26,y+.08*h,.58*h,C.iron,8);
  k.drum(p,r,y+.64*h,.064*h,C.brass,8,r*1.09);
  lit(k,()=>k.drum(p,r*.72,neck+.04*h,.21*h,C.flame,8,r*.51));
  for(const s of sides)for(const t of sides)
    trim(k,at(p,a,s*.48*r,t*.48*r),.09*r,.09*r,neck,.26*h,C.bronze,a);
  k.drum(p,r*.98,y+.91*h,.13*h,C.bronze,8,.13*r);
  k.drum(p,r*.16,y+1.04*h,.053*h,C.brass,8,.08*r);
});

export const watchfire=piece('watchfire',function(k,p,a=0,y=0,r=1.12,white=false) {
  if(!y)ringStop(k,p,r);
  for(const [v,b,h,q,c] of [[1,0,.24,.92,C.edge],[.84,.24,.24,.62,white?C.pale:C.bronze],
      [.62,.48,.74,.45,white?C.bleached:C.iron],[.5,1.22,.35,.94,C.bronze],[1,1.57,.16,.97,C.brass]])
    k.drum(p,v*r,y+b*r,h*r,c,10,q*r);
  for(const [x,z,h] of [[-.52,-.18,.81],[0,-.3,1.18],[.47,-.06,.64],[-.14,.41,.49]])
    candle(k,at(p,a,x*r,z*r),y+1.73*r,h*r,.136*r);
});

export const book=piece('book',function(k,p,a,y,w=1.24,h=.34,c=C.leather,blank=false) {
  const d=w*.75,t=.17*h;
  k.box(p,w,d,y,t,c,a);
  trim(k,p,w*.94,d*.92,y+t,h-2*t,blank?C.bleached:C.cream,a);
  trim(k,at(p,a,0,.45*d),w,d*.1,y+t,h-2*t,c,a);
  trim(k,p,w,d,y+h-t,t,c,a);
  if(!blank)for(const s of sides){
    trim(k,at(p,a,s*.33*w),.059*w,d*1.024,y,h*1.02,C.bronze,a);
    trim(k,at(p,a,s*.36*w),.011*w,d*1.026,y,h*1.03,C.brass,a);
  }
  k.record(p,w,d,y,h,a,c,'folio');
});

export const stack=piece('stack',function(k,p,a,w=2.3,h=2.8,paper=false,y=0) {
  const n=Math.ceil(h/.48),d=w*.74;
  if(!y)solid(k,p,w*1.07,d*1.12,a);
  for(let i=0;i<n;i++){
    const b=a+.064*Math.sin(5*i+1),t=h/n;
    if(!paper)book(k,p,b,y+i*t,w,t,[C.oak,C.leather,C.iron][i%3]);
    else{
      k.box(p,w,d,y+i*t,t,C.cream,b);
      trim(k,p,w*1.03,d*1.03,y+(i+.84)*t,t*.11,C.paper,b);
      if(i===n-1){
        trim(k,p,w*.137,d*1.014,y+i*t,t*1.02,C.cord,b);
        k.drum(p,w*.12,y+h,.082,C.wax,9);
      }
    }
  }
});

export const desk=piece('desk',function(k,p,a=0,w=7,d=3,kind='desk') {
  const h=1.48;
  solid(k,p,w,d,a);
  for(const s of sides) {
    const q=at(p,a,.39*w*s);
    frame(k,q,a,.166*w,d*.86,0,h-.22,C.umber,C.oak);
    k.box(q,.19*w,d*.94,0,.21,C.edge,a);
    trim(k,q,.19*w,d*.95,.89,.24,C.wood,a);
    trim(k,q,.19*w,d*.94,1.13,.09,C.brass,a);
  }
  k.box(p,w*.82,d*.34,.34,.23,C.wood,a);
  k.box(p,w,d,h-.24,.24,C.wood,a);
  trim(k,p,w*1.006,d*1.01,h-.235,.057,C.brass,a);
  const side=kind==='sort'?-1:1;
  lamp(k,at(p,a,side*w*.34,-d*.23),h,kind==='study'?3.17:1.93,a);
  stack(k,at(p,a,-side*w*.34,-d*.1),a,Math.min(1.79,.22*w),kind==='study'?.78:1.21,kind==='sort',h);
  const q=at(p,a,0,d*.07);
  trim(k,q,w*.37,d*.65,h,.03,C.paper,a);
  for(let i=-2;i<=2;i++){
    trim(k,at(q,a,0,d*.092*i),w*(i===2?.16:.26),.039,h+.03,.01,C.print,a);
  }
  if(kind==='study') {
    for(const s of sides) {
      const v=at(q,a,s*w*.19);
      rod(k,at(v,a,0,-.37*d),at(v,a,0,.37*d),h+.135,h+.135,.27,C.cream);
    }
  } else {
    const seal=at(q,a,.11*w,.205*d);
    k.drum(seal,.21,h+.03,.1,C.wax,9);
    candle(k,at(p,a,-side*.34*w,.29*d),h,.62);
  }
});

const spines=[C.wood,C.leather,C.umber,C.oak,C.steel,0x573636,0x735c4a,0x504335];

// A rebate keeps the rows of books behind the uprights. The alternative
// filing fronts have recessed labels and brass loop pulls.
export const contents=piece('contents',function(k,p,a,w,y,h,kind='books',seed=0) {
  const files=kind==='drawers'||kind==='holes',rows=Math.max(1,Math.round(h/(files?1.5:1.42)));
  const n=Math.max(1,Math.round(w/(files?1.77:.74))),dx=w/n,dy=h/rows;
  trim(k,p,w,.07,y,h,C.recess,a);
  for(let j=0;j<rows;j++) {
    const z=y+j*dy;
    trim(k,p,w,.53,z,.14,C.wood,a);
    for(let i=0;i<n;i++){
      const t=(i*7+j*3+seed)%11,q=at(p,a,dx*(i+.5-n/2),.095);
      if(files) {
        trim(k,at(q,a,-.48*dx),.105,.47,z,.99*dy,C.wood,a);
        if(kind==='holes'&&t%3===0)continue;
        const v=kind==='holes'?.42:1;
        trim(k,q,.88*dx,(.34+t*.011),z+.14,(dy-.18)*v,t%2?C.oak:C.umber,a);
        const u=at(q,a,0,.196+t*.0055);
        trim(k,u,.59*dx,.068,z+.14+v*dy*.25,.22*v*dy,C.brass,a);
        trim(k,at(u,a,0,.039),.38*dx,.035,z+.14+v*dy*.298,.12*v*dy,C.cream,a);
      } else if(t!==10) {
        const v=(.64+.021*t)*(dy-.14),c=spines[(t+seed)%spines.length];
        trim(k,q,.91*dx,.37,z+.14,v,c,a);
        trim(k,at(q,a,0,.19),.912*dx,.047,z+.126+v*.74,v*.079,t%4?C.bronze:C.cream,a);
      }
    }
  }
});

export const cabinet=piece('cabinet',function(k,p,a,w,h,d=2.6,kind='books',bays=1,y=0) {
  if(!y)solid(k,p,w,d,a);
  k.box(p,w,d, y,.46,C.umber,a);
  k.box(p,w,d,y+h-.39,.39,C.wood,a);
  k.box(p,w,d*.49,y+.46,h-.83,C.oak,a);
  k.box(at(p,a,0,-d*.31),w,d*.34,y+.46,h-.83,C.umber,a);
  const span=w/bays,bay=[];
  for(let i=0;i<=bays;i++){
    const x=i*span-w/2;
    const q=at(p,a,x+(i===0?.2:i===bays?-.2:0));
    k.box(q,.4,d,y+.46,h-.83,C.wood,a);
    trim(k,at(q,a,0,.487*d),.115,.12,y+.54,h-1.03,C.bronze,a);
    if(i===bays)break;
    const t=at(p,a,x+span/2);
    contents(k,at(t,a,0,d/2-.42),a,span-.62,y+.46,h-.85,kind,i);
    bay.push(t);
  }
  for(const z of [.36,h-.43])trim(k,p,w,d+.045,y+z,.095,C.brass,a);
  return bay;
});
