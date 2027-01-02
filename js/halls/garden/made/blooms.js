import { at } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { landmark } from '../../../landmarks.js';
import { propHere } from '../../../realmprops.js';
import { blade, leaflet, golden, rootBed, turn } from './leaves.js';

const { sin, cos, PI } = Math;
const chalk = 0xe7dbbf, bronze = 0xb88042, gold = 0xfcd58b;
function disc(k, p, y, r, n, coat, a = 0) {
  k.polygon(Array.from({length:n}, (_,i) => k.v(at(p,a-i*turn/n,r),y)), coat);
}

// Tinted throats, rolled shoulders and a second, more upright whorl. The
// larger plants have separate filaments carrying grains of golden pollen.
export function lily(k, p, y, r, c, n, phase) {
  const far = k.layer === 'surrounds', fine = !far && r > 1.28;
  const amber = (c >> 16) > (c & 255) + 32, seed = pick(...p, y);
  const throat = k.paint('bloom', amber ? 0xd76920 : 0x90579d);
  const rows = far ? 2 : fine ? 5 : 4;
  if (!far) for (let i = 0; i < 5; i++) {
    const a = phase + i * turn / 5;
    leaflet(k, k.v(p, y - .063*r), k.v(at(p, a, .69*r), y + .094*r),
      r*.52, k.paint('leaf', i%2 ? 0x365946 : 0x5f7c52), .045*r, true);
  }
  for (let ring = 0; ring < (far ? 1 : 2); ring++) {
    for (let j = 0; j < n; j++) {
      const a = phase + seed * turn + turn * (j + .5 * ring) / n;
      const size = r * (.83 + .18 * pick(seed, j, ring) + .13*seed);
      const shade = (ring ? .86 : .66) + .21 * pick(j, seed, ring);
      const colour = k.paint('bloom', c, shade);
      const h = size * (ring ? .72 : .38) * (.79 + .26*seed + .16*pick(j, ring, seed));
      const w = size * (ring ? .45 : .56), l = size * (ring ? .54 : .94);
      blade(k, at(p, a, .04 * r), a, y + ring * .04 * r, l, w, h, colour, {
        bow: size * (ring ? -.13 : .14), bulge:ring ? size*.11 : 0,
        cup:.82, curl:.51 * cos(j * 5.6 + phase), base:throat[1],
        lean:.15 * r * sin(j * golden + seed), rows, cols:fine ? 4 : 2,
      });
    }
  }
  const light = k.paint('glow', 0xffad31);
  const profile = [[.04,.13],[.17,.24],[.18,.31],[.084,.39]].map(([w, h]) => [w*r, h*r]);
  const sides = fine ? 12 : 6;
  k.lathe(p, y, profile, light, {n:sides});
  disc(k, p, y+.39*r, .084*r, sides, light);
  if (!fine) return;
  for (let j = 0; j < 9; j++) {
    const a = phase + j * turn / 9, q = at(p, a, (.18 + .06 * sin(j * golden)) * r);
    const top = y + r * (.54 + pick(j, seed) * .21);
    k.tube([k.v(p, y + r * .16), k.v(q, top)], .015 * r, k.paint('metal', gold), {n:4, cap:false});
    k.tube([k.v(q, top-.032*r), k.v(q, top+.068*r)], t=>r*(.041-.022*t), light, {n:5});
  }
  if (r > 2 || k.layer === 'light') k.lustre(p, y + .48*r, r * 1.36, amber ? gold : 0xedd4ff, .42);
}

