// One hourglass for each station on the way around the western rim.
// On the last dial the three readings can be compared side by side.
import { dialWorks, crescent, crown } from './west-glass.js';
import { hangingBay, outcrop } from './metalwork.js';
import { H, at, polar, box2, rad, glass, solid, wheel, gear, clock, hoop, weight,
  armillary, numeral, rod, arch, motion, column } from './kit.js';
import { sides, arcade, line, curve, plinth, rose, pier, rail, roadFrame,
  broken, globe, lintel } from './west-arcades.js';

// Blown sand is flush with the paving. Several staggered edges make a
// tapering tail, with a darker ridge where sand is still falling.
export function drift(k,p,a,l=5,w=1.8) {
  const pt=(x,z=0)=>at(p,a,l*x,w*z);
  k.slab([pt(-.13),pt(-.09,-.64),pt(.16,-.91),pt(.62,-.49),pt(1,-.11),
    pt(.67,.39),pt(.34,.67),pt(-.057,.53)],.029,.004,H.sand);
  k.slab([pt(-.036,-.21),pt(.085,-.47),pt(.47,-.36),pt(.71,-.22),pt(.115,.021)],.033,.005,H.brass);
  for(let j=0;j<11;j++) {
    const q=pt(.23+j*.071,((j%2)*2-1)*(.53+.27*Math.cos(4.51*j)));
    k.box(q,l*(.041+.016*(j%3)),w*(.067+.018*(j%4)),.034,.006,H.sand,a+.21*Math.sin(j*6.11));
  }
}

function spill(k,p,a,y) {
  const q=at(p,a,0,.47);
  k.box(p,.82,1.16,y-.26,.29,H.bronze,a);
  k.box(q,.4,.24,.046,y,H.sand,a);
  for(const s of sides) {
    k.box(at(q,a,s*.245),.085,.085,.066,y-.09,H.brass,a);
    drift(k,at(q,a,s*.21),a+Math.PI/2-s*.39,4.2,1.18);
  }
}

// Balcony for a single seven-metre glass. Its pipe empties at the foot
// of the marble below. Both returns of the low rail follow the curve.
function measure(k,p,a,fill,y=2.1,shelf=false) {
  // Scalloped returns tuck beneath the overhang of the gallery.
  const foot=at(p,a,0,shelf?-1.28:0);
  const w=shelf?5.38:5.85;
  k.box(foot,w,w,0,.53*y,H.stone,a);
  k.box(foot,w+.39,w+.39,0,.14*y,H.pale,a);
  solid(k,foot,w+.39,w+.39,a);
  const ring=(o,r)=>Array.from({length:24},(_,i)=>at(o,a+rad(15*i),r));
  k.slab(ring(foot,w/2),y*.46,y*.24,H.stone,ring(p,3.21));
  // These ribs carry the circular lip on the square foundation.
  for(const s of sides){
    const q=at(p,a,s*1.12,2.55);
    rod(k,at(foot,a,s*1.12,w*.44),q,y*.28,y*.73,.39,H.pale,.61);
  }
  for(const [low,h,r,R,col] of [[.66,.1,3.19,3.31,H.pale],[.76,.07,3.34,3.28,H.brass],
    [.83,.17,3.37,3.45,H.marble]])k.drum(p,r,y*low,y*h,col,24,R,a);
  k.drum(p,2.43,y,.18,H.bronze,24,2.29,a);
  glass(k,p,y+.18,7,2.13,fill,a);
  for(const s of sides) {
    const pts=curve(p,3.15,180+a*180/Math.PI+17*s,180+a*180/Math.PI+98*s,6);
    for(let j=1;j<pts.length;j++)rail(k,pts[j-1],pts[j],y,.82);
  }
  spill(k,at(p,a,0,3.24),a,y-.18);
  solid(k,at(p,a,0,3.13),1.01,1.19,a);
}

function porch(k) {
  const p=[138.625,141.45],a=0;
  measure(k,p,a,.965,1.53);
  arcade(k,line([127,136.68],[158,136.68],4),12.71,.87,2.7);
  const q=[157.72,165.11];
  globe(k,q,2.45,1.57,a);
  k.ring([139,152],7.56,.17,.03,.005,H.brass);
  numeral(k,[139,152],7,4.36,-Math.PI/2);
  drift(k,[146,164],rad(190),11.58,1.72);
}

