// The broken crossing spans a deep, cased opening. The lowest walk
// bridges it again at floor level on twelve ribs and a clear cover.
import { Batch } from '../cathedral/blocks.js';
import { H, at, angle, box2, lerp, len, polar, rad, gear, motion, numeral } from './kit.js';
import { race } from './zenith-works.js';
import { line, ratchet } from './zenith-inlay.js';
import { luminous } from './zenith-instruments.js';
import { rose } from './west-arcades.js';

const bore=13.36;

// Only the low cover has a dark room below and a bright reflected sky.
// Retain the clock glass shader but reduce the glare at grazing angles.
class Cover extends Batch {
  mesh(glass) {
    const cover=glass.clone();
    cover.name='Counterweight glass';
    cover.opacity=.033;
    cover.onBeforeCompile=glass.onBeforeCompile;
    glass.addEventListener('dispose',()=>cover.dispose());
    return super.mesh(cover);
  }
}

// Each fan of slate flags ends exactly at its own side of the plan.
// The ivory coping is the brightest part of the walk in shadow.
function apron(k,p,P){
  const colors=[0x616972,0x56616e,0x616974,0x545d6a,0x596370];
  for(const [i,a] of P.entries()){
    const b=P[(i+1)%P.length],n=Math.ceil(len(a,b)/2.9);
    for(let j=0;j<n;j++){
      const l=lerp(a,b,j/n),r=lerp(a,b,(j+1)/n);
      const cut=(q,t)=>at(p,angle(p,q),t);
      const sector=(R,s)=>[cut(l,R),lerp(p,l,s),lerp(p,r,s),cut(r,R)];
      k.slab(sector(bore,.84),-6.56,5.02,H.slate,sector(bore,.968));
      k.slab(sector(bore,1),-1.54,1.46,H.dark);
      const u=lerp(l,r,.009),v=lerp(r,l,.009);
      const edge=(q,t)=>lerp(cut(q,16.07),q,t);
      const panel=(R,S)=>[cut(u,R),cut(u,S),cut(v,S),cut(v,R)];
      k.slab(panel(bore,15.47),-.08,.08,j%2?H.pale:0xc6c6bc);
      k.slab(panel(15.51,16.07),-.08,.08,H.iron);
      const m=Math.ceil((len(p,u)-16.07)/4.2);
      for(let h=0;h<m;h++){
        const t=h/m,s=(h+.99)/m;
        k.slab([edge(u,t),edge(u,s),edge(v,s),edge(v,t)],-.08,.08,
          colors[(j+i+h*2)%colors.length]);
      }
    }
    // A row of raking buttresses carries the broad slate walk back
    // to the drum. They stop outside the interior casing at every depth.
    const count=Math.ceil(len(a,b)/7.6);
    for(let j=0;j<count;j++){
      const edge=lerp(a,b,(j+.5)/count),yaw=angle(p,edge);
      const foot=at(p,yaw,14.58),head=lerp(p,edge,.798);
      const depth=17.67+1.67*((i*7+j)%5);
      k.slab(box2(foot,1.46,1.49,yaw),-depth,depth-6.36,H.dark,box2(head,2.12,2.42,yaw));
      k.slab(box2(head,2.49,2.71,yaw),-7.14,.81,H.iron);
      k.slab(box2(head,2.54,2.76,yaw),-6.98,.14,H.brass);
    }
    const inset=q=>lerp(p,q,.98);
    k.bar(inset(a),inset(b),1.43,-1.73,.37,H.bronze);
    k.bar(inset(a),inset(b),1.37,-1.36,.32,H.pale);
  }
  for(const r of [15.45,15.68,16.04])line(k,p,r,.095,.011,H.brass);
}

function drive(k,p){
  // The winding drum and two outboard shafts carry independent
  // wheels at different depths, clear of the ribs and one another.
  for(const [dx,dz,y,r,n,color,speed] of [
    [0,0,-16.7,10.62,48,H.bronze,-.058],
    [6.4,3.1,-5.82,4.96,28,H.brass,.136],
    [-6.1,3.7,-9.68,4.82,24,H.bronze,-.113],
    [-4.6,-5.71,-4.67,3.88,24,H.brass,.118],
  ]){
    const q=at(p,0,dx,dz);
    k.drum(q,.34,dx?-13.9:-38.24,dx?12.73:37.81,H.iron,12);
    motion(k,q,y,0,'turn',speed,()=>gear(k,q,y,r,n,color));
    for(const s of [-1,1])k.drum(q,.61,y+s*(r*.12+.21)-.15,.3,H.gold,12);
    if(dx){
      const a=angle(p,q),t=at(p,a,bore);
      k.box(t,.68,1.29,-38.21,38.12,H.iron,a);
      for(const z of [-13.9,-1.68])k.bar(q,t,.89,z,.48,H.iron);
    }
  }
}

function casing(k,p){
  k.drum(p,12.62,-50,11.8,0x111928,48,14.4);
  race(k,p,14.4,1.04,-38.2,32.08,H.ink,72);
  for(let i=0;i<12;i++){
    const t=i*30+15,a=rad(t),q=polar(p,13.19,t);
    k.box(q,1.57,1.35,-38,37.5,H.shade,a);
    k.box(polar(p,12.47,t),.37,.16,-37,35.86,H.bronze,a);
    const end=polar(p,1.64,t);
    k.bar(q,end,.27,-.67,.56,H.iron);
    k.bar(q,end,.083,-.11,.133,H.brass);
    for(const y of [-32,-20,-9.48,-2.1])
      k.box(q,1.99,1.85,y,.61,y < -10?H.iron:H.bronze,a);
  }
  for(const y of [-31.88,-19.9,-9.38,-2.01]){
    race(k,p,13.68,1.19,y,.31,H.dark,60);
    race(k,p,12.53,.27,y+.21,.17,H.brass,60);
    luminous(k,()=>race(k,p,12.28,.14,y+.177,.079,0xffc76a,60));
  }
  drive(k,p);
}

function chapter(k,p){
  // A narrow chapter leaves the shaft exposed up to the outer ribs.
  race(k,p,13.42,.36,-.96,.98,H.bronze);
  race(k,p,13.06,1.45,-.38,.398,H.dark);
  race(k,p,11.68,.22,-.63,.661,H.brass);
  for(const r of [11.81,12.99,13.29])line(k,p,r,.066,.033,H.gold);
  ratchet(k,p,13.43,84,.029);
  for(let i=1;i<=12;i++){
    numeral(k,polar(p,12.34,i*30),i,.929,rad(i*30),.027,H.sand);
    k.slab([polar(p,12.05,i*30+15),polar(p,12.34,i*30+14),
      polar(p,12.63,i*30+15),polar(p,12.34,i*30+16)],.02,.011,H.gold);
  }
  k.drum(p,1.86,-.87,.894,H.iron,36);
  rose(k,p,1.74,12,15);
  line(k,p,5.38,.056,.019,H.brass);
  line(k,p,5.57,.077,.019,H.bronze);
}

export function wellBed(k){
  const {x,z,outline:P}=k.part,p=[x,z];
  k.fit?.decks.push({P,y:k.y});
  k.crag=true;
  apron(k,p,P);
  k.layer='structure';
  casing(k,p);
  k.layer='crystal';
  k.batches.set('crystal',new Cover());
  k.drum(p,11.72,-.105,.105,0x95bbd7,96);
  k.layer='deck';
  chapter(k,p);
}
