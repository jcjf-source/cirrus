// What travels between the rooms. The feed pipe is on the outside of its
// bridge and the hoist ropes are slung from the posts, clear of the stairs.
import { T } from '../../gfx.js';
import { arch, pier } from '../gothic.js';
import { bank, links } from '../wax.js';
import { H, sides, forge, oak, tar, iron, steel, bronze, brass, copper, flax } from './forge.js';
import { flow, warm } from './molten.js';
import { lantern } from './lights.js';
import { crust } from './sluice.js';

const { sin, cos, atan2, round, ceil, max, hypot, PI } = Math;
const on = (b,t,side=0) => [b.A[0]+b.d[0]*t+b.d[1]*side, b.A[1]+b.d[1]*t-b.d[0]*side];

// A distinct pointed threshold where the east route leaves the fire and
// rejoins it. The piers straddle the parapet on projecting, backed corbels.
export function gateway(c,S,X,b,t,y) {
  const radius=0.616, reach=b.w+0.518, rise=b.w*0.5+3.62;
  const e=c.edge(on(b,t,reach),on(b,t,-reach),[-b.d[0],-b.d[1]],{y});
  for (const s of sides) {
    const u=reach*s, [x,z]=e.at(u);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>{
      const [X,Z]=e.at(u+1.082*a,1.072*d);
      return [X,y-0.019,Z];
    });
    c.deck(corners,'dim');
    S.block(x,y-0.214,z,2.23,0.42,2.22,e.yaw,0.64);
    S.block(x,y-1.107,z,2.06,1.361,1.88,e.yaw,0.51);
    S.block(x,y-2.054,z,1.79,1.687,1.68,e.yaw,0.39,{roll:-s*0.51});
    pier(S,x,z,{ y,h:rise,r:radius,yaw:e.yaw,n:6,tone:0.59 });
    const [a,d]=e.at(u*0.962,-0.978);
    S.block(a,y+1.904,d,0.669,0.39,0.686,e.yaw,0.59);
    X.candle(a,y+2.099,d,0.176,0.632);
    c.halo(a,2.84,d,1.41);
  }
  arch(S,e,{y,w:2*reach-1.226,spring:rise,orders:3,t:0.331,deep:1.77,tone:0.64});
}

// The bronze race from the hearth is lower than the coping. At each change
// of gradient it sits in a saddle instead of cutting across the steps.
function conduit(c,S,M,e) {
  const tilt=atan2(e.y1-e.y0,e.L), L=hypot(e.L,e.y1-e.y0);
  const [x,z]=e.at(0,0.66);
  const y=(e.y0+e.y1)/2+0.732, yaw=e.yaw+H;
  const F=M.child([x,y,z],[-tilt,yaw,0]);
  F.box([0,-0.113,0],[0.71,0.21,L+0.06],bronze);
  for(const s of sides) F.box([s*0.326,0,0],[0.092,0.424,L+0.035],copper);
  const n=max(1,ceil(e.L/2.32));
  for(let i=0; i<n; i++) {
    const d=((i+0.5)/n-0.5)*L;
    F.box([0,-0.25,d],[0.91,0.108,0.219],iron);
    F.beam([-0.64,-0.647,d],[0.34,-0.264,d],0.102,0.128,steel);
    F.box([-0.64,-0.34,d],[0.19,0.684,0.18],iron);
    for (const s of sides) F.box([s*0.372,-0.049,d],[0.104,0.483,0.165],iron);
    warm(c,...F.world([0,0.245,d]),0.295);
  }
  flow(c,[x,y+0.086,z],0.61,L+0.012,yaw,-1.62,-H-tilt);
}

