// Torn dial at the courier court. The brass heel is pinned to the
// spindle. The broken shaft, shoe and debris lie on its noon side.
import { H, solid, box2, at, polar, rad, rod, hoop, clock, gear, wheel, numeral, turn } from './kit.js';
import { axes, course, both } from './east-frame.js';
import { pier } from './zenith-instruments.js';

// The two sections of shaft still meet, but only on a few rough teeth.
// Carry the same break around all four faces. The outer limestone chips
// back on either side of a recessed course of freshly exposed slate.
function fault(k,p,a){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const sample=(side,t)=>{
    const [u,v]=corners[side], [x,z]=corners[(side+1)%4];
    return [u+t*(x-u),v+t*(z-v)];
  };
  const world=(u,y,v)=>{
    const [x,z]=at(p,a,u,v);
    return [x,k.y+y,z];
  };
  const belt=[];
  for(let side=0;side<4;side++)for(let i=0;i<9;i++){
    const j=side*9+i,[u,v]=sample(side,(i+(i?.227*Math.cos(j*2.46):0))/9);
    const bite=.096+.175*Math.cos(j*3.7)**2;
    const y=10.725-.965*u+.432*Math.sin(j*1.735)+.226*Math.cos(4.083*j);
    belt.push([
      world(1.8*u,8.39,1.715*v),
      world(u*1.74-.05,y-.09,1.715*v),
      world(u*(1.74-bite)-.05,y+.07,(1.68-bite)*v),
      world(u*(1.715-bite)-.175,y+.154+bite,(1.545-bite)*v),
      world(u*1.715-.175,y+.47,1.575*v),
      world(u*1.585-.4,14.35,1.575*v),
    ]);
  }
  const colors=[H.pale,H.stone,H.ink,H.base,H.marble];
  for(let i=0;i<belt.length;i++){
    const l=belt[i],r=belt[(i+1)%belt.length];
    for(let j=0;j<colors.length;j++){
      const row=[l[j],l[j+1],r[j+1],r[j]];
      k.batch.face(row,colors[j],1,j===0||j===4?'smooth':'cut');
    }
  }
  // Hairline branches run down into the tapered foot below the break
  // and up into the shaft above it. Each follows its own sloping face.
  for(let s=0;s<4;s++){
    function scar(upper,points){
      const edge=([t,f,w],d)=>{
        const [u,v]=sample(s,t+w*d);
        const [x,z,h,c]=upper?[1.593-.43*f,1.583-.395*f,14.35+6.12*f,-.4-.34*f]:
          [1.808+.385*f,1.723+.19*f,8.39-4.72*f,0];
        return world(c+x*u,h,z*v);
      };
      for(let j=1;j<points.length;j++){
        const l=points[j-1],r=points[j];
        const row=[edge(l,-1),edge(r,-1),edge(r,1),edge(l,1)];
        k.batch.face(upper?row:row.reverse(),H.dark,1,'smooth');
      }
    }
    const crack=[[.44,0,.025],[.32,.182,.019],[.371,.256,.012],
      [.214,.486,.008],[.232,.55,.012],[.189,.67,.003]];
    const fork=[[.324,.18,.012],[.228,.206,.007],[.132,.298,.001]];
    scar(s%2,crack);
    scar(s%2,fork);
    scar(!(s%2),[[.704,0,.028],[.618,.087,.018],[.703,.271,.011],[.622,.407,.002]]);
    // Continue both cuts into the opened seam of the stone.
    const veer=(u,upper)=>{
      const mid=belt[s*9+Math.round(9*u)],j=upper?4:1;
      const point=t=>{
        const [x,z]=sample(s,u+t);
        return upper?world(-.4+x*1.592,14.35,z*1.585):world(1.808*x,8.39,1.723*z);
      };
      const [x,y,z]=mid[j],tip=[x+(x-p[0])*.03,y,z+(z-p[1])*.03];
      const chip=[point(-.026),tip,point(.026)];
      k.batch.face(upper?chip.reverse():chip,H.dark,1,'smooth');
    };
    veer(.44,s%2);
    veer(.704,!(s%2));
  }
}

function washer(k,p,a,h,r,d){
  for(const [R,D,c] of [[1,1,H.bronze],[.76,1.03,H.brass],[.44,1.09,H.iron]]){
    k.section(p,a,Array.from({length:8},(_,i)=>{
      const t=i*Math.PI/4;
      return [R*r*Math.cos(t),h+R*r*Math.sin(t)];
    }),d*D,c);
  }
}

