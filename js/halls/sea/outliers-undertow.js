// The Warrant. Follow the outer edge of the fleet as it falls away in
// two steps. Its last intact strakes are directly over the low route.
import { at, angle, box2, len, lerp, polar, rad } from '../cathedral/blocks.js';
import { WORKS } from './made/made.js';
import { S, drum, bollard, rock, rail, lamp, wreck, crate, chain, cable, plank } from './kit.js';
import { ribs, crook, cage, buoy, solid, spar, hatch, skid, coils, keelbed } from './outliers-rig.js';

function shoulder(k,p,a,w,d,h) {
  k.footing(p,w,d,k.y-k.c.water+2,a);
  rock(k,p,a,w,d,h);
  rock(k,at(p,a,-w*.3,d*.26),a-.33,w*.48,d*.48,h*.77);
}

function hawser(k,p,q,h=1.24) {
  for(const v of [p,q]) bollard(k,v,angle(p,q),1.2);
  chain(k,p,q,h,h,.56,.44);
  k.stop(box2(lerp(p,q,.5),len(p,q),.62,angle(p,q)));
}

function highBluff(k) {
  // The wind piled salt on the weather side of the bluff. Keep the
  // landing, supply crates and the line to the outgoing bridge level.
  if(k.finished) {
    const {x,z,enter}=k.part;
    k.heavy.push([x+enter[0],z+enter[1],3.1],[-180,-161,2.45],[-175,-159,2.5]);
    for(let i=0;i<5;i++) k.heavy.push([-164+i*1.17,-152-i*.32,3.76]);
  }
  shoulder(k,[-193,-163],rad(-13),11,7.4,3.8);
  shoulder(k,[-195,-139],.2,8,6,2.3);
  ribs(k,[-168,-166],.03,7,1.26,18);
  rock(k,[-156,-165],.35,4.6,3.4,1.87);
  // A low opening between chain posts looks down the spiral.
  hawser(k,[-186,-136.4],[-174,-135.6]);
  hawser(k,[-159,-138],[-151,-140]);
  spar(k,[-177,-163],rad(12),14,-19,true);
  bollard(k,[-174,-160],.04,1.29);
  crate(k,[-180,-160.4],.19,1.4);
  crate(k,[-180.1,-162.14],-.06,.88);
  cable(k,[-177,-163],[-174,-160],4.4,1.74,.39,.072,S.tar);
  coils(k,[-177,-158],1.22);
  coils(k,[-173,-145],.92);
  drum(k,[-169,-144],1.71,2.43);
  crate(k,[-171.6,-144.3],.3);
  lamp(k,[-155,-146],3.78);
  for(let i=0;i<5;i++) k.box([-164+i*1.17,-152-i*.32],1.05,6.6-i*.45,.014,.092,S.sand,.07);
}

function current(k) {
  // The ridge faces back towards the landing. Feather it around the
  // first few paces of the approach, keeping the visitor in sight.
  if(k.finished) {
    const {x,z,enter}=k.part;
    k.heavy.push([x+enter[0],z+enter[1],5.36]);
  }
  ribs(k,[-51,-176],-.04,9,1.43,162);
  shoulder(k,[-69,-173],.2,8,7,3.1);
  wreck(k,[-22,-170],.75,1.54);
  spar(k,[-19,-176],.33,15,22);
  drum(k,[-66,-145],2.12,2.9);
  drum(k,[-28,-142],1.66,2.2);
  hawser(k,[-68,-139],[-59,-137]);
  hawser(k,[-44,-137],[-32,-137]);
  lamp(k,[-71,-164],4.5);
  crate(k,[-25,-140],.45,1.33);
  rock(k,[-39,-175],.38,4.8,3.3,1.22);
  for(const [x,z,s] of [[-66,-145,1],[-28,-142,.8]]) {
    for(let i=0;i<3;i++) k.ring([x,z],(2.76+i*.33)*s,.21,.017,.093,S.shoal,-70+i*32,73+i*30,18);
  }
}

