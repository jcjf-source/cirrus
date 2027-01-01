// The open works sit inside the floor. Six metres of the mechanism
// remain visible through a flush crystal cover, including the descent.
import { H, at, angle, polar, rad, lerp, motion, numeral, turn, hoop, box2 } from './kit.js';
import { luminous } from './zenith-instruments.js';
import { outcrop } from './metalwork.js';

const pitch=.169,drive=36,follower=20;

// Three projecting cut-stone bays follow the exact bearings of the
// planned sights. Shape the collision, marble and parapets together.
export function dialOutline(doc){
  const room=doc.items.find(q=>q.id==='open-works-dial');
  const centre=[room.x,room.y],r=27.63;
  const points=[],start=[1,2,3].map(i=>{
    const q=doc.items.find(q=>q.id==='z-sphere-'+i);
    return angle(centre,[q.x,q.y])+Math.PI/2;
  });
  const add=([x,z])=>points.push({x:(x-room.x)/room.w,y:(z-room.y)/room.h});
  for(const [i,a] of start.entries()){
    const edge=(u,v)=>at(centre,a,u,-v);
    const turn=rad(12);
    add(edge(-r*Math.sin(turn),r*Math.cos(turn)));
    add(edge(-5.24,29.54));
    add(edge(-2.47,31.89));
    add(edge(2.47,31.89));
    add(edge(5.24,29.54));
    const sweep=(start[i+1]??start[0]+Math.PI*2)-a-2*turn;
    const n=Math.round(sweep/rad(8));
    for(let j=0;j<n;j++)add(at(centre,a+turn+j*sweep/n,0,-r));
  }
  return {shape:'polygon',points};
}

// A continuous race needs no walls across the joints. Very shallow
// incised lines only show the face let into the marble or the crystal.
export function race(k,p,r,w,y,h,c,n=96){
  const atAngle=i=>[[r-w,y+h],[r,y+h],[r,y],[r-w,y]].map(([u,v])=>{
    const [x,z]=polar(p,u,i*360/n);
    return [x,k.y+v,z];
  });
  let l=atAngle(0);
  const surfaces=h>.04?4:1;
  for(let j=1;j<=n;j++){
    const q=atAngle(j);
    for(let i=0;i<surfaces;i++){
      const m=(i+1)%4;
      k.batch.face([l[m],l[i],q[i],q[m]],c,1,surfaces===1?'smooth':'band');
    }
    l=q;
  }
}

// Teeth use a common pitch. The central wheel is hollow so its supports
// stay outside the fixed wall of the spiral stair.
function wheel(k,p,n,phase){
  const r=n*pitch,ring=n===drive,step=360/n;
  motion(k,p,-1.08,0,'turn',(ring?2.31:-2.31)/n,()=>{
    race(k,p,r-pitch,.56,-1.35,.56,H.bronze,2*n);
    race(k,p,r-pitch,.18,-.79,.054,H.brass,2*n);
    race(k,p,r-pitch-.48,.17,-.79,.075,H.gold,2*n);
    for(let i=0;i<n;i++){
      const edge=(v,u)=>polar(p,r+v*pitch,(i+u)*step);
      k.slab([edge(-1.11,-.214),edge(.83,-.171),edge(.83,.171),edge(-1.11,.214)],
        -1.29,.47,H.brass);
    }
    if(ring){
      race(k,p,5.41,.67,-1.21,.33,H.brass,72);
      for(let i=0;i<18;i++){
        const q=polar(p,5.06,i*20);
        k.record(q,1.76,.67,-1.21,.33,rad(i*20),H.brass,'wheel rim');
        k.drum(q,.137,-.88,.11,H.bronze,8);
      }
    }else{
      k.drum(p,.73,-1.43,.78,H.bronze,16,.57);
      for(let j=0;j<6;j++){
        const a=j*60;
        k.bar(p,polar(p,r-.58,a),.41,-1.25,.37,H.bronze);
        k.bar(polar(p,.44,a),polar(p,r-.64,a),.19,-.88,.11,H.brass);
        const pt=(u,t)=>at(p,rad(a),u,-t);
        for(const s of [-1,1]){
          k.slab([pt(0,2.177),pt(0,2.779),pt(.444*s,2.761)],-.932,.141,H.gold);
          k.slab([pt(0,1.307),pt(.335*s,.667),pt(0,.553)],-.909,.106,H.brass);
        }
        k.drum(pt(0,1.811),.121,-.786,.114,H.gold,7,.096);
      }
      race(k,p,1.86,.119,-1.18,.27,H.brass,36);
      turn(k,p,-.989,[[0,.677,H.brass],[.178,.827,H.gold],[.246,.788,H.brass],[.301,.593]],16);
      k.drum(p,.51,-.66,.09,H.gold,16);
    }
  },phase);
}