// The grille is directly beneath the first glass. The bronze tray
// spans the opening, leaving the door and its full approach intact.
function first(k) {
  const p=[26,175.9];
  for(const s of sides) {
    const q=at(p,0,5.27*s);
    pier(k,q,0,5.36,2.77,3.53);
    const arc=curve([26,146.4],29.48,180-s*14.2,180-s*54.4,3);
    arcade(k,arc,7.81,.71,1.71);
    drift(k,at(q,0,s*.78,-2.08),s<0?rad(-136):rad(-31),10.79,2.86);
    rod(k,at(q,0,0,-1.64),at(p,0,s*2.75,-1.8),4.21,5.56,.43,H.brass);
  }
  k.box(p,12.38,4.39,5.33,.52,H.stone);
  k.box(p,12.72,4.59,5.8,.31,H.marble);
  k.drum(p,3.07,5.97,.39,H.brass,16);
  glass(k,p,6.36,7,2.35,.87);
  for(const s of sides) {
    const q=at(p,0,s*6.44,-1.46);
    column(k,q,9.34,1.08);
    wheel(k,at(p,0,s*6.37,-.43),10.45,2.39,0,17,H.bronze);
  }
  lintel(k,[19.56,174.44],[32.44,174.44],16.45,1.11,3.62);
  hoop(k,[26,172.52],9.3,5.95,.25,.34,H.brass,0,-90,90,24);
  k.drum(p,3.41,5.61,.35,H.marble,24,3.7);
  k.drum(p,3.73,5.96,.19,H.bronze,24);
  for(const s of sides){
    const pts=curve(p,3.59,s*19,s*92,5);
    for(let j=1;j<pts.length;j++)rail(k,pts[j-1],pts[j],6.15,.94);
  }
  for(const s of sides)k.box(at(p,0,s*5.55,-.19),.79,1.01,5.88,3.35,H.pale);
  rose(k,[26,156],11.59,12,15);
  rise(k,[41.86,137.63],0);
}

function rise(k,p,a) {
  pier(k,p,0,7.69,4.21,2.9,a);
  const q=at(p,a,0,1.61);
  clock(k,q,5.23,1.94,a);
  hoop(k,p,7.56,2.54,.52,3.11,H.pale,a,-90,90,16);
  wheel(k,p,8.64,1.82,a,17);
}

function chute(k) {
  const p=[26,218];
  for(const s of sides) {
    const q=at(p,0,s*7.35);
    arch(k,q,12.24,10.64,1.86,Math.PI/2,0,1.53);
    rail(k,at(q,0,0,-5.99),at(q,0,0,5.99),10.58);
    k.box(q,1.84,14.18,10.12,.51,H.stone);
    const v=at(p,0,s*6.36,4.96);
    plinth(k,v,2.13,1.77);
    k.drum(v,1.93,1.74,1.37,H.sand,12,.036);
    drift(k,v,-s*.76,4.45);
  }
  for(const z of [-2,2])k.box(at(p,0,0,z),16,1,9.48,.93,H.brass);
  // An inverted hopper feeds a ring of five sieves behind the reliquary.
  const q=[26,227.65];
  for(const s of sides) {
    const x=26+s*3.75;
    k.box([x,222.4],.66,14.61,9.65,.6,H.bronze);
    pier(k,[x,227.21],0,9.78,1.41,2.51);
  }
  for(let j=0;j<5;j++){
    const r=1.32+j*.58;
    k.drum(q,r,6.13+.77*j,.73,H.bronze,12,r+.52);
    k.drum(q,r+.61,6.81+.77*j,.15,H.brass,12);
  }
  k.drum(q,.243,1.74,4.47,H.sand,8);
  plinth(k,q,2.08,.82);
  k.drum(q,1.86,.81,1.34,H.sand,12,.1);
  rose(k,[26,222],3.1);
  drift(k,[27.69,226.7],-1.14,5.8,1.17);
}

