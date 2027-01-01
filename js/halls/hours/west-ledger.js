// The counting house. The little drawer grid is the repeated unit of
// scale, from the ground floor wickets up to the clocks over the court.
import { countingHouse, mezzanine, assayWalk } from './west-cloister.js';
import { barrel, dais, undercroft, bellBridge, retable } from './west-counting.js';
import { archive, receiptsDesk, registerArc, testWeights } from './west-register.js';
import { scales } from './west-scales.js';
import { pendant } from './metalwork.js';
import { H, at, angle, len, box2, polar, rad, solid, rod, column, hoop, arch, wheel,
  weight, clock, armillary, motion, turn } from './kit.js';
import { sides, line, curve, arcade, pier, rose, lintel, rail, roadFrame, globe, seal } from './west-arcades.js';

export { archive };

// The backs of the stacks face the two stair approaches. Rise in two
// long marble panels, sharing the level of the drawer galleries.
function returns(k,p,a,w,d,upper) {
  const back=at(p,a,0,-d/2);
  for(const s of sides) {
    const q=at(back,a,s*w*.225);
    for(const [i,c] of [H.seam,H.pale,H.stone].entries()){
      const r=w*.192-.141*i,b=1.129+i*.163,t=upper-.679-i*.222;
      const arch=[[-r,b],[r,b],[r,t-2.983],[.87*r,t-1.563],[.45*r,t-.653],
        [0,t],[-.45*r,t-.653],[-.87*r,t-1.563],[-r,t-2.983]];
      k.section(q,a,arch,.097+.087*i,c);
    }
    k.box(q,2.82,.337,upper-3.841,.146,H.bronze,a);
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
  if(k.part.id==='balance-court'){
    returns(k,p,a,w,d,upper);
    for(const s of sides){
      const q=pt(s*(w/2+.18)),dir=a-s*Math.PI/2;
      clock(k,q,y+upper+.407*w,d*.369,dir);
      for(const j of [0,1]){
        const low=y+1.14+D*j;
        archive(k,q,dir,low,d-1.02,D-.35,5,Math.round(D/.97));
        k.box(at(q,dir,0,.086),d-.72,.44,low-.29,.184,H.brass,dir);
      }
      for(const x of sides)k.box(at(q,dir,x*(d/2-.175)),.36,.45,.57,upper-.72,H.pale,dir);
    }
  }
  for(let j=-2;j<=2;j++) {
    const q=pt(j*w*.17,face);
    const r=w*.061,b=y+h+.111;
    k.section(q,a,[[-r,b],[r,b],[r,b+.587],[.75*r,b+.797],[0,b+.95],
      [-.75*r,b+.797],[-r,b+.587]],.128,H.shade);
    k.box(q,.046,.217,b,.881,H.brass,a);
    k.box(pt(j*w*.17),w*.119,d,y+h+.15,.92,H.pale,a);
  }
  k.box(p,w+.32,d+.3,y+h+1.04,.37,H.marble,a);
  turn(k,p,y+h,[[1.366,w*.381,H.bronze],[1.527,w*.389,H.brass],[1.637,w*.354,H.iron],
    [2.369,w*.275,H.bronze],[2.491,w*.284,H.brass],[2.894,w*.197,H.bronze],
    [2.965,w*.176,H.brass],[3.051,.262]],8,a);
  k.record(p,w*.778,w*.778,y+h+1.366,1.685,a,H.bronze,'roof');
  k.drum(p,.43,y+h+2.74,1.27,H.brass,6,.08,a);
}

// Crown and ferrule turn with each weight on its original suspension.
function counterpoise(k,p,h,drop,r,a) {
  weight(k,p,h,drop,r,a);
  const profile=(rows,n=12)=>turn(k,p,h-drop,rows.map(([b,w,c])=>[b*r,w*r,c]),n,a);
  profile([[.91,.369,H.bronze],[1.041,.307,H.brass],[1.168,.234,H.bronze],
    [1.204,.131,H.gold],[1.269,.143,H.brass],[1.308,.079]]);
  profile([[-.126,.989,H.bronze],[-.076,1.032,H.brass],[.076,1.032,H.gold],[.126,.989]],20);
  k.record(p,.738*r,.738*r,h-drop-1.292*r,.378*r,a,H.bronze,'ferrule');
  k.drum(p,.016*r,h-drop-1.301*r,.013*r,H.brass,6,.024*r,a);
  profile([[-1.292,.016,H.brass],[-1.118,.165,H.bronze],[-1.036,.122,H.gold],[-.914,.369]]);
}

function wicket(k,p,a) {
  const pt=(u,v=0)=>at(p,a,u,v);
  k.box(p,8.41,2.93,0,1.22,H.slate,a);
  k.box(p,8.63,3.1,1.2,.17,H.bronze,a);
  solid(k,p,8.67,3.21,a);
  receiptsDesk(k,p,a);
  registerArc(k,at(p,a,0,1.573),a,4.114);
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
    // Raise the clock face above the transverse gallery landing.
    tower(k,[centre,112+s*15.12],a,18.51,5.69);
    for(const x of [centre-1.5*bay,centre+1.5*bay]) {
      const q=[x,112+16.63*s];
      pier(k,q,0,7.61,8.75,1.86,a);
      archive(k,at(q,a,0,.98),a,.87,7.42,5.49,8,7);
    }
  }
  countingHouse(k,centre,112,bay,counterpoise);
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
    const spring=lintel(k,p,q,24.39,2.8,4.02,H.pale);
    rail(k,p,q,24.4,1.06);
    // The four bearings sit off the crown. Tie each one to the
    // intrados while keeping the two weights at the same height.
    const r=24.39-1.62-spring;
    const anchor=spring+Math.sqrt(r*r-100);
    for(const s of sides){
      const v=[x,z+s*10];
      k.drum(v,.172,18.22,anchor-18.22+.26,H.iron,10);
      k.drum(v,.279,18.47,.118,H.brass,12,.221);
      k.drum(v,.212,18.588,.174,H.bronze,12);
      weight(k,v,18.22,7.7,1.57,Math.PI/2);
    }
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
    archive(k,at(q,a,0,.67),a,.85,len(u,v)-.48,5.94,6,8,i%3===1?i%6:-1);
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
    // Receiving, weighing and stamping each occupy one bay.
    if(i===1)scales(k,at(p,0,0,-.51),0,.478,1.48);
    if(i===2)scales(k,at(p,0,-1.619,-.511),0,.311,1.48);
    testWeights(k,p,i);
    registerArc(k,at(p,0,0,2.071),0,4.428);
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
  assayWalk(k,row);
  // The two assay pans and the short divisions of their beam are
  // visible at playing height even with the gallery behind the camera.
  const centre=[34,108];
  for(const s of sides){
    const pan=at(centre,0,s*5.643);
    for(const [r,w,col] of [[3.46,.176,H.bronze],[3.1,.315,H.brass],[2.63,.091,H.bronze]])
      k.ring(pan,r,w,.027,.006,col,0,360,48);
    for(let i=-2;i<=2;i++)k.box(at(centre,0,s*(5.643+i*.638)),.096,1.58-.367*Math.abs(i),.032,.005,H.bronze);
    k.bar(centre,at(centre,0,s*2.216),.384,.027,.006,H.bronze);
    for(let j=0;j<4;j++)k.box(at(centre,0,s*(1.119+.239*j)),.064,.697,.033,.006,H.gold);
  }
  k.drum(centre,1.01,.029,.007,H.bronze,4);
  k.drum(centre,.751,.036,.006,H.brass,4);
  k.drum(centre,.538,.042,.006,H.dark,4);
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
  const row=line([-79.26,-12.31],[-58.36,-12.31],3);
  arcade(k,row,9.07,.78);
  mezzanine(k,row);
  const niche=[(row[2][0]+row[3][0])/2,row[2][1]];
  globe(k,niche,1.89,1.17);
  // Seat the pedestal across the final arch. Nothing projects into
  // the sightline down the balance stairs from either approach.
  k.box(niche,5.53,3.44,0,.416,H.stone);
  k.box(niche,5.64,3.47,.415,.19,H.marble);
  solid(k,niche,5.64,3.47);
  rose(k,[-65,4],7.91,8,0);
}

