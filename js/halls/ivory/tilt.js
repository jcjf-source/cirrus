// High Water. The tilt rail stops short of the combat circle. A
// burnished strip carries the line of the two lanes through it.
import { made } from './made/made.js';
import { C,at,angle,len,loc,lerp,pi,polar,signs,post,rail,base,brazier,banner,lancet,arcade,
  line,gate,roadFrame,runner,carpetBridge,grate,solid,box2,rod,hoop } from './stone.js';
import { motion } from '../hours/kit.js';
import { rank,throne,canopy } from './regalia.js';
import { niche,viaduct } from './avenue.js';

// Translate each pan by the displacement of its eye on the beam.
// Rotation is deliberately confined to the beam, so the bowls stay level.
function weigh(m,time) {
  const [x,,z]=m.offset;
  const angle=m.amplitude*Math.sin(m.speed*time+m.phase),delta=Math.cos(angle)-1;
  const elevation=(x*Math.cos(m.a)+z*Math.sin(m.a))*Math.sin(angle);
  m.mesh.position.set(delta*x,elevation,delta*z);
}

export const scales=made('scales',function scales(k,p,a,s=1,rule=true) {
  const pt=(x,z=0)=>at(p,a,s*x,s*z);
  const hinge=pt(0,2.68),y=11.32*s,reach=6.93*s;
  base(k,p,a,20*s,6.24*s,.91*s);
  for(const u of signs)post(k,pt(8.38*u,-1.27),a,9.18*s,2.91*s,.91*s);
  const pair=[pt(-8.38,-1.27),pt(8.38,-1.27)];
  lancet(k,...pair,10*s,5.65*s,s*1.03,s*1.82);
  k.box(p,.56*s,1.09*s,y,4.76*s,C.bronze,a);
  for(const top of [y,15.51*s])rod(k,pt(0,-1.98),hinge,top,top,.57*s,C.gold);
  hoop(k,hinge,y,1.154*s,.21*s,.6*s,C.gold,a,0,360,20);
  k.drum(hinge,.57*s,y-.35*s,.7*s,C.iron,8,.54*s,a);
  // The entire stroke stays above the notched rule. At the two limits
  // the pans still have clear air between their backs and the supports.
  const speed=Math.sqrt(9.81/(5.64*s)),amplitude=.138;
  motion(k,hinge,y,a,'swing',speed,()=>{
    k.box(hinge,2.04*reach,.331*s,y-.19*s,.38*s,C.bronze,a);
    for(const u of signs) {
      const pin=at(hinge,a,u*reach);
      rod(k,pin,hinge,y,y+.94*s,.181*s,C.gold);
      hoop(k,pin,y,.455*s,.141*s,.48*s,C.gold,a,0,360,12);
    }
  },0,amplitude);
  for(const u of signs){
    const pin=at(hinge,a,u*reach),height=y-5.64*s;
    motion(k,pin,y,a,'pan',speed,()=>{
      for(let i=0;i<3;i++) {
        const q=polar(pin,s*1.98,i*120);
        rod(k,pin,q,y,height,.107*s,C.bronze);
      }
      k.drum(pin,.87*s,height-.55*s,.56*s,C.bronze,16,s*2.08,a);
      k.drum(pin,2.1*s,height-.035*s,.18*s,C.gilt,16);
      k.drum(pin,1.84*s,height+.121*s,.06*s,C.iron,16);
    },0,amplitude);
    Object.assign(k.c.motions.at(-1),{offset:[pin[0]-hinge[0],0,pin[1]-hinge[1]],animate:weigh});
  }
  if(rule)gauge(k,pt(0,1.93),a,s*18.81,1.34*s,.91*s);
});

