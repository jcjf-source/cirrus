// What the sea left when it went: heaps of planking, spars in their torn canvas, frames of small boats, casks, guns off their carriages and
// stones. Round the floors they lie on the rim, low enough to step over; out on the salt they stand as high as they like.
import { TAU } from '../../../gfx.js';
import { atEdge, hits } from '../../../editor/geometry.js';
import { covers } from '../../../editor/floor.js';
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { Ch, F, OLD, ROPE, St, W, curve, shade } from './parts.js';
import { sail } from './ships.js';
import { INK } from './materials.js';
import { saltPlate, stain } from './strew.js';
import { saltPool } from './pools.js';
import { offshore } from './clearance.js';

const { sin, cos, max, min, floor, round, hypot, PI } = Math;
// q: where, y: how high the ground is there, s: how big. seed picks the kind
const KIND = {
  planks(k, q, y, s, i, bearing=pick(i,1)*TAU) {
    // Two short sleepers support each board. There is no invisible
    // stack holding a loose plank in the air above the next one.
    const a=bearing, n=3+floor(3*pick(i,2));
    const bed=y-(k.layer==='debris'?0:.04);
    for (const e of [-1,1]) k.box(at(q,a,e*.69*s),.24*s,(n*.32+.16)*s,
      bed-k.y,.128*s,shade(W('tar'),1.2),a);
    for(let j=0;j<n;j++){
      const l=(2.2+1.52*pick(i,j,3))*s;
      const o=at(q,a,(pick(i,j,5)-.5)*.49*s,(j-(n-1)/2)*.323*s);
      const c=shade(W(pick(i,j)<.6?'oak':'timber'),.56+.62*pick(j,i,8));
      k.box(o,l,.301*s,bed-k.y+.127*s,.103*s,c,a);
    }
    const top=at(q,a,.08*s,(pick(i,4)-.5)*.31*s);
    k.box(top,1.77*s,.218*s,bed-k.y+.229*s,.079*s,W('timber'),a+.19);
  },
  spar(k, q, y, s, i, a=pick(i,1)*TAU) { const l = (4 + 4 * pick(i, 2)) * s, A = at(q, a, -l / 2), B = at(q, a, l / 2), P = [A[0], y + .187*s, A[1]], Q = [B[0], y + .188*s, B[1]]; k.spindle(P, Q, [[0.1 * s, 0], [0.2 * s, 0.4], [0.17 * s, 0.8], [0.05 * s, 0.98], [0, 1]], shade(W('timber'), 0.7 + 0.4 * pick(i, 4)), { n: 9 }); for (const f of [0.3, 0.55, 0.62]) k.spindle(mix3(P, Q, f), mix3(P, Q, f + 0.025), [[0.225 * s, 0], [0.225 * s, 1]], F('rust'), { n: 9 }); k.tube(Array.from({ length: 12 }, (_, j) => { const o = at(q, a + 0.5 * sin(j), (j / 11 - 0.4) * l * 0.8, 0.5 + 0.35 * sin(j * 1.4 + i)); return [o[0], y + 0.045, o[1]]; }), 0.038, ROPE, { n: 5 }); },
  frames(k, q, y, s, i, a=pick(i,1)*TAU) {
    // In the channels the hoops still stand. Boats stranded on the
    // playable salt have collapsed outwards, leaving their floors and
    // cross ties on the sand with a broken row of ribs to either side.
    if(k.part.enter) return floorTimbers(k,q,a,y,s,i);
    const n = 4 + floor(5 * pick(i, 2)), w = (1.2 + 0.8 * pick(i, 3)) * s; k.beam([-1, 0, 1].map((t) => { const o = at(q, a, t * n * 0.55 * s); return [o[0], y + .13*s, o[1]]; }), 0.3 * s, 0.34 * s, shade(W('bone'), 0.5)); for (let j = 0; j < n; j++) for (const e of [-1, 1]) { const T = 0.25 + 0.85 * pick(i, j, e + 4), u = (j - (n - 1) / 2) * 0.95 * s, W1 = w * (1 - 0.35 * ((2 * j) / (n - 1) - 1) ** 2); k.beam(curve([[0, 0.05], [0.7, 0.3], [1, 1.05], [0.98, 2]].map(([v, h]) => { const o = at(q, a, u + 0.12 * h * (pick(j, i) - 0.5), e * W1 * v * (0.4 + 0.6 * min(1, T + 0.3))); return [o[0], y + h * T * s, o[1]]; }), 3), 0.19 * s, 0.23 * s, shade(W('bone'), 0.55 + 0.4 * pick(i, j, 5)), { up: [cos(a), 0, sin(a)], taper: (t) => 1.05 - 0.45 * t }); } },
  casks(k, q, y, s, i, a=pick(i,1)*TAU) {
    // Fallen powder kegs. Horizontal staves and fitted hoops, with
    // space between rolls and a pair of oak chocks on the deck.
    const n=1+floor(3*pick(i,2));
    const radius=k.part.enter ? min(.207,.246*s) : .246*s;
    for(let j=0;j<n;j++){
      const p=at(q,a,(pick(i,j,4)-.5)*.6*s,(j-(n-1)/2)*.86*s);
      const H=k.layer==='debris'?k.c.dry(...p)-.046:y-.03;
      const along=t=>k.v(at(p,a,(t-.5)*s),H-k.y+radius);
      const R=t=>radius*(.84+.16*sin(PI*t));
      const bands=[0,.13,.33,.5,.67,.87,1].map(t=>[R(t),t]);
      k.spindle(along(0),along(1),[[0,0],...bands,[0,1]],
        shade(W('oak'),.8+.31*pick(j,i)),{n:14});
      for(const t of [.07,.32,.62,.87]) {
        const r=R(t), g=R(t+.06);
        k.spindle(along(t),along(t+.06),[[r*.95,0],[r+.016*s,0],[g+.016*s,1],[g*.95,1]],
          F('iron'),{n:14});
      }
      for(const e of [-1,1]) k.box(at(p,a,0,e*(radius+.014*s)),.51*s,.122*s,
        H-k.y-.01,.125*s,W('tar'),a);
    }
  },
  gun(k, q, y, s, i, a=pick(i,1)*TAU) {
    // Small swivel guns rolled off their stocks lie across the sand.
    // The heavier barrels lie outside the walk on the offshore banks.
    if(k.part.enter) {
      const guns=k.fallenGuns??=[];
      if(guns.some(([x,z])=>hypot(x-q[0],z-q[1])<19))return;
      guns.push(q);
    }
    const b=k.part.enter?min(.656,s):s;
    const A=at(q,a,-1.15*s),B=at(q,a,1.35*s);
    const P=[A[0],y+.317*b,A[1]],Q=[B[0],y+.24*b,B[1]];
    k.spindle(P,Q,[[0,0],[.1*b,.01],[.12*b,.05],[.3*b,.08],[.33*b,.12],[.3*b,.14],
      [.29*b,.34],[.32*b,.35],[.32*b,.38],[.26*b,.4],[.2*b,.9],[.27*b,.96],
      [.25*b,1],[.12*b,1],[.11*b,.9]],shade(F('rust'),.45+.3*pick(i,3)),{n:16});
    const shots=floor(5*pick(i,q[0],83)), side=pick(q[1],i,79)>.5?1:-1;
    const first=.2*(pick(i,22)-.5);
    for(let j=0;j<shots;j++) {
      const o=at(q,a,first+(j%2-.5)*.35-.19*floor(j/2),side*(.5+.33*floor(j/2)));
      const r=.116*b;
      k.lump([o[0],y+r-.024,o[1]],[r,r,r],j,F('black'),{detail:2,rough:0,flat:1,base:-1});
    }
  },
  stones(k, q, y, s, i) { const n = 3 + floor(5 * pick(i, 2)); for (let j = 0; j < n; j++) { const r = (0.18 + 0.75 * pick(i, j, 3) ** 2) * s, o = at(q, pick(i, j, 4) * TAU, (0.3 + 1.5 * pick(j, i, 5)) * s); k.lump([o[0], y - r * 0.1, o[1]], [r * 1.2, k.part.enter ? min(.37, r * .67) : r * .8, r], i + j, shade(St(pick(i, j) < 0.5 ? 'wall' : 'stone'), 0.45 + 0.35 * pick(j, i)), { detail: 3, a: j * 2, rough: 0.09 }); } for (let j = 0; j < 7; j++) { const r = 0.05 + 0.1 * pick(i, j, 7), o = at(q, pick(i, j, 8) * TAU, 0.6 + 2 * pick(i, j, 9)); k.lump([o[0], y, o[1]], [r, r * 0.7, r], j, shade(St('wall'), 0.5), { detail: 1 }); } },
  canvas(k, q, y, s, i) { const a = pick(i, 1) * TAU, l = (2.2 + 2 * pick(i, 2)) * s, A = at(q, a, -l), B = at(q, a, l), h = 1.1 + 1.4 * pick(i, 3); k.beam([[A[0], y - 0.3, A[1]], [A[0] + 0.3, y + h * s + 0.6, A[1]]], 0.22 * s, 0.22 * s, shade(W('bone'), 0.6)); k.beam([[A[0] + 0.2, y + h * s + 0.2, A[1]], [B[0], y + 0.25, B[1]]], 0.16 * s, 0.16 * s, shade(W('timber'), 0.8)); sail(k, [A[0] + 0.25, y + h * s + 0.2, A[1]], [B[0], y + 0.4, B[1]], h * 0.75 * s, [-sin(a), 0, cos(a)], i); k.tube(Array.from({ length: 8 }, (_, j) => { const o = at(q, a + 0.7, (j / 7 - 0.3) * 3, 0.4 * sin(j * 1.7)); return [o[0], y + 0.04, o[1]]; }), 0.035, OLD, { n: 4 }); },
};
function floorTimbers(k,p,a,y,s,i) {
  const n=4+floor(5*pick(i,2)), h=min(s,1), pitch=.96*s;
  const P=(u,v,t)=>k.v(at(p,a,u,v),y-k.y+t*h);
  const L=(n-1)*pitch/2;
  const width=(j,side)=>s*(1.26+.61*pick(i,3))*(1-.42*(2*j/(n-1)-1)**2)
    *(.7+.31*pick(j,i,side));
  const wood=shade(W('bone'),.66);
  k.box(p,2*L+.68*s,.39*s,y-k.y-.16,.36,shade(W('timber'),.52),a);
  for(let j=0;j<n;j++) {
    const u=j*pitch-L;
    for(const e of [-1,1]){
      const tip=e*width(j,e),reach=tip*(pick(i,j,e+5)<.15?.49:1);
      const end=u+(pick(i,j,e+4)-.5)*.28*s;
      const path=[P(u,0,.141),P(u,.41*reach,.088),P(end,.83*reach,.122),P(end,reach,.247)];
      k.beam(path,.205*s,.196*h,shade(wood,.87+.32*pick(i,j)),{taper:t=>1-.36*t});
    }
    k.drum(at(p,a,u),.058*h,y-k.y+.224*h,.028*h,F('iron'),8);
  }
}

