// The three glasses share a raised crescent. Columns mark the radial
// joints, leaving each balcony directly in the opening of its own bay.
import { H, at, polar, rad, len, angle, lerp, column, numeral, rod, hoop, turn, glass } from './kit.js';
import { curve, sides, lintel, pier } from './west-arcades.js';

// Each of the full-height instruments gets a pair of waisted stays on
// both sides. The four pins above line up with the feet of those stays.
export function hourglass(k,p,a,y,r,fill) {
  const h=7;
  glass(k,p,y,h,r,fill,a);
  for(let j=0;j<4;j++) {
    const v=a+rad(45+90*j),q=at(p,v,r*.864);
    turn(k,q,y,[
      [.098,.087,H.brass],[.12,.092,H.bronze],[.143,.078,H.brass],
      [.239,.058,H.bronze],[.28,.058,H.brass],[.423,.082,H.bronze],
      [.456,.087,H.brass],[.473,.062,H.bronze],[.481,.073,H.brass],
      [.5,.095,H.brass],[.519,.073,H.bronze],[.527,.062,H.brass],
      [.544,.087,H.bronze],[.577,.082,H.brass],[.719,.058,H.bronze],
      [.752,.058,H.brass],[.857,.078,H.bronze],[.88,.092,H.brass],[.903,.087],
    ].map(([f,w,c])=>[f*h,w*r,c]),10);
    k.drum(q,.071*r,y+h-.019,.053,H.bronze,12);
    k.drum(q,.056*r,y+h+.034,.051,H.brass,8,.034*r);
  }
  const top=y+h;
  k.drum(p,.749*r,top-.012,.034,H.bronze,32);
  k.drum(p,.697*r,top+.022,.019,H.brass,32,.669*r);
  for(let j=0;j<12;j++){
    const t=a+j*Math.PI/6;
    const arm=(u,v)=>at(p,t,r*u,r*v);
    k.slab([arm(.476,0),arm(.55,.031),arm(.63,0),arm(.55,-.031)],top+.039,.009,H.bronze);
  }
}

// Both rails follow the lip, including the angle of every square post.
// The open middle sits immediately above the mouth of the sand drain.
export function balcony(k,p,a,y,r=3.15) {
  for(const s of sides) {
    const start=s<0?-98:17,end=s<0?-17:98;
    for(const [z,w,h,c] of [[.076,.368,.166,H.pale],[.698,.268,.091,H.pale],[.778,.337,.091,H.white]])
      hoop(k,p,y+z,r+w/2,w,h,c,a,start,end,12,Math.PI/2);
    for(let j=0;j<=10;j++){
      const t=a-rad(start+(end-start)*j/10),q=at(p,t,0,r);
      if(j%5===0) {
        k.box(q,.319,.414,y,.83,H.marble,t);
        k.box(q,.39,.44,y+.825,.098,H.white,t);
        k.box(at(q,t,0,.204),.199,.032,y+.226,.389,H.pale,t);
      } else {
        turn(k,q,y,[[.141,.118,H.pale],[.202,.096,H.white],[.302,.093,H.marble],
          [.518,.047,H.white],[.64,.083,H.pale],[.689,.098]],7,t);
      }
    }
  }
}

// Use the chords of the actual vault, not a second approximation to its
// curvature. At the intrados the normal of each sunken panel faces in.
export function coffers(k,p,a,spring,R,depth,rows=2) {
  const r=R*Math.cos(rad(7.5)),w=R*Math.sin(rad(7.5))-.041;
  const pitch=depth/rows;
  for(let i=0;i<12;i++) {
    const t=rad(-82.5+15*i),s=Math.sin(t),c=Math.cos(t);
    for(let j=0;j<rows;j++) {
      const z=pitch*(j+.5)-depth/2;
      const ring=(f,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
        const x=u*w*f;
        const [X,Z]=at(p,a,(r-d)*s+x*c,z+v*(pitch*.5-.049)*f);
        return [X,k.y+spring+(r-d)*c-x*s,Z];
      });
      let last=ring(1,-.021);
      for(const [f,d,col] of [[.912,.064,H.pale],[.782,.074,H.marble],[.671,.014,H.stone]]) {
        const next=ring(f,d);
        for(let l=0;l<4;l++){
          const n=(l+1)%4;
          k.batch.face([last[l],last[n],next[n],next[l]],col);
        }
        last=next;
      }
      k.batch.face(last,H.pale);
    }
  }
}