function well(k,p){
  // A fixed core carries the receiving lens. The last step is on
  // the same bearing as the flight down to the Thirteenth Shaft.
  const b=k.c.lay.road('p-dial-shaft'),bearing=90+angle(b.A,b.C)*180/Math.PI;
  k.drum(p,1.04,-6.93,6.82,H.shade,24,.93);
  race(k,p,4.46,.29,-6.92,6.39,H.ink,72);
  for(let i=0;i<32;i++){
    const a=bearing-(32-i)*10,y=-.26-.197*i;
    k.ring(p,4.24,3.31,y-.34,.34,i%2?H.base:H.slate,a,a+10,3);
    k.bar(polar(p,1.02,a+.73),polar(p,4.17,a+.73),.083,y,.028,H.brass);
    if(i>0&&i%4===0){
      const q=polar(p,4.09,a);
      k.drum(q,.141,y,.82,H.bronze,8);
      luminous(k,()=>k.drum(q,.127,y+.81,.14,H.sand,8));
    }
  }
  k.drum(p,1.28,-.43,.41,H.iron,24);
  race(k,p,1.29,.19,-.08,.13,H.brass,40);
  k.drum(p,1.16,-.049,.087,H.gold,32,.82);
  luminous(k,()=>{
    k.drum(p,.78,.032,.113,H.light,24,.29);
    race(k,p,1.55,.108,.012,.021,H.gold,48);
  });
}

function train(k,p){
  // A bronze race carries the inner rim on eight shoes cantilevered
  // from the wall of the stair. The large wheel runs on its top face.
  race(k,p,5.24,.5,-1.46,.25,H.gold,72);
  for(let i=0;i<8;i++){
    const t=i*45;
    k.box(polar(p,4.37,t),.63,.29,-2.56,2.18,H.bronze,rad(t));
    k.bar(polar(p,4.24,t),polar(p,5.21,t),.61,-2.13,.67,H.bronze);
    k.record(polar(p,4.99,t),1.22,.5,-1.46,.25,rad(t),H.gold,'bearing');
  }
  wheel(k,p,drive,0);
  for(let i=0;i<8;i++){
    const a=22.5+45*i,q=polar(p,pitch*(drive+follower),a);
    // The two facing teeth add up to half a cycle on their line of
    // centres, including the initial half-sector offset of the spider.
    const phase=(Math.PI-drive*rad(a))/follower-rad(a)-Math.PI;
    wheel(k,q,follower,phase);
    k.drum(q,.343,-6.93,6.44,H.iron,12);
    k.drum(q,.292,-.49,.12,H.brass,12,.138);
    k.drum(q,.99,-2.82,1.32,H.bronze,12,.51);
    k.bar(polar(p,4.36,a),polar(p,13.86,a),.62,-2.82,.51,H.base);
    const t=a+22.5;
    k.bar(polar(p,4.18,t),polar(p,13.75,t),.74,-.48,.49,H.marble);
    k.bar(polar(p,4.29,t),polar(p,13.61,t),.139,.011,.018,H.brass);
    for(const r of [4.67,13.33])k.drum(polar(p,r,t),.19,.021,.021,H.gold,10);
  }
}

