// The IX terrace looks into the escapement. Opposite, the first four
// suspended hours lead the eye towards Clock Street.
import { H, rad, polar, at, angle, len, lerp, wheel, rod, hoop, weight, column, numeral, motion, box2, orb } from './kit.js';
import { sides, lintel, rail, roadFrame } from './west-arcades.js';

// The two ends of each colonnade return to the cheek of the
// diagonal stair. The posts stand clear of its entire eleven metres.
export function sweep(k,s,tower,row) {
  const flight=k.c.lay.road(s<0?'p-apron-west':'p-apron-east');
  const {pt}=roadFrame(flight);
  const end=pt(-.61,-s*(flight.w+2.14)),mid=lerp(tower,end,.5);
  const knee=[mid[0]+s*1.12,mid[1]+1.01];
  const run=[tower,knee,end];
  for(let j=1;j<run.length;j++){
    const p=run[j-1],q=run[j],a=angle(p,q);
    // Carry each springer back to the stone below the platform.
    k.bar(p,q,3.61,-1.02,1.02,H.pale);
    k.drum(q,1.87,-1.484,1.484,H.pale,12,2.03,a);
    k.bar(p,q,3.77,-.57,.186,H.bronze);
    k.fit?.decks.push({P:box2(q,2.52,2.52,a),y:k.y});
    const h=lintel(k,p,q,8.4,.82,2.26);
    column(k,q,h+.04,.82,0,a);
    k.bar(p,q,2.67,8.42,.28,H.marble);
    rail(k,p,q,8.67);
    const v=[s*17.2,93.2];
    rod(k,q,v,-.74,-9.6,1.33,H.stone,2.52);
  }
  for(let j=1;j<row.length;j++){
    const u=row[j-1],v=row[j],a=angle(u,v);
    k.bar(u,v,2.644,8.42,.28,H.white);
    rail(k,u,v,8.68);
    k.bar(u,v,2.745,8.53,.067,H.brass);
    if(j%2===0){
      const q=at(lerp(u,v,.5),a,0,-s*.994);
      hoop(k,q,4.86,2.12,.17,.55,H.bronze,a,0,360,28);
      rod(k,q,q,6.94,7.97,.139,H.brass);
    }
  }
}

// The flat deck, sloping limestone and upper return share the exact
// breakpoints used for walking. Nothing projects across the stair rail.
export function rimStair(k,b) {
  const {a}=roadFrame(b);
  const [l,r,y,h]=b.parts.find(([,,u,v])=>u!==v);
  for(const s of sides){
    const pos=t=>at(b.A,a,t,s*(b.w+1.29));
    for(const [start,end,low,high] of [[b.s0,l,y,y],[l,r,y,h],[r,r+4.2,h,h]]){
      const p=pos(start),q=pos(end);
      for(const [w,z,d,c] of [[2.89,-1.89,2.02,H.stone],[2.03,.1,.85,H.pale],
        [2.18,.868,.143,H.bronze],[2.24,1.01,.265,H.marble]]){
        k.rake(p,q,w,low+z,high+z,d,c);
      }
    }
    for(const t of [l-1.14,r+1.33]){
      const q=pos(t),z=t<l?y:h;
      k.box(q,2.21,2.42,z,1.84,H.pale,a);
      k.box(q,2.36,2.54,z+.28,.16,H.brass,a);
      k.box(q,2.42,2.54,z+1.66,.31,H.marble,a);
      k.drum(q,.685,z+1.97,.28,H.bronze,10,.483);
      orb(k,q,z+2.594,.524,a);
    }
  }
}

// The fork carries the same night and day enamels as the two landings.
export function registerFace(k,p,side,r) {
  const west=side<0;
  const tint=west?H.shade:H.marble;
  k.drum(p,r,.017,.005,tint,56);
  k.ring(p,r,.052*r,.023,.004,H.brass,0,360,56);
  k.ring(p,r*.852,.016*r,.023,.004,west?H.gold:H.bronze,0,360,56);
  numeral(k,p,west?9:3,r*.774,r>4?side*rad(90):0,.029,west?H.gold:H.bronze);
}

// A crescent cut between two curved edges, surrounded by pierced stars.
// The bevels on the large rays of the opposite sun catch the same light.
export function hourFloor(k,p,side) {
  registerFace(k,p,side,6.54);
  if(side<0) {
    const edge=(j,r)=>at(p,0,r*Math.cos(rad(j*10)),5.1*Math.sin(rad(j*10)));
    for(let i=-9;i<9;i++){
      const P=[edge(i,-5.12),edge(i+1,-5.12)];
      if(i<8)P.push(edge(i+1,-3.38));
      if(i>-9)P.push(edge(i,-3.38));
      k.slab(P,.027,.006,H.brass);
    }
    for(let j=0;j<9;j++){
      const t=j*22.5,q=polar(p,4.41,t),r=j%2?.29:.56;
      for(let i=0;i<4;i++)k.slab([polar(q,r,90*i),polar(q,.16,90*i+45),
        q,polar(q,.16,90*i-45)],.026,.007,H.gold);
    }
    // Nine sectors around the escapement's outer chapter.
    for(let j=0;j<9;j++) {
      const t=j*40-10;
      k.ring(p,9.18,1.21,.018,.005,H.dark,t-17,t+17,8);
      k.ring(p,9.23,.09,.024,.004,H.brass,t-17,t+17,8);
      k.ring(p,8.82,.13,.024,.004,H.brass,t-14,t+14,7);
      k.box(polar(p,8.57,t),.24,.79,.03,.005,H.brass,rad(t));
    }
  } else {
    for(let i=0;i<32;i++) {
      const t=i*11.25;
      const ray=(r,d=0)=>polar(p,r,t+d);
      const h=i%2?8.96:i%4?10.31:12.16;
      // The ray facing the dial must stop short of the numeral band.
      const tip=ray(i===24?8.62:h);
      k.slab([ray(7.92,-4),ray(8.23),tip],.016,.005,H.bronze);
      k.slab([ray(8.23),ray(7.92,4),tip],.016,.005,H.brass);
      if(i%2===0)k.slab([ray(4.1,-4.8),ray(5.42),ray(4.1,4.8)],.027,.005,H.brass);
    }
  }
}

