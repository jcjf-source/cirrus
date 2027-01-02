// What lies on the salt: lifted flakes of crust, rust that bled out of old iron, damp, wheel ruts, cobbles of the quay showing through, and shells. All of it is flat enough to fight on, and thickest at the rim
import { at, len, lerp } from '../../cathedral/blocks.js';
import { pick } from './bench.js';
import { INK } from './materials.js';
import { Ch, St, shade } from './parts.js';
import { drift } from './shore.js';

const { max, min, floor, round, sin, cos, sqrt, PI } = Math, TAU = PI * 2;
const LYING = {
  'salt-harbour': { rust: 6, damp: 4, cobble: 5, flake: 90 }, mooring: { rust: 7, damp: 3, cobble: 2, flake: 80 }, 'keep-it-dark': { rust: 5, damp: 4, cobble: 4, flake: 80 },
  'anchor-watch': { rust: 10, damp: 7, flake: 110 }, 'pearl-divers': { damp: 8, sand: 6, shell: 300, flake: 60 }, breakwater: { damp: 6, sand: 6, shell: 220, flake: 80 },
  'admiralty-pier': { rust: 4, damp: 4, flake: 60 }, citadel: { rust: 6, damp: 4, flake: 70 }, warrant: { damp: 8, blue: 7, flake: 90 }, 'three-signs': { rust: 3, damp: 5, cobble: 2, flake: 70 },
};
const INKS = { rust: [0.34, 0.13, 0.045], damp: [0.2, 0.19, 0.155], sand: [0.42, 0.34, 0.23], blue: [0.035, 0.06, 0.15] };
// a stain lying on the floor. n: which of the four in the picture
const NINE = Array.from({ length: 9 }, (_, i) => i / 8);
export const stain = (k, p, a, w, l, ink, n = 0, y = 0.03) => k.sheet(NINE.map((v) => NINE.map((u) => { const [x, z] = at(p, a, (u - 0.5) * w, (v - 0.5) * l); return [x, k.y + y, z]; })), ['stain', ink], { flip: false, uv: (i, j) => [(n + 0.01 + (j / 8) * 0.98) / 4, i / 8] });
const scallop = (k, p, a, s, c) => { const R = Array.from({ length: 4 }, (_, i) => { const r = i / 3; return Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - 0.5) * 2.5, q = s * (0.12 + 0.88 * r * (1 - 0.12 * t * t)), [x, z] = at(p, a, cos(t) * q, sin(t) * q); return [x, k.y + 0.02 + s * (0.3 * sin(r * 2.6) + (j % 2 ? 0.05 : 0) * r), z]; }); }); k.sheet(R, c, { both: true, tone: (u) => 0.75 + 0.35 * u }); };

// Give every broken edge a buried foot, including the high corner of
// a tilted plate. Only these vertices need the finer bend at a step.
export function saltPlate(k, low, high, ink, options) {
  const lot=k.lot(ink[0]), start=lot.n;
  const face=high.map(([x,y,z])=>[x,min(y,k.y+.18),z]);
  const foot=low.map(([x,y,z],i)=>[x,min(y,k.y-.09,face[i][1]-.06),z]);
  k.prism(foot,face,ink,options);
  const salt=lot.salt??=[];
  for(let i=start; i<lot.n; i++) {
    salt[i]=true;
    // Silt darkens the exposed seam under the fresh white bevel.
    const p=i*3, seam=(1-Math.abs(lot.N[p+1]))**2;
    lot.C[p]*=1-.16*seam;
    lot.C[p+1]*=1-.19*seam;
    lot.C[p+2]*=1-.21*seam;
  }
}

