// The skyline of the Unsetting. Each level has its own kind of giant, standing
// on rocks that keep clear of every floor and road in the plan.
import {C,S,sides,at,box2,hoop,orb,rod,lit,polar,chain,plinth,column,spear,cauldron,aureole,
  tower,round} from './sun.js';
import {rock,great} from './ways.js';
import {guardian} from './banquet.js';
import {skyRing} from './bell.js';
import {corona} from './dragon.js';
import {skirts,beyond} from '../realms/siting.js';

const numeral=(k,p,y,r,a,n)=>{for(let i=0;i<n;i++)k.box(at(p,a,(i-(n-1)/2)*r*.09),r*.045,r*.12,y-r*.1,r*.2,C.coal,a);};
const giants={
  // A harbour crane with its load still on the hook
  crane(k,p,a,h,y) {
    rock(k,p,h*.5,y,a);
    plinth(k,p,h*.34,h*.3,h*.07,a,y,C.iron);
    for(const u of sides)for(const v of sides)rod(k,at(p,a,u*h*.12,v*h*.1),at(p,a,u*h*.03,v*h*.06),y+h*.07,y+h*.72,h*.035,C.wood);
    for(const v of [.24,.44,.64])k.box(p,h*(.25-.2*v),h*(.22-.1*v),y+h*v,h*.02,C.brass,a);
    k.box(p,h*.13,h*.17,y+h*.72,h*.1,C.iron,a);
    for(const v of sides) {
      rod(k,at(p,a,-h*.2,v*h*.05),at(p,a,h*.62,v*h*.03),y+h*.76,y+h*.98,h*.03,C.wood);
      rod(k,at(p,a,0,v*h*.05),at(p,a,0,v*h*.05),y+h*.8,y+h*1.08,h*.025,C.wood);
      rod(k,at(p,a,0,v*h*.05),at(p,a,h*.62,v*h*.03),y+h*1.08,y+h*.98,h*.012,C.rope);
      rod(k,at(p,a,0,v*h*.05),at(p,a,-h*.2,v*h*.05),y+h*1.08,y+h*.76,h*.012,C.rope);
    }
    k.box(at(p,a,-h*.2),h*.12,h*.15,y+h*.68,h*.12,C.iron,a);
    const q=at(p,a,h*.6);
    k.box(q,h*.03,h*.1,y+h*.95,h*.04,C.bronze,a);
    rod(k,q,q,y+h*.96,y+h*.46,h*.012,C.iron);
    k.box(q,h*.13,h*.13,y+h*.33,h*.13,C.wood,a);
    for(const v of [.33,.445])k.box(q,h*.14,h*.14,y+h*v,h*.015,C.iron,a);
  },
  // Points of a crown, pushed up out of the sea
  points(k,p,a,h,y) {
    rock(k,p,h*.62,y,a);
    for(const [x,z,t] of [[-.24,.02,.46],[-.12,-.04,.74],[0,0,1],[.12,-.03,.68],[.235,.04,.4]]) {
      const q=at(p,a,x*h,z*h);
      spear(k,q,h*t,h*.105,a,y,t>.7?C.bronze:C.coal);
    }
  },
  // A fire on a stepped tower
  pyre(k,p,a,h,y) {
    rock(k,p,h*.56,y,a);
    for(let i=0;i<6;i++) {
      const w=h*(.46-.055*i),v=y+h*.12*i;
      k.box(p,w,w,v,h*.12,i%2?C.coal:C.iron,a);
      k.box(p,w*1.03,w*1.03,v+h*.1,h*.018,C.brass,a);
      for(const s of sides)k.box(at(p,a,0,s*w*.5),w*.22,w*.06,v,h*.1,C.rock,a);
    }
    cauldron(k,p,a,h*.075,y+h*.72);
  },
  // A length of old rampart. All of it is horizontal.
  rampart(k,p,a,h,y) {
    const L=h*2.1;
    for(const s of sides)rock(k,at(p,a,s*L*.3),h*.44,y,a);
    k.box(p,L,h*.2,y,h*.3,C.ash,a);
    k.box(p,L*1.01,h*.24,y+h*.3,h*.05,C.cream,a);
    k.box(p,L*1.01,h*.25,y+h*.33,h*.015,C.gold,a);
    for(let i=0;i<9;i++)k.box(at(p,a,L*((i+.5)/9-.5)),h*.05,h*.26,y,h*.3,C.rock,a);
    for(const [x,t] of [[-.4,.62],[.02,.46],[.33,.9]])tower(k,at(p,a,x*L),a,h*t,h*t*.3,y+h*.35);
  },
  // A bearer on a pillar. It has been walking since before the road.
  bearer(k,p,a,h,y) {
    const w=13,f=h-18;
    rock(k,p,w*1.7,y,a);
    plinth(k,p,w*1.1,w*1.1,f*.14,a,y,C.rock);
    k.slab(box2(p,w*.9,w*.9,a),y+f*.14,f*.76,C.ash,box2(p,w*.62,w*.62,a));
    k.record(p,w*.74,w*.74,y+f*.14,f*.76,a,C.ash,'pillar');
    plinth(k,p,w*.72,w*.72,f*.1,a,y+f*.9,C.cream);
    guardian(k,p,a,1,y+f);
  },
  // A hall with no walls left and a flat roof still on it
  hypostyle(k,p,a,h,y) {
    const w=h*.2,dx=h*.42;
    rock(k,p,h*1.05,y,a);
    for(let i=0;i<4;i++)for(const s of sides)column(k,at(p,a,(i-1.5)*dx*.62,s*dx*.34),h*.66,w*.62,a,false,y);
    for(const s of sides)k.box(at(p,a,0,s*dx*.34),h*1.02,w*.6,y+h*.66,h*.07,C.pale,a);
    k.box(p,h*1.08,dx*.68+w,y+h*.73,h*.045,C.cream,a);
    k.box(p,h*1.1,dx*.68+w*1.1,y+h*.775,h*.016,C.gold,a);
    k.box(p,h*.5,dx*.5,y+h*.79,h*.06,C.stone,a);
    aureole(k,p,y+h*.97,h*.13,a,0,h*.05,true);
  },
  // A golden bowl on three legs, and somebody's table at the foot of it
  tripod(k,p,a,h,y) {
    rock(k,p,h*.66,y,a);
    for(let i=0;i<3;i++) {
      const t=a+i*2*S/3,q=at(p,t,0,h*.25),u=at(p,t,0,h*.17);
      plinth(k,q,h*.1,h*.1,h*.05,t,y,C.ash);
      rod(k,q,u,y+h*.04,y+h*.72,h*.05,C.bronze);
      orb(k,u,y+h*.74,h*.045,t,C.gold);
    }
    k.ring(p,h*.2,h*.05,y+h*.3,h*.03,C.brass,0,360,24);
    k.drum(p,h*.09,y+h*.5,h*.16,C.bronze,20,h*.24);
    k.drum(p,h*.25,y+h*.66,h*.05,C.gold,24);
    lit(k,()=>{
      k.drum(p,h*.215,y+h*.69,h*.03,C.flame,20);
      for(let i=0;i<5;i++)k.drum(polar(p,i?h*.11:0,i*90),h*(i?.06:.1),y+h*.715,h*(i?.16:.28),i?C.fire:C.light,7,h*.006);
    });
  },
  // Two anchors for the chain that used to hold the sun
  anchor(k,p,a,h,y) {
    const ends=sides.map(s=>at(p,a,s*h*.42));
    for(const q of ends) {
      rock(k,q,h*.34,y,a);
      plinth(k,q,h*.22,h*.22,h*.06,a,y,C.iron);
      k.slab(box2(q,h*.17,h*.19,a),y+h*.06,h*.8,C.coal,box2(q,h*.09,h*.1,a));
      k.record(q,h*.12,h*.13,y+h*.06,h*.8,a,C.coal,'pylon');
      for(const v of [.3,.55,.8])k.box(q,h*(.19-.09*v),h*(.21-.1*v),y+h*v,h*.02,C.brass,a);
      hoop(k,q,y+h*.94,h*.09,h*.03,h*.05,C.gold,a,0,360,24);
    }
    chain(k,ends[0],ends[1],y+h*.88,y+h*.88,h*.3,h*.09);
  },
  // A clock that stopped one minute early
  dial(k,p,a,h,y) {
    const r=h*.36,c=y+h*.6,f=at(p,a,0,h*.05);
    rock(k,p,h*.72,y,a);
    plinth(k,p,h*.5,h*.3,h*.1,a,y,C.ash);
    for(const s of sides)k.slab(box2(at(p,a,s*h*.17),h*.1,h*.12,a),y+h*.1,h*.24,C.stone,box2(at(p,a,s*h*.2),h*.06,h*.1,a));
    k.record(p,h*.4,h*.1,y+h*.1,h*.24,a,C.stone,'fork');
    round(k,p,c,r,h*.07,C.bronze,a);
    round(k,p,c,r*.94,h*.085,C.pale,a);
    round(k,p,c,r*.3,h*.1,C.brass,a);
    for(let i=0;i<12;i++) {
      const t=i*S/6,q=at(f,a,r*.78*Math.sin(t)),v=c+r*.78*Math.cos(t);
      if(i%3)k.box(q,r*.05,h*.02,v-r*.06,r*.12,C.coal,a);
      else numeral(k,q,v,r,a,i?i/3:4);
    }
    for(const [t,l,w] of [[-.1,.72,.05],[-.02,.46,.09]]) {
      const q=at(p,a,l*r*Math.sin(t),h*.055);
      rod(k,at(p,a,0,h*.055),q,c,c+l*r*Math.cos(t),w*r,C.coal,h*.02);
    }
    aureole(k,p,c,r*1.03,a,0,h*.04);
  },
  // Three obelisks in a row, and only one tells the truth
  trio(k,p,a,h,y) {
    rock(k,p,h*.5,y,a);
    for(const [x,z,t] of [[-.16,.05,.7],[0,-.06,1],[.165,.07,.52]])spear(k,at(p,a,x*h,z*h),h*t,h*.115,a+x*3,y,C.dark);
  },
  // Thin blue masts, each with a new moon on it
  moons(k,p,a,h,y) {
    rock(k,p,h*.46,y,a);
    for(const [x,z,t,r] of [[-.13,.03,.72,.07],[.02,-.05,1,.11],[.15,.06,.56,.055]]) {
      const q=at(p,a,x*h,z*h),v=h*(t-r*1.1);
      plinth(k,q,h*.07,h*.07,h*.03,a,y,C.blue);
      k.drum(q,h*.018,y+h*.03,v-h*.03-h*r,C.blue,10,h*.011);
      hoop(k,q,y+v,h*r,h*r*.3,h*.02,0xe9e3f9,a,50,310,32);
      hoop(k,q,y+v,h*r*.7,h*r*.05,h*.03,C.brass,a,40,320,32);
      lit(k,()=>orb(k,at(q,a,0),y+v,h*r*.16,a,0xe9e3f9));
      rod(k,q,q,y+v-h*r,y+v,h*.006,C.brass);
    }
  },
};

