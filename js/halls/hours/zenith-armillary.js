// Meridian's bronze annuli. The ecliptic and spindle use the very same
// local frame as the hoops so the chase follows each face on the turn.
import { H, at, rad, hoop, orb, turn, rod, motion, armillary } from './kit.js';
import { both } from './east-frame.js';

function face(k,p,y,a,tilt=0) {
  const u=Math.cos(tilt),v=Math.sin(tilt);
  return (theta,r,d=0,t=0)=>{
    const c=Math.cos(theta),s=Math.sin(theta),h=r*c-t*s;
    const [x,z]=at(p,a,r*s+t*c,h*v+d*u);
    return [x,k.y+y+h*u-d*v,z];
  };
}

// Each row gives radius, distance out from the dial, and the metal
// between this arris and the next. The last row turns back into the bed.
function mould(k,point,rows,n=32,start=0,end=360) {
  const slice=i=>rows.map(([r,d])=>point(rad(start+(end-start)*i/n),r,d));
  let prev=slice(0);
  for(let i=1;i<=n;i++){
    const next=slice(i);
    for(let j=1;j<rows.length;j++)
      k.batch.face([prev[j-1],prev[j],next[j],next[j-1]],rows[j-1][2],1,'band');
    prev=next;
  }
}

function ray(k,point,t,base,tip,w,depth) {
  const nose=point(t,tip),l=point(t,base,0,-w),r=point(t,base,0,w);
  const front=point(t,base,depth),back=point(t,base,-depth);
  k.batch.face([l,front,nose],H.gold);
  k.batch.face([front,r,nose],H.brass);
  k.batch.face([r,back,nose],H.gold);
  k.batch.face([back,l,nose],H.brass);
  k.batch.face([l,back,r,front],H.bronze);
}

export function brooch(k,p,y,r,a=0,rays=0) {
  const point=face(k,p,y,a),n=r>1?24:16;
  const profile=[
    [.92,-.12,H.iron],[1,.02,H.brass],[.91,.16,H.bronze],[.76,.13,H.gold],
    [.685,.22,H.bronze],[.62,.195,H.brass],[.56,.32,H.gold],[.31,.42,H.gold],
  ];
  mould(k,point,profile.map(([u,v,col])=>[u*r,v*r,col]),n);
  k.batch.face(Array.from({length:n},(_,i)=>point(-i*2*Math.PI/n,r*.31,r*.42)),H.gold);
  for(let i=0;i<rays;i++)
    ray(k,point,rad(360*i/rays),r*.88,r*(i%2?1.15:1.45),r*.14,r*.13);
}

// A pair of chased cords woven over one another. The raised bead is
// triangular in section. Drop the arrises just into the bronze band.
function braid(k,point,start,end,turns,r,width,z) {
  const n=turns*16;
  for(const side of both){
    let prev;
    for(let i=0;i<=n;i++){
      const t=rad(start+(end-start)*i/n),b=i*Math.PI/8;
      const R=r+side*width*Math.sin(b);
      const next=[point(t,R+.061,z-.018),point(t,R,z+.09+.048*side*Math.cos(b)),
        point(t,R-.061,z-.018)];
      if(prev)for(let j=0;j<2;j++)
        k.batch.face([prev[j],prev[j+1],next[j+1],next[j]],j?H.brass:H.gold,1,'band');
      prev=next;
    }
  }
}

// Twenty-four divisions, like the two circuits of the hands below.
// The pivots occupy the positions at three and nine on the open arc.
function chapter(k,point) {
  const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  const width=c=>c==='I'?.15:.4;
  for(let i=-9;i<=9;i++){
    if(Math.abs(i)===6)continue;
    const a=rad(i*15),word=hours[(i+12)%12];
    let x=-Array.from(word,c=>width(c)+.076).reduce((s,w)=>s+w)/2+.038;
    const stroke=(u,v,w)=>{
      const mark=(x,r)=>point(a,10.558+r,i===0?.785:.363,x);
      k.batch.face([mark(x+u-w,-.29),mark(x+u+w,-.29),mark(x+v+w,.29),mark(x+v-w,.29)],H.ink);
    };
    for(const c of word) {
      if(c==='I') stroke(.075,.075,.049);
      else {
        stroke(c==='V'?.2:.4,0,.043);
        stroke(c==='V'?.2:0,.4,.049);
      }
      x+=width(c)+.076;
    }
  }
  for(let j=-19;j<=19;j++) {
    const t=rad(7.5*j),m=(r,x)=>point(t,r,-.37,x);
    k.batch.face([m(10.21,-.044),m(10.89,-.044),m(10.89,.044),m(10.21,.044)],H.gold);
    if(!(j%2))continue;
    const q=(r,x)=>point(t,r,.369,x);
    k.batch.face([q(10.76,0),q(10.55,-.102),q(10.35,0),q(10.55,.102)],H.bronze);
  }
}

