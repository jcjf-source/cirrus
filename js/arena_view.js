// Paid casts own their clocks. Losing a mesh to a graphics reset cannot
// produce, cancel or advance a hit. Hero effects use gilt, plum and ivory
// to leave crimson for enemy warnings.
import * as T from './three.js';
import { bearing } from './arrow_paths.js';

const GOLD = 0xffd478, IVORY = 0xfff3ce, INK = 0x160f29, PEARL = 0xd6b7ff;
const TAU = Math.PI * 2;
const ease = x => Math.min(1, Math.max(0, x));

// FX draws once as it registers. A callback can retire its own entry
// when the spell ends, or when a new volley replaces it.
export function watch(fx, mesh, seconds, draw) {
  let token;
  token = fx.add(mesh, seconds, t => {
    if (draw(t) === false) fx.kill(token);
  });
}

// Join the faces into a single draw. The high spine gives each chased
// fitting two different facets even against the bright marble islands.
export function fittings() {
  const vertices = [], colours = [];
  const triangle = (a, b, c, hex) => {
    vertices.push(...a, ...b, ...c);
    const rgb = new T.Color(hex).toArray();
    colours.push(...rgb, ...rgb, ...rgb);
  };
  const lozenge = (x, y, w, h, dark, light, z = 0) => {
    for (const side of [1, -1]) {
      const ridge = [x, y, z + side * Math.min(.1, w * .8)];
      const a = [x, y - h, z], b = [x, y + h, z];
      for (const s of [1, -1]) {
        const edge = [x + w * s, y, z];
        triangle(a, ridge, edge, s === side ? light : dark);
        triangle(b, ridge, edge, s === side ? dark : light);
      }
    }
  };
  return { triangle, lozenge, build() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
    return geometry;
  } };
}

export function apparition(geometry) {
  const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true,
    fog: false, toneMapped: false, depthWrite: false });
  const mesh = new T.Mesh(geometry, material);
  mesh.renderOrder = 4;
  return mesh;
}

let steel;
function sword() {
  if (!steel) {
    const q = fittings();
    // Tip down. The bright bevels and forked guard read at phone scale.
    for (const s of [-1, 1]) {
      const shoulder = [s * .23, 1.97, 0], tip = [0, 0, 0], edge = [s * .17, .4, 0];
      q.triangle(tip, shoulder, edge, IVORY);
      for (const z of [-.075, .075]) {
        q.triangle(tip, shoulder, [0, 2.1, z], s * z > 0 ? 0x8057cb : 0x392655);
        q.triangle(tip, [0, 2.1, z], [s * .048, 1.5, z], PEARL);
      }
      q.triangle([0, 2.08, 0], [s * .74, 1.73, 0], [s * .41, 2.07, 0], GOLD);
      q.triangle([0, 1.9, 0], [s * .74, 1.73, 0], [0, 2.09, .09], 0xa683ff);
      q.lozenge(s * .55, 1.94, .058, .24, GOLD, IVORY);
    }
    q.lozenge(0, 2.29, .069, .42, 0x582e83, GOLD);
    q.lozenge(0, 2, .17, .25, 0x481d72, IVORY, .035);
    q.lozenge(0, 2.7, .125, .19, GOLD, IVORY);
    steel = q.build();
    steel.userData.keep = true;
  }
  return apparition(steel);
}

export function shadeBlade(g, shade, active) {
  const mesh = sword(), { fx } = g;
  fx.seal(shade.x, shade.z, 1.18, .55, PEARL);
  watch(fx, mesh, 4, t => {
    if (!active()) return false;
    mesh.position.set(shade.x, .2 + Math.sin(t * 14) * .1, shade.z);
    mesh.rotation.set(-.13, .32 + t * 2, .14);
    mesh.scale.setScalar(.96 * ease(.2 + t * 30));
    mesh.material.opacity = .88 * ease((1 - t) * 9);
    fx.mirror(shade.x, shade.z, .94, t * 4, INK, PEARL, .72);
  });
}

export function revealCuts(g, school, e, mark) {
  const fx = g.fx;
  watch(fx, null, 1e9, () => {
    if (g.p.arena !== school || e.dead || school.cuts.get(e) !== mark || mark.until <= g.time) {
      if (school.cuts.get(e) === mark) school.cuts.delete(e);
      return false;
    }
    // Three rose glints travel with the victim, above its shoulder line.
    const y = (e.y || 0) + Math.min(3.4, (e.m?.h || 1.35) * (e.size || 1)) + .21;
    for (let i = 0; i < mark.n; i++) {
      const x = e.x + (i - (mark.n - 1) / 2) * .38;
      fx.orb(x, y, e.z, .32, g.time % 60, 0x4f1032, mark.n === 3 ? IVORY : 0xff9cc7, .82);
    }
  });
}

export function showSeals(g, p, school) {
  const fx = g.fx;
  watch(fx, null, 1e9, () => {
    if (p !== g.p || p.arena !== school || !school.seals || school.until <= g.time) return false;
    for (let i = 0; i < school.seals; i++) {
      const a = g.time * 3 + i * Math.PI;
      fx.orb(p.x + Math.sin(a) * 1.28, 1.2, p.z + Math.cos(a) * 1.28, .48, g.time % 60, 0x652f18, GOLD);
      fx.wall(p.x, p.z, a, .95, 1.25, 1.16, .5, 0x57361b, GOLD, .65, .4, 1);
    }
  });
}

