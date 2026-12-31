// The white track splits at six. A black meridian connects its terraces
// and continues through the two halves of the gnomon's shoe.
import { H, rad, at, polar, box2, obelisk, arch, rod, hoop, wheel, clock,
  numeral, motion, armillary, weight } from './kit.js';
import { needle, hangingBay, pendant, outcrop } from './metalwork.js';
import { sides, line, curve, arcade, broken, lintel, pier, plinth, rose, roadFrame, globe, seal, rail } from './west-arcades.js';

function meridian(k,p,q,y=0) {
  k.bar(p,q,.84,y+.029,.006,H.shade);
  for(const s of sides)
    k.bar([p[0]+s*.53,p[1]],[q[0]+s*.53,q[1]],.092,y+.029,.006,H.brass);
}

// A four-faced, stepped watch pillar rather than a habitable tower.
function register(k,p,h,a=0) {
  pier(k,p,0,h-4,3.3,3.3,a);
  k.box(p,3.85,3.85,h-4,3.86,H.shade,a);
  for(let j=0;j<4;j++) {
    const t=a+j*Math.PI/2;
    clock(k,at(p,t,0,1.94),h-2.09,1.55,t);
    k.box(at(p,t,1.78,1.78),.42,.42,h-4,4,H.brass,t);
  }
  k.box(p,4.36,4.36,h-.17,.33,H.pale,a);
  k.drum(p,1.75,h+.16,1.07,H.bronze,8,.37,a);
  k.drum(p,.25,h+1.2,1.38,H.brass,6,.035,a);
}

function six(k) {
  for(const s of sides) {
    const a=0,p=[s*11.65,176.8];
    needle(k,p,10.45,2.8,a);
    hoop(k,p,4.38,2.39,.204,.28,H.brass,a+.53,0,360,24,1.09);
    k.drum(p,1.84,4.23,.27,H.bronze,8);
    const q=[s*15.69,188];
    plinth(k,q,1.61,1.37,8);
    broken(k,q,s*Math.PI/2,7.6,2.79);
    k.drum(q,.92,1.36,3.89,H.white,10,.77);
    k.drum(q,1.16,4.68,.47,H.brass,10);
  }
  // Two brackets below the arrival terrace echo the larger pair
  // hanging from the sundial at the end of the approach.
  for(const s of sides)hangingBay(k,[s*20,186],-s*Math.PI/2,12.7,1.31);
  meridian(k,[0,169],[0,201.7]);
  for(const r of [6.35,6.86])k.ring([0,181],r,.113,.035,.005,H.brass,0,360,48);
  numeral(k,[0,181],6,5,0,.034,H.bronze);
}

function apron(k) {
  for(const s of sides) {
    const x=29.6*s;
    arcade(k,line([x,99],[x,125],4),8.4,.89,2.03);
    const p=[14.78*s,90.78];
    register(k,p,11.16);
    // A high loggia on either side of the central span. The outer
    // corners are kept open where the two diagonal stairs land.
    const l=[s*7.45,p[1]];
    pier(k,l,0,9.6,1.98,2.3);
    lintel(k,l,p,9.6,.94,2.24);
    rail(k,l,p,9.6,.95);
    const globePos=[s*11,p[1]];
    k.drum(globePos,1.22,9.64,.54,H.bronze,12,.76);
    armillary(k,globePos,12.54,2.42);
    seal(k,[s*18,95.72],3.62);
    const q=[s*21.4,118.43];
    globe(k,q,2.17,1.44,s*.34);
    rose(k,[s*20,105],5.64);
    k.ring([0,108],16,.36,.033,.005,H.brass,s<0?-156:20,s<0?-20:156,26);
  }
  meridian(k,[0,87],[0,129]);
  for(const r of [6.5,10.47,11.21])k.ring([0,108],r,r*.027,.035,.005,H.bronze,0,360,56);
  for(let i=0;i<12;i++) {
    const t=i*30;
    const l=polar([0,108],6.5,t+15),r=polar([0,108],10.47,t+15);
    k.bar(l,r,i%3?.096:.255,.025,.01,H.bronze);
    numeral(k,polar([0,108],8.46,t),i||12,1.71,rad(t),.034,H.bronze);
  }
  rose(k,[0,108],5.83,12);
}