function sun(k,p,y) {
  // The core is made in two shells with a rolled join. Three oblique
  // great circles meet it, all turning with the inner polar spindle.
  const r=3.31,profile=[];
  for(let j=-11;j<=11;j++) {
    const t=j*Math.PI/24;
    profile.push([r*Math.sin(t),r*Math.cos(t),H.gold]);
  }
  turn(k,p,y,profile,48,0,y);
  k.record(p,r*2,r*2,y-r,r*2,0,H.gold,'globe');
  for(const s of both){
    k.drum(p,.53,y+s*(r+.028)-.151,.302,H.bronze,20);
    k.drum(p,.43,y+s*(r+.231)-.115,.23,H.brass,20);
  }
  for(const a of [-27,33,93]){
    hoop(k,p,y,r+.067,.114,.126,H.bronze,rad(a),0,360,48,rad(26));
    hoop(k,p,y,r+.078,.053,.066,H.brass,rad(a),0,360,48,rad(26));
  }
  // A broad equatorial seam picks out the axis against the inclined
  // circles, with one long index for each compass point.
  hoop(k,p,y,r+.134,.16,.282,H.bronze,0,0,360,64,Math.PI/2);
  hoop(k,p,y,r+.152,.061,.136,H.gold,0,0,360,64,Math.PI/2);
  for(let i=0;i<24;i++){
    const a=rad(i*15),q=at(p,a,r+.127),half=i%3?.132:.312;
    k.section(q,a,[[0,y+half],[-.081,y],[0,y-half],[.081,y]],.158,H.brass);
  }
}

function engravedRing(k,p,y,a,tilt,ro,ri,d,n) {
  const point=face(k,p,y,a,tilt);
  for(const r of [ro,ri+.08])hoop(k,p,y,r+.012,.092,d+.063,H.bronze,a,0,360,n,tilt);
  for(let i=0;i<n;i++){
    const t=rad(i*360/n),w=i%3?.026:.058;
    const v=(r,s)=>point(t,r,-d/2-.012,s*w);
    k.batch.face([v(ri+.1,-1),v(ro-.09,-1),v(ro-.09,1),v(ri+.1,1)],H.bronze);
  }
}

export function greatArmillary(k,p,y) {
  const point=face(k,p,y,0);
  for(const s of both){
    rod(k,at(p,0,s*22),at(p,0,s*9.68),y,y,.74,H.bronze,1.04);
    orb(k,at(p,0,s*10.21),y,.76,0,H.gold);
    const q=at(p,0,s*14);
    orb(k,q,y,.95,0,H.brass);
    hoop(k,q,y,.8,.24,1.99,H.gold);
    k.section(q,0,[[-.16,y-.87],[.16,y-.87],[0,y-3.96]],.32,H.gold);
    for(const side of both){
      brooch(k,at(q,0,0,side*.934),y,.86,side<0?Math.PI:0,12);
      // Collared trunnions on both faces of each pierced wall.
      const x=side>0?18.63:15.24;
      brooch(k,at(p,0,s*x),y,1.34,-s*side*Math.PI/2,16);
    }
  }
  rod(k,p,p,y+7.74,y+13.38,.59,H.bronze);
  turn(k,p,y,[[8.02,.3,H.brass],[8.33,.74,H.gold],[8.52,.74,H.bronze],[8.75,.46,H.brass],
    [9.48,.35,H.bronze],[9.72,.68,H.brass],[9.92,.76,H.gold],[10.2,.76,H.bronze],
    [11.04,.73,H.gold],[11.29,.69,H.brass],[11.43,.49,H.bronze],[11.78,.73]],24);
  for(const [r,w,d,c] of [[14,.92,1.18,H.bronze],[13.81,.3,1.33,H.brass],
    [13.21,.37,1.38,H.gold],[12.88,1.16,.83,H.bronze],[11.95,.26,.93,H.brass],
    [11.07,1,.706,H.brass],[11.07,.14,.793,H.bronze],[10.21,.14,.789,H.gold]])
    hoop(k,p,y,r,w,d,c,0,-145,145,96);
  mould(k,point,[[14,.55,H.brass],[13.94,.71,H.gold],[13.84,.71,H.bronze],[13.76,.61]],96,-145,145);
  braid(k,point,-145,145,24,12.36,.322,.415);
  k.box(at(p,0,0,.564),1.25,.421,y+10.126,.864,H.brass);
  chapter(k,point);
  for(let i=-9;i<=9;i++){
    const h=i===0?7.12:i%2?3.17:5.16;
    ray(k,point,rad(i*6.5),13.87,13.93+h,i%2?.484:.637,i%2?.32:.53);
  }
  for(const s of both) {
    brooch(k,at(p,0,0,s*.597),y+12.9,1.21,s>0?0:Math.PI,16);
    // The ends of both arcs terminate in matching forged clasps.
    const t=rad(s*143),u=10.53,v=12.57;
    const seat=r=>at(p,0,r*Math.sin(t));
    rod(k,seat(u),seat(v),y+u*Math.cos(t),y+v*Math.cos(t),.29,H.bronze,.43);
    brooch(k,at(seat(v),0,0,.43),y+v*Math.cos(t),.54);
  }
  hoop(k,p,y,10.36,.62,.6,H.brass,0,0,360,72,rad(47));
  hoop(k,p,y,10.37,.14,.76,H.gold,0,0,360,72,rad(47));
  engravedRing(k,p,y,0,rad(47),10.36,9.74,.6,72);
  motion(k,p,y,0,'turn',.12,()=>{
    armillary(k,p,y,8,rad(-25),null);
    engravedRing(k,p,y,rad(32),rad(53),7.68,7.144,.336,36);
    sun(k,p,y);
  });
}

