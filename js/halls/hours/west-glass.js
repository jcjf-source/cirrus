// The three glasses share a raised crescent. Columns mark the radial
// joints, leaving each balcony directly in the opening of its own bay.
import { H, at, polar, rad, column, numeral, rod, hoop } from './kit.js';
import { curve, sides, lintel, pier } from './west-arcades.js';

export function crescent(k,o,bearing,measure) {
  const pitch=18,first=bearing-70,start=first-pitch/2,end=start+pitch*3;
  const outer=curve(o,31.34,start,end,3),r=24,level=3.22;
  const top=16.64;
  for(const [j,t] of outer.entries()){
    const a=rad(start+j*pitch);
    pier(k,t,0,top-.44,1.91,3.48,a);
    k.box(t,2.6,4.12,top-.47,.54,H.marble,a);
    if(j===3)break;
    const deg=first+j*pitch,axis=rad(deg),q=polar(o,r,deg);
    const next=outer[j+1],spring=lintel(k,t,next,top,1.04,3.45);
    for(const side of sides) {
      const v=side===-1?t:next,dir=rad(deg+side*pitch/2);
      column(k,at(v,dir,-side*.73,1.86),spring-level+.12,.61,level,dir);
    }
    // Vault soffit and cornice on the inner face.
    const c=at(o,axis,0,-31.34*Math.cos(rad(pitch/2))+1.79);
    hoop(k,c,spring,4.56,.24,.41,H.pale,axis,-90,90,20);
    hoop(k,c,spring,4.77,.17,.39,H.brass,axis,-90,90,20);
    k.bar(t,next,3.56,top,.48,H.stone);
    k.bar(t,next,3.82,top+.48,.22,H.white);
    const wedge=[polar(o,24.8,deg-9),polar(o,32.65,deg-9),polar(o,32.65,deg+9),polar(o,24.8,deg+9)];
    k.slab(wedge,0,level,H.stone);
    k.stop(wedge);
    k.box(at(q,axis,0,-4.41),6.16,6.74,0,level-.015,H.pale,axis);
    for(const [y,h,d,col] of [[.04,.38,8.5,H.pale],[2.38,.21,8.38,H.brass],[2.59,.59,8.56,H.marble]])
      k.box(at(q,axis,0,-4.21),7.72,d,y,h,col,axis);
    measure(k,q,axis,[.93,.45,.048][j],level,true);
  }
  return outer;
}

// A central sun carries five satellites on a dark bed. Teeth have the
// same circular pitch on all three radii, including the fixed inside rim.
export function dialWorks(k,p) {
  const ring=(r,w,y,c)=>k.ring(p,r,w,y,.004,c,0,360,96);
  k.drum(p,10.52,.026,.004,H.ink,80);
  ring(10.48,.28,.031,H.bronze);
  ring(9.94,.095,.032,H.brass);
  ring(9.48,.28,.032,H.bronze);
  ring(8.94,.39,.033,H.brass);
  for(let j=0;j<80;j++){
    const a=4.5*j;
    k.box(polar(p,9.73,a),.104,.43,.035,.005,j%5?H.bronze:H.gold,rad(a));
    k.box(polar(p,8.55,a),.31,.38,.036,.006,H.brass,rad(a));
  }
  const wheel=(q,n,spokes,phase)=>{
    const r=n*.107;
    k.ring(q,r-.04,.32,.034,.005,H.bronze,0,360,n*2);
    k.ring(q,r-.09,.083,.04,.005,H.brass,0,360,n);
    for(let i=0;i<n;i++){
      const a=phase+360*i/n;
      k.box(polar(q,r,a),.31,.36,.036,.007,H.brass,rad(a));
    }
    for(let i=0;i<spokes;i++){
      const a=phase+i*360/spokes;
      k.bar(q,polar(q,r-.24,a),.245,.035,.005,H.bronze);
      k.drum(polar(q,r-.52,a),.097,.04,.006,H.brass,8);
    }
    k.drum(q,r*.33,.037,.005,H.bronze,24);
    k.drum(q,r*.28,.042,.004,H.brass,24);
    k.drum(q,r*.21,.046,.004,H.dark,16);
    k.drum(q,r*.119,.05,.004,H.gold,12);
  };
  // 40 + 2 × 20 = 80. Five planets fit the fixed rim exactly.
  wheel(p,40,10,0);
  for(let j=0;j<5;j++)wheel(polar(p,6.42,72*j),20,5,9+72*j);
  for(let j=0;j<12;j++) {
    const a=j*30;
    k.ring(p,13.78,3.12,.026,.004,j%2?H.pale:H.marble,a-14.66,a+14.66,8);
    numeral(k,polar(p,12.22,a),j||12,2.29,rad(a),.033,H.ink);
    const q=polar(p,12.18,a+15);
    k.drum(q,.345,.03,.005,H.bronze,12);
    k.drum(q,.206,.035,.005,H.gold,12);
    for(const s of sides){
      const u=polar(p,14.41,a+s*2.95),v=polar(p,18.36,a+s*8.05);
      k.slab([polar(p,14.41,a),u,v,polar(p,18.36,a)],.026,.004,s<0?H.base:H.stone);
    }
  }
  for(const [r,w] of [[10.65,.14],[14.08,.28],[14.4,.17],[18.53,.12]])ring(r,w,.031,H.bronze);
}

// Recess the pivot under a deep arch with paired ribs, a stepped parapet
// and voussoirs. The back face is visible through the departing portal.
export function crown(k,p,a,spring,cy) {
  const R=9-.82*2.2;
  for(const face of sides) {
    const q=at(p,a,0,face*2.64);
    for(const [r,d,col] of [[R+.48,.37,H.bronze],[R+.86,.43,H.pale],[R+1,.48,H.brass]]) {
      hoop(k,q,spring,r,.16,d,col,a,-90,90,28);
    }
    for(let j=-6;j<=6;j++)
      hoop(k,q,spring,R+.707,.22,.46,H.white,a,13*j-5.92,13*j+5.92,4);
    for(const x of [-10.7,10.7]){
      const v=at(q,a,x);
      k.box(v,1.59,1.64,cy+1.88,2.92,H.stone,a);
      k.box(v,1.98,1.87,cy+4.8,.43,H.marble,a);
      k.drum(v,.67,cy+5.23,1.11,H.brass,8,.16,a);
    }
  }
  for(const [h,w,d,t,col] of [[2.79,22.89,5.66,.19,H.brass],[2.98,23.21,5.84,.79,H.stone],
    [3.77,23.33,6.04,.24,H.bronze],[4.01,23.98,6.35,.42,H.marble]])
    k.box(p,w,d,cy+h,t,col,a);
  for(const v of [-1.94,1.94])hoop(k,at(p,a,0,v),spring,R+.04,.19,.44,H.bronze,a,-90,90,28);
  for(const angle of [-75,-60,-45,-30,-15,0,15,30,45,60,75]){
    const d=rad(angle),l=(R-.09)*Math.sin(d),h=spring+(R-.09)*Math.cos(d);
    rod(k,at(p,a,l,-1.96),at(p,a,l,1.96),h,h,.19,H.brass);
  }
}
