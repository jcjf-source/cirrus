// A horizontal sundial on the approach to Noon. Its north line climbs
// the central stair. The two southern inlays follow the hour roads.
import { H, at, angle, rad, len, polar, numeral } from './kit.js';
import { both } from './east-frame.js';

const latitude=rad(45),S=Math.sin(latitude),C=Math.cos(latitude);
const angleOf=hour=>Math.atan2(S*Math.sin(rad(15*hour)),Math.cos(rad(15*hour)))*180/Math.PI;

// Enamel and wire sit flush in the marble. Only the top is exposed.
// Adjacent facets of an arc share their mitre, even at the last cut.
function strip(k,p,a,b,r,w,h,c,n){
  const pt=(v,R)=>{
    const [x,z]=polar(p,R,v);
    return [x,k.y+h,z];
  };
  let outer=pt(a,r),inner=pt(a,r-w);
  for(let i=1;i<=n;i++){
    const v=a+(b-a)*i/n,l=pt(v,r),m=pt(v,r-w);
    k.batch.face([outer,inner,m,l],c,1,'smooth');
    outer=l;inner=m;
  }
}

// Traces of the tip of a polar style on the solstices and equinox.
// The hour lines all converge at the foot of the style. With the sun
// on the equator the day's trace is a straight line across the dial.
function seasons(k,p){
  const height=2.49,rim=10.17;
  for(const delta of [-23.44,0,23.44]){
    const tilt=S*Math.tan(rad(delta));
    const point=t=>{
      const d=tilt+C*Math.cos(t);
      return at(p,0,height*Math.sin(t)/d,-height*Math.cos(t)/(S*d));
    };
    // Work up to the rim or sunset, whichever comes first. The winter
    // branch meets the marble well before its unbounded end.
    let l=0,u=Math.min(Math.PI/2,Math.acos(-tilt/C));
    for(let j=0;j<18;j++){
      const m=(l+u)/2;
      if(len(point(m),p)>rim)u=m;else l=m;
    }
    // Extrude the two edges perpendicular to the curve. A single
    // continuous strip also avoids overlapping bars on the straight.
    const edge=t=>{
      const [x,z]=point(t),dx=C+tilt*Math.cos(t),dz=tilt*Math.sin(t)/S;
      const w=(delta?.052:.077)/Math.hypot(dx,dz);
      return both.map(s=>[x+s*w*dz,k.y+.053,z-s*w*dx]);
    };
    const n=delta?Math.ceil(l*48):1;
    let prev=edge(-l);
    for(let j=1;j<=n;j++){
      const q=edge(l*(2*j/n-1));
      k.batch.face([prev[0],q[0],q[1],prev[1]],delta?H.brass:H.bronze,1,'smooth');
      prev=q;
    }
    for(let j=1;rad(15*j)<l;j++)for(const s of both){
      const q=point(s*rad(15*j));
      k.drum(q,.162,.053,.009,H.bronze,8,.137);
      k.drum(q,.088,.062,.006,H.gold,8);
    }
  }
}

function approaches(k,p){
  for(const s of both){
    const road=k.c.lay.road(s<0?'p-west-apron':'p-east-apron');
    const a=angle(p,road.A),pt=(u,v=0)=>at(p,a,u,v);
    const end=len(p,at(road.A,angle(road.A,road.C),road.s1));
    const star=pt(13.41);
    // The diagonal line is interrupted only by the small sun on the
    // lip. Each side returns along the same bearing as the incoming road.
    k.bar(pt(2.01),pt(13.41),.782,.029,.009,H.blue);
    for(const v of both){
      k.bar(pt(1.45,v*.252),pt(13.41,v*.522),.144,.038,.008,H.brass);
      k.bar(pt(13.41,v*.522),pt(end,v*1.157),.206,.023,.007,H.bronze);
      k.bar(pt(13.41,v*.707),pt(end,v*1.459),.139,.026,.007,H.brass);
    }
    for(let j=0;j<5;j++){
      const u=4.13+1.437*j;
      k.slab([pt(u-.591),pt(u,-.237),pt(u+.392),pt(u,.237)],.039,.007,H.gold);
    }
    k.drum(star,2.161,.029,.017,H.bronze,32);
    k.drum(star,1.961,.046,.009,H.marble,32);
    strip(k,star,0,360,1.821,.066,.059,H.brass,40);
    for(let j=0;j<12;j++){
      const t=j*30;
      k.slab([polar(star,.58,t-12),polar(star,j%3?.969:1.682,t),
        polar(star,.58,t+12)],.058,.007,H.bronze);
    }
    k.drum(star,.623,.059,.009,H.brass,24,.517);
    k.drum(star,.326,.068,.013,H.gold,16,.267);
  }
}