// A carved lattice under the coping. Every panel starts and stops on
// the centre of a pier so the mitres close around the crescent.
function fret(k,p,a,w,y,d,count=9) {
  const step=w/count;
  k.box(p,w,d+.011,y,.788,H.stone,a);
  for(const s of sides)k.box(p,w+.109,d+.16,y+(s<0?0:.702),.099,H.marble,a);
  for(let i=0;i<count;i++) {
    const x=-w/2+(i+.5)*step;
    const diamond=f=>[[x-f*step/2,y+.402],[x,y+.402+.308*f],[x+f*step/2,y+.402],[x,y+.402-.308*f]];
    k.section(p,a,diamond(1.024),d+.083,H.marble);
    k.section(p,a,diamond(.684),d+.112,i%3?H.pale:H.brass);
  }
}

// The same carved parapet continues round the smaller glass bays.
export function parapet(k,pts,h,d,roses=false) {
  for(let j=1;j<pts.length;j++) {
    const u=pts[j-1],v=pts[j],p=lerp(u,v,.5),a=angle(u,v),L=len(u,v);
    fret(k,p,a,L,h-.104,d+.225,Math.round(L));
    const post=q=>{
      k.box(q,1.035,d+.542,h-1.337,1.946,H.pale,a);
      k.box(q,1.253,d+.738,h+.586,.201,H.marble,a);
      k.box(q,.734,d+.593,h-.958,1.368,H.marble,a);
      k.section(q,a,[[-.487,h-1.314],[-.224,h-2.045],[.224,h-2.045],[.487,h-1.314]],d+.344,H.stone);
    };
    if(j===1)post(u);
    post(v);
    if(roses)for(const s of sides)boss(k,at(p,a,s*4.696,-d/2-.052),a,h-2.079,.689);
  }
}

// A boss set into the spandrel, a small version of the pendulum rim.
function boss(k,p,a,y,r) {
  const ring=(f,d,c,n=12)=>{
    const v=Array.from({length:n},(_,j)=>[r*f*Math.sin(j*2*Math.PI/n),y+r*f*Math.cos(j*2*Math.PI/n)]);
    k.section(p,a,v,d,c);
  };
  ring(1,.174,H.bronze,20);
  ring(.88,.237,H.brass,20);
  ring(.71,.255,H.bronze);
  ring(.397,.387,H.brass);
  for(let j=0;j<8;j++) {
    const t=rad(45*j);
    const u=(f,w)=>[r*(Math.sin(t)*f+Math.cos(t)*w),y+r*(Math.cos(t)*f-Math.sin(t)*w)];
    k.section(p,a,[u(.326,0),u(.587,.127),u(.825,0),u(.587,-.127)],.342,H.brass);
  }
}

function sandPier(k,p,a,spring,top) {
  const front=at(p,a,0,1.831);
  k.box(front,1.974,.341,spring-.054,top-spring+.374,H.marble,a);
  k.box(front,2.18,.678,spring-.177,.433,H.brass,a);
  k.box(front,2.26,.694,spring+.258,.141,H.pale,a);
  for(const [i,tone] of [H.stone,H.marble,H.pale].entries()) {
    const w=.663-i*.094;
    const h=top-.724-i*.212;
    const panel=[[-w,spring+.584+i*.086],[w,spring+.584+i*.086],
      [w,h-.94],[w*.743,h-.474],[0,h],[-w*.743,h-.474],[-w,h-.94]];
    k.section(front,a,panel,.384+.06*i,tone);
  }
  k.box(front,2.36,1.036,top-.798,1.29,H.pale,a);
  k.box(front,1.492,1.098,top-.643,.943,H.stone,a);
  k.box(front,1.292,1.192,top-.574,.805,H.marble,a);
  k.box(front,2.565,1.219,top+.495,.245,H.white,a);
}

