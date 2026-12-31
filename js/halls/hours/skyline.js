// A second hour track outside the playable one. Distant aqueducts fall
// away below the cloud line, broken by the noon and six o'clock views.
// This entire layer can be hidden without touching the walking model.
import { outcrop } from './metalwork.js';
import { H,at,angle,box2,rad,polar,clock,hoop,orb,rod,wheel } from './kit.js';

// Project the shadowed reveals a little way along the four faces. A
// tower is also seen from above the opposite street, and from behind.
function lantern(k,p,y,a,s,kind) {
  const band=(w,d,h,t,c)=>k.slab(box2(p,w*s,d*s,a),y+h*s,t*s,c);
  band(13.6,13.6,26.34,.22,H.brass);
  band(12.8,12.8,13.37,.29,H.bronze);
  band(12.28,12.28,1.31,.67,H.pale);
  for(const v of [1,2,3]){
    const t=a+v*Math.PI/2;
    for(const j of [-1,1]){
      const q=at(p,t,s*1.68*j,s*5.52);
      k.slab(box2(q,2.23*s,.16*s,t),y+s*2.1,8.68*s,H.shade);
      k.slab(box2(q,2.02*s,.17*s,t),y+s*14.11,8.06*s,H.dark);
      for(const h of [10.78,22.17])hoop(k,q,y+s*h,s*1.159,s*1.05,s*.19,H.dark,t,-90,90,6);
    }
    k.slab(box2(at(p,t,0,s*5.57),.59*s,.63*s,t),y+1.98*s,23.36*s,H.marble);
  }
  for(const x of [-1,1])for(const z of [-1,1]){
    const q=at(p,a,x*5.51*s,z*5.5*s);
    k.slab(box2(q,1.32*s,1.32*s,a),y+27.65*s,1.82*s,H.marble);
    k.slab(box2(q,1.43*s,1.43*s,a),y+29.47*s,(kind===2?4.91:3.25)*s,H.brass,box2(q,.056*s,.056*s,a));
  }
  if(kind!==1){
    const q=at(p,a,0,2.23*s);
    hoop(k,q,y+32.94*s,5.28*s,.45*s,.32*s,H.brass,a,-90,90,12);
    k.slab(box2(p,1.34*s,1.34*s,a),y+38.09*s,3.14*s,H.bronze,box2(p,.09*s,.09*s,a));
  }
}

function tower(k,p,y,a,s,kind) {
  if(k.c.dressed)lantern(k,p,y,a,s,kind);
  const face=at(p,a,0,5.97*s);
  k.box(p,11*s,11*s,y,26*s,H.stone,a);
  for(const x of [-1,1])for(const z of [-1,1])
    k.box(at(p,a,x*5.07*s,z*5.07*s),1.87*s,1.88*s,y,26.6*s,H.marble,a);
  k.box(p,12.46*s,12.46*s,y+12.7*s,1.18*s,H.pale,a);
  k.box(p,13.16*s,13.16*s,y+25.4*s,1.6*s,H.pale,a);
  k.box(p,12.69*s,12.69*s,y+27*s,.65*s,H.bronze,a);
  if(kind===1) {
    k.drum(p,5.27*s,y+27.65*s,3.5*s,H.pale,8);
    k.drum(p,5.6*s,y+31.15*s,6.37*s,H.brass,8,.47*s);
    k.drum(p,.53*s,y+37.52*s,4.25*s,H.bronze,8,.064*s);
  } else {
    for(const side of [-1,1]) {
      const q=at(p,a,side*4.12*s);
      k.box(q,2.27*s,4.2*s,y+27.65*s,5.4*s,H.marble,a);
    }
    hoop(k,p,y+32.94*s,5.27*s,2.28*s,4.2*s,H.pale,a,-90,90,9);
  }
  if(kind===2){
    k.box(face,7.74*s,1.3*s,y+5*s,19.3*s,H.shade,a);
    wheel(k,at(face,a,0,1.2*s),y+17.4*s,s*6.48,a,18,H.bronze);
  }else {
    clock(k,face,y+20*s,5.23*s,a,kind===0);
    const bob=at(face,a,0,(k.c.dressed?2.51:.78)*s);
    if(k.c.dressed){
      k.box(at(face,a,0,-.24*s),6.53*s,1.07*s,y,12.62*s,H.base,a);
      k.box(at(face,a,0,.33*s),5.49*s,.14*s,y+1.07*s,11.29*s,H.shade,a);
      k.box(at(face,a,0,1.25*s),6.12*s,3.47*s,y+12.04*s,.61*s,H.brass,a);
    }else k.box(face,5.58*s,.11*s,y+.34*s,11.73*s,H.shade,a);
    rod(k,bob,bob,y+3.9*s,y+12.34*s,.38*s,H.brass);
    orb(k,bob,y+3.9*s,1.85*s,a,H.brass);
  }
}

