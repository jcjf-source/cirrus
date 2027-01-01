// Counterweight pit and the Forgotten Tick. The springs are wound in
// the same hand. The vault keeps the last complete winding behind glass.
import { H, at, rad, rod, hoop, turn, solid } from './kit.js';
import { both } from './east-frame.js';
import { chain } from './metalwork.js';
import { luminous } from './zenith-instruments.js';
import { line } from './zenith-inlay.js';
import { stamp } from './zenith-gimbal.js';

// Sweep a rounded bronze wire along the helix. Its extrusion is normal
// to the tangent, so adjacent turns stay apart even at the underside.
export function coil(k,p,a,y,turns,r){
  const n=turns*18,run=turns*14*.061,pitch=run/(turns*2*Math.PI),l=Math.hypot(pitch,r);
  const station=j=>{
    const t=2*Math.PI*j/18,c=Math.cos(t),s=Math.sin(t);
    return Array.from({length:8},(_,i)=>{
      const b=i*Math.PI/4,R=r*(1+.123*Math.cos(b)),d=.107*r*Math.sin(b)/l;
      const [x,z]=at(p,a,t*pitch+d*r,R*s-d*pitch*c);
      return [x,k.y+y+R*c+d*pitch*s,z];
    });
  };
  let prev=station(0);
  k.batch.face(prev.slice(),H.bronze);
  for(let j=1;j<=n;j++){
    const q=station(j);
    for(let i=0;i<8;i++){
      const t=(i+1)%8;
      k.batch.face([prev[i],q[i],q[t],prev[t]],H.brass,1,'smooth');
    }
    prev=q;
  }
  k.batch.face(prev.reverse(),H.copper);
  k.record(at(p,a,run/2),run,2.18*r,y-r*1.1,r*2.2,a,H.brass,'recoil spring');
  const socket=at(p,a,turns===8?1.358:.963);
  hoop(k,socket,y,1.246*r,.163*r,.42,H.bronze,a+Math.PI/2,0,360,24);
}

