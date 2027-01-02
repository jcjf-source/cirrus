// The remains of the launching gear. Heights in the yard are measured
// from the slip. Each drum has its own local frame and bearing height.
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { B, Ch, F, ROPE, St, W, place, rivet, shade } from './parts.js';

const { sin, cos, PI } = Math;
const tau = 2 * PI;

// The drum, brake and hand wheel share one axle. The last turn of the
// hawser comes off the top on the right, towards the returning block.
WORKS.windlass = (k, p, a, s = 1, y = 0) => {
  const P = place(k, p, a), q = (u, h, v = 0) => P(u * s, y + h * s, v * s);
  const axis = (u, r, d, ink, h = 1.36, v = 0) => k.spindle(q(u - d/2, h, v), q(u + d/2, h, v),
    [[0,0],[r*.94*s,0],[r*s,.09],[r*s,.91],[r*.94*s,1],[0,1]], ink, { n: 20 });
  const rim = (u,r,t) => q(u,1.36 + r*cos(t), r*sin(t));
  const end = [cos(a), 0, sin(a)];
  for (const e of [-1, 1]) {
    const u = 1.58 * e, b = at(p, a, u * s);
    k.box(b, .66*s, 2.7*s, y, .25*s, W('tar'), a);
    for (const v of [-1, 1]) {
      k.beam([q(u,.18,1.09*v), q(u,1.33)], .38*s, .41*s, W('oak'), { up: end });
      rivet(k,q(u,.25,1.16*v),[0,1,0],.11*s,F('iron'));
    }
    k.box(b,.56*s,.92*s,y+1.2*s,.48*s,F('black'),a);
    axis(u,.35,.61,F('rust'));
    axis(u,.24,.65,B('aged'));
    axis(1.18*e,.86,.15,W('tar'));
    axis(1.10*e,.89,.064,F('iron'));
    for(let j=0;j<8;j++) rivet(k,rim(1.26*e,.68,j*tau/8),end.map(v=>v*e),.065*s,B('aged'));
  }
  axis(0,.155,4.25,F('black'));
  axis(0,.46,2.16,W('timber'));
  k.tube(Array.from({length:161},(_,i)=>rim(-.92 + i*1.84/160,.55,10*tau*i/160)),.091*s,ROPE,{n:7});
  for(let i=0;i<12;i++) {
    const t=i*tau/12;
    k.beam([rim(-1.3,.8,t),rim(-1.3,.95,t+.048)],.14*s,.17*s,F('rust'),{up:end});
  }
  for(const u of [-1.96,1.96]) axis(u,.23,.22,B('aged'));
  k.tube(Array.from({length:28},(_,j)=>rim(1.97,.73,j*tau/28)),.077*s,F('rust'),{closed:true,n:7});
  for(let i=0;i<6;i++) k.tube([q(1.97,1.36),rim(1.97,.76,i*tau/6)],.05*s,F('iron'),{n:6});
  axis(2.17,.072,.39,W('oak'),1.36+.6);
};

function fairwayGear(k,p,a) {
  const Q=place(k,p,a), q=(u,v)=>at(p,a,u,v), end=[cos(a),0,sin(a)];
  // The runners and ladder land on one continuous working surface.
  for (const z of [-4,0,4,7]) k.heavy.push([...q(0,z),4.75]);
  // The return rope drops through the opening in the trestle deck.
  const u=6+.92*.72, top=2.94+(1.36+.55)*.72, r=.32, y=top-r;
  for(const e of [-1,1]) {
    const x=u+.35*e;
    k.box(q(x,1.45),.18,1.86,2.94,.23,W('tar'),a);
    k.beam([Q(x,3.08,.78),Q(x,y,1.45),Q(x,3.08,2.13)],.21,.19,W('timber'),{up:end});
    k.tube([Q(x,3.03,1.45),Q(x,y+.11,1.45)],.09,F('black'),{n:8});
  }
  k.spindle(Q(u-.53,y,1.45),Q(u+.53,y,1.45),
    [[.09,0],[.09,.26],[.35,.28],[.35,.34],[.25,.38],[.25,.62],[.35,.66],[.35,.72],[.09,.74],[.09,1]],F('rust'),{n:16});
  const rope=[Q(u,top,-2)];
  for(let j=0;j<=10;j++) rope.push(Q(u,y+r*cos(PI*j/20),1.45+r*sin(PI*j/20)));
  rope.push(Q(u,1.35,1.45+r));
  k.tube(rope,.066,ROPE,{n:8});
  const hook=[[0,1.5],[0,1.3],[.15,1.14],[.12,.98],[-.04,.91],[-.18,.97],[-.21,1.12]];
  k.tube(hook.map(([x,h])=>Q(u+x,h,1.45+r)),.072,F('iron'),{n:9});
  // Climb from the outer face. Both stiles lap the last cross-joist.
  for(const x of [5.42,6.3]) {
    k.box(q(x,3.89),.14,.19,0,3.7,W('oak'),a);
    for(const h of [.31,2.55,3.56]) {
      k.box(q(x,3.89),.17,.21,h,.12,F('rust'),a);
      rivet(k,Q(x,h+.06,4),[-sin(a),0,cos(a)],.048,B('aged'));
    }
    k.box(q(x,3.65),.14,.4,.21,.15,F('black'),a);
  }
  for(let i=0;i<9;i++) k.tube([Q(5.42,.24+i*.315,3.89),Q(6.3,.24+i*.315,3.89)],.052,F('iron'),{n:8});
  // Shoes at the ends of the ties, clear of the open eight-metre lane.
  for(const x of [-1.9,1.9]) for(let i=-1;i<=3;i++) {
    k.box(q(x,i*2.1),.47,.29,.118,.035,F('rust'),a);
    for(const d of [-.14,.14]) rivet(k,Q(x+d,.154,i*2.1),[0,1,0],.052,F('black'));
  }
}

// The stone is loaded in the direction of the chain. The lower ring is
// the empty mooring point on the landward side of the market.
function marketStone(k,p,a) {
  const q=(x,z)=>at(p,a,x,z), P=place(k,p,a), out=[-sin(a),0,cos(a)];
  for(let j=0;j<4;j++) {
    const l=4.6-.22*j;
    for(const e of [-1,1]) {
      const w=l*(.5+.12*e*(j%2?1:-1));
      k.box(q(e*(l-w)/2,0),w-.028,l,.78*j,.777,(j+e)%3?St('wall'):St('stone'),a);
    }
  }
  for(const e of [-1,1]) k.box(q(1.085*e,0),2.15,4.34,3.12,.41,shade(Ch('pale'),.78+.075*e),a);
  k.box(p,3.3,1.22,3.53,.14,F('black'),a);
  for(const e of [-1,1]) {
    k.box(q(e*.91,0),.55,.7,3.67,.43,F('rust'),a);
    for(const v of [-.4,.4]) rivet(k,P(1.41*e,3.66,v),[0,1,0],.107,B('aged'));
  }
  k.tube(Array.from({length:40},(_,i)=>P(1.12*cos(i*tau/40),4.35+1.12*sin(i*tau/40))),
    .19,shade(F('iron'),.65),{closed:true,n:12});
  k.box(q(0,2.12),1.18,.2,1.63,.67,F('black'),a);
  for(const e of [-1,1]) rivet(k,P(e*.43,1.98,2.23),out,.105,B('aged'));
  k.link(P(0,2.02,2.36),out,[0,1,0],.46,.32,.096,F('rust'));
  k.link(P(0,1.53,2.59),[0,1,0],out,.687,.524,.106,F('iron'));
}

Object.assign(WORKS, { fairwayGear, marketStone });