export function crescent(k,o,bearing,measure) {
  const pitch=18,first=bearing-70,start=first-pitch/2,end=start+pitch*3;
  const outer=curve(o,31.34,start,end,3),r=24,level=3.22;
  const top=16.64;
  for(const [j,t] of outer.entries()){
    const a=rad(start+j*pitch);
    pier(k,t,0,top-.44,1.91,3.48,a);
    k.box(t,2.6,4.12,top-.47,.54,H.marble,a);
    sandPier(k,t,a,top-len(outer[0],outer[1])/2+.82*1.04-1.62,top);
    if(j===3)break;
    const deg=first+j*pitch,axis=rad(deg),q=polar(o,r,deg);
    const next=outer[j+1],spring=lintel(k,t,next,top,1.04,3.45);
    for(const side of sides) {
      const v=side===-1?t:next,dir=rad(deg+side*pitch/2);
      column(k,at(v,dir,-side*.73,1.86),spring-level+.12,.61,level,dir);
    }
    const m=lerp(t,next,.5),R=len(t,next)/2-1.04*.82;
    coffers(k,m,axis,spring,R,3.45);
    fret(k,m,axis,len(t,next),top-.158,3.748);
    // Vault soffit and cornice on the inner face.
    const c=at(o,axis,0,-31.34*Math.cos(rad(pitch/2))+1.79);
    hoop(k,c,spring,4.56,.24,.41,H.pale,axis,-90,90,20);
    hoop(k,c,spring,4.77,.17,.39,H.brass,axis,-90,90,20);
    for(const s of sides)
      boss(k,at(c,axis,s*3.179),axis,spring+4.296,.51);
    k.bar(t,next,3.921,top+.61,.114,H.white);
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

// Chased face of the works. The outer fillets flare where the radial
// bars meet the chapter ring. Keep all the hands below the player.
function inlay(k,p) {
  const band=(q,r,w,y,col,n=72)=>{
    const atR=(j,f)=>{
      const [x,z]=polar(q,f,j*360/n);
      return [x,k.y+y,z];
    };
    for(let j=0;j<n;j++)
      k.batch.face([atR(j,r),atR(j,r-w),atR(j+1,r-w),atR(j+1,r)],col,1,'band');
  };
  k.drum(p,3.72,.055,.004,H.slate,60);
  for(const [r,w,col] of [[3.73,.394,H.bronze],[3.742,.079,H.brass],[3.357,.091,H.gold],
    [2.31,.118,H.brass],[1.94,.03,H.bronze],[.919,.42,H.brass]])
    band(p,r,w,col===H.bronze?.06:.064,col,60);
  band(p,14.98,1.031,.036,H.dark,96);
  band(p,14.111,.136,.039,H.brass,96);
  band(p,15.111,.176,.039,H.bronze,96);
  for(let j=0;j<60;j++){
    const t=j*6;
    k.box(polar(p,3.586,t),.061,.154,.062,.005,H.brass,rad(t));
    if(j%5)continue;
    for(const s of sides){
      const v=rad(t+s*2.74);
      k.box(at(p,v,0,-2.804),.087,.738,.059,.007,H.brass,v+s*.096);
    }
    const atR=(x,r)=>at(p,rad(t),x,-r);
    k.box(atR(0,14.55),.16,.756,.038,.005,H.brass,rad(t));
    k.box(atR(0,16.71),.179,3.525,.039,.004,H.bronze,rad(t));
    for(const s of sides) {
      const A=atR(.051*s,15.026);
      const pts=[[1.791,14.947],[1.17,15.148],[.622,15.471],[.293,15.944],[.058,16.639]];
      for(let i=1;i<pts.length;i++){
        const v=j=>atR(pts[j][0]*s,pts[j][1]);
        k.slab([A,v(i-1),v(i)],.041,.005,i===1?H.brass:H.bronze);
      }
    }
    if(j%15===0){
      const q=atR(0,17.416);
      k.drum(q,1.183,.044,.004,H.dark,24);
      band(q,1.21,.19,.051,H.bronze,24);
      band(q,1.194,.045,.054,H.brass,24);
      band(q,.694,.176,.053,H.brass,24);
      for(let j=0;j<12;j++)
        k.box(polar(q,.857,j*30),.083,.356,.052,.005,H.brass,rad(j*30));
      k.drum(q,.41,.052,.005,H.bronze,12);
    }
  }
  for(const [t,l,y] of [[301,7.83,.068],[35,9.84,.076]]) {
    const tip=(x,r)=>at(p,rad(t),x,-l*r);
    k.slab([tip(-.142,-.626),tip(.142,-.626),tip(.098,.88),tip(-.098,.88)],y,.007,H.brass);
    for(const s of sides){
      k.slab([tip(0,.689),tip(s*.366,.841),tip(0,1)],y+.006,.004,s>0?H.gold:H.brass);
      k.slab([tip(0,-.54),tip(s*.394,-.625),tip(0,-.787)],y+.006,.004,s>0?H.brass:H.bronze);
    }
  }
  k.drum(p,.716,.065,.019,H.bronze,24,.639);
  k.drum(p,.398,.084,.01,H.gold,16,.373);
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
      k.slab([polar(p,14.41,a),u,v,polar(p,18.36,a)],.026,.004,s<0?H.stone:H.pale);
    }
  }
  for(const [r,w] of [[10.65,.14],[14.08,.28],[14.4,.17],[18.53,.12]])ring(r,w,.031,H.bronze);
  inlay(k,p);
}