// Intact gun ports and a steeply sloping rail make the warship list
// without introducing a second invisible floor under the player's feet.
function broadside(k,p,q,h1,h2,n) {
  const a=angle(p,q), m=lerp(p,q,.5), L=len(p,q);
  k.box(m,L,1.34,0,1.12,S.tar,a);
  // The end stanchions stand half a post beyond the bottom rail.
  k.stop(box2(m,L+.64,1.43,a));
  for(const y of [.52,.85]) k.bar(p,q,1.43,y,.18,S.timber);
  plank(k,p,q,1.36,h1,h2,.28,S.oak);
  for(let i=0;i<=n;i++){
    const x=lerp(p,q,i/n), h=h1+(h2-h1)*i/n;
    k.box(x,.63,1.31,.9,h-.65,S.timber,a);
    if(i===n) continue;
    const w=L/n, o=at(x,a,w/2);
    for(const sign of [-1,1]) k.box(at(o,a,sign*w*.328),w*.331,1.2,1,h-.84,S.oak,a);
    if(h>2.2) {
      k.box(o,w,1.2,2.1,Math.max(.1,h-1.99),S.timber,a);
      k.box(o,w*.33,1.09,1.06,1.07,S.tar,a);
    }
  }
}

function frigate(k) {
  broadside(k,[76,-132],[117,-132],2.15,5.9,9);
  broadside(k,[117,-132],[122,-111],5.9,4.42,5);
  broadside(k,[122,-111],[112,-92],4.42,1.78,5);
  broadside(k,[70,-115],[73,-92],2.9,1.39,5);
  const step=[107,-116];
  spar(k,step,rad(-15),20,-24,true);
  for(const [q,h] of [[[76,-132],2.39],[[118.2,-127],5.62],[[116,-100.4],3.21]]) {
    const crown=at(step,rad(-15),-7.74);
    cable(k,crown,q,17.43,h,2.14,.11);
  }
  for(const [u,v] of [[95,-125],[111,-119],[79,-103]]) {
    bollard(k,[u,v],.13,1.19);
    coils(k,[u-1.93,v+.59]);
  }
  hatch(k,[91,-114],.14,1.4);
  hatch(k,[87,-103],.22,.82);
  drum(k,[79,-97],2.34,2.76);
  crate(k,[110,-104],-.22,1.53);
  crate(k,[111,-106],.27);
  lamp(k,[106,-95],4.1);
  rail(k,[76,-92],[89,-92]);
  rail(k,[106,-92],[112,-92]);
}

