// Front and return of the 24 × 18 × 8 m Back of Noon. The two leaves
// are mirror castings. Their rolled edges follow the outlines of the
// wheels but sit in front of the turning teeth, on the pin heads.
import { H, at, rad, rod, hoop, polar, numeral } from './kit.js';
import { both } from './east-frame.js';

function head(k,p,y,r,d,c,a=0,n=8){
  const profile=Array.from({length:n},(_,i)=>[r*Math.sin(i*2*Math.PI/n),y+r*Math.cos(i*2*Math.PI/n)]);
  k.section(p,a,profile,d,c);
}

function flange(k,s,gap){
  const x=w=>64+s*w;
  const panel=[64,-108.364],inside=gap+.156;
  const rows=[[.754,4.413],[1.302,4.413],[1.922,3.592],[2.516,2.968],[3.322,2.732],
    [4.683,2.732],[5.382,2.986],[5.969,3.557],[6.472,4.091],[7.813,4.091],
    [8.462,3.393],[9.133,2.912],[9.871,2.744],[11.482,2.744],[12.189,2.892],
    [12.887,3.531],[13.312,3.183],[14.687,3.183],[15.519,4.197],[17.18,4.197]];
  for(let j=1;j<rows.length;j++){
    const [l,u]=rows[j-1],[h,v]=rows[j];
    k.section(panel,0,[[s*inside,l],[s*u,l],[s*v,h],[s*inside,h]],.264,H.dark);
    rod(k,[x(u-.063),-108.221],[x(v-.063),-108.221],l,h,.132,H.bronze,.125);
  }
  for(const i of [1,4,6,8,10,12,14,16,18]){
    const [h,u]=rows[i];
    k.box([x((inside+u)/2),-108.214],u-inside,.132,h-.046,.092,H.iron);
    for(const w of [inside+.104,u-.147])head(k,[x(w),-108.133],h,.067,.113,H.brass);
  }
  // A projecting cheek holds the lower wheel on its own bearing.
  k.section(panel,0,[[2.531*s,2.839],[5*s,3.353],[5*s,4.527],[2.531*s,5.041]],.29,H.iron);
  const hub=[x(4.97),-108.341];
  hoop(k,hub,3.94,.603,.544,.32,H.bronze,0,0,360,24);
  hoop(k,hub,3.94,.463,.128,.436,H.brass,0,0,360,24);
  for(const w of [2.942,3.427,3.919]){
    const h=(5-w)*.203+.487;
    for(const s of both)head(k,[x(w),-108.191],3.94+s*h,.067,.148,H.brass);
  }
  head(k,[x(3.277),-108.196],7.122,.263,.247,H.bronze);
  head(k,[x(3.277),-108.136],7.122,.203,.183,H.brass);
  head(k,[x(3.277),-108.087],7.122,.103,.146,H.iron,0,6);
}

function spandrel(k,s) {
  const side=x=>[64+s*x,-108.765];
  const p=side(2.37),y=12.331;
  const [from,to]=s>0?[17,90]:[-90,-17];
  for(const [r,w,d,c] of [[5.038,.462,.301,H.iron],[5.101,.116,.392,H.brass],[4.71,.139,.434,H.bronze]])
    hoop(k,p,y,r,w,d,c,0,from,to,24);
  const q=side(6.5);
  k.box(q,1.672,.582,15.498,1.669,H.dark);
  hoop(k,q,16.219,.536,.49,.719,H.bronze,0,0,360,24);
  hoop(k,q,16.219,.482,.129,.847,H.brass,0,0,360,24);
  head(k,q,16.219,.27,.929,H.brass);
  for(const h of [11.82,12.207,12.449])
    k.box(side(7.294),.729,.686,h,h===12.207?.206:.133,H.bronze);
}

