// 04 Anchor Watch. Work backwards from the broken drum. Its spikes
// reappear as teeth on the shelf and as an oak beam over the haul road.
import {at, angle, box2, len, polar, rad} from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import {S, bollard, cable, chain, crate, lamp, rail, rock, wreck} from './kit.js';
import {boards, buriedChain, coil, eye, floatLight, ribs, wheel, windlass} from './west-goods.js';

// A pair of drying lines run from post to post on the open wharf.
// The aisle and the gaps between the posts are all walkable.
function ropewalk(k) {
  for(const side of [-1,1]) {
    const z=128+side*6.85;
    for(let j=0;j<=4;j++) {
      const post=[-205+j*7.5,z], h=4.45+(j%2)*.42;
      k.box(post,.61,.61,0,h,S.timber);
      for(const y of [.32,h-.51]) k.box(post,.71,.71,y,.29,S.iron);
      k.stop(box2(post,.75,.75));
      if(!j)continue;
      const prev=[post[0]-7.5,z];
      const start=4.45+((j-1)%2)*.42;
      cable(k,prev,post,start-.42,h-.42,.78,.105,S.oak);
      cable(k,prev,post,start-.68,h-.68,.97,.073,S.tar);
    }
  }
  for(const [x,z,s] of [[-199,123.4,1.52],[-195,132.2,1.53],[-185,123.35,1.6],
      [-181.7,132.2,1.54],[-170,140.7,1.45]]) coil(k,[x,z],.3,s);
  windlass(k,[-177.75,123.69],.02,1.19);
  windlass(k,[-170,136.5],rad(67),1.39);
  lamp(k,[-174,121.23],4.42,1.3);
  crate(k,[-168,117.6],.1,1.31);
  crate(k,[-170.26,118.25],.14,1.17);
  rail(k,[-185,145],[-164,145]);
  boards(k,[-166.67,112.75],rad(54),7.81,6.89,11);
}

// Scored salt between snapped timbers. All the gouges are low enough
// to cross. They narrow to white chips and rust flecks near each end.
const furrow=made('furrow',(k,p,q,w)=>{
  const a=angle(p,q),L=len(p,q),pt=(u,v=0)=>at(p,a,u,v*w);
  k.slab([pt(0,-.2),pt(L*.07,-.53),pt(L*.91,-.5),pt(L,-.1),
    pt(L*.94,.41),pt(L*.1,.5)],.001,.013,S.sand);
  for(const side of [-1,1]) {
    const n=Math.floor(L/3.3);
    for(let j=0;j<n;j++) {
      const u=(j+.47)*L/n,v=side*(.29+.055*Math.sin(j*7));
      k.box(pt(u,v),L/n*.86,.17,.001,.021,S.shoal,a);
      if(j%3===1)continue;
      k.slab([pt(u-1,v*1.77),pt(u-.62,v*2.17),pt(u+1.64,v*1.67)],.003,.023,S.chalk);
    }
  }
});

function flood(k) {
  // Paired broken shelves pinch the eastern outlet below the haul arm.
  for(const [x,z,w,d,h] of [[-106,111,9,5.3,1.7],[-100,109,7,3.7,2.26],[-92,108.44,6.13,3.35,.89],
    [-62.54,112.1,6.63,5.9,2.6],[-56.51,118.3,5.31,4.53,1.56],[-104,146,6,4.1,1.22],
    [-65.6,143.11,8.01,7.52,2.24],[-58.1,136.71,4.1,3.5,1.14]]) rock(k,[x,z],-.32,w,d,h);
  ribs(k,[-72,147],rad(179),[2.48,5.22,6.54,4.91,2.89],3.59);
  for(const [x,z] of [[-111.1,117.24],[-76.5,109.58],[-64.4,119.37]]) bollard(k,[x,z],0,1.55);
  chain(k,[-76.5,109.58],[-87.7,99],1.39,-1.53,.89,.65);
  k.stop(box2([-78.62,107.6],6.32,1.2,.77));
  lamp(k,[-61.49,119.84],3.77,1.19);
  lamp(k,[-73.1,112.2],3.24,.85);
  boards(k,[-110,127.9],rad(90),10.74,6.4,12);
  furrow(k,[-68,127.47],[-51.98,128],3.96);
  chain(k,[-118.6,116.83],[-111.1,117.24],-1.5,1.26,.37,.58);
  k.stop(box2([-113.07,117.12],4.65,1.17,.05));
}