// Bronze cramps continue the line of the rays into the broken arches.
// The different lengths at each break expose the core under the facing.
export function archFittings(k,p,y,from,to,s) {
  const point=face(k,p,y,0);
  const cut=s>0?from:to;
  const v=(t,r)=>[Math.sin(rad(t))*r,y+Math.cos(rad(t))*r];
  const flank=(z,profile,d,c)=>k.section(at(p,0,0,z),0,profile.map(([t,r])=>v(t,r)),d,c);
  const begin=from+(s>0?5:0),end=to-(s>0?0:5);
  mould(k,point,[[16.61,1.84,H.white],[16.45,2.23,H.pale],[16.33,2.16,H.brass],
    [16.28,2.122,H.bronze],[15.97,2.122,H.brass],[15.87,2.16,H.marble],[15.69,1.84]],36,begin,end);
  braid(k,point,begin,end,12,16.126,.153,2.122);
  for(const t of [52*s,78*s,104*s]) {
    flank(2.08,[[t-1,15.44],[t-1.13,17.08],[t,17.8],[t+1.13,17.08],[t+1,15.44]],.41,H.bronze);
    flank(2.32,[[t-.78,16.89],[t,17.73],[t+.78,16.89],[t,15.29]],.102,H.brass);
    const [x,h]=v(t,16.39);
    brooch(k,at(p,0,x,2.381),h,.344);
  }
  // Fractures propagate down and out from the exposed joints. Give
  // each scar a dark cut and a narrow polished arris catching the sun.
  const split=([t,r],[u,R],w)=>{
    flank(1.903,[[t-w,r],[t+w,r],[u+w,R],[u-w,R]],.026,H.base);
    flank(1.904,[[t+w,r],[t+w*2,r],[u+w*2,R],[u+w,R]],.035,H.white);
  };
  const fracture=(start,path)=>{
    const points=path.map(([dt,r])=>[start+s*dt,r]);
    for(let i=1;i<points.length;i++)split(points[i-1],points[i],.19-.023*i);
  };
  fracture(cut+7*s,[[0,18.58],[1.31,17.91],[.67,17.55],[2,17.17],[2.36,16.38]]);
  fracture(cut+8.31*s,[[0,17.91],[-1.74,17.66],[-2.23,17.33]]);
  for(let i=0;i<6;i++){
    const r=15.44+.48*i;
    const slab=side=>{
      const broken=cut-s*(.58+Math.abs(Math.sin(1.61*i+.57*side+s))*1.41);
      const flank=[[cut+s,r],[broken,r+.05],[broken-.63*s,r+.46],[cut+s,r+.57]];
      const points=flank.map(([t,R],j)=>{
        const [x,h]=v(t,R),d=side*(1.86-.32*Math.sin(i+j));
        return [p[0]+x,k.y+h,p[1]+d];
      });
      return s<0?points.reverse():points;
    };
    k.shell(slab(-1),slab(1),i%2?H.pale:H.marble);
  }
}

// Graduated annuli turn up again on the smaller instruments along the
// approach. Set the marks proud of both faces of the casting.
export function divisions(k,p,a,y,r,w,d,n,start=0,end=360) {
  const count=end-start===360?n:n+1;
  for(let i=0;i<count;i++){
    const t=rad(start+(end-start)*i/n),l=i%5?.49:.92,half=w*(i%5?.057:.107);
    const pt=(u,b)=>[(r-u*w)*Math.sin(t)+b*Math.cos(t),
      y+(r-u*w)*Math.cos(t)-b*Math.sin(t)];
    k.section(p,a,[pt(.02,-half),pt(l,-half),pt(l,half),pt(.02,half)],d,i%5?H.bronze:H.brass);
  }
}

// Pairing one concave and one convex lens leaves the view through the
// open ribs. Both bevels mount in the same brass lips as the glass.
export function objective(k,p,a,y,r,d,bow) {
  const point=face(k,p,y,a);
  mould(k,point,[[r,d-.052,H.bronze],[r-.063,d+.067,H.gold],
    [r-.144,d+.079,H.brass],[r-.197,d-.065]],32);
  const layer=k.layer;
  k.layer='crystal';
  const rows=[[1,0],[.91,.25],[.61,.73],[.38,.91],[.21,1]];
  const profile=rows.map(([u,v])=>[(r-.24)*u,v*bow,H.glass]);
  for(const s of both){
    const pts=profile.map(([R,z])=>[R,z+s*.027,H.glass]);
    mould(k,point,s>0?pts:pts.reverse(),32);
    const [R,D]=pts[s>0?pts.length-1:0];
    k.batch.face(Array.from({length:32},(_,i)=>point(-s*rad(11.25*i),R,D)),H.glass);
  }
  k.layer=layer;
}
