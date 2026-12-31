// The Long Swing. Two opposing racks of tuned brass tubes and the
// shorter bank of hollow bells in the tympanum between the two.
import { H, at, rod, turn, hoop, wheel, motion } from './kit.js';
import { both, girder, pier, archTop, arc, course, planet } from './east-frame.js';
import { seal } from './west-arcades.js';
import { pendant } from './metalwork.js';

function chime(k,p,y){
  turn(k,p,y,[
    [.294,.319,H.bronze],[.036,.397,H.gold],[-.084,.456,H.brass],
    [-.013,.493,H.bronze],[.071,.477,H.brass],[.176,.413,H.gold],
    [.253,.38,H.brass],[.769,.282,H.bronze],[.841,.31,H.brass],[.942,.288,H.brass],
    [1.073,.151],
  ],16);
  k.drum(p,.338,y+.259,.091,H.iron,12);
  k.drum(p,.043,y-.097,.392,H.bronze,8);
  k.drum(p,.092,y-.187,.151,H.gold,8,.113);
  k.record(p,.986,.986,y-.084,1.157,0,H.brass,'bell');
}

// Leave a dark bore behind each flared lip. Two narrow collars above
// the striking point show how far the tubes sit in their ferrules.
function pipe(k,p,low){
  const h=7.37-low;
  turn(k,p,low,[
    [.49,.35,H.bronze],[.168,.365,H.bronze],[.031,.412,H.gold],
    [0,.518,H.brass],[.081,.551,H.bronze],[.191,.532,H.brass],
    [.243,.464,H.gold],[.304,.438,H.brass],[h-.36,.433,H.bronze],
    [h-.231,.463,H.gold],[h-.164,.472,H.bronze],[h-.056,.408,H.brass],[h,.142],
  ],16);
  k.drum(p,.383,low+.427,.081,H.iron,12);
  k.drum(p,.153,7.309,.789,H.iron,8);
  k.drum(p,.326,7.479,.143,H.brass,12,.302);
  k.record(p,1.102,1.102,low,h,0,H.brass,'tube');
}

function rack(k,x,s){
  const axis=x-1.149*s;
  const l=[axis,145.64],r=[axis,158.3];
  rod(k,l,r,7.063,7.063,.239,H.bronze);
  for(const q of [l,r]) {
    rod(k,[x,q[1]],q,7.063,7.063,.377,H.brass);
    for(const v of both){
      const pin=at(q,0,0,v*.203);
      hoop(k,pin,7.063,.373,.182,.156,H.brass,0,0,360,16);
    }
  }
  for(let j=0;j<7;j++){
    const p=[x,147.06+1.64*j],n=s>0?j:6-j;
    const y=7.18-1.95-.41*n;
    pipe(k,p,y);
    // The nose of each hammer stops just short of its tube. Loading
    // the hammers in opposite directions leaves the two scales legible.
    const cam=[axis,p[1]],head=[x-s*(.996+.068*Math.sin(n*2.31)),p[1]];
    const h=y+1.224;
    rod(k,cam,head,7.063,h,.129,H.bronze,.158);
    k.box(head,.764,.286,h-.174,.353,H.brass);
    k.box(at(head,0,s*.286),.172,.335,h-.195,.381,H.iron);
    hoop(k,cam,7.063,.293,.172,.241,H.brass,0,0,360,14);
    k.box(cam,.152,.346,6.839,.448,H.bronze);
  }
}