// The torn end of a great oak arm. Keep the timber continuous across
// the break, then split the silhouette with three tapering splinters.
function splinter(k,p,a,y,s=1) {
  for(const [j,reach] of [1.66,1.01,2.44].entries()){
    const h=y+j*.46*s;
    k.section(p,a,[[-.51*s,h],[reach*s,h+(j===1 ? .12 : .34)*s],[-.51*s,h+.48*s]],
      (1.03-j*.13)*s,j===1?S.timber:S.oak);
  }
}

function haul(k) {
  // One hillside capstan has keeled over. The long broken bar projects
  // clear across the first steps, well above the player's head.
  // Set the pivot back on the western shoulder. The boom crosses
  // the stair at right angles, leaving the view to the first step open.
  const stair=k.c.lay.B.find(b=>b.id==='p-haul-ratchet');
  const a=angle(stair.A,stair.C)+Math.PI/2;
  const p=at(stair.A,a,-22.36-stair.w*.6,7.24),q=(u,v=0)=>at(p,a,u,v);
  for(const [r,y,h,col,R=r] of [[4.12,0,.6,S.stone],[3.92,.54,.51,S.tar],
    [3.47,1.05,2.77,S.timber,3.29],[3.73,3.81,.58,S.iron],[3.65,4.38,.41,S.oak,2.82]])
    k.drum(p,r,y,h,col,16,R);
  k.stop(box2(p,8.12,8.12,a));
  for(let i=0;i<8;i++){
    const t=a+rad(i*45), r=i%2?6.08:5.25;
    k.rake(at(p,t,2.54),at(p,t,r),.84,2.31,.78,.75,S.oak);
    k.stop(box2(at(p,t,(3.01+r)/2),r-3,.84,t));
    k.rake(at(p,t,2.6),q(1.14),.57,4.69,7.91,.46,S.timber);
    k.drum(at(p,t,3.24),.15,4.14,.48,S.rust,6);
  }
  k.rake(p,q(3.29),2.1,4.38,13.24,1.94,S.timber);
  k.section(p,a,[[-1,4.21],[1.08,4.21],[4.02,14.95],[2.11,14.72]],2.04,S.timber);
  for(const side of [-1,1])
    k.section(q(0,1.02*side),a,[[-.43,4.25],[.04,4.25],[3.06,14.81],[2.71,14.81]],.09,S.oak);
  for(let j=0;j<3;j++) k.box(q(1+j*.94),2.35,2.29,8.01+2.31*j,.61,S.iron,a);
  const rise=x=>10.67+.159*x;
  k.rake(q(-5),q(22.36),1.87,rise(-5),rise(22.36),1.71,S.oak);
  k.rake(q(1.04),q(8.48),1.22,7.34,rise(8.48),.95,S.timber);
  for(const u of [-3.41,1.29,5.29,13.67,20.28]) {
    k.box(q(u),.63,2.02,rise(u)-.15,2.01,S.iron,a);
    wheel(k,q(u,1),a,rise(u)+.83,.18,.22,S.rust,8);
  }
  splinter(k,q(22.35),a,rise(22.35),1.23);
  splinter(k,q(-4.96),a+Math.PI,rise(-5),1.19);
  if(k.finished) WORKS.haulRopes(k,p,a,rise);
  cable(k,q(5.29),q(13.62),rise(5.29),rise(13.62),3.62,.1,S.tar);
  chain(k,q(20.19),q(20.6),rise(20.19),9.81,0,.54);
  chain(k,q(1.28),q(-12.14,.31),8.8,-.6,2.62);
  k.stop(box2(q(-7.16,.17),6.92,1.5,a));
  // Press the bed flat through the bend. It carries the eye from
  // the last exposed link to the lamps either side of the stair.
  if(k.finished) {
    for(const z of [111,116,121,126]) k.heavy.push([79.8,z,3.4]);
    for(const x of [36,41,46,51]) k.heavy.push([x,128,2.58]);
  }
  furrow(k,[15.58,128],[79.82,128],4.68);
  furrow(k,[79.83,130],[79.52,107.29],4.39);
  buriedChain(k,[21.46,128],[35.8,128]);
  buriedChain(k,[51.62,128.33],[78.67,128]);
  // The detached shorter bar rests on the permanent door lintel.
  const gate=k.c.lay.items.get('d-chain-locker'), t=rad(gate.angle), h=[gate.x,gate.y];
  k.rake(at(h,t,-5),at(h,t,4.42),1.21,4.31,4.52,1.14,S.timber);
  for(const u of [-3.61,1.78,3.42]) k.box(at(h,t,u),.43,1.32,4.28,1.39,S.iron,t);
  splinter(k,at(h,t,4.4),t,4.48,.82);
  splinter(k,at(h,t,-4.88),t+Math.PI,4.29,.82);
  ribs(k,[59,145.61],rad(179),[3.21,6.61,8.02,7.27,6.64,4.05],3.9);
  lamp(k,[71.4,114.89],4.23,1.28);
  lamp(k,[87.43,112.91],4.23,1.28);
  rock(k,[25,116.67],-.4,12.63,5.23,2.28);
  rock(k,[36.1,112.87],-.4,6.4,3.47,1.11);
  bollard(k,[74,144.3],.1,1.45);
  coil(k,[81.43,141.5],-.86,1.24);
}

