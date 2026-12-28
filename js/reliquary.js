// The Rose Window Reliquary, after concept-art/zones/zone_03_rose_window_reliquary.png: black stone and tarnished gold under a violet
// sky, chapels broken open round windows that still burn, and lilac trees rooted in the walls. Raised by js/halcyon.js, like the Cloister.
import { T, TAU, lerp, noise, pbr, relief, rng, cyl, cone, box, tor } from './gfx.js';
import { Kit, place, lathe, model, seeThrough } from './props.js';
import { cherryTree, elderBloom, LILAC } from './cherry.js';
import { stand, standHere } from './stands.js';
import { onCrossing } from './footprint.js';
import { H, HOLLOW, GOLD, IRON, FLAME, GW, balustrade, bent, fallenPetals, frieze, once, pier } from './halcyon.js';
import { altar, censer, crook, curve, lancet, pierced, pinnacle, spill } from './gothic.js';

const PETAL = [0xc9a2d2, 0x8f6c9c],
  ROSE = 0xff5a4a, // the light that comes through the glass
  flat = (dx, dz) => Math.atan2(-dz, dx);

/* ---------- the glass ---------- */
// One window, painted once: a rose over four lancets. It serves for the glass itself and for the light it throws on the floor
let glass;
const GW0 = 512,
  GH0 = 1024;
function window_() {
  if (glass) return glass;
  const c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(303),
    cx = GW0 / 2,
    cy = 330,
    r0 = 218;
  c.width = GW0;
  c.height = GH0;
  x.fillStyle = '#7c1530';
  x.fillRect(0, 0, GW0, GH0);
  const HEAT = ['#fff0b8', '#ffd070', '#ff9a4a', '#ff5a48', '#e8304e', '#c01c4c', '#8e1650'],
    tone = (k) => HEAT[Math.max(0, Math.min(6, Math.round(k * 6 + R(-1, 1))))];
  // a thousand splinters, hottest behind the heart of the rose and along the foot of the lancets
  const q = 30,
    P = [];
  for (let j = 0; j <= GH0 / q + 1; j++) for (let i = 0; i <= GW0 / q + 1; i++) P.push([i * q + R(-12, 12), j * q + R(-12, 12)]);
  const w = Math.floor(GW0 / q + 1) + 1;
  for (let j = 0; j < GH0 / q; j++)
    for (let i = 0; i < GW0 / q; i++) {
      const [a, b, d, e] = [P[j * w + i], P[j * w + i + 1], P[(j + 1) * w + i], P[(j + 1) * w + i + 1]];
      if (!a || !b || !d || !e) continue;
      for (const t of [[a, b, d], [b, e, d]]) {
        const X = (t[0][0] + t[1][0] + t[2][0]) / 3,
          Y = (t[0][1] + t[1][1] + t[2][1]) / 3,
          u = Math.hypot(X - cx, Y - cy) / r0,
          k = Y < cy + r0 + 10 && u < 1.05 ? u * 0.82 + 0.05 : 0.3 + 0.5 * noise(X * 0.012 + 4, Y * 0.006) + 0.12 * Math.abs(X - cx) / cx;
        x.fillStyle = tone(k);
        x.strokeStyle = 'rgba(60,8,24,.75)';
        x.lineWidth = 2;
        x.beginPath();
        t.forEach((p, n) => (n ? x.lineTo(...p) : x.moveTo(...p)));
        x.closePath();
        x.fill();
        x.stroke();
      }
    }
  // the stone that holds it: drawn dark and wide, then a paler ridge down the middle of every bar
  const bars = (f) => {
      for (const [k, col] of [
        [1, '#0d090e'],
        [0.4, '#2c2430'],
      ]) {
        x.strokeStyle = col;
        f(k);
      }
    },
    ring = (X, Y, r, l, k) => {
      x.lineWidth = l * k;
      x.beginPath();
      x.arc(X, Y, r, 0, TAU);
      x.stroke();
    },
    path = (p, l, k) => {
      x.lineWidth = l * k;
      x.beginPath();
      p.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v)));
      x.stroke();
    };
  x.lineCap = x.lineJoin = 'round';
  // what lies between the rose and the frame
  for (const [X, Y, r] of [[92, 590, 34], [420, 590, 34], [256, 66, 36], [66, 128, 26], [446, 128, 26]]) {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = tone(0.45);
      x.beginPath();
      x.arc(X + Math.cos((i / 4) * TAU) * r * 0.45, Y + Math.sin((i / 4) * TAU) * r * 0.45, r * 0.46, 0, TAU);
      x.fill();
    }
    bars((k) => ring(X, Y, r, 13, k));
  }
  bars((k) => {
    ring(cx, cy, r0, 24, k);
    ring(cx, cy, r0 * 0.66, 11, k);
    ring(cx, cy, r0 * 0.25, 13, k);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        b = a + TAU / 32;
      path([[cx + Math.cos(a) * r0 * 0.25, cy + Math.sin(a) * r0 * 0.25], [cx + Math.cos(a) * r0 * 0.66, cy + Math.sin(a) * r0 * 0.66]], 8, k);
      // petals: a round head to every light
      ring(cx + Math.cos(b) * r0 * 0.565, cy + Math.sin(b) * r0 * 0.565, r0 * 0.095, 6, k);
    }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * TAU;
      ring(cx + Math.cos(a) * r0 * 0.825, cy + Math.sin(a) * r0 * 0.825, r0 * 0.155, 9, k);
    }
    for (let i = 0; i < 6; i++) ring(cx + Math.cos((i / 6) * TAU) * r0 * 0.12, cy + Math.sin((i / 6) * TAU) * r0 * 0.12, r0 * 0.085, 5, k);
    const n = 4,
      s = GW0 / n;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * s,
        f = i === 0 || i === n - 1 ? 650 : 596;
      path([[m - s / 2, GH0], [m - s / 2, f + 70], ...curve(s / 2, -(f + 70), 92, 7).map(([a, b]) => [m + a, -b]), [m + s / 2, GH0]], 17, k);
      ring(m, f + 74, 25, 8, k);
      path([[m, f + 108], [m, GH0]], 6, k);
      for (let y = 790; y < GH0; y += 96) path([[m - s / 2, y], [m + s / 2, y]], 5, k);
    }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return (glass = t);
}
let pane, cast;
const paneMat = () =>
  (pane ??= (() => {
    const m = new T.MeshBasicMaterial({ map: window_(), side: T.DoubleSide });
    m.color.setRGB(1.9, 1.75, 1.7);
    // it too must let the hero be seen behind it
    m.onBeforeCompile = (s) => {
      seeThrough(s);
      s.vertexShader = 'varying vec3 vViewPosition;\n' + s.vertexShader.replace('#include <fog_vertex>', 'vViewPosition=-mvPosition.xyz;\n#include <fog_vertex>');
      s.fragmentShader = 'varying vec3 vViewPosition;\n' + s.fragmentShader;
    };
    m.customProgramCacheKey = () => 'pane';
    return m;
  })());
