// Meridian's floor. Keep the moving hands and teeth flush with the
// marble so the ruler can replay all eight strikes across one surface.
import { H, at, polar, rad, motion, numeral } from './kit.js';
import { both } from './east-frame.js';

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

function cog(k,p,teeth,pitch,phase) {
  const r=pitch*teeth,step=360/teeth;
  motion(k,p,.048,0,'turn',1.92/teeth*(teeth===42?1:-1),()=>{
    k.ring(p,r-.77*pitch,.12*r,.034,.007,H.bronze,0,360,teeth*2);
    band(k,p,.86*r,.044*r,.048,H.brass,teeth*2);
    band(k,p,.961*r,.016*r,.046,H.brass,teeth*2);
    for(let j=0;j<teeth;j++){
      const v=step*j,point=(f,h)=>polar(p,r+f*pitch,v+step*h);
      k.slab([point(-.92,-.21),point(.83,-.17),point(.83,.17),point(-.92,.21)],
        .034,.011,H.brass);
    }
    for(let i=0;i<6;i++){
      const a=i*60;
      k.bar(p,polar(p,.841*r,a),.093*r,.031,.009,H.bronze);
      k.bar(polar(p,.16*r,a),polar(p,.78*r,a),.039*r,.041,.006,H.brass);
      const pt=(u,v)=>at(p,rad(a),r*u,-r*v);
      for(const s of both) {
        inlay(k,[pt(0,.49),pt(0,.114),pt(.19*s,.182)],.043,H.bronze);
        inlay(k,[pt(0,.58),pt(0,.83),pt(.14*s,.83)],.044,H.brass);
      }
      band(k,pt(0,.49),r*.064,r*.028,.052,H.bronze,10);
    }
    k.drum(p,.251*r,.044,.012,H.bronze,16);
    k.drum(p,.163*r,.056,.008,H.iron,16);
    k.drum(p,.09*r,.064,.004,H.gold,12);
  },phase);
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
  // The dark recess is divided into eight equal paths. A half-pitch
  // offset on every follower puts a tooth opposite a gap at time zero.
  const pitch=.177;
  k.drum(p,14.22,.012,.007,0x423a35,96);
  k.ring(p,13.96,6.2,.02,.006,H.ink,0,360,96);
  cog(k,p,42,pitch,0);
  for(let i=0;i<8;i++){
    const a=22.5+45*i,theta=rad(a);
    const phase=(Math.PI-42*theta)/18-theta-Math.PI;
    cog(k,polar(p,60*pitch,a),18,pitch,phase);
  }
  // Leave a bright, continuous eight-point compass visible over the
  // teeth even when the hand happens to line up with a spoke.
  k.ring(p,14.49,.73,.068,.006,H.bronze,0,360,96);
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

// The ecliptic frieze moves through a lunation, waxing on the east
// side and waning in reverse on the west. All discs sit between rails.
export function phases(k,p,r) {
  for(let i=0;i<12;i++){
    const a=rad(i*30),q=polar(p,r,i*30);
    band(k,q,.849,.092,.037,H.brass,24);
    inlay(k,Array.from({length:24},(_,j)=>polar(q,.776,j*15)),.036,H.slate);
    const limb=(j,d)=>{
      const b=rad(j*15-90);
      return at(q,a,(i>6?-1:1)*d*.681*Math.cos(b),.681*Math.sin(b));
    };
    if(i)for(let j=0;j<12;j++){
      const phase=Math.cos(a);
      const strip=[limb(j,phase),limb(j+1,phase)];
      if(j!==11)strip.push(limb(j+1,1));
      if(j!==0)strip.push(limb(j,1));
      inlay(k,strip,.039,H.pale);
    }
    for(let j=1;j<10;j++){
      const t=i*30+j*3;
      const w=j===5?.24:.109;
      inlay(k,[polar(p,r-w,t),polar(p,r,t+.22),polar(p,r+w,t),polar(p,r,t-.22)],.035,H.bronze);
    }
  }
}