const LOW = ['planks', 'stones', 'planks', 'spar', 'casks', 'gun', 'frames'], OUT = ['frames', 'planks', 'spar', 'canvas', 'stones', 'frames', 'casks', 'stones', 'gun', 'planks'];

// Bounds of the scattered piles include the longest spar, rib or plate.
// Only stains and chips are allowed to drift onto the reserved ground.
const reach = { hulk: 10, mast: 7.4, frames: 4.9, spar: 4.4, casks: 1.6, planks: 2.4, canvas: 4.7,
  stones: 3.2, gun: 1.9, hole: 4.6, chain: 7.4, plates: 6.2, drift: 3.3, pool: 2.5 };
export function reserved(k) {
  const { lay } = k.c, p = k.part;
  const keep = lay.plan.items.filter(q => q.parent === p.id &&
    ['start', 'exit', 'boss', 'enemy', 'treasure', 'door'].includes(q.type))
    .map(q => [q.x, q.y, 1.9 + (q.count > 1 ? q.radius ?? 0 : 0)]);
  keep.push(...(k.fittings??[]));
  // A mechanism drawn over a solid plan zone needs no second stop().
  // Use its fitted footprint too, including the ends of rotated plinths.
  const plinths = lay.floor.blocks.filter(b => b.item.parent === p.id);
  const atPlinth = (x, z, r) => {
    const q = {x, y:z};
    return plinths.some(b => hits(b.box, q, r) && (covers(b, q) || atEdge(b.poly, q).d < r));
  };
  const clear = (lay.items.get(p.id).clear ?? 0) / 2;
  if (clear) keep.push([p.x, p.z, clear]);
  if (p.enter) keep.push([p.x + p.enter[0], p.z + p.enter[1], 1.9]);
  const ways = lay.B.filter(b => lay.P[b.a] === p || lay.P[b.b] === p);
  return ([x, z], r) => keep.some(([u, v, m]) => hypot(x - u, z - v) < m + r) ||
    atPlinth(x, z, r + .2) || ways.some(b => {
      // Include the landing inside the room. Round the ends of each channel.
      const u = x - b.A[0], v = z - b.A[1], t = max(0, min(b.L, u * b.d[0] + v * b.d[1]));
      return hypot(u - t * b.d[0], v - t * b.d[1]) < b.w + r;
    });
}