// The web is punched through. Arch, rosettes and top plate share their
// edges. The strap at the end has twisted below the failed rivets.
export function tornSpan(k,p,a,L,longer){
  const f=(u,v=0)=>at(p,a,u,v);
  for(const x of [4.56,7.166,9.11,11.17]){
    const bottom=5.68+12.96*Math.sqrt(1-((L-x)/L)**2);
    const r=(18.09-bottom)/2;
    if(r<.319)continue;
    const q=f(x),y=17.991-r;
    hoop(k,q,y,r,.282*r,2.712,H.iron,a,0,360,24);
    hoop(k,q,y,r,.119*r,3.118,H.brass,a,0,360,24);
  }
  for(const s of both){
    const pt=f(0,s*2.127);
    k.bar(f(2.761,s*2.087),f(L-.618,s*2.087),.264,18.943,.426,H.bronze);
    for(let j=0;j<14;j++){
      const u=3.387+(L-4.14)*j/13;
      k.section(pt,a,[[u-.138,19.148],[u,18.999],[u+.138,19.148],[u,19.297]],.311,H.brass);
    }
    // Expose the light core of a split metal skin.
    const layers=[[18.074,1.481,1.027],[18.667,1.914,1.474],[19.187,2.147,1.916]];
    for(const [j,[h,w,l]] of layers.entries()){
      const breakAt=f(L-.799,s*w),H1=h+(s*j===2?.327:-.387);
      k.section(breakAt,a,[[0,h-.201],[1.46,h-.161],[l+.992,H1],[1.144,h+.187],[0,h+.182]],.274,H.bronze);
      k.section(breakAt,a,[[1.151,h+.132],[l+.982,H1],[1.368,h+.226]],.331,H.brass);
    }
  }
  const end=f(L-.33);
  k.drum(end,.781,19.391,.176,H.bronze,16,.617);
  k.drum(end,.441,19.559,.14,H.gold,8);
  // A surviving link and broken hook on the short half, the thrown
  // escapement and a buckle of bronze hanging from the longer half.
  const lug=f(L-.907);
  k.box(lug,1.323,1.367,17.436,.596,H.bronze,a);
  hoop(k,lug,17.379,.662,.243,.341,H.brass,a,0,360,20);
  const h=longer?12.389:14.847;
  chain(k,lug,17.022,h,a+Math.PI/2,.323);
  hoop(k,lug,h-.292,.469,.179,.294,H.brass,a,196,476,18);
  if(longer){
    const y=h-2.609;
    hoop(k,lug,y,2.253,.196,.367,H.bronze,a,-109,145,36);
    hoop(k,lug,y,2.274,.081,.394,H.brass,a,-98,149,32);
    for(let j=-4;j<=5;j++){
      const t=rad(24*j);
      const v=(r,w)=>[r*Math.sin(t)+w*Math.cos(t),y+r*Math.cos(t)-w*Math.sin(t)];
      k.section(lug,a,[v(2.15,-.174),v(2.532,-.147),v(2.532,.147),v(2.15,.174)],.298,H.brass);
      if(j%3===0)rod(k,lug,at(lug,a,2.137*Math.sin(t)),y,y+2.137*Math.cos(t),.173,H.brass);
    }
    hoop(k,lug,y,.416,.337,.623,H.bronze,a,0,360,16);
    rod(k,lug,at(lug,a,.227),y,y-.963,.317,H.iron);
  }
  // The loose leaf bends towards the void without touching the chain.
  const fold=(j,u,v)=>{
    const x=L-.811+j*2.46+Math.sin(j*5.92)*.493;
    const [X,Z]=f(x+u,1.166+j*.973+v);
    return [X,k.y+19.317-4.342*j*j+.31*Math.sin(8.67*j),Z];
  };
  let prev;
  for(let j=0;j<=18;j++){
    const t=j/18,b=t*3.64,c=Math.cos(b),s=Math.sin(b);
    const edge=(i,j)=>fold(t,i*.182*s+j*.061*c,i*.182*c-j*.061*s);
    const row=[edge(-1,-1),edge(1,-1),edge(1,1),edge(-1,1)];
    if(prev)for(let i=0;i<4;i++){
      const m=(i+1)%4;
      k.batch.face([prev[i],row[i],row[m],prev[m]],i%2?H.brass:H.bronze,1,'band');
    }
    prev=row;
  }
  k.batch.face(prev,H.brass);
}

// The collars are still bolted down, but one side of each hollow
// shaft has torn higher than the other, exposing the bright metal.
export function brokenPin(k,p,a){
  turn(k,p,2.306,[[0,1.178,H.bronze],[.092,1.428,H.brass],[.221,1.337,H.bronze],
    [.351,1.154,H.iron],[.677,1.172,H.bronze],[.769,1.229,H.brass],[.84,1.191,H.bronze],[.943,.868]],16);
  for(let i=0;i<8;i++)k.drum(at(p,rad(45*i),1.646),.124,2.317,.151,H.brass,6);
  k.drum(p,.682,3.666,.061,H.ink,16);
  k.record(p,1.456,1.456,3.66,.823,a,H.bronze,'torn pin');
  const rim=[.46,.574,.491,.674,.823,.478,.397,.299,.294,.127,.273,.386,.165,.223,.241,.334];
  const row=i=>{
    const f=(r,h)=>{
      const [x,z]=at(p,a+rad(i*22.5),r);
      return [x,k.y+3.66+h,z];
    };
    const h=rim[i%16],shift=.218*h*h;
    return [f(.649,0),f(.647+shift,h),f(.491+shift,h-.038),f(.461,.054)];
  };
  for(let i=0;i<16;i++){
    const m=row(i),n=row(i+1);
    for(const [j,c] of [H.bronze,H.gold,H.iron].entries())
      k.batch.face([m[j],m[j+1],n[j+1],n[j]],c);
  }
}

