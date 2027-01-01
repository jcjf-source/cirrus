// The Long Swing. Four quarters share one sun wheel, with a faster
// pinion in the outer corner of each. The crystal is continuous under
// the four ivory ribs so even the centre is level with the paving.
import { H,at,angle,rad,polar,rod,numeral } from './kit.js';
import { framedWell,pinion } from './escapement.js';
import { race } from './zenith-works.js';
import { both,hours } from './east-frame.js';

const well=12.71;

// The central spider rests on four masonry ledges, well below the
// spokes. Each upright bearing sits on the same radius as its wheel.
export function twinBed(k){
  const p=[k.part.x,k.part.z],pitch=.123,y=-1.162,rate=3.71;
  const sun=28,large=32,small=14;
  framedWell(k,p,well);
  race(k,p,well-.34,.426,-5.61,.647,H.bronze);
  race(k,p,well-.36,.183,-4.966,.114,H.brass);
  race(k,p,well-.327,.121,-2.576,.143,H.brass);
  k.drum(p,1.45,-6.81,3.166,H.dark,24,.922);
  k.drum(p,.967,-3.69,.339,H.brass,24,.721);
  pinion(k,p,y,sun,pitch,rate,0,7);
  for(let j=0;j<4;j++){
    const a=45+90*j,axis=rad(a),q=polar(p,(sun+large)*pitch,a);
    // The tooth phases are measured from twelve, with signed rotations
    // about +Y. On the line of contact a tooth must always meet a gap.
    const phase=(Math.PI-(sun+large)*axis)/large;
    pinion(k,q,y,large,pitch,-rate,phase);
    const next=rad(a+78),r=at(q,next,0,-(large+small)*pitch);
    const follower=(Math.PI-(large+small)*next-large*phase)/small;
    pinion(k,r,y,small,pitch,rate,follower,5);
    const end=polar(p,well-.12,a),foot=at(p,angle(p,r),well-.17);
    k.bar(p,end,.877,-4.98,.76,H.iron);
    k.bar(q,r,.48,-4.76,.611,H.bronze);
    k.bar(r,foot,.54,-4.71,.581,H.bronze);
    k.box(end,1.794,1.511,-6.84,3.29,H.base,axis);
    for(const s of both){
      const brace=at(q,axis,s*2.11);
      rod(k,q,brace,-2.94,-4.32,.31,H.bronze);
      k.bar(brace,q,.369,-4.64,.491,H.iron);
    }
    for(const [v,d] of [[q,.86],[r,.437]]){
      k.drum(v,d,-4.388,1.46,H.bronze,16,.84*d);
      k.drum(v,d*.95,-3.213,.263,H.brass,16);
      k.drum(v,d*.73,-2.96,.881,H.iron,16,.542*d);
    }
  }
}