// A split leaf with a fluted lip. The surface rises just above the water,
// including on the small scales of the specimen bowls.
export function pad(k, p, r, y, a, flower, giant = true) {
  const n = r > 3 ? 32 : giant && r > 2 ? 18 : 12;
  const seed = pick(...p, y), gap = giant ? .14 : .39;
  const height = y + .034;
  const [mat, colour] = k.paint('leaf', seed > .45 ? 0x678052 : 0x486657);
  const lot = k.lot(mat), centre = lot.v(k.v(p,height), [0,1,0], colour, .54, .5, .5);
  const lip = [];
  let prev;
  for (let j = 0; j <= n; j++) {
    const t = a + j * (turn - gap) / n, w = r * (.955 + .05 * pick(seed,j));
    const f = (s, h) => k.v(at(p, t, w*s), h + height);
    const low = f(1, .02 * r * (1 + sin(3*t)));
    const q = lot.v(low, [0,1,0], colour, j % 2 ? 1.16 : .89, .5+.49*cos(t-a), .5+.49*sin(t-a));
    if (j) lot.t(centre, q, prev);
    prev = q;
    if (giant) lip.push([low, f(1.025, r*(.12 + .018*sin(t*7)))]);
  }
  if (giant) {
    k.sheet(lip, k.paint('leaf', 0x896655), {uv:(i,j) => [i / n, j], tone:(_,v) => .61 + .76*v});
    if (flower) lily(k, at(p, a+.82, r*.57), y+.08, r*.38, flower, 7, a);
  }
}

function bud(k, p, a, y, r, c) {
  const q = at(p, a, r*.46);
  k.tube([k.v(p, y), k.v(q, y+r*.83)], r*.054, k.paint('bark', 0x4e7753), {n:5, cap:false});
  for (let i = 0; i < 5; i++) {
    const t = a + i*turn/5;
    blade(k, q, t, y+r*.8, r*.038, r*.38, r, k.paint('bloom', c), {
      bulge:.226*r, cup:.46, rows:5,
    });
  }
}

export function cutting(k, p, y, r, c, a) {
  const seed = pick(...p, a), base = k.paint('leaf', 0x214944);
  if (k.part.id === 'steam-vault' || k.part.id === 'seedling-step') y = rootBed(k,p,y,.81*r,a);
  for (let i = 0; i < 9; i++) {
    const t = a + golden*i;
    blade(k, p, t, y, r*(.93-.038*i), r*.37, r*(.24+.095*i), k.paint('leaf', i < 5 ? 0x477559 : 0x89a563), {
      base:base[1], bow:r*.27, curl:.51*sin(i+seed), lean:r*.12*cos(i+seed), cup:.47, rows:4,
    });
  }
  const q = at(p, a, r*.23);
  k.tube([k.v(p, y), k.v(at(p, a, .04*r, .067*r), y+.59*r), k.v(q, y+1.11*r)],
    t => r*(.074-.024*t), k.paint('bark', 0x557d54), {n:6});
  bud(k, at(p, a, 0, -.34*r), a-PI/2, y, .62*r, c);
  lily(k, q, y+1.09*r, .78*r, c, 6, a);
}

