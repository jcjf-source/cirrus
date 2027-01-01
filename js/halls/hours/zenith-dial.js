// Meridian's floor. The hands slide over the glazing. The wheel train
// below it leaves all eight strike lines open across the marble.
import { H, at, angle, polar, rad, motion, numeral } from './kit.js';
import { both } from './east-frame.js';
import { framedWell, pinion } from './escapement.js';
import { race } from './zenith-works.js';

// The coloured metal is let into the face below. Draw only its polished
// side so dozens of thin concentric annuli don't leave hidden end walls.
function inlay(k,points,y,color) {
  const area=points.reduce((v,[x,z],i)=>{
    const [u,w]=points[(i+1)%points.length];
    return v+x*w-z*u;
  },0);
  const face=points.map(([x,z])=>[x,k.y+y,z]);
  k.batch.face(area>0?face.reverse():face,color,1,'smooth');
}

function band(k,p,r,w,y,color,n=96) {
  for(let i=0;i<n;i++){
    const a=i*360/n,b=(i+1)*360/n;
    inlay(k,[polar(p,r-w,a),polar(p,r-w,b),polar(p,r,b),polar(p,r,a)],y,color);
  }
}

// Round both ends of every marble petal. Two quarter coves meet on
// the radial joint, enclosing a pair of small engraved leaves.
function petals(k,p) {
  band(k,p,31.72,1.45,.018,H.slate);
  band(k,p,23.16,1.62,.023,H.slate);
  for(let i=0;i<24;i++){
    const a=i*15+7.5,major=i%3===0;
    const point=(u,r)=>polar(p,r,a+u);
    for(const sign of both){
      // A tangent arc at each end, with an inset gold wire along it.
      for(const [rim,dir] of [[23.08,1],[30.35,-1]]){
        const R=major?2.3:1.76,corner=point(0,rim);
        const pt=(j,dr=0)=>{
          const t=j*Math.PI/12;
          return point(sign*(R-(R-dr)*Math.cos(t))*180/(Math.PI*rim),
            rim+dir*(R-(R-dr)*Math.sin(t)));
        };
        for(let j=0;j<6;j++) {
          inlay(k,[corner,pt(j),pt(j+1)],.025,H.bronze);
          inlay(k,[pt(j),pt(j+1),pt(j+1,.114),pt(j,.114)],.028,H.brass);
        }
        const leaf=(u,f)=>point(sign*R*u*180/(Math.PI*rim),rim+dir*R*f);
        inlay(k,[leaf(.28,.27),leaf(.17,.137),leaf(.68,.055)],.03,H.brass);
        inlay(k,[leaf(.28,.27),leaf(.137,.17),leaf(.055,.68)],.03,H.brass);
      }
    }
    const bar=(r,t,w,h,c)=>inlay(k,[point(-w,r),point(w,r),point(w,t),point(-w,t)],h,c);
    bar(23.05,30.37,.26,.032,H.bronze);
    bar(23.08,30.35,.096,.034,H.brass);
    bar(21.87,22.82,.13,.037,H.brass);
    bar(30.35,31.55,.13,.037,H.brass);
  }
  // Four fleurons sit on the outside of the clear circle.
  for(let j=0;j<4;j++){
    const q=polar(p,30.91,j*90);
    k.drum(q,2.06,.035,.009,H.bronze,32);
    for(const [r,w,col] of [[1.96,.16,H.brass],[1.47,.16,H.ink],[.72,.22,H.brass]])
      band(k,q,r,w,.045,col,32);
    for(let i=0;i<16;i++){
      const a=22.5*i;
      inlay(k,[polar(q,1.24,a-6),polar(q,1.24,a+6),polar(q,.66,a)],.046,H.brass);
    }
    k.drum(q,.5,.044,.014,H.gold,16,.33);
  }
}

