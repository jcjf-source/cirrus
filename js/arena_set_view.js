// One static, faceted mesh per effect, with its own short-lived material.
// The timers that deal damage live in arena_set_combat, outside the FX pool.
import { apparition, fittings, watch } from './arena_view.js';
import { PETAL } from './fx.js';
import { along } from './arrow_paths.js';

const IVORY = 0xfff7dc, GOLD = 0xffce6a, BRASS = 0xbc752c, COPPER = 0xff9956;
const WINE = 0x681743, ROSE = 0xff9bc5, BLUE = 0x85ceff, JADE = 0x6ff5d1;
const TAU = 2 * Math.PI;
const unit = n => Math.max(0, Math.min(1, n));
const polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const forms = new Map();
function cast(shape) {
  if (!forms.has(shape)) {
    const q = fittings();
    shape(q);
    const geometry = q.build();
    geometry.userData.keep = true;
    forms.set(shape, geometry);
  }
  return apparition(forms.get(shape));
}

function battlements(q) {
  // Leave a gap between each pair of towers so the floor remains visible.
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    for (let j = -2; j <= 2; j++) {
      const b = a + j * .075;
      const h = !j ? .88 : j % 2 ? .39 : .64;
      const L = polar(b - .037, 1, 0), R = polar(b + .037, 1, 0);
      const l = polar(b - .042, 1, h), r = polar(b + .042, 1, h), tip = polar(b, .965, h + .11);
      q.triangle(L, R, r, 0x683816);
      q.triangle(l, L, r, BRASS);
      q.triangle(l, r, tip, GOLD);
      if (!j) q.triangle(l, r, polar(a, 1, 1.27), IVORY);
    }
  }
}

export function keepView(g, school, keep) {
  const mesh = cast(battlements);
  mesh.position.set(keep.x, .08, keep.z);
  watch(g.fx, mesh, 5, t => {
    if (g.p.arena !== school || school.keep !== keep) return false;
    const alpha = unit((1 - t) * 10);
    mesh.scale.set(keep.r, alpha * unit(t * 35), keep.r);
    mesh.material.opacity = .83 * alpha;
    g.fx.wall(keep.x, keep.z, t * 2, TAU, keep.r, .33, .43, BRASS, GOLD, .76 * alpha, .25, 1);
  });
}

function spear(q) {
  for (const s of [-1, 1]) {
    const edge = [s * .42, 0, -1.53], wing = [s * .24, 0, -1.89];
    for (const k of [-1, 1]) {
      const ridge = [0, k * .18, -1.49];
      q.triangle([0, 0, 0], ridge, edge, s === k ? IVORY : COPPER);
      q.triangle(edge, ridge, wing, BRASS);
      q.triangle([0, 0, -4], wing, ridge, s === k ? 0x553343 : 0xffb488);
    }
    q.triangle(edge, [s * .63, .01, -2], [s * .55, 0, -1.37], COPPER);
  }
}

export function loadedLance(g, school) {
  const mesh = cast(spear), expires = school.lanceUntil;
  watch(g.fx, mesh, 3, t => {
    if (g.p.arena !== school || school.lanceUntil !== expires) return false;
    const yaw = g.hero.face, p = along(along(g.p, yaw, 1.6), yaw + Math.PI / 2, .82);
    mesh.position.set(p.x, 1.28 + Math.sin(t * 12) * .1, p.z);
    mesh.rotation.y = yaw;
    mesh.scale.setScalar(.7 * unit(.2 + t * 23));
    mesh.material.opacity = .87 * unit((1 - t) * 7);
  });
}

export function flyingLance(g, from, f) {
  const mesh = cast(spear), mid = along(from, f, 5.5);
  g.fx.groove(mid.x, mid.z, f, 1.25, 11, 0x64212c, COPPER, 3, .65);
  watch(g.fx, mesh, .38, t => {
    const tip = along(from, f, 2 + 9 * (1 - (1 - t) ** 4));
    mesh.position.set(tip.x, .94, tip.z);
    mesh.rotation.set(0, f, t * 5, 'YXZ');
    mesh.scale.set(1.4, 1.4, 1.4 + t * .8);
    mesh.material.opacity = unit((1 - t) * 2);
  });
}

// Fold each rose petal along a high seam, with a darker cup underneath.
function flower(q) {
  for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) {
    const a = TAU * (i + k * .5) / 6, r = k ? .63 : 1;
    const tip = polar(a, r, .2 + .3 * k), centre = polar(a, r * .36, .16 + k * .14);
    for (const s of [-1, 1]) {
      const side = polar(a + s * .45, r * .77, .3 + k * .17);
      q.triangle([0, .16, 0], centre, side, WINE);
      q.triangle(centre, tip, side, s > 0 ? k ? IVORY : ROSE : k ? ROSE : 0xc04176);
    }
  }
}

