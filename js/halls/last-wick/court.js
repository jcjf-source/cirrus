// Degrees east of north, looking out from the hub. The breaks between
// terraces are the two bridge landings and the way behind the winding drum.
import { border } from '../ground.js';
import { arch, pier, wall, within, tracery, rib } from '../gothic.js';
import { rail, plinth } from '../waxworks/structure.js';
import { closeArea } from '../pack.js';
import { CASTER } from '../../gfx.js';
import { crown, links } from '../wax.js';
import { shelf } from '../waxworks/lights.js';
import { prayers, standard } from './lights.js';
import { spindleYaw } from './windlass.js';

const { atan2, PI, abs, cos, sin }=Math;
const deg=PI/180;
export const bearing=(p,x,z)=>atan2(x-p.x,p.z-z)/deg;
export const polar=(p,a,r,h=0)=>[p.x+sin(a*deg)*r,p.y+h,p.z-cos(a*deg)*r];
const flat=([x,,z])=>[x,z];
const court='sister-wick-court';
const tower='tower-gallery';
const stalls=[[-107,-89,-71,-53.6],[-24.5,-6.5,11.5],[52,70,88,106]];
export const stallLines=stalls;

function cheek(c,S,p,lines) {
  const r=29.487, y=p.y, spring=7.41, storey=14.767;
  for(const h of [0,storey]) {
    const rad=h ? .879:1.065;
    for(const a of lines) {
      const [x,Y,z]=polar(p,a,r,h);
      pier(S,x,z,{y:Y,h:spring,r:rad,yaw:-a*deg,n:8,tone:0.557});
      S.part('pier',()=>{
        S.block(x,Y+(spring+storey)/2,z,rad*1.72,storey-spring+0.017,2.321,-a*deg,0.44);
        S.block(x,Y+storey-0.642,z,2.385,1.29,2.925,-a*deg,0.502);
      });
    }
    for(let j=1;j<lines.length;j++) {
      const a=lines[j-1], b=lines[j], t=(a+b)*deg/2;
      const e=c.edge(flat(polar(p,a,r)),flat(polar(p,b,r)),[-sin(t),cos(t)]);
      const w=e.L-rad*1.67, q=.743;
      const o={y:y+h,w,spring,q,orders:3,t:rad*.321,deep:2.12,tone:h?.514:.646};
      arch(S,e,o);
      if(h && j%2) tracery(S,e,{...o,bar:0.203,tone:0.63});
      wall(S,e,{y:y+h+spring,top:y+h+storey-0.23,w:1.58,h:.697,d:1.78,
        hole:within(w,y+h+spring,q,.212),tone:.418});
      for(const [dy,breadth,depth,k] of [[-0.983,0.234,2.373,.573],[-.582,.571,2.58,.49],[-.194,.399,2.821,.623]]) {
        S.block(e.x,y+h+storey+dy,e.z,e.L+.633,breadth,depth,e.yaw,k);
      }
    }
  }
}

// Beyond the broken arch there is only the tower. The snapped outer order
// stops at different heights either side, leaving a complete inner archivolt.
function breach(c,p,S) {
  const A=11.5, B=52, r=29.487, y=p.y, t=(A+B)*deg/2;
  const e=c.edge(flat(polar(p,A,r)),flat(polar(p,B,r)),[-sin(t),cos(t)]);
  for(const a of [A,B]) {
    const [x,,z]=polar(p,a,r);
    S.part('pier',()=>{
      S.block(x,y+10.1,z,2.62,6.72,2.71,-a*deg,.49);
      for(const h of [8.334,12.511,13.14]) S.block(x,y+h,z,3.181,.574,3.05,-a*deg,.62);
    });
  }
  const o={y,w:e.L-2.42,spring:13.41,q:.702,orders:3,t:.442,deep:2.746,piece:.867,tone:.573};
  arch(S,e,o);
  arch(S,e,{...o,w:o.w+2.653,q:(o.w*o.q+1.326)/(o.w+2.653),whole:[.62,.234],orders:2,deep:2.864,hood:false});
}

// A stepped buttress carries each tall springer down past the banded
// drum into the bedrock. In profile the top projects past the footing.
function shoulder(c,S,p,a,r,seed) {
  const k=-a*deg;
  for(const [h,u,w,d,b] of [[.465,1.204,2.174,2.586,.852],
    [1.498,1.084,1.995,2.248,1.226],[2.341,1.079,2.132,2.302,.493],
    [3.453,.905,1.823,2.04,1.721],[4.613,.627,1.716,1.986,.677],
    [5.518,.435,1.543,1.633,1.191],[6.521,.157,1.516,1.565,.947]]) {
    const [x,y,z]=polar(p,a,r+u,-h);
    S.block(x,y,z,w,b,d,k,h<.5||b<.7?.51:.371,{b:.045});
  }
  const [x,y,z]=polar(p,a,r-1.755,-3.865);
  c.rock(S,x,z,4.647+seed%5*.386,y,seed,1.283+seed%4*.221);
}

