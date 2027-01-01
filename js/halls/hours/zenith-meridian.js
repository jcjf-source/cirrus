// Meridian. The three flights expose the same gold disc at different
// heights. Its bronze axle stays above the walk through to the cradle.
import {
  H, at, rad, angle, polar, lerp, len, box2, arch, column, obelisk, hoop, motion,
  orb, armillary, wheel, glass, weight, clock, rod, solid, turn,
} from './kit.js';
import { arcade, pier, mount, compass, crown, station, stanchion, threshold, terminal, gateway, opening } from './zenith-instruments.js';

import { greatArmillary, brooch, archFittings, divisions, objective } from './zenith-armillary.js';
import { lunarCourt } from './zenith-lunation.js';
import { keeper } from './zenith-wardens.js';
import { meridianDial, sights, phases, orbits, solstice, beat } from './zenith-dial.js';
import { both, axes, course, archTop, arc, pinnacle } from './east-frame.js';
import { outcrop, pendant, hangingBay } from './metalwork.js';
import { rail, seal, rose } from './west-arcades.js';

const east=Math.PI/2;

function instrument(k,p,r,a=0) {
  mount(k,p,r*.8,r*.95,a);
  const y=r*1.95;
  motion(k,p,y,a,'turn',.155,()=>armillary(k,p,y,r,a));
  // A fixed bow carries the bearing at each pole, clear of the
  // rotating equatorial ring and the tips of the inclined bands.
  hoop(k,p,y,1.19*r,.083*r,.16*r,H.bronze,a);
  hoop(k,p,y,1.16*r,.027*r,.18*r,H.gold,a);
  divisions(k,p,a,y,1.182*r,.076*r,.192*r,60);
  turn(k,p,0,[[.24*r,.568*r,H.iron],[.26*r,.611*r,H.brass],
    [.291*r,.586*r,H.bronze],[.311*r,.499*r]],16,a);
  rod(k,p,p,y+r,y+r*1.14,.14*r,H.brass);
  for(const s of both){
    orb(k,at(p,a,1.14*r*s),y,.108*r,a,H.gold);
    brooch(k,at(p,a,1.14*r*s,.081*r),y,.093*r,a,8);
    rod(k,p,at(p,a,.82*s*r),y-r*1.38,y-.79*r,.068*r,H.brass);
  }
  k.ring(p,r*1.27,.12,.029,.009,H.brass,0,360,32);
}

function fork(k,gate,span,h) {
  const {p,a}=gate;
  gateway(k,gate,span,h,2.08,1.91);
  const y=h-4.5;
  hoop(k,p,y,2.94,.39,1,H.bronze,a);
  for(const s of [-1,1]){
    const q=at(p,a,span*s/2);
    k.drum(q,.71,h-(span+1.91)/2,.56,H.brass,10);
    k.drum(q,.52,h-(span+1.91)/2+.56,2.43,H.gold,10,.02);
  }
  rod(k,at(p,a,-2.8),at(p,a,2.8),y,y,.16,H.brass);
  armillary(k,p,y,2.52,a);
  for(const s of both){
    const q=at(p,a,s*span/2);
    course(k,q,a,h-(span+1.91)/2-1.23,2.56,2.71,.59);
    rod(k,at(p,a,s*2.8),q,y-1.32,y-4.83,.26,H.brass);
  }
  hoop(k,p,y,3.25,.21,.72,H.gold,a);
  divisions(k,p,a,y,2.93,.36,1.083,40);
  const radius=(span+1.91)*.5;
  const cy=h-radius;
  hoop(k,p,cy,radius-.57,.6,2.14,H.bronze,a,-90,90,48);
  divisions(k,p,a,cy,radius-.6,.54,2.213,40,-90,90);
  for(const s of both)brooch(k,at(p,a,s*span*.5,1.06),cy+.448,.59,a,12);
}

function shade(k,p,a,r,y=12-r,n=30,phase=0,speed=-.085) {
  const h=12;
  k.box(p,.58,.55,0,h+.2,H.bronze,a);
  solid(k,p,1.85,1.85,a);
  k.drum(p,.92,0,1.1,H.marble,8,.67,a);
  k.drum(p,.58,1.1,.23,H.brass,8,.58,a);
  k.drum(p,.62,h,.43,H.gold,8,.03,a);
  // A short axle carries the wheel clear of its upright.
  const hub=at(p,a,0,1.19);
  rod(k,p,hub,y,y,.61,H.bronze);
  for(const side of both){
    rod(k,p,at(p,a,side*2.2),y-1.22,.72,.39,H.brass);
    k.box(at(p,a,side*2.02),1.1,1.12,0,1.4,H.stone,a);
  }
  solid(k,p,5.2,1.16,a);
  const collar=at(hub,a,0,.105*r);
  motion(k,hub,y,a,'spin',speed,()=>{
    wheel(k,hub,y,r,a,n);
    brooch(k,collar,y,.202*r,a,12);
    const count=n%6===0?6:8;
    for(let i=0;i<count;i++) {
      const t=2*Math.PI*i/count;
      const v=(u,w)=>[(u*Math.sin(t)+w*Math.cos(t))*r,y+(u*Math.cos(t)-w*Math.sin(t))*r];
      for(const s of both)
        k.section(hub,a,[v(.548,0),v(.819,0),v(.797,s*.104)],.091*r,H.brass);
      k.section(hub,a,[v(.455,0),v(.367,.048),v(.279,0),v(.367,-.048)],.085*r,H.bronze);
    }
  },phase);
}

