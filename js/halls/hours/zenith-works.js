// The open works sit inside the floor. Six metres of the mechanism
// remain visible through a flush crystal cover, including the descent.
import { H, at, angle, polar, rad, lerp, motion, numeral } from './kit.js';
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

// Teeth use a common pitch. The central wheel is hollow so its supports
// stay outside the fixed wall of the spiral stair.
function wheel(k,p,n,phase){
  const r=n*pitch,ring=n===drive,step=360/n;
  motion(k,p,-1.08,0,'turn',(ring?2.31:-2.31)/n,()=>{
    k.ring(p,r-pitch,.56,-1.35,.56,H.bronze,0,360,2*n);
    k.ring(p,r-pitch,.18,-.79,.054,H.brass,0,360,2*n);
    k.ring(p,r-pitch-.48,.17,-.79,.075,H.gold,0,360,2*n);
    for(let i=0;i<n;i++){
      const edge=(v,u)=>polar(p,r+v*pitch,(i+u)*step);
      k.slab([edge(-1.11,-.214),edge(.83,-.171),edge(.83,.171),edge(-1.11,.214)],
        -1.29,.47,H.brass);
    }
    if(ring){
      k.ring(p,5.41,.67,-1.21,.33,H.brass,0,360,72);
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
      }
      k.ring(p,1.86,.119,-1.18,.27,H.brass,0,360,36);
      k.drum(p,.51,-.66,.09,H.gold,16);
    }
  },phase);
}

function well(k,p){
  // A fixed core carries the receiving lens. The last step is on
  // the same bearing as the flight down to the Thirteenth Shaft.
  const b=k.c.lay.road('p-dial-shaft'),bearing=90+angle(b.A,b.C)*180/Math.PI;
  k.drum(p,1.04,-6.93,6.82,H.shade,24,.93);
  k.ring(p,4.46,.29,-6.92,6.39,H.ink,0,360,72);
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
  k.ring(p,1.29,.19,-.08,.13,H.brass,0,360,40);
  k.drum(p,1.16,-.049,.087,H.gold,32,.82);
  luminous(k,()=>{
    k.drum(p,.78,.032,.113,H.light,24,.29);
    k.ring(p,1.55,.108,.012,.021,H.gold,0,360,48);
  });
}

function train(k,p){
  // A bronze race carries the inner rim on eight shoes cantilevered
  // from the wall of the stair. The large wheel runs on its top face.
  k.ring(p,5.24,.5,-1.46,.25,H.gold,0,360,72);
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

export function openDial(k,p){
  well(k,p);
  train(k,p);
  for(const [r,w,y,h,c] of [[4.63,.51,-.58,.601,H.bronze],[4.48,.26,.021,.033,H.brass],
    [4.13,.06,-.39,.396,H.marble],[13.93,.79,-.63,.649,H.bronze],[13.72,.35,.019,.019,H.brass],
    [14.36,.16,.013,.015,H.gold],[19.32,.18,.016,.021,H.brass],[19.83,.21,.017,.02,H.bronze],
    [21.17,1.03,.012,.017,H.bronze],[21.31,.22,.029,.015,H.brass],
    [24.12,.111,.012,.01,H.bronze],[25.71,.22,.013,.01,H.bronze]])
    k.ring(p,r,w,y,h,c,0,360,96);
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