// Carry the three projecting bays on paired ribs. A short transverse
// arch springs from the long piers below each octagonal instrument.
function arcade(k,p,a){
  const f=(x,r)=>at(p,a,x,-r),spring=-9.84,q=f(0,31.198);
  k.bar(f(0,25.209),q,4.624,-7.527,.646,H.stone);
  k.box(q,5.242,1.704,-7.416,.287,H.pale,a);
  hoop(k,q,spring,2.565,.596,1.41,H.stone,a,-90,90,20);
  hoop(k,q,spring,2.135,.139,1.516,H.pale,a,-90,90,20);
  hoop(k,q,spring,2.48,.091,1.486,H.bronze,a,-90,90,20);
  for(const s of [-1,1]){
    const post=f(s*2.312,31.113);
    k.box(post,1.147,1.578,-18.437,8.616,H.stone,a);
    k.box(f(s*2.312,31.814),.761,.319,-18.248,8.114,H.marble,a);
    k.box(post,1.367,1.75,-10.442,.533,H.marble,a);
    k.box(post,1.442,1.827,-9.926,.176,H.bronze,a);
    k.box(post,1.287,1.691,-18.682,.601,H.base,a);
    k.slab(box2(post,.226,.279,a),-26.11,7.491,H.slate,box2(post,1.257,1.624,a));
    k.section(q,a,[[s*2.603,-10.08],[s*1.592,-8.121],[s*.591,-7.401],[s*2.611,-7.401]],1.193,H.base);
    // The outer cheek turns back onto the masonry of the round deck.
    const rear=f(s*4.622,28.673),b=angle(post,rear);
    k.bar(post,rear,1.047,-8.131,1.273,H.stone);
    k.box(rear,1.091,1.246,-14.63,7.79,H.stone,b);
    k.box(rear,1.268,1.581,-8.438,.648,H.pale,b);
    k.slab(box2(rear,.231,.264,b),-20.85,6.374,H.base,box2(rear,1.125,1.291,b));
    hoop(k,lerp(post,rear,.5),spring,1.921,.431,1.114,H.stone,b,-90,90,16);
  }
  k.section(q,a,[[-.177,-7.961],[.177,-7.961],[.246,-7.112],[-.246,-7.112]],1.601,H.marble);
}

// Put the entire walkable area on a real deck. The outer flags sit on
// an annulus, not a slab spanning the open face of the clock.
export function clockBed(k){
  const room=k.part,p=[room.x,room.z],P=room.outline;
  k.fit?.decks.push({P,y:k.y});
  k.drum(p,10.86,-32,21,H.slate,48,22.88);
  k.drum(p,22.88,-11,4,H.base,48,26.67);
  k.drum(p,14.03,-7,.12,H.ink,80);
  // Cut the outside edge of each course to match the three lobes.
  for(const [i,a] of P.entries()){
    const b=P[(i+1)%P.length];
    const edge=(q,r)=>at(p,angle(p,q),r);
    for(const [s,y,h,c] of [[.966,-7,4.69,H.base],[.994,-2.31,.81,H.stone],
      [1,-1.5,.21,H.bronze],[.996,-1.29,.81,H.pale],[1.006,-.48,.414,H.seam]]){
      k.slab([edge(a,13.51),lerp(p,a,s),lerp(p,b,s),edge(b,13.51)],y,h,c);
    }
    const l=lerp(a,b,.004),u=lerp(b,a,.004);
    k.slab([edge(l,25.81),l,u,edge(u,25.81)],-.066,.066,i%2?H.marble:H.pale);
  }
  outcrop(k,p,P,-2.31,21);
  for(let j=1;j<=3;j++){
    const q=k.c.lay.items.get('z-sphere-'+j);
    arcade(k,p,angle(p,[q.x,q.y])+Math.PI/2);
  }
  for(let i=0;i<40;i++){
    const a=i*9;
    for(const [r,w] of [[20.41,6.92],[25.91,5.5]]){
      k.ring(p,r,w,-.066,.066,i%3?H.marble:0xd8d2c3,a+.049,a+8.951,3);
    }
  }
  // A separate transparent deck is picked as floor and survives
  // static export. It casts no shadow over the moving train below.
  k.layer='crystal';
  k.drum(p,13.77,-.103,.103,0x86b5c4,96);
  k.layer='deck';
}

// A skeletonised inner chapter sits over the spiral, with the star
// points ending on the four principal hours. Leave the steps visible.
function lens(k,p){
  for(const [r,w,c] of [[3.934,.078,H.brass],[2.873,.061,H.bronze],[1.971,.125,H.brass]])
    race(k,p,r,w,.014,.011,c,64);
  race(k,p,4.622,.078,.051,.007,H.gold,64);
  for(let j=0;j<48;j++){
    const a=j*7.5;
    if(j%4){
      k.box(polar(p,3.749,a),.067,.191,.028,.011,H.brass,rad(a));
      continue;
    }
    const major=j%12===0;
    const pt=(x,r)=>at(p,rad(a),x,-r);
    if(major)numeral(k,pt(0,3.358),j/4||12,.708,rad(a),.036,H.gold);
    else k.bar(pt(0,2.994),pt(0,3.786),.062,.025,.014,H.brass);
    for(const s of [-1,1]){
      k.slab([pt(0,1.129),pt(s*(major?.243:.148),1.842),pt(0,major?2.831:2.523)],
        .042,.009,s<0?H.brass:H.bronze);
    }
  }
  turn(k,p,.036,[[0,.781,H.brass],[.047,.751,H.gold],[.118,.491,H.brass],[.121,.369,H.gold],[.121,.241]],32);
}

