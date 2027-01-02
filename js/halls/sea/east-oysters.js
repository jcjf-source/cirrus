// The Breakwater. Shells accumulate along the dry ridge. The five inner
// faces of the far fan are the only nacre at the edge of the duel.
import { at, len, polar, rad } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, solid, lamp, bollard, rock, wreck, cable, plank, chain } from './kit.js';
import { boards, frames, rib, shoal } from './east-shore.js';

const { sin, cos, PI, abs }=Math;
const rose=0xddc2bd, verdigris=0xbdd0c5, ivorine=0xe0d8c4;
const nacre=[rose,0xe5d5ce,0xdce5dc,verdigris,0xd7d9d2,0xe5c9cc,0xd0bfc2,0xc4d4cd,0xe7e3d8,ivorine];

// Dished inner face, thicker back and a lip all round. The two skins
// share their edge samples, including the scallops at the tips.
function valve(k,p,a,cols,rows,sample,colour) {
  const point=(i,j,back)=>{
    const [u,v,y]=sample(i/cols,j/rows,back);
    const [x,z]=at(p,a,u,v);
    return [x,k.y+y,z];
  };
  const face=(q,c)=>k.batch.face(q,c);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const quad=b=>[point(i,j,b),point(i+1,j,b),point(i+1,j+1,b),point(i,j+1,b)];
    const front=quad(0),back=quad(1);
    face(front,colour(i,j));
    face([...back].reverse(),j===rows-1?S.pale:i%3?S.sand:S.stone);
    const rim=(m,n)=>face([front[m],back[m],back[n],front[n]],ivorine);
    if(i===0)rim(3,0);
    if(i===cols-1)rim(1,2);
    if(j===0)rim(0,1);
    if(j===rows-1)rim(2,3);
  }
}

// An upright valve grows out from its hinge and curls back over it.
// The edges are chalk. On the inner lip the bands of colour follow
// successive years of growth, even when the whole shell has tilted.
const blade=made('blade',(k,p,a,w,h,reach,bow,bright=false,y=0)=>{
  const sample=(s,t,b)=>{
    const u=s*2-1,r=1-(1-t)**1.45;
    const spread=.22+.74*sin(PI*t**1.65)**.71+.041*sin(25*t);
    const x=reach*r**1.28+w*.5*spread*u+.044*w*sin(t*9)*r;
    const z=bow*(-3.6*r*(1-r)+.29*(u*u-.3)+.019*cos(u*11+t*3))-b*w*(.09+.17*(1-u*u)*(1-r));
    return [x,z,y+h*(r+.021*r*sin(u*7+5*t)-.015*r*u*u)];
  };
  const colour=(i,j)=>{
    if(i===0||i===11||j===9)return ivorine;
    if(!bright)return j<2||j===6?S.sand:S.pale;
    return nacre[j+Math.round(((i-5.5)/4.5)**2)];
  };
  valve(k,p,a,12,10,sample,colour);
  // Station envelopes follow the bent shaft and the thin spring at
  // its base. The larger single footprint belongs to the stone hinge.
  for(let j=0;j<10;j++) {
    const row=[j/10,(j+.5)/10,(j+1)/10].flatMap(t=>[sample(0,t,0),sample(.5,t,1),sample(1,t,0)]);
    const range=n=>[Math.min(...row.map(v=>v[n])),Math.max(...row.map(v=>v[n]))];
    const [l,r]=range(0),[b,f]=range(1),[low,high]=range(2);
    const c=at(p,a,(l+r)/2,(b+f)/2);
    k.record(c,r-l,f-b,low,high-low,a,S.sand,'oyster');
    if(low<1.75 && high>.4)solid(k,c,r-l,f-b,a);
  }
});

// The lower valve is almost horizontal. Turn up the lip and leave a
// shallow, empty hollow in the middle. Keep the entire foot on a plinth.
const dish=made('dish',(k,p,a,w,d,h,bright=false)=>{
  const sample=(s,t,b)=>{
    const u=s*PI*2,r=.007+t*.993;
    const l=r*(.96+.04*cos(u*11));
    return [w*.5*l*cos(u),d*.5*l*sin(u),h*(.48+.41*r*r+.08*r*r*cos(11*u)-b*(.38-.23*r*r))];
  };
  valve(k,p,a,44,5,sample,(i,j)=>j===4?ivorine:bright?nacre[j+2]:i%4?S.pale:S.salt);
  k.drum(p,Math.min(w,d)*.21,-.05,.4*h,S.stone,8);
  k.record(p,w*.91,d*.91,.1*h,.83*h,a,S.pale,'valve');
});