// The IX and III terraces carry matching full-size instruments. Centre
// each face on the short edge of the walk, between the two diagonal
// stair mouths. The 24 m combat circle and the meridian stay open.
function rimBlade(k,side) {
  const room=k.part;
  const p=[room.x-side*15.75,room.z],mark=[room.x+side*3,room.z];
  gnomon(k,p);
  const ring=(r,w,y,c)=>k.ring(p,r,w,y,.005,c,0,360,72);
  ring(9.94,.23,.022,H.bronze);
  ring(8.91,.16,.023,H.brass);
  ring(6.51,2.8,.017,H.slate);
  for(const r of [3.76,5.12,6.6])ring(r,.114,.023,H.brass);
  for(let i=0;i<48;i++){
    const t=i*7.5;
    k.ring(p,8.74,1.96,.018,.006,i%2?H.marble:H.pale,t+.16,t+7.34,3);
    k.box(polar(p,9.34,t),i%4?.087:.278,i%4?.33:.71,.027,.007,H.bronze,rad(t));
    if(i%4===0){
      k.bar(polar(p,3.71,t),polar(p,6.45,t),.108,.03,.005,H.brass);
      if(i%24)numeral(k,polar(p,7.69,t),i/4,1.33,rad(t),.029,H.bronze);
    }
  }
  // The slot in the shoe leads to XII on both flanks, even where
  // the incoming stairs meet the room from different bearings.
  for(const s of sides){
    const end=s<0?-18.87:17.07;
    meridian(k,at(p,0,0,8*s),at(p,0,0,end));
    for(const x of sides)k.bar(at(p,0,x*1.45,10.1*s),at(p,0,x*1.45,end),.14,.037,.005,H.brass);
  }
  for(const r of [6.58,7.43,7.92])k.ring(mark,r,.146,.032,.005,H.bronze,0,360,48);
  for(let i=0;i<12;i++)k.box(polar(mark,6.93,i*30),.133,.59,.032,.005,H.brass,rad(i*30));
  numeral(k,mark,side<0?9:3,4.85,side*rad(90));
}

// The western housing faces the afternoon sun. A second, cut section
// on the terrace frames the door to the small escapement below.
function west(k) {
  const a=rad(90);
  for(const s of sides) {
    const p=[-115.7,24+s*7.63];
    needle(k,p,s<0?14.63:11.38,3.08,a);
    hoop(k,p,6.55,2.63,.21,.33,H.brass,a+s*.39,0,360,24,1.03);
    if(s<0)arcade(k,curve([-98,24],17.68,-55,14,3),11.4,.93);
  }
  const v=[-113.91,10.58];
  wheel(k,v,8,5.33,a,24,H.bronze);
  pier(k,[-114.27,10.58],0,5.89,3.52,3.58,a);
  rimBlade(k,-1);
  rose(k,[-104.3,37.1],4.26);
  globe(k,[-90,39.04],2.43,1.58);
}

function niche(k) {
  const p=[-162,24],a=rad(-90);
  arcade(k,curve(p,12.25,172,368,5),9.88,.75);
  const v=[-171.57,24];
  pier(k,[-172.5,24],0,6.85,4.5,2.31,a);
  for(const [z,y,r,n] of [[24,6.6,4.36,26],[29.56,3.78,2.03,14],[18.4,3.12,2.16,14]]){
    const q=[v[0]+.36,z];
    motion(k,q,y,a,'spin',z===24?.27:-.54,()=>wheel(k,q,y,r,a,n,z===24?H.brass:H.bronze));
    if(z!==24)pier(k,[v[0]-.86,z],0,3.25,2.08,1.69,a);
  }
  k.box([-171,24],16.2,1.96,11.21,.66,H.stone,a);
  k.box([-171,24],16.73,2.27,11.75,.34,H.pale,a);
  rod(k,[-171.7,16.4],[-171.7,31.6],11.18,11.18,.14,H.brass);
  for(const s of sides) {
    const q=[-169.2,24+s*7.69];
    pier(k,q,0,11.27,1.65,2.16);
    rod(k,q,[-171,24+s*7.69],10.22,11.37,.53,H.bronze);
  }
  rose(k,[-166,24],3.86,8,20);
}

