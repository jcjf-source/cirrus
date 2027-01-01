// The Back of Noon stopped at the thirteenth hour. Retain a steady
// floor under the echo of the player's dash. The hands and small dial
// sit above the glass, the six different pinions below it.
import { H, at, polar, rad, numeral } from './kit.js';
import { both } from './east-frame.js';
import { framedWell, pinion } from './escapement.js';
import { race } from './zenith-works.js';

export function line(k,p,r,w,y,c,n=72,from=0,to=360) {
  const pair=j=>[r,r-w].map(d=>{
    const [x,z]=polar(p,d,from+(to-from)*j/n);
    return [x,k.y+y,z];
  });
  let [l,u]=pair(0);
  for(let j=1;j<=n;j++){
    const [m,v]=pair(j);
    k.batch.face([l,u,v,m],c,1,'smooth');
    l=m;u=v;
  }
}

function leaf(k,points,y,c){
  const face=points.map(([x,z])=>[x,k.y+y,z]);
  const area=points.reduce((sum,[x,z],i)=>{
    const q=points[(i+1)%points.length];
    return sum+x*q[1]-z*q[0];
  },0);
  k.batch.face(area>0?face.reverse():face,c,1,'band');
}

// One frozen movement below the crystal. The long bearings hold the
// pinion axles on the radial lines from the original six inlays.
export function counterplateBed(k){
  const p=[k.part.x,k.part.z],r=13.37,pitch=.144,driver=36,level=-.93;
  framedWell(k,p,r);
  race(k,p,12.83,1.23,-4.98,.86,H.slate);
  race(k,p,12.53,.17,-4.12,.2,H.bronze);
  race(k,p,6.58,.76,-4.22,.71,H.bronze);
  k.drum(p,2.64,-6.81,3.04,H.dark,40,2.21);
  k.drum(p,2.38,-3.77,.41,H.brass,40,1.96);
  pinion(k,p,level,driver,pitch,0,0,12);
  for(const [t,n] of [[48,26],[126,14],[175,20],[237,24],[290,16],[324,12]]){
    const distance=(driver+n)*pitch,q=polar(p,distance,t);
    const along=R=>polar(p,R,t);
    const phase=(Math.PI-rad(t)*(driver+n))/n;
    k.bar(along(1.66),along(13.15),.984,-3.9,.83,H.iron);
    k.bar(along(1.85),along(13.15),.211,-3.07,.119,H.bronze);
    k.drum(q,1.13,-3.06,.23,H.brass,20);
    k.drum(q,.96,-2.83,.92,H.dark,20,.51);
    pinion(k,q,level,n,pitch,0,phase,6);
    // A shallow annular scale on the largest of the verge wheels.
    if(n===26){
      const R=n*pitch-pitch;
      const h=pitch*2.03/2;
      race(k,q,R-.008,.31,level+h+.059,.042,H.sand,72);
      for(let j=0;j<72;j++){
        const d=j%6?.124:.227;
        // race() emits faces directly. Include the real casting and
        // annular scale under each graduation in the support check.
        const web=.142*n*pitch;
        k.record(polar(q,R-web/2,j*5),.31,web,level-h,2*h,
          rad(j*5),H.bronze,'gear web');
        k.record(polar(q,R-.17,j*5),.31,.31,level+h,.101,
          rad(j*5),H.sand,'graduated rim');
        k.box(polar(q,R-.044-d/2,j*5),.035,d,level+h+.101,.013,H.bronze,rad(j*5));
      }
    }
  }
  // The steel ties are below the glass and above the tooth tips.
  for(let j=0;j<12;j++){
    const t=j*30;
    k.bar(polar(p,3.94,t),polar(p,r-.09,t),.242,-.39,.27,H.iron);
    k.bar(polar(p,4.12,t),polar(p,r-.28,t),.069,-.166,.048,H.brass);
  }
  k.drum(p,4.49,-.47,.35,H.bronze,60);
  race(k,p,4.94,.58,-.45,.33,H.iron,60);
}

function register(k,p){
  k.drum(p,5.14,.028,.026,H.ink,72);
  for(const [r,w,m] of [[5.22,.22,H.bronze],[4.96,.11,H.gold],[4.79,.34,H.brass],
    [4.37,1.46,H.dark],[2.9,.18,H.brass],[2.47,2.46,H.blue],[1.373,.079,H.gold]])
    line(k,p,r,w,.059,m);
  for(let j=0;j<72;j++){
    const a=rad(5*j),f=(x,u)=>at(p,a,x,-u);
    leaf(k,[f(-.043,4.517),f(.043,4.517),f(.043,4.737),f(-.043,4.737)],.064,
      j%6?H.bronze:H.gold);
    if(j%6)continue;
    numeral(k,f(0,3.633),j/6||12,1.097,a,.065,H.sand);
    leaf(k,[f(-.126,1.375),f(.126,1.375),f(0,2.416)],.064,H.brass);
  }
}

function hand(k,p,t,l,b,w,h){
  const a=rad(t),heel=polar(p,b,t+180);
  const f=(u,v)=>at(p,a,u,-v);
  k.bar(heel,f(0,l-.514),w,h,.009,H.bronze);
  k.bar(heel,f(0,l-.375),.532*w,h+.009,.004,H.gold);
  line(k,heel,.803,.264,h+.011,H.brass,24);
  line(k,heel,.579,.072,h+.013,H.gold,24);
  for(const s of both){
    const q=[f(0,l+.611),f(.598*s,l-1.268),f(0,l-1.829)];
    k.slab(q,h+.007,.007,s>0?H.gold:H.brass);
  }
  k.drum(f(0,l-1.006),.131,h+.013,.003,H.bronze,8);
}