export function resonator(k) {
  // Tuned chime tubes are cut in steps; each bank hangs from a single
  // pin across two supports. A third, shorter, set protects the cache.
  for(const s of both){
    const x=86+s*8.8;
    for(const z of [145.64,158.3])pier(k,[x,z],Math.PI/2,8.15,1.62,1.81);
    girder(k,[x,152],Math.PI/2,7.73,14.12,1.17,1.34,9);
    rack(k,x,s);
    const p=[86+3.28*s,160.47];
    pier(k,p,0,6.23,1.53);
    const bearing=at(p,Math.PI,0,1.37);
    rod(k,p,bearing,5.83,5.83,.61,H.iron);
    motion(k,bearing,5.83,Math.PI,'spin',.29*s,()=>wheel(k,bearing,5.83,2.31,Math.PI,18));
  }
  girder(k,[86,160.47],0,5.76,7.81,1.29,1.47,6);
  pendant(k,[86,160.47],5.85,2.41,.74);
  // The pairs of tuned tubes return to a common sounding board.
  const p=[86,158.3];
  archTop(k,p,Math.PI,17.6,11.19,1.71,3.61,1.64);
  course(k,p,0,11.13,19.58,1.87);
  arc(k,p,0,6.86,8.268,3.733,.187,1.993,H.brass,-90,90,28);
  arc(k,p,0,6.86,8.027,3.525,.141,2.025,H.bronze,-90,90,28);
  for(const s of both) {
    const r=8.51;
    for(let i=1;i<=6;i++){
      const q=[86+s*(i-.5)*1.22,157.33],h=5.53+i*.43;
      const y=6.86+3.62*Math.sqrt(1-((86-q[0])/r)**2);
      k.drum(q,.18,h+.82,y-h-.37,H.iron,8);
      chime(k,q,h);
    }
  }
  for(const r of [5.04,10.71])k.ring([86,152],r,.21,.02,.005,H.brass,0,360,48);
  seal(k,[86,152],4.88);
  planet(k,[86,152],4.21);
}

// The clock on the western spur has the same tuning fork and stud
// pattern as the reveal of the final gate.
export function fork(k,p,a,depth,y,h,w){
  const pt=(x,z=0)=>at(p,a,x,depth+z);
  const stem=pt(0,.071),crown=y+h-.422*w;
  k.box(p,.871*w,2*depth+.094,y,h,H.stone,a);
  k.box(p,.728*w,2*depth+.138,y+.09,h-.192,H.pale,a);
  for(const s of both){
    const q=pt(s*.277*w,.106);
    rod(k,q,q,y+.391*w,crown,.079*w,H.brass,.151);
    rod(k,q,stem,y+.391*w,y+.111*w,.082*w,H.bronze,.116);
    rod(k,q,stem,crown,y+h-.111*w,.082*w,H.bronze,.116);
  }
  rod(k,stem,stem,y+.511*w,crown-.281*w,.053*w,H.bronze,.151);
  hoop(k,stem,crown-.467*w,.162*w,.057*w,.198,H.brass,a,0,360,16);
}

export function westCase(k,t){
  // The scale lies on the back panel, a little behind the weight
  // so the bright strokes cross the bottom of its arc at both ends.
  hoop(k,t(0,1.515),8.74,7.259,.116,.196,H.brass,0,163,197,24);
  for(let j=-8;j<=8;j++){
    const a=j*Math.PI/90;
    const q=r=>t(Math.sin(a)*r,1.518),lower=j%4?6.863:6.619;
    rod(k,q(7.179),q(lower),8.74-7.179*Math.cos(a),8.74-lower*Math.cos(a),j%4?.061:.113,H.gold,.203);
  }
  for(const s of both){
    const x=4.68*s;
    fork(k,t(4.01*s,1.98),0,1.475,1.226,7.97,1.287);
    for(const v of both){
      k.box(t(x+v*.447,3.757),.168,.247,11.411,8.911,H.marble);
      k.box(t(x,3.703),1.498,.383,15.978+4.132*v,.389,H.brass);
      const h=16.05+3.646*v;
      hoop(k,t(3.534*s,3.147),h,.504,.124,.193,H.brass,0,0,360,16);
    }
    k.box(t(x,3.763),.467,.138,12.337,7.788,H.pale);
    for(let j=0;j<11;j++){
      const h=21.157+j*.459,q=t((5.194-.448*j)*s);
      k.box(q,.761,7.877,h,.138,H.bronze);
      for(const v of both)k.box(t((5.208-j*.448)*s,v*3.836),.213,.409,h-.113,.214,H.brass);
    }
    const end=t(s*9.26);
    arc(k,end,0,6.47,3.899,3.448,.128,4.018,H.brass,-90,90,20);
  }
  // A small open rose is let into the shadow under the ridge.
  const p=t(0,3.671),y=22.63;
  hoop(k,p,y,1.041,.986,.231,H.shade,0,0,360,28);
  hoop(k,p,y,.871,.098,.287,H.brass,0,0,360,28);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    const q=at(p,0,.52*Math.sin(a),.156);
    hoop(k,q,y+.52*Math.cos(a),.273,.067,.122,H.brass,0,0,360,12);
  }
  hoop(k,t(0,3.821),y,.284,.248,.214,H.gold,0,0,360,16);
}
