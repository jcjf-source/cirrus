// The pawnbroker keeps small clocks in rows and stolen seconds under
// glass. The last, enormous case has split over the Borrower's court.
import { H, at, angle, len, polar, rad, solid, box2, rod, hoop, wheel, clock, weight, orb, turn,
  column, arch, glass, numeral, motion, obelisk } from './kit.js';
import { sides, arcade, line, curve, rose, roadFrame, plinth,
  pier, globe, broken, lintel, rail } from './west-arcades.js';
import { archive } from './west-ledger.js';
import { radius, spring, standard, rib, coffers, cornice, orrery, hours } from './west-cupola.js';
import { outcrop, pendant } from './metalwork.js';
import { drift } from './west-sand.js';
import { fan, burst } from './west-crown.js';
import { watch, watches, cabinet, stopped, press } from './west-cases.js';

// The gilt lozenges recur on alternating voussoirs. Align their ends
// with the joints of the hoop so each stone reads from either side.
function archivolt(k,p,a,y,r,w,d,n=20) {
  const pt=(ang,t,u=0)=>{
    const v=rad(ang),R=r-t*w;
    return [R*Math.sin(v)+u*w*Math.cos(v),y+R*Math.cos(v)-u*w*Math.sin(v)];
  };
  const b=180/n;
  hoop(k,p,y,r-.16*w,.055*w,d*1.092,H.brass,a,-90,90,n);
  for(const s of sides)for(let i=1;i<n/2;i++){
    const l=s*(i+.026)*b,h=s*(i+.975)*b;
    k.section(p,a,[pt(l,.213),pt(h,.213),pt(h,.704),pt(l,.704)],
      d*(i%2?1.049:1.035),i%2?H.pale:H.white);
    if(i%2===0)continue;
    const t=(l+h)*.5;
    const diamond=(l,u,c,d)=>k.section(p,a,[
      pt(t,.451-l),pt(t,.451,u),pt(t,.451+l),pt(t,.451,-u)],d,c);
    diamond(.227,.16,H.bronze,d*1.058);
    diamond(.154,.088,H.brass,d*1.081);
  }
  // A raised stone on both sides of the key. Keep clear of the
  // weights and wheels, just as at the two shoulders.
  for(const [s,c,v] of [[.317,H.bronze,1.279],[.229,H.marble,1.311]]){
    k.section(p,a,[pt(0,.48-s),pt(0,.48,s),pt(0,.48+s),pt(0,.48,-s)],d*v,c);
  }
}

function portal(k,p,span,h,d,a,y,w){
  arch(k,p,span,h,d,a,y,w);
  const r=(span+w)/2,post=h-r,f=Math.min(post*.18,w*.78);
  archivolt(k,p,a,y+post,r,w,d);
  for(const s of sides){
    const q=at(p,a,s*span/2);
    const bottom=y+f*1.274,top=y+post-f*.897;
    const panel=(r,t,b,c)=>{
      const l=bottom+t,u=top-t;
      k.section(q,a,[[-r,l+t],[0,l],[r,l+t],[r,u-t],[0,u],[-r,u-t]],d*b,c);
    };
    panel(w*.377,w*.14,1.032,H.stone);
    panel(w*.317,w*.166,1.047,H.pale);
    panel(w*.249,w*.208,1.059,H.marble);
    for(const t of sides)k.box(at(q,a,t*.441*w),.036*w,d*1.027,
      y+f*1.15,post-1.861*f,H.brass,a);
  }
}