// Let the salt rise around a stranded boat or stack of planks. A gun,
// keel or pair of chocks must sit rigidly on the same patch of ground.
function footing(k,q,kind,r) {
  if(!['gun','frames','casks','planks','spar'].includes(kind))return;
  k.heavy.push([...q,r+.35]);
  return k.stand(q);
}

// on the rim of a floor, clear of every mark and of the mouths of the ways
export function litter(k, E) {
  const p = k.part, { lay } = k.c, L = E.map((e) => hypot(e.b[0] - e.a[0], e.b[1] - e.a[1])), sum = L.reduce((a, b) => a + b, 0), keep = reserved(k), boards = p.surface === 'wood', put = [];
  k.rimPiles = put;
  for (let i = 0; i < sum / 1.6 && put.length < sum / (boards ? 5 : 7); i++) {
    let d = pick(i, p.x, 41) * sum, e = 0; while (e < E.length - 1 && d > L[e]) d -= L[e++]; const f = d / L[e], r = 0.9 + (boards ? 12 : 7) * pick(i, p.z, 42) ** 1.5, q = [E[e].a[0] + (E[e].b[0] - E[e].a[0]) * f + E[e].n.x * r, E[e].a[1] + (E[e].b[1] - E[e].a[1]) * f + E[e].n.y * r];
    const raw = LOW[floor(pick(i, p.x, 43) * (k.y > 0.6 && !k.masonry && !boards ? 5 : LOW.length))];
    const kind = boards && raw === 'frames' ? 'planks' : raw, s = r < 1.8 ? 1.05 : 0.85, radius = reach[kind] * s;
    if (r<radius+.22 || !inside(p.outline,q) || E.some(v=>edge(v,q)<radius+.22))continue;
    if (keep(q, radius) || put.some(([x, z, m]) => hypot(q[0] - x, q[1] - z) < m + radius)) continue;
    if (k.c.laid.some(([x, z, m]) => hypot(q[0] - x, q[1] - z) < m + radius) || k.heavy.some(([x, z, h]) => hypot(q[0] - x, q[1] - z) < h + radius)) continue;
    put.push([...q, radius]);
    // Things washed ashore follow the local waterline.
    const along=Math.atan2(E[e].b[1]-E[e].a[1],E[e].b[0]-E[e].a[0]);
    const finish=footing(k,q,kind,radius);
    KIND[kind](k,q,k.y+.02,s,i+round(p.x),along+.26*(pick(i,p.x,44)-.5));
    finish?.();
  }
}
// out on the banks, thick beside the ways and thinning out
export function wreckage(k, much = 1) {
  const {lay,dry,far,water,taken=[]}=k.c, seen=[], limit=round(120*much);
  const set=(q,kind,s,i)=>{
    const r=reach[kind]*s, y=dry(...q);
    if (!offshore(lay,q,r+.35) ||
        seen.some(([x,z,m])=>hypot(x-q[0],z-q[1])<m+r+.4) ||
        taken.some(([x,z,m])=>hypot(x-q[0],z-q[1])<m+r))return;
    // Long pieces stay on a single shelf. Only a broken frame or
    // rock may stand partly submerged on the sloping side of a bank.
    if(!['frames','stones'].includes(kind)) {
      for(let j=0;j<6;j++)
        if(Math.abs(dry(...at(q,PI*j/3,r*.82))-y)>.42*s)return;
    }
    seen.push([...q,r]);
    KIND[kind](k,q,y-.04,s,i);
  };
  let i=0;
  for(const b of lay.B)for(let t=b.s0;t<b.s1;t+=5.5)for(const e of [-1,1]) {
    i++;
    if(seen.length>=limit || pick(i,b.L,51)>.72)continue;
    const d=b.w+3.2+15*pick(i,b.L,52)**1.6, u=t+5*(pick(i,53)-.5);
    const q=[b.A[0]+b.d[0]*u-b.d[1]*d*e,b.A[1]+b.d[1]*u+b.d[0]*d*e];
    if(far(...q)<2.6 || dry(...q)<water-.45)continue;
    const kind=dry(...q)<water+.1?['frames','stones','spar'][i%3]:OUT[floor(pick(i,54)*OUT.length)];
    set(q,kind,1.05+pick(i,55),i);
  }
  for(const p of lay.P)for(let j=0;j<9;j++){
    const a=pick(j,p.x,61)*TAU, d=p.bound+3+13*pick(j,p.z,62), q=at([p.x,p.z],a,d);
    if(far(...q)<2.8 || dry(...q)<water)continue;
    set(q,OUT[floor(pick(j,p.x,63)*OUT.length)],1.1+1.1*pick(j,64),j+round(p.z));
  }
}
// Out on the open floor. It has to be walked over, so nearly all of it is lower than a knee; what is bigger stands off the middle
const crusted = (v) => ['chalk', INK.salt.map((c, i) => c * [1.36, 1.27, 1.1][i] * v)];
const LAID = {
  // a hole stove in the deck: the dark, the joists across it, and the broken ends of the boards all round
  hole(k, q, y, s, i) {
    const n = 11, a = pick(i, 1) * TAU, w = 1.25 * s, l = 2.1 * s, rim = Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, r = 0.75 + 0.45 * pick(i, j, 2), o = at(q, a, cos(t) * l * r, sin(t) * w * r); return [o[0], y + 0.03, o[1]]; });
    k.polygon([...rim].reverse(), ['wood', [0.006, 0.007, 0.007]]);
    for (let j = 0; j < 3; j++) { const u = (j - 1) * l * 0.62, A = at(q, a, u, -w * 0.8), B = at(q, a, u + 0.1, w * 0.8); k.beam([[A[0], y + 0.035, A[1]], [B[0], y + 0.035, B[1]]], 0.2, 0.03, shade(W('timber'), 0.4)); }
    rim.forEach((r, j) => { for (let e = 0; e < 2; e++) { const t = a + (pick(i, j, e + 5) - 0.5) * 0.5, side = (r[0] - q[0]) * cos(t) + (r[2] - q[1]) * sin(t) > 0 ? 1 : -1, o = [r[0] + (pick(j, e, i) - 0.5) * 0.6, r[2] + (pick(e, j, i) - 0.5) * 0.6], b = 0.6 + 0.9 * pick(i, j, e), up = 0.05 + 0.32 * pick(j, i, e) ** 2; k.beam([[o[0] + cos(t) * b * side, y + 0.03, o[1] + sin(t) * b * side], [o[0] - cos(t) * 0.45 * side, y + up, o[1] - sin(t) * 0.45 * side]], 0.24, 0.055, shade(W('oak'), 0.55 + 0.45 * pick(i, j, e + 8))); } });
  },
  // salt blown into a low bank, with a tail down the wind
  drift(k, q, y, s, i) { const a = 0.6 + 0.5 * pick(i, 1); for (let j = 0; j < 4; j++) stain(k, at(q, a, (j - 1.3) * 1.5 * s, (pick(i, j) - 0.5) * 1.6 * s), a + 0.5 * (pick(j, i) - 0.5), (5.2 - 0.8 * j) * s, (2.6 - 0.35 * j) * s, [0.4, 0.385, 0.345], j % 2 ? 2 : 1, 0.035 + 0.006 * j); for (let j = 0; j < 26; j++) { const o = at(q, a, (pick(j, i) - 0.5) * 5 * s, (pick(i, j, 4) - 0.5) * 2.2 * s), r = 0.05 + 0.24 * pick(j, 3, i) ** 3; k.lump([o[0], y - r * 0.15, o[1]], [r * 1.6, r * 0.6, r], j, crusted(0.8 + 0.25 * pick(j, 5)), { detail: 2, a: j }); } },
  // plates of the crust thrown up against each other
  plates(k,q,y,s,i) {
    const a=pick(i,1)*TAU, n=3+floor(4*pick(i,2));
    for(let j=0;j<n;j++){
      const o=at(q,a,(j-n/2)*1.35*s,(pick(i,j,3)-.5)*1.1*s);
      const r=(.7+.7*pick(i,j,4))*s,m=5+(j%3),h=(.088+.076*pick(j,i))*s;
      // A long plate needs a shallower tilt to keep the lip below the knee.
      const t=min(.11+.24*pick(i,j,5),(.35-h)/(1.9*r))*(pick(j,i,6)<.75?1:-1);
      const O=Array.from({length:m},(_,e)=>{
        const g=(-e/m)*TAU+j,R=r*(.7+.45*pick(i,j,e+9));
        return [cos(g)*R*1.2,sin(g)*R];
      });
      const lift=(x,z)=>y+max(0,t)*r*.55+(x*-sin(a)+z*cos(a))*t;
      saltPlate(k,O.map(([x,z])=>[o[0]+x,lift(x,z)-.08-h,o[1]+z]),
        O.map(([x,z])=>[o[0]+x*.93,lift(x,z)+h,o[1]+z*.93]),
        crusted(.75+.3*pick(i,j,7)),{b:.03});
    }
  },
  // a heavy chain that was let go, half sunk
  chain(k, q, y, s, i) { const a = pick(i, 1) * TAU, L = 8 + 5 * pick(i, 2), P = Array.from({ length: 33 }, (_, j) => { const t = j / 32, u = (t - 0.5) * L, [x, z] = at(q, a, u, sin(t * 7.6 + i) * 1.1 + sin(t * 17 + i * 3) * 0.3); return [x, y + 0.02 + 0.07 * sin(t * 18 + i), z]; }), l = 0.42 * s; let d = 0, f = 0; for (let j = 0; j < 32; j++) { const A = P[j], B = P[j + 1], g = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], m = hypot(...g), u = g.map((v) => v / m); for (; d < m; d += l * 1.45, f++) k.link(mix3(A, B, d / m), u, f % 2 ? [0, 0.94, 0.34] : [-u[2] * 0.9, 0.4, u[0] * 0.9], l, l * 0.6, l * 0.17, shade(F('rust'), 0.55 + 0.4 * pick(f, i)), 6); d -= m; } },
  // the bottom of a boat, or a length of a ship's side, still with some of its timbers
  hulk(k, q, y, s, i) { KIND.frames(k, q, y, 2.1 * s, i); const o = at(q, pick(i, 1) * TAU, 2.5, 3); KIND.planks(k, o, y, 1.2, i + 5); },
  mast(k, q, y, s, i) { KIND.spar(k, q, y, 1.75 * s, i); const o = at(q, pick(i, 1) * TAU, -1, 1.6); KIND.planks(k, o, y, 1, i + 3); },
  pool(k, q, y, s, i) { saltPool(k, q[0], q[1], 2.5 * s, 1.55 * s, pick(i, 5) * 3, y + 0.03); },
};
// what, how much room it takes, and how far from the middle of the clear ground it has to be
const FLOOR = {
  salt: [['hulk', 5.5, 0.8], ['pool', 3.6, 0.3], ['mast', 5, 0.75], ['plates', 3, 0.25], ['chain', 4.5, 0.4], ['plates', 3, 0.3], ['pool', 3.6, 0.4], ['stones', 2.4, 0.5], ['planks', 2.4, 0.3], ['plates', 3, 0.3], ['casks', 2.4, 0.6], ['spar', 3.2, 0.5], ['pool', 3.6, 0.3], ['plates', 3, 0.3], ['planks', 2.4, 0.4], ['stones', 2.4, 0.4]],
  wood: [['hole', 3.2, 0.45], ['mast', 5, 0.75], ['drift', 3, 0.3], ['planks', 2.4, 0.35], ['hole', 3.2, 0.5], ['chain', 4.5, 0.4], ['drift', 3, 0.3], ['casks', 2.4, 0.6], ['planks', 2.4, 0.3], ['spar', 3.4, 0.55], ['hole', 3.2, 0.5], ['drift', 3, 0.4], ['gun', 2.4, 0.6], ['planks', 2.4, 0.4]],
  paved: [['drift', 3, 0.3], ['stones', 2.4, 0.5], ['mast', 5, 0.75], ['chain', 4.5, 0.4], ['drift', 3, 0.3], ['planks', 2.4, 0.35], ['stones', 2.4, 0.4], ['casks', 2.4, 0.6], ['drift', 3, 0.35], ['spar', 3.2, 0.5], ['stones', 2.4, 0.4]],
};
export function furnish(k, E, kind) {
  const p = k.part, { lay } = k.c; if (kind === 'rings' || p.bound < 20) return;
  const list = FLOOR[p.surface === 'wood' ? 'wood' : kind !== 'salt' && (k.masonry || kind === 'slate' || kind === 'dusted') ? 'paved' : 'salt'], open = (lay.items.get(p.id).clear ?? 0) / 2 || p.bound * 0.6, keep = reserved(k), put = k.rimPiles ?? [], n = round(max(5, min(22, (p.bound * p.bound) / 85)));
  for (let j = 0; j < n; j++) { const [what, r, off] = list[j % list.length]; for (let i = 0; i < 26; i++) {
    const s = 0.85 + 0.35 * pick(i, j, p.z), a = pick(i, j, p.x) * TAU, d = open * off + (p.bound - open * off) * pick(j, i, p.x) ** 0.9, q = at([p.x, p.z], a, d);
    const radius = max(r, reach[what] * s);
    if (keep(q, radius) || !inside(p.outline, q) || E.some(e => edge(e, q) < radius + 0.35)
      || put.some(([x, z, m]) => hypot(q[0] - x, q[1] - z) < m + radius)
      || k.c.laid.some(([x, z, m]) => hypot(q[0] - x, q[1] - z) < m + radius)
      || k.heavy.some(([x, z, h]) => hypot(q[0] - x, q[1] - z) < h + radius)) continue;
    put.push([...q,radius]);
    const big=r>=4.5&&what!=='chain';
    const foot=big?k.stand(q):footing(k,q,what,radius);
    (LAID[what]??KIND[what])(k,q,k.y+.02,s,j*7+round(p.x+p.z));
    foot?.();
    if(big)k.heavy.push([...q,1.5]);
    break;
  } }
}
const edge = ({ a, b }, q) => { const u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((q[0] - a[0]) * u + (q[1] - a[1]) * v) / (u * u + v * v || 1))); return hypot(q[0] - a[0] - u * t, q[1] - a[1] - v * t); };
const inside = (P, [x, z]) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on; } return on; };
// Where the ground steps, the crust has broken along the lip: a line of plates, each a little out of true
export function ledges(k) {
  const p=k.part, R=k.c.relief?.of(p);
  if (!R) return;
  const put=[], keep=reserved(k);
  let i=0;
  for (let x=p.x-p.bound; x<p.x+p.bound; x+=.7) for (let z=p.z-p.bound; z<p.z+p.bound; z+=.7) {
    const gx=R(x+.5,z)-R(x-.5,z), gz=R(x,z+.5)-R(x,z-.5), g=hypot(gx,gz);
    if (g<.34 || !inside(p.outline,[x,z]) || hypot(x-p.x,z-p.z)<4.4 || keep([x,z],2.4)
      || put.some(([u,v])=>hypot(u-x,v-z)<.7+1.1*pick(put.length,9))) continue;
    put.push([x,z]);
    if (pick(++i,5)<.16) continue;

    // Break across the slope. The uphill edge runs into the pan and
    // the downhill one lifts, each corner following the salt below it.
    const nx=gx/g, nz=gz/g, rise=d=>R(x+nx*d,z+nz*d);
    // If the step is still climbing, carry its break a little farther
    // up to the flatter shoulder so the plate can sit on that shelf.
    const grade=rise(.45)-rise(.05);
    const d=grade>.27 && rise(.85)-rise(.45)<grade ? .85 : .45;
    const q=[x+nx*d,z+nz*d];
    const r=.4+.8*pick(i,2)**1.6, n=5+i%4, lift=.08+.055*pick(i,3), tip=.04+.04*pick(i,4);
    const rim=Array.from({length:n},(_,j)=>{
      const a=-j/n*TAU+.3*pick(i,6), f=.62+.55*pick(i,j,7);
      const u=cos(a)*f*r*1.35, v=sin(a)*f*r*.72;
      return [u*nz+v*nx,v*nz-u*nx,lift-tip*sin(a)*f];
    });
    saltPlate(k,rim.map(([u,v])=>[q[0]+u*.94,k.y-.18,q[1]+v*.94]),
      rim.map(([u,v,h])=>[q[0]+u,k.y+h,q[1]+v]),
      crusted(.72+.32*pick(i,8)), {b:.026});
  }
}
// The sides of a way across the salt have broken off in slabs, some still on it and some gone over
export function brink(k, b) {
  if (b.surface !== 'stone' || b.rise || b.way === 'secret' || b.parts[0][2] !== 0) return; let i = 0;
  for (const e of [-1, 1]) for (let t = b.s0 + 1; t < b.s1 - 1; t += 0.7 + 1.5 * pick(i, b.L, 2)) { i++; if (pick(i, b.L, 3) < 0.12) continue;
    const r = 0.5 + 0.95 * pick(i, b.L, 4) ** 1.5, d = b.w + 0.1 + 0.45 * pick(i, 5), q = [b.A[0] + b.d[0] * t - b.d[1] * d * e, b.A[1] + b.d[1] * t + b.d[0] * d * e], m = 5 + (i % 3), tip = 0.06 + 0.22 * pick(i, 6), h = 0.08 + 0.1 * pick(i, 7), a = pick(i, 8) * TAU, ox = -b.d[1] * e, oz = b.d[0] * e, O = Array.from({ length: m }, (_, j) => { const w = (-j / m) * TAU + a, c = r * (0.65 + 0.5 * pick(i, j, 9)); return [cos(w) * c, sin(w) * c]; }), overhang=(u,v)=>Math.max(0,u*ox+v*oz);
    // Keep the lip low on the walk. The broken end dips towards the
    // sea. Let the vertices climb individually with the causeway.
    const Y=(u,v)=>Math.min(.13,h)-overhang(u,v)*tip;
    k.prism(O.map(([u, v]) => [q[0] + u * 0.88, Y(u, v) - 0.45, q[1] + v * 0.88]), O.map(([u, v]) => [q[0] + u, Y(u, v), q[1] + v]), crusted(0.7 + 0.32 * pick(i, 10)), { b: 0.035 }); }
}
void Ch;