export function roseView(g, school, e, bud) {
  const mesh = cast(flower);
  watch(g.fx, mesh, 4, t => {
    if (e.dead || g.p.arena !== school || school.roses.get(e) !== bud) return false;
    const y = (e.y || 0) + Math.min(3.4, (e.m?.h || 1.35) * (e.size || 1)) + .88;
    mesh.position.set(e.x, y + Math.sin(t * 13) * .06, e.z);
    mesh.rotation.set(.8, t * 3, 0);
    mesh.scale.setScalar((bud.double ? .77 : .56) * unit(t * 34 + .15));
    mesh.material.opacity = unit((1 - t) * 7);
    if (bud.double) g.fx.orb(e.x, y + .1, e.z, .72, t * 3, WINE, IVORY, .9, .52);
  });
}

export function petals(g, at, r, echo) {
  g.fx.scatter(PETAL, at.x, 1.25, at.z, echo ? 22 : 16, [ROSE, IVORY, WINE], 6,
    { r: .8, g: 5.5, up: .59, s0: .32, s1: .58, l0: .4, l1: .86 });
  const mesh = cast(flower);
  mesh.position.set(at.x, .15, at.z);
  watch(g.fx, mesh, .46, t => {
    mesh.rotation.y = (echo ? -1 : 1) * t;
    const size = r * (1 - (1 - t) ** 3);
    mesh.scale.set(size, 1.35, size);
    mesh.material.opacity = .85 * (1 - t);
  });
}

function braid(q) {
  for (let i = 0; i < 3; i++) {
    const thread = (k, edge) => {
      const phase = TAU * (i / 3 + k / 12);
      return [.51 * Math.sin(phase) + edge, .48 * Math.cos(phase), k / 4];
    };
    for (let k = 0; k < 36; k++) {
      const a = thread(k, -.056), b = thread(k, .056), c = thread(k + 1, -.056), d = thread(k + 1, .056);
      q.triangle(a, b, c, i ? ROSE : IVORY);
      q.triangle(c, d, b, i ? WINE : ROSE);
    }
  }
}

export function threadView(g, from, yaw, draw) {
  const mesh = cast(braid);
  mesh.position.set(from.x, .84, from.z);
  watch(g.fx, mesh, .38, t => {
    mesh.rotation.set(0, yaw, t * Math.PI, 'YXZ');
    const length = unit(t * 6 + .1) * (draw ? unit(1.27 - t) : 1);
    mesh.scale.set(1, 1, length);
    mesh.material.opacity = unit((1 - t) * 3);
    const tip = along(from, yaw, length * 9);
    g.fx.orb(tip.x, .84, tip.z, .49, t, WINE, IVORY);
  });
}

function crescent(q) {
  const edge = (i, r) => {
    const a = Math.PI * (i / 16 - .5);
    return [1.35 * Math.sin(a), .35 * Math.cos(a), r * Math.cos(a)];
  };
  for (let i = 0; i < 16; i++) {
    const a = edge(i, 1), b = edge(i, .47), c = edge(i + 1, 1), d = edge(i + 1, .47);
    q.triangle(a, b, c, IVORY);
    q.triangle(c, d, b, BLUE);
  }
}

export function moonView(g, school, at, f, r, paired) {
  for (const s of [-1, 1]) {
    const mesh = cast(crescent);
    watch(g.fx, mesh, .62, t => {
      if (g.p.arena !== school) return false;
      const travel = t * .62 / .35, pos = along(at, f, s * r * (1 - travel));
      mesh.position.set(pos.x, 1.1, pos.z);
      mesh.rotation.y = f + (s > 0 ? Math.PI : 0);
      mesh.scale.setScalar((paired ? 1.32 : 1) * unit(.1 + t * 11));
      mesh.material.opacity = unit((1 - t) * 4);
      if (paired && s > 0) g.fx.orb(at.x, 1.6, at.z, 1.62 * unit(travel), t, 0x100a27, BLUE, .16, mesh.material.opacity);
    });
  }
}

function lantern(q) {
  q.lozenge(0, .03, .33, .53, JADE, IVORY);
  q.lozenge(0, .81, .12, .23, BRASS, GOLD);
  for (let i = 0; i < 6; i++) {
    const b = i * TAU / 6;
    const a = polar(b, .4, .47), c = polar(b, .43, -.47), d = polar(b + TAU / 6, .4, .47);
    q.triangle(a, c, polar(b + .2, .4, .47), GOLD);
    q.triangle(a, d, [0, .8, 0], i % 2 ? 0x134850 : JADE);
    q.triangle(c, polar(b + TAU / 6, .43, -.47), [0, -.68, 0], 0x11635e);
  }
}

export function lanternView(g, school, lamp) {
  for (let i = 0; i < lamp.n; i++) {
    const mesh = cast(lantern);
    watch(g.fx, mesh, 2, t => {
      if (g.p.arena !== school || !school.lanterns.has(lamp)) return false;
      const a = i * Math.PI + lamp.until + t * TAU, p = along(lamp, a, 1.4);
      mesh.position.set(p.x, 1.75 + .25 * Math.cos(a * 2), p.z);
      mesh.rotation.y = -a;
      mesh.scale.setScalar(unit(.15 + t * 12));
      mesh.material.opacity = unit((1 - t) * 12);
      g.fx.orb(p.x, mesh.position.y, p.z, .82, t * 4, 0x155060, JADE, .95, .8);
      if (!i) g.fx.wall(lamp.x, lamp.z, a, TAU, lamp.r, .39, .53, 0x123949, JADE, .55, .25, 0);
    });
  }
}
