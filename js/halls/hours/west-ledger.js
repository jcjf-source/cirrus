// The counting house. The little drawer grid is the repeated unit of
// scale, from the ground floor wickets up to the clocks over the court.
import { barrel, dais, undercroft, bellBridge, finial } from './west-counting.js';
import { pendant } from './metalwork.js';
import { H, at, angle, len, box2, polar, rad, solid, rod, column, hoop, arch, wheel,
  weight, clock, armillary, motion, orb } from './kit.js';
import { sides, line, curve, arcade, pier, rose, lintel, rail, roadFrame, globe, seal } from './west-arcades.js';

// Inset rectangular fronts and brass pulls, mounted on a single solid
// oak carcase. The small fittings use two visible triangles apiece.
export function archive(k,p,a,y,w,h,cols=5,rows=7) {
  const front=at(p,a,0,.139);
  k.box(p,w,.28,y,h,H.ink,a);
  for(const s of sides) {
    k.box(at(p,a,s*(w/2-.089),.1),.171,.22,y,h,H.bronze,a);
    k.box(at(p,a,0,.13),w,.16,y+h*(s+1)/2-.072,.144,H.brass,a);
  }
  const W=(w-.36)/cols,D=(h-.18)/rows;
  function tile(x,b,width,height,v,color) {
    const pt=(u,z)=>{
      const [X,Z]=at(front,a,x+u,v);
      return [X,k.y+b+z,Z];
    };
    k.batch.face([pt(-width/2,0),pt(width/2,0),pt(width/2,height),pt(-width/2,height)],color);
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=W*(i-(cols-1)/2),b=y+j*D+.12;
    tile(x,b,W*.92,D*.88,.011,(i+j*3)%7===3?H.bronze:H.iron);
    tile(x,b+D*.37,W*.38,D*.155,.021,(j*2+i)%5?H.brass:H.white);
  }
}

// One or two banks of drawers, a clock chamber and an open lantern.
function tower(k,p,a,h=22,w=6.6,y=0) {
  const d=w*.82,pt=(x,v=0)=>at(p,a,x,v);
  const face=d/2;
  const upper=h-w*.91;
  k.box(p,w,d,y,h,H.stone,a);
  if(!y)solid(k,p,w+.82,d+.91,a);
  for(const [t,v,c] of [[0,.69,H.pale],[.69,.22,H.bronze],[upper-.49,.53,H.marble],
    [upper+.04,.21,H.brass],[h-.76,.25,H.bronze],[h-.51,.65,H.white]])
    k.box(p,w+.79,d+.85,y+t,v,c,a);
  for(const s of sides) {
    k.box(pt(s*(w/2-.3),face),.56,.73,y+.83,h-1.6,H.marble,a);
    k.box(pt(s*(w/2-.3),face),.78,.8,y+upper-.51,.73,H.brass,a);
    k.box(pt(s*w/2),.26,d*.61,y+1.22,h-2.76,H.seam,a);
  }
  const banks=h>19?2:1,D=(upper-1.76)/banks;
  for(let i=0;i<banks;i++){
    const low=y+1.14+D*i;
    archive(k,pt(0,face+.05),a,low,w-1.62,D-.28,6,Math.round(D/.97));
    if(i)k.box(pt(0,face+.09),w-.58,.76,low-.31,.26,H.brass,a);
  }
  clock(k,pt(0,face+.23),y+upper+.407*w,w*.343,a);
  // Approaching from either stair, the player sees the returns of
  // the stacks long before the faces looking into the court.
  if(k.part.id==='balance-court')for(const s of sides){
    const q=pt(s*(w/2+.18)),turn=a-s*Math.PI/2;
    clock(k,q,y+upper+.407*w,d*.369,turn);
    for(const j of [0,1]){
      const low=y+1.14+D*j;
      archive(k,q,turn,low,d-1.02,D-.35,5,Math.round(D/.97));
      k.box(at(q,turn,0,.086),d-.72,.44,low-.29,.184,H.brass,turn);
    }
    for(const x of sides)k.box(at(q,turn,x*(d/2-.175)),.36,.45,.57,upper-.72,H.pale,turn);
  }
  for(let j=-2;j<=2;j++) {
    const q=pt(j*w*.17,face);
    k.box(q,w*.117,.085,y+h+.09,.91,H.shade,a);
    k.box(pt(j*w*.17),w*.119,d,y+h+.15,.92,H.pale,a);
  }
  k.box(p,w+.32,d+.3,y+h+1.04,.37,H.marble,a);
  k.drum(p,w*.374,y+h+1.35,1.65,H.bronze,8,w*.21,a);
  k.drum(p,.43,y+h+2.74,1.27,H.brass,6,.08,a);
}