function cupola(c,S,p) {
  const tall=p.id===tower;
  const lines=tall ? [-18,12,42,72,102,132,162,192,222] : [18,54,90,126,162,198,234,270,306,342];
  const r=p.bound+1.056, y=p.y, spring=tall?8.88:5.584;
  const feet=lines.map((a,i)=>{
    const [x,,z]=polar(p,a,r);
    shoulder(c,S,p,a,r,61+i*7);
    pier(S,x,z,{y,h:spring,r:.851,n:6,yaw:-a*deg,tone:.524});
    return [x,y+spring,z];
  });
  for(let j=1;j<lines.length;j++) {
    const t=(lines[j]+lines[j-1])*deg/2;
    const e=c.edge(flat(feet[j-1]),flat(feet[j]),[-sin(t),cos(t)]);
    const o={y,w:e.L-1.52,spring,q:.809,t:.281,deep:1.972,orders:3,tone:.583};
    arch(S,e,o);
    if(!tall && j!==5) tracery(S,e,{...o,tone:.651,bar:.192,shaft:false});
  }
  if(tall) {
    const name='tower vault', deck=c.area(name).S;
    const top=y+22.873;
    for(let j=0;j<3;j++) rib(deck,feet[j],feet[j+6],{peak:top,n:42,w:1.028,d:1.292,q:.601});
    deck.block(p.x,top,p.z,2.011,1.571,2.011,PI/4,.645);
    closeArea(c,name);
    c.watching.push(({cam})=>{
      const layer=cam.position.y>p.y+9.1 && Math.hypot(cam.position.x-p.x,cam.position.z-p.z)<18?CASTER:0;
      for(const m of c.made[name]) m.layers.set(layer);
    });
  }
}

// From the east bridge the low rim is a deep arcade, bedded into a
// stepped drum. Keep the parapet itself at the height of the drawing.
function lowerGallery(c,p,S) {
  const course=[137,154,171,188,205,222], r=28.851;
  const y=p.y-13.781, spring=7.467;
  for(const [i,a] of course.entries()) {
    const [x,,z]=polar(p,a,r);
    const yaw=-a*deg;
    for(const [h,w,d,t] of [[-.247,3.664,4.178,.51],[-.846,3.281,4.005,.714],
      [-1.924,3.076,3.924,1.53],[-2.843,3.323,4.078,.485]]) {
      S.block(x,y+h,z,w,t,d,yaw,.428);
    }
    const [u,Y,v]=polar(p,a,r-2.171,-14.477);
    c.rock(S,u,v,5.466+i*.24,Y,742+i,1.748);
    pier(S,x,z,{y,h:spring,r:1.122,n:8,yaw,tone:.518});
    S.block(x,y+spring+2.541,z,1.738,5.296,1.653,yaw,.429);
    if(!i) continue;
    const last=course[i-1], t=(last+a)*deg*.5;
    const e=c.edge(flat(polar(p,last,r)),[x,z],[sin(t),-cos(t)],{y});
    const w=e.L-1.773, q=.706;
    arch(S,e,{y,w,spring,q,t:.348,deep:2.073,orders:3,tone:.559});
    wall(S,e,{y:y+spring,top:p.y-.935,w:1.517,h:.68,d:1.483,
      hole:within(w,y+spring,q,.297),tone:.418});
    for(const [h,t,k] of [[1.264,.377,.516],[.931,.31,.423],[.524,.546,.623]]) {
      S.block(e.x,p.y-h,e.z,e.L+.487,t,2.484,e.yaw,k);
    }
    // Return into the foundations on the back of the lower spandrels.
    const [X,Z]=e.at(0,1.337);
    S.block(X,p.y-1.45,Z,e.L+.063,2.711,2.039,e.yaw,.381);
  }
}

function parapet(c,S,e) {
  // A crouched parapet with a broad coping. Even the newel caps and
  // the little lights melted into them fit below the 65 cm sight line.
  S.along(e,0,e.y,.131,.732,{tone:.552});
  S.rail(e,{y:e.y+.108,h:.414,tone:.624});
  for(const u of [-e.L/2,e.L/2]) {
    const [x,z]=e.at(u);
    if(!c.once(x,z,1.45)) continue;
    S.block(x,e.y+.288,z,.527,.571,.553,e.yaw,.527);
    S.block(x,e.y+.588,z,.614,.107,.672,e.yaw,.675);
  }
}