// A sight tube on a trunnion. The open, graduated circles line up on the
// secret screen at the other end of the passage.
function observatory(k) {
  const p=[174,92],a=east;
  mount(k,p,2.39,3.61,a);
  const y=5.42;
  for(const s of [-1,1]){
    const q=at(p,a,1.1*s);
    rod(k,p,q,3.32,y,.37,H.bronze);
    orb(k,q,y,.34,a,H.gold);
  }
  for(const [z,r,d] of [[-1.9,2.97,.45],[0,2.24,.78],[2.6,1.85,.41],[4.4,.94,.33]]){
    const q=at(p,a,0,z);
    hoop(k,q,y,r,.22,d,H.brass,a);
    hoop(k,q,y,r-.19,.11,d*.72,H.glass,a);
    if(z===4.4||z===-1.9)objective(k,q,a,y,r,d*.5,z===4.4?.177:-.381);
    for(const s of [-1,1])rod(k,p,at(q,a,s*r),y,y,.13,H.bronze);
  }
  // All four lenses are on the same optical axis. The graduations
  // sit on the lip nearest the opening through the solar screen.
  const mouth=at(p,a,0,-1.9);
  hoop(k,mouth,y,3.29,.35,.24,H.bronze,a);
  for(let i=0;i<48;i++){
    const v=(u,r)=>[Math.sin(rad(u))*r,y+Math.cos(rad(u))*r];
    const t=i*7.5,w=i%4?.67:1.17,r=i%4?3.4:3.72;
    k.section(mouth,a,[v(t-w,3.13),v(t-w,r),v(t+w,r),v(t+w,3.13)],.16,H.gold);
  }
  for(const side of both){
    const t=at(mouth,a,side*3.19),end=at(p,a,.8*side,4.4);
    rod(k,t,end,y,y,.12,H.brass);
  }
  // A sliding brass focus sleeve travels along four guide rails.
  const nose=at(p,a,0,3.84);
  hoop(k,nose,y,1.112,.157,1.21,H.bronze,a,0,360,32);
  for(const t of [-.41,0,.47])hoop(k,at(nose,a,0,t),y,1.155,.138,.112,H.brass,a,0,360,32);
  for(let j=0;j<4;j++){
    const t=rad(j*90+45),end=(z,r)=>[at(p,a,r*Math.sin(t),z),y+r*Math.cos(t)];
    const [q,h]=end(2.6,1.74),[u,b]=end(3.61,1.1);
    rod(k,q,u,h,b,.124,H.brass);
  }
  hoop(k,p,y,3.45,.15,.62,H.gold,a+1.14);
  divisions(k,p,a+1.14,y,3.45,.168,.693,60);
  orb(k,p,y,.91,a,H.glass);
  const centre=[164,92];
  const points=[0,1,3,4,5,6,8,9].map(i=>polar(centre,12.55,18+i*36));
  for(const [i,q] of points.entries()){
    const next=points[(i+1)%points.length],span=len(q,next),ang=angle(q,next);
    column(k,q,7.23,.54);
    k.box(q,1.2,1.23,7.23,3.2,H.pale,ang);
    archTop(k,lerp(q,next,.5),ang,span,10.43,1.12,2.72,.85);
    course(k,lerp(q,next,.5),ang,10.42,span+.5,1.63);
  }
  for(const r of [10.91,11.8,12.52])k.ring(centre,r,.13,.02,.006,H.brass,0,360,60);
  k.ring(centre,12.53,2.74,11.07,.38,H.marble,0,360,40);
  for(let i=0;i<12;i++){
    const a=rad(i*30);
    k.bar(at(centre,a,9.88),at(centre,a,12.92),.53,10.39,1.07,H.bronze);
    arc(k,centre,a,11.32,10.38,4.72,.27,.32,H.brass,22,90,8);
  }
  k.ring(centre,4.12,.59,15.41,.51,H.bronze,0,360,36);
  k.ring(centre,3.87,.43,15.88,.19,H.gold,0,360,36);
  compass(k,[164,92],7.63,12);
  sights(k,centre,7.63,12,15);
}

// The fine upper and lower scales are concentric about the actual
// pendulum pivot. The pointer below the bob reads out the excursion.
function scale(k,p,y) {
  for(const [r,w] of [[10.55,.59],[6.07,.36]]){
    const half=r>7?9.69:16;
    hoop(k,p,y,r,w,.149,H.bronze,0,180-half,180+half,18);
    hoop(k,p,y,r,.066,.18,H.brass,0,180-half,180+half,18);
    const pt=(a,u)=>[Math.sin(rad(a))*u,y-Math.cos(rad(a))*u];
    for(let j=-8;j<=8;j++){
      const a=half*j/9,t=j%2?.122:.25,lo=r-w*.96,hi=r-w*(j%2?.53:.19);
      k.section(p,0,[pt(a-t,lo),pt(a+t,lo),pt(a+t,hi),pt(a-t,hi)],.189,H.brass);
    }
  }
  const c=y-2.91;
  hoop(k,p,c,1.655,.235,.17,H.bronze);
  hoop(k,p,c,1.48,.077,.21,H.brass);
  for(let i=0;i<8;i++){
    const v=(w,r)=>[Math.sin(rad(45*i+w))*r,c+Math.cos(rad(45*i+w))*r];
    k.section(p,0,[v(-5,1.51),v(0,.41),v(5,1.51)],.16,H.brass);
  }
  brooch(k,at(p,0,0,.067),c,.56);
}