// Eight bronze bearing blocks share one circular bedplate. The deep
// braces run out under the fixed indices, between successive followers.
export function meridianBed(k) {
  const p=[k.part.x,k.part.z],r=14.63,pitch=.177,rate=1.92,y=-1.17;
  framedWell(k,p,r);
  race(k,p,11.11,.98,-3.63,.7,H.iron);
  for(const u of [10.31,11.11]) race(k,p,u,.083,-2.93,.106,H.bronze);
  k.drum(p,2.85,-6.82,3.96,H.dark,32,2.38);
  k.drum(p,2.43,-2.86,.29,H.bronze,32,2.17);
  k.drum(p,1.98,-2.57,.45,H.iron,32);
  for(let i=0;i<8;i++){
    const a=22.5+45*i,q=polar(p,60*pitch,a);
    const f=(x,d)=>at(p,rad(a-22.5),x,-d);
    k.bar(f(0,1.91),f(0,r-.17),.86,-4.33,1.04,H.dark);
    k.box(f(0,r-1.3),1.08,2.21,-3.29,1.84,H.iron,rad(a-22.5));
    k.box(f(0,r-1.3),1.17,2.29,-1.45,.14,H.bronze,rad(a-22.5));
    k.bar(q,polar(p,r-.24,a),.81,-3.62,.63,H.iron);
    k.drum(q,1.04,-3.36,.57,H.bronze,16,.98);
    k.drum(q,.77,-2.79,.69,H.iron,16,.71);
    for(const s of both)k.drum(at(q,rad(a),s*.858),.083,-2.811,.123,H.brass,8);
  }

  // Half a tooth out at each contact. Positive and negative rates
  // measure the same number of teeth per second on both pitch circles.
  pinion(k,p,y,42,pitch,rate);
  for(let i=0;i<8;i++){
    const a=22.5+45*i,theta=rad(a);
    const phase=(Math.PI-42*theta)/18-theta-Math.PI;
    pinion(k,polar(p,60*pitch,a),y,18,pitch,-rate,phase,6);
  }
  // The hand arbor rises through a separate collet in the crystal.
  k.drum(p,.717,y+.171,1.082,H.bronze,24);
  k.drum(p,1.31,-.279,.286,H.iron,24,.986);
  k.drum(p,.72,.007,.158,H.brass,24);
}

function hand(k,p,speed,a,len,tail,y) {
  const f=(x,z)=>at(p,rad(a),x,-z);
  motion(k,p,y,0,'turn',speed,()=>{
    // The counterpoise, shaft and open lozenge rotate together.
    k.slab([f(-.86,-tail),f(-.52,len-2),f(.52,len-2),f(.86,-tail)],y,.011,H.ink);
    k.slab([f(-.56,-tail),f(-.39,len-1.96),f(.39,len-1.96),f(.56,-tail)],y+.011,.009,H.brass);
    k.bar(f(0,-tail),f(0,len-.12),.17,y+.02,.006,H.gold);
    const end=f(0,-tail);
    k.ring(end,1.62,.56,y,.023,H.bronze,0,360,24);
    band(k,end,1.48,.21,y+.029,H.gold,24);
    // Chased shoulders flare at the spindle and again at the neck.
    for(const side of both) {
      const q=(u,v)=>f(u*side,v);
      inlay(k,[q(.29,1.55),q(1.77,1.55),q(.48,5.1)],y+.018,H.bronze);
      inlay(k,[q(1.77,1.55),q(.48,5.1),q(1.15,2.09)],y+.021,H.gold);
      inlay(k,[q(.32,len-2.14),q(1.68,len-3.7),q(.42,len-5.39)],y+.02,H.bronze);
      inlay(k,[q(0,len-4.02),q(.69,len-3.61),q(0,len-3)],y+.028,H.ink);
      inlay(k,[q(0,len-3.78),q(.34,len-3.61),q(0,len-3.27)],y+.031,H.brass);
    }
    const tip=f(0,len);
    for(const s of both){
      k.slab([f(0,len-2.47),f(1.68*s,len-3.7),tip],y+.013,.011,H.bronze);
      k.bar(f(1.56*s,len-3.59),tip,.29,y+.024,.009,H.gold);
    }
  });
}

