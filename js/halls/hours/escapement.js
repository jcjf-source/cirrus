// A load-bearing frame around a glazed inspection well. Divide each
// edge of the actual deck, so even the short chamfers land on a joint.
import { H, at, angle, len, lerp, polar, rad, motion } from './kit.js';
import { race } from './zenith-works.js';

export function framedWell(k,p,r) {
  const room=k.part,P=room.outline;
  k.fit?.decks.push({P,y:k.y});
  k.c.keel(k,p,P,Math.min(29,room.bound*.88));
  const edges=P.flatMap((u,i)=>{
    const v=P[(i+1)%P.length],n=Math.ceil(len(u,v)/3.26);
    return Array.from({length:n},(_,j)=>lerp(u,v,j/n));
  });
  for(const [i,l] of edges.entries()){
    const u=edges[(i+1)%edges.length];
    const radial=(q,d)=>at(p,angle(p,q),d);
    const span=(f,t,y,h,col)=>k.slab([radial(l,r),lerp(p,l,f),lerp(p,u,f),radial(u,r)],y,h,col,
      [radial(l,r),lerp(p,l,t),lerp(p,u,t),radial(u,r)]);
    span(.791,.938,-7.2,4.85,H.base);
    span(.937,.99,-2.35,.78,H.stone);
    span(.993,.993,-1.57,.31,H.bronze);
    span(1,1,-1.26,.74,H.pale);
    span(1.006,1.006,-.52,.458,H.seam);
    const a=lerp(l,u,.006),b=lerp(u,l,.006);
    const n=Math.ceil((Math.min(len(p,a),len(p,b))-r)/4.72);
    for(let j=0;j<n;j++) {
      const slab=(v,d)=>lerp(radial(v,r),v,d);
      const near=j/n,far=(j+1)/n-.002;
      k.slab([slab(a,near),slab(a,far),slab(b,far),slab(b,near)],-.066,.066,(i+j)%3?H.marble:H.pale);
    }
  }
  // The back is below every wheel. The visible surface and ray-pick
  // plane are the same flush piece of crystal, supported on the lip.
  k.drum(p,r+.13,-7.21,.41,H.ink,72);
  race(k,p,r+.04,.334,-6.84,6.72,H.dark);
  for(let j=0;j<16;j++){
    const a=rad(22.5*j),q=at(p,a,0,-r+.17);
    k.box(q,.51,.37,-6.84,6.72,H.iron,a);
    k.box(q,.68,.51,-.56,.43,H.bronze,a);
  }
  race(k,p,r+.078,.454,-.31,.19,H.bronze);
  k.layer='crystal';
  k.drum(p,r+.016,-.12,.12,0x93b6c6,96);
  k.layer='deck';
  for(const [d,w,y,c] of [[.39,.693,.009,H.bronze],[.29,.114,.015,H.brass],
    [-.162,.081,.017,H.gold],[.72,.079,.019,H.brass]])
    race(k,p,r+d,w,0,y,c);
  for(let j=0;j<48;j++){
    const q=polar(p,r+.01,7.5*j);
    k.drum(q,.086,.007,.024,H.brass,8,.064,rad(j*7.5));
    k.box(q,.085,.016,.031,.004,H.iron,rad(j*7.5+45));
  }
}

// A toothed crown and a socket for a fixed bearing. The tooth tips
// sit a little inside the root circle of the following wheel.
export function pinion(k,p,y,n,pitch,rate,phase=0,spokes=8){
  const r=n*pitch,thick=pitch*2.03,step=360/n;
  k.drum(p,.112*r,-6.84,6.84+y+thick*.66,H.iron,16);
  k.drum(p,.263*r,y-1.02,.59,H.bronze,24,.191*r);
  k.drum(p,.138*r,y+thick*.61,.081,H.gold,16,.097*r);
  // A stopped clock still has to mesh. Bake its tooth phase into the
  // casting so the stationary train can stay in the room's deck mesh.
  const offset=rate===0?-phase*180/Math.PI:0;
  const cast=()=>{
    const low=y-thick/2;
    race(k,p,r-pitch,.142*r,low,thick,H.bronze,n*2);
    race(k,p,r-pitch,.097*r,y+thick/2,.059,H.brass,n*2);
    race(k,p,r-pitch-.119*r,.021*r,y+thick/2,.031,H.gold,n*2);
    race(k,p,.222*r,.112*r,low-.076,thick+.119,H.brass,n);
    race(k,p,.194*r,.035*r,y+thick/2+.043,.019,H.bronze,n);
    for(let j=0;j<n;j++){
      const tip=(h,t)=>polar(p,r+pitch*h,(j+t)*step+offset);
      k.slab([tip(-1.13,-.215),tip(.812,-.162),tip(.812,.162),tip(-1.13,.215)],
        low+.022,thick-.044,H.brass);
    }
    for(let j=0;j<spokes;j++){
      const a=rad(j*360/spokes+offset),to=(x,d)=>at(p,a,x*r,-d*r);
      k.bar(to(0,.11),to(0,.879-1/n),.081*r,low+.03,thick-.07,H.bronze);
      k.bar(to(0,.22),to(0,.86-1/n),.029*r,y+thick/2-.04,.051,H.brass);
      k.drum(to(0,.787-1/n),.023*r,y+thick/2+.011,.079,H.gold,8);
      for(const s of [-1,1])for(const [from,end,w] of [[.408,.202,.117],[.614,.872-1/n,.141]]){
        k.slab([to(0,from),to(0,end),to(s*w,end)],low+.061,thick-.122,H.brass);
      }
    }
  };
  if(rate===0)cast();
  else motion(k,p,y,0,'turn',rate/n,cast,phase);
}