// Follow each fitted centreline all the way to the chapter ring. The
// lower west bridge is eccentric. Compute both ends of every inlay
// against the circle, including those on opposite sides of that road.
export function bearing(k,p,id,end,radius){
  const b=k.c.lay.road(id),a=angle(b.A,b.C);
  const mouth=at(b.A,a,end?b.s1:b.s0),t=end?a+Math.PI:a;
  const X=mouth[0]-p[0],Z=mouth[1]-p[1];
  const run=X*Math.cos(t)+Z*Math.sin(t),side=Z*Math.cos(t)-X*Math.sin(t);
  const atRing=(r,v)=>at(mouth,t,Math.sqrt(r*r-(side+v)**2)-run,v);
  const outer=(u,v)=>at(mouth,t,u,v);
  const out=9.86;
  for(const s of both){
    const line=(v,w,h,c)=>k.bar(atRing(radius,v*s),outer(out,v*s),w,h,.009,c);
    line(1.34,.621,.014,H.bronze);
    line(1.34,.274,.023,H.brass);
    line(.839,.101,.013,H.bronze);
    const v=s*(b.w-.89);
    k.bar(atRing(radius,v),outer(0,v),.153,.007,.008,H.brass);
    for(let j=0;j<9;j++){
      const q=outer(.95*j,s*1.34);
      k.box(q,.118,.296,.032,.008,H.bronze,t);
    }
  }
  if(k.part.id==='hub-dial'){
    // The raised keys sit outside the hour inscriptions. Keep their
    // spines over the approach rather than pointing at the centre
    // of the dial, even on the eccentric western bridge.
    const enamel={'p-north-dial':H.ink,'p-south-dial':H.copper,
      'p-dial-tower':H.shade,'p-dial-exit':H.bronze}[id];
    const root=atRing(19.47,0),point=(u,v=0)=>at(root,t,u,v);
    for(const s of both){
      const key=(start,w,finish,y,c)=>{
        const joint=point(3.76,1.927*w*s);
        k.slab([point(start),joint,point(finish)],y,.008,c);
      };
      key(0,1,8.53,.041,H.bronze);
      key(.227,.907,8.29,.049,H.gold);
      key(.613,.75,7.93,.057,enamel);
      k.bar(point(3.22,s*.784),point(5.13),.245,.065,.009,H.gold,'dial direction');
    }
    k.bar(point(1.71),point(4.62),.243,.066,.011,H.brass);
    k.bar(point(7.27),outer(-1.69,0),1.48,.025,.007,enamel);
    k.bar(point(7.33),outer(-1.69,0),.093,.032,.007,H.brass);
  }
  // Finish the outer end with a swallowtail and return the two fillets
  // beneath a diamond struck on the actual lip of the bridge.
  for(const s of both){
    const q=outer(out,s*1.34);
    k.bar(q,outer(out+1.44,0),.219,.013,.011,H.bronze);
    k.bar(outer(out,s*.839),outer(out+.92,0),.123,.014,.01,H.brass);
  }
  for(const [d,h,c] of [[1.037,.014,H.bronze],[.762,.023,H.brass],[.452,.032,H.marble]]){
    k.slab([outer(-d*1.66,0),outer(0,-d),outer(d*1.66,0),outer(0,d)],h,.009,c);
  }
  return r=>atRing(r,0);
}

// The counter-arcs mirror one another in plan. One measures hours
// against the stars. The other counts the swing of the two bobs above
// it, with each return marked by a second set of diminishing arcs.
export function arcRegister(k,p,north){
  const inlay=north?H.ink:H.copper;
  const ring=(r,w,y,c)=>k.ring(p,r,w,y,.004,c,0,360,84);
  ring(14.532,.822,.034,inlay);
  ring(14.476,.061,.038,H.brass);
  ring(13.848,.069,.038,H.brass);
  for(let j=0;j<48;j++){
    const a=j*7.5;
    k.box(polar(p,14.165,a),.114,j%4?.208:.474,.038,.006,H.gold,rad(a));
  }
  ring(9.18,.49,.036,H.bronze);
  ring(9.05,.09,.04,H.gold);
  ring(8.79,2.824,.039,inlay);
  ring(6.211,.223,.043,H.brass);
  if(north){
    for(let j=1;j<=12;j++){
      const a=30*j;
      numeral(k,polar(p,7.363,a),j,1.69,rad(a),.043,H.gold);
      k.box(polar(p,7.416,a-15),.09,2.46,.044,.005,H.brass,rad(a-15));
    }
    for(let j=0;j<16;j++){
      const a=22.5*j,tip=polar(p,j%2?3.05:5.38,a),base=polar(p,1.178,a);
      for(const s of both)k.slab([tip,base,polar(p,1.56,a+s*11.25)],.041,.007,s<0?H.brass:H.bronze);
    }
    k.drum(p,1.252,.04,.025,H.ink,24);
    k.drum(p,.74,.064,.018,H.gold,12,.619);
  }else{
    // Use the relationship of the two pivot points on the beam here,
    // keeping the two lines of strike separate on the face as well.
    for(let j=0;j<60;j++){
      const a=j*6;
      k.box(polar(p,j%5?8.15:7.545,a),j%5?.106:.239,j%5?.776:1.991,.043,.005,H.brass,rad(a));
    }
    k.bar(at(p,0,-4.1,-3.9),at(p,0,4.1,-3.9),.539,.048,.008,H.bronze);
    for(const s of both){
      const u=at(p,0,s*2.8,-3.9),a=rad(180+s*11),v=at(u,a,0,-6.63);
      k.drum(u,.637,.053,.012,H.brass,16);
      k.drum(u,.313,.064,.012,H.ink,16);
      k.bar(u,v,.284,.057,.006,H.bronze);
      for(let i=0;i<3;i++)k.ring(u,7.39+i*.49,.173,.046,.009,H.bronze,162,198,18);
      k.drum(v,1.091,.059,.009,H.bronze,28);
      k.drum(v,.895,.067,.011,H.gold,28,.833);
      k.ring(v,.634,.077,.077,.005,H.copper,0,360,24);
    }
  }
}

