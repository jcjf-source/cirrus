// Pearl Divers. A gutted salvage vessel and the taller ship that
// brought in the bells. Each follows its own side of the pool bed.
import { at } from '../../cathedral/blocks.js';
import { mix3, pick } from './bench.js';
import { B, F, ROPE, W, curve, lantern, shade } from './parts.js';
import { offshore } from './clearance.js';

const dark=shade(W('tar'),.46), ochre=B('aged');
const {sin, cos, PI} = Math;

// The break wraps round the wooden floors. Part of the seine still
// hangs in front, lashed to the first and last intact frames.
function hold(k,on,e,lo,hi) {
  const pt=(i,f,d=0)=>on(i,f,e,-d);
  const stations=Array.from({length:hi-lo+1},(_,j)=>j+lo);
  k.sheet(stations.map(i=>[pt(i,.4,5),pt(i,.8,5)]),dark,{both:true});
  for(const i of [lo,hi])k.sheet([.4,.8].map(f=>[pt(i,f),pt(i,f,5)]),W('tar'),{both:true});
  for(const f of [.4,.8]) {
    k.beam(stations.map(i=>pt(i,f,-.12)),.43,.24,W('timber'));
    k.sheet(stations.map(i=>[pt(i,f),pt(i,f,5)]),W('tar'),{both:true});
  }
  for(let i=lo;i<=hi;i++) {
    // Broken beams of the upper floor run in to the central bulkhead.
    const depth=.17+3.1*pick(i,e)**2;
    k.beam([pt(i,.61,5.1),pt(i,.61,depth)],.71,.25,shade(W('oak'),.55+.34*pick(i,6)));
    if((i-lo)%3===0) {
      k.beam([pt(i,.37,.08),pt(i,.61,.08),pt(i,.84,.08)],.48,.42,W('timber'),{up:[0,0,1]});
      k.beam([pt(i,.43,.08),pt(i,.59,2)],.36,.36,W('oak'));
    }
  }
  // Coarse knotted net. Its lead line is heavier and sags more than
  // the corked line above it. Both endpoints sit on the framing.
  const net=(i,t)=>{
    const u=(i-lo)/(hi-lo), sag=sin(PI*u);
    return pt(i,.79-.047*sag-t*(.11+.234*sag),-.39-.26*t-.11*sag);
  };
  for(let j=0;j<=7;j++)k.tube(stations.map(i=>net(i,j/7)),j%7?.038:.085,ROPE,{n:5});
  for(let i=lo;i<=hi;i++){
    const row=Array.from({length:8},(_,j)=>net(i,j/7));
    k.tube(row,.042,ROPE,{n:5});
    if(i%2===0)k.lump(row[0],[.2,.17,.17],i,W('oak'),{detail:3});
    k.beam([pt(i,.83,.27),row[0]],.092,.14,F('rust'));
  }
}

// The transom is planar. Its bands narrow with the same moulds as
// the hull, including the returns on each side of the stern gallery.
export function transom(k,on,a,broken) {
  const normal=[-sin(a),0,cos(a)];
  const pos=(u,f,d=.08)=>{
    const q=mix3(on(0,f,-1),on(0,f,1),.5+.5*u);
    return [q[0]+normal[0]*d,q[1],q[2]+normal[2]*d];
  };
  const trim=broken?F('rust'):ochre;
  for(const f of [.37,.53,.74,.92,1]) {
    k.beam([pos(-1,f),pos(1,f)],.42,.23,W('tar'));
    k.beam([pos(-1.01,f,.31),pos(1.01,f,.31)],.11,.087,trim);
    for(const e of [-1,1])k.beam([0,1,2,3,4].map(i=>on(i,f,e,.21)),.24,.128,trim);
  }
  const bands=broken?[[.56,.71]]:[[.56,.71],[.768,.892]];
  for(const [f,g] of bands)for(let i=-2;i<=2;i++) {
    const l=.36*i-.134,r=.36*i+.134;
    const light=!broken&&pick(i,f)>.58;
    k.sheet([f,g].map(t=>[pos(l,t,.113),pos(r,t,.113)]),
      light?['ember',[1.23,.47,.105]]:dark,{both:true});
    for(const u of [l,r])k.beam([pos(u,f-.01,.142),pos(u,g+.01,.142)],.14,.19,W('tar'),{up:normal});
    for(const j of [1,2,3]) {
      const u=l+(r-l)*j/4;
      k.beam([pos(u,f,.142),pos(u,g,.142)],.05,.07,trim,{up:normal});
    }
    k.beam([pos(l,(f+g)/2,.16),pos(r,(f+g)/2,.16)],.11,.095,W('tar'));
  }
  for(const u of [-.95,.95]) {
    k.beam([.23,.4,.62,.91,1].map(f=>pos(u,f,.22)),.35,.45,W('tar'),{up:normal});
    if(!broken)lantern(k,pos(u,1,.22),1.52,{a,halo:1.3,real:false});
  }
}

function shearedMast(k,on) {
  const base=mix3(on(10,.92,-1),on(10,.92,1),.5);
  const point=t=>[base[0]-.83*t,base[1]+7.16*t,base[2]+.42*t];
  k.spindle(point(0),point(1),[[.78,0],[.71,.32],[.62,1],[0,1]],W('timber'),{n:12});
  for(const f of [.08,.22,.65]) k.spindle(point(f),point(f+.037),
    [[.63,0],[.79,0],[.79,1],[.63,1]],F('iron'),{n:12});
  for(let i=0;i<8;i++){
    const p=point(.97), t=i*PI/4;
    p[0]+=.45*cos(t);p[2]+=.45*sin(t);
    k.beam([p,[p[0]+.19*cos(t),p[1]+.54+1.66*pick(i),p[2]+.2*sin(t)]],.23,.31,
      shade(W('bone'),.66),{taper:u=>1-.9*u});
  }
}

export function diversFleet(k,p,r,berth,flank) {
  // Between the piles and the diagonal to the tender the second ship
  // needs deeper water. Start north of the shoal rather than in the
  // fairway, so her stern faces the pool and her bow clears the ramp.
  for(const [deg,L,reach] of [[-28,40,24],[12,36,37]]) {
    const broken=deg<0,a=broken?.5:-.6;
    const hull=[[-L*.5,0,5.4,broken?11:13],[-L*.3,0,7,broken?8.5:11.4],
      [0,.4,7.4,broken?7.6:10.6],[L*.25,.6,6.4,broken?8.6:10.8],
      [L*.42,.7,3.4,broken?10.5:12],[L*.52,.7,.3,broken?12.1:13.4]];
    // Reserve every station and the projecting muzzles. A free centre
    // alone is no guarantee that the stern clears a crossing.
    const stations=curve(hull,6);
    const fits=q=>stations.every(([z,x,w])=>{
      const point=at(q,a,x,-z);
      return offshore(k.c.lay,point,w+2.25) &&
        !k.c.taken.some(([u,v,r])=>Math.hypot(point[0]-u,point[1]-v)<w+2.25+r);
    });
    const q=berth(k,p,deg,r+reach,11,fits);
    if(!q)continue;
    for(const [z,x,w] of hull) k.c.taken.push([...at(q,a,x,-z),w+2.25]);
    const on=flank(k,q,a,hull,broken
      ?{ochre:false,ports:false,masts:[[.74,12.5]],openSide:1,opening:hold}
      :{ochre:true,masts:[[.36,25],[.7,21]]});
    transom(k,on,a,broken);
    if(broken)shearedMast(k,on);
  }
}
