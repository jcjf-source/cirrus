// A grey level of greybox/ as a stage of Explore. The level's own file says what stands where and greybox/kit.js makes the masses, exactly
// as on the review page (greybox.html). Here they get the floor, the camera, the light and the sky of the game.
import * as T from '../three.js';
import { paving } from '../editor/blocks.js';
import { fitted, sink, stage } from '../../greybox/kit.js';

const { hypot, floor: down, max, abs, cos, sin, PI } = Math;
const CELL = 60; // the masses are cut into squares, so that the game can leave out what is not in view
const OFF = /^(corbel|footing|leg|under arch|islet|far tower|roof)$/; // under the floor, far away, or a roof that would leave its room in the dark: throws no shadow

// The colours of the review page have their light painted in. Here the lamps of the game do that, so it is taken out again.
function gather(built) {
  const parts = new Map();
  const put = (batch, kind, bare) => {
    const P = batch.positions, K = batch.colours, lit = batch.glows ?? [];
    for (let i = 0, g = 0; i < P.length; i += 9) {
      while (g < lit.length && lit[g][1] <= i) g++;
      const glow = g < lit.length && i >= lit[g][0], u = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], v = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n); if (l < 1e-7) continue;
      for (let k = 0; k < 3; k++) n[k] /= l;
      const over = !bare && n[1] < -0.5, order = over ? [0, 1, 2, 6, 7, 8, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8]; if (over) for (let k = 0; k < 3; k++) n[k] *= -1; // a floor looks up
      const shade = glow || !bare ? 1 : 0.5 + 0.34 * max(0, n[1]) + 0.2 * abs(n[2]) + 0.07 * n[0], name = glow ? 'glow' : kind, key = `${name} ${down((P[i] + P[i + 3] + P[i + 6]) / 3 / CELL)} ${down((P[i + 2] + P[i + 5] + P[i + 8]) / 3 / CELL)}`;
      if (!parts.has(key)) parts.set(key, { name, P: [], N: [], K: [] });
      const q = parts.get(key); order.forEach((o, j) => { q.P.push(P[i + o]); q.N.push(n[j % 3]); q.K.push(K[i + o] / shade); });
    }
  };
  put(built.ground, 'floor'); put(built.flats, 'floor marks');
  for (const r of built.rims) put(r, 'rim');
  for (const p of built.pieces) put(p.batch, OFF.test(p.what) ? 'under' : 'mass', true);
  return [...parts.values()];
}

export function greybox(spec) {
  return {
    grey: true,
    // The level's changes to its plan. The saved plan stays as it is.
    fitPlan(doc) {
      const plan = fitted(doc, spec), chests = plan.items.filter((i) => i.type === 'treasure');
      return { ...plan, items: [...plan.items, ...chests.map((i) => ({ type: 'zone', kind: 'architecture', name: 'Chest', notes: '', id: 'solid ' + i.id, parent: i.parent, x: i.x, y: i.y, w: 1.4, h: 0.9, angle: 0, shape: 'rect', solid: true, height: 0.9, draw() {} }))] };
    },
    view(lay) {
      // a sunken floor, and the walls round it
      sink(lay.floor, spec, (a, b) => { const l = hypot(b.x - a.x, b.y - a.y); if (l < 0.05) return; const n = [(-(b.y - a.y) / l) * 0.1, ((b.x - a.x) / l) * 0.1]; lay.block([[a.x + n[0], a.y + n[1]], [b.x + n[0], b.y + n[1]], [b.x - n[0], b.y - n[1]], [a.x - n[0], a.y - n[1]]]); });
      // hidden doors stand open here, as they do on the review page
      for (const i of lay.plan.items) if (i.type === 'door' && i.hidden) lay.open(i.id);
      // On a jump the hero lands near the middle, south of whatever stands there
      const free = (x, z) => { const o = lay.keep({ x, z }, 1.2); return lay.room(x, z) >= 0 && hypot(o.x - x, o.z - z) < 0.02; };
      for (const [i, p] of lay.P.entries()) {
        p.focus = { yaw: 0, pitch: 0.62, radius: 21 }; if (!i && p.enter) continue;
        find: for (let r = 2; r < p.bound; r += 1) for (const a of [0, 30, -30, 60, -60, 90, -90, 130, -130, 180]) { const u = [sin((a * PI) / 180) * r, cos((a * PI) / 180) * r]; if (free(p.x + u[0], p.z + u[1]) && lay.room(p.x + u[0], p.z + u[1]) === i) { p.enter = u; break find; } }
      }
      // The ship lies clear of the first room, on the side that no way leaves by
      const p = lay.P[0], ways = lay.B.filter((b) => b.a === 0 || b.b === 0).map((b) => (b.a === 0 ? b.d : b.d.map((v) => -v))), side = [[-1, 0], [1, 0], [0, 1]].sort((u, v) => max(...ways.map((d) => d[0] * u[0] + d[1] * u[1])) - max(...ways.map((d) => d[0] * v[0] + d[1] * v[1])))[0];
      return { ...p.focus, aperture: 1.5, outerClouds: true, berth: [p.x + side[0] * (p.bound + 12), p.y - 0.8, p.z + side[1] * (p.bound + 12), 0], tone: spec.tone ?? { expo: 1.1, sat: 0.86 } };
    },
    workshop(w, seeThrough) {
      const made = {}, lay = w.lay, c = { w, lay, look: {}, watching: [], finish() {}, dispose() { for (const m of Object.values(made)) { m.map?.dispose(); m.dispose(); } } };
      const material = (name) => {
        if (made[name]) return made[name];
        const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.94, ...(name === 'floor' && { map: paving() }) }), glow = name === 'glow';
        m.name = 'Greybox ' + name;
        if (seeThrough && !/floor/.test(name)) {
          // ruby glass, candles and lit windows shine by themselves
          m.onBeforeCompile = (s) => { seeThrough(s); if (glow) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * 0.75;'); };
          m.customProgramCacheKey = () => 'greybox' + glow;
        }
        return (made[name] = m);
      };
      c.ground = () => {
        const built = (c.built = stage(null, spec, { plan: lay.plan, floor: lay.floor }));
        for (const { name, P, N, K } of gather(built)) {
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3));
          if (name === 'floor') { const uv = new Float32Array((P.length / 3) * 2); for (let i = 0; i < uv.length / 2; i++) { uv[2 * i] = P[3 * i] * 0.1; uv[2 * i + 1] = P[3 * i + 2] * 0.1; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
          const m = new T.Mesh(g, material(name)); m.name = 'greybox ' + name; m.castShadow = name === 'mass'; m.receiveShadow = name !== 'glow' && name !== 'under'; w.g.add(m);
        }
        // a pool of light under every lantern and every bank of candles
        for (const p of built.pieces) for (const b of p.lights ?? []) w.lamps.push([b[0], b[1], b[2], 0.8, lay.ground(b[0], b[2])]);
      };
      return c;
    },
    room() {}, road() {},
  };
}