// Morning light in the last sliver of the clock. Every vane is cut on
// the one circle behind the nearly empty hourglass.
export function reliquary(k,q){
  const p=at(q,0,0,1.92),y=4.81;
  const blade=(t,d,h)=>{
    const pt=(r,w)=>[r*Math.sin(t)+w*Math.cos(t),y+r*Math.cos(t)-w*Math.sin(t)];
    const pos=at(p,0,0,d);
    k.section(pos,0,[pt(1.621,0),pt(3.162,-.293),pt(3.873,-.163),pt(3.863,.05)],h,H.bronze);
    k.section(pos,0,[pt(1.621,0),pt(3.873,.13),pt(3.721,.419)],h+.099,H.brass);
  };
  hoop(k,at(p,0,0,.602),y,3.992,3.97,.196,H.ink,0,0,360,48);
  hoop(k,at(p,0,0,.39),y,2.83,.114,.365,H.brass,0,0,360,48);
  for(let j=0;j<26;j++){
    const t=rad(360*j/26);
    blade(t,.464,.24);
    const x=r=>at(p,0,r*Math.sin(t),-.413);
    rod(k,x(3.842),x(4.107),y+3.842*Math.cos(t),y+4.107*Math.cos(t),.076,H.brass,.28);
    if(j%2===0){
      const clasp=at(p,0,3.94*Math.sin(t),-.391);
      hoop(k,clasp,y+3.94*Math.cos(t),.167,.16,.261,H.gold,0,0,360,10);
    }
  }
  for(const u of [-3.212,3.212]){
    const axle=at(p,0,u);
    rod(k,axle,at(axle,0,0,.69),2.626,2.626,.201,H.bronze);
  }
  const crown=at(q,0,0,.48);
  rod(k,crown,at(p,0,0,.017),8.834,8.834,.387,H.bronze);
  turn(k,q,8.42,[[0,1.792,H.bronze],[.131,1.886,H.gold],[.222,1.791,H.brass],
    [.39,1.141,H.ink],[.476,.872,H.bronze],[.581,.366,H.gold],[.721,.157]],20);
  k.record(q,3.636,3.636,8.42,.721,0,H.brass,'reliquary');
  k.drum(q,.202,9.026,.542,H.brass,8,.016);
  turn(k,q,0,[[.639,1.564,H.brass],[.713,1.49,H.ink],[1.19,1.061,H.brass],[1.309,.948]],16);
  for(const s of both){
    const base=at(q,0,s*3.559,1.97);
    turn(k,base,0,[[.02,.539,H.brass],[.179,.527,H.bronze],[.336,.476,H.ink],
      [.671,.441,H.brass],[.993,.582,H.bronze],[1.291,.398]],12);
  }
}

export function relicPanel(k,p,a,index){
  // Black lacquer catches the position of the last tick. Each spring
  // unwinds to a different setting on the graduated rim.
  const front=at(p,a,0,.461);
  k.box(p,4.242,.262,.524,1.473,H.ink,a);
  for(const h of [.715,1.793])k.box(at(p,a,0,.136),3.792,.123,h,.087,H.bronze,a);
  for(let j=-5;j<=5;j++)
    k.box(at(p,a,.287*j,.142),.059,.097,1.108,j%5?.351:.528,H.brass,a);
  const hand=at(p,a,Math.sin(index*5.231)*1.342,.181);
  luminous(k,()=>k.box(hand,.09,.148,.764,1.041,H.sand,a));
  if(index%2)return;
  // An escapement fork spans the bottom of each moving wheel.
  const m=index>0?1:-1;
  rod(k,front,at(front,a,m*.89),3.102,4.255,.16,H.bronze,.276);
  rod(k,front,at(front,a,-m*1.126),3.102,4.592,.14,H.brass,.267);
  rod(k,p,front,3.102,3.102,.331,H.bronze);
  hoop(k,front,3.102,.327,.31,.219,H.gold,a,0,360,12);
}

export function rim(k,p){
  line(k,p,9.674,.233,.039,H.brass);
  for(let j=0;j<13;j++){
    const t=rad(j*360/13);
    const q=at(p,t,0,9.467);
    k.drum(q,.339,.036,.008,H.ink,12);
    k.drum(q,.189,.044,.007,H.brass,10);
  }
}