// A full set of scales. A small negative pitch tips both articulated
// ends of the 14 m beam. The pans remain level under their three stays.
function scales(k,p,a=0,s=1,y=0) {
  const pt=(x=0,z=0)=>at(p,a,x*s,z*s),height=t=>y+t*s;
  if(s>=.8)finial(k,p,a,s,y);
  const base=[[2.33,0,.41,H.slate],[2.18,.41,.29,H.brass],[1.71,.7,.74,H.bronze],
    [1.61,1.44,.33,H.brass],[.89,1.77,5.84,H.iron],[1.05,7.58,.34,H.brass],
    [.55,7.89,2.92,H.bronze],[.68,10.71,.26,H.brass]];
  for(const [w,b,h,c] of base)k.box(p,w*s,w*s,height(b),h*s,c,a);
  for(const sign of sides) {
    k.box(pt(sign*.58),.17*s,1.14*s,height(1.81),5.82*s,H.brass,a);
    const pin=pt(sign*6.91),top=height(8.68-sign*.42);
    const arm=[[.46,8.59],[2.48,8.72],[4.88,8.27],[6.93,8.47],
      [6.81,8.87],[4.88,9.05],[2.54,9.56],[.39,9.61]];
    k.section(p,a,arm.map(([x,h])=>[x*sign*s,height(h-sign*x*.061)]),.48*s,H.bronze);
    rod(k,pt(.65*sign,.238),pt(sign*6.8,.238),height(9.25),top,.107*s,H.brass);
    orb(k,pin,top,.35*s,a,H.brass);
    const cup=top-5.15*s;
    // The three stays share a single hanging ring. Keep the pans level
    // under the sloping beam, including their mitred bronze rims.
    for(let j=0;j<3;j++){
      const q=polar(pin,1.69*s,a*180/Math.PI+120*j);
      rod(k,pin,q,top-(s>=.8?1.06*s:0),cup,.086*s,H.bronze);
      if(s>=.8)orb(k,q,cup+.09*s,.109*s,a,H.gold);
    }
    k.drum(pin,.52*s,cup-.69*s,.65*s,H.bronze,16,1.79*s);
    k.drum(pin,1.83*s,cup-.07*s,.16*s,H.brass,16);
    k.drum(pin,1.59*s,cup+.072*s,.065*s,H.iron,16);
    if(s>=.8){
      k.drum(pin,1.27*s,cup-.29*s,.119*s,H.gold,16,1.56*s);
      k.drum(pin,.48*s,cup-.96*s,.28*s,H.brass,12,.54*s);
      k.ring(pin,1.53*s,.12*s,cup+.135*s,.035*s,H.gold,0,360,24);
    }
  }
  hoop(k,p,height(9.08),1.09*s,.23*s,.78*s,H.brass,a,0,360,24);
  orb(k,pt(0,.38),height(9.07),.71*s,a,H.bronze);
  k.drum(p,.42*s,height(10.97),.86*s,H.brass,8,.031*s);
}

function wicket(k,p,a) {
  const pt=(u,v=0)=>at(p,a,u,v);
  k.box(p,8.41,2.93,0,1.22,H.slate,a);
  k.box(p,8.63,3.1,1.2,.17,H.bronze,a);
  solid(k,p,8.67,3.21,a);
  for(let i=-6;i<=6;i++) {
    const side=i===6||i===-6,low=side?1.27:Math.abs(i)<2?2.42:1.37;
    const q=pt(i*.62);
    k.drum(q,side?.19:.066,low,4.28-low,H.brass,8);
  }
  for(const y of [2.42,4.17])k.box(p,7.63,.27,y,.18,H.brass,a);
  for(const s of sides)archive(k,pt(2.39*s,1.39),a,.17,3.01,.91,4,2);
}

