// A leaf and a petal share a midrib. Across the blade the texture runs
// from 0 to 1, with the vein at .5. Each springing point is at v=0.
import { at } from '../../hours/kit.js';
import { add, sub, mix3, cross, unit, pick } from '../../sea/made/bench.js';

const { PI, sin, cos, abs, hypot } = Math;
export const turn = 2 * PI;
export const golden = PI * (3 - Math.sqrt(5));

// A curved centreline, with the margins rolled towards its normal.
// The stem deepens in colour as it disappears into the stock.
export function blade(k, p, a, y, l, w, h, coat, {
  bow = .18 * l, bulge = 0, cup = .21, curl = .1, lean = 0, base = coat[1], rows = 5, cols = 2,
} = {}) {
  const net = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, arc = sin(PI * t), r = w * (.015 + .485 * arc ** .72),
      slope = h + PI * bow * cos(PI * t), run = l + PI * bulge * cos(PI * t), inv = 1 / hypot(run, slope);
    const row = [];
    for (let j = 0; j <= cols; j++) {
      const u = 2 * j / cols - 1, lift = r * u * (cup * u + curl * (t * 2 - 1));
      const q = at(p, a, l * t + bulge * arc - slope * lift * inv, r * u + t * t * lean);
      row.push(k.v(q, y + h * t + bow * arc + run * lift * inv));
    }
    net.push(row);
  }
  k.sheet(net, coat, {
    flip: true, both: coat[0] === 'metal', uv: (i, j) => [j / cols, i / rows],
    tint: base === coat[1] ? undefined : t => mix3(base, coat[1], t),
    tone: (t, u) => (.53 + .6 * t ** .6) * (.96 + .12 * abs(2 * u - 1)),
  });
}

// A pinna on a fern may be seen in its hundreds. The small ones get two
// triangles, the broad ones have a raised ridge with its own pair of faces.
export function leaflet(k, from, to, width, [material, colour], arch = 0, full = false) {
  const lot = k.lot(material), long = sub(to, from), across = unit([-long[2], 0, long[0]]);
  const up = unit(cross(across, long)), waist = add(mix3(from, to, .44), up, arch);
  const v = (p, n, tint, u, t) => lot.v(p, n, colour, tint, u, t);
  const foot = v(from, unit(add(up, long, -.8)), .5, .5, 0);
  const tip = v(to, unit(add(up, long, .5)), 1.14, .5, 1);
  const edge = s => v(add(waist, across, s * width * .5), unit(add(up, across, s * .44)), .96, s > 0 ? 1 : 0, .44);
  const left = edge(-1), right = edge(1);
  if (full) {
    const centre = v(add(waist, up, .14 * width), up, 1.13, .5, .44);
    lot.t(foot, centre, left); lot.t(foot, right, centre);
    lot.t(left, centre, tip); lot.t(centre, right, tip);
  } else {
    lot.t(foot, right, left); lot.t(left, right, tip);
  }
}

export function leaf(k, p, a, y, l, w, h, c, shade, material = 'leaf') {
  const seed = pick(p[0], p[1], a), lean = (seed - .5) * w * .46, bow = .19*h;
  blade(k, p, a, y, l, w, h, k.paint(material, c), {
    base: k.paint(material, shade)[1], bow, curl: .46 * sin(a + seed), lean, rows: 7, cols: 4,
  });
  // Each beaten leaf in Graft Row is joined at the elbow of its white
  // stock, a metre below the blade. The petiole continues up the midrib.
  if (material === 'metal' && k.part.id === 'graft-row-e') {
    const vein = [k.v(at(p,a,0,-.64),y-1), k.v(at(p,a,-.14,-.28),y-.33)];
    for (let j = 0; j < 7; j++) {
      const t = j / 7;
      vein.push(k.v(at(p,a,l*t,lean*t*t), y+h*t+bow*sin(PI*t)));
    }
    k.tube(vein, t => .132 - .116*t, k.paint('metal', shade), {n:6});
  }
}

// A recessed planting pocket for the specimens set directly into stone.
// The bronze lip is only a little higher than the dark compost.
export function rootBed(k, p, y, r, a) {
  const rim = [[.87,0],[.92,.035],[.91,.12],[1,.18],[1,.23],[.86,.23],[.84,.17]];
  k.lathe(p, y, rim.map(([x,h]) => [x*r,h*r]), k.paint('metal', 0xb7844b), {n:18, a});
  const top = y + .19*r;
  const soil = Array.from({length:18}, (_,i) => k.v(at(p, a-i*turn/18, .869*r), top));
  k.polygon(soil, k.paint('stone', 0x49382b));
  for (let i = 0; i < 24; i++) {
    const b = a + i*golden, q = at(p, b, .47*r), d = b + .58*sin(i*5);
    const tip = k.v(at(q, d, (.46 + .14*pick(i,a))*r), top + (.27 + .17*(i%3))*r);
    leaflet(k, k.v(q,top), tip, .31*r, k.paint('leaf', i%3 ? 0x305845 : 0x78934d), .19*r, true);
  }
  return top;
}