// Terminate the pale cross at the brass rim. All four roads remain
// distinct from the short stone spans that carry the centre pivot.
export function quarterDial(k,p){
  // The ivory curb catches the light around the dark well. Its inner
  // edge clears the tips of the four follower wheels by 18 cm.
  race(k,p,13.146,.949,.019,.012,H.marble,120);
  race(k,p,12.284,.114,.031,.007,H.brass,120);
  race(k,p,13.114,.157,.031,.007,H.gold,120);
  for(const [r,w,c] of [[24.22,.48,H.bronze],[23.66,.13,H.brass],[21.6,.34,H.brass],
    [20.91,.77,H.bronze],[13.66,.28,H.brass],[13.34,.19,H.bronze]])
    race(k,p,r,w,.023,.006,c,120);
  for(let i=0;i<12;i++){
    const a=30*i;
    k.bar(polar(p,13.73,a+15),polar(p,19.63,a+15),.16,.023,.006,H.brass);
    k.box(polar(p,22.48,a),2.91,.61,.024,.005,H.pale,rad(a));
    for(let j=0;j<6;j++){
      const th=a+5*j;
      k.box(polar(p,22.57,th),.137,1.67,.026,.006,j?H.stone:H.bronze,rad(th));
    }
  }
  hours(k,p,17.22,2.64);
  for(const [id,end] of [['p-north-dial',true],['p-south-dial',true],
    ['p-dial-tower',false],['p-dial-exit',false]])bearing(k,p,id,end,24.17);
  for(let j=0;j<4;j++){
    const a=rad(j*90),pt=(r,x=0)=>at(p,a,x,-r);
    k.bar(pt(1.45),pt(13.34),2.58,-.417,.438,H.bronze);
    k.bar(pt(1.45),pt(13.27),2.34,.021,.011,H.brass);
    for(let i=0;i<4;i++){
      const r=1.57+i*2.916;
      k.bar(pt(r),pt(r+2.89),2.07,.032,.012,i%2?H.white:H.marble);
    }
    for(const s of both){
      k.bar(pt(1.64,s*.887),pt(13.166,s*.887),.046,.044,.005,H.brass);
      for(let i=0;i<10;i++)k.drum(pt(2.62+i*1.1,s*1.203),.068,.021,.031,H.brass,8,.049);
    }
    // A round bolt terminates each support. Only actual roads carry
    // pointed markers.
    k.drum(pt(12.146),.527,.044,.018,H.bronze,16);
    k.drum(pt(12.146),.354,.062,.013,H.gold,12,.27);
  }
  k.drum(p,2.385,-.412,.469,H.bronze,48);
  k.drum(p,2.249,.056,.018,H.brass,48);
  k.drum(p,2.029,.073,.015,H.marble,48);
  for(let j=0;j<16;j++){
    const t=j*22.5,pt=(d,r)=>polar(p,r,t+d);
    k.slab([pt(-9,.612),pt(0,j%2?1.03:1.837),pt(9,.612)],.087,.008,j%2?H.brass:H.bronze);
  }
  k.drum(p,.818,.088,.012,H.bronze,24,.746);
  k.drum(p,.627,.1,.008,H.brass,20,.551);
  k.drum(p,.381,.108,.007,H.bronze,10,.351);
}