function teller(k) {
  // The transverse bearings land on opposite shafts. Counter pairs
  // stand one bay either side of the central clock and winding wheel.
  const {x:centre}=k.part,bay=8.5;
  for(const s of sides) {
    const a=s<0?0:Math.PI,z=112+s*13.54;
    for(const x of [centre-bay,centre+bay])wicket(k,[x,112+s*9.64],a);
    arcade(k,line([centre-2*bay,z],[centre+2*bay,z],4),13.1,.89,2.69);
    tower(k,[centre,112+s*15.12],a,13.42,5.69);
    for(const x of [centre-1.5*bay,centre+1.5*bay]) {
      const q=[x,112+16.63*s];
      pier(k,q,0,7.61,8.75,1.86,a);
      archive(k,at(q,a,0,.98),a,.87,7.42,5.49,8,7);
    }
  }
  for(const x of [centre-2*bay,centre,centre+2*bay]) {
    const v=[x,112];
    k.box(v,1.47,28.47,12.48,1.29,H.pale);
    wheel(k,v,12.82,2.83,Math.PI/2,20,H.bronze);
    weight(k,v,12.18,5.11,1.05,Math.PI/2);
  }
  rose(k,[-182,112],5.64,8);
}

function aisle(k) {
  // The vaults and their floor medallions share the tower grid.
  // Leave out one north cabinet to admit the mezzanine flight.
  const {x:centre,z}=k.part,north=z-17.6,south=z+17.6;
  for(const x of [centre-23,centre+23]) {
    const p=[x,north],q=[x,south];
    tower(k,p,0,22.4,8.02);
    tower(k,q,Math.PI,22.4,8.02);
    rose(k,[x,z],6.62);
    lintel(k,p,q,24.39,2.8,4.02,H.pale);
    rail(k,p,q,24.4,1.06);
    for(const s of sides)weight(k,[x,z+s*10],18.22,7.7,1.57,Math.PI/2);
  }
  barrel(k,[centre,z]);
  tower(k,[centre-12.8,north],0,17.4,8.02);
  tower(k,[centre-2.6,north],0,21.42,8.02);
  const p=[centre,137.5],left=[centre-10.24,south],right=[centre+10.24,south];
  for(const q of [left,right])tower(k,q,Math.PI,17.81,8.02);
  lintel(k,left,right,16.5,1.9,5.6);
  const vault=k.c.lay.road('p-drawer-vault');
  k.fit?.openings.push({what:'Drawer aisle vault',a:[centre,z],b:vault.C,left,right});
  k.box(p,12.77,3.56,5.58,10.73,H.slate);
  archive(k,[-86,135.63],Math.PI,5.71,11.56,9.93,12,11);
  k.box(p,13.14,4.21,5.35,.31,H.brass);
  rose(k,[-86,118],9.42);
}

function unclaimed(k) {
  const p=[-86,182];
  const points=curve(p,11.74,26,334,10);
  for(let i=1;i<points.length;i++){
    const u=points[i-1],v=points[i],a=angle(u,v),q=at(u,a,len(u,v)/2);
    pier(k,q,0,7.97,len(u,v)+.23,1.17,a);
    archive(k,at(q,a,0,.67),a,.85,len(u,v)-.48,5.94,6,8);
    k.box(q,len(u,v)+.33,1.49,7.92,.77,H.marble,a);
  }
  k.ring(p,12.23,3.81,8.57,.59,H.stone,0,360,36);
  k.ring(p,8.64,.61,8.96,.34,H.brass,0,360,36);
  for(const s of sides) {
    const q=[-86+s*5.33,185.42];
    pier(k,q,0,3.55,1.91,1.88);
    weight(k,q,6.51,1.91,1);
    rod(k,q,[-86+s*8.93,185.42],6.34,8.93,.36,H.bronze);
  }
  scales(k,[-86,189.43],Math.PI,.55);
  solid(k,[-86,189.43],1.49,1.51);
  for(const s of sides)solid(k,[-86+3.8*s,189.43],2.1,2.1);
  rose(k,[-86,185.67],3.65,8,20);
}