// The broken rib rests on both corners beneath the gap. The casting,
// die marks and gilt lips match the section of the standing arch.
export function fallenRib(k,p,a,r){
  const s=r/31,heel=r*Math.sin(rad(38.5)),f=(u,v)=>at(p,a,heel+u,v);
  // Fissures radiate from the impact. A pale bevel catches light
  // along one side of the dark cut. All the chips sit below a step.
  function scar(path,w){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
      const cut=(X,Z,t,m)=>f(X+(v-z)*t*m/d,Z-(u-x)*t*m/d);
      const h=w*(1-(i-1)/path.length),l=w*(1-i/path.length);
      for(const [lft,rt,y,c] of [[-1,1,.016,H.ink],[1,1.65,.018,H.white]])
        k.slab([cut(x,z,lft,h),cut(u,v,lft,l),cut(u,v,rt,l),cut(x,z,rt,h)],-.006,y+.011,c);
    }
  }
  scar([[0,0],[-1.73,.45],[-2.51,1.41],[-3.58,1.45],[-4.6,2.82],[-6.36,3.19]],.213);
  scar([[-2.51,1.41],[-2.34,2.32],[-3.2,3.72],[-3.24,4.68]],.105);
  scar([[-1.73,.45],[-2.63,-.94],[-3.49,-1.12],[-4.21,-2.42],[-5.67,-2.83],[-6.83,-4.1]],.143);
  scar([[0,0],[1.61,.43],[2.91,2.37],[4.02,2.48],[4.42,3.72],[6.04,5.2],[6.09,6.41]],.192);
  scar([[1.61,.43],[2.65,-.47],[3.72,-.69],[4.83,-1.85]],.119);
  scar([[0,0],[.44,-1.65],[-.53,-2.49],[.04,-4.71],[-.72,-5.86],[.06,-7.65]],.164);
  scar([[-.53,-2.49],[-1.93,-2.87],[-2.98,-4.53]],.093);
  for(const [i,[x,z,h]] of [[-2.71,.21,.58],[-3.7,-.6,.31],[-4.42,.12,.29],
    [-2.04,1.82,.48],[-3.11,2.36,.26],[-1.31,-1.77,.57],[1.52,1.39,.36],
    [2.51,1.83,.62],[2.79,.53,.31],[3.53,-1.89,.22],[.94,-2.61,.42],
    [.48,-3.42,.23],[2.2,-1.48,.38],[3.64,3.19,.4],[3.97,1.23,.23]].entries()){
    const q=f(x,z),turn=a+Math.atan2(z,x);
    const chip=l=>[[-1,-.32],[-.26,-.73],[.86,-.37],[.63,.56],[-.65,.74]]
      .map(([u,v])=>at(q,turn,u*h*l,v*h*l));
    k.slab(chip(1),0,.165*h,i%4?H.stone:H.bronze,chip(.64));
  }
  const q=f(0,0),end=6.9,y=-(r-2.58*s)*Math.cos(rad(end));
  for(const [off,w,d,c,left,right] of [
    [0,2.58,2.79,H.bronze,end,end],[.36,1.87,3.22,H.iron,6.11,5.89],
    [.08,.25,3.41,H.brass,7.58,5.46],[2.17,.36,3.44,H.brass,5.11,6.82],
  ]){
    hoop(k,q,y,r-off*s,w*s,d*s,c,a,-left,right,8);
    const edge=(t,u)=>[(r-s*u)*Math.sin(rad(t)),y+(r-s*u)*Math.cos(rad(t))];
    for(const t of [-left,right]){
      const torn=t+Math.sign(t)*(w>1?1.21:.79);
      k.section(q,a,[edge(t,off),edge(t,off+w),edge(torn,off+w*(t<0?.56:.22))],d*s,c);
    }
  }
  for(const t of [-3.5,3.5])stamp(k,q,y,a,r,rad(t));
  k.record(q,4.31,1.99,0,y+r,a,H.bronze,'broken rib');
  solid(k,q,4.96,2.16,a);
}