function east(k) {
  // A preview of Clock Street, straight through an open triple arcade.
  for(const s of sides)arcade(k,line([86,24+s*17.21],[115,24+s*17.21],4),11.12,.84);
  const a=Math.PI/2;
  arch(k,[114,24],17.25,16.45,2.7,a,0,2.04);
  for(const s of sides) {
    const p=[111.17,24+s*8.6];
    register(k,p,10.11,a);
  }
  rod(k,[114,24],[114,24],13.32,15.45,.24,H.brass);
  motion(k,[114,24],13.32,a,'swing',.93,()=>weight(k,[114,24],13.32,6.25,1.35,a));
  rimBlade(k,1);
}

function span(k) {
  meridian(k,[0,1.4],[0,35]);
  for(const s of sides) {
    const p=[s*9.03,7.64],q=[s*9.92,28.8];
    needle(k,p,17.1,3.26);
    hoop(k,p,7.2,2.96,.31,.49,H.brass,s*.41,0,360,28,1.21);
    hoop(k,p,7.2,2.96,.19,.41,H.bronze,Math.PI/2-s*.31,0,360,28,1.02);
    obelisk(k,q,6.81,2.48);
    rose(k,[s*13.1,18],3.1);
  }
  k.ring([0,18],7.23,.195,.036,.005,H.bronze);
}