// The black-pool basin from the Two Shadows prop sheet. Six stone
// braces return over the bronze rim. The tall pair at High Water receive
// their own linked plant where the smaller basins carry a water lily.
export function basin(k, p, r, c, h, a, y) {
  const n = r > 4 ? 36 : 24, foot = k.paint('stone', chalk), band = k.paint('metal', bronze);
  const lathe = (profile, coat) => k.lathe(p, y, profile.map(([x, z]) => [x*r, z*h]), coat, {n, a});
  lathe([[.83,.32],[.84,.39],[.79,.44],[.78,.53],[.82,.71],[.94,.85],[.96,.87]], foot);
  lathe([[.813,.405],[.826,.433],[.8,.464]], band);
  lathe([[.937,.81],[.98,.835],[1,.92],[.995,1.02],[.971,1.074],[.94,1.08]], band);
  lathe([[.974,1.07],[.96,1.1],[.84,1.1],[.815,1.035],[.815,.93]], foot);
  for (let i = 0; i < 6; i++) {
    const t = a + (i+.5)*turn/6;
    const strip = [[.82,.34],[.84,.45],[.817,.54],[.87,.71],[.994,.84],[1,.966],[.97,1.087],[.83,1.09],[.811,.945]];
    const points = strip.map(([u,v]) => k.v(at(p,t,u*r), y+v*h));
    const thickness = Math.min(.025*r,.058*h);
    k.tube(points, thickness, foot, {n:6, wide:.049*r/thickness, face:[-sin(t),0,cos(t)]});
  }
  const level = y + .98 * h, seed = pick(...p, a), angle = a + seed*turn;
  disc(k,p,level,.818*r,n,k.paint('water', 0x193343),a);
  if (k.part.id === 'first-prong') {
    // Empty measuring pans at either side of the single planted bed.
    for (const u of [.21,.52,.77]) k.ring(p,r*u,.066,level,.032,k.paint('metal',gold),0,360,32);
    for (let j=0;j<12;j++) {
      const t=a+turn*j/12;
      k.bar(at(p,t,.57*r),at(p,t,.78*r),j%3?.057:.126,level,.041,band);
    }
    k.drum(p,.17,level,.48,k.paint('metal',gold),9,.061);
    return;
  }
  for (let i = 0; i < 8; i++) {
    const t = angle + i*turn/8;
    const q = at(p, t, (.53 + .096*pick(seed, i))*r);
    pad(k, q, r*(.103+.083*pick(i,seed)), level, t+PI, null, false);
  }
  if (h > 2) return;
  const q = at(p, angle, .15*r);
  lily(k, q, level + .018, .51*r, c, 7, angle);
  lily(k, at(p, angle, -.46*r, .18*r), level + .023, .244*r, c, 5, angle+.5);
  bud(k, at(p, angle, -.31*r, -.34*r), angle+.7, level, .14*r, c);
}

// The painted specimen has two freely moving heads and a shared base.
// Add its group after the room has been placed. With no texture bundle,
// grow the same two heads on the stem at the same world-space sockets.
export function twinBloom(k, p, a) {
  const h = 1.35, scale = 1.21;
  k.lathe(p, .71, [[1.59,0],[1.62,.094],[1.45,.21],[1.35,.36],[1.64,.46],[1.68,.64]],
    k.paint('stone', chalk), {n:36, flute:.036, lobes:12});
  k.lathe(p, .71, [[1.56,.43],[1.71,.47],[1.74,.58],[1.68,.65]], k.paint('metal', bronze), {n:36});
  disc(k,p,1.36,1.68,36,k.paint('metal', bronze));
  const {frame, landmarks, w} = k.c;
  const painted = propHere('gardenTwinSun') && w.lay.walking && w.anim;
  if (painted) {
    const [x, Y, z] = k.site(p, h), yaw = -a - (frame?.angle ?? 0);
    landmarks.push(world => landmark(world, 'gardenTwinSun', x, z, yaw, scale, Y));
  } else {
    for (let i = 0; i < 10; i++) blade(k, p, a+golden*i, h, 1.7, .69, .93+sin(i)*.44,
      k.paint('leaf', i%2 ? 0x779358 : 0x326452), {cols:4, bow:.58, cup:.44});
  }
  for (const [x, y, z, c] of [[-.82, 3.02, .3, 0xffbb56], [.86, 2.2, .62, 0xc898ff]]) {
    const q = at(p, a, x*scale, z*scale), top = h + y*scale;
    if (!painted) {
      k.tube([k.v(p,h), k.v(at(p,a,-x*.17,z*.2),h+.88), k.v(at(p,a,x*.21,z*.31),h+1.85),
        k.v(at(p,a,x*scale,z*.5),top-.51), k.v(q,top)], t=>.23-.11*t, k.paint('bark', 0x527950), {n:8});
      lily(k,q,top,1.32,c,x<0 ? 12 : 6,a);
    }
    k.lustre(q, top+.15, 2.79, c, .81);
  }
}