// A chased bronze scroll tightly coiled onto the blue cheeks. Its tail
// widens continuously toward the outer hoop like a sprung watch spring.
function volute(k,p,a,y,r,t){
  const pt=(j,s)=>{
    const angle=t+.28*j,R=(.111+.018*j)*r*(1+s*.085);
    return [R*Math.sin(angle),y+R*Math.cos(angle)];
  };
  for(let i=0;i<48;i++)
    k.section(p,a,[pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1)],1.543,i%7===3?H.brass:H.bronze);
  washer(k,p,a,y,.119*r,1.58);
}

function chase(k,f,a,h){
  const eye=f(.89),y=3.74;
  hoop(k,eye,y,3.289,.099,1.646,H.brass,a,0,360,56);
  hoop(k,eye,y,3.173,.052,1.553,H.bronze,a,0,360,56);
  hoop(k,eye,y,2.797,.163,1.711,H.brass,a,0,360,56);
  hoop(k,eye,y,2.666,.056,1.763,H.gold,a,0,360,56);
  for(let i=0;i<36;i++){
    const t=i*Math.PI/18;
    const dot=(r,u)=>[r*Math.sin(t)+u*Math.cos(t),y+r*Math.cos(t)-u*Math.sin(t)];
    if(i%3){
      k.section(eye,a,[dot(3.127,-.033),dot(3.127,.033),dot(2.911,0)],1.59,H.brass);
    }else{
      k.section(eye,a,[dot(2.749,-.129),dot(2.749,.129),dot(3.161,.083),dot(3.161,-.083)],1.572,H.bronze);
      const [x,b]=dot(2.969,0);
      washer(k,at(eye,a,x),a,b,.104,1.652);
    }
  }
  volute(k,f(-3.574),a,1.961,.808,.88);
  volute(k,f(2.994),a,8.936,.711,2.18);
  // Repeated feather cuts alternate with through bolts under the blade.
  const cut=points=>points.map(([x,u])=>[x,h(x)-u]);
  k.section(f(0),a,cut([[-6.49,.506],[5.534,.506],[5.534,.452],[-6.49,.452]]),1.677,H.gold);
  for(let i=0;i<17;i++){
    const x=-6.121+i*.672;
    const leaf=[[x,1.311],[x+.226,.673],[x+.518,.563],[x+.337,1.246]];
    k.section(f(0),a,cut(leaf),1.576,H.bronze);
    k.section(f(0),a,cut([[x+.073,1.262],[x+.279,.716],[x+.381,.653],[x+.22,1.167]]),1.606,H.brass);
  }
  for(const x of [-5,-1.34,3.94])washer(k,f(x),a,h(x)-.894,.292,1.726);
  for(const s of both)rod(k,f(-6.602,s*.641),f(5.54,s*.641),h(-6.602)+.193,h(5.54)+.193,.049,H.bronze,.071);
  // The sheared foot has folded down onto the broken clockwork.
  rod(k,f(3.132),f(5.672),1.672,.576,.141,H.brass,1.372);
  washer(k,f(4.74),a,.817,.245,1.467);
  // Packed brass shoe, keyed into the broken shaft.
  for(const s of both){
    const side=f(8.193,s*.73);
    rod(k,f(8.586,s*.724),side,14.982,15.482,.161,H.bronze);
    k.box(side,.23,.211,15.429,.961,H.gold,a);
  }
  k.box(f(8.298),.601,1.89,16.34,.172,H.brass,a);
  k.box(f(8.268),.556,1.828,15.299,.108,H.bronze,a);
}

// Chips on the playable surface stay below ankle height. Larger
// chunks occupy only the five original solid footprints in the shoe.
function fragment(k,p,a,w,d,y,h,c){
  const outline=[[-.49,-.241],[-.271,-.482],[.268,-.481],[.492,-.212],[.391,.364],[.105,.5],[-.418,.311]];
  const block=(t,u,v)=>outline.map(([x,z])=>at(p,a,w*(x*t+u),d*(z*t+v)));
  const l=block(.929,-.02,.008),m=block(1,.024,0),q=block(.61,.161,-.093);
  k.slab(l,y,h*.607,c,m);
  k.slab(m,y+.607*h,h*.393,c,q);
}