const sky={
  'the-last-port':['crane','last-port-court',54],
  'daybreak':['points','daybreak-court',72],
  'keep-it-dark':['pyre','fire-ring-court',60],
  'the-skyline':['rampart','horizon-court',44],
  'the-golden-road':['bearer','golden-road-court',58],
  'high-water':['hypostyle','banquet-nave-court',50],
  'the-feast':['tripod','herald-court',62],
  'the-citadel':['anchor','haemuri-court',70],
  'the-warrant':['dial','minute-court',66],
  'three-signs':['trio','obelisk-riddle-court',74],
  'behind-the-veil':['moons','evening-court',62],
};

export function horizon(k) {
  const {lay}=k.c;
  if(k.folder==='the-last-bell')return skyRing(k);
  if(k.folder==='the-citadel')corona(k);
  const [kind,court,h]=sky[k.folder],giant=giants[kind],taken=[];
  const apart=(q,d)=>taken.every(v=>Math.hypot(v[0]-q[0],v[1]-q[1])>d)&&taken.push(q);
  // The great ring is only seen from the first two levels, where the climb begins
  if(k.folder==='the-last-port') {
    // From eye height at the sun's centre, the small ring on the court and the
    // great one behind it share a sight line.
    const p=lay.at(court),t=(lay.items.get(court).angle||0)*S/180,d=260;
    const q=at([p.x,p.z],t,0,-d);
    great(k,q,p.y+1.6+d*(4.72-1.6)/25,41.26,t);
    taken.push(q);
  }else {
    const {p,a}=beyond(lay,court,kind==='anchor'?150:128,40);
    if(kind==='points')great(k,at(p,a,0,-90),58,60,a);
    giant(k,p,a,h*1.12,-12);
    taken.push(p);
  }
  for(const {p,a,i} of skirts(lay,{count:7,clear:kind==='rampart'?54:34,turn:12}))
    if(apart(p,66))giant(k,p,a+(i%2?.3:-.2),h*[.62,.8,.54][i%3],-10+(i*5)%9);
  for(const {p,a,i} of skirts(lay,{count:8,clear:98,turn:37}))
    if(apart(p,84))giant(k,p,a,h*[.95,.76][i%2],-16+(i*7)%19);
}
