// The troughs cantilever out from the walks. High leaves can lean back
// over their rail. Keep everything near the ground on the planting side.
import { at, lerp } from '../../hours/kit.js';
import { add, cross, mix3, pick, sub, unit } from '../../sea/made/bench.js';
import { blade, leaflet, rootBed, turn, golden } from './leaves.js';

const { PI, sin, cos } = Math;
const jade = 0x285651, laurel = 0x41674e, young = 0x829855;
const cool = [0xdbbff2, 0x9786db, 0xefe3ff], warm = [0xffce73, 0xf5e6b8, 0xf8b67c];
const far = k => k.layer === 'surrounds';

// Palm leaflets leave a broad foot on the stem. They bend under their
// own weight and end in a split fringe against the light.
function feather(k, start, centre, end, tip, rise, side, [mat, colour]) {
  const lot = k.lot(mat), u = sub(end,start), v = sub(tip,centre);
  const up = unit(side < 0 ? cross(u,v) : cross(v,u));
  const put = (p,x,t) => lot.v(p, up, colour, .7 + .38*t, x, t);
  const left = mix3(centre, side < 0 ? start : end, .48);
  const right = mix3(centre, side < 0 ? end : start, .47);
  const bend = p => add(mix3(p,tip,.44), [0,1,0], rise);
  const a = put(left,0,0), b = put(right,1,0);
  const c = put(bend(left),0,.44), d = put(bend(right),1,.44);
  const t = put(tip,.5,1);
  lot.t(a,b,c); lot.t(b,d,c); lot.t(c,d,t);
}

// The two sides of a frond droop independently. Each feather grows out
// where the green spine turns, leaving slits of sky between the tips.
function frond(k, p, y, a, length, rise, drop, count, fern, ink, seed) {
  const line = [], spine = [], w = length * (fern ? .204 : .183), distant = far(k);
  for (let j = 0; j <= count; j++) {
    const t = j / count, q = at(p, a, length * t, .087 * length * sin(seed + 2) * t * t);
    const h = y + length * (rise * t - drop * t * t);
    const r = w * (distant && fern ? .81 : .59 - .48 * t) * (.34 + sin(t * PI));
    spine.push([k.v(at(q, a, 0, -r), h), k.v(q, h + r * .27), k.v(at(q, a, 0, r), h)]);
    line.push([q, h + r * .25]);
  }
  k.sheet(spine, ink, {flip:true, uv:(i, j) => [j / 2, i / count], tone:t => .5 + t * .65});
  if (distant && fern) return;
  for (let j = 1; j < count; j++) {
    const t = j / count, [q, h] = line[j];
    const out = w * (.38 + .92 * sin(t * PI)) * (1.18 - .35 * t);
    for (const sign of [-1, 1]) {
      const s = .83 + pick(seed, j, sign) * .33;
      const tip = at(q, a, out * (.62 + t * .67), sign * s * out);
      const end = h + (rise - 2 * drop * t) * out * .42 - out * (fern ? .21 : .74) * s;
      if (fern) leaflet(k, k.v(q, h), k.v(tip, end), length * (1.51 - .38 * t) / count, ink, out * .18);
      else feather(k, spine[j-1][1], spine[j][1], spine[j+1][1], k.v(tip,end), out*.23, sign, ink);
    }
  }
}

export function palm(k, p, h, a, n, y, c, bed = false) {
  if (bed) rootBed(k,p,y+.1,1.16,a);
  const seed = pick(...p, a), trunk = [], m = far(k) ? 4 : 16;
  for (let i = 0; i <= m; i++) {
    // Each pair of rings leaves the scar of a previous year's crown.
    const t = (i - (i % 2) * .32) / m, r = h * (.034 - .013 * t) * (i % 2 ? 1 : 1.18);
    const q = at(p, a, h * t * (.07 - .038 * t), .029 * h * sin(t * PI));
    trunk.push(Array.from({length:7}, (_, j) => k.v(at(q, turn * j / 7, r), y + h * .73 * t)));
  }
  k.sheet(trunk, k.paint('bark', 0x826447), {
    around:true, along:true, tone:t => Math.round(t * m) % 2 ? .74 : 1.14,
  });
  const crown = at(p, a, h * .032), top = y + .73 * h;
  const feathers = far(k) ? 5 : bed ? 12 : 8;
  for (let i = 0; i < n; i++) {
    const t = i / n, r = h * (.44 - .17 * t) * (.88 + .21 * pick(i, seed));
    const colour = i < 3 ? jade : i < 6 ? laurel : c;
    frond(k, crown, top, a + i * golden + .13 * sin(seed+i*4.7), r, .88 + .69 * t, 1.46 - .75 * t,
      feathers, false, k.paint('leaf', colour, .86 + .22 * pick(seed, i)), i + seed);
  }
}