// Slung chain lights. Their side pins end in the same coping that holds
// the candles. The bearing posts are outside the travel line.
function davits(c,S,X,M,e) {
  const w=e.L-2.5, y=e.y;
  for(const s of sides) {
    const u=s*w/2;
    const [x,z]=e.at(u,0.177), F=M.child([x,y,z],e.yaw);
    F.rod([0,0.24,0],[0,4.786,0],0.093,iron,12,0.068);
    F.lathe([0,0,0],[[0.128,1.01],[0.171,1.21],[0.092,1.42]],bronze);
    F.rod([0,4.76,0],[0,4.76,-1.12],0.082,bronze);
    F.rod([0,3.84,0],[0,4.76,-0.878],0.05,steel,8);
    F.ring([0,4.76,-1.02],0.131,0.037,brass,0);
    const hook=F.world([0,4.76,-1.016]);
    lantern(c,S,X,M,e,u,1.19,2.44,hook);
  }
  const [a,b]=sides.map(s=>{ const [x,z]=e.at(s*w/2,0.184); return [x,y+4.52,z]; });
  links(S,a,b,max(0.55,w*0.152),0.143);
}

export function brassRail(S,e,hot) {
  const pitch=atan2(e.y1-e.y0,e.L);
  for(const t of [-0.164,0.164]) {
    const [x,z]=e.at(0,t);
    S.block(x,(e.y0+e.y1)/2+1.088,z,hypot(e.L,e.y1-e.y0),0.046,0.052,e.yaw,
      hot ? [0.87,0.542,0.245] : [0.53,0.418,0.327],{roll:pitch,b:0.008});
  }
}

export function stairLights(c,S,X,e) {
  for(const [i,h] of [e.y0,e.y1].entries()) {
    const u=(i-0.5)*e.L, [x,z]=e.at(u);
    bank(X,x,h+1.584,z,0.723,0.687,0.126,4,{size:0.096,yaw:e.yaw});
    const [a,d]=e.at(u,-0.251);
    X.run(a,h+1.593,d,[-e.n[0],-e.n[1]],0.751,[[-0.274,0.62],[0,0.857,0.073],[0.18,0.328]],{out:0.078,deep:0.28});
    const [f,g]=e.at(u,-0.913);
    c.lamp(f,h-c.base+0.932,g,1.51,0xffb560,4.5);
  }
}

function flats(c,S,X,M,b) {
  const name=b.id, yaw=atan2(b.d[0],b.d[1]);
  for (const [start,end,y,z1] of b.parts) {
    const len=end-start;
    if (Math.abs(y-z1)>0.02 || len<1.8) continue;
    c.base=y;
    const [x,z]=on(b,(start+end)/2), F=M.child([x,y,z],yaw);
    let dry=name==='loft-to-hearth';
    if (dry) {
      const deck=F.child([0,0,-1]);
      const L=len+1.91;
      deck.box([0,0.025,0],[1.4,0.077,L],bronze);
      for(const s of sides) deck.box([s*0.626,0.077,0],[0.189,0.145,L],steel);
      crust(X,deck,1.4,L);
    } else if (name==='sluice-to-crane') {
      const n=round(len/0.503);
      for (let j=0; j<n; j++) {
        const d=(j+0.5)*len/n-len/2;
        F.box([0,-0.064,d],[b.w*1.55,0.199,len/n-0.019],j%6 ? oak : tar);
        for(const s of sides) F.rod([s*2.35,0.032,d],[s*2.35,0.05,d],0.051,iron,7);
      }
      for (const s of sides) F.box([s*1.97,0.057,0],[0.163,0.047,len],iron);
    } else {
      const n=max(1,round(len/2.1));
      for (const s of sides) for(let j=0;j<n;j++) {
        F.box([s*(b.w-1.12),0.012,(j+0.5)*len/n-len/2],[0.11,0.058,len/n-0.022],bronze);
      }
    }
    if (len>5.9 && !dry) {
      const count=ceil(len/12);
      for(let i=0; i<count; i++) {
        const t=start+len*(i+0.5)/count;
        const [a,d]=on(b,t);
        if (name==='sluice-to-crane') {
          for(const s of sides) {
            const [A,D]=on(b,t,s*1.94);
            const B=M.child([A,y,D],yaw);
            B.box([0,0.072,0],[0.405,0.059,0.471],steel);
            for(const sign of sides) B.rod([0,0.091,0.111*sign],[0,0.146,0.111*sign],0.057,brass,6);
          }
        } else c.mark(i%2 ? 'ledger' : 'rose',a,d,i%2 ? 1.767 : Math.min(3.06,b.w*0.88),{y,yaw:yaw+H});
        c.mark('soot',a,d,4.728,{y});
        c.mark('grit',a+0.61,d-0.178,1.725,{y});
      }
    }
    const k=max(1,round(len/4.83));
    for(let j=0;j<k;j++) {
      const [a,d]=on(b,start+len*(j+0.5)/k,(j%2 ? -1:1)*(b.w-1.23));
      c.mark(j%2 ? 'drops' : 'crack',a,d,2.36,{y:y+0.024});
      if (j%3!==1) c.spill(a,d,0.69);
    }
  }
}