function locker(k) {
  const p=[126,162.23],a=rad(49);
  // The cage of the well is still closed. A few links lie loose beside
  // the coffer and the last chain descends through the grating.
  k.drum(p,3.64,0,.58,S.wall,16,3.38);
  k.drum(p,2.95,.57,.11,S.tar,16);
  k.ring(p,3.53,.59,.56,.34,S.rust,0,360,16);
  k.stop(box2(p,7.25,7.25,a));
  for(let j=-4;j<=4;j++){
    const r=3.14,v=j*.57;
    k.box(at(p,a,0,v),2*Math.sqrt(r*r-v*v),.21,.67,.15,S.iron,a);
  }
  for(const s of [-1,1]){
    const q=at(p,a,3.19*s);
    k.box(q,.55,.69,.46,4.84,S.timber,a);
    k.rake(q,at(p,a,1.43*s),.42,3.66,4.93,.36,S.oak);
  }
  k.box(p,7.36,.89,4.91,.49,S.tar,a);
  wheel(k,p,a,5.01,.65,.94,S.iron);
  wheel(k,p,a,5.02,.24,1.08,S.brass);
  chain(k,at(p,a,-.36,.54),at(p,a,-.32,.6),5.09,.63,0,.55);
  chain(k,at(p,a,.34,.56),at(p,a,.61,.74),5.11,2.87,0,.55);
  eye(k,at(p,a,.61,.74),a,2.51,.64,.24,.28,S.brass);
  for(const p of [[131.51,166.44],[125.38,175.3]]) lamp(k,p,3.3,1.05);
  for(let j=0;j<3;j++) k.ring([130.5+j,171-j*.61],.72,.23,.03,.21,S.brass,0,360,12);
  crate(k,[132,169.47],.25,1.36);
  bollard(k,[118.28,175.7],.38,1.33);
}