export function fern(k, p, h, a, y, c) {
  const seed = pick(...p, a), high = h * .25;
  k.tube([k.v(p, y), k.v(p, y + high)], t => h * (.059 + .016 * t), k.paint('bark', 0x63503b), {n:6});
  for (let i = 0; i < 7; i++) {
    const t = i / 7, r = h * (.69 - .27 * t) * (.86 + .21 * pick(seed, i));
    frond(k, p, y + high, a + i * golden, r, 1.67 + .9 * t, 1.84 - .38 * t,
      far(k) ? 4 : 5, true, k.paint('leaf', i < 2 ? jade : i < 5 ? laurel : c), seed + i);
  }
}

export function banana(k, p, h, a, y) {
  const seed = pick(...p, a);
  k.tube([k.v(p, y), k.v(p, y + h * .35)], t => h * (.068 - .023 * t), k.paint('bark', laurel), {n:7});
  for (let j = 0; j < 7; j++) {
    const t = j / 6, colour = j < 3 ? jade : j < 5 ? 0x487456 : 0x799046;
    blade(k, p, a + j * golden, y + h * (.15 + .2 * t), h * (.48 - .34 * t),
      h * (.24 + .07 * pick(j, seed)), h * (.06 + t * .59), k.paint('leaf', colour), {
        bow: h * (.27 - .16 * t), cup: -.32, curl: .5 * sin(j + a),
        lean: h * (seed - .5) * .18, rows:far(k) ? 3 : 5, cols:far(k) ? 2 : 4,
      });
  }
  if (!far(k)) {
    // The next leaf is still furled, its two margins almost touching.
    blade(k, p, a+seed, y+.32*h, h*.056, h*.083, h*.52, k.paint('leaf', 0xa3ad58),
      {bulge:h*.037, cup:1.65, curl:.18, rows:4, cols:4});
  }
}

// Two short swags pass around the glasshouse beam, bringing the dark
// leaves forward where the flowering stems disappear into the iron.
function swag(k, p, a, y, l, seed) {
  for (const s of [-1,1]) {
    const path = [k.v(p,y)];
    for (let j = 1; j <= 7; j++) {
      const t = j/7, u = sin(t*PI), q = at(p,a,s*.43*t*l,s*l*(.19*u + .064*t));
      const h = y - l*(.065*t + .17*u), b = k.v(q,h);
      path.push(b);
      for (const e of [-1,1]) {
        const d = a + j*golden + e + seed, r = l*(.106 + .076*pick(j,seed,e));
        const tip = k.v(at(q,d,r), h + (.065*e - .056)*l);
        leaflet(k,b,tip,r*.69,k.paint('leaf', j%2 ? jade : laurel), .036*l,true);
      }
    }
    k.tube(path, t => (.014 - .011*t)*l, k.paint('bark', 0x364939), {n:4, cap:false});
  }
}

// A tapering spray of pea flowers. Longer strings are open at the top
// and end in a few tightly folded buds. Darker patches are all leaves.
export function sprays(k, p, y, l, a, c, green = false) {
  const seed = pick(...p, y);
  const small = l < 1.8 || far(k), count = small ? 3 : 5, n = small ? 6 : 12;
  const stem = k.paint('bark', 0x3a5745), ink = k.paint(green ? 'leaf' : 'bloom', c);
  if (!small && l > 2.3) swag(k,p,a,y,l,seed);
  for (let j = 0; j < count; j++) {
    const u = j / (count - 1) - .5, len = l * (.59 + .34 * pick(seed, j) - .26 * u * u);
    const [q, bend, end] = [0, .5, 1].map(t => at(p, a, l * (.76 * u + .038 * sin(5 * t + j)),
      .09 * l * cos(j * 2 + t * 3)));
    const top = y - (.03 + u * u * .32) * l;
    k.tube([k.v(p, y), k.v(q, top), k.v(bend, top - .5 * len), k.v(end, top - len)],
      t => l * (.019 - .015 * t), stem, {n:4, cap:false});
    for (let i = 0; i < 9; i++) {
      const tip = at(q, a + golden * i + j, l * (.14 + .11 * pick(j, i)));
      leaflet(k, k.v(q, top), k.v(tip, top + (.076 - .036 * i) * l), .122 * l,
        k.paint('leaf', i % 3 ? laurel : jade), l * .048, !small);
    }
    for (let i = 0; i < n; i++) {
      const t = i / n, h = top - len * t, r = l * (.086 - t * .063);
      const pt = t < .5 ? lerp(q, bend, t * 2) : lerp(bend, end, t * 2 - 1);
      const base = k.v(pt, h), turn = a + seed * PI + i * golden;
      for (let b = 0; b < 3; b++) {
        const tip = at(pt, turn + b * 2.09, r * (.81 + pick(j, b, i) * .5));
        leaflet(k, base, k.v(tip, h - .096 * len - r * .79), r * 1.29,
          i % 3 ? ink : k.paint(green ? 'leaf' : 'bloom', c, .64), .44 * r, !small && t < .68);
      }
    }
  }
}

