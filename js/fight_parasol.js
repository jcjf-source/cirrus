import { T, clamp } from './gfx.js';
import { sfx } from './audio.js';
import { DROP, PETAL } from './fx.js';
import { direction, distance, offset, point } from './court_moves.js';
import { groundShadow } from './court_rules.js';
import { leaping } from './combat_timing.js';
import { land, sweep, boltOf } from './ruler_fx.js';
import { ease, effect, GOLD, SHADE } from './court_stage.js';

const V = new T.Vector3(), TAU = 2 * Math.PI;
function shadow(g, e) {
  const anchor = e.m.shadeAnchor ?? e.m.host?.j.lid;
  if (anchor) anchor.getWorldPosition(V);
  else V.set(e.x, 4.7, e.z); // the stand-in carries no canopy
  return groundShadow(V, g.sunAt);
}

function shade(m) {
  const { g, e, B, origin, target } = m;
  const r = e.m.shadeRadius ? e.m.shadeRadius * e.size : 0.68 * (5.25 / 2.6);
  const glide = 2.65, tremble = 0.95;
  const frame = () => {
    if (m.live() && (g.cam.aspect < 1 || (g.in.touch && innerHeight <= 520))) return g.ui.playFrame;
  };
  const spot = e.shade = { ...shadow(g, e), r, frame };
  e.notice = 'Follow the shade';
  m.cue('shade', glide);
  m.warn(glide);
  // Glide the canopy so its projected shadow crosses the player's last
  // position. Leave enough room at the boundary to escape the closing ribs.
  const aim = offset(B, direction(B, target), Math.min(B.r * 0.38, distance(B, target)));
  const end = { x: aim.x - (spot.x - origin.x), z: aim.z - (spot.z - origin.z) };
  const dir = direction(B, end), len = Math.min(B.r - e.r - 1, distance(B, end));
  const to = offset(B, dir, len);
  m.during(glide, (u) => {
    e.x = origin.x + (to.x - origin.x) * ease(u);
    e.z = origin.z + (to.z - origin.z) * ease(u);
  });
  m.mark('circle', B.x, B.z, { r: B.r, dur: glide, a: 0.6 });
  m.mark('circle', spot.x, spot.z, { r, dur: glide, c: SHADE, solid: 1, track(q) {
    Object.assign(spot, shadow(g, e));
    q.position.set(spot.x, 0.08, spot.z);
  } });
  m.at(glide, () => {
    // Freeze the last displayed shadow before signalling the opposite rule.
    g.blow(e, (x, z) => Math.hypot(x - spot.x, z - spot.z) > r, e.dmg * 1.25, 'boss', 'shade');
    // the sun comes down on everything that was not under her
    g.fx.crest(spot.x, spot.z, B.r, r, 1.5, 0xc98a2c, 0xfff0c4, { of: 1, dur: 0.45, lean: 0.3 });
    // no violet from here on: the shade is about to bite, and only the red may speak
    e.notice = 'Leave the shade';
    m.cue('tremble', 0.47, 'blow', true);
    m.at(0.47, () => m.wind('snap', tremble - 0.47, 0.93));
    sfx('ribs', 0.65, g.pan(e.x));
    m.mark('circle', spot.x, spot.z, { r, dur: tremble });
    for (let i = 0; i < 8; i++) m.mark('line', spot.x, spot.z,
      { yaw: i * TAU / 8, len: r, w: 0.12, dur: tremble, solid: 1 });
    m.at(tremble, () => {
      m.strike();
      g.blow(e, (x, z) => Math.hypot(x - spot.x, z - spot.z) <= r, e.dmg, 'boss', 'snap');
      // the ribs shut: eight blades from the rim to the middle, and a clap of dark
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + TAU / 16;
        g.fx.lance(spot.x + Math.sin(a) * r, spot.z + Math.cos(a) * r, a + Math.PI, r, 0.8, 0x4a0c1c, i % 2 ? 0xffe2a0 : 0xffa58a, { dur: 0.42, y: 0.7 });
      }
      g.fx.crest(spot.x, spot.z, r, 0.5, 2.6, 0x5e0f22, 0xffb48a, { dur: 0.42, lean: -0.5 });
      land(g, e, spot.x, spot.z, r * 0.8);
      g.fx.sparks(spot.x, 0.4, spot.z, 26, [GOLD, 0xffc9a8], 14);
      g.fx.scatter(PETAL, spot.x, 0.8, spot.z, 18, [0x2a0a12, 0x6b1024, 0xc23a3a], 8, { r: 1, g: 2 });
      g.shake(0.6);
      sfx('big');
      e.shade = null;
    });
  });
  m.end(glide + tremble + 0.72);
}

function thrust(m) {
  m.wind('thrust', 1.05, 1.55);
  m.line(m.e, offset(m.e, m.yaw, 15), 2.7, 1.05, 1.2);
  m.end(1.55);
}