// Small clusters are sunk into the host rock, leaving the openings
// and the pale, fluted rims proud of the surface.
const barnacles=made('barnacles',(k,p,a,s,y=0)=>{
  for(const [u,v,r] of [[0,0,.28],[.41,.16,.23],[-.31,.21,.18],[.2,-.34,.16],[-.28,-.2,.19]]) {
    const b=at(p,a,u*s,v*s),w=s*r;
    k.drum(b,w,y-.16*w,1.27*w,S.pale,7,.69*w);
    k.drum(b,.47*w,y+1.1*w,.054*w,S.shoal,7);
  }
});

// Dense fans of antler coral. An arm divides first, then thins to a
// blunt chalk tip. Its basal rock is wider than the low branches.
const coral=made('coral',(k,p,a,s=1)=>{
  rock(k,p,a,3.4*s,2.2*s,.84*s);
  const arm=(x,z,y,u,v,t,w)=>{
    const q=(x,z)=>at(p,a,x*s,z*s);
    const sect=(x,z,r)=>Array.from({length:6},(_,i)=>at(q(x,z),a+i*PI/3,r*s));
    const c=y<1.4?S.sand:y<2.7?ivorine:S.chalk;
    k.slab(sect(x,z,w),y*s,(t-y)*s,c,sect(u,v,w*.65));
    k.record(q((x+u)/2,(z+v)/2),s*(abs(u-x)+w*1.5),s*(abs(v-z)+w*1.5),y*s,(t-y)*s,a,c,'coral');
  };
  arm(0,0,.48,.32,0,2.21,.33);
  arm(.32,0,2.2,-.12,.12,3.47,.23);
  arm(-.12,.12,3.47,.24,.18,4.5,.14);
  for(const side of [-1,1]) {
    const x=side*1.13,z=side*.18,y=2.18+.32*side;
    arm(.18,0,1.29,x,z,y,.22);
    arm(x,z,y,x*1.06,.12,y+1.07,.175);
    arm(x,z,y+.47,x*1.52,z*1.45,y+1.06,.124);
    arm(.02,.09,3.02,x*.58,z,3.71,.14);
    arm(x*.58,z,3.7,x*.57,z+.22,4+.22*side,.1);
    arm(.81*side,.1,.61,.79*side,-.42,1.48,.19);
    arm(.79*side,-.42,1.48,.51*side,-.5,1.94,.132);
    arm(.79*side,-.42,1.48,.96*side,-.54,1.77,.118);
  }
  barnacles(k,at(p,a,-.49*s,.1*s),a,.89*s,.82*s);
});

function hollow(k,p,a,s=1,bright=false) {
  const q=(u,v)=>at(p,a,u*s,v*s);
  dish(k,q(0,.45),a,7.3*s,5.45*s,1.7*s,bright);
  blade(k,q(0,-1.23),a,7.1*s,5.66*s,1.1*s,1.69*s,bright,.18*s);
  solid(k,q(0,-.31),7.25*s,6.65*s,a);
}

// Calcified plates along the shore form fractured, sloping strata.
const ledge=made('ledge',(k,p,a,w,h,d=3.6)=>{
  const tilt=.042*sin(p[0]+p[1]);
  const coast=[[-.5,-.13],[-.38,-.44],[.09,-.5],[.37,-.37],[.5,-.14],[.46,.2],[.25,.47],[-.18,.49],[-.43,.33]];
  const plan=(t,g,b)=>coast.map(([u,v])=>at(p,a,w*(u*t+tilt*g),d*(v*t+tilt*u+b)));
  k.slab(plan(1,0,0),-.12,h*.38+.12,S.stone,plan(.93,.43,-.034));
  k.slab(plan(.97,.22,-.02),.34*h,h*.31,S.sand,plan(.89,.51,.02));
  k.slab(plan(.91,.48,.02),.64*h,h*.11,S.shoal,plan(.89,.51,.02));
  k.slab(plan(.98,.21,.02),.73*h,h*.27,S.pale,plan(.86,.81,.044));
  k.record(p,w,d,0,h,a,S.stone,'chalk ledge');
  if(h>.46)solid(k,p,w,d,a);
  if(w>9) barnacles(k,at(p,a,.29*w,.16*d),a,1.16,h);
});