function assay(k) {
  const row=line([6.86,88.38],[46.6,88.38],4);
  arcade(k,row,15.6,1.03,2.13);
  for(let i=0;i<3;i++) {
    const x=(row[i][0]+row[i+1][0])/2;
    const p=[x,92.11];
    k.box(p,9.41,3.84,0,1.14,H.stone);
    k.box(p,9.67,4.13,1.11,.37,H.marble);
    solid(k,p,9.71,4.14);
    scales(k,p,0,.445,1.48);
    k.box([x,row[i][1]],.62,9.31,14.69,.99,H.bronze);
    const v=[x,84.16];
    pendant(k,v,15.24,7.33,1.27);
  }
  for(const s of sides) {
    const q=[34+s*20.5,124.13];
    pier(k,q,0,4.18,5.17,2.46,Math.PI);
    archive(k,[q[0],122.85],Math.PI,.67,4.84,2.62,6,4);
  }
  // Archive wall behind the weighing tables. A clear opening beyond
  // the last arch looks straight down the counterweight gallery.
  for(const [j,v] of row.entries()){
    k.box(v,1.88,2.46,15.57,5.34,H.pale);
    if(!j)continue;
    const q=row[j-1],x=(q[0]+v[0])/2;
    k.box([x,v[1]],9.88,1.79,15.64,5.15,H.stone);
    archive(k,[x,v[1]+.94],0,15.97,7.86,4.47,9,6);
    k.bar(q,v,2.73,20.78,.46,H.marble);
    if(j<4){
      k.box([x,v[1]-.62],8.4,1.42,0,9.65,H.stone);
      archive(k,[x,v[1]+.13],0,.66,8.18,8.4,8,10);
      solid(k,[x,v[1]-.62],8.42,1.86);
    }
  }
  rose(k,[34,108],9.13,12,15);
  globe(k,[60.13,110.24],2.81,2.59);
}

function balcony(k) {
  tower(k,[-84.9,-7.92],-Math.PI/2,23.16,6.64);
  tower(k,[-84.9,15.63],-Math.PI/2,23.16,6.64);
  lintel(k,[-84.9,-7.92],[-84.9,15.63],21.54,2.62,4.42);
  pendant(k,[-84.9,3.855],20.1,12.46,1.87,Math.PI/2);
  for(const s of sides) {
    const p=[-64+s*15.1,18.98],a=Math.PI;
    wicket(k,p,a);
    hoop(k,p,4.33,3.8,.38,.72,H.brass,a,-90,90,18);
  }
  arcade(k,line([-79.26,-12.31],[-58.36,-12.31],3),9.07,.78);
  globe(k,[-50.31,-9.39],2.06,1.41);
  rose(k,[-65,4],7.91,8,0);
}

function stairhead(k) {
  // Both end footings sit fully on the octagon, clear of the chamfers.
  const x=129,a=Math.PI/2;
  const points=line([x,-4],[x,20],3);
  arcade(k,points,14.6,1.16,3.1);
  for(let i=0;i<3;i++) {
    const p=[x,(points[i][1]+points[i+1][1])/2];
    motion(k,p,12.8,a,'swing',1.36,()=>weight(k,p,12.8,5,1.21,a),i*Math.PI);
  }
  // Centre the main gate on the flight to the balance court.
  const flight=k.c.lay.road('p-loft-balance'),frame=roadFrame(flight);
  const gate=frame.pt(-7.2),axis=frame.a+Math.PI/2,half=flight.w+2.5;
  arch(k,gate,2*half,14,1.86,axis,0,1.96);
  k.fit?.openings.push({what:'Balance stair',a:frame.pt(-10),b:flight.C,
    left:at(gate,axis,-half),right:at(gate,axis,half)});
  rose(k,[112,8],10.41,8,0);
  globe(k,[116.51,23.84],2.31,1.68);
}

// Match the instrument elevation in the ledger drawing. The 18 m wide
// terrace frontage is set back from the altar instead of occupying it.
function balances(k) {
  const p=[32,-133];
  k.box(p,18,6,0,.87,H.stone);
  k.box(p,17.86,5.93,.86,.29,H.marble);
  for(let i=0;i<4;i++) {
    k.box([32,-130.19-.28*i],7.37,.32,0,.29*(1+i),H.pale);
    k.box([32,-130.08-.28*i],7.41,.118,.194+.29*i,.11,H.white);
  }
  const Z=-135.27;
  for(let j=0;j<3;j++){
    const x=26.4+5.6*j,p=[x,Z];
    k.box(p,5.7,1.36,1.15,5.41,H.stone);
    k.box([x,Z-.51],5.47,.19,6.51,.46,H.shade);
    archive(k,[x,Z+.711],0,1.73,4.96,4.67,6,7);
    const q=[x-2.8,Z],v=[x+2.8,Z];
    lintel(k,q,v,13,1.01,1.38);
    if(j===1)wheel(k,[x,Z],9.42,2.31,0,19,H.bronze);
  }
  for(const x of [23.6,29.2,34.8,40.4]) {
    for(const [b,h,w,c] of [[1.15,.68,1.15,H.pale],[1.83,8.1,.9,H.marble],
      [9.93,.26,1.21,H.brass],[10.19,2.13,.98,H.pale]])
      k.box([x,Z],w,1.42,b,h,c);
  }
  scales(k,[32,-132.39],0,1,1.15);
}