// The datum is the centre of the clock face. In the side elevation u
// increases towards XII. The stair passes well beyond the pointed end.
function gnomon(k,p) {
  const a=rad(-90), pos=(u,v=0)=>at(p,a,u,v);
  const plate=(profile,d,colour)=>k.section(p,a,profile,d,colour);

  // Both halves of the marble shoe sit on one bronze sole. Clip the
  // corners back towards the toe and use the same outline for walking.
  const outline=(rows,s=1)=>[...rows.map(([u,w])=>pos(u,-s*w)),
    ...rows.slice().reverse().map(([u,w])=>pos(u,s*w))];
  const heel=[[-8.6,1.22],[-7.8,1.77],[-1,3],[1.87,3]];
  const toe=[[2.32,2.98],[5.8,2.77],[8.3,1.55]];
  const sole=outline([...heel,...toe]);
  k.stop(sole);
  k.slab(sole,0,.19,H.bronze);
  for(const rows of [heel,toe]) {
    k.slab(outline(rows),.19,.21,H.pale,outline(rows,.89));
    k.slab(outline(rows,.89),.4,.41,H.marble);
    k.slab(outline(rows,.94),.81,.15,H.white);
    k.slab(outline(rows,.83),.96,.14,H.brass);
    const l=rows[0][0],r=rows.at(-1)[0];
    // Follow the taper in the contact check as well as in collision.
    if(k.fit)for(let i=1;i<rows.length;i++){
      const [u,w]=rows[i-1],[v,t]=rows[i],n=Math.ceil((v-u)/.5);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        k.record(pos(u+(v-u)*f),(v-u)/n,2*(w+(t-w)*f),0,1.1,a,H.marble,'shoe');
      }
    }
    k.box(pos((l+r)/2),r-l,1.92,1.1,.21,H.bronze,a);
  }

  // Two cast cheeks frame a real aperture. Each fan runs from a corner
  // of the casting to the inside of the circular reveal.
  const eye=pos(2.1), lip=t=>[2.1+2.69*Math.sin(rad(t)),3.93+2.69*Math.cos(rad(t))];
  function cheek(points) {
    for(let i=1;i<points.length;i++) {
      const [from,b]=points[i-1],[to,c]=points[i];
      plate([b,c,lip(from)],1.48,H.dark);
      for(let t=from;t<to;t+=6)plate([c,lip(t),lip(Math.min(to,t+6))],1.48,H.dark);
    }
  }
  cheek([[-174,[-8.16,1.22]],[-120,[-4.48,1.22]],[-60,[-2.47,6.09]],
    [18,[2.48,10.19]],[64,[5.57,10.46]]]);
  cheek([[106,[7.95,1.23]],[174,[5.47,1.23]]]);
  for(const [start,end] of [[-174,64],[106,174]]) {
    hoop(k,eye,3.93,2.93,.43,1.84,H.bronze,a,start,end);
    hoop(k,eye,3.93,2.73,.14,1.96,H.brass,a,start,end);
  }
  plate([[-8.4,1.17],[-4.48,1.21],[-2.47,6.08]],1.49,H.dark);
  plate([[2.48,10.19],[5.57,10.46],[6.5,12.09],[6.5,13.38]],1.48,H.dark);
  plate([[4.65,3.16],[7.96,1.19],[6.13,1.25]],1.62,H.bronze);
  plate([[4.4,5.23],[5.42,10.46],[6.51,12.1],[5.34,8.7],[4.79,5.12]],1.56,H.bronze);
  plate([[4.61,5.49],[5.34,8.84],[4.76,5.34]],1.63,H.brass);
  plate([[4.82,2.99],[7.86,1.22],[7.31,1.22],[4.61,2.77]],1.78,H.brass);
  k.record(pos(-2.56),3.35,1.48,1.22,4.28,a,H.dark,'cheek');
  k.record(pos(3.4),2.3,1.48,6.57,4.22,a,H.dark,'cheek');

  // The folded ridge has bevels on both faces. Its dark core shows in
  // the joints of the gilt cap. The last casting tapers in all axes.
  const y=u=>1.28+(u+8.52)*15.22/17.92;
  const section=(u,profile,scale=1)=>profile.map(([x,h])=>[p[0]+x*scale,k.y+y(u)-h*scale,p[1]-u]);
  const web=[[-.83,2.04],[.83,2.04],[.83,.24],[-.83,.24]];
  const cap=[[-.95,.76],[.95,.76],[.95,.36],[.61,.07],[-.61,.07],[-.95,.36]];
  const bevel=[[-.62,.15],[.62,.15],[.51,0],[-.51,0]];
  const segments=[-8.52,-6.1,-2.95,.2,3.35,6.5,9.4];
  for(let i=1;i<segments.length;i++){
    const l=segments[i-1],r=segments[i],start=i===1,end=i===segments.length-1;
    for(const [profile,col] of [[web,H.ink],[cap,H.brass],[bevel,H.gold]]) {
      const joint=profile===web?0:.057;
      const first=section(start?l:l+joint,profile,start?.12:1);
      const last=section(end?r:r-joint,profile,end?.023:1);
      k.shell(first,last,col);
    }
  }
  rod(k,pos(-6.13),pos(6.52),y(-6.13)-1.89,y(6.52)-1.89,.18,H.brass,1.79);
  k.record(pos(.46),23.51,1.84,7.25,1.51,a,H.ink,'spine',Math.atan2(15.22,17.92));

  // A smaller wheel sits in the heel. A transverse sight ring and
  // axle key into the spine, visible head-on from either approach.
  for(const s of sides) {
    const v=pos(-2.55,s*.78);
    hoop(k,v,3.45,1.58,.23,.34,H.bronze,a);
    hoop(k,v,3.45,1.14,.12,.37,H.brass,a,15,312,26);
    hoop(k,v,3.45,.52,.31,.43,H.gold,a,0,360,16);
    rod(k,pos(-2.49,s*2.08),pos(-.26,s*.91),1.08,6.17,.22,H.brass);
    hoop(k,pos(3.4,s*.76),8.25,.91,.14,.15,H.bronze,a);
    hoop(k,pos(3.4,s*.76),8.25,.52,.19,.2,H.brass,a,36,322,18);
  }
  const joint=pos(-.26);
  hoop(k,joint,7.65,3.79,.24,.49,H.bronze);
  hoop(k,joint,7.65,3.65,.14,.55,H.gold);
  hoop(k,joint,7.65,2.85,.13,.33,H.brass);
  rod(k,pos(-.26,-4.01),pos(-.26,4.01),7.65,7.65,.24,H.brass);
}

// The axle centres sit on a common arc. Solve for the chord between
// neighbouring wheels using the sum of the two pitch radii. Each wheel
// turns the same number of teeth per second as the next, in reverse.
function crownTrain(k,p,y,side) {
  const R=12.6, pitch=.15;
  let angle=rad(24),prev;
  for(const [i,n] of [18,22,16].entries()) {
    if(prev)angle+=2*Math.asin((n+prev.n)*pitch/(2*R));
    const r=n*pitch+.158;
    const x=side*R*Math.sin(angle),h=y+R*Math.cos(angle);
    const point=at(p,0,x,-1.38);
    // Carry the spindle on a radial outrigger behind the cast band.
    const anchor=at(p,0,x*.81,-.53);
    rod(k,anchor,at(p,0,x,-.53),y+(h-y)*.81,h,.69,H.bronze,.56);
    rod(k,at(p,0,x,-.47),at(p,0,x,-1.85),h,h,.38,H.iron);
    let phase=0;
    if(prev){
      const line=Math.atan2(x-prev.x,h-prev.h);
      phase=(Math.PI-prev.n*(line+prev.phase))/n-line-Math.PI;
    }
    motion(k,point,h,0,'spin',side*(i===1?-1:1)*5.4/n,()=>{
      wheel(k,point,h,r,0,n,i===1?H.bronze:H.brass);
    },phase);
    prev={n,x,h,phase};
  }
}