export const greyScales=scales.grey;
export const gauge=made('gauge',function gauge(k,p,a,w,h=1.68,y=0) {
  for(const t of [-1,0,1]) {
    const q=at(p,a,t*w*.433);
    k.box(q,.44,.55,y,h,C.bronze,a);
    k.box(q,.92,.93,y,.26,C.iron,a);
  }
  k.box(p,w,.54,y+h-.31,.64,C.brass,a);
  const n=Math.floor(w*3);
  for(let j=1;j<n;j++) {
    const d=j%5?.24:.49;
    k.box(at(p,a,w*(j/n-.5),.273),.074,.048,y+h+.346-d,d,C.iron,a);
  }
  if(!y)solid(k,p,w,1.04,a);
});

export const barrier=made('barrier',function barrier(k,l,r) {
  const a=angle(l,r),row=line(l,r,Math.max(1,Math.round(len(l,r)/5.16)));
  for(const [i,p] of row.entries()) {
    k.box(p,.84,1.16,0,1.97,C.ash,a);
    k.box(p,.92,1.27,1.96,.19,C.bronze,a);
    if(!i)continue;
    const q=row[i-1],n=len(p,q),m=lerp(p,q,.5);
    k.bar(q,p,.79,0,1.73,C.stone);
    k.bar(q,p,.94,1.7,.21,C.chalk);
    for(const s of signs){
      const v=at(m,a,0,.424*s),d=n/2-.36;
      k.section(v,a,[[-d,1.6],[-.82,.58],[0,.39],[.82,.58],[d,1.6]],.094,C.velvet);
      k.box(v,2*d,.12,1.43,.14,C.gold,a);
    }
  }
  solid(k,lerp(l,r,.5),len(l,r)+.87,1.18,a);
});

// A high reviewing box. The upper gallery sits on a five metre plinth,
// with each corner standard continuing through to the hipped roof.
function box(k,p,a) {
  const pt=loc(p,a);
  base(k,p,a,12.12,5.45,5.01);
  for(const s of signs){
    const left=pt(-5.37,s*2.12),right=pt(5.37,s*2.12);
    rail(k,left,right,5);
    for(const q of [left,right])post(k,q,a,5.87,1.2,5.01);
    for(const v of signs){
      const b=pt(v*3.55,s*2.17),yaw=s===1?a:a+pi;
      banner(k,b,yaw,10.87,4.58,2.91,C.red);
    }
    rod(k,left,right,10.66,10.66,.28,C.gold);
  }
  k.box(p,12.01,5.61,10.78,.35,C.bronze,a);
  k.slab(box2(p,12.34,5.75,a),11.11,3.46,C.slate,box2(p,6.61,.44,a));
  k.record(p,12.34,5.75,11.11,3.46,a,C.slate,'hipped roof');
  k.box(p,6.96,.51,14.56,.23,C.gold,a);
  for(let j=-3;j<=3;j++)k.drum(pt(j),.105,14.71,.69,C.gold,6,.014,a);
}

function paddock(k) {
  barrier(k,[177,-12],[194,-12]);
  for(const id of ['p-pad-nlane','p-pad-slane']){
    const {pt}=roadFrame(k.c.lay.road(id));
    runner(k,pt(-28),pt(),5.52);
  }
  rank(k,[200,-28],0,4);
  rank(k,[200,4],pi,4);
  const left=[210,-21],right=[210,-3];
  arcade(k,[left,right],{spring:10,rise:10,flags:1,fret:true});
  rail(k,left,right,0);solid(k,[210,-12],18,.57,pi/2);
}

function lanes(k) {
  const z=k.part.z;
  for(const s of signs){
    barrier(k,[82+17*s,z],[82+30*s,z]);
    runner(k,[44,z+s*4.91],[120,z+s*4.91],5.5);
    rank(k,[82+s*17.4,z-15.92],0,4);
    rank(k,[82+s*17.4,z+15.92],pi,4);
    grate(k,[82+8*s,z],0,4.13,2.91);
  }
  const north=z<0;
  const sign=north?-1:1;
  // A high set of open brackets carries lamps over the lane supports.
  for(const x of [58.91,105.09]){
    const q=[x,z+sign*11.64];
    post(k,q,0,11.18,2.27);
  }
  lancet(k,[58.91,z+sign*11.64],[105.09,z+sign*11.64],11.18,13.21,1.19,2.11);
}