// A wheel rising behind the whole curved portico. Its spindle is seated
// in the pier cap with two diagonal iron cheeks returning to the frieze.
export function westTrain(k,row) {
  const a=angle(row[1],row[3]),p=at(row[2],a,0,-2.59),h=12.65;
  motion(k,p,h,a,'spin',.145,()=>{
    wheel(k,p,h,8.63,a,36,H.bronze);
    hoop(k,p,h,6.8,.23,1.24,H.brass,a,0,360,48);
    hoop(k,p,h,4.83,.29,.88,H.brass,a,0,360,48);
  });
  const hub=at(p,a,0,2.73);
  rod(k,p,at(hub,a,0,1.13),h,h,1.12,H.iron);
  k.box(row[2],2.39,1.84,11.4,1.48,H.stone,a);
  k.box(row[2],2.65,2.06,12.78,.35,H.pale,a);
  hoop(k,at(hub,a,0,1),h,.84,.36,.28,H.brass,a,0,360,24);
  for(const s of sides) {
    const q=row[2+s];
    rod(k,hub,q,h,10.74,.4,H.bronze);
    // Stand the pinions proud of the coping. The centre of the
    // curved row retreats by 1.4 m between these two bearings.
    const pivot=at(q,a,0,2.08);
    k.box(q,1.38,1.16,11.41,1.1,H.stone,a);
    rod(k,pivot,q,12.07,12.07,.43,H.iron);
    motion(k,pivot,12.07,a,'spin',-.145*36/16,()=>wheel(k,pivot,12.07,2.65,a,16,H.brass));
  }
}

export function eastHours(k,row) {
  const left=row[0],right=row.at(-1);
  k.bar(left,right,3.06,11.15,.46,H.pale);
  k.bar(left,right,3.17,11.44,.09,H.brass);
  for(let j=1;j<row.length;j++) {
    const p=row[j-1],q=row[j],m=lerp(p,q,.5);
    const spring=lintel(k,p,q,20.82,.62,1.42,H.marble);
    if(j===1)column(k,p,spring-11.59,.62,11.59);
    column(k,q,spring-11.59,.62,11.59);
    rail(k,at(p,0,0,1.297),at(q,0,0,1.297),11.59);
    // Increasing drops across the loggia put successive bobs out
    // of step. Keep the longest swing above and behind the rail.
    const length=2.51+.88*j;
    motion(k,m,19.35,0,'swing',Math.sqrt(9.81/length),
      ()=>weight(k,m,19.35,length,1.03),0,.188);
  }
}

// Break up the sheer beds beneath the terraces. The broad heads sit
// inside the cornice, the separate basalt needles lean into the core.
export function spurs(k,o,outline,depth,y=0,scale=1) {
  for(const [i,p] of outline.entries()){
    const q=outline[(i+1)%outline.length],a=angle(p,q);
    const n=Math.max(1,Math.round(len(p,q)/(4.17*scale)));
    for(let j=0;j<n;j++){
      const seed=i*29+j*11+o[0];
      const m=lerp(p,q,(j+.5)/n),w=len(p,q)/n;
      const cut=(f,r,v)=>[[-.58,-.25],[-.23,-.59],[.45,-.41],[.63,.18],[.06,.67],[-.38,.51]]
        .map(([u,z])=>at(lerp(o,m,f),a,w*(u*r+v),w*z*r));
      const hip=(7.21+2.63*Math.sin(seed))*scale,h=depth*(.79+.237*Math.sin(seed*45.7));
      const head=cut(.965,.87,0),joint=cut(.951,.92,.21*Math.cos(seed));
      k.slab(joint,y-hip,hip-2.44*scale,i%2?H.slate:H.base,head);
      k.slab(cut(.69+.17*Math.sin(seed),.052,.53*Math.cos(2*seed)),y-h,h-hip,
        [H.slate,H.shade,H.dark,H.iron][(j+3*i)%4],joint);
    }
  }
}

// Carry the same fracture into the floating islands. A coarser spacing
// keeps the smaller silhouettes legible through the haze.
export function skerrySpurs(k,o,outline,y,r) {
  spurs(k,o,outline,2.13*r,y,r/9.5);
}