function highPass(c,p,S) {
  // The last line of each side arcade also carries the arch spanning
  // the stair mouth. There are no jambs in the player's path.
  const A=-53.6, B=-24.5, r=29.487, t=(A+B)*deg*.5;
  const e=c.edge(flat(polar(p,A,r)),flat(polar(p,B,r)),[-sin(t),cos(t)]);
  const w=e.L-1.826, spring=15.156, q=.754;
  const o={y:p.y,w,spring,q,t:.414,orders:3,deep:2.439,tone:.521};
  arch(S,e,o);
  wall(S,e,{y:p.y+spring,top:p.y+29.126,h:.735,w:1.823,d:2.26,tone:.447,
    hole:within(w,p.y+spring,q,.343)});
  for(const a of [A,B]) {
    const [x,y,z]=polar(p,a,r,14.676);
    S.block(x,y,z,3.3,1.069,3.384,-a*deg,.581);
    S.part('pier',()=>S.block(x,y+7.438,z,2.375,13.975,2.29,-a*deg,.458));
  }
  S.block(e.x,p.y+29.111,e.z,e.L+.763,.868,2.934,e.yaw,.516);
}

function choir(c,p,S,X,M) {
  const id='court pendants', hang=c.area(id);
  c.calm.add(id);
  // Votive galleries on the first string course. The pendent lights
  // hang behind the rail, each chain pinned in the lower archivolt.
  for(const row of stalls) {
    for(let j=1;j<row.length;j++) {
      const a=(row[j]+row[j-1])/2, rad=29.487*cos((row[j]-row[j-1])*deg*.5);
      const F=M.child(polar(p,a,rad),-a*deg);
      shelf(c,S,X,F.child([0,0,1.241]),6.817,14.757,1.174,8+(j%3));
      if (j===1 || a>63 && j===2) {
        const end=13.321;
        const [x,y,z]=F.world([0,end,0]);
        S.block(x,y,z,.97,.761,2.12,-a*deg,.594);
        crown(c,hang.S,hang.X,[x,p.y+7.532,z],1.394,p.y+9.946,y,{main:.248,thin:.134});
        c.halo(x,8.118,z,3.589);
      }
    }
    for (const a of row) {
      const k=-a*deg;
      const F=M.child(polar(p,a,29.487),k);
      const [x,,z]=F.world([0,0,3.023]);
      if(a<-54) continue;
      if(a===11.5 || a===52 || a===88 || a===-24.5) standard(c,S,X,M,x,z,1.18,k);
      const [u,,v]=F.world([-.834,0,2.752]);
      prayers(c,X,u,v,k,7);
      const [b,h,d]=F.world([0,7.436,1.384]);
      X.run(b,h,d,[sin(k),cos(k)],2.617,
        Array.from({length:11},(_,i)=>[(i-5)*.22,c.R(.238,2.643),c.R(.059,.146)]),
        {join:.781,out:.026,deep:.482});
    }
  }
  for(const a of [-100,98,73]) {
    const d=a<0?-1:1;
    const lo=polar(p,a-d*6,29.487,10.76), hi=polar(p,a+d*8,29.487,12.934);
    // Anchor along the actual column lines.
    const row=a<0?stalls[0]:stalls[2], j=a<0 || a===73 ? 0:2;
    const u=polar(p,row[j],29.487,10.76),v=polar(p,row[j+1],29.487,12.934);
    links(hang.S,u,v,1.277,.218);
  }
  const w=c.lay.items.get('great-wick-winch'), yaw=spindleYaw(w);
  const F=M.child([w.x,p.y,w.y],yaw);
  for(const x of [-5.125,-3.422,.896,4.12,5.35]) {
    const [u,,v]=F.world([x,0,2.678]);
    prayers(c,X,u,v,yaw,x>0?7:6,x===.896?1.164:1.837,.411);
    c.mark('grit',u+.737,v,2.716);
  }
  for(const x of [-4.978,4.913]) {
    const [u,,v]=F.world([x,0,2.104]);
    c.lamp(u,1.318,v,.886,0xffc37c,5.1);
    for(const t of [-.324,-.063,.219]) X.candle(...F.world([x+t,.436,2.123]),.105,c.R(.336,.768),{fire:.81});
  }
  closeArea(c,id);
}

export function roundHall(c,p,S,X,M) {
  const main=p.id===court;
  for(const e of c.edges(p.id)) {
    const a=bearing(p,e.x,e.z);
    const low=main && abs(a)>133;
    border(S,e,{w:main ? 1.352 : .765});
    if(low) parapet(c,S,e);
    else rail(c,S,e);
    c.skirt(S,e);
    if(!low) {
      const out=main?3.85:3.314;
      plinth(c,S,e,out,p.id);
      for(const [dy,h,d] of [[-.872,.281,.861],[-1.139,.302,.573],[-4.838,.425,.661]])
        S.along(e,out+.054,p.y+dy,h,d,{tone:h<.3?.638:.478,piece:2.086});
    }
  }
  c.rock(S,p.x,p.z,p.bound*.943,p.y,179,1.355);
  if (!main) return cupola(c,S,p);
  for(const lines of stalls) {
    cheek(c,S,p,lines);
    for(const a of lines) shoulder(c,S,p,a,29.487,140+Math.round(a));
  }
  lowerGallery(c,p,S);
  breach(c,p,S);
  highPass(c,p,S);
  choir(c,p,S,X,M);
}