function strand(k) {
  // Look past the dry tops of the plates to the much larger shells
  // half underwater below the southern edge.
  ledge(k,[165,-153],rad(8),14,2.4,4.3);
  ledge(k,[178,-151],rad(12),14,1.36);
  hollow(k,[166,-148],rad(-27),1.08);
  frames(k,[176,-126],rad(183),[5.5,8.1,9.1,6.4],5,1.2,[[1,3]]);
  coral(k,[181,-130],rad(31),.74);
  boards(k,[165,-135],rad(15),5.2,4);
  bollard(k,[156,-128],.22);
  lamp(k,[155,-144],3.64);
  rock(k,[194,-149],.6,7,4,2.8);
  rock(k,[191,-146],.25,4,2,1.23);
}

function mother(k) {
  // A broken hinge flanks the calcified plate that opens north.
  for(const s of [-1,1]) {
    const q=[52+s*9.4,-150.5],a=rad(-s*9);
    ledge(k,q,a,12,1.38,5.3);
    blade(k,q,a,8.7,s<0?7.4:5.9,-s*2.3,2.25);
    coral(k,[52+s*6.5,-147.6],a,s<0?1:.65);
  }
  hollow(k,[27,-141],rad(-47),1.38);
  hollow(k,[77,-145],rad(44),.85);
  ledge(k,[39,-114],0,19,1.31);
  ledge(k,[55,-114],rad(-6),11,.95);
  coral(k,[32,-115],.7);
  rock(k,[26,-116],-.2,6.2,3.1,1.38);
  lamp(k,[62,-113]);
  boards(k,[73,-132],.3,4,6);
}

function fissure(k) {
  // Look from the dull side of the hinged plates into a single pocket
  // of polished nacre. The coffer stands clear of the shell lips.
  for(const [bearing,h] of [[-80,5.2],[-42,6.4],[-5,8.8],[34,7.8],[75,4.9]]) {
    const p=polar([52,-196],9.5,bearing),a=rad(bearing);
    ledge(k,p,a,6.45,1.05,3.5);
    blade(k,p,a,7.5,h,.56,1.73,true);
  }
  coral(k,[46,-198],rad(34),.87);
  coral(k,[59,-195],rad(-61),1.05);
  rock(k,[43,-191],-.7,4.5,2.1,1.2);
  rock(k,[60,-190],.6,3,1.82,.73);
}

function saddle(k) {
  const wall=[[-116,-113,23,8,2.6],[-108,-116,-14,11,4.2],[-95,-117,4,15,2.6],
    [-82,-115,11,13,3.9],[-68,-112,15,15,2.2]];
  for(const [x,z,ang,w,h] of wall) ledge(k,[x,z],rad(ang),w,h,5.7);
  frames(k,[-95,-111],rad(4),[5.1,7.4,8.6,6.8,4.3],5.4);
  hollow(k,[-111,-108],-.66,1.19);
  coral(k,[-74,-110],.43,1.22);
  ledge(k,[-81,-89],-.05,23,.88,3.2);
  ledge(k,[-65,-92],-.51,10,1.2);
  rock(k,[-91,-95],-.46,6.8,3.2,1.5);
  lamp(k,[-95,-89]);
  boards(k,[-104,-94],rad(76),6.1,4);
}

function shelf(k) {
  hollow(k,[77,-23],rad(-44),1.03);
  const bank=[[114,-25,-.52,8,2.3],[117,-16,1.53,12,2.8],[112,-7,-1,10,1.4],[102,1,.01,13,.91]];
  for(const [x,z,a,w,h] of bank) ledge(k,[x,z],a,w,h,4.3);
  for(const [x,z,s,deg] of [[109,-23,1.8,-24],[114,-20,1.21,-15],[109,-8,2.11,35],
    [102,-3,1.36,43],[78,-10,1.12,80],[76,-16,.85,34],[94,-26,.64,55]]) coral(k,[x,z],rad(deg),s);
  rib(k,[104,-10],.25,[[0,0,0,2.1,1.8],[1.8,0,4,1.38,1.52],[1.1,0,7,1.1,1.35],
    [-1.2,.2,10,.62,1.1],[-3.6,.3,11.3,.26,.68]],S.pale);
  rock(k,[80,-7],.5,4.5,2.3,.78);
  boards(k,[89,-4],rad(-30),6.2,4);
  lamp(k,[90,1],3.7);
}

function empty(k) {
  // Two enormous shell halves curl over the last treads. Their feet
  // are out of the 12 m stair, and the crack widens at eye height.
  for(const s of [-1,1]) {
    const p=[-119+s*12.1,4.7],a=rad(s*23);
    ledge(k,p,a,9.2,1.2,5.6);
    blade(k,p,a,10.9,s<0?13.7:11.2,-s*7.4,2.54);
    coral(k,[p[0]+s*3.2,8.8],a,1.13);
  }
  hollow(k,[-150,20],rad(-72),1.91);
  hollow(k,[-144,41],rad(-144),1.18);
  hollow(k,[-101,20],rad(82),1.06);
  ledge(k,[-138,46],rad(6),13,1.03);
  rock(k,[-151,31],.87,7,3.3,1.9);
  coral(k,[-108,43],-.36,.92);
  lamp(k,[-101,28]);
}