export function strew(k, E) {
  const what = LYING[k.c.lay.port?.slug], p = k.part; if (!what || !E.length) return;
  const T = E.map((e) => len(e.a, e.b)), L = T.reduce((a, b) => a + b, 0), size = min(1.3, L / 130), deep = min(17, p.bound * 0.55);
  // a place on the floor: i and s choose it, pow is how close it keeps to the edge
  const spot = (i, s, pow = 1.8, from = 0.7, wide = false) => { let d = pick(i, s, p.x) * L, e = 0; while (e < E.length - 1 && d > T[e]) d -= T[e++]; const q = lerp(E[e].a, E[e].b, d / T[e]), r = from + (deep - from) * pick(s, i, p.z) ** pow * (wide ? 1.35 : 1); return [q[0] + E[e].n.x * r, q[1] + E[e].n.y * r]; };
  const many = (n) => round((n ?? 0) * size);
  const covered = (q, m) => k.boardBeds?.some(([x,z,r]) => Math.hypot(q[0]-x,q[1]-z) < r + m)
    || k.inlays?.some(([x,z,r]) => Math.hypot(q[0]-x,q[1]-z) < r + 1.5*m)
    || k.c.laid.some(([x, z, r]) => Math.hypot(q[0] - x, q[1] - z) < r * 0.9 + m);
  for (const [name, w, n, pow] of [['damp', 7, 1, 1], ['sand', 8, 0, 1], ['blue', 6, 1, 1.2], ['rust', 3.6, 0, 1.6]]) for (let i = 0; i < many(what[name]); i++) { const q = spot(i, w, pow * 0.8, 1.6, true), s = w * (0.6 + 0.8 * pick(i, w)); if (covered(q, s * 0.4)) continue; stain(k, q, pick(i, 3) * TAU, s, s * (name === 'rust' ? 0.9 + 1.1 * pick(i, 4) : 0.55 + 0.4 * pick(i, 4)), INKS[name], n, 0.03 + 0.003 * (i % 5)); if (name === 'rust') { stain(k, at(q, pick(i, 3) * TAU, 0.5, 0.3), i, s * 0.45, s * 0.4, [0.22, 0.07, 0.025], 1, 0.048); if (pick(i, 9) < 0.6) k.tube(Array.from({ length: 13 }, (_, j) => { const t = (j / 12) * TAU, r = 0.24 + 0.1 * pick(i); return [q[0] + cos(t) * r, k.y + 0.05, q[1] + sin(t) * r * 1.3]; }), 0.055, ['iron', [0.24, 0.13, 0.085]], { n: 6, closed: false }); } }
  // the quay's own cobbles, where the wind keeps them clear
  for (let i = 0; i < many(what.cobble); i++) { const q = spot(i, 23, 1.3, 2.2), a = pick(i, 7) * PI, R = 1.5 + 1.7 * pick(i, 8); if (covered(q, R)) continue; stain(k, q, a, R * 2.5, R * 2.2, [0.19, 0.18, 0.15], 0, 0.026); for (let x = -R; x < R; x += 0.62) for (let z = -R; z < R; z += 0.44) { const g = pick(x + i, z), u = x + 0.31 * (round(z / 0.44) & 1); if (sqrt(u * u + z * z) > R * (0.6 + 0.5 * g)) continue; k.box(at(q, a, u + 0.05 * g, z), 0.54, 0.37, -0.05, 0.075 + 0.035 * g, shade(St(g < 0.5 ? 'wall' : 'stone'), 0.6 + 0.5 * pick(z, x)), a + 0.12 * (g - 0.5)); } }
  // the crust lifts in flakes, and they pile where people don't walk
  const onBank=(x,z)=>k.c.lay.shapeOf(x,z)===p;
  const seated=([x,z],d)=>onBank(x,z)&&onBank(x-d,z)&&onBank(x+d,z)&&onBank(x,z-d)&&onBank(x,z+d);
  for (let i=0; i<many(what.flake); i++) {
    const c=spot(floor(i/5),61,1.5,.8), a=pick(i,2)*TAU, d=1.7*pick(i,3);
    const r=.22+.85*pick(i,4)**2, n=5+i%3, h=.05+.07*pick(i,5), tilt=.09*(pick(i,6)-.4);
    // Let a tip overhang a cliff, but keep the middle of each chip
    // over its own bank, even at the corner of a quay.
    let q=at(c,a,d);
    if (covered(q,r)) continue;
    if (!seated(q,.4*r)) {
      q=[at(c,a,-d*.5), c, at(c,a+PI/2,d*.7), lerp(c,[p.x,p.z],.16)]
        .find(o=>seated(o,.4*r)&&!covered(o,r));
      if (!q) continue;
    }
    const rim=Array.from({length:n},(_,j)=>{
      const t=i-j/n*TAU, R=r*(.7+.5*pick(i,j));
      return [cos(t)*R*1.25,sin(t)*R];
    });
    saltPlate(k,rim.map(([x,z])=>[q[0]+x,k.y-.09,q[1]+z]),
      rim.map(([x,z])=>[q[0]+x*.9,k.y+h+x*tilt,q[1]+z*.9]),
      ['chalk',INK.salt.map((v,c)=>v*[1.42,1.32,1.16][c]*(.85+.25*pick(i,8)))],{b:.012});
  }
  for (let i = 0; i < many(what.shell); i++) { const c = spot(floor(i / 7), 71, 1.25, 0.9), q = at(c, pick(i, 2) * TAU, 2.4 * pick(i, 3)), s = 0.24 + 0.5 * pick(i, 4) ** 2; if (covered(q,s)) continue; scallop(k, q, i, s, pick(i, 5) < 0.2 ? shade(Ch('sand'), 0.8) : ['nacre', pick(i, 6) < 0.4 ? INK.pink : INK.pearl]); }
  // and the pan ends in a bank of broken salt, not in a line
  if (!k.masonry && k.y < 1.5) E.forEach((e, g) => { const l = T[g]; for (let d = 0.5, i = 0; d < l; d += 1.1 + 1.1 * pick(i, g, 3), i++) { const q = lerp(e.a, e.b, d / l), r = 0.55 + 1.15 * pick(i, g, 5) ** 1.5, o = [q[0] - e.n.x * r * 0.35, q[1] - e.n.y * r * 0.35]; k.lump([o[0], k.c.water - 0.35, o[1]], [r * 1.3, max(0.3, (k.y - k.c.water + 0.3) / 0.8), r], i + g * 7, pick(i, g) < 0.7 ? shade(Ch('salt'), 0.9) : shade(St('wall'), 0.75), { detail: 3, a: i, flat: 0.8, rough: 0.09, base: 0 }); } });
  void drift;
}