function second(k) {
  const p=[-98,96];
  const outer=curve([-84,96],42,-117,-63,5),inner=curve([-84,96],32,-117,-63,5);
  arcade(k,outer,15.42,.87,2.28);
  arcade(k,inner,15.42,.79,2.17);
  for(let j=1;j<outer.length;j++){
    k.slab([inner[j-1],outer[j-1],outer[j],inner[j]],14.86,.59,H.stone);
    k.slab([inner[j-1],outer[j-1],outer[j],inner[j]],15.44,.18,H.marble);
    // Transverse ribs tie the inner and outer curves across the aisle.
    const v=inner[j],u=outer[j];
    k.bar(u,v,1.74,14.15,.73,H.pale);
    k.bar(u,v,1.83,14.08,.14,H.brass);
    if(j===1){
      k.bar(inner[0],outer[0],1.74,14.15,.73,H.pale);
      k.bar(inner[0],outer[0],1.83,14.08,.14,H.brass);
    }
  }
  const a=-Math.PI/2;
  measure(k,[-120.68,96],a,.475,2.13);
  for(const s of sides) {
    const q=[-121.25,96+s*12.65];
    wheel(k,q,7.1,3.47,a,22,H.bronze);
    pier(k,[q[0]-.66,q[1]],0,7.34,1.98,1.97);
  }
  rose(k,p,9.4);
  drift(k,[-113.5,96],.24,12.39,2.1);
  globe(k,[-99.21,114.44],2.65,2.48);
}

function works(k) {
  k.drum([4,34],2.41,-1.78,1.78,H.stone,10);
  for(const [x,z,r,y,speed] of [[36,34,12,-2.71,.26],[27,18.34,7.3,-2.83,-.426],
    [-23.82,26.38,8.96,-2.13,-.29],[-32.64,17.97,4.49,-2.16,.577]]) {
    const p=[x,z];
    motion(k,p,y,0,'turn',speed,()=>gear(k,p,y,r,r>8?32:22));
    k.drum(p,.82,y-14.5,15.54,H.iron,10);
    k.drum(p,1.67,y+1.04,.38,H.brass);
    rod(k,p,[4,34],y-8.4,-1.2,1.32,H.base,2.81);
  }
  // The two cheeks of the key slot face the exposed gear train.
  for(const s of sides){
    const q=[18.24,34+s*11.7];
    pier(k,q,0,4.1,2.49,2.25);
    k.drum(q,.88,4.07,.77,H.bronze,12);
    k.drum(q,.57,4.83,1.06,H.brass,10,.04);
    k.bar(q,[25.56,34+s*6.07],.48,3.42,.42,H.bronze);
  }
  const p=[25.56,34],a=Math.PI/2;
  for(const s of sides)pier(k,[p[0],34+6.07*s],0,5.11,1.76,2.04);
  k.box(p,14.26,2.43,4.36,.81,H.bronze,a);
  const q=[25.74,34];
  motion(k,q,6.32,a,'spin',.26,()=>wheel(k,q,6.32,5.27,a,25));
  k.box(q,10.46,1.47,0,.47,H.stone,a);
  solid(k,q,10.46,1.49,a);
  rose(k,[6.33,34],11.25);
}

function third(k) {
  const p=[-159.26,-28],a=-Math.PI/2;
  const bays=curve([-134,-28],29.54,-128,-52,5);
  arcade(k,bays,14.31,.93,2.41);
  broken(k,bays[0],1.02,14.31);
  broken(k,bays.at(-1),-1.02,14.31);
  measure(k,p,a,.064,2.46);
  drift(k,[-154,-26],.56,12.8,2.13);
  drift(k,[-150.25,-27.96],.19,13.8,1.09);
  rise(k,[-120,-11.31],Math.PI);
  k.ring([-137,-28],8.77,.21,.031,.005,H.brass);
  numeral(k,[-137,-28],9,5.66,a);
  globe(k,[-119.68,-32.14],3.28,1.77);
}