function regulator(k,p,y,length,r,a=0) {
  weight(k,p,y,length,r,a);
  const c=y-length;
  for(const s of both)
    rod(k,at(p,a,s*.176*r),at(p,a,s*.314*r),y-.35*r,c+.93*r,.059*r,H.brass);
  for(const v of [.088,.353,.603,.775]){
    const t=y-length*v;
    k.box(p,r*(.49+.52*v),.22*r,t,.135*r,H.bronze,a);
    k.box(p,r*(.57+.52*v),.243*r,t+.039*r,.053*r,H.brass,a);
  }
  brooch(k,at(p,a,0,r*.877),c,r*.64,a,12);
  turn(k,p,c,[[-1.329*r,.016*r,H.brass],[-1.086*r,.146*r,H.bronze],
    [-1.05*r,.221*r,H.brass],[-.967*r,.24*r]],12);
}

// The pendulums sit above two rounded balconies. Keep their faces
// vertical so the three flights under the globe are the only way up.
function balcony(k,tower) {
  const p=at(tower,0,0,4.69);
  const point=(i,r)=>polar(p,r,90+15*i);
  const arc=r=>Array.from({length:13},(_,i)=>point(i,r));
  // The half barrel ties into the tower foundation. Carry its base
  // through the deck at the edge of the circular court.
  for(const [y,h,r,R,c] of [
    [-4.23,4.49,3.32,4.17,H.base],[.26,.39,4.17,4.17,H.stone],
    [.65,.19,4.05,3.88,H.pale],[.84,5.06,3.69,3.69,H.slate],
    [5.9,.32,3.86,4.17,H.stone],[6.22,.18,4.19,4.19,H.brass],
    [6.4,.33,4.36,4.36,H.pale],[6.73,.28,4.38,4.38,H.marble],
  ]){
    k.slab(arc(r),y,h,c,arc(R));
    const radius=Math.max(r,R);
    // Record each facet to its chord. A single bounding box would
    // also fill the two open corners beside the curved plinth.
    for(let i=0;i<12;i++){
      const u=point(i,radius),v=point(i+1,radius),m=lerp(u,v,.5);
      k.record(lerp(p,m,.5),len(u,v),len(p,m),y,h,angle(u,v),c,'balcony');
    }
  }
  k.stop(arc(4.17));
  solid(k,tower,7,10);
  for(let i=0;i<=12;i+=2){
    const col=point(i,3.78),a=rad(15*i-90);
    k.box(col,.61,.53,.83,4.98,H.marble,a);
    k.box(col,.76,.64,.73,.57,H.pale,a);
    k.box(col,.72,.7,5.32,.21,H.brass,a);
    k.box(col,.81,.84,5.53,.45,H.pale,a);
    if(i===12)continue;
    const q=point(i+1,3.67),t=rad(15*i-75);
    hoop(k,q,4.41,.97,.23,.35,H.pale,t,-90,90,10);
    brooch(k,point(i+1,3.71),4.05,.48,t,8);
    k.section(q,t,[[-.15,3.44],[.15,3.44],[0,1.38]],.25,H.brass);
  }
  for(let i=0;i<12;i++)rail(k,point(i,4.04),point(i+1,4.04),7.01,1.07);
  for(let i=0;i<=12;i+=3){
    const q=point(i,4.04),a=rad(15*i);
    k.box(q,.54,.54,7.01,1.12,H.marble,a);
    k.box(q,.65,.65,8.13,.18,H.brass,a);
    orb(k,q,8.48,.21,a,H.gold);
  }
}

