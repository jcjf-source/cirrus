// Salt Harbour. The ship lies along the outside face of the last quay.
// Its gangway is still slung from the davits, short of the closed chain.
import { angle, at, len } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { B, F, W, curve, lantern, shade } from './parts.js';
import { mix3, pick } from './bench.js';

const { abs, PI, round } = Math;
const stair = 16; // A frame in the clear between mizzen and main.

function quay(k) {
  const {P,edges}=k.c.lay, terminal=P.find(p=>p.id==='launch-tongue');
  const {a,b}=edges.find(e=>e.source.item?.id===terminal.id &&
    abs(e.a.x-e.b.x)<.01 && e.a.x>terminal.x);
  return [a.x,(a.y+b.y)/2];
}

// At the launch bed the ship would heave against iron-bound timber
// fenders. Work from the cut shoreline, keeping whole bridge mouths
// between runs and leaving the existing windlasses inside the ring.
WORKS.harbourFenders = k => {
  const onQuay = e => abs(e.n.x) > .6 && len(e.a, e.b) > 14 && e.n.y < .9;
  const tar = W('tar'), iron = F('black');
  for (const {a, b, n, source} of k.c.lay.edges) {
    if (source.item?.id !== k.part.id) continue;
    const from = [a.x, a.y], to = [b.x, b.y];
    if (!onQuay({a: from, b: to, n})) continue;
    const heading = angle(from, to), length = len(from, to);
    const pos = (t, d = 1.27) => {
      const q = at(from, heading, t);
      return [q[0] - n.x*d, q[1] - n.y*d];
    };
    const left = 2.55, right = length - 2.55;
    const span = right - left, bays = span > 16 ? 3 : 2;
    const posts = Array.from({length: bays+1}, (_, i) => pos(left + span*i/bays));
    if (posts.some(p => k.c.lay.shapeOf(...p))) continue;
    const beam = pos(length/2, .72);
    k.box(beam, span+.88, .79, -.7, .92, tar, heading);
    k.box(beam, span+.95, .93, .19, .19, W('timber'), heading);
    for (const [i,p] of posts.entries()) {
      const end = !i || i === bays, light = !i && n.x > .62 && n.y < .02;
      const h = light ? 2.81 : end ? 1.83 : 1.4;
      k.box(p, .82, .82, -3, 3+h, shade(W('oak'), .77+.24*pick(i,p[1])), heading);
      for (const y of [-.06, h-.33, h-.13]) k.box(p, .94, .94, y, .14, iron, heading);
      k.box(p, .81, .81, h, .046, F('rust'), heading);
      if (light) lantern(k,k.v(p,h+.05),1.06,{a:heading, strength:.73});
      if (!i) continue;
      const prev = posts[i-1], low = i === 1 ? 1.58 : 1.16, high = end ? 1.58 : 1.16;
      WORKS.chain(k, prev, p, low, high, .42+.17*pick(i,span), .224);
      // The braces meet the front of each post below the chain.
      const u = left + (i-1)*span/bays, v = u + span/bays;
      const lowEnd = k.v(pos(i%2 ? u : v,1.72), -1.25);
      const highEnd = k.v(pos(i%2 ? v : u,1.72), .82);
      k.beam([lowEnd, highEnd], .34, .35, tar);
    }
  }
  k.railBuilt = onQuay;
};

WORKS.launchChain = k => {
  const [x,z] = quay(k);
  k.railBuilt = e => abs(e.a[0]-x)<.01 && abs(e.b[0]-x)<.01;
  // The timber fenders are driven outside the actual walking edge.
  const points = [-10,-6,-2,2,6,10].map(v=>[x+.37,z+v]);
  for (const [i,p] of points.entries()) {
    const lamp = i===2 || i===3, h = lamp ? 1.8 : 1.32;
    k.box(p,.91,.87,-6,6+h,W('timber'));
    for (const y of [-.28,.46,h-.24]) k.box(p,.97,.94,y,.16,F('black'));
    if (lamp) lantern(k,[p[0],h,p[1]],1.14);
    if (i) WORKS.chain(k,points[i-1],p,1.16,1.16,i===3 ? .44 : .28,.137);
  }
  for (const v of [-6,6]) k.box([x+.39,z+v],.68,12.78,-.32,.48,W('tar'));
};