// Seen end-on, then from inside. The tallest surviving frames curl
// well above the fight. A broken pair leaves the exit steps in view.
function chute(k) {
  for(const s of [-1,1]){
    const feet=[];
    for(let i=0;i<6;i++){
      const z=5.8+i*7.22, x=102+s*(23.4-2.08*Math.sin(i*.76));
      const p=[x,z], a=s<0 ? .09 : Math.PI+.08, b=(i===2&&s>0||i===4&&s<0);
      feet.push(p);
      const H=13.2+2*Math.cos(i*.91+s);
      const path=[[0,.2,1.35],[.34,4.4,1.54],[2.67,H*.71,1.41],[7.03,H-.63,1.32],
        [13.29,H+1.57,1.11],[18.55,H+2,.33]];
      solid(k,p,2.63,2.8,.86,S.tar,a);
      crook(k,p,a,b?path.slice(0,3):path,1.09,i%3?S.timber:S.oak);
      k.box(p,2.03,1.34,1.26,.33,S.iron,a);
    }
    for(let i=1;i<feet.length;i++){
      const u=feet[i-1],v=feet[i];
      if(s>0&&i===3 || s<0&&i>3) continue;
      for(const y of [1.54,2.29,3.29]) k.bar(u,v,.45,y,.53,y===1.54?S.tar:S.timber);
      k.stop(box2(lerp(u,v,.5),len(u,v),.48,angle(u,v)));
    }
  }
  for(const sign of [-1,1]){
    const p=[132,24+sign*7];
    solid(k,p,3,5.4,2.25,S.timber);
    crook(k,p,rad(sign*90),[[1,1.1,2.2],[.35,4.75,1.84],[-2.7,7.55,.91],[-4.06,8,.11]],1.2);
    crate(k,[129.64,p[1]],.3,1.2);
  }
  // The torn skin still spans three neighbouring frames on the left.
  // A gap in the starboard frames leads straight to the split keel.
  for(const [dx,z] of [[8.1,5.8],[12.9,5.8],[7.1,27.46]]){
    const hook=t=>[102-23.4+2.08*Math.sin((t-5.8)/7.22*.76)+dx,t+dx*.09];
    const heights=t=>13.2+2*Math.cos((t-5.8)/7.22*.91-1)+(dx>10?1.47:-.31);
    const n=z<20?2:1;
    for(let i=0;i<n;i++){
      const u=z+7.22*i,v=u+7.22;
      plank(k,hook(u),hook(v),.77,heights(u),heights(v),.34,S.oak);
    }
  }
  cable(k,[123.4,13.02],[124.8,5.8],3.71,4.22,.93,.083);
  crate(k,[117,11],.22,1.27);
  crate(k,[119,9],.14,1);
  bollard(k,[81,32],.18,1.46);
  coils(k,[84,32]);
  lamp(k,[93,42],3.8);
  rock(k,[73,21],-.2,5,7,1.99);
  rock(k,[111,6],-.36,4,2.45,1.05);
}

function pocket(k) {
  for(const sign of [-1,1]){
    ribs(k,[172,24-sign*8.2],sign>0?0:Math.PI,6,1.18,sign>0?4:16);
    k.bar([165,24-sign*7.8],[179,24-sign*7.8],.55,2.22,.61,S.oak);
    crate(k,[175,24+sign*5.8],sign*.24,1.17);
  }
  broadside(k,[181,17],[181,31],4.13,3.2,3);
  lamp(k,[179,21],3.45);
  for(let i=-1;i<=1;i++) k.box([174+i*1.21,24],1.15,5.34,.014,.072,S.timber,.06);
}

// Use the two bridge mouths and their bearings as the ends of the
// towpath. Neighbouring slabs share a cross-section even on the bend.
function eddyPaving(k) {
  const {B}=k.c.lay,entry=B.find(b=>b.id==='p-chute-eddy'),exit=B.find(b=>b.id==='p-eddy-basin');
  const from=angle(entry.A,entry.C),to=angle(exit.A,exit.C);
  const A=at(entry.A,from,entry.s1+.12),D=at(exit.A,to,exit.s0-.12);
  const U=at(A,from,25),V=at(D,to,-29);
  const count=26;
  const section=i=>{
    const t=i/count, m=lerp(U,V,t);
    const p=lerp(lerp(A,U,t),m,t),q=lerp(m,lerp(V,D,t),t);
    const centre=lerp(p,q,t),a=angle(p,q);
    const half=2.46+.14*Math.sin(i*1.91);
    // Salt can drift against the edges. It cannot bend the stone
    // across its face or bury a joint in the walking surface.
    if(k.finished)k.heavy.push([...centre,3.41]);
    return [at(centre,a,0,-half),at(centre,a,0,half)];
  };
  let previous=section(0);
  for(let i=1;i<=count;i++){
    const next=section(i);
    const edge=(j,t)=>lerp(previous[j],next[j],t);
    const board=i===1||i===count||i%5===0;
    k.slab([edge(0,.018),edge(1,.018),edge(1,.982),edge(0,.982)],-.07,.135,board?S.oak:S.sand);
    previous=next;
  }
}