function altar(k,p) {
  for(const [r,b,h,c,R=r] of [[1.745,0,.22,H.slate],[1.59,.22,.22,H.marble,1.43],
    [1.31,.44,.23,H.brass],[1.08,.67,.62,H.iron,1.19],[1.27,1.29,.21,H.bronze],
    [1.42,1.5,.13,H.brass],[1.26,1.63,.07,H.shade]])
    k.drum(p,r,b,h,c,16,R);
  for(const j of [0,1,2,3])k.box(p,.108,2.21,1.69,.09,H.gold,rad(j*45));
  k.ring(p,1.24,.18,1.69,.09,H.brass,0,360,24);
  k.drum(p,.27,1.78,.25,H.gold,8,.179);
  // The exact elevation still stands in its three ledger bays to the
  // north. This balance shares the 3.5 m altar foot. Its lower pan
  // clears a jump anywhere in the annular approach.
  k.drum(p,1.47,1.79,.39,H.bronze,16,1.39);
  for(const [b,r,c] of [[.21,1.76,H.marble],[.48,1.68,H.bronze],[.75,1.56,H.pale],
    [1.02,1.47,H.brass],[1.29,1.41,H.stone]]){
    k.drum(p,r,b,.265,c,12,r-.032);
  }
  scales(k,p,0,.91,2.18);
  for(const s of sides)clock(k,at(p,0,0,1.1*s),4.13,1.11,s<0?Math.PI:0);
  k.drum(p,.91,3.56,1.36,H.bronze,16,1.13);
  k.drum(p,1.26,4.92,.21,H.brass,16);
}

function court(k) {
  const p=[32,-106];
  balances(k);altar(k,p);dais(k,p);undercroft(k,p);
  // The audit bridge bisects its tower pair and passes directly
  // beneath the pendulum. The other bays follow the curving wall.
  const exit=k.c.lay.road('p-balance-audit'),bearing=90+angle(exit.A,exit.C)*180/Math.PI;
  // Seat the deeper west stacks on a tighter, evenly spaced arc.
  const positions=[[-110,25.1],[-83,34.9],[-56,31.7],[-29,24.4],
    [26.5,24.7],[bearing-20,34.4],[bearing+20,36.9],[112,23.7]];
  const towers=positions.map(([d,h],i)=>{
    const v=polar(p,i<4?29.1:29.78,d);
    tower(k,v,rad(d),h,i>=4&&i<=6?6.36:7.42);
    return v;
  });
  k.fit?.openings.push({what:'Audit bridge',a:p,b:exit.C,left:towers[5],right:towers[6]});
  for(const [i,h] of [[0,14.6],[1,16.77],[2,13.42],[5,21.86],[6,14.68]]) {
    const l=towers[i],r=towers[i+1],a=angle(l,r);
    if(i===1||i===5)bellBridge(k,l,r,h);
    else lintel(k,l,r,h,2.84,2.31);
    rail(k,l,r,h+(i===1||i===5?.4:.06),1);
    const v=at(l,a,len(l,r)/2);
    if(i===1||i===5) {
      const y=h+4.94;
      k.drum(v,1.62,h+.31,.34,H.bronze,12);
      k.drum(v,.85,h+.61,.91,H.brass,12,.54);
      motion(k,v,y,a,'turn',.28,()=>armillary(k,v,y,3.8,a));
      motion(k,v,h-1.87,a,'swing',1.2,()=>weight(k,v,h-1.87,6.25,1.36,a));
    }
  }
  for(const [i,j] of [[3,0],[4,1]]){
    const v=towers[i],u=[j?40.4:23.6,-135.27];
    lintel(k,v,u,12.74,1.13,1.66);
    rail(k,v,u,12.8,1.16);
  }
}