function herald(k) {
  niche(k,[82,122],pi,{trophy:(k,p,a)=>gauge(k,p,a,4.73,2.87)});
  for(const x of [76.64,87.36])brazier(k,[x,117.14],.91);
}

function judges(k) {
  box(k,[-24,0],-pi/2);
  barrier(k,[-20.98,0],[-5.91,0]);
  for(const s of signs) {
    runner(k,[-42,3.44*s],[-31.44,3.44*s],4.73);
    k.bar([-18,9.26*s],[-2.72,9.26*s],.16,.025,.006,C.gold);
    rank(k,[-19.1,16.94*s],s===1?pi:0,3);
  }
}

function lists(k) {
  scales(k,[-118,-27.17],0,.7,false);
  throne(k,[-147.88,1.34],-pi/2,.83);
  canopy(k,[-151.13,1.34],-pi/2,15.94,{spring:9,rise:8.26,w:2.88});
  for(const s of signs) {
    runner(k,[-82,s*3.44],[-142.67,s*3.44],4.73);
    k.bar([-82,s*.52],[-144.91,s*.52],.137,.03,.005,C.gold);
  }
  k.bar([-82,0],[-144.91,0],.86,.026,.007,C.slate);
  for(let i=0;i<=20;i++)k.box([-83-3*i,0],.137,i%5?.45:.86,.035,.006,C.gold);
  for(const x of [-126.11,-109.89])rank(k,[x,26.7],pi,4);
  arcade(k,line([-134,23.14],[-102,23.14],2),{spring:13,rise:11,lights:true,flags:-1});
  for(const z of [-10.45,10.45])brazier(k,[-142.11,z],1.37);
}

function exit(k) {
  const id='p-lists-exit',{pt,L}=roadFrame(k.c.lay.road(id));
  gate(k,id,true,13.82,{span:17.13,spring:12,rise:9.55,flags:1,lights:true});
  runner(k,pt(L),pt(L+35.56));
  gauge(k,[-220,-42.1],0,14.72);
  rank(k,[-226,-66.64],0,4);
}

export const rooms={
  'tilt-paddock':paddock,'north-tilt-lane':lanes,'south-tilt-lane':lanes,
  'heralds-box':herald,'judges-stand':judges,'lists-tide-court':lists,'measure-arch-exit':exit,
};
export const roads={
  'p-pad-nlane':carpetBridge,'p-pad-slane':carpetBridge,
  'p-nlane-slane':(k,b)=>viaduct(k,b,{red:false,n:2}),
  'p-nlane-lists':(k,b)=>viaduct(k,b,{red:true,n:4,flags:false}),
  'p-judge-lists'(k,b) {
    for(const s of signs)k.run(b,s*3.44,4.73,C.red);
    k.run(b,0,1.18,C.bronze);
  },
  'p-lists-exit':carpetBridge,
};
export const edits={
  'p-lists-exit':{b:{room:'measure-arch-exit',x:-8/44,y:-4/34}},
};
export const views={
  'tilt-paddock':[[8,0,87,8,8],[81,23,[194,3,-12],37,55]],
  'north-tilt-lane':[[10,4.91,90,9,10],[65,15,[80,4,-62],53,53]],
  'south-tilt-lane':[[11,-4.91,90,9,10],[103,16,[83,4,56],52,54]],
  'heralds-box':[[0,-6,180,10,6],[159,16,[82,3,122],18,55]],
  'judges-stand':[[9,8,71,8,8],[58,16,[-19,9,0],36,54]],
  'lists-tide-court':[[12,4,85,9,11],[78,21,[-121,4,0],60,54]],
  'measure-arch-exit':[[8,4,68,8,9],[105,13,[-217,9,-53],39,54]],
};