function eddy(k) {
  ribs(k,[46,119],0,7,1.47,16);
  for(const [x,h,z] of [[28,7,118],[40,10,119],[55,8.4,119]]){
    const p=[x,z];
    solid(k,p,2.89,2.87,.85,S.tar);
    k.box(p,1.31,1.29,.76,h-.66,S.timber);
    plank(k,p,[x-6,133],1.19,h-.86,h-2.93,.8,S.oak);
    plank(k,p,[x-2.72,125],.76,2.39,h-1.94,.63,S.timber);
  }
  chain(k,[28,118],[40,119],6.51,8.4,2.72,.53);
  cable(k,[40,119],[55,119],8.7,7.7,2.13,.1);
  rail(k,[27,149],[47,149]);
  wreck(k,[76,137],rad(34),1.22);
  rock(k,[55,147],.3,5.3,3.68,1.4);
  lamp(k,[29,134],3.56);
  eddyPaving(k);
}

// Each station locates a pair of ribs, a cross-beam and the ends of
// the strakes on both sides. The keel below them is almost wholly gone.
function hangingHulk(k) {
  const {x,y:z}=k.c.lay.items.get('z-hanging-hulk');
  const pos=(u,v=0)=>[x+u,z+v];
  const stations=[
    [-13.4,3.04,8.1,2.54],[-11.7,3.47,7.95,1.54],[-9.67,3.73,7.65,1.1],
    [-7.4,3.94,7.56,1.68],[-5.1,4.04,7.49,2.31],[-2.8,4.04,7.4,2.89],
    [-.5,3.87,7.47,4.17],[1.8,3.72,7.56,2.94],[4.05,3.51,7.72,3.71],
    [6.21,3.24,7.92,3.21],[8.21,2.85,8.23,3.06],[9.98,2.1,8.68,3.78],
    [11.45,1.18,9.33,4.8],[12.27,.23,10.32,5.86],
  ];
  // The left rock carries most of the keel. One last cutwater prop
  // holds up the bow on the far bank of the shortcut.
  shoulder(k,pos(-11.32),0,8.2,8.2,2.11);
  shoulder(k,pos(12.86),.13,5.78,6.6,1.67);
  for(const [u,w,h] of [[-11.32,7.28,2.3],[12.81,4.84,1.74]]) {
    solid(k,pos(u),w,5.54,h,S.wall);
    for(const sign of [-1,1]) {
      const p=pos(u,sign*2.16);
      plank(k,p,pos(u*.87,sign*1.89),.62,h-.04,u<0?7.58:7.1,.68,S.timber);
      k.box(p,.97,.84,h-.13,.43,S.iron);
    }
  }
  if(k.finished) WORKS.hulkStays(k,[x,z]);
  for(const [i,[u,v,h,tip]] of stations.entries()) {
    k.box(pos(u),.49,2*v,h,.47,S.tar);
    for(const s of [-1,1]){
      const p=pos(u), a=rad(90*s), end=tip+(s<0?Math.sin(i*1.6)*.77:0);
      const split=i===5||i===8;
      const outline=[[v,h+.33,.45],[v*.98,h-1.13,.51],[v*.81,(end+h)*.5-.05,.44],
        [v*.49,end+.48,.35],[v*(split ? .49 : .26),end,.064]];
      crook(k,p,a,outline,i%3 ? .39 : .52,i%2?S.oak:S.timber);
      if(!i)continue;
      const [a0,d,t]=stations[i-1], l=pos(a0,d*s),r=pos(u,v*s);
      // The upper rail is open, silhouetting individual balusters.
      for(const [bottom,H,w,c] of [[-.18,.57,.66,S.iron],[.32,.56,.56,S.timber],
        [1.83,.48,.55,S.timber],[2.28,.22,.73,S.oak],[3.22,.16,.29,S.oak]]) {
        plank(k,l,r,w,t+bottom,h+bottom,H,c);
      }
      for(const f of [.13,.9]) {
        const q=lerp(l,r,f), level=t+(h-t)*f;
        k.box(q,.42,.51,level+.8,1.5,S.oak);
        k.box(q,.16,.21,level+2.49,.78,S.timber);
      }
      if(i<=4 || i>=10) {
        for(let j=1;j<=3;j++) plank(k,pos(a0,s*d*(1-.07*j)),pos(u,s*v*(1-.07*j)),.22,
          t-.76*j,h-.76*j,.69,j===2?S.timber:S.tar);
      }
    }
    if(!i)continue;
    const [l,d,t]=stations[i-1];
    k.slab([pos(l,-d),pos(u,-v),pos(u,v),pos(l,d)],Math.min(t,h)+.06,.21,S.timber);
  }
  // Remnants of the lower planking curl in from the stern and prow.
  // The long break in between exposes the torn ends of the frames.
  for(const s of [-1,1]) {
    for(let j=0;j<3;j++){
      plank(k,pos(-12.04,s*(3.35-j*.31)),pos(-5.44+j*1.31,s*(3.94-j*.39)),.22,
        6.91-j*.68,6.17-j*.55,.44,j===2?S.iron:S.oak);
      plank(k,pos(9.83,s*(2.22-j*.24)),pos(5.37+j*.83,s*(3.32-j*.34)),.22,
        8.03-j*.54,6.58-j*.32,.44,j===1?S.tar:S.oak);
    }
    plank(k,pos(-13.36,3*s),pos(-8.28,3.67*s),.51,10.85,10.24,.39,S.tar);
    for(let j=0;j<4;j++) k.box(pos(-13+j*1.34,s*(3.15+j*.19)),.29,.31,
      10.47-.16*j,1.46,S.timber);
    plank(k,pos(-13.08,3.16*s),pos(-9,3.7*s),.32,11.81,11.35,.21,S.oak);
  }
  k.box(pos(-13.17),.53,6.5,7.8,3.33,S.timber);
  for(let i=-2;i<=2;i++) k.box(pos(-13.46,i*1.12),.15,.71,8.97,1.25,S.tar);
  plank(k,pos(-11),pos(-3),.66,1.68,2.83,.62,S.tar);
  crook(k,pos(0),0,[[9.6,4.2,.67],[11.56,6.14,.73],[12.31,10.7,.64],[12.4,13.73,.39]],.56,S.timber);
  plank(k,pos(10.1),pos(15.2),.36,11.05,14.3,.37,S.oak);
  for(const [u,d,h,H] of [[-9.6,.4,7.63,13.36],[3.9,-.5,7.7,14.84]]) {
    const q=pos(u,d);
    k.drum(q,.37,h,H-h,S.timber,10,.27);
    k.drum(q,.36,H-.42,.18,S.iron,10);
    for(const s of [-1,1]) cable(k,q,pos(u<0?-5.1:8.21,s*(u<0?4.04:2.85)),H-.28,u<0?10.72:11.49,.47,.069);
  }
  chain(k,pos(-13,-3),pos(-9.63,.4),11.6,13.21,.81,.32);
  cable(k,pos(-9.6,.4),pos(3.9,-.5),13.11,14.55,1.55,.065);
  cable(k,pos(3.9,-.5),pos(15.01),14.49,14.27,1.43,.066);
  for(const [u,v,h] of [[-6,3.81,3.93],[8,2.71,4.08]]) {
    const p=pos(u,v);
    cage(k,p,h,.92);
    k.drum(p,.063,h+1.46,8.42-h-1.46,S.iron,6);
  }
}