function scatter(k,f,a){
  for(let i=0;i<53;i++){
    const u=-2.8+i*.245,v=(i%3===0?-1:1)*(2.31+Math.cos(19*i)**2*5.77);
    const w=.218+.802*Math.sin(5.713*i)**2;
    fragment(k,f(u,v),a+i*.802,w,w*.73,.003,.051+.146*w,i%5===1?H.stone:H.pale);
  }
  for(const [x,z] of [[6.67,7.61],[10.89,5.862],[5.452,4.791]]){
    const q=f(x,z);
    k.drum(q,.154,.064,.089,H.iron,6);
    k.drum(q,.112,.15,.039,H.brass,8);
  }
}

export function fallen(k,c){
  // The blade profile starts at -9.57. Take that measurement from
  // the spindle so the point of the heel always sits at the pivot.
  const a=-Math.PI/2,p=at(c,a,9.57),f=axes(p,a);
  k.drum(c,1.27,.06,.22,H.bronze,24);
  k.drum(c,.96,.28,.23,H.brass,24);
  k.drum(c,.74,.51,.19,H.ink,24);
  turn(k,c,.279,[[0,1.207,H.brass],[.062,1.171,H.bronze],[.113,1.031,H.brass],[.156,.951]],24);
  for(let j=2;j<=10;j++)k.drum(polar(c,1.133,j*30),.079,.346,.049,H.gold,8);
  solid(k,c,2.54,2.54,a);
  const cut=(profile,d,col)=>k.section(p,a,profile,d,col);

  // The stone shaft split along a seam. Its head has slipped back and
  // now rests on the two high points of the sloping break.
  const base=f(10.6),top=f(10.2);
  pier(k,base,a,5.38,4.58,3.32);
  course(k,base,a,3.23,5.64,4.79,.44);
  k.slab(box2(base,4.37,3.81,a),3.67,4.72,H.marble,box2(base,3.6,3.43,a));
  fault(k,base,a);
  k.slab(box2(top,3.17,3.15,a),14.35,6.12,H.marble,
    box2(at(top,a,-.34),2.31,2.36,a));
  k.record(base,3.74,3.5,3.67,7.64,a,H.pale,'broken shaft');
  k.record(top,3.1,3.12,11.24,9.23,a,H.marble,'cracked head');
  const peak=at(top,a,-.34);
  course(k,peak,a,20.47,2.54,2.51,.32);
  k.slab(box2(peak,2.31,2.36,a),20.79,3.17,H.brass,box2(peak,.038,.038,a));
  // The broken nose rests in a bronze cup sunk into the south face.
  // Keep its silhouette clear of the stone all the way up the spine.
  k.box(f(8.41),.52,1.62,15.32,1.07,H.bronze,a);
  k.box(f(8.17),.21,1.76,15.34,.29,H.brass,a);
  // Pack out the recessed plinth so the backs of both clock faces
  // are seated flush with the capitals above them.
  k.box(f(8.29),.72,2.26,.96,2.14,H.stone,a);
  k.box(f(10.6,1.99),2.26,.58,.96,2.14,H.stone,a);
  clock(k,f(7.89),2.04,1.08,0,false,330,120);
  clock(k,f(10.6,2.294),2.04,1.08,Math.PI/2,false,330,120);

  // This is one broken blade, pitched against the stone. Open daylight
  // through the eye and the missing foot to the right of its hub.
  for(const [x,w] of [[-5.32,8.28],[1.66,4.73]]){
    const q=f(x);
    k.box(q,w,3.21,0,.36,H.base,a);
    k.box(q,w-.18,2.97,.36,.23,H.brass,a);
    k.box(q,w-.47,2.64,.59,.29,H.stone,a);
    solid(k,q,w,3.21,a);
  }
  const eye=f(.89);
  hoop(k,eye,3.74,3.29,.87,1.49,H.ink,a);
  hoop(k,eye,3.74,2.75,.39,1.72,H.bronze,a);
  hoop(k,eye,3.74,2.46,.11,1.81,H.brass,a);
  cut([[-9.06,.78],[-2.97,.8],[-1.74,3.45],[-1.32,6.52]],1.44,H.dark);
  cut([[-1.35,6.56],[2.38,9.94],[1.91,6.77],[.21,6.5]],1.37,H.dark);
  cut([[2.11,6.63],[1.99,9.71],[4.77,11.54],[3.39,5.18]],1.39,H.ink);
  cut([[3.84,1.91],[5.99,.74],[4.83,.1],[2.97,1.68]],1.25,H.bronze);
  solid(k,f(4.58),3.2,1.29,a);
  const h=x=>.63+(x+9.57)*.856;
  const row=(x,w,t,y)=>[[-w,-t],[w,-t],[w,0],[-w,0]].map(([z,u])=>{
    const q=f(x,z);
    return [q[0],k.y+h(x)+y+u,q[1]];
  });
  for(const [w,t,shift,color] of [[.76,1.86,0,H.ink],[.88,.52,.19,H.brass],[.47,.18,.29,H.gold]]){
    const bar=(x,u)=>row(x,w*u,t*u,shift*u);
    k.shell(bar(-9.57,.07),bar(-6.61,1),color);
    k.shell(bar(-6.61,1),bar(5.54,1),color);
    k.shell(bar(5.54,1),bar(8.44,.029),color);
  }
  k.record(f(-.56),23.68,1.52,6.61,1.68,a,H.ink,'spine',Math.atan(.856));
  for(const x of [-5,-1.34,3.94])rod(k,f(x,-.91),f(x,.91),h(x),h(x),.22,H.bronze);
  rod(k,f(-6.47),f(5.59),h(-6.47)-1.63,h(5.59)-1.63,.22,H.brass,1.63);
  chase(k,f,a,h);
  // The cracked train has stopped. One wheel lies on its face and
  // the other sits in the broken shoe beneath the gilt edge.
  const upright=f(-4.86,2.06);
  wheel(k,upright,1.84,1.79,a,18,H.bronze);
  rod(k,upright,f(-4.86),1.84,1.84,.59,H.brass);
  solid(k,upright,3.63,1.13,a);
  const flat=f(8.31,5.15);
  gear(k,flat,.255,2.21,22,H.bronze);
  solid(k,flat,4.52,4.51,a);
  scatter(k,f,a);
  for(const [u,v,w,d,h] of [[-1.26,2.62,2.42,.73,.67],[2.9,2.72,2,1.32,.83],
    [5.11,1.76,1.21,1.03,1.33],[7.51,-2.22,1.51,1.3,1.07],[4.09,-4.39,2.84,1.56,1.41]]){
    const q=f(u,v);
    fragment(k,q,a,w,d,0,h,H.pale);
    k.record(q,w,d,0,h,a,H.pale,'spall');
    solid(k,q,w*1.16,d,a);
  }
}