export function berthEscort(k,hull) {
  const [x,z] = quay(k), a = PI/2, scale = [1.45,1.15,1.28];
  // Centre the gap in the gunwale on the two lamps, including the
  // fore-and-aft displacement from the vessel's trim.
  const [u,,,h] = curve(hull,6)[stair], pitch = -PI/180;
  const centre = [x+26,z-u*scale[0]*Math.cos(pitch)+h*scale[1]*Math.sin(pitch)];
  const ship = k.warp({o:[centre[0],-.5,centre[1]],a,scale,roll:PI/36,pitch});
  return {centre,ship,a,boarding:{side:1,i:stair}};
}

// Set each fitting against the local sheer, before applying the ship's list.
// Take the highest frame under a sill and bed it back into the deck.
export function weatherDeck(ship,on) {
  const here=i=>mix3(on(i,.93,-1),on(i,.93,1),.5);
  const seat=(i,n,w)=>{
    const ends=Array.from({length:n+1},(_,j)=>here(i+j));
    const [x,,z]=mix3(ends[0],ends[n],.5);
    const length=ends[n][2]-ends[0][2];
    const y=Math.max(...ends.map(q=>q[1]))+.17;
    const base=Math.min(...ends.map(q=>q[1]))-.07;
    ship.box([x,z],w,length,base,y-base,W('tar'));
    ship.box([x,z],w+.19,length+.19,y-.05,.11,W('oak'));
    return {p:[x,z],x,z,length,y:y+.06};
  };
  const aft=seat(4,3,3.88), iron=F('black'), timber=W('timber');
  const axle=aft.y+2.28;
  for(const e of [-1,1]){
    const p=[aft.x,aft.z+e*.68];
    ship.box(p,.5,.48,aft.y,2.32,timber);
    ship.box(p,.59,.53,axle-.16,.37,iron);
  }
  ship.spindle([aft.x,axle,aft.z-1.05],[aft.x,axle,aft.z+1.05],
    [[.12,0],[.12,1]],B('aged'),{n:10});
  WORKS['helm-wheel'](ship,aft.p,0,axle);
  for(const [i,n,w] of [[18,4,4.7],[26,2,3.5]]) {
    const {p,length,y}=seat(i,n,w);
    const lid=Object.create(ship);
    lid.y=y+.026;
    WORKS.grating(lid,p,w-.45,length-.45);
  }
  const bow=seat(32,3,5.7);
  WORKS.windlass(ship,bow.p,0,1.04,bow.y);
  for(const i of [12,24,30]) {
    const [x,y,z]=here(i);
    ship.lathe([x,z],y-.21,[[1.27,0],[1.27,.33],[1.11,.45],[1.04,.57]],timber,{n:16});
    ship.lathe([x,z],y+.12,[[1.31,0],[1.31,.09],[.89,.15]],iron,{n:16});
  }
}