const dais=4.8;
function solarWall(floor,s) {
  const k=Object.create(floor);
  k.y=floor.y+dais;
  const p=[16+22*s,-172],q=at(p,0,0,-1.25);
  // The foot coincides with the pier zone. Its heel overhangs the cliff.
  k.footing(p,7,10,9);
  k.box(p,7,10,0,1.49,H.base);
  k.box(p,6.48,9.43,1.49,.76,H.pale);
  k.box(q,6,6.85,2.25,20.66,H.marble);
  balcony(floor,p);
  course(floor,p,0,dais-.69,7.25,10.17);
  k.box([q[0],-169.76],4.42,.45,3,18.74,H.shade);
  for(const side of [-1,1]){
    const t=[q[0]+2.5*side,-169.11];
    column(k,t,20.18,.72,2.25);
    k.drum(t,.88,22.43,.52,H.brass);
  }
  for(const [y,w] of [[2.66,1.17],[14.14,.34],[15.07,.91],[22.89,.73]])
    k.box(p,6.86,9.53,y,w,H.pale);
  k.box(p,6.89,9.56,14.96,.19,H.brass);
  const pivot=[q[0],-167.89];
  rod(k,[q[0],-169.76],pivot,14.52,14.52,.33,H.bronze);
  motion(k,pivot,14.52,0,'swing',.82,()=>regulator(k,pivot,14.52,8.52,1.44),s===1?0:2,.108);
  scale(k,[p[0],-169.49],14.52);
  keeper(k,[p[0],-176.67],4.37,Math.PI,1.99,s);
  // Two deep rebates flank each sand glass. The capitals take the
  // same bay lines as the shafts below.
  for(const side of both){
    const edge=at(p,0,side*2.49);
    const rear=at(edge,0,0,-4.69);
    k.box(rear,.78,.42,3.82,10.37,H.pale);
    k.box(rear,.43,.58,4.19,9.44,H.marble);
    for(const [b,h] of [[12.01,1.91],[20.28,2.41]]){
      const crest=at(edge,0,0,4.06);
      k.box(at(crest,0,0,-.241),.81,.91,b,h,H.marble);
      brooch(k,at(crest,0,0,.216),b+h*.59,.353);
      k.section(crest,0,[[-.125,b+h*.58],[.125,b+h*.58],[0,b+.11]],.46,H.brass);
    }
  }
  for(const [base,h] of [[2.25,12.32],[15.98,6.87]]){
    archTop(k,[q[0],-168.91],0,4.71,base+h,.74,2.26,.58);
    for(const side of both)course(k,[q[0]+2.5*side,-169.13],0,base+h-2.98,1.92,1.87,.41);
  }
  glass(k,[q[0],-168.03],15.98,6.87,1.44,.56);
  const Y=s===1?25.4:24.6;
  k.section(p,0,[[-3.24,23.61],[3.24,23.61],[3.24,Y+.38*s],[1,Y-.1],[-3.24,Y-.68*s]],7.32,H.marble);
  // Two diminishing and fractured returns echo the rim of the solar cage.
  for(const [r,w,d,c,o] of [[18.6,3.2,3.8,H.marble,0],[16.4,.51,4.2,H.brass,4],[18.9,.55,4.3,H.pale,-5]]){
    const a=s>0?24+o:-131,b=s>0?130:-39-o;
    hoop(k,[16,-176],15.6,r,w,d,c,0,a,b,22);
    if(w>1){
      const v=(t,R)=>[R*Math.sin(rad(t)),15.6+R*Math.cos(rad(t))];
      const mark=(t,L,R,W)=>k.section([16,-176],0,
        [v(t-W,L),v(t-W,R),v(t+W,R),v(t+W,L)],4.07,H.pale);
      for(let i=0;i<11;i++){
        const t=a+(b-a)*(i+.5)/11;
        mark(t,r-w,r,.29);
        if(i%3===1)mark(t,r-.53,r+.62,1.81);
      }
      // Leave the broken ends asymmetric. The cornice and the facing
      // stone stop on different radial joints.
      archFittings(k,[16,-176],15.6,a,b,s);
      const end=s>0?a:b;
      mark(end-s*1.07,r-1.52,r+.18,1.11);
      mark(end-s*2.43,r-1.05,r-.12,.88);
    }
  }
  const pl=[16+35.5*s,-173];
  k.footing(pl,5.1,7.1,13);
  pier(k,pl,0,5.1,7.1,15.4);
  keeper(k,at(pl,0,0,2.8),1.55,0,1.192,-s);
  k.box([16+29*s,-173],13.3,5.9,-3.9,3.9,H.base);
  const archway=[16+29*s,-173];
  hoop(k,archway,9.2,6.24,1.51,3.8,H.marble,0,-90,90,20);
  hoop(k,archway,9.2,5.07,.22,4.16,H.brass,0,-90,90,20);
  k.box(archway,12.91,4.45,15.25,.72,H.pale);
  k.box(archway,12.96,4.52,15.97,.21,H.brass);
  k.box(archway,13.45,4.86,16.18,.56,H.marble);
  // Recessed blocks and a toothed bed under the high balcony.
  for(const side of both) {
    const atWall=at(archway,0,0,side*2.38);
    k.box(atWall,12.77,.17,16.24,.39,H.bronze);
    for(let j=-7;j<=7;j++){
      const u=at(atWall,0,.791*j);
      k.box(u,.63,.238,16.292,.275,H.brass);
      k.box(u,.45,.87,15.04,.311,H.marble);
    }
  }
  k.section(archway,0,[[-.51,15.5],[.51,15.5],[.278,13.78],[-.278,13.78]],4.69,H.pale);
  brooch(k,at(archway,0,0,2.315),14.89,.388);
  course(k,pl,0,8.3,5.46,7.44);
  course(k,pl,0,16.69,5.51,7.88);
  k.box(pl,3.65,5.08,17.35,1.26,H.marble);
  pinnacle(k,pl,18.61,.95);
  rail(k,at(archway,0,-4.02,1.79),at(archway,0,4.02,1.79),16.74);
  const h=14.18;
  k.box(archway,1.3,2.59,h-.45,1.77,H.bronze);
  motion(k,archway,h,0,'swing',.71,()=>pendant(k,archway,h,9.52,1.79),s*1.92,.23);
  // Both trains use a 28-tooth driver. Index each pinion half a tooth
  // out and run the same number of teeth past the contact per second.
  for(const [x,y,r,n,dx,rise] of [[18,22,5.34,12,-3.4,1],[32.67,1.58,6.32,16,-3.67,-1]]){
    const pitch=r/28, gap=(28+n-1.6)*pitch;
    const dy=rise*Math.sqrt(gap*gap-dx*dx),phase=-Math.atan2(s*dx,dy);
    const seat=[16+s*(rise>0?22:35.5),-175];
    for(const i of [0,1]){
      const centre=[16+s*(x+i*dx),-179],h=y+i*dy,teeth=i?n:28;
      const axle=at(centre,0,0,1.45),R=pitch*teeth;
      rod(k,axle,seat,h,Math.max(-4,Math.min(h,22)),.71,H.bronze);
      rod(k,centre,axle,h,h,.48,H.iron);
      motion(k,centre,h,0,'spin',(i?-s:s)*.43/R,
        ()=>{
          wheel(k,centre,h,R,0,teeth);
          brooch(k,at(centre,0,0,-.099*R),h,.153*R,Math.PI,12);
          hoop(k,centre,h,.774*R,.019*R,.152*R,H.brass,0,0,360,teeth);
        },phase+i*Math.PI/n);
    }
  }
}