// A broken annulus with a continuous inner race. The suspension pin
// bears on the inner race, so there is daylight through the lost hour.
function crown(k) {
  const p=[0,-124.82],y=11.64;
  const b=k.c.lay.road('p-dial-sight'),jamb=s=>at(p,0,s*10.18);
  k.fit?.openings.push({what:'Dawn arch',a:b.A,b:b.C,left:jamb(-1),right:jamb(1)});
  for(const s of sides){
    const base=jamb(s);
    pier(k,base,0,y,4.4,3.22);
    for(const x of [8.94,11.4]){
      const post=[s*x,p[1]+1.59];
      k.drum(post,.41,.72,y-1.53,H.white,10);
      for(const h of [.83,y-1.2])k.drum(post,.52,h,.28,H.brass,10);
    }
    k.box(base,5.44,4.25,y-.37,.42,H.bronze);
    k.box(base,5.15,4.07,y+.05,.29,H.marble);
    const start=s<0?-90:11,end=s<0?-11:90;
    for(const [r,w,d,c] of [[11.6,2.76,1.72,H.bronze],[11.66,.22,2,H.brass],
      [11.23,.49,1.91,H.dark],[10.63,.14,1.95,H.brass],[9.69,.6,1.96,H.iron],
      [9.37,.13,2.02,H.brass],[8.96,.18,2,H.gold]])
      hoop(k,p,y,r,w,d,c,0,start,end,28);
    for(let j=0;j<8;j++) {
      const t=11+j*10;
      // Individual marble voussoirs and gold straps wrap both faces.
      const a=s===1?t:-t-8.8;
      hoop(k,p,y,10.47,.67,1.91,j%2?H.pale:H.brass,0,a,a+8.8,4);
      if(!(j%2))hoop(k,p,y,11.15,2.09,2.07,H.brass,0,s*t-.53,s*t+.53,2);
    }
    crownTrain(k,p,y,s);
    const pts=curve([0,-96],30,s*28,s*74,4).map(([x,z])=>[x*1.34,z]);
    const post=[s*14.88,pts[0][1]];
    pier(k,post,0,10.95,2.3,2.8);
    const a=at(p,0,s*12.28,1.03);
    k.bar(a,post,2.01,9.11,1.82,H.pale);
    k.bar(a,post,2.28,10.46,.24,H.brass);
    // A quarter wheel winds below each side gallery on an axle run
    // out of the jamb. It stays outside the headroom of the stair.
    const hub=at(p,0,s*12.27,-2.52);
    rod(k,hub,at(p,0,s*12.27,1.2),6.53,6.53,.78,H.bronze);
    wheel(k,hub,6.53,4.59,0,28,H.bronze);
    lintel(k,post,pts[0],9.1,.8,1.79);
    arcade(k,pts,9.1,.8,1.79);
    const q=pts.at(-1);
    for(let i=1;i<pts.length;i++)k.bar(pts[i-1],pts[i],1.97,9.16,.14,H.brass);
    broken(k,q,s===1?1.42:1.72,9.1);
    const q2=[s*18.5,-69.44];
    needle(k,q2,s===1?14.1:12.72,3.1);
    hoop(k,q2,5.54,2.58,.29,.31,H.brass,s*.34,0,360,24,1.19);
    hangingBay(k,[s*42,-96],-s*Math.PI/2,14.5,2.1);
  }
  hoop(k,p,y,8.85,.98,1.47,H.bronze,0,-90,90,48);
  hoop(k,p,y,8.61,.16,1.74,H.brass,0,-90,90,48);
  hoop(k,p,y,8.12,.24,1.78,H.gold,0,-90,90,48);
  rod(k,p,p,17.4,19.74,.34,H.brass);
  k.drum(p,.64,18.89,.65,H.bronze,12);
  motion(k,p,13.06,0,'turn',.21,()=>armillary(k,p,13.06,4.79,.36,H.gold));
}

