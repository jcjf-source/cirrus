// The Warrant. The wreck over the entry cut is tied into the two
// ledges. The split ship on the horizon still bears on its keel.
import { at, angle, polar } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick, sub, unit } from './bench.js';
import { B, Ch, F, St, W, lantern, rivet, shade } from './parts.js';
import { offshore } from './clearance.js';

const { cos, sin, PI } = Math;
const foot = v => [v[0],v[2]];

function stay(k,A,Z,s,drop) {
  const along=angle(foot(A),foot(Z)), right=[-sin(along),0,cos(along)];
  for(const [from,to] of [[A,Z],[Z,A]]) {
    const d=unit(sub(to,from));
    k.link(from,d,right,.57*s,.42*s,.121*s,F('iron'));
    k.link(mix3(from,to,.02),d,[0,1,0],.48*s,.4*s,.116*s,F('rust'));
  }
  WORKS.chain(k,foot(A),foot(Z),A[1]-k.y,Z[1]-k.y,drop,s*.51);
}

// Both feet sit inside the stone shoulders. Keep the passage between
// them clear all the way up to the existing broken ribs.
WORKS.hulkStays=(k,origin) => {
  const [x,z]=origin, pos=(u,v)=>[x+u,z+v];
  k.heavy.push([x,z,15]);
  for (const [u,v,h,r,t,d,s] of [
    [-8.28,3.94,7.6,-13.98,2.12,2.3,-1], [9.98,2.1,8.68,14.39,2.06,1.74,1],
  ]) {
    const A=pos(u,v), Z=pos(r,t);
    const a=angle(A,Z);
    k.box(A,1.1,.37,h-.22,.78,W('tar'));
    k.box(A,1.35,.49,h+.03,.21,F('rust'));
    const cleat=at(A,0,0,.31);
    k.box(cleat,.47,.28,h-.08,.49,F('black'));
    k.box(Z,.85,.89,d,.24,F('black'),a);
    k.drum(Z,.23,d+.24,.65,F('iron'),12);
    k.drum(Z,.33,d+.8,.18,B('aged'),12);
    for (const e of [-1,1]) {
      rivet(k,[A[0]+.48*e,k.y+h+.13,A[1]+.25],[0,0,1],.102,B('aged'));
      for(const f of [-1,1]){
        const [X,Y]=at(Z,a,e*.3,f*.32);
        rivet(k,[X,k.y+d+.24,Y],[0,1,0],.065,F('rust'));
      }
    }
    stay(k,k.v(cleat,h+.17),k.v(Z,d+.61),.83,.68);
    // A flake or two of the stone has broken away round each bolt.
    for(let j=0;j<5;j++) {
      const b=a+s*(1.5+.67*j), p=at(Z,b,.55+.2*pick(j,u)),
        f=.15+.2*pick(j,r);
      k.lump([p[0],k.y+d-.06,p[1]],[f,.55*f,.76*f],j,St('stone'),{a:b,detail:3,rough:.092});
    }
  }
};

// Make the load-bearing rock first. The smaller broken faces can be
// scattered around it without changing the contact with the ship.
function abutment(k, bearing, seed, width, a) {
  const [x,h,z]=bearing, n=11, stone=shade(St('wall'),.8);
  const section=(r,y,wear)=>Array.from({length:n},(_,i)=>{
    const a=-i*2*PI/n, f=r*(.85+.22*pick(i,seed));
    return [x+f*cos(a),y-wear*pick(i,seed,4),z+f*.84*sin(a)];
  });
  const bands=[section(width,-2,0),section(width*.85,h*.31,1),section(width*.68,h*.53,.9),
    section(width*.76,h*.55,.89),section(width*.62,h*.74,.52),
    section(width*.67,h-.93,.36),section(width*.51,h-.18,.08)];
  for(let j=0;j<bands.length-1;j++) {
    const colour=j===bands.length-2?shade(Ch('pale'),.78):shade(stone,[.82,.98,.54,1.34,1.07][j]);
    k.prism(bands[j],bands[j+1],colour,{b:.065});
  }
  // Shattered buttresses lean against each main outcrop all the way
  // to its foot. Leave the two level sleepers on the summit visible.
  for(let i=0;i<15;i++) {
    const t=PI*2*i/15, v=pick(i,seed,7), d=width*(.64+.4*v);
    const p=at([x,z],t,d), w=width*(.21+.25*pick(seed,i,2));
    if(!offshore(k.c.lay,p,1.38*w))continue;
    const rise=h*Math.min(.94,(.53+.51*pick(seed,i,6))*(1.28-v*.7));
    k.lump([p[0],-.3,p[1]],[w,rise,.83*w],i,shade(St('wall'),.74+.52*v),
      {a:t,rough:.135,flat:.87,base:-.22,detail:5});
  }
  k.c.sea?.shadow?.(x,z,width*1.65,width*1.25,-a);
  for (const e of [-1,1]) {
    const p=at([x,z],a,e*1.05);
    k.box(p,1.84,5.1,h-.62,.55,W('tar'),a);
    k.box(p,1.94,1.2,h-.16,.23,F('rust'),a);
  }
}