// Follow the chords of the actual rim, keeping the deep arcade and its
// pendants below the floor. Leave the low six o'clock parapet untouched.
function drumWall(k,centre){
  const rim=k.part.outline,edge=i=>lerp(centre,rim[i%rim.length],1.003);
  for(let i=0;i<rim.length;i+=2){
    const l=edge(i),r=edge(i+2),m=lerp(l,r,.5);
    const a=angle(l,r),post=angle(edge(i+rim.length-1),edge(i+1));
    const rise=4.68,d=len(l,r);
    archTop(k,m,a,d,-1.52,2.61,rise,2.51);
    course(k,m,a,-1.55,d+.38,2.94,.74);
    k.box(l,2.95,3.57,-12.6,12.48,H.base,post);
    for(const y of [-11.58,-7.42,-2.69])course(k,l,post,y,3.4,3.88);
    k.box(at(l,post,0,-1.81),1.76,.55,-11.26,8.98,H.pale,post);
    k.box(at(l,post,0,-2.06),.85,.17,-10.72,7.72,H.stone,post);
    k.slab(box2(lerp(centre,l,.84),.75,1.02,post),-18.9,6.3,H.slate,
      box2(l,2.9,3.26,post));
    if([2,12,18,26,34,38].includes(i))
      hangingBay(k,at(l,post,0,-1.49),post+Math.PI,10+(i%3)*1.72,1.42);
  }
  // The two outer wheels hang from the cardinals. Each has its own
  // outboard bearing tied back to the pier below the rim.
  for(const s of both){
    const a=-s*east,p=[centre[0]+s*39,centre[1]],f=axes(p,a);
    const axle=f(0,3.25),y=-6.47;
    rod(k,f(0,-2),f(0,5.17),y,y,1.12,H.bronze);
    motion(k,axle,y,a,'spin',.059*s,()=>wheel(k,axle,y,9.87,a,40));
    for(const side of both){
      rod(k,f(0,4.95),f(4.5*side,4.95),y,-17.29,.62,H.iron);
      rod(k,f(4.5*side,4.95),f(4.5*side,1.61),-17.29,-17.29,.79,H.bronze);
    }
    const heel=f(0,1.68);
    k.box(heel,10,1.54,-17.46,1.29,H.bronze,a);
    for(const u of [-4,4])rod(k,f(u,1.46),f(0,-1.58),-16.88,-10.22,1.31,H.stone);
    orb(k,f(0,5.06),y,1.06,a,H.brass);
  }
}

function meridian(k) {
  const p=[16,-176],y=15.6+dais;
  for(const s of [-1,1])solarWall(k,s);
  opening(k,k.c.lay.road('p-merid-cradle'),[16,-172],0,44);
  // The trunnions stop outside the turning globe. Carry the inner
  // assembly on a polar pivot from the fixed crown instead.
  greatArmillary(k,p,y);

  const c=[k.part.x,k.part.z];
  meridianDial(k,c);
  outcrop(k,c,k.part.outline,-2.29,23);
  drumWall(k,c);
}