function threshold(k) {
  // The transverse arches spring from opposite pairs of columns.
  const {x,z}=k.part,bay=8.5;
  for(const s of sides) {
    const a=s===1?Math.PI:0;
    watches(k,[x,z+10.84*s],a);
    const p=[x-1.5*bay,z+13.94*s];
    pier(k,p,0,8.24,8.2,2,a);
    archive(k,at(p,a,0,1.13),a,1.1,7.36,6.02,6,7);
    cabinet(k,[x+1.5*bay,z+14.32*s],a);
    for(const j of [-1,1]) {
      const u=[x+j*bay,z+s*15.96];
      k.box(u,2.23,2.62,12.88,8.77,H.stone);
      k.box(u,2.44,2.94,21.65,.72,H.marble);
    }
    arcade(k,line([x-2*bay,z+s*15.96],[x+2*bay,z+s*15.96],4),12.98,.97,2.57);
  }
  for(const s of sides) {
    const p=[x+s*bay,z];
    lintel(k,[p[0],z-15.96],[p[0],z+15.96],22.13,1.65,2.93);
    rod(k,p,p,19.71,21.83,.24,H.bronze);
    weight(k,p,19.71,8.21,1.61,Math.PI/2);
  }
  // The return vault stops on the inner face of the two end walls.
  for(const s of sides){
    const u=[x,z+s*15.96];
    k.box(u,17,2.46,12.97,9.25,H.pale);
    for(let j=-1;j<=1;j++)arch(k,[x+j*5.47,u[1]],4.59,8.61,2.99,0,13.18,.67);
    k.box(u,17.23,3.17,22.13,.44,H.marble);
  }
  for(let j=-1;j<=1;j++){
    const v=[x+j*bay,z];
    hoop(k,v,5.91,14.82,.43,1.03,H.brass,Math.PI/2,-61,61,28);
    if(j===0)hoop(k,v,5.91,15.27,.54,16.74,H.stone,Math.PI/2,-80,80,32);
  }
  rose(k,[x,z],6.76,12,15);
}

function collateral(k) {
  // Use one grid for the opposed cases and the vaults. Two bays
  // are left open where the oblique stair meets the north colonnade.
  const north=119.08,south=152.92;
  const flight=k.c.lay.road('p-coll-fore'),{a,pt}=roadFrame(flight);
  const opening=pt((north-pt()[1])/Math.sin(a))[0],bay=8;
  const X=Array.from({length:8},(_,j)=>opening+(j-5)*bay);
  for(const z of [north,south]) {
    for(let j=0;j<X.length-1;j++) {
      if(z===north&&(j===4||j===5))continue;
      const p=[X[j],z],q=[X[j+1],z];
      const h=lintel(k,p,q,14.92,.94,2.25);
      column(k,p,h,.94);
      if(j===X.length-2||(z===north&&j===3))column(k,q,h,.94);
      const seat=[(p[0]+q[0])/2,z],face=z===north?0:Math.PI;
      if((z===north&&j<4)||(z===south&&j%3===1))press(k,seat,face,h,j);
      else stopped(k,seat,face,8.67);
    }
  }
  for(const x of [X[1],X[3],X[7]]){
    const p=[x,north],q=[x,south];
    // The short and long vaults meet at one spring line. A wider
    // transverse rib needs a taller crown to clear the watch presses.
    const spring=14.92-(bay/2-.94*.82)-1.62;
    const crown=spring+(south-north)/2-1.31*.82+1.62;
    lintel(k,p,q,crown,1.31,2.67);
    k.box([x,136],3.67,36.63,crown-.26,.76,H.marble);
    for(const v of [p,q]){
      k.box(v,2.78,2.88,spring-.19,.31,H.marble);
      k.box(v,2.84,2.94,spring+.12,.082,H.brass);
    }
  }
  // A vaulted range with two open skylights above the stolen clocks.
  // The opening for the sloping side stair remains clear below.
  for(const [j,v] of [[1,3],[3,7]]){
    const w=X[v]-X[j],q=[(X[j]+X[v])/2,136];
    const yaw=Math.PI/2;
    for(const s of sides) {
      hoop(k,q,7.13,16.57,.59,w,H.stone,yaw,18*s,80*s,18);
      hoop(k,q,7.13,16.01,.21,w,H.pale,yaw,18*s,19.4*s,3);
    }
    for(let i=j;i<v;i++){
      const t=[X[i],136];
      hoop(k,t,7.13,16.23,.77,1.06,H.marble,yaw,-80,80,32);
      hoop(k,t,7.13,15.53,.18,.83,H.brass,yaw,-80,80,32);
    }
  }
  k.bar([-101,126],[-53,126],.13,.031,.005,H.brass);
  k.bar([-101,146],[-53,146],.13,.031,.005,H.brass);
  rose(k,[-76,136],9.36);
}