// Each stone is bounded by two scallops. The curved wires turn onto
// the radial joint before the next panel, around a gilt fleur-de-lis.
function chapter(k,p){
  race(k,p,20.957,.771,.029,.003,H.slate);
  race(k,p,25.592,1.427,.006,.008,H.slate);
  for(let i=0;i<12;i++){
    const a=30*i,edge=(x,r)=>at(p,rad(a),x,-r),v=a+15;
    const mark=(l,w)=>[polar(p,16.811-l,v),polar(p,16.811,v+w),
      polar(p,16.811+l,v),polar(p,16.811,v-w)];
    k.slab(mark(.891,1.321),.032,.009,H.bronze);
    k.slab(mark(.533,.694),.041,.008,H.gold);
    // A pair of small curls linked by a lance at either end of the
    // gilt line. The faces of the inlay meet without internal walls.
    for(const s of [-1,1])for(const [base,d] of [[21.281,1],[24.029,-1]]){
      const corner=edge(0,base);
      const pt=(i,b=0)=>{
        const t=i*Math.PI/14;
        return edge(s*(1.414-(1.414-b)*Math.cos(t)),base+d*(1.411-(1.411-b)*Math.sin(t)));
      };
      for(let j=0;j<7;j++){
        const panel=[corner,pt(j+1),pt(j)],wire=[pt(j),pt(j+1),pt(j+1,.083),pt(j,.083)];
        const inset=(P,y,c)=>{
          const vertices=P.map(([x,z])=>[x,k.y+y,z]);
          k.batch.face(s*d<0?vertices.reverse():vertices,c,1,'smooth');
        };
        inset(panel,.028,H.bronze);
        inset(wire,.036,H.brass);
      }
      const leaf=(x,z)=>edge(s*x,base+d*z);
      k.slab([leaf(.169,.143),leaf(.273,.346),leaf(.651,.134)],.03,.009,H.gold);
      k.slab([leaf(.169,.143),leaf(.282,.426),leaf(.131,.714)],.03,.009,H.gold);
    }
    if(i%4!==2)continue;
    const q=edge(0,25.281);
    k.drum(q,1.794,.018,.013,H.bronze,32);
    k.drum(q,1.684,.031,.007,H.ink,32);
    race(k,q,1.587,.081,.041,.007,H.gold,32);
    race(k,q,1.111,.147,.041,.008,H.brass,32);
    for(let j=0;j<16;j++){
      const t=22.5*j;
      k.bar(polar(q,.216,t),polar(q,.971,t),.078,.04,.007,H.brass);
      k.box(polar(q,1.201,t),.143,.294,.042,.009,H.bronze,rad(t));
    }
    k.drum(q,.374,.041,.014,H.gold,16,.255);
  }
}

export function openDial(k,p){
  well(k,p);
  train(k,p);
  lens(k,p);
  chapter(k,p);
  for(const [r,w,y,h,c] of [[4.63,.51,-.58,.601,H.bronze],[4.48,.26,.021,.033,H.brass],
    [4.13,.06,-.39,.396,H.marble],[13.93,.79,-.63,.649,H.bronze],[13.72,.35,.019,.019,H.brass],
    [14.36,.16,.013,.015,H.gold],[19.32,.18,.016,.021,H.brass],[19.83,.21,.017,.02,H.bronze],
    [21.17,1.03,.012,.017,H.bronze],[21.31,.22,.029,.015,H.brass],
    [24.12,.111,.012,.01,H.bronze],[25.71,.22,.013,.01,H.bronze]])
    race(k,p,r,w,y,h,c);
  for(let i=0;i<12;i++){
    const a=30*i;
    numeral(k,polar(p,16.81,a),i||12,3.44,rad(a),.032,H.bronze);
    const v=a+15;
    k.bar(polar(p,14.51,v),polar(p,19.25,v),.113,.017,.012,H.brass);
    k.bar(polar(p,21.44,a),polar(p,25.68,a),.26,.013,.012,H.bronze);
    for(let j=0;j<5;j++){
      const t=a+j*6;
      k.box(polar(p,20.62,t),j?.163:.33,.741,.03,.009,j?H.brass:H.gold,rad(t));
    }
    const q=polar(p,13.97,a);
    k.drum(q,.203,.029,.016,H.gold,8);
  }
}