function audit(k) {
  const points=line([125.6,-175.47],[158.89,-175.47],3);
  arcade(k,points,14.31,1.04,2.66);
  const q=[(points[1][0]+points[2][0])/2,points[1][1]];
  wheel(k,q,8.71,3.69,0,24,H.bronze);
  rod(k,q,q,8.71,13.89,.31,H.brass);
  tower(k,[125.6,-168.7],-Math.PI/2,15.46,5.87);
  for(const i of [0,2]){
    const v=[(points[i][0]+points[i+1][0])/2,points[i][1]];
    k.box(v,9.08,1.54,0,7.16,H.stone);
    archive(k,[v[0],v[1]+.83],0,.65,8.51,6.05,9,8);
    solid(k,v,9.08,1.91);
  }
  const p=[159.4,-158.55];
  wicket(k,p,Math.PI/2);
  rose(k,[142,-162],8.21);
}

function receipts(k,b) {
  const {pt,a,L,y}=roadFrame(b);
  const n=Math.max(1,Math.floor(L/7)),W=(L-1)/n;
  for(const s of sides) {
    const side=s*(b.w+1.36);
    k.bar(pt(0,side),pt(L,side),3.32,y-1.88,1.88,H.stone);
    for(let i=0;i<n;i++) {
      const m=(i+.5)*W+.5,q=pt(m,side);
      k.box(q,W,1.42,y,9.65,H.stone,a);
      archive(k,pt(m,side-s*.81),s>0?a+Math.PI:a,y+.73,W-.87,7.82,7,9);
      k.box(q,W+.09,1.91,y+9.54,.4,H.marble,a);
    }
  }
  for(let i=0;i<n;i+=2) {
    const q=pt((i+.5)*W+.5);
    k.box(q,1.44,b.w*2+4.13,y+9.14,.9,H.pale,a);
    weight(k,q,y+9.16,3.45,.68,a+Math.PI/2);
  }
}

function overlook(k,b) {
  const {pt,L,a,y}=roadFrame(b);
  for(const t of [.25,.67]) {
    const r=b.w+5.36,m=t*L;
    for(const s of sides) {
      const q=pt(m,s*r);
      tower(k,q,s>0?a+Math.PI:a,33.87,7.44,y-13.44);
      rod(k,q,pt(m),y-8.84,y-.93,1.65,H.stone,2.94);
    }
    const left=pt(m,-r),right=pt(m,r);
    lintel(k,left,right,y+17.66,2.57,2.65);
    k.fit?.openings.push({what:'Mezzanine bridge '+t,a:b.A,b:b.C,left,right});
    weight(k,pt(m),y+15.81,8.32,1.38,a+Math.PI/2);
  }
}

function counterweights(k,b) {
  const {pt,L,y,a}=roadFrame(b),n=Math.ceil((L-6)/9);
  for(const s of sides) {
    const row=line(pt(2,s*(b.w+1.36)),pt(L-2,s*(b.w+1.36)),n);
    k.bar(row[0],row.at(-1),3.31,y-2.31,2.31,H.stone);
    for(let i=1;i<=n;i++) {
      const spring=lintel(k,row[i-1],row[i],y+13.44,.77,1.79);
      if(i===1)column(k,row[0],spring-y,.77,y);
      column(k,row[i],spring-y,.77,y);
      if(i%2===(s+1)/2) {
        const v=at(row[i-1],a,len(row[i-1],row[i])/2);
        weight(k,v,y+11.86,6.87,1.12,a);
      }
    }
  }
}

export const rooms={
  'teller-vestibule':teller,'drawer-aisle':aisle,'unclaimed-vault':unclaimed,
  'assay-gallery':assay,'ledger-mezzanine':balcony,'weight-bridge-head':stairhead,
  'balance-court':court,'audit-balcony':audit,
};
export const roads={
  'p-tell-drawer':receipts,'p-mezz-loft':overlook,'p-assay-loft':counterweights,
};

export function beyond(k) {
  // Stacks on the far bank, visible between the clock towers. Leave a
  // stripe of bright sky immediately behind the tips of the beam.
  for(const s of sides) {
    const x=32+s*46.66;
    const l=[x,-175],r=[x+s*28,-166.46];
    for(const p of [l,r]) {
      k.fit?.decks.push({P:box2(p,15,15),y:0});
      k.drum(p,5.16,-27,23.2,H.base,9,9.62);
      k.drum(p,9.61,-3.8,3.8,H.pale,10);
      tower(k,p,rad(s*25),p===l?35:26,9);
    }
    lintel(k,l,r,26.67,3.79,4);
    lintel(k,l,r,10.88,4.21,3);
  }
}