// The radial joints taper to an arch, with a punched trefoil in
// each spandrel. Keep the XIII and the mouth of the slot unobscured.
function spandrel(k,p,t){
  const a=rad(t),f=(u,v)=>at(p,a,u,-v);
  for(const s of both){
    const edge=(j,w)=>{
      const q=rad(90*j/12);
      return f(s*(3.526-(3.48+w)*Math.cos(q)),24.39-(3.461+w)*Math.sin(q));
    };
    for(let j=0;j<12;j++){
      leaf(k,[edge(j,0),edge(j+1,0),edge(j+1,.135),edge(j,.135)],.031,H.bronze);
      leaf(k,[edge(j,0),edge(j+1,0),f(0,20.865)],.026,H.brass);
    }
    line(k,f(s*.61,21.48),.282,.169,.034,H.bronze,12);
    leaf(k,[f(0,22.594),f(s*.861,21.28),f(0,21.646)],.034,H.bronze);
  }
  k.drum(f(0,21.382),.244,.028,.008,H.gold,12);
}

export function chapter(k,p) {
  line(k,p,20.51,1.66,.025,H.iron,120);
  // Leave a break for the final crossing. The five seals cover this
  // outer race at the foot of their respective spokes.
  line(k,p,31.083,1.331,.022,H.base,160,9,351);
  line(k,p,31.126,.143,.025,H.bronze,160,9,351);
  line(k,p,30.921,.084,.025,H.brass,160,9,351);
  for(let i=4;i<=116;i++){
    const f=(u,v)=>at(p,rad(3*i),u,-v);
    leaf(k,[f(-.063,30.816),f(.063,30.816),f(.048,30.31),f(-.048,30.31)],.025,H.sand);
  }
  for(const [r,w,m] of [[5.49,.08,H.brass],[7.46,.17,H.bronze],[12.91,.13,H.brass],
    [13.59,.61,H.bronze],[13.74,.13,H.brass],[14.11,.18,H.bronze],[18.52,.17,H.bronze],
    [19,.42,H.brass],[20.72,.45,H.bronze],[20.99,.19,H.brass]])
    line(k,p,r,w,.029,m,120);
  line(k,p,29.88,.19,.029,H.bronze,160,9,351);
  for(let i=0;i<12;i++){
    const a=rad(i*30),f=(u,v)=>at(p,a,u,-v);
    if(i)spandrel(k,p,30*i);
    if(i%3===0)numeral(k,f(0,19.623),i||12,1.072,a,.032,H.sand);
    const v=(x,u)=>at(p,a+Math.PI/12,x,-16.39-u);
    for(const s of both)for(const w of both)
      leaf(k,[v(0,0),v(0,.901*s),v(.228*w,.24*s),v(.696*w,0)],.039,
        w*s>0?H.brass:H.bronze);
  }
  register(k,p);
  hand(k,p,57,12.91,4.16,.33,.079);
  hand(k,p,218,9.63,3.4,.48,.097);
  k.drum(p,1.026,.051,.057,H.bronze,32);
  k.drum(p,.772,.108,.006,H.brass,24);
  k.drum(p,.511,.114,.004,H.gold,16);
}

// The split iris from the Thirteenth Shaft repeats at the foot of the
// stair. A seam across the dark sill continues either side of XIII.
export function iris(k,p,a){
  k.drum(p,5.317,.009,.013,H.ink,72);
  for(const r of [4.741,5.221,6.351,8.174])line(k,p,r,.083,.03,H.brass);
  for(let j=0;j<36;j++){
    const t=a+rad(10*j),f=(x,u)=>at(p,t,x,-u);
    const b=j%3?4.321:3.832;
    leaf(k,[f(-.141,4.76),f(.09,4.76),f(.193,b)],.028,H.brass);
    leaf(k,[f(-.019,4.76),f(-.171,b),f(.193,b)],.029,H.bronze);
    if(j%3!==0)k.drum(f(0,7.189),.122,.022,.007,H.brass,8);
  }
  for(const s of both)k.bar(at(p,a,0,s*2.379),at(p,a,0,s*5.331),.094,.023,.007,H.gold);
}

export function ratchet(k,p,r,n,y){
  const d=r*2.76/n;
  line(k,p,r,d*.57,y,H.brass,n);
  line(k,p,r+d*1.253,d*.209,y,H.bronze,n);
  for(let j=0;j<n;j++){
    const pt=(u,v)=>at(p,rad(j*360/n),u*d,-r-v*d);
    leaf(k,[pt(-.461,-.267),pt(-.327,.789),pt(.416,.789),pt(.533,-.267)],y+.002,H.brass);
    leaf(k,[pt(-.461,-.267),pt(-.327,.789),pt(-.112,.671),pt(-.283,-.267)],y+.004,H.bronze);
  }
}

export function index(k,p){
  ratchet(k,p,8.139,64,.032);
  for(let j=0;j<12;j++){
    const f=(u,x)=>at(p,rad(30*j),u,-x);
    line(k,f(0,6.52),.882,.096,.038,H.brass,24);
    k.drum(f(0,6.52),.163,.032,.009,H.bronze,10);
    if(j%3)continue;
    k.drum(f(0,10.268),.563,.023,.011,H.iron,16);
    k.drum(f(0,10.268),.433,.034,.011,H.brass,12);
    for(const s of both)
      leaf(k,[f(0,9.132),f(1.681*s,9.956),f(1.429*s,10.178),f(0,9.484)],.033,H.bronze);
  }
  for(const j of [45,135,225,315]){
    const t=rad(j);
    k.bar(at(p,t,0,-8.679),at(p,t,0,-15.643),.196,.024,.006,H.bronze);
    k.drum(at(p,t,0,-12),.328,.029,.01,H.brass,12);
  }
}