// A chain from each surviving wale out to a driven pin. The anchors
// sit further out than the ends of the hull and away from the walk.
function towChain(k,base,a,e,from) {
  for(const u of [35,29,23]) {
    const p=at(base,a,e*u,-17);
    if(!offshore(k.c.lay,p,9))continue;
    const H=Math.max(2.3,k.c.dry(...p)+.7);
    k.lump([p[0],-.54,p[1]],[6.4,(H+.54)*1.35,5.3],u,Ch('salt'),
      {a,flat:.72,rough:.064,base:-.35,detail:6});
    k.drum(p,1.6,-.36,H+.46,W('tar'),14,1.15);
    k.drum(p,1.33,H,.34,F('black'),14);
    k.drum(p,.79,H+.31,1.66,F('rust'),14,.62);
    k.drum(p,.97,H+1.86,.42,B('aged'),14);
    stay(k,from,k.v(p,H+1.25),2.31,2.53);
    k.c.sea?.shadow?.(...p,8.4,6.9,-a);
    k.c.taken.push([...p,8]);
    break;
  }
}

// Three flights of the winching stage have slumped into the water.
// Their piles turn with the silt spiral. Neither starts at a landing.
WORKS.sluiceStairs=k=>{
  const {lay,water}=k.c;
  const room=lay.P.find(q=>q.id==='silt-basin');
  const p=[room.x,room.z];
  for(const [from,to,high,n] of [[53,114,4.65,8],[276,323,3.81,7],[162,197,2.14,5]]){
    const steps=8*n;
    // Nine centimetres of fall per tread on the longer flight.
    const q=(j,s=0)=>polar(p,42.4-3.2*j/steps+s,from+(to-from)*j/steps);
    const y=j=>high-(high-water+.83)*j/steps;
    const stations=Array.from({length:steps+1},(_,i)=>q(i));
    if(stations.some(v=>!offshore(lay,v,3.42))) continue;
    for(let j=0;j<=steps;j+=8){
      const h=y(j), i=j/8;
      (k.c.wet??=[]).push([...q(j),3.1]);
      k.c.sea?.shadow(...q(j),4,4,0);
      // A central stringer gives even a splintered tread two bearings.
      k.rake(q(j,-1.93),q(j,1.93),.43,h-.86,h-.86,.29,W('timber'));
      if(j<steps) k.rake(q(j),q(j+8),.41,h-.58,y(j+8)-.58,.39,W('tar'));
      for(const s of [-1,1]){
        const a=q(j,s*1.76), b=q(j+8,s*1.76);
        const top=h+1.43+.23*pick(i,from,s);
        k.drum(a,.26,water-2,top-water+2,W('tar'),9,.214);
        k.drum(a,.241,top-.22,.151,F('rust'),9);
        if(j===steps) continue;
        k.rake(a,b,.46,h-.58,y(j+8)-.58,.39,W('tar'));
        k.rake(a,b,.19,water-.88,y(j+8)-.7,.22,W('timber'));
        if((i+from)%4!==0) {
          k.rake(a,b,.19,h+1.08,y(j+8)+1.08,.18,W('oak'));
          k.rake(a,b,.14,h+.55,y(j+8)+.55,.13,W('tar'));
        } else if(i!==0){
          WORKS.chain(k,a,b,h+1.16,y(j+8)+1.16,.72,.49);
        }
        if(s>0 && i===1) {
          k.drum(a,.4,top-.07,.17,F('iron'),12);
          lantern(k,k.v(a,top+.1),1.23,{strength:.96});
        }
      }
    }
    for(let j=0;j<steps;j++){
      const wear=pick(j,from);
      if(j===6 || j===7 || j===steps-12 || wear<.055)continue;
      const low=wear<.12 ? -.73 : -2.14, upper=wear>.955 ? .44 : 2.14;
      const v=[q(j+.04,low),q(j+.04,upper),q(j+.94,upper),q(j+.94,low)];
      k.slab(v,y(j+.5)-.29,.28,shade(W('oak'),.72+.36*wear));
    }
  }
};