function crack(k,p,t,r){
  const line=[[0,0],[.23,-.86],[.37,.15],[.51,-.33],[.78,.77],[.89,-.32],[1,.05]];
  const pt=([s,z],l)=>at(p,rad(t),z+l*(.52-.36*s),-s*r);
  for(let i=1;i<line.length;i++){
    const l=line[i-1],q=line[i];
    k.slab([pt(l,-1),pt(q,-1),pt(q,1),pt(l,1)],.064,.007,H.slate);
    if(i%2){
      const b=at(pt(q,1),rad(t),1.8,-2.2);
      k.slab([pt(l,1),pt(q,.42),b],.072,.005,H.slate);
    }
  }
}

// Inlaid brass rings need the polished upper surface only. Keep the
// separate gear teeth raised enough to cast a narrow shadow.
function inlay(k,p,r,w,y,c,n=96,start=0,end=360){
  const pt=(i,d)=>polar(p,d,start+(end-start)*i/n);
  for(let i=0;i<n;i++){
    const face=[pt(i,r-w),pt(i+1,r-w),pt(i+1,r),pt(i,r)];
    k.batch.face(face.map(([x,z])=>[x,k.y+y,z]),c,1,'smooth');
  }
}

function train(k,p,t){
  const q=polar(p,9.56,t),u=rad(t),phase=t%60?10:0;
  inlay(k,q,2.312,.401,.029,H.brass,36);
  inlay(k,q,2.229,.103,.033,H.bronze,36);
  inlay(k,q,1.958,.063,.034,H.gold,36);
  for(let j=0;j<4;j++){
    const a=u+rad(phase+j*45);
    k.box(q,4.14,.22,.025,.013,H.bronze,a);
    k.box(q,3.862,.093,.037,.008,H.brass,a);
  }
  for(let j=0;j<18;j++){
    const pt=(i,r)=>polar(q,r,j*20+i+phase);
    k.slab([pt(-5,2.253),pt(-3.7,2.489),pt(3.7,2.489),pt(5,2.253)],.023,.008,H.brass);
  }
  k.drum(q,.493,.04,.009,H.brass,12);
  k.drum(q,.315,.049,.008,H.bronze,12);
  k.drum(q,.19,.057,.006,H.ink,8);
  if(t===330)return;
  const pin=polar(p,phase?11.453:7.573,t+15),r=phase?.656:.482;
  inlay(k,pin,r,r*.291,.028,H.bronze,20);
  inlay(k,pin,.88*r,r*.107,.032,H.brass,20);
  for(let j=0;j<10;j++){
    const pt=(i,w)=>polar(pin,w*r,j*36+i);
    const teeth=[pt(-8,.912),pt(8,.912),pt(7,1.181),pt(-7,1.181)];
    k.batch.face(teeth.map(([x,z])=>[x,k.y+.031,z]),H.brass);
  }
  for(let j=0;j<3;j++)k.box(pin,r*1.63,.088,.021,.006,H.brass,u+j*Math.PI/3);
  k.drum(pin,r*.271,.027,.014,H.brass,8);
}