function terrace(k) {
  const p=[k.part.x,k.part.z];
  // An inlaid bearing locks the split foot to the clock face. Keep
  // the dark meridian off the numeral band so VI and XII both read.
  const rim=(r,w,y,c)=>k.ring(p,r,w,y,.006,c,0,360,72);
  // The outer table is a fitted pavement. The slate ray panels
  // and the four gear inlays sit between the long octagonal bands.
  const edge=f=>k.part.outline.map(([x,z])=>[x*f,p[1]+(z-p[1])*f]);
  for(const [f,w,c] of [[.855,.21,H.bronze],[.873,.54,H.stone],[.889,.15,H.brass]]){
    const ring=edge(f);
    ring.forEach((a,i)=>k.bar(a,ring[(i+1)%8],w,.009,.007,c));
  }
  for(let i=0;i<48;i++) {
    const t=7.5*i;
    const panel=(r,R,l,u)=>[polar(p,r,l),polar(p,R,l),polar(p,R,u),polar(p,r,u)];
    k.slab(panel(8.78,12.85,t+.16,t+7.34),.003,.007,i%2?H.pale:H.marble);
    if(i%4===2)k.slab(panel(11.27,12.76,t-1.94,t+1.94),.011,.008,H.brass);
    if(i%2===0)k.slab(panel(18.18,19.16,t-5,t+5),.006,.007,H.pale);
  }
  rim(19.22,.13,.017,H.bronze);
  rim(8.71,5.19,.008,H.slate);
  rim(7.17,1.94,.016,H.iron);
  for(const r of [3.62,5.27,7.19,8.7,12.93,17.82])rim(r,.18,.022,H.brass);
  for(let j=0;j<12;j++) {
    const t=j*30;
    numeral(k,polar(p,15.39,t),j||12,2.61,rad(t),.034,H.bronze);
    k.bar(polar(p,3.57,t),polar(p,8.65,t),.11,.021,.006,H.brass);
    k.bar(polar(p,8.71,t),polar(p,12.91,t),.1,.018,.008,H.stone);
    const a=t+15,v=polar(p,18.23,a),q=polar(p,26.38,a);
    if(j%3===1) {
      const v=polar(p,22.8,a);
      seal(k,v,3.52,20);
      for(const side of sides)seal(k,polar(p,24.39,a+side*11.36),1.6,14);
    } else {
      const slab=(w,r)=>[polar(p,18.21,a-w),polar(p,r,a-w),polar(p,r,a+w),polar(p,18.21,a+w)];
      k.slab(slab(5.09,26.51),.002,.006,H.bronze);
      k.slab(slab(4.48,26.23),.009,.006,H.seam);
      k.bar(v,q,.1,.016,.006,H.brass);
    }
  }
  for(const s of sides) {
    k.bar(polar(p,18.21,90*s),polar(p,37.82,90*s),1.44,.002,.006,H.pale);
    for(const d of sides)k.bar([18.21*s,.8*d-96],[37.82*s,.8*d-96],.12,.012,.006,H.brass);
  }
  k.box([0,-112.23],1.8,6.34,.022,.007,H.iron);
  meridian(k,[0,-125.5],[0,-114.18]);
  meridian(k,[0,-108.93],[0,-104.38]);
  meridian(k,[0,-77.73],[0,-66.51]);
  gnomon(k,p);
  crown(k);
  outcrop(k,p,k.part.outline);
  for(const s of sides)hangingBay(k,[s*13,-65],0,9.2,1.45);
}

function sight(k) {
  meridian(k,[0,-203.8],[0,-187.2]);
  meridian(k,[0,-180.8],[0,-172]);
  for(const s of sides) {
    const x=s*18;
    arcade(k,line([x,-200.37],[x,-177],3),9.85,.85);
    needle(k,[s*10.37,-200.72],7.7,2.28);
    rose(k,[s*10.36,-187.49],4.21,8,23);
  }
  for(let i=0;i<12;i++) {
    const t=30*i;
    k.bar(polar([0,-184],4.37,t),polar([0,-184],5.45,t),i%3?.13:.25,.034,.008,H.brass);
  }
  for(const r of [4.33,5.54])k.ring([0,-184],r,.14,.026,.007,H.bronze,0,360,60);
  numeral(k,[0,-184],12,4.13,0,.034);
}