export function meridianDial(k,p){
  // Leave a bright, continuous eight-point compass visible over the
  // teeth even when the hand happens to line up with a spoke.
  for(let i=0;i<8;i++){
    const a=i*45;
    for(const s of both){
      const q=at(p,rad(a),s*.46,-2.37);
      k.slab([p,q,polar(p,16,a)],.075,.005,s===1?H.gold:H.brass);
    }
    k.bar(polar(p,15.88,a),polar(p,16.72,a),.34,.075,.005,H.gold);
    k.ring(polar(p,14.12,a),.49,.19,.081,.005,H.gold,0,360,16);
  }
  for(let i=1;i<=12;i++){
    const a=i*30,q=polar(p,19.13,a+15);
    numeral(k,polar(p,19.13,a),i,2.71,rad(a),.031);
    for(let j=0;j<4;j++){
      const t=a+15+j*90;
      const tip=polar(q,j%2?.54:.79,t),b=polar(q,.215,t+45);
      inlay(k,[q,b,tip],.04,H.bronze);
      inlay(k,[q,polar(q,.215,t-45),tip],.04,H.brass);
    }
  }
  petals(k,p);
  for(const r of [15.35,16.62,17.39,21.52,22.47,23.16,30.42,31.71])
    band(k,p,r,r===22.47?.195:.21,.035,H.bronze);
  for(let i=0;i<24;i++){
    const a=i*15;
    const edge=(u,r)=>polar(p,r,a+u);
    const top=[edge(-7.3,23.29),edge(7.3,23.29),edge(7.3,29.94),edge(-7.3,29.94)];
    k.slab(top,.013,.006,i%2?H.marble:0xddd4c5);
    k.bar(edge(-7.5,23.16),edge(-7.5,30.25),.164,.02,.007,H.brass);
    if(i%3===0){
      k.bar(edge(0,23.16),edge(0,30.21),.69,.024,.006,H.bronze);
      k.bar(edge(0,23.16),edge(0,30.21),.24,.031,.006,H.brass);
    }
    for(let j=0;j<5;j++)
      k.box(edge(3*j,i%2?16.98:16.91),j===0?.21:.137,j===0?.64:.42,.03,.006,H.brass,rad(a+3*j));
  }
  hand(k,p,-.135,36,16,12.6,.089);
  hand(k,p,-.135/12,-74,10.8,4.09,.124);
  k.drum(p,2.35,.16,.014,H.bronze,36);
  k.drum(p,2.01,.174,.012,H.brass,36);
  k.drum(p,1.51,.186,.01,H.ink,32);
  band(k,p,1.88,.095,.19,H.bronze,48);
  k.drum(p,1.28,.196,.009,H.bronze,32,.98);
  k.drum(p,.98,.205,.033,H.gold,32,.67);
  k.drum(p,.29,.238,.015,H.bronze,8);
  for(let i=0;i<12;i++){
    const a=30*i;
    inlay(k,[polar(p,1.37,a),polar(p,1.74,a-6),polar(p,1.74,a+6)],.202,H.ink);
  }
}

// Engraved sight lines on the smaller roses. They spring in pairs from
// the foot of each ray and meet in the setting of the next bearing.
export function sights(k,p,r,n,offset=0) {
  for(let i=0;i<n;i++){
    const a=offset+i*360/n;
    const q=polar(p,r*.762,a);
    for(const s of both){
      const a0=a+s*180/n;
      const P=(f,w)=>polar(p,r*(.762-.336*f+w),a+(a0-a)*(2*f-f*f));
      for(let j=0;j<9;j++){
        const u=j/9,v=(j+1)/9;
        inlay(k,[P(u,-.004),P(v,-.004),P(v,.004),P(u,.004)],.033,H.brass);
      }
    }
    band(k,q,.319,.081,.041,H.bronze,16);
    const m=(u,v)=>at(q,rad(a),u,v);
    inlay(k,[m(0,.349),m(.144,0),m(0,-.349),m(-.144,0)],.043,H.brass);
  }
}

// Both sets of moon inlays are cut with the same elliptical limb.
// The dark enamel is continuous underneath the bright stone.
function phase(k,p,a,r,facing,cut) {
  inlay(k,Array.from({length:32},(_,j)=>polar(p,r,11.25*j)),.036,H.ink);
  if(cut===1)return;
  const limb=(j,d)=>{
    const b=rad(j*11.25-90);
    return at(p,a,facing*d*.884*r*Math.cos(b),.884*r*Math.sin(b));
  };
  for(let j=0;j<16;j++){
    const strip=[limb(j,cut),limb(j+1,cut)];
    if(j!==15)strip.push(limb(j+1,1));
    if(j!==0)strip.push(limb(j,1));
    inlay(k,strip,.041,H.white);
  }
}