// The obelisk fell across XII. Its impact lifted two of the outer
// paving flags on the east side of the ring. The broken tops stay
// below the depth of a step and clear of the runner's circle.
function splitFlags(k,p){
  const patch=(t,h,outlines)=>{
    const point=([u,v])=>polar(p,21.31+v*4.43,t+u*15);
    inlay(k,p,25.74,4.43,.016,H.dark,4,t,t+15);
    for(const [i,outline] of outlines.entries()){
      const v=outline.map(point),n=v.length;
      const centre=v.reduce(([x,z],q)=>[x+q[0]/n,z+q[1]/n],[0,0]);
      const border=scale=>v.map(([x,z])=>[centre[0]+(x-centre[0])*scale,
        centre[1]+(z-centre[1])*scale]);
      const level=h[i],stone=i%3===2?H.pale:H.marble;
      k.slab(border(.955),.011,level-.035,H.stone);
      k.slab(border(.955),level-.024,.024,stone,border(.895));
    }
  };
  patch(60,[.061,.143,.112,.072,.16,.094],[
    [[0,0],[.39,0],[.24,.61],[0,.73]],
    [[0,.73],[.24,.61],[.69,1],[0,1]],
    [[.24,.61],[.39,0],[.66,.307],[.54,.65]],
    [[.39,0],[1,0],[1,.48],[.66,.307]],
    [[.24,.61],[.54,.65],[.69,1]],
    [[.54,.65],[.66,.307],[1,.48],[1,1],[.69,1]],
  ]);
  patch(75,[.099,.164,.082,.051,.074],[
    [[0,0],[.59,0],[.377,.394],[0,.217]],
    [[0,.217],[.377,.394],[.499,1],[0,1]],
    [[.377,.394],[.59,0],[.809,.71],[.499,1]],
    [[.59,0],[1,0],[1,1],[.809,.71]],
    [[.809,.71],[1,1],[.499,1]],
  ]);
  // Follow the fracture through the brass and into the adjacent course.
  // The light edge is the exposed side of the cut.
  const fissure=(path,w)=>{
    const r=path.map(([x,z])=>at(p,0,x,z));
    const edge=(i,x)=>{
      const [u,v]=r[Math.min(i+1,r.length-1)],[b,c]=r[Math.max(i-1,0)];
      const n=Math.hypot(u-b,v-c),t=x*w*(1-.89*i/(r.length-1))/n;
      return [r[i][0]-(v-c)*t,r[i][1]+(u-b)*t];
    };
    for(let i=1;i<r.length;i++){
      const bridge=(l,u,y,c)=>k.slab([edge(i-1,l),edge(i,l),edge(i,u),edge(i-1,u)],y,.007,c);
      bridge(-1,1,.066,H.ink);
      bridge(1,1.55,.068,H.white);
    }
  };
  fissure([[1,-18],[5,-16],[6.7,-16.5],[9,-12.8],[12,-12.1],
    [12.71,-10.02],[16.27,-8.16],[17.13,-6.81],[20.42,-6.98]],.318);
  fissure([[6.7,-16.5],[8.9,-17.11],[11,-16.14],[16.3,-18.43],[18.6,-17.46]],.19);
  fissure([[12.71,-10.02],[12.88,-7.11],[16.06,-5.78],[15.39,-4.78],[18.3,-2.34],[21.43,-2.43]],.225);
  fissure([[24.96,-6.81],[26.16,-6.02],[28.13,-6.29],[30.31,-4.892]],.154);
  for(const [x,z,w,d,h] of [[8,-15,2.1,1.27,.185],[10.3,-15.2,1.63,1.16,.158],
    [13.6,-10.2,1.84,1.22,.18],[16.8,-8.42,2.1,1.47,.23],[18.1,-7.47,1.08,.87,.162],
    [20.6,-3.15,1.59,1.12,.183],[22.3,-4.88,1.446,.75,.215],
    [26.59,-8.1,1.91,1.37,.194],[27.1,-5.1,1.88,1.56,.154],[28.66,-6.09,.97,.92,.17]]){
    const q=at(p,0,x,z),a=Math.atan2(x,-z);
    fragment(k,q,a,w,d,-.011,h+.011,H.pale);
    for(let j=0;j<4;j++){
      const chip=polar(q,.67*w+.212*j,x*131+79*j);
      fragment(k,chip,a+j,.483-.077*j,.351-.028*j,.004,.118-j*.014,j%2?H.pale:H.stone);
    }
  }
}