// One line of travel through the two arches, from the centre of the
// dial to the far side of Nine. The terrace uses this same local frame.
export function axis(doc) {
  const get=id=>doc.items.find(q=>q.id===id);
  const from=get('bare-works-dial'),to=get('pendulum-gate-exit');
  const a=Math.atan2(to.x-from.x,from.y-to.y);
  const [x,y]=at([to.x,to.y],a,0,-10.5);
  return {a,exit:{x,y}};
}

// One shaft carries a wheel on each face. Use equal pitch along the
// whole train. Each adjacent wheel turns through the same number of
// teeth in the opposite direction, starting half a tooth out of phase.
function shaft(k,p,a,y,n,hand) {
  const pitch=.15*n,r=pitch+.155;
  const side=s=>at(p,a,0,s*4.28);
  rod(k,side(-1),side(1),y,y,.55,H.iron);
  motion(k,p,y,a,'spin',hand*7.2/n,()=>{
    for(const s of sides)wheel(k,side(s),y,r,a,n,n===24?H.brass:H.bronze);
  },hand<0?Math.PI/n:0);
}

function pendulum(k,p,a,road,exit) {
  const foot=s=>at(p,a,s*9),cy=21.6;
  k.fit?.openings.push({what:k.part.called,a:road.A,b:road.C,left:foot(-1),right:foot(1)});
  const spring=lintel(k,foot(-1),foot(1),cy,2.2,5.2);
  crown(k,p,a,spring,cy);
  for(const s of sides) {
    const q=foot(s);
    pier(k,q,0,spring+.14,4.2,5.41,a);
    for(const face of sides)for(const x of [7.7,10.3])
      column(k,at(p,a,x*s,2.91*face),spring,.68,0,a);
    k.box(q,4.42,5.42,spring,cy-spring+1.6,H.pale,a);
    k.box(q,4.88,5.95,cy+1.6,.34,H.marble,a);
    k.box(q,4.28,5.32,cy+1.94,.22,H.brass,a);
    shaft(k,q,a,16.6,24,s);
    shaft(k,q,a,22.6,16,-s);
    if(exit) {
      // In Nine the watch runs on into an open bay either side of
      // the portal. No leg lands in the third glass stair mouth.
      const end=at(p,a,s*19);
      const rise=lintel(k,q,end,14.4,1.5,3.66);
      pier(k,end,0,rise+.12,3.02,3.87,a);
      k.box(at(p,a,s*15),1.74,2.46,14.4,2.55,H.slate,a);
      k.box(at(p,a,s*15),2.3,2.95,16.95,.27,H.brass,a);
      shaft(k,at(p,a,s*15),a,16.6,16,-s);
      for(const face of sides)column(k,at(end,a,0,face*1.93),rise,.7,0,a);
    }
  }
  k.box(p,13.6,5.38,cy,2.37,H.pale,a);
  k.box(p,14,5.83,cy+2.37,.42,H.marble,a);
  for(const face of sides) {
    const v=at(p,a,0,face*2.89);
    clock(k,v,cy+.84,3.31,face>0?a:a+Math.PI,false,270,0);
  }
  // The bob clears the deck by 3.88 m even at the bottom of its arc.
  // Its outside edge stays inside the jambs at both extremes.
  const Y=cy-2.66;
  rod(k,p,p,Y,cy,.42,H.bronze);
  rod(k,at(p,a,0,-.98),at(p,a,0,.98),Y,Y,.66,H.iron);
  motion(k,p,Y,a,'swing',.98,()=>{
    weight(k,p,Y,Y-6.1,2.16,a);
    for(const s of sides){
      const q=at(p,a,s*.37);
      rod(k,q,q,7.8,Y-.18,.13,H.brass);
    }
    for(const h of [8.47,9.14,Y-1.1])k.box(p,1.036,.4,h,.24,H.gold,a);
  },exit?.4:Math.PI+.4,.297);
}