// Broad, open bays. Only the silhouette, base and string courses
// need to read at these distances. Preserve daylight through the arches.
function loggia(k,p,a,n,width,y,h,upper,kind) {
  const L=n*width, base=i=>at(p,a,(i-n/2)*width);
  const w=width*.19,s=kind%2?1:-1;
  k.box(p,L+3,9.42,y-2.2,2.2,H.stone,a,'adrift');
  for(let i=0;i<=n;i++) {
    const q=base(i);
    k.box(q,w*1.46,8.76,y-40,38,H.base,a,'pier');
    k.box(q,w*1.9,9.92,y-6.7,1.05,H.pale,a);
    if(i)hoop(k,at(q,a,-width/2),y-width*.59,width*.63,w*1.25,8.4,H.stone,a,-90,90,9);
    if(i===0||i===n){
      const v=(i===n?1:-1)===s?1:.63;
      k.slab(box2(q,w*1.62,9,a),y-43,36,H.slate,box2(q,16*v,16*v,a));
      k.box(q,16*v,16*v,y-7,5.9,H.stone,a);
      k.box(q,16.68*v,16.68*v,y-1.81,1.81,H.marble,a);
      k.slab(box2(at(q,a,1.5),1,1,a),y-53,11,H.slate,box2(q,w*1.62,9,a));
    }
  }
  function storey(z,step,span,bays,breadth) {
    const r=(span+breadth)/2, rise=step-r;
    for(let i=0;i<=bays;i++) {
      const q=at(p,a,(i-bays/2)*span);
      if(k.c.dressed&&breadth>1.96){
        // Front and rear imposts, with the same divisions as the arches.
        for(const side of [-1,1]){
          k.slab(box2(at(q,a,0,3.3*side),breadth*.65,.65,a),z+.36,rise-.62,H.pale,
            box2(at(q,a,0,3.3*side),breadth*.54,.55,a));
          if(i){
            const m=at(q,a,-span*.5,3.21*side);
            hoop(k,m,z+rise,r*.982,.52,.63,H.brass,a,-90,90,10);
            k.slab(box2(m,1.45,1.09,a),z+step-breadth,breadth,H.marble,box2(m,2.5,1.16,a));
          }
        }
      }
      k.box(q,breadth,6.4,z,rise,H.marble,a);
      k.box(q,breadth*1.27,7.02,z,1.07,H.stone,a);
      k.box(q,breadth*1.31,7.26,z+rise-.87,.87,H.brass,a);
      if(!i)continue;
      const b=at(q,a,-span/2);
      hoop(k,b,z+rise,r,breadth,6.4,H.pale,a,-90,90,10);
    }
    k.box(p,L+3,7.78,z+step-.45,1.7,H.stone,a);
    k.box(p,L+3.78,8.36,z+step+1.25,.7,H.marble,a);
  }
  storey(y,h,width,n,w);
  let level=y+h+1.95;
  if(upper) {
    storey(level,h*.6,width/2,n*2,w*.56);
    level+=h*.6+1.95;
  }
  const q=at(p,a,s*L/2);
  k.box(q,10.24,10.24,y,level-y,H.pale,a);
  for(const dx of [-1,1])k.box(at(q,a,3.98*dx,5.3),1.66,1.9,y,level-y,H.marble,a);
  k.box(q,13.74,13.74,level-2.53,2.53,H.stone,a);
  k.box(q,14.3,14.3,level-.57,.57,H.marble,a);
  if(k.c.dressed){
    k.slab(box2(p,L+3.58,8.57,a),level-1.05,.31,H.bronze);
    for(let i=0;i<n;i++){
      const m=at(p,a,(i-(n-1)/2)*width);
      k.slab(box2(m,width*.84,3.38,a),level-.1,.97,H.pale);
    }
    const foot=at(p,a,-s*L/2);
    k.box(foot,w*2.4,8.7,level-.74,2.13,H.stone,a);
    k.slab(box2(foot,w*2.19,8.08,a),level+1.39,.75,H.brass);
    k.slab(box2(foot,w*1.21,w*1.21,a),level+2.14,h*.46,H.marble,box2(foot,w*.57,w*.57,a));
    k.slab(box2(foot,w*.59,w*.59,a),level+2.14+h*.46,w,H.gold,box2(foot,.14,.14,a));
    for(const end of [q,foot]){
      const octagon=Array.from({length:8},(_,j)=>at(end,a+j*Math.PI/4,end===q?8.3:6.74));
      outcrop(k,end,octagon,y-5.26,h*.94);
    }
  }
  tower(k,q,level,a,kind===1?.84:1.075,kind);
}