// the same picture again, blurred, lying on the floor
const castMat = () =>
  (cast ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    blending: T.AdditiveBlending,
    uniforms: { m: { value: window_() } },
    vertexShader: 'attribute vec3 q; varying vec3 k; varying vec3 w; void main(){ k=q; w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 k; varying vec3 w; uniform sampler2D m; void main(){ vec2 u=k.xy/k.z; vec3 c=texture2D(m,u,1.6).rgb*.65+texture2D(m,u,4.).rgb*.35;
      float e=smoothstep(0.,.1,u.x)*smoothstep(1.,.9,u.x)*smoothstep(1.02,.75,u.y+abs(u.x-.5)*.5)*smoothstep(0.,.1,u.y); float g=.72+.28*sin(w.x*2.1+sin(w.z*1.7)*1.4)*sin(w.z*1.9);
      gl_FragColor=vec4(c*mix(c,vec3(1.),.3)*e*g*.95,1.); }`,
  }));

/* ---------- the floor ---------- */
// here and there a flag of black marble with white veins
function slab(x, R, X, Y, W, Q) {
  if (R() > 0.07) return false;
  x.fillStyle = '#25232a';
  x.fillRect(X, Y, W, Q);
  veins(x, R, X, Y, W, Q, 5);
  return true;
}
function veins(x, R, X, Y, W, Q, n) {
  for (let i = 0; i < n; i++) {
    let a = X + R(W),
      b = Y + R(Q),
      d = R(TAU);
    x.strokeStyle = `rgba(206,200,214,${R(0.18, 0.6)})`;
    x.lineWidth = R(0.8, 2.6);
    x.beginPath();
    x.moveTo(a, b);
    for (let k = 0; k < 9; k++) x.lineTo((a += Math.cos((d += R(-0.8, 0.8))) * 30), (b += Math.sin(d) * 30));
    x.stroke();
  }
}
// what is laid into the middle of an island: an eight-sided frame of gold, four fields of black marble, a flower of scrolls
let inlay;
function inlayMat() {
  if (inlay) return inlay;
  const S = 1024,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(12),
    oct = (r) => Array.from({ length: 9 }, (_, i) => [Math.cos(((i + 0.5) / 8) * TAU) * r, Math.sin(((i + 0.5) / 8) * TAU) * r]),
    trace = (p) => p.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v))),
    gild = (f, w) => {
      for (const [k, grow, col] of [...HOLLOW, ...GOLD]) {
        x.strokeStyle = col;
        x.lineWidth = Math.max(0.8, w * k + grow * 0.6);
        x.beginPath();
        f();
        x.stroke();
      }
    };
  c.width = c.height = S;
  x.translate(S / 2, S / 2);
  x.lineJoin = x.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    x.save();
    x.rotate((i / 4) * TAU + TAU / 8);
    const f = [[110, -88], [300, -170], [392, -62], [392, 62], [300, 170], [110, 88]];
    x.save();
    x.beginPath();
    trace(f);
    x.closePath();
    x.clip();
    x.fillStyle = '#2b2a31';
    x.fillRect(90, -190, 320, 380);
    // polished by knees, then broken into plates
    for (let k = 0; k < 40; k++) {
      x.fillStyle = R() < 0.5 ? 'rgba(14,13,18,.22)' : 'rgba(96,92,108,.14)';
      x.beginPath();
      x.ellipse(R(100, 390), R(-170, 170), R(20, 80), R(12, 40), R(3), 0, TAU);
      x.fill();
    }
    veins(x, R, 100, -180, 300, 360, 26);
    // a corner of it gone
    x.fillStyle = '#4a464e';
    for (let k = 0; k < 9; k++) {
      x.beginPath();
      const a = R(110, 390),
        b = (R() < 0.5 ? -1 : 1) * R(60, 170);
      for (let n = 0; n < 5; n++) x.lineTo(a + Math.cos(n * 1.26) * R(14, 38), b + Math.sin(n * 1.26) * R(12, 30));
      x.fill();
    }
    x.restore();
    gild(() => trace([...f, f[0]]), 6);
    x.restore();
  }
  gild(() => trace(oct(486)), 13);
  gild(() => trace(oct(456)), 4.5);
  for (let i = 0; i < 4; i++) {
    x.save();
    x.rotate((i / 4) * TAU);
    for (const d of [-1, 1]) {
      gild(() => {
        x.moveTo(0, -96);
        x.quadraticCurveTo(d * 56, -92, d * 34, -46);
        x.quadraticCurveTo(d * 20, -22, 0, -28);
      }, 5);
      gild(() => {
        for (let k = 0; k <= 16; k++) {
          const t = k / 16,
            q = 26 * (1 - t * 0.8),
            a = (d > 0 ? Math.PI : 0) + d * t * 7;
          k ? x.lineTo(d * 30 + Math.cos(a) * q, -330 + Math.sin(a) * q) : x.moveTo(d * 30 + Math.cos(a) * q, -330 + Math.sin(a) * q);
        }
        x.moveTo(0, -410);
        x.quadraticCurveTo(d * 30, -370, d * 6, -330);
        x.quadraticCurveTo(d * 4, -300, 0, -270);
      }, 4.5);
    }
    x.restore();
  }
  gild(() => x.arc(0, 0, 15, 0, TAU), 5);
  // most of it has been walked over for a long time: gold prised out, stone worn through
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 46; i++) {
    const a = R(TAU),
      d = R(120, 500);
    x.fillStyle = `rgba(0,0,0,${R(0.35, 1)})`;
    x.beginPath();
    for (let n = 0; n < 7; n++) x.lineTo(Math.cos(a) * d + Math.cos(n * 0.9) * R(8, 30), Math.sin(a) * d + Math.sin(n * 0.9) * R(8, 30));
    x.fill();
  }
  for (let i = 0; i < 9; i++) {
    let a = R(-480, 480),
      b = R(-480, 480),
      d = R(TAU);
    x.lineWidth = R(2, 5);
    x.strokeStyle = '#000';
    x.beginPath();
    x.moveTo(a, b);
    for (let n = 0; n < 9; n++) x.lineTo((a += Math.cos((d += R(-0.7, 0.7))) * 42), (b += Math.sin(d) * 42));
    x.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return (inlay = pbr({ map: t, normalMap: relief(c, 0.8, S, S), transparent: true, depthWrite: false, vertexColors: false }, 'inlay'));
}

/* ---------- what stands on it ---------- */
// a gilded house for a small saint
function shrine(S, x, y, z, ry, s = 1) {
  S.put(
    once('shrine' + standHere('saint'), (K) => {
      K.add(box(1.3, 0.2, 1.0), H.stone, { p: [0, 0.1, 0] })
        .add(box(1.12, 0.62, 0.86), H.gold, { p: [0, 0.5, 0] })
        .add(box(0.86, 0.42, 0.9), H.stone, { p: [0, 0.5, 0] })
        .add(tor(0.13, 0.03, 10), H.gold, { p: [0, 0.5, 0.46] })
        .add(box(1.24, 0.1, 0.98), H.gold, { p: [0, 0.86, 0] })
        .add(box(1.0, 1.7, 0.12), H.hollow, { p: [0, 1.75, -0.34] })
        .stand('saint', place(0, 0.9, -0.06, 0, 0.56));
      for (const q of [-1, 1]) {
        for (const d of [-0.36, 0.36]) K.add(cyl(0.055, 0.065, 1.4, 7), H.gold, { p: [q * 0.5, 1.6, d] }).add(cone(0.09, 0.62, 4), H.gold, { p: [q * 0.5, 2.78, d], r: [0, Math.PI / 4, 0] });
        K.add(box(0.94, 0.09, 0.98), H.gold, { p: [q * 0.29, 2.86, 0], r: [0, 0, -q * 1.02] });
      }
      bent(K, curve(0.42, 2.1, 0.62, 5).map(([a, b]) => [a, b, 0.4]), 0.05, H.gold, 12);
      K.add(new T.ConeGeometry(0.1, 0.62, 6), H.gold, { p: [0, 3.5, 0] }).add(tor(0.1, 0.03, 8), H.gold, { p: [0, 2.95, 0.45] });
    }),
    place(x, y, z, ry, s),
  );
}
// a gilt bowl of fire on a dark foot
function firebowl(w, p, S, x, z, s = 1, y = 0) {
  S.put(
    once('firebowl', (K) =>
      K.add(box(0.62, 0.16, 0.62), H.stone, { p: [0, 0.08, 0] })
        .add(lathe([[0.24, 0], [0.14, 0.14], [0.17, 0.5], [0.13, 0.62], [0.3, 0.74], [0.42, 0.98], [0.4, 1.02], [0.3, 0.92], [0, 0.88]], 10), H.gold, { p: [0, 0.16, 0] })
        .add(tor(0.41, 0.035, 14), H.gold, { p: [0, 1.17, 0], r: [Math.PI / 2, 0, 0] })
        .add(cyl(0.17, 0.2, 0.3, 10), H.stone, { p: [0, 0.5, 0] }),
    ),
    place(x, y, z, 0, s),
  );
  w.fire(p.x + x, y + 0.98 * s, p.z + z, 0.85 * s);
  w.halos.push([p.x + x, y + 1.5 * s, p.z + z, 1.9 * s]);
}
// a lilac tree with its roots over the edge
function lilac(w, p, S, R, x, z, s, old) {
  const here = old && standHere('elder');
  if (old) {
    const turn = R(TAU);
    let m = place(x, 0, z, turn, s);
    if (here) {
      // it is broader than the rest, and its shrine looks inland
      const t = stand('elder'),
        b = Math.atan2(-x, -z);
      s *= 0.76;
      m = place(x, 0, z, b, s);
      t.position.set(p.x + x, 0, p.z + z);
      t.rotation.y = b;
      t.scale.setScalar(s);
      w.g.add(t);
    } else S.put(model('elder'), m);
    elderBloom(w.bloom, R, m, LILAC);
  } else cherryTree(S, w.bloom, R, x, 0, z, s, LILAC);
  for (let i = 0; i < 7 && !here; i++) {
    const a = (i / 7) * TAU + R(0.6),
      l = s * R(0.7, 1.5),
      f = (d, y, o) => [x + Math.sin(a + o) * d, y, z + Math.cos(a + o) * d];
    bent(S, [f(0.1 * s, 0.42 * s, 0), f(l * 0.45, 0.13, 0.15), f(l * 0.8, 0.05, -0.12), f(l * 1.1, -0.06, 0.1)], 0.055 * s, [0x1c1418, 0x4e3c3c], 6);
  }
  fallenPetals(S, R, x, 0, z, 2.6 * s, old ? 110 : 60, PETAL);
}
// The window, w wide in the opening, in a gable between two buttresses. K: stone; g: glass, as [shape, matrix]
function rose(K, panes, m, w, k = 1) {
  const spring = 3.0 * k,
    rise = 2.5 * k,
    y0 = 0.95,
    W = 2 * w + 1.5,
    top = (spring + rise) * 1.18 + 0.35;
  pierced(K, W, top, { w, y0, spring, rise, d: 0.95, top: [[-1, 0.66], [-0.82, 0.66], [-0.34, 0.9], [0, 1], [0.34, 0.9], [0.82, 0.66], [1, 0.66]] });
  // gold up both slopes of the gable, with leaves on it, and a second gold line inside the arch
  for (const q of [-1, 1]) {
    const a = [q * W * 0.42, top * 0.665, 0.5],
      b = [0, top + 0.04, 0.5];
    bent(K, [a, [lerp(a[0], 0, 0.55), lerp(a[1], b[1], 0.68), 0.5], b], 0.075, H.gold, 6);
    for (let i = 1; i < 6; i++) K.add(new T.OctahedronGeometry(0.13), H.gold, { p: [lerp(a[0], b[0], i / 6), lerp(a[1], b[1], (i / 6) ** 0.8) + 0.13, 0.45] });
  }
  bent(K, curve(w - 0.05, spring, rise - 0.05, 6).map(([a, b]) => [a, b, 0.2]), 0.055, H.gold, 14);
  K.add(cone(0.14, 0.8, 5), H.gold, { p: [0, top + 0.45, 0] });
  K.add(box(2 * w + 0.7, 0.2, 1.2), H.pale, { p: [0, y0 - 0.06, 0.05] });
  for (const q of [-1, 1]) {
    K.add(box(0.8, top * 0.7, 1.25), H.marble, { p: [q * (W / 2 + 0.16), top * 0.35, 0.05], tex: ['ashlar', 0.3] })
      .add(box(0.95, 0.12, 1.4), H.gold, { p: [q * (W / 2 + 0.16), top * 0.42, 0.05] })
      .add(box(1.0, 0.3, 1.45), H.stone, { p: [q * (W / 2 + 0.16), 0.15, 0.05] });
    pinnacle(K, q * (W / 2 + 0.16), top * 0.7, 0.05, 0.62 * k, 2.7 * k);
    // the ribs of the arch, standing clear of the wall
    K.add(cyl(0.11, 0.13, spring, 8, true), H.pale, { p: [q * (w + 0.36), spring / 2, 0.58] }).add(cyl(0.2, 0.12, 0.26, 8), H.gold, { p: [q * (w + 0.36), spring, 0.58] });
  }
  const g = new T.ShapeGeometry(lancet(T.Shape, w, y0, spring, rise), 6),
    P = g.attributes.position,
    U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / (2 * w) + 0.5, (P.getY(i) - y0) / (spring + rise - y0));
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(m, place(0, 0, 0.02)));
  panes.push(g);
  return { W, top };
}
function merged(L) {
  const P = [],
    U = [],
    I = [];
  for (const g of L) {
    const n = P.length / 3;
    P.push(...g.attributes.position.array);
    U.push(...g.attributes.uv.array);
    for (const i of g.index.array) I.push(n + i);
    g.dispose();
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  o.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  o.setIndex(I);
  return o;
}

/* ---------- the zone ---------- */
export const reliquary = {
  id: 'reliquary',
  look: {
    marble: [0x34313a, 0x8a8490],
    pale: [0x4a4650, 0xa8a1ac],
    stone: [0x232128, 0x5e5964],
    gold: [0x6e4a14, 0xd29c44],
    wall: [0x2a2830, 0x77717e],
    hollow: [0x0c0b10, 0x25222b],
    niche: [0x2a2229, 0x0b0a0e],
    roof: [0x1b1a21, 0x47434e],
    vein: 'aged',
  },
  // a cooler stone than the ivory everything else is turned to
  tone(c) {
    const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
    if (c.b > c.g * 1.02) c.setRGB(0.012 + l * 0.42, 0.011 + l * 0.39, 0.016 + l * 0.44);
  },
  baluster(K) {
    // two of these make a pointed arch between them
    K.add(box(0.075, 0.54, 0.12), [0x4a4650, 0x9a939e], { p: [0, 0.3, 0] }).add(box(0.13, 0.07, 0.17), [0x4a4650, 0x9a939e], { p: [0, 0.035, 0] });
    for (const q of [-1, 1]) K.add(box(0.06, 0.24, 0.11), 0x8a8490, { p: [q * 0.085, 0.49, 0], r: [0, 0, -q * 0.78] });
  },
  flags: {
    ground: '#1c1a20',
    tint: (v, warm) => [146 + v * 0.8 + warm * 0.8, 138 + v * 0.8, 134 + v * 0.8 - warm * 0.6],
    crack: '#131116',
    breaks: [6, 14, 0.7],
    clouds: 0.35,
    slab,
  },
  wear: { dirt: '30,25,31', bed: '58,52,56', chip: [122, 115, 118] },
  foot: -6.6,
  tops: ['bare', 'bowl', 'ball'],
  chapel: { dock: 3.2, meadow: 4.5, grove: 4.3, ruins: 5.4 },
  rim(w, p, e, i, { S, G, R, north, first, top }) {
    const { A, B } = e,
      L = Math.hypot(B.x - A.x, B.z - A.z),
      ry = flat(B.x - A.x, B.z - A.z),
      mx = (A.x + B.x) / 2,
      mz = (A.z + B.z) / 2,
      part = (t0, t1) => balustrade(S, lerp(A.x, B.x, t0), lerp(A.z, B.z, t0), lerp(A.x, B.x, t1), lerp(A.z, B.z, t1)),
      gone = R() < 0.18;
    if (gone) {
      part(0, 0.36);
      spill(S, R, lerp(A.x, B.x, 0.72) * 0.985, lerp(A.z, B.z, 0.72) * 0.985, 6, 0.6);
    } else part(0, 1);
    if (!first) {
      pier(S, A.x, A.z, 0, A.a, top);
      if (top === 'bowl' && R() < 0.55) w.fire(p.x + A.x, 1.42, p.z + A.z, 0.5);
    }
    // what still stands of a cloister round the far side
    if (north && R() < (p.kind === 'ruins' ? 0.95 : 0.6)) {
      const K = new Kit(),
        h = R(5.2, 7.2),
        up = R(),
        jag =
          up < 0.35
            ? [[-1, 1], [-0.5, 0.99], [-0.1, 0.93], [0.3, 0.96], [1, 0.9]]
            : up < 0.7
              ? [[-1, 1], [-0.5, 0.98], [-0.2, 0.9], [0.05, 0.94], [0.12, 0.88], [1, 0.84]]
              : [[-1, 0.86], [-0.4, 0.85], [-0.3, 0.92], [0.2, 0.98], [1, 1]];
      pierced(K, L + 0.1, h, { w: L * 0.33, y0: 0.02, spring: h * 0.47, rise: h * 0.29, d: 0.6, top: jag, gilt: R() < 0.6 });
      for (const q of [-1, 1]) K.add(box(0.42, h * 0.46, 0.9), H.marble, { p: [(q * L) / 2, h * 0.23, 0], tex: ['ashlar', 0.2] }).add(box(0.52, 0.1, 1.0), H.gold, { p: [(q * L) / 2, h * 0.46, 0] });
      if (R() < 0.4) pinnacle(K, (up < 0.7 ? -1 : 1) * L * 0.46, h * 0.98, 0, 0.46, 1.9);
      S.put(K, place(mx * 1.01, 0, mz * 1.01, ry + Math.PI));
    }
    // a censer over the drop
    if (i % 4 === 1 && !north) {
      const h = crook(S, A.x * 1.015, A.z * 1.015, A.a, 3.5, 1.7);
      censer(w, p, S, G, ...h, { drop: 1.0, s: 1.15 });
      w.lamps.push([p.x + h[0], h[1] - 1.1, p.z + h[2], 0.4, -40]);
    }
    if (R() < 0.7) fallenPetals(S, R, mx * 0.93, 0, mz * 0.93, 1.5, 34, PETAL);
  },
  raise(w, p, { S, G, R, F }) {
    const { a, h, x: ox, z: oz } = p.chapel,
      grand = p.kind === 'ruins',
      ry = a + Math.PI,
      at = (x, z) => [ox + Math.cos(ry) * x + Math.sin(ry) * z, oz - Math.sin(ry) * x + Math.cos(ry) * z],
      m = place(ox, 0, oz, ry),
      put = (K, x, y, z, r = 0, s = 1) => S.put(K, new T.Matrix4().multiplyMatrices(m, place(x, y, z, r, s))),
      half = grand ? 2.55 : p.kind === 'dock' ? 1.45 : 2.0,
      k = grand ? 1.62 : p.kind === 'dock' ? 1.04 : 1.32,
      back = -h * 0.5,
      oct = (r) => Array.from({ length: 8 }, (_, i) => at(Math.sin(((i + 0.5) / 8) * TAU) * r, Math.cos(((i + 0.5) / 8) * TAU) * r)),
      // the light of the window lies across the floor of the island
      panes = [];
    F.fan(oct(h * 1.05), 0.028, 0.96);
    const base = new Kit();
    for (const [r0, r1, y, hh, col, tex] of [
      [1.06, 1.06, p.foot / 2, -p.foot, H.wall, ['ashlar', 3]],
      [1.11, 1.08, -0.1, 0.22, H.pale],
      [1.09, 1.09, -0.3, 0.08, H.gold],
      [1.09, 1.09, -0.62, 0.08, H.gold],
    ])
      base.add(new T.CylinderGeometry(h * r0, h * r1, hh, 8, 1, true, TAU / 16), col, { p: [0, y, 0], tex });
    put(base, 0, 0, 0);
    // the window
    const K = new Kit(),
      { W, top } = rose(K, panes, new T.Matrix4().multiplyMatrices(m, place(0, 0, back)), half, k);
    put(K, 0, 0, back);
    // wings of wall to both sides, each worse kept than the last, with a shrine before them
    for (const q of [-1, 1]) {
      const L = new Kit(),
        wide = h * 0.62;
      pierced(L, wide, top * 0.68, {
        w: wide * 0.24,
        y0: 0.5,
        spring: top * 0.32,
        rise: top * 0.17,
        d: 0.55,
        gilt: false,
        top: q < 0 ? [[-1, 0.5], [-0.7, 0.62], [-0.5, 0.6], [-0.1, 0.86], [0.3, 0.9], [1, 1]] : [[-1, 1], [-0.2, 0.94], [0, 0.78], [0.4, 0.82], [0.55, 0.6], [1, 0.52]],
      });
      frieze(L, wide * 0.55, top * 0.6, 0.27);
      const o = q * 0.62,
        X = q * (W / 2 + 0.3 + (Math.cos(o) * wide) / 2);
      put(L, X, 0, back + (Math.sin(0.62) * wide) / 2, -o);
      if (p.kind !== 'dock') {
        const c = at(X * 0.94, back + (Math.sin(0.62) * wide) / 2 + 0.95);
        shrine(S, c[0], 0.02, c[1], ry - o * 0.8, grand ? 1.1 : 0.95);
      }
      // flying buttresses, out to piers that stand on nothing much
      const B = new Kit(),
        px = q * (W / 2 + 1.9 * k),
        pz = back - 1.9;
      B.add(box(0.75, top * 0.5 - p.foot, 0.95), H.wall, { p: [px, (top * 0.5 + p.foot) / 2, pz], tex: ['ashlar', 0.3] }).add(box(0.9, 0.1, 1.1), H.gold, { p: [px, top * 0.5, pz] });
      pinnacle(B, px, top * 0.5, pz, 0.6 * k, 2.6 * k);
      for (const [y, l] of [[0.62, 0.42], [0.44, 0.24]])
        bent(B, [[q * (W / 2 + 0.2), top * y, back - 0.2], [lerp(q * (W / 2), px, 0.5), top * (y - 0.02), back - 1.1], [px, top * l, pz]], 0.17, H.marble, 7);
      put(B, 0, 0, 0);
    }
    // the altar, on six-sided steps
    const T0 = new Kit(),
      steps = grand ? 3 : 2,
      r1 = Math.min(half, 2.1) + 0.75;
    for (let i = 0; i < steps; i++) T0.add(new T.CylinderGeometry(r1 - i * 0.3, r1 - i * 0.3, 0.17, 6, 1, false, TAU / 12), i % 2 ? H.pale : H.marble, { p: [0, 0.085 + i * 0.17, 0], tex: ['vein', 1], s: [1.1, 1, 0.82] });
    const A0 = new Kit(),
      wasM = H.marble,
      wasP = H.pale;
    // it alone was cut from white stone
    H.marble = [0x7c7274, 0xc9bdb9];
    H.pale = [0xa0948f, 0xe4d8d2];
    altar(A0, Math.min(half, 2.1) * 1.25);
    if (grand) {
      pierced(A0, 0.9, 1.7, { w: 0.24, y0: 0.2, spring: 0.7, rise: 0.4, d: 0.24, top: [[-1, 0.62], [0, 1], [1, 0.62]], open: false });
    }
    H.marble = wasM;
    H.pale = wasP;
    for (const q of [-1, 1]) {
      A0.add(cyl(0.02, 0.05, 0.3, 6), H.gold, { p: [q * half * 0.42, 1.16, 0.1] }).add(cyl(0.035, 0.04, 0.3, 6), [0xb9a888, 0xf6ead0], { p: [q * half * 0.42, 1.45, 0.1] });
      const c = at(q * half * 0.42, back * 0.42 + 0.1);
      G.add(cone(0.035, 0.17, 5), FLAME, { p: [c[0], steps * 0.17 + 1.69, c[1]] });
    }
    T0.put(A0, place(0, steps * 0.17, -0.1));
    put(T0, 0, 0, back * 0.42);
    for (const q of [-1, 1]) firebowl(w, p, S, ...at(q * (r1 + 0.5), back * 0.42 + 0.9), grand ? 1.15 : 0.95);
    // rails back to the rim
    for (const q of [-1, 1]) {
      const u = at(q * h * 0.97, -h * 0.12),
        v = at(q * h * 0.97, h * 0.17);
      balustrade(S, ...u, ...v);
      pier(S, ...v, 0, ry, 'bowl');
    }
    spill(S, R, ...at(h * 0.72, 0.2), 7, 0.7);
    // glass and light
    const M = new T.Mesh(merged(panes), paneMat());
    M.position.set(p.x, 0, p.z);
    w.g.add(M);
    const reach = grand ? 12 : p.kind === 'dock' ? 6.4 : 9.6,
      near = 1.0,
      far = near + reach,
      w0 = half * 1.05,
      w1 = half * 1.75,
      g = new T.BufferGeometry(),
      Q = [[-w0, near, 0, 0, w0], [w0, near, 1, 0, w0], [w1, far, 1, 1, w1], [-w1, far, 0, 1, w1]];
    g.setAttribute('position', new T.Float32BufferAttribute(Q.flatMap(([X, Z]) => [at(X, Z)[0] + p.x, 0.05, at(X, Z)[1] + p.z]), 3));
    g.setAttribute('q', new T.Float32BufferAttribute(Q.flatMap(([, , u, v, k2]) => [u * k2, v * k2, k2]), 3));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    const C = new T.Mesh(g, castMat());
    C.material.side = T.DoubleSide;
    C.renderOrder = 1;
    w.g.add(C);
    const c = at(0, back + 1.6);
    w.halos.push([p.x + at(0, back)[0], 3.4 * k, p.z + at(0, back)[1], 4.6 * k, 0xd02a34]);
    w.lamps.push([p.x + c[0], 3.0, p.z + c[1], 1.5, 0, ROSE]);
    w.glints.push([p.x + at(0, 1.2)[0], 0, p.z + at(0, 1.2)[1], 1.5, 0, ROSE]);
    const s = at(0, back * 0.42);
    w.solids.push({ x: p.x + s[0], z: p.z + s[1], r: r1 * 0.95 });
    for (const q of [-1, 1]) w.solids.push({ x: p.x + at(q * (r1 + 0.5), 0)[0], z: p.z + at(q * (r1 + 0.5), 0)[1], r: 0.5 });
  },
  // a border of gold and black marble that follows the walls
  border(S, R, p) {
    const C = p.out.E.filter((e) => e.turns).map((e) => e.A);
    C.forEach((A, i) => {
      const B = C[(i + 1) % C.length];
      for (const [k, wide, col] of [[0.885, 0.5, [0x201e25, 0x35323b]], [0.905, 0.075, H.gold], [0.865, 0.075, H.gold]]) {
        const n = Math.max(1, Math.round(Math.hypot(B.x - A.x, B.z - A.z) / 1.6));
        for (let j = 0; j < n; j++) {
          if (R() < 0.17) continue;
          const [u, v] = [j / n, (j + 1) / n - 0.012].map((t) => [lerp(A.x, B.x, t) * k, lerp(A.z, B.z, t) * k]),
            l = Math.hypot(v[0] - u[0], v[1] - u[1]);
          S.add(new T.PlaneGeometry(l, wide).rotateX(-Math.PI / 2), col, { p: [(u[0] + v[0]) / 2, col === H.gold ? 0.034 : 0.031, (u[1] + v[1]) / 2], r: [0, flat(v[0] - u[0], v[1] - u[1]), 0], tex: ['vein', l / 7] });
        }
      }
    });
  },
  // the only white marble left standing, plated with gold
  gate(S) {
    const K = new Kit(),
      { marble, pale } = H;
    H.marble = [0x77706c, 0xcdc4ba];
    H.pale = [0x8f8780, 0xe2d9ce];
    for (const q of [-1, 1]) {
      const h = q < 0 ? 3.4 : 3.1;
      K.add(box(1.0, 0.4, 1.0), H.marble, { p: [q * GW, 0.2, 0], tex: ['vein', 0.2] })
        .add(box(0.74, h, 0.74), H.marble, { p: [q * GW, h / 2, 0], tex: ['vein', 0.3] })
        .add(box(0.42, h * 0.62, 0.8), H.gold, { p: [q * GW, h * 0.5, 0] })
        .add(box(0.32, h * 0.56, 0.83), [0x3a2a1c, 0x5c4326], { p: [q * GW, h * 0.5, 0] })
        .add(box(0.96, 0.14, 0.96), H.gold, { p: [q * GW, h, 0] })
        .add(box(1.02, 0.14, 1.02), H.pale, { p: [q * GW, h + 0.13, 0] });
      for (let j = 0; j < 4; j++) K.add(new T.OctahedronGeometry(0.1), H.gold, { p: [q * GW, h * (0.28 + j * 0.15), 0.43] }).add(new T.OctahedronGeometry(0.1), H.gold, { p: [q * GW, h * (0.28 + j * 0.15), -0.43] });
    }
    // most of the arch is still there
    const pts = curve(GW, 3.3, 2.1, 7);
    for (let i = 0; i < pts.length - 1; i++) {
      if (i > 10) break;
      const [a, b] = [pts[i], pts[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      K.add(box(l + 0.12, 0.62, 0.72), i % 2 ? H.pale : H.marble, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.12, 0], r: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])], tex: ['vein', 0.12] });
      K.add(box(l + 0.12, 0.09, 0.8), H.gold, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.12, 0], r: [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])] });
    }
    H.marble = marble;
    H.pale = pale;
    S.put(K, new T.Matrix4());
    // a leaf of the old gate, folded back
    for (const q of [-1, 1])
      for (let i = 0; i < 7; i++) S.add(box(0.05, 1.9 + Math.sin(i * 0.5) * 0.3, 0.05), IRON, { p: [q * (GW - 0.2), 1.0, 0.6 + i * 0.2] }).add(cone(0.05, 0.2, 4), IRON, { p: [q * (GW - 0.2), 2.1 + Math.sin(i * 0.5) * 0.15, 0.6 + i * 0.2] });
  },
  span(w, { S, R, w: half, s0, s1 }) {
    for (let i = 0; i < 3; i++) fallenPetals(S, R, (i % 2 ? 1 : -1) * (half - 0.7), 0, lerp(s0, s1, (i + 0.5) / 3), 0.8, 26, PETAL);
  },
  furnish(w, p, o) {
    const { S, R, solid, free, roads } = o,
      grow = (n, old) => {
        for (let i = 0; i < n; i++) {
          // never on the near side, where the crown would hang between the eye and a fight
          const q = free(p.r - 1.25, p.r - 0.8, 5, 3);
          if (!q || q[1] > p.r * 0.5) continue;
          const big = old && !i,
            s = big ? 1.25 : R(1.5, 1.9);
          lilac(w, p, S, R, q[0], q[1], s, big);
          solid(q[0], q[1], big ? 1.0 : 0.6, 2.0);
        }
      },
      // columns that hold up nothing
      stumps = (n) => {
        for (let i = 0; i < n; i++) {
          const q = free(p.r - 1.5, p.r - 1.1, 3.6);
          if (!q) continue;
          const h = R(1.2, q[1] < 0 ? 4.2 : 1.9);
          S.add(box(1.0, 0.3, 1.0), H.stone, { p: [q[0], 0.15, q[1]] })
            .add(cyl(0.36, 0.42, h, 10, true), H.marble, { p: [q[0], 0.3 + h / 2, q[1]], tex: ['vein', 0.4] })
            .add(tor(0.4, 0.06, 12), H.gold, { p: [q[0], 0.42, q[1]], r: [Math.PI / 2, 0, 0] })
            .put(model('drum'), place(q[0], 0.3 + h + 0.2, q[1], i * 5, 0.8));
          solid(q[0], q[1], 0.6);
        }
      };
    this.border(S, R, p);
    if (p.kind === 'dock') {
      w.terrace_dock(p, o);
      grow(1);
    } else if (p.kind === 'vault') {
      w.terrace_vault(p, o);
      grow(1);
    } else {
      const r = p.r * 0.6;
      if (!p.inlaid) {
        const m = new T.Mesh(new T.CircleGeometry(r, 8, TAU / 16).rotateX(-Math.PI / 2), inlayMat());
        m.position.set(p.x, 0.032, p.z);
        m.rotation.y = roads[0] ? Math.atan2(roads[0][0], roads[0][1]) : 0;
        m.receiveShadow = true;
        m.renderOrder = -1;
        w.g.add(m);
      }
      // gold along the ways to the gates
      for (const [dx, dz, width, end] of roads)
        for (const s of [-1, 1]) {
          const side = s * (width - 0.5), start = r - 0.35;
          const x = dx * start + dz * s * 1.95, z = dz * start - dx * s * 1.95;
          const u = dx * end + dz * side, v = dz * end - dx * side;
          S.add(box(0.11, 0.03, Math.hypot(u - x, v - z)), H.gold,
            { p: [(x + u) / 2, 0.024, (z + v) / 2], r: [0, Math.atan2(u - x, v - z), 0] });
        }
      grow({ meadow: 3, ruins: 2, grove: 5 }[p.kind], p.kind !== 'ruins');
      stumps({ meadow: 2, ruins: 4, grove: 1 }[p.kind]);
      for (let i = 0; i < 2; i++) {
        const q = free(p.r - 1.4, p.r - 1.0, 4);
        if (!q) continue;
        firebowl(w, p, S, q[0], q[1], 1.1);
        solid(q[0], q[1], 0.5);
      }
    }
    // pieces of the place that never finished falling
    const F0 = new Kit();
    for (let i = 0; i < 9; i++) {
      const b = Math.PI + R(-1.9, 1.9),
        d = p.out.rad(b) + R(5.5, 11),
        s = R(0.3, 1.1);
      const x = p.x + Math.sin(b) * d, z = p.z + Math.cos(b) * d;
      if (onCrossing(w.lay, x, z, -2) ||
          w.lay.P.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < (q.bound ?? q.r) + 2)) continue;
      if (p.kind === 'dock' && Math.sin(b) > 0) continue; // the ship's own water
      F0.add(box(s * 1.7, s, s * 1.1), H.wall, { p: [Math.sin(b) * d, R(-3, 3.5), Math.cos(b) * d], r: [R(3), R(3), R(3)], tex: ['ashlar', 0.2] });
    }
    S.put(F0, new T.Matrix4());
  },
};