function interest(k) {
  const p=[54,122];
  const row=curve([54,106.65],33.2,119,166,4);
  arcade(k,row,13.21,.88,2.01);
  // Face the instruments along the radii of the last curved bay.
  const l=row.at(-2),r=row.at(-1),a=angle(l,r);
  const q=at(l,a,len(l,r)/2,3.28);
  plinth(k,q,2.61,1.06);
  burst(k,q,1.06,7.81,2.17,a,2.61);
  drift(k,at(q,a,0,3.21),-2.57,10.7,2.32);
  drift(k,at(q,a,1.54,2.72),-2.98,8.43,1.47);
  stopped(k,[2*p[0]-q[0],q[1]],-a,8.66);
  const gate=[54,141.36],span=11.61;
  portal(k,gate,span,9.76,2,0,0,1.44);
  k.fit?.openings.push({what:'Pledge threshold',a:p,b:k.c.lay.road('p-int-pledge').C,
    left:at(gate,0,-span/2),right:at(gate,0,span/2)});
  k.box([54,142.39],10.37,1.39,5.43,.26,H.bronze);
  for(const x of [49.71,58.29])rod(k,[x,142.39],[x,142.39],5.5,8.64,.22,H.brass);
  rose(k,p,10.71,8,18);
  globe(k,[69.82,119.71],2.26,1.66);
  pier(k,[43.97,103.36],0,8.41,5.36,3.74);
  clock(k,[43.97,105.32],6.02,2.23,0,true);
}

// Fold the wrought ties around the same chord as the five bars.
// The collars below and above the lock are cast around the posts.
function grill(k,l,r,j) {
  const a=angle(l,r),m=at(l,a,len(l,r)/2);
  for(const y of [.425,3.354,6.037]){
    k.drum(l,.336,y,.346,H.brass,8,.312,a);
    k.drum(l,.343,y+.128,.097,H.bronze,8,.343,a);
  }
  for(const s of sides){
    const q=at(m,a,1.413*s);
    for(const y of [1.549,5.534])rod(k,q,m,3.522,y,.113,H.brass,.23);
  }
  const plate=(w,h,d,c)=>k.section(m,a,[[0,3.522-h],[w,3.522],[0,3.522+h],
    [-w,3.522]],d,c);
  plate(.592,.861,.447,H.bronze);
  plate(.438,.673,.488,H.brass);
  if(j%2) {
    plate(.274,.383,.507,H.copper);
    return;
  }
  const profile=Array.from({length:8},(_,j)=>[.138*Math.cos(j*Math.PI/4),3.633+.138*Math.sin(j*Math.PI/4)]);
  k.section(m,a,profile,.534,H.ink);
  k.section(m,a,[[-.109,3.28],[.109,3.28],[.043,3.6],[-.043,3.6]],.535,H.ink);
}

function cage(k) {
  const p=[54,188.73];
  const P=curve(p,8.86,38,322,12);
  for(let j=1;j<P.length;j++) {
    const l=P[j-1],q=P[j];
    k.bar(l,q,.52,0,.46,H.slate);
    grill(k,l,q,j);
    solid(k,[(l[0]+q[0])/2,(l[1]+q[1])/2],Math.hypot(l[0]-q[0],l[1]-q[1]),.62,Math.atan2(q[1]-l[1],q[0]-l[0]));
    for(const y of [.45,3.42,6.1])k.bar(l,q,.41,y,.215,H.brass);
    for(let i=0;i<=4;i++){
      const t=i/5,v=[l[0]+t*(q[0]-l[0]),l[1]+t*(q[1]-l[1])];
      k.drum(v,i?.081:.26,.22,6.18,i?H.iron:H.bronze,6);
    }
  }
  const left=P.at(-1),right=P[0];
  portal(k,[p[0],left[1]],len(left,right),11,1.66,0,0,1.27);
  k.fit?.openings.push({what:'Pledge cage',a:k.c.lay.road('p-int-pledge').A,b:p,left,right});
  for(const s of sides) {
    const q=[54+s*4.75,190.45];
    plinth(k,q,1.83,1.1);
    burst(k,q,1.1,5.05,1.48,Math.PI,1.83);
  }
  const q=[54,195.33];
  pier(k,q,0,3.87,6.74,2.3,Math.PI);
  archive(k,[54,194.1],Math.PI,.99,5.63,2.44,5,3);
  rose(k,[54,190],3.5);
}