// Recessed lancet with two small blind lights above. Keep the pale
// rear wall and the dark dressings just inside the original sill.
function tabernacle(k,x){
  const q=[x,-108.221];
  k.box([x,-108.549],2.574,.656,4.971,8.798,H.stone);
  k.box([x,-108.622],2.574,.748,13.764,3.096,H.base);
  for(const s of both){
    const e=u=>[x+u*s,-108.171];
    k.box(e(1.573),.281,.281,5.148,11.62,H.slate);
    k.box(e(1.357),.081,.171,5.164,8.213,H.bronze);
    for(const h of [4.937,5.114,16.366,16.589])
      k.box(e(1.573),.638,.304,h,.172,h===5.114?H.marble:H.base);
    const point=(j,t)=>[s*((2.132+t)*Math.cos(rad(65*j/16))-.901),
      12.259+(2.132+t)*Math.sin(rad(65*j/16))];
    for(let j=0;j<16;j++)for(const [a,b,d,c] of [[0,-.09,.188,H.ink],[.226,0,.362,H.marble]]){
      k.section(q,0,[point(j,a),point(j,b),point(j+1,b),point(j+1,a)],d,c);
    }
    k.box(e(1.191),.122,.137,5.127,7.143,H.shade);
    // Two small lancets above the gable and two dark panels in the foot.
    const a=e(.744);
    k.box(a,.627,.212,15.337,.794,H.pale);
    hoop(k,a,16.031,.418,.116,.187,H.marble,0,-90,90,12);
    for(const j of both)k.box(at(a,0,j*.359),.089,.169,15.304,.758,H.marble);
    const m=[x+s*1.158,-108.171];
    k.box(m,1.44,.234,1.203,2.39,H.dark);
    k.box(m,1.216,.276,1.297,2.158,H.slate);
  }
  k.box(q,2.658,.396,4.892,.352,H.marble);
  k.box(q,2.838,.428,5.207,.184,H.pale);
  for(const h of [.943,3.768])k.box(q,4.212,.334,h,.21,H.iron);
  k.box(q,.577,.326,1.174,2.479,H.dark);
  hoop(k,q,3.335,.274,.073,.389,H.stone,0,-90,90,12);
}

// The return is visible from the final terrace. Cleats stiffen the
// ends of the lattice members and a washer marks every crossing.
function cleats(k,s,gap){
  const x=w=>64+s*w;
  for(const w of [gap+.31,6.65,7.35,11.69]){
    const post=[x(w),-115.879];
    for(let i=0;i<4;i++){
      const h=.824+5.454*i;
      k.box(post,.569,.163,h-.287,.62,H.iron);
      for(const a of both)for(const b of both)
        head(k,[x(w+a*.17),-115.964],h+b*.207,.058,.069,H.brass,0,6);
    }
  }
  for(const w of [gap+2.37,9.53])for(let j=0;j<3;j++){
    const h=3.455+5.54*j;
    head(k,[x(w),-115.868],h,.271,.225,H.iron);
    head(k,[x(w),-115.946],h,.136,.099,H.brass);
  }
}

export function castings(k,s,gap) {
  flange(k,s,gap);
  spandrel(k,s);
  tabernacle(k,64+s*9.81);
  cleats(k,s,gap);
  for(let j=0;j<9;j++)
    head(k,[64+s*(j+.5)*.81,-108.115],17.432,.122,.228,H.brass);
}

// Use the same type on the tower as on the floor, cut in the vertical
// plane. The thin veneer covers the index bars but clears both hands.
function numbers(k,p,y) {
  const slab=(outline,h,d,c)=>{
    const q=at(p,0,0,h+.5*d);
    k.section(q,0,outline.map(([u,v])=>[u,y-v]),d,c);
  };
  const bar=(a,b,w,h,d,c)=>{
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
    slab([at(a,t,0,-w/2),at(b,t,0,-w/2),at(b,t,0,w/2),at(a,t,0,w/2)],h,d,c);
  };
  const face={c:k.c,slab,bar};
  for(let j=1;j<=11;j++)
    numeral(face,polar([0,0],8.068,j*30),j,1.69,rad(j*30),.551,H.iron);
  for(let j=3;j<=57;j++){
    const t=rad(6*j),l=j%5?9.164:8.967;
    slab([at([0,0],t,-.04,-l),at([0,0],t,.04,-l),
      at([0,0],t,.04,-9.562),at([0,0],t,-.04,-9.562)],.559,.025,H.bronze);
  }
}