function rosette(k, p, y, h, a, tall, palette) {
  const seed = pick(...p, a);
  for (let j = 0; j < 9; j++) {
    const colour = j < 4 ? jade : j < 7 ? laurel : young;
    const r = (.94 - .041 * j) * (tall ? .46 : .67);
    blade(k, p, j * golden + a, y, h * r, h * (tall ? .13 : .25),
      h * (.19 + .072 * j), k.paint('leaf', colour), {
        bow: .2 * h, cup: .38, rows: 3, lean: (seed - .5) * .16 * h,
      });
  }
  const stem = at(p, a, .14 * h), top = y + (.86 + .32 * seed) * h;
  k.tube([k.v(p, y + .3 * h), k.v(stem, top)], .024 * h, k.paint('bark', laurel), {n:4, cap:false});
  const petals = k.paint('bloom', palette[Math.floor(seed * palette.length)]);
  for (let j = 0; j < 6; j++) {
    const t = j * turn / 6 + a;
    blade(k, stem, t, top, h * (tall ? .16 : .32), h * .22,
      h * (tall ? .23 : .11), petals, {rows:3, cup:.54, bow:.034 * h});
  }
  k.tube([k.v(stem, top), k.v(stem, top + .14 * h)], .048 * h, k.paint('glow', 0xffce75), {n:5});
}

// Ivy tumbles over the coping. Its two ranks of leaves overlap down the
// stem, including along the ends seen in profile from a neighbouring walk.
function ivy(k, p, a, seed) {
  const h = .93 + seed * 2.38;
  const row = (q,y,r) => [k.v(at(q,a,0,-r),y), k.v(at(q,a,0,r),y)];
  const points = [row(p, .52, .057)];
  for (let j = 0; j < 6; j++) {
    const t = j / 5, x = .59 + .23 * sin(PI * t), z = .29 * sin(j + seed * turn);
    const q = at(p, a, x, z), y = .64 - h * t, r = .8 - .46 * t;
    const foot = k.v(q, y);
    points.push(row(q, y, .057 - .041 * t));
    for (const s of [-1, 1]) {
      const end = at(q, a, r * (.32 + .3 * pick(j, s)), r * s * (.54 + .45 * pick(j, seed, s)));
      leaflet(k, foot, k.v(end, y - .38 * r - .12 * h), r * .73,
        k.paint('leaf', (j + s) % 3 ? laurel : young), .35 * r);
    }
  }
  k.sheet(points, k.paint('leaf', jade), {uv:(i,j) => [j, i/6]});
}

export function plant(k, p, a, kind, i) {
  const seed = pick(...p, i), damp = k.folder === 'behind-the-veil';
  const palette = damp || seed > .34 ? cool : warm;
  const spot = (x, z = 0) => at(p, a, x, z);
  const y = .5;
  if (kind === 'palm') {
    palm(k, p, 12 + 4 * seed, a + i, 9, y, young);
    for (const s of [-1, 1]) fern(k, spot(s * 2, -.32), 3.2 + .84 * pick(s, seed), i + s, y, young);
  } else if (kind === 'banana') {
    for (const s of [-1, 1]) banana(k, spot(s * 1.52, -.68), 5.7 + s * (.45 + seed), a + i + s, y);
  } else if (kind === 'fern') {
    for (const x of [-2, 0, 2]) fern(k, spot(x, -.48), (x ? 3 : 4.2) + pick(x, seed), a + i + x, y,
      damp ? 0x689288 : young);
  } else {
    for (const x of [-2.1, 0, 2.1]) {
      const tall = kind === 'spike', radius = (tall ? 2.36 : 1.68) + pick(x, seed) * .67;
      rosette(k, spot(x, -.15), y, radius, i + a + x, tall, palette);
    }
  }
  // Two staggered rows of broad leaves. Even the lowest tier throws the
  // occasional flower up into the light.
  for (let j = 0; j < 11; j++) {
    const q = spot((j - 5) * .6, (j % 2 ? -.87 : .8) + .33 * (pick(seed, j) - .5));
    for (let i = 0; i < 7; i++) {
      const t = a + i * golden + j, r = .82 + .58 * pick(i, seed, j);
      const top = y + r * (.19 + .14 * (i % 4));
      leaflet(k, k.v(q, y), k.v(at(q, t, r), top), .61 * r,
        k.paint('leaf', i % 2 ? jade : laurel), .51 * r, i % 4 === 2);
    }
    if (j % 3 === 0) {
      const h = 1.58 + .76 * pick(j, seed), b = k.v(q, h);
      k.tube([k.v(q, y), b], .038, k.paint('bark', laurel), {n:3, cap:false});
      for (let i = 0; i < 6; i++) {
        leaflet(k, b, k.v(at(q, i * turn / 6, .46), h + .29), .38, k.paint('bloom', palette[(j / 3) % 3]), .08);
      }
    }
  }
  for (const s of [-1, 1]) {
    ivy(k, spot(s * 3), a + (s < 0 ? PI : 0), pick(seed, s));
    ivy(k, spot(1.76 * s, -1.12), a - PI / 2, pick(seed, s, 2));
  }
}