function shoal(k) {
  const links=[[-14.42,30.08],[-38.71,25.63],[-41,5.14]];
  chain(k,[-3.5,31],links[0],-1.92,-.34,.28);
  buriedChain(k,links[0],links[1]);
  buriedChain(k,links[1],links[2]);
  ribs(k,[-57.38,19.61],rad(-69),[2.28,4.1,5.73,4.27,3.66],3.09);
  rock(k,[-47.66,9.22],.29,7.38,5.23,2.19);
  rock(k,[-16.97,8.77],.97,7.65,5.63,2.72);
  windlass(k,[-28.85,36.58],rad(-5),1.49);
  boards(k,[-15.36,20.33],rad(83),9.2,6.3,12);
  lamp(k,[-37.42,6.4],3.78);
  lamp(k,[-23.11,6.27],3.69);
  bollard(k,[-41,5.14],-.02,1.81);
  chain(k,[-41,5.14],[-45.2,-7.24],1.48,-1.7,.91,.72);
  k.stop(box2([-41.66,3.39],1.25,4.34,-.33));
  coil(k,[-34.7,35.16],-.9,1.57);
}

// Vertical iron wheel. Each tooth has a short radial face on the
// loaded side, then runs back to the rim at a shallower angle.
function ratchet(k,p,a,y,r,n,d,first=0,last=360) {
  if(k.finished) return WORKS.drumRatchet(k,p,a,y,r,n,d,first,last);
  const pt=(t,u)=>[u*r*Math.cos(rad(t)),y+u*r*Math.sin(rad(t))];
  const arc=last-first, steps=Math.round(n*arc/360);
  eye(k,p,a,y,r,.21*r,d,S.iron,steps*2,first,last);
  eye(k,p,a,y,r*.91,.08*r,d+.11,S.rust,steps*2,first,last);
  for(let i=0;i<steps;i++) {
    const u=(i+.17)*arc/steps+first;
    k.section(p,a,[pt(u,.971),pt(u,1.17),pt(u+129/n,1.17),pt(u+271/n,.969)],d*.84,S.rust);
  }
}

// Axle cradles sit just inboard. The chain pays out between the cheeks
// of the bearing, dropping several metres into the sea beyond the lip.
function pawl(k,p,degrees,s=1) {
  const a=rad(degrees),q=(u,v=0)=>at(p,a,u*s,v*s),y=2.38*s;
  if(k.finished) WORKS.pawlBed(k,p,a,s);
  else k.box(q(-1),7.36*s,3.75*s,0,.4*s,S.iron,a);
  k.stop(box2(q(-1),7.38*s,3.76*s,a));
  k.box(q(-3.91),1.16*s,3.35*s,.4*s,.24*s,S.rust,a);
  k.box(p,.52*s,3.94*s,2.11*s,.52*s,S.iron,a);
  for(const sign of [-1,1]) {
    const side=q(0,sign*1.27);
    k.box(q(-.28,sign*1.27),1.57*s,.58*s,.35*s,2.09*s,S.tar,a);
    k.rake(q(-4.1,sign*1.27),side,.46*s,.44*s,2.13*s,.61*s,S.timber);
    wheel(k,side,a,y,.78*s,.66*s,S.iron);
    wheel(k,q(0,1.69*sign),a,y,.46*s,.26*s,S.rust,10);
    wheel(k,q(0,1.85*sign),a,y,.22*s,.22*s,S.tar,6);
  }
  wheel(k,p,a,y,.72*s,2.41*s,S.iron);
  if(k.finished) WORKS.chainWheel(k,p,a,s);
  else {
    for(let i=0;i<3;i++){
      const u=rad(i*60+7),r=1.72;
      const pt=(r,v)=>[s*(r*Math.cos(u)-v*Math.sin(u)),y+s*(r*Math.sin(u)+v*Math.cos(u))];
      k.section(p,a,[pt(-r,-.14),pt(r,-.14),pt(r,.14),pt(-r,.14)],.71*s,S.iron);
    }
    ratchet(k,p,a,y,1.96*s,14,.9*s);
    chain(k,q(1.74),q(11.83),3.53*s,k.c.water-k.y-1.39,.95,.68*s);
  }
  k.stop(box2(q(2.86),2.75*s,1.1*s,a));
}