function crack(k,p,y,points){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[u,v]=points[j],d=Math.hypot(u-a,v-b);
    const z=Math.max(Math.hypot(a,b),Math.hypot(u,v))>6.87?.614:.447;
    const w=.074-.035*j/points.length;
    const point=(x,h,i)=>[p[0]+x+(v-b)*w*i/d,k.y+y+h+(a-u)*w*i/d,p[1]+z];
    for(const [l,r,c] of [[-1,1,H.ink],[1,1.74,H.pale]])
      k.batch.face([point(a,b,r),point(u,v,r),point(u,v,l),point(a,b,l)],c,1,'smooth');
  }
}

export function porcelain(k,p,y){
  const ring=(r,w,d,c,z)=>hoop(k,at(p,0,0,z),y,r,w,d,c,0,15,345,72);
  ring(9.718,2.769,.234,H.white,.436);
  ring(9.742,.149,.254,H.brass,.447);
  ring(9.052,.073,.242,H.bronze,.45);
  ring(7.027,.087,.276,H.bronze,.438);
  ring(5.648,.046,.117,H.brass,.331);
  numbers(k,p,y);
  const hand=(angle,l,w,z)=>{
    const a=rad(angle);
    const pt=(u,v)=>[u*Math.sin(a)+v*Math.cos(a),y+u*Math.cos(a)-v*Math.sin(a)];
    const q=at(p,0,0,z);
    const point=pt(l-.81,0);
    k.section(q,0,[pt(l-2.031,-.203),pt(l-.836,-w),pt(l+.146,0),
      pt(l-.836,w),pt(l-2.031,.203)],.12,H.bronze);
    k.section(q,0,[pt(.826,-.094),pt(l-1.13,-.069),pt(l-1.13,.069),pt(.826,.094)],.17,H.brass);
    const eye=at(q,0,point[0]);
    hoop(k,eye,point[1],w*.81,w*.278,.203,H.gold,0,0,360,16);
    head(k,eye,point[1],w*.586,.171,H.ink);
  };
  hand(299,6.237,.66,1.014);
  hand(52,8.841,.48,1.079);
  hoop(k,at(p,0,0,1.263),y,1.169,.238,.251,H.bronze,0,0,360,32);
  hoop(k,at(p,0,0,1.336),y,.77,.136,.171,H.ink,0,0,360,24);
  head(k,at(p,0,0,1.412),y,.526,.442,H.gold,0,12);
  // The porcelain tears unevenly along the two broken edges. Let the
  // surviving slivers support the blackened edge of the fracture.
  for(const s of both){
    // A strip of rim is bent inward at the break. Behind it a few
    // splinters of enamel survive against the bronze backing.
    const lip=(r,t)=>[s*r*Math.sin(rad(t)),y+r*Math.cos(rad(t))];
    const edge=(depth,d,c,...points)=>k.section(at(p,0,0,depth),0,
      points.map(([r,t])=>lip(r,t)),d,c);
    edge(0,1.816,H.iron,[10.676,13.87],[11.598,13.816],[11.179,s<0?9.199:11.98]);
    edge(.862,.94,H.bronze,[11.787,14.42],[12.045,14.674],[11.842,s<0?11.351:10.136]);
    edge(.827,.747,H.brass,[11.242,13.597],[11.51,13.463],[11.51,10.499],[11.276,10.197]);
    edge(.827,.747,H.brass,[11.276,10.197],[11.51,10.499],[s<0?10.731:11.747,s<0?8.174:9.136]);
    edge(0,.647,H.marble,[8.43,15.731],[9.746,15.211],[s<0?9.018:9.329,s<0?11.947:13.663]);
    const points=[[1.026,.062],[1.596,.247],[2.366,.216],[3.384,.529],
      [4.449,.732],[5.183,1.141],[6.88,1.606],[7.761,1.967]];
    for(let i=1;i<points.length;i++){
      const [l,u]=points[i-1],[v,w]=points[i];
      const lip=t=>[s*(Math.tan(rad(15))*t+.053),y+t];
      k.section(p,0,[[s*u,y+l],lip(l),lip(v),[s*w,y+v]],.719,H.marble);
    }
  }
  // Hairlines run from the open sector to the split below seven.
  for(const s of both)crack(k,p,y,[[2.58*s,9.397],[2.32*s,7.866],[1.668*s,6.881],[1.52*s,6.101]]);
  crack(k,p,y,[[.74,4.531],[.57,3.271],[.066,2.587],[.24,1.16],[-.6,-.61],[-.512,-1.584],
    [-1.34,-2.036],[-1.25,-3.156],[-2.312,-4.461],[-2.827,-4.653],[-3.35,-5.217],
    [-3.83,-5.496],[-4.626,-6.847],[-5.851,-7.729]]);
  crack(k,p,y,[[-2.312,-4.461],[-1.627,-5.119],[-1.867,-6.643],[-1.678,-7.163]]);
  crack(k,p,y,[[1.162,-1.113],[2.493,-2.351],[2.982,-3.784],[3.734,-4.23],[4.833,-6.069]]);
}