// Five separate shells spread from one hinge. A scalloped lower valve,
// a timber cradle, two hanging lamps and the weathered backs make a
// complete silhouette from both the court and the upper approaches.
function fan(k) {
  const z=k.c.lay.items.get('z-nacre-fan'),p=[z.x,z.y];
  const pos=(x,v)=>at(p,0,x,v);
  if(k.finished) WORKS.cradle(k,p);
  else {
    k.box(p,z.h,z.w,0,.36,S.stone);
    k.box(p,15.75,4.82,.35,.18,S.timber);
  }
  for(const i of [-2,-1,0,1,2]) {
    const dir=Math.sign(i),n=abs(i);
    blade(k,pos(i*1.43,-.19),rad(-i*4),[3.25,3.18,3.27][n],[9.31,8.28,6.21][n],
      dir*[0,1.58,3.45][n],1.24,true,.53,{hinge:p,index:i});
    if(k.finished) continue;
    const q=pos(i*2.85,-2.14);
    k.box(pos(i*2.85,0),.43,4.96,.35,.31,S.oak);
    k.rake(q,pos(i*2.85,-1),.43,.46,3.84-.43*n,.45,S.timber);
    k.box(q,.63,.69,.46,.32,S.tar);
    if(n===2) {
      const e=pos(dir*7.18,-.35);
      k.box(pos(dir*5.98,-.35),2.69,.18,4.7,.13,S.iron);
      k.box(pos(dir*5.16,-.92),.29,1.4,4.64,.24,S.iron);
      k.box(e,.076,.09,3.92,.86,S.iron);
      k.drum(e,.24,3.8,.25,S.brass,6,.12);
      k.drum(e,.17,3.37,.44,S.amber,6);
      k.drum(e,.23,3.26,.12,S.iron,6);
    }
  }
  if(!k.finished) k.box(pos(0,-1.6),13,.47,2.62,.36,S.timber);
  dish(k,pos(0,.53),0,14.3,3.92,2.52,true);
}

function bed(k) {
  const z0=k.c.lay.items.get('z-nacre-fan');
  if(k.finished) for(const u of [-7,0,7]) k.heavy.push([z0.x+u,z0.y,4.8]);
  fan(k.finished?k.warp({o:[z0.x,0,z0.y-1.2],scale:[1.42,1.45,1.3]}):k);
  // Shallow, worn limestone treads. The southern chord stays at .55 m.
  // The boardwalks meet open notches. No pearl marks on the fight floor.
  const o=[k.part.x,k.part.z];
  // Both deck edges enter the circle at an angle. The 12 m road to
  // the hinge occupies 231–257 degrees, the 13 m road from the valves
  // 282–308 degrees. End the steps outside the full width of each cut.
  if(k.finished) for(const b of k.c.lay.B) {
    const from=k.c.lay.P[b.a]===k.part;
    if(!from&&k.c.lay.P[b.b]!==k.part)continue;
    const d=from?b.s0-6:b.s1+6;
    k.heavy.push([b.A[0]+b.d[0]*d,b.A[1]+b.d[1]*d,b.w+1]);
  }
  for(const [a,b,h] of [[-50,-7,1.02],[60,87,.97],[92,133,.84],[139,155,.54],
    [205,229,.54],[259,280,.84]]) {
    const oak=k.finished&&a>=60&&b<=133;
    if(oak) WORKS.crescent(k,o,a,b,h);
    const n=Math.ceil((b-a)/6);
    for(let i=0;i<n;i++) {
      const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
      const q=(d,t)=>polar(o,d,t);
      const plan=(d,w)=>[q(d-w,l),q(d,l),q(d,r),q(d-w,r)];
      for(let j=0;j<(oak?2:3);j++) k.slab(plan(32.02,3.2-j*.87),j*h/3,h/3,[S.pale,S.sand,S.pale][j]);
      k.stop(plan(32.02,h>.74?2.33:1.46));
      k.record(q(31,(l+r)/2),len(q(31,l),q(31,r)),2,0,h,rad((l+r)/2),S.sand,'rim step');
    }
    if(h>.65&&b-a>10) {
      for(const t of [a+1,b-1]) {
        const p=polar(o,31.1,t);
        k.box(p,1.24,1.51,0,h+.29,S.sand,rad(t));
        k.box(p,1.5,1.63,h+.25,.18,S.pale,rad(t));
        solid(k,p,1.51,1.66,rad(t));
      }
    }
  }
  const z=k.c.lay.items.get('z-nacre-southrim'),p=[z.x,z.y];
  k.footing(p,z.h,z.w,1.4);
  k.box(p,z.h,z.w,0,.28,S.sand);
  for(let i=-3;i<=3;i++) k.box(at(p,0,i*z.h/7,.21),z.h/7-.038,z.w-.42,.28,z.height-.28,S.pale);
  coral(k,[8,67],.33,1.11);
  coral(k,[43,84],-.61,1.38);
  rock(k,[42,87],.25,4.2,2.8,1.14);
  boards(k,[42,99],.39,5.5,5);
  boards(k,[-6,93],-.46,5,3);
  bollard(k,[1,70],rad(31),1.43);
  bollard(k,[38,111],rad(139),1.38);
}