function dial(k) {
  const p=[k.part.x,k.part.z],b=k.c.lay.road('p-dial-gate');
  const a=Math.atan2(b.d[0],-b.d[1]),bearing=a*180/Math.PI;
  dialWorks(k,p);
  const west=bearing-70;
  const bays=crescent(k,p,bearing,measure);
  const north=curve(p,31.59,bearing+25,55,6);
  arcade(k,north,14.37,.96,2.32);
  const q=at(north[1],0,(north[2][0]-north[1][0])/2,(north[2][1]-north[1][1])/2);
  const tilt=Math.atan2(north[2][1]-north[1][1],north[2][0]-north[1][0]);
  rod(k,q,q,12.05,13.85,.26,H.brass);
  motion(k,q,12.05,tilt,'swing',1.2,()=>weight(k,q,12.05,7.42,1.37,tilt));
  const gate=at(p,a,0,-28.45);
  pendulum(k,gate,a,b,false);
  for(const side of sides) {
    const jamb=at(gate,a,side*9);
    const tip=side<0?bays.at(-1):north[0];
    k.bar(jamb,tip,2.81,13.3,1.06,H.stone);
    k.bar(jamb,tip,3.17,14.36,.27,H.marble);
  }
  // A second depth of machinery seen through the two open side bays.
  for(const i of [2,4]){
    const u=north[i],v=north[i+1],t=Math.atan2(v[1]-u[1],v[0]-u[0]);
    const c=at([(u[0]+v[0])/2,(u[1]+v[1])/2],t,0,-1.91);
    k.bar(u,v,1.04,5.11,.51,H.bronze);
    rod(k,c,at(c,t,0,2.38),5.36,5.36,.68,H.iron);
    motion(k,c,5.36,t,'spin',.21,()=>wheel(k,c,5.36,4.18,t,24,H.bronze));
  }
  outcrop(k,p,k.part.outline,-2.6,23);
  for(const deg of [96,140,west])hangingBay(k,polar(p,33.84,deg),rad(deg+180),9,1.23);
  const v=polar(p,31.12,69),t=rad(69),hub=at(v,t,0,1.89);
  pier(k,v,0,8.3,2.65,2.23,t);
  rod(k,v,hub,7.58,7.58,.57,H.bronze);
  motion(k,hub,7.58,t,'spin',.22,()=>wheel(k,hub,7.58,5.61,t,28));
  rose(k,polar(p,25.11,125),2.31);
  drift(k,polar(p,21,west),rad(west+90),10.05,2.18);
  drift(k,polar(p,21,west+18),rad(west+108),9.51,1.75);
  drift(k,polar(p,20,56),-2.72,7.13,1.11);
  // A low gallery returns to the mouths of the two incoming bridges.
  // Keep its rail and its projecting feet outside the combat circle.
  for(const [u,v] of [[81,108],[108,139],[-20,12],[12,45]]){
    const pts=curve(p,28.42,u,v,5);
    for(const [j,t] of pts.entries()){
      if(!j)continue;
      const q=pts[j-1],d=Math.hypot(t[0]-q[0],t[1]-q[1]);
      const m=[(q[0]+t[0])/2,(q[1]+t[1])/2];
      const yaw=Math.atan2(t[1]-q[1],t[0]-q[0]);
      k.bar(q,t,1.47,0,.83,H.stone);
      k.bar(q,t,1.68,.83,.26,H.marble);
      solid(k,m,d+.09,1.63,yaw);
      rail(k,q,t,1.09,.93);
    }
    pier(k,pts[0],0,3.06,1.76,1.91,rad(u));
    if(v===139||v===45)pier(k,pts.at(-1),0,3.06,1.76,1.91,rad(v));
  }
  for(const [u,v] of [[-25,144],[-162,-135]]) {
    for(const r of [20.45,21.25,22.57])k.ring(p,r,.122,.034,.006,H.bronze,u,v,Math.ceil((v-u)/4));
    for(let j=u+2;j<v;j+=4)k.box(polar(p,21.89,j),.45,1.24,.034,.007,H.seam,rad(j));
  }
  for(const s of sides)k.bar(at(p,a,s*4.5,-19.6),at(p,a,s*4.5,-34),.19,.029,.006,H.brass);
}