function foreclosure(k) {
  // A deep soffit, with light entering between the transverse ribs.
  const L=line([-44.81,10.16],[-44.81,34.26],3),R=line([-.3,10.16],[-.3,26.23],2);
  arcade(k,L,14.74,.99,2.67);
  arcade(k,R,14.74,.99,2.67);
  for(const x of [-44.81,-.3]) {
    const q=[x,x< -1?22.21:18.2],d=x< -1?26.31:18.28;
    k.box(q,9.61,d,14.57,.82,H.pale);
    k.box(q,9.99,d+.32,15.37,.36,H.white);
  }
  // Project the centreline of the stairs back onto the upper porch.
  // Both hourglasses stand on the same axes as the two spring piers.
  const flight=k.c.lay.road('p-fore-rotunda'),{a,pt}=roadFrame(flight);
  const half=flight.w+5.24,axis=a+Math.PI/2,gate=pt(-6.6);
  const left=at(gate,axis,-half),right=at(gate,axis,half);
  portal(k,gate,2*half,21.6,3.03,axis,0,1.83);
  k.fit?.openings.push({what:'Foreclosure stair',a:pt(-10),b:flight.C,left,right});
  for(const q of [left,right]) {
    const v=at(q,axis,0,4.37);
    plinth(k,v,2.32,1.55);
    glass(k,v,1.55,8.24,2.07,.173,axis);
  }
  // Edge courses and a broken inner arch frame the view up the stair.
  for(const s of sides){
    const q=at(gate,axis,s*half);
    k.box(q,2.87,3.81,9.84,1.14,H.pale,axis);
    hoop(k,gate,10.45,10.07,.39,3.37,H.bronze,axis,s<0?-90:27,s<0?-19:90,18);
    rod(k,q,at(q,axis,0,4.37),9.98,9.72,.52,H.brass);
  }
  rose(k,[-22,22],7.21,12);
}

function debt(k) {
  const p=[96,14];
  for(const s of sides) {
    const q=at(p,0,19.44*s);
    const a=s*Math.PI/2;
    pier(k,q,0,7.98,4.83,3.9,a);
    const v=at(q,a,0,2.08);
    clock(k,v,5.55,2.09,a,true);
    wheel(k,at(q,a,0,-.56),10.26,3.48,a,23,H.brass);
  }
  // A high cross-arch grows up from both watch cases, above the
  // open approach to the thirteen metre boss bridge.
  for(const s of sides){
    const q=[96+s*19.44,14];
    for(const dx of sides)column(k,at(q,0,1.32*dx),5.83,.53,7.91);
    k.box(q,4.51,5.27,13.68,.58,H.pale);
    k.box(q,4.78,5.41,14.26,.26,H.brass);
  }
  hoop(k,p,14.33,20.74,2.5,3.89,H.pale,0,-90,90,40);
  hoop(k,p,14.33,18.56,.45,4.18,H.brass,0,-90,90,40);
  archivolt(k,p,0,14.33,20.74,2.5,3.89,40);
  pendant(k,p,33.39,16.81,2.59);
  const pts=line([95.6,-3.1],[108.6,-3.1],2);
  arcade(k,pts,10.84,.91);
  broken(k,pts[0],Math.PI,10.84);
  const [l,r]=k.part.outline;
  stopped(k,[111.39,24.64],angle(l,r),7.73);
  rose(k,p,12.5);
}