// Protruding pins on the underside of the city. On each shaft a dark
// annular groove separates the barrel from the removable slotted cap.
export function arbor(k,p,a,y,r,d){
  const profile=[[-.123*r,.963,H.bronze],[.073*r,1.087,H.brass],
    [.139*r,1.059,H.gold],[.188*r,.973,H.bronze],[.217*r,.757,H.iron],
    [.272*r,.672,H.brass],[.296*r,.581,H.bronze],[.635*d,.531,H.gold],
    [.678*d,.549,H.ink],[.749*d,.509,H.brass],[.786*d,.538,H.bronze],
    [.819*d,.683,H.gold],[.902*d,.689,H.brass],[d,.599,H.iron],[d+.04*r,.391]];
  const n=14;
  const ring=([v,R])=>Array.from({length:n},(_,i)=>{
    const t=i*2*Math.PI/n,[x,z]=at(p,a,R*r*Math.sin(t),v);
    return [x,k.y+y+R*r*Math.cos(t),z];
  });
  let row=ring(profile[0]);
  for(let j=1;j<profile.length;j++){
    const next=ring(profile[j]);
    for(let i=0;i<n;i++){
      const v=(i+1)%n;
      k.batch.face([row[i],next[i],next[v],row[v]],profile[j-1][2],1,'band');
    }
    row=next;
  }
  const tip=z=>at(p,a,0,d+z*r);
  head(k,tip(.091),y,r*.43,.239*r,H.brass,a,8);
  const b=Math.sin(y*2.21+p[0]+p[1])*1.44;
  const slot=(u,v)=>[r*(u*Math.cos(b)+v*Math.sin(b)),y+r*(v*Math.cos(b)-u*Math.sin(b))];
  k.section(tip(.201),a,[slot(.337,.057),slot(-.337,.057),slot(-.337,-.057),slot(.337,-.057)],.037*r,H.ink);
  k.record(at(p,a,0,.5*d),1.349*r,d+.262*r,y-.687*r,1.374*r,a,H.bronze,'arbor');
  k.record(p,2.16*r,.527*r,y-1.08*r,2.16*r,a,H.brass,'flange');
}

// Setting marks let the winders return each pin to the same bearing.
export function notches(k,p,a,y){
  const pt=(t,r,u)=>{
    const [x,z]=at(p,a,r*Math.sin(t)+u*Math.cos(t),.318);
    return [x,k.y+y+r*Math.cos(t)-u*Math.sin(t),z];
  };
  for(let j=0;j<24;j++){
    const t=rad(15*j),h=j%3?2.313:2.167,w=j%3?.036:.087;
    k.batch.face([pt(t,h,-w),pt(t,h,w),pt(t,2.461,w),pt(t,2.461,-w)],H.sand,1,'smooth');
  }
  for(const s of both)for(const side of both)
    head(k,at(p,a,s*2.187,.096),y+side*2.064,.164,.29,H.brass,a,6);
}