function nine(k) {
  const b=k.c.lay.road('p-dial-gate'),q=b.C,a=Math.atan2(b.d[0],-b.d[1]);
  pendulum(k,q,a,b,true);
  for(const s of sides) {
    k.bar(at(q,a,s*4.5,17),at(q,a,s*4.5,-15.5),.19,.029,.006,H.brass);
    rose(k,at(q,a,s*16,-9.44),4.7,8,a*180/Math.PI);
  }
  outcrop(k,q,k.part.outline,-2.6,23);
  for(const s of sides){
    hangingBay(k,at(q,a,s*19.2,-16.88),a+Math.PI,13.1,1.59);
    const v=at(q,a,7.67*s,-13.38);
    plinth(k,v,1.91,1.21,12,0,a);
    glass(k,v,1.21,6.06,1.56,.029,a);
  }
  for(const r of [3.75,4.14,6.83,7.24])k.ring(q,r,.138,.031,.005,H.brass,0,360,48);
  numeral(k,q,9,4.38,a,.038);
}

export const rooms={
  'seven-porch':porch,'first-glass-bay':first,'sand-chute-vault':chute,
  'second-glass-arc':second,'inner-gear-walk':works,'third-glass-bend':third,
  'bare-works-dial':dial,'pendulum-gate-exit':nine,
};

function sandLane(k,b) {
  const {L,a,pt}=roadFrame(b);
  for(const s of sides) {
    drift(k,pt(L*.21,2.29*s),a-s*.22,L*.34,1.24);
    drift(k,pt(L*.74,s*3.56),a-s*.03,L*.21,1.71);
  }
}

function track(k,b) {
  const {pt,L,y}=roadFrame(b);
  for(const s of sides)k.bar(pt(0,s*4.5),pt(L,s*4.5),.19,y+.029,.006,H.brass);
}

function gallery(k,b) {
  const {L,a,y,pt}=roadFrame(b);
  const n=6,step=L/(n+1);
  for(const s of sides) {
    const row=line(pt(step,s*(b.w+1.23)),pt(L-step,s*(b.w+1.23)),n-1);
    k.bar(row[0],row.at(-1),3.62,y-2.21,2.2,H.stone);
    for(let i=1;i<n;i++) {
      const spring=lintel(k,row[i-1],row[i],y+12.1,.82,1.87);
      if(i===1)column(k,row[0],spring-y,.82,y,a);
      column(k,row[i],spring-y,.82,y,a);
    }
    for(const i of [0,2,4])glass(k,pt(step*(i+1.5),s*(b.w+1.47)),y,6.28,1.38,.32,a);
  }
  for(const t of [step,step*3,step*6])
    k.box(pt(t),1.26,2*b.w+4.14,y+11.62,.57,H.pale,a);
}

export const roads={
  'p-seven-first':sandLane, 'p-second-third':gallery, 'p-dial-gate':track,
  'p-second-gear'(k,b) {
    const {pt,L,y,a}=roadFrame(b);
    for(const s of sides) {
      const q=pt(L*.41,s*(b.w+4.31));
      motion(k,q,y-2.46,0,'turn',s*.48,()=>gear(k,q,y-2.46,8.46,27));
      rod(k,q,pt(L*.41),y-2.88,y-1.31,.86,H.slate,1.34);
    }
  },
};

// Sunlit through the upper openings of the arcade, well behind the
// surviving route to nine. A broken, unloaded bearing near the gate.
export function beyond(k) {
  const p=[-48,-185];
  k.fit?.decks.push({P:box2(p,25,25),y:1.74});
  k.drum(p,6.63,-35,28,H.base,8,13);
  k.drum(p,13.1,-7,6.87,H.stone,8,17.3);
  k.drum(p,17.7,-.13,1.87,H.marble);
  plinth(k,p,6.92,8.68,12,1.74);
  k.drum(p,3.4,10.1,8.77,H.bronze,12,1.67);
  armillary(k,p,30.6,13.7,.79,null);
  const q=[-184,-198];
  k.fit?.decks.push({P:box2(q,17,17),y:8.37});
  k.drum(q,2.47,-18,24.4,H.base,8,11);
  k.drum(q,10.8,6.37,2,H.pale,10);
  for(const s of sides) {
    const v=at(q,.4,s*5);
    pier(k,v,8.24,10.65,2,2,.4);
    hoop(k,q,18.84,5.56,1.16,1.82,H.marble,.4,s<0?-90:24,s<0?-11:90,12);
  }
}