function teeth(k) {
  for(const [x,z,t,s] of [[84,-5.81,-119,.97],[104.32,-5.79,-53,1.12],
    [121.2,15,18,1.2],[106.5,37.68,88,1.13],[66,30.42,156,1.08]]) pawl(k,[x,z],t,s);
  const p=[92,16];
  const cog=k.finished?['iron',[.3,.17,.11]]:S.shoal, up=k.finished?.19:.017;
  for(const [from,to] of [[117,223],[259,280],[309,344]]) {
    k.ring(p,17.42,.45,.002,up,cog,from,to,20);
    for(let j=from;j<=to-5;j+=8) {
      k.slab([polar(p,17.2,j),polar(p,19.14,j),polar(p,19.14,j+2.5),polar(p,17.12,j+4.4)],
        .002,up,cog);
    }
  }
  bollard(k,[112.62,24.96],.13,1.6);
  windlass(k,[92.87,-5.26],-.08,1.21);
  boards(k,[83.77,35.36],.13,12.71,7.04,12);
  boards(k,[66.96,15.64],rad(92),10.66,8.19,14);
  boards(k,[71.69,-2.81],rad(-36),11.43,7.63,14);
  lamp(k,[62.88,.81],4.14,1.23);
  lamp(k,[98.63,35.18],4.27,1.28);
}

// Broken hauling drum. Its full 12 × 5 m shoe matches the reservation.
// The rear staves support the rings and a truncated arc of the wheel
// rises 8 m above the salt. The three chains end within the footing.
function brokenDrum(k) {
  const item=k.c.lay.items.get('z-broken-capstan');
  const p=[item.x,item.y],a=rad(item.angle-90),q=(u,v=0)=>at(p,a,u,v),y=2.04;
  k.box(p,12,5,0,.56,S.stone,a);
  k.slab(box2(p,12,5,a),.56,.4,S.pale,box2(p,10.56,4.16,a));
  k.box(q(0,-.53),3.75,2.61,.5,1.11,S.tar,a);
  k.box(q(0,-.53),1.31,3.84,1.56,.94,S.iron,a);
  for(const s of [-1,1]){
    k.box(q(s*2.31,-.47),1.18,3.94,.51,1.74,S.tar,a);
    k.rake(q(s*3.92,-1.89),q(s*1.97,-1.89),.73,.51,2.68,.73,S.oak);
    k.box(q(s*2.18,-1.82),.73,.91,2.14,1.24,S.timber,a);
    k.box(q(s*2.18,-1.82),.86,1.04,2.93,.38,S.iron,a);
    k.rake(q(s*4.91,.26),q(s*3.42,.26),.69,.34,2.28,.53,S.timber);
  }
  wheel(k,q(0,-1.02),a,y,2.05,2.69,S.timber,20);
  for(const v of [-2.13,-1.69,-.35,.11]) wheel(k,q(0,v),a,y,2.25,.21,S.iron,20);
  // Leftover oak staves run lengthwise. The front wheel has clean
  // daylight between the spokes around the smaller toothed drum.
  for(let i=0;i<12;i++) {
    const t=rad(i*15+7.5);
    k.section(q(0,-.95),a,[[1.79,-.23],[2.13,-.19],[2.13,.19],[1.79,.23]]
      .map(([u,v])=>[u*Math.cos(t)-v*Math.sin(t),y+u*Math.sin(t)+v*Math.cos(t)]),2.31,i%2?S.oak:S.timber);
  }
  const face=q(0,.61);
  eye(k,face,a,y,4.14,.56,.72,S.timber,30,-24,204);
  eye(k,face,a,y,4.08,.34,.81,S.iron,30,-24,204);
  eye(k,face,a,y,3.65,.11,.87,S.rust,30,-24,204);
  for(let i=0;i<=8;i++){
    const t=rad(i*22.5), pt=(r,v)=>[r*Math.cos(t)-v*Math.sin(t),y+r*Math.sin(t)+v*Math.cos(t)];
    const r=[5.95,5.76,5.88,5.62,5.94,5.77,5.5,5.86,5.92][i];
    k.section(face,a,[pt(.61,-.33),pt(r-.41,-.26),pt(r-.34,.22),pt(.61,.33)],.58,S.timber);
    k.section(face,a,[pt(r-.44,-.21),pt(r,-.13),pt(r-.22,.21),pt(r-.47,.2)],.46,S.oak);
    k.section(face,a,[pt(4.26,-.33),pt(4.51,-.33),pt(4.51,.33),pt(4.26,.33)],.68,S.tar);
    const [u,v]=pt(3.9,0);
    wheel(k,q(u,1.04),a,v,.134,.18,S.brass,8);
  }
  ratchet(k,q(0,1.27),a,y,2.51,28,.39,-39,219);
  wheel(k,q(0,1.2),a,y,1.91,.8,S.timber,16);
  eye(k,q(0,1.62),a,y,1.84,.24,.19,S.iron,24);
  for(const [v,r,d,col] of [[1.79,1.06,.5,S.tar],[2.01,.89,.32,S.rust],[2.13,.72,.31,S.iron],
      [2.32,.48,.33,S.oak],[2.44,.25,.12,S.brass]]) wheel(k,q(0,v),a,y,r,d,col,12);
  if(k.finished) WORKS.drumChains(k,p,a,y);
  else for(const side of [-1,0,1]) {
    const end=q(side*4.78,side?4.49:5.86);
    chain(k,q(.56*side,2.28),end,2.25,-.29,.74,.58);
  }
  // Continue the base footprint around all three hanging chains.
  k.stop([q(-6,-2.5),q(6,-2.5),q(6,2.5),q(4.21,2.5),q(3.33,3.58),q(0,4.51),
    q(-3.33,3.58),q(-4.21,2.5),q(-6,2.5)]);
}