// The central winding wheel meshes with two escorts. Offset both by
// half a tooth at their respective contact angles.
export function gearBed(k){
  const p=[k.part.x,k.part.z],q=at(p,0,-2.34),r=10.87;
  const pitch=.175,main=34,small=16,rate=4.7;
  framedWell(k,p,r);
  pinion(k,q,-1.14,main,pitch,rate);
  for(const a of [54,126]){
    const v=polar(q,pitch*(main+small),a);
    pinion(k,v,-1.14,small,pitch,-rate,(Math.PI-rad(a)*(main+small))/small);
  }
  for(let j=0;j<12;j++){
    const a=rad(15+j*30);
    k.bar(at(p,a,0,-1.6),at(p,a,0,-r),.55,-5.18,.58,H.base);
    const bracket=at(p,a,0,-r+.64);
    k.box(bracket,.99,1.33,-4.64,1.55,H.iron,a);
    k.box(bracket,1.32,1.41,-3.12,.23,H.brass,a);
  }
  k.drum(p,2.01,-6.98,2.85,H.dark,20);
  // The grate is the chord joining the two bridge mouths. Cut each
  // longitudinal to the circle, then carry its inlay out to the lip.
  const road=id=>k.c.lay.road(id);
  const lip=(b,t)=>at(b.A,angle(b.A,b.C),t);
  const from=lip(road('p-first-gear'),road('p-first-gear').s1);
  const to=lip(road('p-gear-dial'),road('p-gear-dial').s0);
  const a=angle(from,to),L=len(from,to);
  const d=(p[0]-from[0])*Math.cos(a)+(p[1]-from[1])*Math.sin(a);
  const foot=at(from,a,d),offset=(foot[1]-p[1])*Math.cos(a)-(foot[0]-p[0])*Math.sin(a);
  const atGrate=(x,z=0)=>at(foot,a,x,z);
  const half=z=>Math.sqrt(r*r-(z+offset)**2);
  for(const s of [-1,1])for(const i of [0,1]){
    const z=s*(1.196+i*.31),x=half(z);
    k.bar(atGrate(-x,z),atGrate(x,z),i?.091:.229,-.31,.33,i?H.brass:H.bronze);
    if(!i)k.bar(atGrate(-d,z),atGrate(L-d,z),.092,.02,.009,H.gold);
  }
  for(const x of [-d+.26,L-d-.26])
    k.bar(atGrate(x,-1.63),atGrate(x,1.63),.25,.025,.012,H.bronze);
  const count=Math.floor(half(0)/.6);
  for(let j=-count;j<=count;j++)k.box(atGrate(j*.6),.084,2.29,-.114,.126,H.brass,a);

}

// Five fixed axes connect the sun to a free internal ring. All three
// pitch circles share a module. At the contact line between the sun
// and each planet a tooth meets a space, including after a full turn.
export function sandBed(k){
  const p=[k.part.x,k.part.z],pitch=.107,y=-1.21,rate=3.71;
  framedWell(k,p,10.03);
  pinion(k,p,y,40,pitch,rate,0,10);
  for(let j=0;j<5;j++){
    const a=72*j,q=polar(p,60*pitch,a);
    pinion(k,q,y,20,pitch,-rate,Math.PI/20,5);
    k.bar(p,q,.477,-3.16,.74,H.bronze);
    k.bar(q,polar(p,9.94,a),.62,-3.14,.69,H.iron);
    k.drum(q,.512,-2.91,.966,H.brass,12,.398);
  }
  k.drum(p,1.217,-3.53,1.319,H.bronze,20,.924);
  race(k,p,9.78,.63,-3.42,1.93,H.iron);
  race(k,p,9.78,.73,-1.49,.089,H.brass);
  // The continuous thrust bearing bears on a circle of stone brackets.
  for(let j=0;j<20;j++){
    const a=18*j;
    k.box(polar(p,9.49,a),1.16,.94,-6.84,5.354,H.dark,rad(a));
    k.record(polar(p,9.415,a),1.16,.73,-1.49,.089,rad(a),H.brass,'thrust bearing');
  }
  race(k,p,5.14,.19,-4.07,.61,H.bronze);
  race(k,p,5.14,.093,-3.46,.059,H.brass);
  for(let j=0;j<10;j++){
    const q=polar(p,5.047,j*36);
    k.drum(q,.188,-6.91,2.94,H.iron,10);
    k.drum(q,.211,-4.31,.239,H.brass,12,.238);
  }
  motion(k,p,y,0,'turn',-rate/80,()=>{
    const r=pitch*80;
    race(k,p,9.47,9.47-r-pitch,y-.191,.32,H.bronze,160);
    race(k,p,9.42,.172,y+.129,.107,H.gold,160);
    race(k,p,8.861,.132,y+.129,.085,H.brass,160);
    for(let j=0;j<80;j++){
      const atTip=(w,t)=>polar(p,r+w*pitch,(j+t)*4.5);
      k.slab([atTip(1.17,-.22),atTip(-.8,-.166),atTip(-.8,.166),atTip(1.17,.22)],
        y-.113,.227,H.brass);
      if(!(j%4)){
        const q=polar(p,9.034,4.5*j);
        k.drum(q,.087,y+.129,.064,H.brass,8);
        // race() emits faces directly. Include its web under each stud
        // in the same support check as the individual hub and screws.
        k.record(polar(p,9.069,4.5*j),.712,.801,y-.191,.32,rad(4.5*j),H.bronze,'gear web');
      }
    }
  });
}