// The ecliptic frieze moves through a lunation. Keep the discs halfway
// between the axes so none disappears under the north lantern.
export function phases(k,p,r) {
  for(let i=0;i<12;i++){
    const a=i*30+15,q=polar(p,r,a);
    band(k,q,.849,.092,.037,H.brass,24);
    phase(k,q,rad(a),.776,i<6?-1:1,-Math.cos(rad(i*30)));
    for(let j=1;j<10;j++){
      const t=a+j*3;
      const w=j===5?.24:.109;
      inlay(k,[polar(p,r-w,t),polar(p,r,t+.22),polar(p,r+w,t),polar(p,r,t-.22)],.035,H.bronze);
    }
  }
}

// A pair of brass sight lines leaves the foot of each side lantern
// and meets the rim of its moon. Leave daylight between the rings.
export function lunarStation(k,p,foot,side) {
  const a=angle(p,foot);
  for(const s of both){
    k.bar(at(p,a,4.28,.37*s),at(foot,a,0,.37*s),.107,.02,.008,H.brass);
  }
  band(k,p,4.54,.19,.032,H.bronze,48);
  band(k,p,4.12,.087,.036,H.brass,48);
  band(k,p,2.88,.42,.035,H.bronze,48);
  band(k,p,2.71,.154,.038,H.brass,48);
  phase(k,p,0,2.503,side,.226);
  for(let i=0;i<24;i++){
    const q=(u,r)=>polar(p,r,90+15*i+a*180/Math.PI+u);
    const w=i%3?1.37:3.29;
    inlay(k,[q(0,2.87),q(w,3.28),q(0,i%3?3.61:4.26),q(-w,3.28)],.04,H.brass);
  }
}

// Approaches are cut into the marble. Take the bearing from the
// fitted lip of the route so that even a skew span has a true pointer.
function bearing(k,p,id,end=false){
  const b=k.c.lay.road(id),a=angle(b.A,b.C);
  return angle(p,at(b.A,a,end?b.s1:b.s0));
}

function point(k,p,a,r,w,colour){
  const t=(d,x=0)=>at(p,a,d,x);
  for(const s of both){
    inlay(k,[t(1.54),t(.52*r,s*w),t(r)],.055,s<0?colour:H.bronze);
    inlay(k,[t(.33*r,s*w*.21),t(.52*r,s*w*.77),t(r*.874)],.06,s<0?H.gold:colour);
  }
}

// The sun leads to the boss, the small iris to the optical vault.
// Equinox has a bisected disc and Ecliptic has a cut enamel moon.
export function solstice(k,p){
  for(const [r,w,c] of [[14.11,.23,H.brass],[12.63,.61,H.bronze],[11.84,.13,H.brass],
    [6.46,.27,H.slate],[3.21,.21,H.gold]])band(k,p,r,w,.031,c,64);
  for(let i=0;i<60;i++){
    const a=6*i;
    inlay(k,[polar(p,12.33,a-.69),polar(p,i%5?12.94:13.81,a),polar(p,12.33,a+.69)],.039,H.gold);
  }
  const ways=['p-sol-merid','p-sol-vault','p-eq-sol','p-sol-ecl'];
  ways.forEach((id,i)=>{
    const a=bearing(k,p,id,i===2),q=at(p,a,10.93);
    const t=(r,x=0)=>at(p,a,r,x),tone=[H.gold,H.copper,H.stone,H.blue][i];
    point(k,p,a,i?8.76:9.07,i?.91:1.63,tone);
    k.drum(q,1.87,.041,.024,H.ink,32,1.87,0,'route disc '+id);
    band(k,q,1.91,.15,.068,H.brass,32);
    if(i===0){
      k.drum(q,.85,.066,.016,H.gold,20);
      for(let j=0;j<12;j++){
        const b=j*30;
        inlay(k,[polar(q,.87,b-10),polar(q,1.67,b),polar(q,.87,b+10)],.076,H.gold);
      }
      for(const s of both)
        inlay(k,[t(13.68),t(14.66,s*1.13),t(18.77)],.052,s<0?H.brass:H.gold);
    }else if(i===1){
      for(let j=0;j<6;j++){
        const b=j*60;
        inlay(k,[polar(q,.71,b),polar(q,1.52,b+26),polar(q,1.52,b+81),
          polar(q,.71,b+54)],.078,j%2?H.brass:H.copper);
      }
      k.drum(q,.523,.066,.017,H.blue,20);
      k.drum(at(q,0,-.14,-.15),.17,.083,.012,H.white,12);
    }else{
      for(let j=0;j<24;j++){
        const limb=(n,d)=>at(q,a,1.48*d*Math.cos(rad(n*7.5-90)),1.48*Math.sin(rad(n*7.5-90)));
        const cut=i===2?0:.264;
        const path=[limb(j,1),limb(j+1,1)];
        if(j<23)path.push(limb(j+1,cut));
        if(j)path.push(limb(j,cut));
        inlay(k,path,.078,i===2?H.brass:H.white);
      }
    }
  });
  k.drum(p,2.33,.056,.013,H.bronze,32);
  band(k,p,1.96,.17,.071,H.gold,32);
  k.drum(p,.97,.066,.021,H.brass,32);
}