function spin(m) {
  const count = m.two ? 5 : 3;
  m.wind('spin', 0.85, 0.9 + count * 0.41);
  m.mark('circle', m.e.x, m.e.z, { r: 2.5, dur: 0.85 });
  m.at(0.85, () => {
    m.strike();
    m.g.blow(m.e, (x, z) => Math.hypot(x - m.e.x, z - m.e.z) <= 2.5, m.e.dmg, 'boss', 'spin');
  });
  for (let i = 0; i < count; i++) m.at(0.85 + i * 0.41, () => {
    // Leave one spoke empty. The gap turns with the parasol.
    const yaw = m.yaw + 0.37 * i;
    for (let spoke = 1; spoke < 10; spoke++) {
      m.g.shoot(m.e.x, m.e.z, yaw + TAU * spoke / 10, 7, m.e.dmg * 0.63, 0.32, { telegraph: 'boss', move: 'sparks', look: boltOf(m.e) });
    }
    sweep(m.g, m.e, m.e, yaw, 3, TAU / 2 - 0.01);
    if (!i) m.g.fx.blast(m.e.x, m.e.z, 3.2, 0x5e0f22, 0xffd890);
    sfx('swing', 0.6, m.g.pan(m.e.x));
  });
  m.end(0.9 + count * 0.41);
}

function curtsey(m) {
  m.cue('curtsey', 0.58, 'blow', true);
  m.at(0.58, () => m.wind('sweep', 0.52, 1.1));
  m.fan(m.e, m.yaw, 6.8, 2.15, 1.1);
  m.end(1.75);
}

// Black filaments describe where the shade is crawling. Only the crimson
// endpoint grabs. A roll or leap breaks the pull without stealing input.
function tendril(m, from, to, side) {
  const { g, e, p } = m;
  const bend = offset({ x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 },
    direction(from, to) + Math.PI / 2, side * 2.6);
  const curve = new T.QuadraticBezierCurve3(...[from, bend, to].map((q) => new T.Vector3(q.x, 0.14, q.z)));
  const vein = new T.Mesh(new T.TubeGeometry(curve, 30, 0.14, 6, false),
    new T.MeshBasicMaterial({ color: 0x260e3e }));
  effect(m, vein, 1.92, (u) => {
    const end = Math.min(30, Math.floor(54 * u)), start = Math.max(0, Math.floor((u - 0.65) * 86));
    vein.geometry.setDrawRange(start * 36, (end - start) * 36);
  });
  m.pulse(to, 2.65, 1.15, 1, (hit) => {
    if (!hit) return;
    e.notice = 'Roll free';
    m.during(0.65, () => {
      if (p.dead || p.act?.id === 'dodge' || leaping(p) || distance(p, e) < 2) return false;
      const a = direction(p, e);
      p.vx = Math.sin(a) * 8;
      p.vz = Math.cos(a) * 8;
      g.fx.mote(p.x, 0.25, p.z, { k: DROP, c: 0x6b1024, s: 0.3, l: 0.45, vy: 1.5 });
    });
  });
}
function tendrils(m) {
  m.wind('tendrils', 1.15, m.two ? 2.8 : 2);
  m.e.notice = 'Watch the shadow';
  const from = shadow(m.g, m.e);
  tendril(m, from, m.target, 1);
  if (m.two) m.at(0.8, () => tendril(m, m.target, point(m.p), -1));
  m.end(m.two ? 2.8 : 2);
}

export const parasol = {
  death: 2,
  // On narrow screens the shadow can travel outside the view. The
  // camera aims between the hero and its target, so return the point
  // opposite the hero across the outline of all three. Allow for the
  // camera's lead while sprinting and two metres of margin on each side.
  focus(e, p) {
    const s = e.shade, frame = s?.frame();
    if (!frame || p.dead) return;
    const left = Math.min(e.x - e.r, s.x - s.r, p.x - 0.6);
    const right = Math.max(e.x + e.r, s.x + s.r, p.x + 0.6);
    // A landscape pad reserves one side of the view. Shift away from
    // it and make room for the whole disc, even with mirrored controls.
    const pad = 1 - frame.left - frame.right;
    const span = (right - left + 4) / Math.max(0.5, 1 - 2 * Math.abs(pad));
    return { x: left + right - p.x - p.mx * 0.25 + pad * span, z: (e.z + s.z) / 2, span };
  },
  turn(m, n) {
    const moves = m.two ? [shade, tendrils, spin, shade, curtsey, thrust] : [shade, thrust, spin, shade, curtsey, tendrils];
    moves[n % moves.length](m);
  },
  animate(e, { move, progress: u }) {
    const root = e.m.root;
    if (move === 'spin') root.rotation.y += TAU * 2 * ease(u);
    if (move === 'curtsey') root.rotation.x += 0.36 * Math.sin(u * Math.PI);
    if (move === 'tremble') root.rotation.z += Math.sin(60 * u) * 0.034 * u;
    if (move === 'death' && !e.rigged) {
      const t = ease(clamp((u - 0.2) / 0.8, 0, 1));
      root.scale.y *= 1 - 0.97 * t;
      root.scale.x *= 1 + 0.23 * t;
      root.scale.z *= 1 + 0.23 * t;
    }
  },
};