export function cutterView(g, bolt) {
  const { fx } = g;
  watch(fx, null, 2, () => {
    if (bolt.done || g.p.arena?.attempt !== bolt.attempt) return false;
    const { x, z } = bolt.pos, f = bearing(bolt.from, bolt.to);
    const phase = g.time % .24;
    fx.moonBlade(x, z, f, phase, bolt.turn ? GOLD : PEARL);
    fx.moonBlade(x, z, f + Math.PI, phase, IVORY);
    fx.orb(x, 1, z, .36, g.time % 60, INK, PEARL);
  });
}

export function retinueView(g, cast, seconds) {
  const group = new T.Group(), { fx, p } = g;
  for (let i = 0; i < cast.count; i++) group.add(sword());
  watch(fx, group, seconds, t => {
    if (p.dead || g.p !== p || p.arena?.attempt !== cast.attempt) return false;
    const radius = cast.r * .74;
    group.children.forEach((mesh, i) => {
      mesh.visible = i >= cast.spent;
      if (!mesh.visible) return;
      const a = i * TAU / cast.count + t * 7;
      mesh.position.set(p.x + Math.sin(a) * radius, .51 + .25 * Math.cos(a * 2), p.z + Math.cos(a) * radius);
      mesh.rotation.set(.23, a, .18, 'YXZ');
      mesh.scale.setScalar(ease(t * 18 + .01) * (i === cast.spent ? .94 : .69));
      mesh.material.opacity = i === cast.spent ? .94 : .55;
    });
  });
}

// A forked pennant with the same cut diamond as the shade's hilt.
// The cloth and its gilt stitching share a wave pinned at the mast.
export function plantStandard(g, banner, duration) {
  const { fx } = g, q = fittings();
  q.lozenge(0, 1.7, .074, 1.9, 0x512a17, GOLD);
  q.lozenge(0, 3.51, .172, .39, GOLD, IVORY);
  q.lozenge(0, 3.23, .29, .058, 0xb88e5e, GOLD);
  for (let i = 0; i < 14; i++) {
    const x = i * .11, w = x + .11;
    const edge = n => 1.93 + Math.max(0, n - 1) * 1.11;
    const A = [x, 3.18, 0], B = [w, 3.18, 0], C = [x, edge(x), 0], D = [w, edge(w), 0];
    const colour = i % 3 ? 0x27152c : 0x391d3b;
    q.triangle(A, B, C, colour);
    q.triangle(B, C, D, colour);
    for (const [a, b, dy] of [[A, B, -.055], [C, D, .055]]) {
      const c = [x, a[1] + dy, 0], d = [w, b[1] + dy, 0];
      q.triangle(a, b, c, GOLD);
      q.triangle(b, c, d, GOLD);
    }
  }
  for (const z of [-.06, .06]) {
    q.lozenge(.63, 2.56, .096, .47, GOLD, IVORY, z);
    q.lozenge(.63, 2.56, .39, .1, GOLD, IVORY, z);
  }
  const mesh = apparition(q.build()), positions = mesh.geometry.attributes.position;
  const original = positions.array.slice();
  mesh.position.set(banner.x, 0, banner.z);
  mesh.rotation.y = .28;
  watch(fx, mesh, duration, t => {
    if (g.p.standard !== banner || g.p.dead || !(g.p.roar > 0)) return false;
    mesh.scale.y = ease(.04 + t * 32);
    mesh.material.opacity = ease((1 - t) * 12);
    for (let k = 0; k < original.length; k += 3) {
      const x = original[k];
      if (x <= .09) continue;
      positions.array[k + 2] = original[k + 2] + x * .18 * Math.sin(5 * x - g.time * 5.5);
    }
    positions.needsUpdate = true;
    fx.wall(banner.x, banner.z, t * 2, TAU, banner.r, .27, .45, INK, GOLD, .8, .4, 1);
  });
}

export function choirView(g, choir, alive) {
  const { p, fx } = g;
  watch(fx, null, 1e9, () => {
    if (!alive()) return false;
    for (let k = 0; k < 3; k++) {
      const phase = g.time * .9 + k * TAU / 3;
      fx.wall(p.x, p.z, phase, TAU * .31, choir.r, .42 + Math.sin(phase * 4) * .1, .38,
        INK, IVORY, .63, .28, 1);
    }
  });
}

export function judgementView(g, mark, foe) {
  const { fx } = g;
  watch(fx, null, 5, () => {
    if (foe.dead || g.p.arena?.attempt.judgement !== mark || mark.until <= g.time) return false;
    const y = (foe.y || 0) + Math.min(3.4, (foe.m?.h || 1.35) * (foe.size || 1)) + .84;
    fx.orb(foe.x, y, foe.z, .47, g.time % 60, INK, GOLD, .85);
    for (let i = 0; i < 3; i++)
      fx.wall(foe.x, foe.z, g.time + i * TAU / 3, .9, foe.r + .3, .44, .4, INK, GOLD, .8, .65, 1);
  });
}