// Silt has depth only in colour. Four tapered streaks on the same
// solid floor soften at their ends, below the enemy and warning marks.
function silt(k) {
  const {x,y:z,w}=k.c.lay.items.get('z-silt-stain'), p=[x,z];
  const shade=[0xafaf9e,0xbcbba9,0xb4b3a3,0xbebfae];
  if(k.finished) WORKS.whirl(k,p,w*.5);
  else for(let j=0;j<4;j++){
    const pt=(i,s)=>{
      const t=i/53, width=.06+1.42*Math.sin(Math.PI*t)**1.6;
      return polar(p,(1.7+t*(w*.5-1.7))+s*width,j*90+t*286);
    };
    for(let i=0;i<53;i++) k.slab([pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1)],.013,.008,shade[j]);
  }
  if(!k.finished) k.drum(p,1.91,.012,.01,shade[0],24);
  hangingHulk(k);
  const rim=k.c.lay.items.get('z-basin-southrim');
  k.box([rim.x,rim.y],rim.h,rim.w,0,.4,S.wall);
  for(let j=0;j<8;j++) k.box([rim.x+(j-3.5)*2.75,rim.y],2.69,rim.w,.38,.17,S.sand);
  ribs(k,[-94,31],rad(-65),5,.98,10);
  wreck(k,[-42,37],rad(40),1.08);
  rock(k,[-44,25],.21,5.2,3.67,1.87);
  rock(k,[-93,47],-.23,4.3,4.97,1.75);
}