function skerry(k,p,r,y,a,num) {
  // Faceted stone cut away below a marble cap. Make a recognisable
  // horizon at both standing height and from the high review cameras.
  const n=7;
  const path=s=>Array.from({length:n},(_,i)=>at(p,a+i*2*Math.PI/n,r*s*(i%3===0?.84:1)));
  k.slab(path(.13),y-r*2.1,1.35*r,H.slate,path(.71));
  k.slab(path(.71),y-.75*r,.68*r,H.base,path(1));
  k.slab(path(1),y-.07*r,.07*r,H.pale);
  if(k.c.dressed||k.folder==='the-first-dial')outcrop(k,p,path(1),y-.067*r,r*1.43);
  if(k.c.dressed){
    if(!num){
      const q=at(p,a,.169*r,.084*r);
      k.slab(path(.84),y,.069*r,H.base,path(.78));
      k.slab(box2(q,.64*r,.57*r,a),y+.05*r,.23*r,H.stone,box2(at(q,a,-.145*r),.31*r,.32*r,a));
      if(r>10)k.slab(box2(at(p,a,-.39*r),.42*r,.72*r,a),y,.63*r,H.pale,
        box2(at(p,a,-.43*r),.21*r,.33*r,a));
    }else if(r>17){
      // A broken observatory on its own spur. Its winding wheel shares
      // a shaft with the adjacent tower. The stub opposite rises from
      // the same rock, always outside the pendulum's arc.
      const side=num===2?1:-1,axle=at(p,a,side*.451*r,6.27);
      k.box(axle,3.4,3.06,y,11.6,H.stone,a);
      const join=at(p,a,side*.451*r);
      k.bar(p,join,3.06,y+7.5,2.17,H.bronze);
      k.bar(join,axle,3.06,y+7.5,2.17,H.bronze);
      const gear=at(axle,a,0,2.3);
      wheel(k,gear,y+9.3,7.42,a,21,H.bronze);
      k.box(at(axle,a,0,1.43),1.82,3.8,y+8.4,1.8,H.brass,a);
      const spur=at(p,a,-side*.491*r);
      k.slab(box2(spur,4.71,4.7,a),y,14.76,H.marble,box2(spur,3.1,3.1,a));
      k.slab(box2(spur,3.26,3.26,a),y+14.76,5,H.brass,box2(spur,.262,.26,a));
      const seat=at(p,a,0,8.45);
      k.box(seat,6.74,9.1,y,3.73,H.base,a);
      k.slab(box2(seat,7.4,9.4,a),y+3.63,.87,H.pale);
    }
  }
  if(!num)return;
  k.fit?.decks.push({P:path(1),y});
  if(num===1){
    const h=r*.51;
    k.drum(p,h,y,r*.93,H.marble,8,h*.77);
    k.drum(p,h*.84,y+r*.93,.79,H.bronze,8);
    k.drum(p,h*.76,y+r*.93+.79,r*.93,H.stone,8,.15);
  }else tower(k,p,y,a,.72,num%3);
}

const horizons=[
  // Outside the main court, beyond the nearby architecture specific to
  // each stage. A long aperture between the two wings frames its exit.
  [[-62,-236,-.52,4,15,-19,19,0,1],[119,-193,.52,4,16,-6,22,0,1]],
  [[-196,-121,-1.08,5,15,-7,26,1,1],[65,-197,.43,4,17,-9,28,0,2]],
  [[-61,-197,-.64,5,18,2,19,0,1],[124,-227,.6,3,17,-6,26,0,2]],
  // The two clock gates flank the dome. Leave a strip of sky behind
  // each dial and keep the inner end of the loggia off its foundations.
  [[-148,-192,-.77,4,15,-11,18,0,1],[163,-235,.45,4,15,-11,19,0,0]],
  [[221,-109,1.12,5,16,-11,21,1,1],[236,83,2.12,5,17,-9,20,0,2]],
  [[-233,-17,-1.76,5,14,-15,30,0,2],[-213,-261,-.28,5,14,-4,23,1,1]],
  [[-199,-177,-.98,4,17,-8,21,1,1],[15,-178,.57,4,17,-7,26,0,0]],
  [[-111,-213,-.84,5,13,-14,22,1,2],[114,-219,.84,5,13,-16,22,1,1]],
  [[-92,-215,-.84,6,14,-9,21,1,1],[147,-210,.71,6,16,-2,18,1,0]],
  [[31,-121,-.62,5,13,-5,22,1,0],[163,-212,.56,3,16,-13,25,0,1]],
  [[-18,-65,-1.13,4,14,-6,21,0,1],[178,10,1.17,4,14,-12,22,1,2]],
  [[270,-207,.74,4,15,-10,26,0,0]],
];

export function skyline(k) {
  const index=Number(k.c.lay.hour.number)-1;
  for(const [x,z,a,...args] of horizons[index])loggia(k,[x,z],a,...args);
  if(index===11)return;
  // The staggered gaps between galleries keep the clock legible on a
  // full turn and leave both ends of the meridian open to the sky.
  for(const i of [1,2,3,4,5,7,8,9,10,11]){
    const t=i*30+((i*5+index)%9-4),a=rad(t);
    const number=(i*13+index*7)%5;
    const radius=288+((i*73+index*41)%59);
    const p=polar([0,0],radius,t);
    if(number<3)loggia(k,p,a,4+number,18+number,-16+(i%4)*4,31,false,number);
    else skerry(k,p,20+number,-7+(i%3)*6,a,2+i%2);
    const q=polar([0,0],radius-42,t+12);
    skerry(k,q,10+number,-14+i%3*5,angle(q,p),number===3?1:0);
    skerry(k,at(q,a,14,8),4.72,-19+i%4,0,0);
  }
}