// A few numerals are set into the walkway rather than standing across
// it. At the flights the two lines terminate on the same marble riser.
function trace(k,b) {
  const {pt}=roadFrame(b);
  for(const [a,z,y,h] of b.parts) {
    if(y===h)meridian(k,pt(a-b.s0+.15),pt(z-b.s0-.15),y);
  }
}

function verge(k,b) {
  const {pt,a,L,y}=roadFrame(b);
  for(const s of sides) {
    const q=pt(L*(s===1?.36:.62),s*(b.w+1.27));
    const m=pt(L*(s===1?.36:.62),s*(b.w+.1));
    k.box(m,2.56,2.13,y-5.88,5.15,H.stone,a);
    k.box(m,3.01,2.54,y-.88,.53,H.brass,a);
    motion(k,q,y-.94,a,'spin',s*.26,()=>wheel(k,q,y-.94,4.14,a,27));
    rod(k,q,pt(L*(s===1?.36:.62),0),y-5.49,y-1.1,.79,H.pale);
  }
}

function weights(k,b) {
  const {pt,L,a,y}=roadFrame(b);
  for(const s of sides){
    const q=pt(.48*L,s*(b.w+.96));
    k.box(q,1.98,2.16,y-1.38,1.31,H.base,a);
    rod(k,q,pt(.48*L),y-1.01,y-.76,.52,H.brass);
    pendant(k,q,y-1.29,10.6,1.79,a);
  }
}

export const roads={
  'p-six-apron'(k,b) {
    const {pt,L}=roadFrame(b);
    trace(k,b);
    for(const s of sides)for(let j=1;j<=5;j++)numeral(k,pt(j*L/6,s*3.27),6+s*j,1.62);
  },
  'p-apron-obelisk':trace,
  'p-west-obelisk':verge,'p-east-obelisk':verge,
  'p-west-dial':weights,'p-east-dial':weights,
  'p-dial-sight':trace,
};
export const rooms={
  'six-landing':six,'gnomon-apron':apron,'west-rim-walk':west,
  'escapement-niche':niche,'east-rim-walk':east,'obelisk-span':span,
  'first-dial-court':terrace,'noon-sightline':sight,
};

// The gap of noon stays directly behind the open crown when seen from
// the quays. The paired arcades in the east foreshadow Clock Street.
export function beyond(k) {
  const p=[0,-304];
  k.fit?.decks.push({P:box2(p,50,50),y:4.96});
  k.drum(p,8.22,-53,48,H.base,9,32.6);
  k.drum(p,31.5,-5,8.26,H.stone,12,35.89);
  k.drum(p,36,3.25,1.71,H.pale,12);
  outcrop(k,p,Array.from({length:12},(_,j)=>polar(p,36,j*30)),3.27,32);
  for(const s of sides) {
    const x=s*15.8;
    pier(k,[x,p[1]],4.95,39,11.84,12);
    clock(k,[x,p[1]+6.2],35,5.07,0,true);
    obelisk(k,[x,p[1]],11.8,4.72,0,43.95);
    hoop(k,p,34,17.37,3.04,4.7,H.marble,0,s<0?-92:18,s<0?-18:92,16);
    hoop(k,p,34,16.35,.86,4.91,H.brass,0,s<0?-92:16,s<0?-16:92,16);
    obelisk(k,[s*26.13,-299.55],19.9,4,0,4.94);
    const z=24+s*10.79;
    const row=line([173,z],[260,z],6);
    arcade(k,row,24.67,1.89,3.9);
    k.bar(row[0],row.at(-1),5.6,-1.91,1.91,H.stone);
    for(let j=0;j<row.length;j++) {
      const q=row[j];
      k.drum(q,1.18,-23-(j%3)*2.64,21.2+(j%3)*2.64,H.base,7,2.51);
      if(j)hoop(k,at(q,0,-7.25),-9.56,8.38,1.45,2.96,H.pale,0,-90,90,12);
    }
    k.fit?.decks.push({P:box2([216.5,z],92,7),y:0});
  }
  arch(k,[248,24],21.52,31,4.58,Math.PI/2,0,3.4);
  weight(k,[248,24],27.1,16.3,3.1,Math.PI/2);
}