function court(k) {
  // No centre post. The uninterrupted swept disc and sightline from
  // the low southern curb are both needed for the Anchorite's throw.
  const p=[-12,-104];
  const n=218;
  for(let i=0;i<n;i++) {
    const a=i*360/n,b=(i+1)*360/n-.09,w=25.49+.39*Math.cos(i*5.1),d=31.55+.25*Math.sin(i*3.1);
    const col=[S.oak,S.timber,S.timber,S.oak,S.timber,S.oak,S.oak][i%7];
    k.slab([polar(p,w,a),polar(p,d,a),polar(p,d,b),polar(p,w,b)],.001,.024,col);
  }
  for(const r of [26.41,30.68]) k.ring(p,r,.19,.019,.091,S.tar,0,360,132);
  for(const [start,end] of [[157,181],[205,218]]){
    for(let a=start;a<end;a+=4) {
      const b=Math.min(a+4,end), c=(a+b)/2;
      const q=polar(p,31.26,c),w=2*31.26*Math.tan(rad((b-a)/2));
      k.box(q,w-.04,1.16,0,.55,S.stone,rad(c));
      k.stop(box2(q,w,1.16,rad(c)));
    }
  }
  brokenDrum(k);
  // round the rim, out over the water, the machines that let the great chains go
  // The northwest cradle clears the drum's 12 m shoe and the landing.
  if(k.finished) for(const d of [-128,-58,-43,34,78,128]) {
    const q=polar(p,35.4,d);
    if(k.c.lay.B.some(b=>{const u=(q[0]-b.A[0])*b.d[0]+(q[1]-b.A[1])*b.d[1],v=(q[0]-b.A[0])*b.d[1]-(q[1]-b.A[1])*b.d[0];return u>-6&&u<b.L+6&&Math.abs(v)<b.w+6;}))continue;
    WORKS.stand(k,q,rad(d-90),9.5);
    pawl(k,q,d-90,1.75);
    WORKS.ratchetScar(k,p,d);
  }
  for(const [i,d] of [-103,-82,9,62,95].entries()){
    const q=polar(p,30,d);
    bollard(k,q,rad(d),1.8);
    // The two northerly chains still run to a ship in the finished
    // scene. Their far ends depend on the final list of the hull.
    if(!k.finished || (d!==9 && d!==62))
      chain(k,q,polar(p,42,d+(i%2?-4:4)),1.48,-5.62,1.07,.76);
    k.stop(box2(polar(p,31.16,d),1.62,3.79,rad(d)));
  }
  // Scar left by the iron in the salt, interrupted where the players
  // enter the court. The clear circle itself is drawn by the deck.
  if(!k.finished) for(const [a,b] of [[-162,-97],[-74,-32],[4,61],[83,124],[151,174]]) {
    k.ring(p,23.99,.24,.014,.012,S.shoal,a,b,22);
    for(let j=a;j<b;j+=4) k.box(polar(p,23.36,j),.32,.78,0,.022,S.sand,rad(j));
  }
}