export function distantWreck(k,p,r,berth,crag) {
  // The high, exposed bow faces east. Put the broken keel square
  // across the descending shortcut, with a crag on each bank.
  const road=k.c.lay.B.find(b=>b.id==='p-outer-basin');
  const a=road?Math.atan2(road.d[1],road.d[0])+PI/2:PI;
  const q=road?at(road.A,a-PI/2,road.s1-32):berth(k,p,0,r+32,13);
  if(!q)return;
  const ship=k.warp({o:[q[0],18.8,q[1]],scale:[.92,1.29,.65],turn:a,roll:-.105,pitch:-.222});
  const profile=[[-55,.7,14],[-46,13.2,11],[-29,22,8.1],[-7,25,8],[16,24,8.04],[36,21,9.6],[48,18.4,10],[55,15.4,10]];
  const local=WORKS.loft(ship,q,0,1,true,profile,true);
  const on=(...args)=>ship.moved(local(...args));
  WORKS.castle(ship,q,0,1);
  for(const [x,H] of [[-24,34],[9,40],[33,28]]) {
    const deck=local(x,1,1)[1]-k.y;
    WORKS.mast(ship,at(q,0,x),0,deck,H,1);
    (k.c.taken??=[]).push([...foot(on(x,1,0)),17]);
  }
  for(const e of [-1,1]) {
    // Try the outermost intact stations first. The keel is narrower
    // than the deck. Never plant a pier on the descending shortcut.
    for(const u of [48,44,40,36,32,28,24,20,16]) {
      const station=e*u, bearing=mix3(on(station,0,1),on(station,0,-1),.5);
      const base=foot(bearing), space=k.c.far(...base);
      if(space<6)continue;
      const width=Math.min(e>0?15.8:11.6,space-1.2);
      abutment(k,bearing,station,width,a);
      // Brace into both real frames above this station. The cant of
      // the wreck puts their points of contact at different heights.
      for (const side of [-1,1]) {
        const heel=at(base,a,e*1.38,side*Math.min(2,width*.28));
        const A=[heel[0],bearing[1]-1.71,heel[1]], top=on(station,.185,side,-.29);
        const brace=[cos(a),0,sin(a)];
        k.beam([A,top],1.36,1.48,W('tar'),{up:brace});
        for(const t of [.29,.82]) {
          k.beam([mix3(A,top,t),mix3(A,top,t+.092)],1.5,1.56,F('rust'),{up:brace});
        }
      }
      crag(k,base,width,bearing[1]*.79,station);
      (k.c.taken??=[]).push([...base,width+3]);
      const A=on(station,.78,-1,.26), pin=at(base,a,0,-width*.346);
      const Z=[pin[0],bearing[1]-.94,pin[1]];
      k.box(foot(Z),1.72,1.32,Z[1]-.3,.5,F('black'),a);
      stay(k,A,Z,2.14,1.24);
      towChain(k,base,a,e,on(e*52,.86,-1,.23));
      break;
    }
  }
  for(const [u,s,length] of [[-28,2.08,12.5],[-4,1.68,9],[20,1.84,10.5]]) {
    const A=on(u,.72,-1,-.39), [x,y,z]=A;
    const base=y-length;
    k.tube([A,[x,base+1.14*s,z]],.117,F('black'),{n:6});
    k.box([x,z],1.19,1.04,y-.22,.52,F('rust'),a);
    lantern(k,[x,base,z],s,{strength:1.2,reach:10,halo:1.5});
  }
}