export const rooms={
  'zenith-vestibule'(k) {
    fork(k,threshold(k,'p-zen-eq',3),17,18);
    arcade(k,[-156,157],0,4,9,14);
    k.box([-156,157],9.6,2.7,14,.64,H.white);
    clock(k,[-156,158.53],14.86,3.49);
    const p=[-156,174],face=[-156,158.53];
    arc(k,face,0,14.86,4.1,4.1,.46,.62,H.gold,-126,126,24);
    for(const s of both){
      // Seat the returns behind the enamel, clear of the hands.
      const q=at(face,0,s*3.31,-1.36);
      k.box(q,1.4,2.73,13.46,2.08,H.pale);
      pinnacle(k,q,15.54,.92);
      obelisk(k,[-156+15*s,190],7.4,1.91);
    }
    const south=arcade(k,[-156,191.31],Math.PI,3,8.3,9.36);
    for(const q of south)pendant(k,q,7.91,3.81,.87);
    orbits(k,p);
    k.ring(p,12.53,.33,.02,.008,H.brass,0,360,60);
    for(const i of [-1,1])
      k.bar(at(p,0,-20,13.09*i),at(p,0,20,13.09*i),.18,.021,.005,H.brass);
  },

  'equinox-walk'(k) {
    const bays=arcade(k,[-21,146],0,4,8.88,15.35);
    const [west]=arcade(k,[-63,146],0,1,8.6,15.35);
    gateway(k,threshold(k,'p-eq-ecl',2.6),15,18.6,2.2);
    const high=arcade(k,[-21,146],0,8,4.44,6.79,15.35);
    for(const [i,q] of high.entries())if(i%2){
      k.box(q,.55,.74,20.57,1,H.bronze);
      pendant(k,q,20.77,2.83,.68);
    }
    for(const q of [west,bays[1],bays[3]])instrument(k,at(q,0,0,4.7),3.68);
    for(const [i,q] of bays.entries())if(i%2===0){
      k.box(q,.87,1.82,13.51,1.37,H.bronze);
      pendant(k,q,13.68,7.13,1.32);
    }
    for(const x of [-49,-16]) {
      arcade(k,[x,185],Math.PI,2,10,10.83);
      const q=[x,183.8];
      k.box([x,184.93],6.48,2.182,10.82,1.41,H.stone);
      k.box([x,184.93],6.89,2.397,11.03,.238,H.pale);
      clock(k,q,12.14,2.7,Math.PI);
      for(const s of both){
        const t=[x+s*3.64,184.87];
        k.box(t,1.35,2.01,10.76,2.69,H.marble);
        pinnacle(k,t,13.45,.88);
      }
      arc(k,q,Math.PI,12.14,3.39,3.39,.61,.86,H.marble);
    }
    for(const s of both){
      const p=[-34+s*23,166];
      rose(k,p,7.1,12);
      k.ring(p,7.78,.22,.029,.006,H.brass,0,360,48);
      k.bar([-69,166+s*9.35],[1,166+s*9.35],.19,.03,.006,H.brass);
    }
    seal(k,[-34,166],9.02,24);
  },

  'solstice-gallery'(k) {
    arcade(k,[110,72.5],0,3,8.12,13.4);
    // Half a pitch apart at contact. The two tooth trains advance
    // equally in opposite directions behind the eastern terrace.
    const unit=12/(26+30-1.6);
    shade(k,[104,75],0,26*unit,9.23,26,-east,.066);
    shade(k,[116,75],0,30*unit,9.23,30,east+Math.PI/30,-.066*26/30);
    rail(k,[97.8,72.59],[122.2,72.59],13.4);
    for(const x of [105.94,114.06])pinnacle(k,[x,72.5],13.4,.76);
    shade(k,[70,99],angle([68,114],[64,94]),3.7);
    const gate=threshold(k,'p-sol-vault',4.7),{a}=gate,span=11.87;
    gateway(k,gate,span,14,2.34);
    // A brass screen with a gilded clock immediately over the hidden joint.
    const p=at(gate.p,a,0,1.27);
    clock(k,p,10.19,4.1,a);
    for(const [i,c] of [[4.4,H.gold],[4.67,H.brass]])hoop(k,p,10.19,i,.24,.41,c,a);
    for(let j=-8;j<=8;j++){
      const t=rad(j*11.25),l=j%2?.95:1.73;
      const v=(r,w)=>[Math.sin(t)*r+w*Math.cos(t),10.19+r*Math.cos(t)-w*Math.sin(t)];
      k.section(p,a,[v(4.51,-.31),v(4.51,.31),v(4.51+l,0)],.34,H.gold);
    }
    for(const x of [78,108])
      hangingBay(k,[x,114],0,11.56,1.96);
    for(const s of [-1,1]) {
      const q=at(gate.p,a,s*span/2,2.72);
      pier(k,q,a,2.53,2.11,8.3);
      k.drum(q,.81,8.3,2.14,H.gold,8,.01);
    }
    solstice(k,[96,92]);
    for(const x of [78,108])seal(k,[x,108],4.63);
    arcade(k,[93,112.41],Math.PI,4,9.86,10.12);
  },

  'zenith-vault':observatory,

  'ecliptic-court'(k) {
    const bays=arcade(k,[-94,42],-east,3,6.86,14.84);
    for(const [i,q] of bays.entries()){
      const L=i===1?7.24:5.34;
      motion(k,q,13.41,-east,'swing',.72,()=>regulator(k,q,13.41,L,1.21,-east),i*1.38,.21);
    }
    // The back colonnade follows the diagonal edge of this octagon.
    // Its return stops at the step up to the west stair.
    const l=[-94,31.71],r=[-83.76,25.29],h=14.84;
    column(k,r,9.97,.78);
    archTop(k,lerp(l,r,.5),angle(l,r),len(l,r),h-.6,1.66,3.57,1.24);
    course(k,lerp(l,r,.5),angle(l,r),h-.61,len(l,r)+.46,1.89);
    for(const q of [l,r])pinnacle(k,q,14.88,.92);
    lunarCourt(k);
    const floor=[-64,42];
    for(const r of [15.14,16.32,18.33])k.ring(floor,r,.18,.022,.006,H.bronze,0,360,64);
    rose(k,floor,12.35,16);
    phases(k,floor,17.362);
    obelisk(k,[-44,57],6.8,1.96);
  },

  'west-ring-landing'(k) {
    const p=[-99,-68];
    arch(k,p,14,19,2.6,0,0,2.47);
    motion(k,p,17.5,0,'swing',.77,()=>regulator(k,p,17.5,10.84,2.42),.5,.32);
    for(const s of both){
      const q=at(p,0,s*7);
      course(k,q,0,10.61,3.26,3.44);
      pinnacle(k,q,10.61+.66,1.44);
    }
    for(const z of [-55,-42])obelisk(k,[-106,z],10,2.45);
    // The wedge at the crown stands proud of the arch. Mount the
    // clock case on that wedge, leaving both hands unobstructed.
    const casework=at(p,0,0,1.87);
    hoop(k,at(p,0,0,1.536),19,3.32,.474,.714,H.bronze);
    clock(k,casework,19,3.2);
    for(const s of both){
      const tab=at(casework,0,s*3.18,-.29);
      rod(k,at(tab,0,0,-1.1),tab,17.71,18.84,.35,H.bronze);
      brooch(k,at(tab,0,0,.4),18.89,.395);
    }
    const stair=k.c.lay.road('p-ecl-wring');
    const a=angle(stair.A,stair.C)+east;
    const q=at(stair.C,a,0,-2.12);
    arch(k,q,20,14.83,2.12,a,0,1.82);
    opening(k,stair,q,a,20);
    for(const s of both){
      course(k,at(q,a,s*10),a,3.37,2.47,2.87);
      hangingBay(k,at(q,a,s*10,4.08),a,13.4,1.62);
    }
    beat(k,[-86,-54]);
    for(const s of both)brooch(k,at(p,0,s*7,1.287),11.83,1.01,0,16);
    for(const r of [13.24,14.11])k.ring([-86,-54],r,.23,.021,.006,H.brass,0,360,64);
  },

  'meridian-dial':meridian,

  'armillary-cradle'(k) {
    fork(k,terminal(k,8),16,16.33);
    for(const s of [-1,1]){
      arcade(k,[16+s*17.5,-252],0,2,7,11.92);
      const side=[16+s*24.5,-226.5];
      const bays=arcade(k,side,s*east,6,7.83,11.92);
      for(const [i,q] of bays.entries()){
        if(i%2)continue;
        const a=s*east;
        rod(k,q,q,8.42,10.71,.29,H.bronze);
        hoop(k,q,6.34,2.42,.22,.31,H.brass,a,0,360,32);
        pendant(k,q,8.79,2.45,.91,a);
      }
      // Paired corner piers above the stair frame the reverse view
      // without cutting into either of the narrower flights.
      const pierFoot=[16+s*20.42,-203.12];
      pier(k,pierFoot,0,4.06,5.2,9.54);
      course(k,pierFoot,0,9.48,4.36,5.64);
      k.drum(pierFoot,1.52,10.14,.58,H.bronze,10);
      k.drum(pierFoot,1.31,10.72,.88,H.marble,10,.79);
      orb(k,pierFoot,12.42,1.08,0,H.brass);
      for(const side of both){
        const dial=at(pierFoot,0,0,2.064*side),face=side>0?0:Math.PI;
        hoop(k,dial,6.88,1.061,.082,.15,H.brass);
        brooch(k,at(dial,face,0,.048),6.88,.61,face,16);
        k.section(at(dial,face,0,.037),face,[[-.296,5.986],[.296,5.986],[0,1.644]],.205,H.brass);
      }
      hoop(k,pierFoot,12.42,1.118,.112,.089,H.bronze,0,0,360,20,east);
      hoop(k,pierFoot,12.42,1.129,.11,.078,H.brass,0,0,360,20,s*.681);
      for(const x of [8.45,12.45])
        k.bar([16+s*x,-199],[16+s*x,-204.37],x<10?.8:.23,.019,.007,H.brass);
      for(const z of [-244,-232]) {
        const q=[16+s*17,z];
        mount(k,q,1.82,1.92);
        armillary(k,q,4.13,2.21,s*.57);
      }
    }
    compass(k,[16,-239],11.4);
    rose(k,[16,-213],10.39,12);
    sights(k,[16,-213],10.39,12,15);
    for(const z of [-213,-239])
      k.ring([16,z],12.21,.2,.023,.008,H.bronze,0,360,60);
    for(const s of both){
      const x=16+s*14.42;
      k.bar([x,-249],[x,-200],.16,.017,.008,H.brass);
      rail(k,[16+s*9.89,-251.81],[16+s*24.62,-251.81],11.92);
    }
  },
};