function canopy(k,p) {
  // The exit is radial. Its flanking glasses straddle the bridge on a
  // chord perpendicular to it. The entry cuts the circle obliquely,
  // so intersect its two offset lines with the same ring of sockets.
  const exit=k.c.lay.road('p-rotunda-forf'),entry=k.c.lay.road('p-debt-rotunda');
  const bearing=90+angle(exit.A,exit.C)*180/Math.PI;
  const approach=angle(entry.C,entry.A);
  const offset=(entry.C[1]-p[1])*Math.cos(approach)-(entry.C[0]-p[0])*Math.sin(approach);
  const socket=s=>90+(approach+Math.asin((offset+s*(entry.w+5))/radius))*180/Math.PI;
  // Fit a 3 m socket and a half metre joint beyond each 9 m wing
  // of the clock-hand fan. These are also the edges of the two vaults.
  const wing=Math.asin((9+3+.5)/radius)*180/Math.PI;
  const bearings=[[-133,0],[-103,43],[-72,14],[-44,14],[-wing,14],
    [wing,14],[bearing-20,14],[bearing+20,14],[socket(-1),54],[socket(1),0]];
  const centres=bearings.map(([deg])=>polar(p,radius,deg));
  k.fit?.openings.push({what:'Rotunda exit',a:p,b:exit.C,left:centres[6],right:centres[7]});
  for(const [i,[deg,stop]] of bearings.entries()) {
    const q=centres[i],a=rad(deg);
    standard(k,q,a,.49+.33*Math.sin(rad(2*deg)),!stop);
    if(stop)rib(k,p,deg,stop,i===2||i===6||i===7);
  }
  coffers(k,p,-103,-72,[4,3,2,3],false,true);
  coffers(k,p,-72,-44,[1,0,1],true,false,[2,3,4]);
  coffers(k,p,-44,-wing,[8,8,7]);
  coffers(k,p,-wing,wing,[4,2,1,1,0,2,0,1,3]);
  coffers(k,p,wing,bearing-20,[5,3],false,true);
  coffers(k,p,bearing+20,socket(-1),[4,2,3],true);
  // The surviving ring has two spans. Finish both on the capitals,
  // leaving the bridge and the two broken ribs open to the sky.
  for(const [start,end] of [[-103,bearing-20],[bearing+20,socket(-1)]]) {
    const n=Math.ceil((end-start)/3);
    cornice(k,p,start,end);
    k.ring(p,31.34,1.19,spring-.43,.62,H.bronze,start,end,n);
    k.ring(p,31.52,1.56,spring+.18,.24,H.brass,start,end,n);
    k.ring(p,31.45,1.43,spring-.56,.14,H.brass,start,end,n);
  }
  // Rail between sockets only. Gaps face the exit, the fan, the
  // two approaches and the much lower south parapet.
  for(const i of [0,1,2,3,5,7]){
    const l=bearings[i][0]+4.08,r=bearings[i+1][0]-4.08;
    const rim=curve(p,32.49,l,r,Math.ceil((r-l)/6));
    for(let j=1;j<rim.length;j++){
      const u=rim[j-1],v=rim[j];
      k.bar(u,v,.89,0,.31,H.stone);
      rail(k,u,v,.31,1.08);
      k.bar(u,v,.51,1.4,.12,H.brass);
      solid(k,[(u[0]+v[0])/2,(u[1]+v[1])/2],len(u,v),.89,angle(u,v));
    }
  }
  orrery(k,p);
  const q=polar(p,22.2,-72),a=rad(-72),y=spring+11.88;
  motion(k,q,y,a,'swing',.97,()=>weight(k,q,y,7.8,1.51,a));
}

function rotunda(k) {
  const p=[16,-98];
  fan(k);canopy(k,p);hours(k,p);
  // Both ends stop short of the southwest landing and the curb
  // follows the curve. Nothing in the southern arc exceeds .55 m.
  for(let j=0;j<6;j++) {
    const a=158+j*4.34,l=polar(p,32.51,a),r=polar(p,32.51,a+4.34);
    k.bar(l,r,1.32,0,.35,H.stone);
    k.bar(l,r,1.21,.35,.2,H.pale);
    solid(k,polar(p,32.49,a+2.17),2.54,1.36,rad(a+2.17));
  }
  // The centre stays low contrast so the delayed strike is legible.
  for(let j=1;j<=12;j++)numeral(k,polar(p,17.15,j*30),j,1.86,rad(j*30),.032,H.seam);
}