// Two leaves of blue enamel flank an unnumbered noon. Half-hour
// divisions are projected onto the hour track before the numerals
// are cut, so the intervals widen towards six on either side.
export function sundial(k,p){
  strip(k,p,-96,96,15.17,4.31,.025,H.bronze,96);
  strip(k,p,-95.66,95.66,14.86,3.74,.029,H.brass,96);
  strip(k,p,-95,95,14.72,3.46,.032,H.ink,96);
  for(const s of both){
    for(let j=1;j<=6;j++){
      const a=angleOf(j-.5),b=j===6?94.41:angleOf(j+.5);
      const u=s*angleOf(j);
      const mid=j===6?s*87.717:u;
      strip(k,p,s<0?-b+.51:a+.51,s<0?-a-.51:b-.51,14.571,3.166,.035,H.blue,8);
      numeral(k,polar(p,12.975,mid),s<0?12-j:j,1.771,rad(mid),.039,H.gold);
      const to=r=>polar(p,r,u);
      if(j<6){
        const cut=r=>polar(p,r,s*b);
        k.bar(cut(11.18),cut(14.799),.093,.036,.01,H.brass);
      }
      k.bar(to(2.321),to(11.33),j%3?.161:.294,.032,.008,H.bronze);
      k.bar(to(2.324),to(11.312),j%3?.053:.11,.04,.006,H.gold);
      const q=polar(p,10.421,u);
      k.drum(q,.199,.047,.009,H.bronze,10);
      k.drum(q,.117,.056,.006,H.gold,8);
    }
    for(let i=1;i<36;i++){
      const a=s*angleOf(i/6);
      k.box(polar(p,10.739,a),i%3?.067:.104,i%3?.343:.651,.038,.008,H.brass,rad(a));
    }
  }
  for(const [r,w] of [[10.58,.168],[11.039,.29],[15.113,.139],[15.546,.147]])
    strip(k,p,-95,95,r,w,.042,H.brass,84);
  seasons(k,p);
  approaches(k,p);
  // Both six o'clock lines point to the registers at the ends of the terrace.
  for(const s of both){
    k.bar(at(p,0,s*15.12),at(p,0,s*20.41),.394,.031,.011,H.bronze);
    k.bar(at(p,0,s*15.12),at(p,0,s*20.18),.113,.042,.007,H.gold);
  }
  const stair=k.c.lay.road('p-apron-noon'),a=angle(stair.A,stair.C);
  const lip=at(stair.A,a,stair.s0),tip=(x,z)=>at(p,a,z,x);
  for(const s of both){
    k.bar(tip(.537*s,14.639),at(lip,a,0,.537*s),.206,.024,.009,H.brass);
    k.slab([tip(0,2.201),tip(1.039*s,11.925),tip(0,18.761)],.054,.008,H.bronze);
    k.slab([tip(0,3.417),tip(.786*s,11.957),tip(0,17.416)],.062,.009,s<0?H.gold:H.brass);
    k.slab([tip(0,10.943),tip(.449*s,12.522),tip(0,14.018)],.071,.007,H.blue);
  }
  k.drum(p,2.818,.046,.013,H.bronze,48);
  k.drum(p,2.652,.059,.012,H.brass,48);
  k.drum(p,2.471,.071,.008,H.white,48);
  for(const s of both){
    strip(k,p,s<0?-90:90,s<0?90:270,1.743,1.002,.082,s<0?H.gold:H.blue,32);
    k.drum(at(p,0,s*2.111),.183,.078,.008,H.bronze,8);
  }
  k.drum(p,.821,.08,.012,H.bronze,24,.759);
  k.drum(p,.689,.092,.013,H.brass,20,.601);
  k.drum(p,.363,.105,.009,H.iron,12,.304);
}