function stairhead(k) {
  // Both end footings sit fully on the octagon, clear of the chamfers.
  const x=129,a=Math.PI/2;
  const points=line([x,-4],[x,20],3);
  arcade(k,points,14.6,1.16,3.1);
  for(let i=0;i<3;i++) {
    const p=[x,(points[i][1]+points[i+1][1])/2];
    registerArc(k,p,a,3.796);
    motion(k,p,12.8,a,'swing',1.36,()=>counterpoise(k,p,12.8,5,1.21,a),i*Math.PI);
  }
  // Centre the main gate on the flight to the balance court.
  const flight=k.c.lay.road('p-loft-balance'),frame=roadFrame(flight);
  const gate=frame.pt(-7.2),axis=frame.a+Math.PI/2,half=flight.w+2.5;
  arch(k,gate,2*half,14,1.86,axis,0,1.96);
  k.fit?.openings.push({what:'Balance stair',a:frame.pt(-10),b:flight.C,
    left:at(gate,axis,-half),right:at(gate,axis,half)});
  // A fixed indicator on the sector points through the stair gate.
  const base=[112,8],deg=axis*180/Math.PI;
  const mark=(radius,offset=0)=>polar(base,radius,deg+offset);
  for(const [r,w,y,c] of [[9.72,.219,.026,H.bronze],[9.43,.103,.027,H.brass],
    [7.62,.149,.03,H.bronze],[7.39,.072,.029,H.brass]])
    k.ring(base,r,w,y,.006,c,deg-123,deg+123,72);
  for(let j=-20;j<=20;j++){
    const a=j*6;
    k.bar(mark(j%5?8.82:7.71,a),mark(9.29,a),j%5?.078:.194,.032,.009,j%5?H.bronze:H.brass);
    if(!(j%5))k.drum(mark(7.097,a),.203,.035,.007,H.brass,10);
  }
  for(const s of sides){
    const point=(v,w)=>at(base,axis,s*v,-w);
    k.slab([point(0,10.841),point(.866,4.94),point(.29,3.91),point(0,4.64)],.044,.008,s<0?H.brass:H.bronze);
    k.bar(point(.174,-3.841),point(.261,5.74),.163,.03,.012,H.bronze);
  }
  for(const [r,y,col] of [[1.47,.033,H.bronze],[1.302,.039,H.brass],[.942,.045,H.dark],[.413,.051,H.gold]])
    k.drum(base,r,y,.006,col,36);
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
    archive(k,[x,Z+.711],0,1.73,4.96,4.67,6,7,j===1?4:-1);
    const q=[x-2.8,Z],v=[x+2.8,Z];
    lintel(k,q,v,13,1.01,1.38);
  }
  for(const x of [23.6,29.2,34.8,40.4]) {
    for(const [b,h,w,c] of [[1.15,.68,1.15,H.pale],[1.83,8.1,.9,H.marble],
      [9.93,.26,1.21,H.brass],[10.19,2.13,.98,H.pale]])
      k.box([x,Z],w,1.42,b,h,c);
  }
  retable(k,32,Z);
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
  scales(k,p,0,1.36,2.18);
  for(const s of sides)clock(k,at(p,0,0,1.16*s),4.13,1.11,s<0?Math.PI:0);
  k.drum(p,1.26,4.92,.21,H.gold,16);
  // An open brass lyre, springing from the crown of the clock, joins
  // the shaft just below the knife-edge of the beam.
  for(const s of sides) {
    const pts=[[.92,5.07],[1.77,5.86],[2.018,6.758],[1.85,7.3],[1.091,8.36],[.71,9.27]];
    for(let i=1;i<pts.length;i++){
      const [u,h]=pts[i-1],[v,y]=pts[i];
      rod(k,at(p,0,s*u),at(p,0,s*v),h,y,.224,H.brass,.368);
    }
    hoop(k,at(p,0,s*1.448),6.621,.553,.179,.33,H.gold,0,0,360,20);
  }
  for(const [y,r,c] of [[9.214,.884,H.gold],[9.454,.976,H.bronze],[9.719,.846,H.gold]])
    k.drum(p,r,y,.263,c,16,r-.081);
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
      motion(k,v,h-1.87,a,'swing',1.2,()=>counterpoise(k,v,h-1.87,6.25,1.36,a));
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
  // Hang the spindle from the rear of the arch so the spokes do not
  // pass through the support when the audit wheel turns.
  const pin=at(q,0,0,-1.18);
  k.box(pin,1.43,1.328,13.38,.577,H.stone);
  k.box(pin,1.13,1.217,13.209,.179,H.brass);
  rod(k,pin,pin,8.51,13.89,.41,H.bronze);
  rod(k,pin,at(q,0,0,.49),8.51,8.51,.43,H.iron);
  hoop(k,pin,8.51,.661,.45,.68,H.brass,0,0,360,20);
  motion(k,q,8.51,0,'spin',-.17,()=>wheel(k,q,8.51,3.69,0,24,H.bronze));
  tower(k,[125.6,-168.7],-Math.PI/2,15.46,5.87);
  for(const i of [0,2]){
    const v=[(points[i][0]+points[i+1][0])/2,points[i][1]];
    k.box(v,9.08,1.54,0,7.16,H.stone);
    archive(k,[v[0],v[1]+.83],0,.65,8.51,6.05,9,8);
    solid(k,v,9.08,1.91);
    registerArc(k,at(v,0,0,.963),0,4.281);
  }
  const p=[159.4,-158.55];
  wicket(k,p,Math.PI/2);
  // The last impression of the ledger seal echoes the 24-tooth
  // audit wheel above. Leave the approach clear on the south side.
  const stamp=[142,-162];
  k.ring(stamp,7.831,1.13,.018,.005,H.slate,0,360,72);
  k.ring(stamp,7.921,.164,.024,.005,H.brass,0,360,72);
  for(let i=0;i<24;i++)k.box(polar(stamp,7.246,15*i),.098,.641,.024,.006,H.brass,rad(15*i));
  seal(k,stamp,6.63,24);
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