// A miniature of the armillary at the far end of the journey. The
// route leaves the horizon circle exactly at the equinoctial line.
export function orbits(k,p){
  const a=bearing(k,p,'p-zen-eq');
  band(k,p,11.73,2.11,.034,H.blue);
  for(const r of [9.68,11.86,8.66])band(k,p,r,.16,.04,H.brass);
  for(let i=0;i<72;i++){
    const t=a+i*Math.PI/36,atR=(r,x=0)=>at(p,t,r,x);
    const w=i%6?.069:.197,r=i%6?10.93:9.84;
    inlay(k,[atR(11.47,-w),atR(r),atR(11.47,w)],.047,i%6?H.marble:H.gold);
  }
  for(let j=0;j<3;j++){
    const b=a+Math.PI*j/3;
    const rim=(i,t)=>at(p,b,(8.15-t)*Math.cos(rad(5*i)),(3.14-t)*Math.sin(rad(5*i)));
    for(let i=0;i<72;i++)
      inlay(k,[rim(i,0),rim(i+1,0),rim(i+1,.44),rim(i,.44)],.038+j*.004,j===0?H.brass:H.bronze);
    for(const s of both)k.drum(at(p,b,s*7.93),.52,.052,.01,H.gold,16);
  }
  point(k,p,a,16.84,1.17,H.brass);
  k.drum(p,2.63,.056,.011,H.ink,36);
  k.drum(p,2.31,.067,.014,H.gold,36);
  band(k,p,1.81,.14,.084,H.copper,36);
}

// Set a sweep under the western pendulum. Its limits point toward
// the two landings. The long leaf is the approach to Meridian.
export function beat(k,p){
  const left=bearing(k,p,'p-ecl-wring',true),right=bearing(k,p,'p-wring-merid');
  const extent=right<left?right+Math.PI*2-left:right-left;
  for(const r of [8.92,12.25]){
    const width=r<10?.29:1.61;
    for(let i=0;i<72;i++){
      const t=(j,d)=>at(p,left+j*extent/72,d);
      inlay(k,[t(i,r),t(i+1,r),t(i+1,r-width),t(i,r-width)],.034,H.bronze);
      if(i%2===0){
        const w=i%6?.33:1;
        inlay(k,[t(i-.28,r-.21),t(i,r-.17-2.29*w),t(i+.28,r-.21)],.041,H.gold);
      }
    }
  }
  point(k,p,left,12.78,1.13,H.blue);
  point(k,p,right,15.92,1.6,H.gold);
  const arm=left+.47*extent,q=at(p,arm,7.42);
  k.bar(p,q,.59,.038,.015,H.iron);
  band(k,q,2.64,.62,.058,H.gold,36);
  k.drum(q,1.93,.056,.019,H.blue,32);
  k.drum(q,.93,.075,.011,H.gold,24);
  for(const [r,h,c] of [[2.84,.056,H.slate],[2.43,.07,H.brass],[1.19,.084,H.bronze]])
    k.drum(p,r,h,.014,c,32);
}