function herald(k,b) {
  const {p,a,y}=station(b,.78);
  opening(k,b,p,a,2*(b.w+1.55));
  for(const s of [-1,1]){
    const q=at(p,a,s*(b.w+1.55));
    stanchion(k,q,a,y,2.81);
    obelisk(k,q,10.57,2.14,a,y);
  }
}

export const roads={
  'p-zen-eq':(k,b)=>crown(k,b,.72),
  'p-eq-sol':herald,
  'p-eq-ecl':(k,b)=>crown(k,b,.8),
  'p-sol-ecl'(k,b) {
    for(const t of [.26,.74]) {
      const {p,a,y}=station(b,t);
      opening(k,b,p,a,2*(b.w+1.5));
      for(const side of [-1,1]){
        const q=at(p,a,side*(b.w+1.5));
        stanchion(k,q,a,y,2.77);
        rod(k,q,at(q,a,side*1.96),y-5.74,y-5.74,.65,H.bronze);
        wheel(k,at(q,a,side*1.96),y-5.74,6.84,a+east,28);
        k.drum(q,.97,y,1.43,H.marble,8,.86);
        orb(k,q,y+2,.86,a,H.gold);
      }
    }
  },
  'p-sol-merid'(k,b) {
    herald(k,b);
    crown(k,b,.29);
    crown(k,b,.913);
    for(const s of both)k.run(b,s*(b.w-1.47),.18,H.brass);
  },
  'p-ecl-merid'(k,b) {
    herald(k,b);
    for(const s of both)k.run(b,s*(b.w-1.47),.18,H.brass);
  },
  'p-wring-merid':(k,b)=>crown(k,b,.47),
  'p-merid-cradle'(k,b){
    const a=angle(b.A,b.C),f=axes(b.A,a);
    // Parallel stone strings on a single grade leave a central
    // 16 m stair and matching side stairs. They stay low enough to
    // step over anywhere, including at the top landing.
    for(const s of both){
      // A low shoulder on the dividing string can be stepped over
      // anywhere. Its height follows the actual walking grade.
      for(const [l,u,y,h] of b.parts){
        const p=f(l,8.45*s),q=f(u,8.45*s);
        k.rake(p,q,.96,y-.136,h-.136,.244,H.stone);
        k.rake(p,q,.81,y+.107,h+.107,.061,H.marble);
        for(const v of both)k.rake(f(l,s*8.45+v*.328),f(u,s*8.45+v*.328),.083,
          y+.163,h+.163,.019,H.brass);
      }
      k.run(b,s*12.45,.24,H.brass,.028);
    }
    // The stone cheek and its two string courses follow the pitch of
    // the actual stair. Both shoulders remain inside the ring opening.
    for(const [l,u,y,h] of b.parts)for(const s of both){
      const p=f(l,s*(b.w+.69)),q=f(u,s*(b.w+.69));
      k.rake(p,q,1.67,y-2.44,h-2.44,2.32,H.stone);
      k.rake(p,q,1.15,y-.42,h-.42,1.26,H.marble);
      k.rake(p,q,1.27,y+.65,h+.65,.16,H.brass);
      k.rake(p,q,1.29,y+.81,h+.81,.18,H.white);
    }
    for(const t of [.05,.94]) {
      const {p,a,y}=station(b,t);
      for(const s of both){
        const q=at(p,a,s*(b.w+.81));
        stanchion(k,q,a,y,1.36);
        k.drum(q,.59,y,1.47,H.pale);
        orb(k,q,y+1.78,.48,a);
      }
    }
  },
};