export function dressRoad(c,b,edges) {
  const {S,X}=c.area(b.id), M=forge(c,S,b.id), name=b.id;
  const cold=/moulds|crane|store|hearth-to-arcade/.test(name), holy=/landing|gallery|lights/.test(name);
  const main=/hearth-to-kilns|kilns-to-sluice/.test(name);
  let index=0;
  for(const e of edges) {
    if (e.cap) continue;
    c.base=e.y;
    const along=b.d[0]*e.t[0]+b.d[1]*e.t[1]>0;
    if (main && along) conduit(c,S,M,e);
    brassRail(S,e,holy || main);
    if (e.slope) {
      stairLights(c,S,X,e);
      continue;
    }
    if ((name==='arcade-to-terrace' || name==='sluice-to-wick' && along) && e.L>9.7) davits(c,S,X,M,e);
    const n=max(1,round(e.L/(holy ? 4.017 : 6.172)));
    for (let i=0; i<n; i++,index++) {
      const u=e.L*((i+(along ? 0.39 : 0.633))/n-0.5), [x,z]=e.at(u,-0.718);
      if (e.L<1.44) continue;
      // Low pools of white wax remain even on the way to the lone taper.
      const fading = name==='lights-to-exit' && z < -444;
      const lit = !fading && (holy || main || index%3!==1);
      if (name==='sluice-to-crane' && i%2) {
        const B=M.child([x,e.y,z],e.yaw);
        for(let j=0; j<3; j++) B.ring([0,j*0.107+0.064,0],0.426-0.045*j,0.058,flax);
      } else if(holy && e.L>3.01 || i%2) {
        bank(X,x,e.y,z,Math.min(2.18,e.L*0.551),1.038,0.17,0,{yaw:e.yaw});
        for(let j=-2; j<=2; j++) {
          const [A,D]=e.at(u+j*0.307,-0.756+c.R(-0.138,0.164));
          const h=(holy ? 0.574 : 0.48)-0.082*Math.abs(j)+c.R(-0.131,0.102);
          X.candle(A,e.y+0.072,D,c.R(0.076,0.123),h,{burn:lit&&j!==1,flow:j%2===0,fire:cold ? 0.84 : 1.06,on:'wax'});
        }
      } else {
        const [a,d]=e.at(u,0.02);
        for(let j=-1; j<=1; j++) {
          const [A,D]=e.at(u+j*0.254,0.023);
          X.candle(A,e.y+1.101,D,c.R(0.068,0.107),c.R(0.163,0.462),{burn:lit,fire:0.91});
        }
        const [A,D]=e.at(u,-0.186);
        X.run(A,e.y+1.102,D,[-e.n[0],-e.n[1]],0.816,[[0,0.391,0.051],[0.14,0.247]],{out:0.037,deep:0.206});
      }
      if (lit) c.lamp(x,0.793,z,holy ? 1.16 : 0.86,0xffb562,3.614);
    }
  }
  if (name==='hearth-to-arcade') gateway(c,S,X,b,b.s0+1.38,b.parts[0][2]);
  if (name==='crane-to-hall') gateway(c,S,X,b,b.s1-6.378,b.parts.at(-1)[3]);
  if (name.endsWith('gallery-to-lights')) gateway(c,S,X,b,(b.s0+b.s1)/2,b.parts[0][2]);
  flats(c,S,X,M,b);
  M.flush();
}