function ledge(k) {
  const p=[-130.86,-165.64], a=rad(-51);
  // Two brutally sheared forged ends curl away from the empty space
  // just beyond the exit.
  for(const s of [-1,1]) {
    const q=at(p,a,s*2.33);
    k.box(q,3.52,3.18,0,.56,S.iron,a);
    k.stop(box2(q,3.59,3.23,a));
    k.box(q,.91,.83,.32,2.84,S.tar,a);
    k.rake(at(q,a,s*1.28),q,.63,.32,3.24,.52,S.timber);
    eye(k,q,a,3.43,2.37,.63,.73,S.iron,18,s<0?39:-133,s<0?312:142);
    k.box(q,1.22,1.06,1.47,.22,S.rust,a);
  }
  chain(k,at(p,a,3.86),[-109.43,-173.06],3.31,-4.84,.8);
  k.stop(box2([-123.94,-169.73],7.46,1.84,-.229));
  // Lay the cable on the south shoulder of the walk to the exit.
  // Follow the split ring to its plinth, with the pins through the
  // first and last flat links. Crossboards stop short of the chain.
  const tail=[-99.6,-144.6], toe=at(p,a,-3.08,2.14), b=angle(tail,toe);
  const span=len(tail,toe), half=span/(2*Math.round(span/2.43));
  buriedChain(k,tail,toe);
  if(k.finished) for(const run of [half,span-half]) {
    const pin=at(tail,b,run);
    k.drum(pin,.25,0,.26,S.iron,12);
    k.drum(pin,.35,.26,.1,S.brass,8);
  }
  rock(k,[-130.64,-149.52],-.24,7.21,5.86,1.23);
  rock(k,[-100.13,-167.58],.28,8.34,5.62,1.63);
  windlass(k,[-116.92,-146.37],-.38,1.08);
  rail(k,[-127,-143.27],[-107,-143.27]);
  boards(k,at(tail,b,3.82,6.4),b+rad(90),9.83,7.86,14);
  lamp(k,[-112,-170],3.8,1.07);
  coil(k,[-121.3,-147.39],.22,1.45);
}

export const capstanRooms={
  'warp-shed':ropewalk,'flood-cut':flood,'haul-road':haul,'chain-locker':locker,
  'cable-shoal':shoal,'ratchet-teeth':teeth,'capstan-court':court,'pawl-ledge':ledge,
};

export function capstanWater(k) {
  for(const [x,z,a,s] of [[-62,-102,rad(-124),1.19],[14,-144,rad(27),1.38],[38,-97,rad(78),1.09]]){
    if(k.finished && x===14)continue; // Full hull on the two surviving lines
    const p=[x,z];
    if(k.finished) (k.c.taken??=[]).push([x,z,7.5*s]);
    k.footing(p,1.43*s,6.6*s,1.41,a);
    wreck(k,p,a,s);
  }
  for(const [x,z,s] of [[-147,114,.97],[-81,84,.95],[-38,63,.83],[-104,12,1.15],
    [64,86,1.19],[106,65,.8],[139,26,1.04],[115,-17,1.18],[41,-53,.85],[-63,-129,.88]])
    floatLight(k,[x,z],s);
}