// A pair of chains ties the outer clock skerries to the end piers.
// Distribute alternate links by distance along the hanging curve,
// keeping the eyes interlocked even on the steep return to the pier.
function mooring(k,p,anchor) {
  const a=angle(p,anchor),from=at(p,a,6.12),to=at(anchor,a,-2.6),span=len(from,to);
  const height=t=>-.75+6.28*t-16*t*(1-t);
  const arc=[0];
  for(let j=1;j<=64;j++)arc.push(arc[j-1]+Math.hypot(span/64,height(j/64)-height((j-1)/64)));
  const total=arc[64],n=Math.round(total/.96),r=total/(n*1.47);
  for(let i=0,j=1;i<n;i++){
    const d=total*(i+.5)/n;
    while(arc[j]<d)j++;
    const t=(j-1+(d-arc[j-1])/(arc[j]-arc[j-1]))/64;
    const slope=Math.atan2(32*t-9.72,span);
    hoop(k,lerp(from,to,t),height(t),r,.288*r,.42*r,i%2?H.bronze:H.iron,
      i%2?a+east:a,0,360,12,i%2?slope-east:0);
  }
  for(const [foot,eye,h] of [[p,from,height(0)],[anchor,to,height(1)]]){
    k.bar(foot,eye,1.09,h-.47,.94,H.bronze);
    k.drum(eye,.63,h-.62,1.24,H.iron,10);
    k.drum(eye,.52,h+.62,.19,H.brass,10);
  }
}

export function beyond(k) {
  // Six o'clock lies exactly on the line from the cradle through the hub.
  const p=[16,256];
  k.footing(p,24,21,38);
  k.drum(p,17,0,5,H.stone,12,15);
  k.drum(p,15,5,1.74,H.pale,12);
  k.drum(p,9,6.74,4.69,H.marble,8,7.4);
  k.drum(p,7.72,11.43,.75,H.brass,8);
  k.slab(box2(p,3.4,16),12.18,32,H.ink,box2([16,250],.2,.25));
  for(const [x,z,a] of [[-39,-186,.47],[70,-168,-.61],[91,-43,-.48],[-119,99,.53]]){
    const q=[x,z];
    k.footing(q,8.5,8.5,6.5,a);
    const rim=Array.from({length:12},(_,j)=>at(q,a+j*Math.PI/6,6.64+.23*Math.cos(5*j+x)));
    k.slab(rim,-2.08,1.33,H.stone);
    k.slab(rim,-.75,.73,H.pale);
    outcrop(k,q,rim,-1.88,28);
    if(z<-150)mooring(k,q,[16+35.5*Math.sign(x-16),-173]);
    pier(k,q,a,8.5,8.5,20);
    clock(k,at(q,a,0,3.5),12,3.04,a);
    arch(k,q,6.7,9.83,3.84,a,20,1.47);
    weight(k,q,29,5.91,1.21,a);
    rod(k,q,at(q,a,7.85),3.42,3.42,.72,H.bronze);
    wheel(k,at(q,a,7.85),3.42,8.14,a,32);
    for(const s of [-1,1])obelisk(k,at(q,a,s*3.39,-3),6.4,1.2,a,20);
  }
}