function tornRail(k) {
  for(const [x,z,h] of [[-197,100,8.1],[-191,101,11.2],[-185,101,9.7],[-178,102,8]]){
    const p=[x,z];
    solid(k,p,2.4,2.73,.84,S.tar);
    crook(k,p,rad(90),[[0,.24,1.61],[.3,3.5,1.34],[2.1,h-.8,1.21],
      [7,h+1.33,1.04],[11,h+1.4,.3]],1.1);
  }
  const foot=[-200,118];
  solid(k,foot,2.43,2.06,.38,S.iron);
  k.box(foot,.68,.77,.33,8.64,S.timber);
  plank(k,[-201,118],[-188,118],.63,8.03,8.31,.6,S.oak);
  plank(k,foot,[-195,118],.45,3.88,8.18,.48,S.timber);
  k.drum([-190,118],.08,5.79,2.81,S.iron,6);
  cage(k,[-190,118],3.69,1.35);
  cable(k,[-200,118],[-197,100],8.52,3.25,1.89,.09);
  crate(k,[-197,113],-.29,1.22);
  coils(k,[-196,116],1.39);
  bollard(k,[-194,125],-.24,1.3);
  rail(k,[-200,127],[-194,127]);
  rail(k,[-186,128],[-178,128]);
  plank(k,[-194,127],[-191,127.1],.21,.98,.21,.15,S.timber);
  k.stop(box2([-192.5,127.05],3.15,.24,.03));
  hatch(k,[-173,112],.06,.93);
  drum(k,[-166,120],1.82,2.47);
  crate(k,[-178,124],.22,1.3);
}

export const hunt={
  'high-bluff':highBluff,'outer-current':current,'listing-frigate':frigate,
  'rib-chute':chute,'keel-pocket':pocket,'inner-eddy':eddy,
  'silt-basin':silt,'torn-rail':tornRail,
};

// Each wreck is aground. The rising ribs and the interrupted wakes
// tighten around the same bearing as the player's route.
export function spiral(k) {
  if(k.finished) WORKS.sluiceStairs(k);
  const fleet=[
    [-117,-110,18,1.6],[-8,-93,42,1.83],[45,-52,78,1.57],[49,24,116,1.48],
    [18,79,148,1.19],[-72,98,184,1.48],[-137,59,231,1.25],[-133,6,290,1.08],
    [-93,-19,332,.87],
  ];
  for(const [i,[x,z,d,s]] of fleet.entries()){
    const p=[x,z], a=rad(d);
    skid(k,p,a,s,i%2===1);
    k.drum(p,4.2*s,k.c.water-.96,1.11,S.shoal,9,3.51*s);
    ribs(k,p,a,8,s,(i*87+19)&127);
    if(i%3!==2){
      const q=at(p,a,-6.7*s,-.75*s);
      spar(k,q,a,11.1*s,i%2?26:-20,i<3);
    }
    if(i%2===0) {
      const q=at(p,a,11.36*s,1.05*s);
      keelbed(k,q,a-rad(90),s);
      wreck(k,q,a-rad(90),s);
    }
  }
  for(const p of [[-87,2],[-30,13],[-106,46],[-44,77],[-8,57]]) buoy(k,p,1.15);
}