function forfeit(k) {
  // Carry the bridge axis across the terrace to the exit. The marker
  // stays on its saved spot, just off the centre of the arch.
  const bridge=k.c.lay.road('p-rotunda-forf'),{a,L,pt}=roadFrame(bridge);
  const exit=k.c.lay.plan.items.find(q=>q.type==='exit'),entry=pt(L);
  const run=(exit.x-entry[0])*Math.cos(a)+(exit.y-entry[1])*Math.sin(a);
  const gate=pt(L+run),axis=a+Math.PI/2,half=8.19;
  const left=at(gate,axis,-half),right=at(gate,axis,half);
  portal(k,gate,2*half,16.43,2.41,axis,0,2.31);
  for(const q of [left,right])obelisk(k,q,10.43,2.28,axis,7.11);
  k.fit?.openings.push({what:'Forfeit arch',a:entry,b:pt(L+run+4),left,right});
  const p=[142.61,-161.38];
  pier(k,p,0,8.34,4.91,3.54,Math.PI/2);
  clock(k,[140.74,p[1]],6.12,2.17,Math.PI/2,true);
  globe(k,[111.73,-161.49],2.61,1.98);
  for(const s of sides){
    const q=at(gate,axis,s*half);
    const axle=at(q,axis,0,1.75);
    rod(k,q,axle,11.87,11.87,.46,H.bronze);
    motion(k,axle,11.87,axis,'spin',s*.19,()=>wheel(k,axle,11.87,3.16,axis,19,H.bronze));
  }
  hoop(k,gate,7.085,9.43,.34,2.71,H.bronze,axis,-90,90,28);
  outcrop(k,[k.part.x,k.part.z],k.part.outline);
  rose(k,at(gate,a,-9.72),7.6);
  numeral(k,at(gate,a,4.42),12,2.45,axis);
}

// A vaulted approach on the first stair opens out into a sunlit
// double flight. Continue the actual rise of each stair into both
// cheek walls. The cases on the upper landings face down the flight.
function westStair(k,b) {
  const {a}=roadFrame(b),sheltered=b.id==='p-coll-fore';
  const [foot,head,y,h]=b.parts.find(([,,y,h])=>y!==h);
  const pt=(t,d)=>at(b.A,a,t,d);
  for(const s of sides){
    const edge=t=>pt(t,s*(b.w+1.69));
    const l=b.s0+4.8,u=foot-2.1;
    const posts=line(edge(l),edge(u),3);
    const seat=(from,to,z)=>{
      k.bar(from,to,3.77,z-2.45,2.45,H.stone);
      k.bar(from,to,3.93,z-.67,.19,H.bronze);
      k.bar(from,to,4.03,z-.45,.24,H.pale);
    };
    seat(edge(l-1.59),edge(foot),y);
    seat(edge(head),edge(head+5.1),h);
    if(sheltered){
      arcade(k,posts,14.15,.91,2.13);
      for(let i=0;i<posts.length;i++){
        const q=posts[i],t=l+(u-l)*i/3;
        // Transverse ribs meet the inside edge of each longitudinal arch.
        if(s===1){
          const r=b.w+1.69;
          k.fit?.openings.push({what:'Lower stair bay '+i,a:b.A,b:b.C,
            left:pt(t,-r),right:pt(t,r)});
          hoop(k,pt(t,0),8.4,r+.37,.77,1.39,H.pale,a+Math.PI/2,-90,90,24);
          hoop(k,pt(t,0),8.4,r-.095,.171,1.12,H.brass,a+Math.PI/2,-90,90,24);
        }
        k.box(q,2.67,2.59,y+7.98,.46,H.marble,a);
      }
    }else{
      for(const q of posts){
        const r=q===posts.at(-1)?1.291:.791;
        k.drum(q,r,y,1.42,H.pale,8,.81*r,a);
        k.drum(q,1.08*r,y+1.41,.28,H.brass,8,.85*r,a);
        orb(k,q,y+1.65+.57*r,.61*r,a);
      }
    }
    for(const [d,offset,thick,w,mat] of [
      [1.65,-2.45,2.43,3.78,H.stone],
      [1.57,-.04,.22,3.61,H.pale],
      [1.4,.16,.94,2.12,H.marble],
      [1.4,1.1,.084,2.274,H.brass],
      [1.4,1.184,.198,2.34,H.white],
    ])k.rake(pt(foot,s*(b.w+d)),pt(head,s*(b.w+d)),w,y+offset,h+offset,thick,mat);
    const top=edge(head+1.51);
    k.box(top,3.17,3.03,h,1.69,H.marble,a);
    k.box(top,3.33,3.17,h+.23,.22,H.bronze,a);
    k.box(top,3.45,3.36,h+1.58,.26,H.pale,a);
    if(sheltered)clockCase(k,top,a,h);
    else glass(k,top,h+1.84,6.91,1.453,.34,a);
  }
}