// The weathered paint belongs to the sheer of the hull. Continue both
// courses under the chainwales and sweep them up around the beakhead.
export function headrails(ship,Q,on) {
  const green=['wood',[.124,.21,.196]], brass=B('aged'), wood=W('timber');
  const lift=([x,y,z],h)=>[x,y+h,z];
  const stem=curve([[23,7.14],[25,7.51],[28,9.84],[30.3,12.04],[31.76,13.87]],5);
  ship.beam(stem.map(([u,y])=>Q(u,y)),.79,.64,wood);
  for(const e of [-1,1]) {
    const run=(lo,hi,f,o,dy=0)=>Array.from({length:hi-lo+1},(_,i)=>lift(on(i+lo,f,e,o),dy));
    ship.beam(run(0,41,.954,.07),.19,.64,green);
    for(const f of [.925,.982]) ship.beam(run(0,41,f,.166),.103,.113,brass);
    ship.beam(run(0,40,.618,.26),.132,.139,brass);
    // Raise the stern gallery and the forecastle where each meets
    // the open waist. The central rail still breaks at the stair.
    for(const [lo,hi] of [[0,7],[34,41]]) {
      const tops=run(lo,hi,1,0,1.09);
      for(const h of [.1,.49]) ship.beam(tops.map(p=>lift(p,h)),.26,.33,green);
      ship.beam(tops.map(p=>lift(p,.73)),.32,.14,brass);
      for(const [i,p] of tops.entries()) {
        if(i%2===0) ship.beam([lift(p,-1.3),lift(p,.83)],.28,.24,wood,{up:[0,0,1]});
      }
    }
    // Each knee runs from the curved stem to its own pair of rails.
    const knee=(u,y,w)=>Q(u,y,e*w);
    const high=curve([lift(on(37,.975,e,.2),.14),knee(26,10,2.75),
      knee(28.5,10.65,2.24),knee(30.8,12.46,1.34),knee(31.76,13.87,.26)],5);
    const low=curve([on(37,.78,e,.06),knee(26,8.4,2.37),
      knee(28.5,9.3,1.71),knee(30.8,11.87,.96),knee(31.76,13.87,.26)],5);
    ship.beam(high,.32,.3,wood);
    ship.beam(high.map(p=>lift(p,.19)),.23,.12,brass);
    ship.beam(low,.28,.29,brass);
    for(const i of [4,8,12,16]) {
      const heel=stem[i];
      ship.beam([Q(...heel),low[i],high[i]],.22,.19,wood);
    }
    const tack=on(36,.83,e,.07);
    const corner=Q(35.8,14.64);
    ship.tube(curve([tack,lift(mix3(tack,corner,.46),-.89),corner],8),.086,W('tar'),{n:5});
    // Brackets for the stern lights. The transom curves in above them.
    const end=Q(-27,13.56,e*4.4);
    ship.beam([on(2,.935,e,.12),end],.18,.18,wood);
    ship.beam([Q(-27,12.8,e*4.4),Q(-27,12.8,0)],.34,.32,green);
  }
  const nose=Q(31.76,13.87);
  ship.spindle(lift(nose,-.44),lift(nose,.94),
    [[.26,0],[.49,.24],[.47,.52],[.19,.8],[.09,1]],brass,{n:9});
}

export function boardingStair(k,ship,on) {
  const [x,z] = quay(k), hull = (i,f=1) => ship.moved(on(i,f,1));
  const [side,deck] = hull(stair);
  const run = side-x-4, lift = 1.72, rise = deck+.18-lift, steps = round(rise/.222);
  const point = (t,v,y=0) => [x+2+run*t, lift+rise*t+y, z+v];
  const line = ([x,h,z],[X,H,Z],drop,r) => WORKS.cable(k,[x,z],[X,Z],h,H,drop,r);
  const oak = W('oak'), iron = F('black'), tar = shade(W('tar'),1.44);
  k.box([side-.68,z],2.88,3.98,deck-.18,.39,tar);
  for (let i=0;i<steps;i++) {
    const [u,y] = point((i+.5)/steps,0);
    k.box([u,z],run/steps-.016,3.44,y-.135,.17,shade(oak,.77+.38*pick(i,15)));
  }
  for (const e of [-1,1]) {
    const v=1.48*e;
    // Ironwork carries the two ends of each stringer. The lower end
    // hangs over the water, the upper one pivots on the ship's sill.
    k.beam([point(0,v,-.29),point(1,v,-.29)],.295,.43,tar);
    for (const t of [0,1]) {
      const [u,y]=point(t,v);
      k.box([u,z+v],.33,.38,y-.56,.59,iron);
      k.spindle([u,y-.27,z+v-.28],[u,y-.27,z+v+.28],[[.104,0],[.104,1]],B('aged'),{n:9});
    }
    const bays = Math.ceil(run/2.6);
    for (let i=0;i<=bays;i++) {
      const t=i/bays;
      k.beam([point(t,v,-.3),point(t,v,1.24)],.156,.161,tar,{up:[1,0,0]});
      if (i) for(const y of [.56,1.13]) line(point((i-1)/bays,v,y),point(t,v,y),.073,.083);
    }
    const head=[side-3.8,deck+6.4,z+e*2.37], heel=[side+.52,deck-.34,z+e*1.83];
    k.beam([heel,head],.32,.34,oak);
    k.beam([hull(stair+e,.8),[side-2.6,deck+4.52,z+e*2.21]],.21,.23,tar);
    k.spindle([head[0],head[1],head[2]-.22],[head[0],head[1],head[2]+.22],
      [[.32,0],[.32,1]],iron,{n:10});
    line(point(0,1.76*e,-.27),head,.078,.137);
    line([x+.37,1,z+10*e],hull(e<0?4:30,.91),1.64,.223);
  }
  (k.c.taken??=[]).push([x+9,z,11]);
}