function hinge(k) {
  ledge(k,[-124,140],-.11,12.5,1.68,4.6);
  ledge(k,[-128,149],rad(83),11,2.91,4.4);
  hollow(k,[-124,144],rad(-56),1.15);
  coral(k,[-122,148],.37,.85);
  ledge(k,[-108,163],-.17,19,1.47,4.2);
  for(const [i,h] of [5.3,6.7,4.4].entries()) {
    const p=[-113+i*5,163-i];
    blade(k,p,0,5.4,h,(i-1)*1.57,1.9);
  }
  boards(k,[-98,150],-.21,6.1,5);
  lamp(k,[-91,151]);
}

export const oysters={
  'high-strand':strand,'mother-bank':mother,'pearl-fissure':fissure,'the-saddle':saddle,
  'coral-shelf':shelf,'empty-valves':empty,'nacre-bed':bed,'west-hinge':hinge,
};

const seaRib=made('seaRib',(k,p,a,s)=>{
  const stations=[[0,0,1.26],[1.21,5.6,1.03],[.78,10.4,.88],[-1.37,14.7,.68],[-4.15,17.8,.44],[-7.1,19.5,.13]];
  const centre=u=>at(p,a,u*s);
  const ring=([u,,r])=>Array.from({length:8},(_,i)=>at(centre(u),a+i*PI/4,r*s));
  for(let i=1;i<stations.length;i++) {
    const [x,y,r]=stations[i-1],[u,t]=stations[i];
    k.slab(ring(stations[i-1]),y*s,(t-y)*s,i<3?S.sand:S.pale,ring(stations[i]));
    k.record(centre((x+u)*.5),(2*r+abs(x-u))*s,2*r*s,y*s,(t-y)*s,a,S.pale,'sea rib');
  }
  const q=centre(.78);
  k.drum(q,1.13*s,10*s,.74*s,S.tar,8);
  k.drum(q,1.17*s,10.6*s,.16*s,S.iron,8);
  return [q,10.33*s];
});

// Only the low salt shoals support the shell beds. Leave open water
// between them, especially on the sightline from the saddle to the fan.
export function shellRidge(k) {
  for(const [x,z,a,s] of [[154,-103,161,1.84],[132,-98,205,1.25],[111,-90,227,2.1],
    [-66,-60,132,2.1],[-44,-66,214,1.7],[-169,12,-86,1.26],[77,102,114,1.64]]) {
    const p=[x,z]; shoal(k,p,rad(a),14*s,9.79*s); hollow(k,p,rad(a),s);
    coral(k,at(p,rad(a),4.3*s,1.6*s),rad(a+39),s*.79);
  }
  shoal(k,[-7,39],rad(16),33,24);
  wreck(k,[-10,39],rad(58),2.1);
  coral(k,[2,42],.42,1.43);
  rib(k,[-8,38],.11,[[0,0,0,1.22,1.27],[2.2,0,11.8,1.02,1.1],[5.3,0,22,.58,.66]],S.timber);
  plank(k,[-13,38.35],[2,38.35],.48,12.63,17.18,.45,S.tar);
  cable(k,[-2.77,38.61],[-15.39,42.59],21.85,16.35,.78,.091);
  const p=[64,64],a=rad(21);
  shoal(k,p,a,18.72,12.4);
  const [l,y]=seaRib(k,at(p,a,-3.72),a,1.11),[r,h]=seaRib(k,at(p,a,4.34),a,.87);
  chain(k,l,r,y,h,1.56,.42);
  coral(k,at(p,a,-2.94,2.42),.71,1.12);
  coral(k,at(p,a,3.8,1.81),-.64,.82);
}