function clockCase(k,p,a,y) {
  k.box(p,1.94,2.71,y+1.84,4.82,H.pale,a);
  k.box(p,2.37,3.18,y+6.66,.34,H.marble,a);
  k.box(p,2.19,3.05,y+6.38,.28,H.brass,a);
  clock(k,at(p,a,-1.04),y+4.61,1.29,a+Math.PI/2);
  orb(k,p,y+7.51,.57,a);
}

function aisle(k,b) {
  const {a,L,pt,y}=roadFrame(b);
  for(const s of sides) {
    const d=s*(b.w+1.37);
    const pts=line(pt(2.24,d),pt(L-2.24,d),4);
    k.bar(pts[0],pts.at(-1),3.9,y-2.13,2.13,H.stone);
    arcade(k,pts,9.81,.82,1.93);
    for(let j=0;j<4;j++) {
      const q=pt(2.24+(j+.5)*(L-4.48)/4,d);
      const t=s>0?a+Math.PI:a;
      watch(k,q,5.21,1.17,t);
      hoop(k,q,6.42,.39,.102,.15,H.brass,t,0,360,12);
      rod(k,q,q,6.72,9.28,.102,H.bronze);
    }
  }
}

// The noon emblem on the bridge echoes the twin wheels at the far
// portal. Each one sits outside the coping, on a bracket let into the
// side of the roadbed. Keep the entire width of the crossing visible.
function sun(k,q,a,y,r){
  const tip=(t,v)=>[Math.sin(t)*r*v,y+Math.cos(t)*r*v];
  hoop(k,q,y,r,.154*r,.293*r,H.bronze,a,0,360,24);
  hoop(k,q,y,.951*r,.067*r,.339*r,H.gold,a,0,360,24);
  for(let i=0;i<12;i++){
    const t=rad(i*30),d=i%3===0?1.473:1.188;
    k.section(q,a,[tip(t-.097,.972),tip(t,d),tip(t+.097,.972),tip(t,.921)],
      .134*r,H.brass);
    if(i%3===0)rod(k,at(q,a,r*Math.sin(t)*.89),q,y+r*Math.cos(t)*.89,y,.111*r,H.brass);
  }
  orb(k,q,y,.461*r,0,H.gold);
}

function noonBridge(k,b) {
  const {a,pt,y,L}=roadFrame(b);
  const width=b.w-1.34;
  for(const s of sides) {
    const l=pt(0,s*width),r=pt(L,s*width);
    // Carry the brass path from the outside band of the arena, turning
    // the same fillet into a point on the last stone before the stair.
    const start=pt(23-b.s0,width*s),end=pt(L+3.5,width*s);
    k.bar(start,l,.335,y+.025,.014,H.bronze);
    k.bar(l,r,.335,y-.021,.023,H.brass);
    k.bar(r,end,.335,y+.006,.014,H.bronze);
    for(const [base,sign] of [[start,-1],[end,1]]){
      k.slab([at(base,a,-.395*sign),at(base,a,0,.493),
        at(base,a,1.434*sign),at(base,a,0,-.493)],y+.031,.011,H.brass);
    }
    for(let j=0;j<5;j++){
      const t=3.64+j*(L-7.28)/4,high=j===0||j===4;
      const pin=pt(t,s*(b.w+1.31)),foot=pt(t,s*(b.w-.176));
      k.bar(foot,pin,1.55,y-.861,.717,H.stone);
      rod(k,foot,pin,y-1.378,y-.61,.529,H.bronze,.87);
      k.drum(pin,.819,y-.856,.874,H.pale,8,.967,a);
      k.drum(pin,.974,y,.201,H.marble,8,.895,a);
      const h=high?3.904:1.948,r=high?1.027:.721;
      turn(k,pin,y,[[.194,.702,H.brass],[.364,.733,H.pale],[.566,.517,H.marble],
        [h-.584,.312,H.bronze],[h-.382,.486,H.brass],[h-.28,.491,H.bronze],
        [h-.089,.336,H.brass],[h,.292]],10,a);
      k.record(pin,1.036,1.036,y+.194,h-.194,a,H.marble,'shaft');
      k.drum(pin,.297,y+h-.115,.271,H.brass,10,.181,a);
      sun(k,pin,a+Math.PI/2,y+h+r,r);
    }
  }
}