export function socket(k,p){
  // Leave the noon sector open where the shoe ripped through the
  // gear train. Scribe the split under the displaced obelisk.
  inlay(k,p,12.76,6.37,.019,H.ink);
  inlay(k,p,6.167,1.812,.016,H.slate);
  for(let i=0;i<24;i++){
    const t=i*15;
    k.bar(polar(p,i%2?5.636:4.341,t),polar(p,6.162,t),.082,.018,.011,H.brass);
    if(i%2===0)inlay(k,polar(p,5.208,t+7.5),.306,.091,.031,H.brass,12);
  }
  for(let i=0;i<12;i++){
    const t=i*30;
    if(i){
      train(k,p,t);
      const u=rad(t);
      numeral(k,polar(p,14.38,t),i,1.97,u,.031);
    }
    k.bar(polar(p,16.41,t),polar(p,20.61,t),.19,.027,.006,H.bronze);
    for(let j=-2;j<=2;j++){
      const v=t+j*6;
      k.box(polar(p,15.96,v),j?.116:.262,j?.28:.57,.032,.006,H.brass,rad(v));
    }
  }
  for(const [r,w] of [[3.72,.37],[4.16,.17],[6.47,.36],[7.14,.32],[12.41,.4],
    [12.97,.22],[15.6,.16],[16.42,.16],[19.44,.15],[20.18,.39],[21.17,.15]])
    inlay(k,p,r,w,.047,H.bronze,96,8,352);
  for(const r of [3.658,6.303,12.379,16.413,20.174])inlay(k,p,r,.079,.051,H.brass,96,8,352);
  for(let i=1;i<12;i++){
    const t=i*30,pt=(x,r)=>at(p,rad(t),x,-r);
    const diamond=(w,h)=>[pt(-w,18.023),pt(0,18.023+h),pt(w,18.023),pt(0,18.023-h)];
    k.slab(diamond(.704,1.597),.039,.011,H.bronze);
    k.slab(diamond(.509,1.167),.05,.009,H.ink);
    k.slab(diamond(.129,.777),.059,.004,H.gold);
  }
  // Large flags with alternating radial joints. Recesses interrupt
  // the line of the inner ring rather than extending into the yard.
  for(let i=0;i<24;i++){
    const a=i*15;
    if(i===4||i===5)continue;
    inlay(k,p,25.64,4.32,.015,i%2?H.marble:0xd4cbbb,3,a+.1,a+14.9);
    k.bar(polar(p,21.32,a),polar(p,25.82,a),i%3?.102:.26,.018,.004,H.bronze);
    if(i%3===1){
      const q=polar(p,23.52,a+7.5);
      inlay(k,q,1.71,.17,.023,H.brass,24);
      for(const s of both)k.box(q,2.89,.21,.024,.005,H.bronze,rad(a+7.5+s*45));
    }
  }
  inlay(k,p,25.81,.19,.024,H.bronze);
  k.drum(p,3.52,.011,.01,H.base,40);
  inlay(k,p,3.36,.41,.029,H.brass,40);
  k.drum(p,1.39,.032,.018,H.ink,16);
  k.drum(p,.83,.05,.01,H.bronze,16);
  for(let i=0;i<8;i++)k.drum(polar(p,2.71,45*i),.146,.027,.016,H.gold,8);
  for(const s of both)k.bar(polar(p,3.34,90*s),polar(p,36.31,90*s),.294,.049,.006,H.brass);
  crack(k,polar(p,6.32,0),-28,17.45);
  crack(k,polar(p,10.23,0),39,15.02);
  crack(k,polar(p,14.63,0),98,6.74);
  splitFlags(k,p);
}