// Shallow lancets on the two side reveals. Their returns stay inside
// the stone foot, even at the widest moulding.
export function reveal(k,p,a,h) {
  for(const [i,col] of [H.stone,H.marble,H.pale,H.stone,H.pale].entries()) {
    const w=1.773-.136*i,low=1.312+.122*i,top=h-.798-.164*i;
    k.section(p,a,[[-w,low],[w,low],[w,top-2.41],[.824*w,top-1.193],[.437*w,top-.466],
      [0,top],[-.437*w,top-.466],[-.824*w,top-1.193],[-w,top-2.41]],.077+i*.064,col);
  }
  k.box(p,3.83,.386,1.276,.272,H.marble,a);
  k.box(p,3.57,.377,1.186,.099,H.brass,a);
  boss(k,at(p,a,0,.178),a,h-3.233,.564);
}

// Recess the pivot under a deep arch with paired ribs, a stepped parapet
// and voussoirs. The back face is visible through the departing portal.
export function crown(k,p,a,spring,cy) {
  const R=9-.82*2.2;
  coffers(k,p,a,spring,R,3.838,3);
  for(const face of sides) {
    const q=at(p,a,0,face*2.64);
    for(const [r,d,col] of [[R+.48,.37,H.bronze],[R+.86,.43,H.pale],[R+1,.48,H.brass]]) {
      hoop(k,q,spring,r,.16,d,col,a,-90,90,28);
    }
    for(let j=-6;j<=6;j++)
      hoop(k,q,spring,R+.707,.22,.46,H.white,a,13*j-5.92,13*j+5.92,4);
    for(const x of [-10.7,10.7]){
      boss(k,at(q,a,5.594*Math.sign(x),face*.067),a,spring+6.727,.601);
      const v=at(q,a,x);
      k.box(v,1.59,1.64,cy+1.88,2.92,H.stone,a);
      k.box(v,1.98,1.87,cy+4.8,.43,H.marble,a);
      k.drum(v,.67,cy+5.23,1.11,H.brass,8,.16,a);
    }
  }
  for(const [h,w,d,t,col] of [[2.79,22.89,5.66,.19,H.brass],
    [3.77,23.33,6.04,.24,H.bronze],[4.01,23.98,6.35,.42,H.marble]])
    k.box(p,w,d,cy+h,t,col,a);
  fret(k,p,a,23.112,cy+2.98,5.874,22);
  for(const v of [-1.94,1.94])hoop(k,at(p,a,0,v),spring,R+.04,.19,.44,H.bronze,a,-90,90,28);
  for(const angle of [-75,-60,-45,-30,-15,0,15,30,45,60,75]){
    const d=rad(angle),l=(R-.09)*Math.sin(d),h=spring+(R-.09)*Math.cos(d);
    rod(k,at(p,a,l,-1.96),at(p,a,l,1.96),h,h,.19,H.brass);
  }
}