export const rooms={
  'pawn-threshold':threshold,'collateral-hall':collateral,'interest-arcade':interest,
  'pledge-vault':cage,'foreclosure-walk':foreclosure,'debt-antechamber':debt,
  'borrower-rotunda':rotunda,'forfeit-terrace':forfeit,
};
export const roads={
  'p-pawn-coll':aisle,'p-fore-rotunda':westStair,
  'p-rotunda-forf':noonBridge,
  'p-int-fore'(k,b) {
    const {pt,L,y,a}=roadFrame(b);
    for(const s of sides) {
      const q=pt(.46*L,s*(b.w+1.11));
      k.box(q,2.18,2.48,y-1.07,1.05,H.iron,a);
      rod(k,q,pt(.46*L),y-.71,y-.71,.53,H.brass);
      weight(k,q,y-.77,6.56,1.37,a);
    }
  },
  'p-coll-fore'(k,b) {
    westStair(k,b);
    const {pt,a,L,h:y}=roadFrame(b);
    for(const t of [.67,.84]) {
      const q=pt(t*L);
      k.box(q,3.54,2*b.w+7,y-1.62,1.6,H.stone,a);
      const half=b.w+1.9;
      portal(k,q,2*half,13.86,2.63,a+Math.PI/2,y,1.79);
      k.fit?.openings.push({what:'Collateral stair '+t,a:b.A,b:b.C,
        left:pt(t*L,-half),right:pt(t*L,half)});
    }
  },
};

export function beyond(k) {
  // Two portals at the far edge of the dome. Its glazed bays meet
  // open sky here, well beyond the orbit of the suspended weights.
  for(const s of sides) {
    const q=[16+s*55.6,-163.74],a=rad(s*28);
    k.fit?.decks.push({P:box2(q,20,20),y:8});
    k.drum(q,4.2,-27,26,H.slate,8,14);
    k.drum(q,14,-1,9,H.stone,10,17.92);
    k.drum(q,17.99,8,.7,H.pale,12);
    outcrop(k,q,Array.from({length:10},(_,j)=>polar(q,17.91,j*36)),7.54,25);
    arch(k,q,16.45,24.5,6.66,a,8.65,3.6);
    // The two ruined clock portals follow the same line as the
    // wings of the fan. Both have deep, open side galleries.
    for(const t of sides){
      const end=at(q,a,t*15.4),root=at(q,a,t*8.21);
      pier(k,end,8.68,14.73,2.98,4.94,a);
      lintel(k,root,end,24.42,1.51,4.75);
      const v=at(q,a,t*15.4,6.1);
      rod(k,end,v,18.3,15.8,.91,H.bronze);
      pendant(k,v,15.9,5.1,1.13,a);
    }
    k.box(q,12.1,5.13,30.38,9.08,H.pale,a);
    k.box(q,12.76,5.78,39.33,.58,H.marble,a);
    for(const u of sides) {
      pier(k,at(q,a,u*11.82),8.49,20.33,3.9,5.45,a);
      wheel(k,at(q,a,u*11.71),28.57,4.71,a,24,H.bronze);
    }
    hoop(k,at(q,a,0,3.34),33.13,6.07,1.34,2.33,H.bronze,a);
    clock(k,at(q,a,0,4.85),33.13,5.89,a);
    rod(k,q,q,28.63,32.24,.38,H.brass);
    weight(k,q,28.63,10.76,2.04,a);
  }
}
