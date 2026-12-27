// In a fresh Practice tab, run (await import('/tools/tide-playtest.mjs')).tidePlaytest().
// Compares submitted geometry at identical poses. No GPU timing or combat simulation.
import { Group, PerspectiveCamera, Vector3 } from '../js/three.js';
import { Horde, KINDS } from '../js/horde.js';
import { height } from '../js/lift.js';

export function tidePlaytest() {
  const game = window.cirrus?.game;
  if (!game?.dev || game.mode !== 'play' || game.leaving) throw Error('Open Practice from a fresh /?dev tab.');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const horde = new Horde(new Group()), point = new Vector3();
  const { x, z } = game.world.lay.P[game.bossAt], ground = height(x, z);
  horde.warm(false);
  const fragments = KINDS.map(kind => {
    const g = horde.L[kind].bits.geometry;
    const corners = g.attributes.position.count, referenced = new Set(g.index.array).size;
    check(g.index.count <= corners && referenced < corners && referenced > 0, kind + ' fragments must share corners');
    return { kind, corners, referenced };
  });
  const foes = Array.from({ length: 120 }, (_, i) => {
    const a = 2.39996 * i, r = 14 * Math.sqrt(i / 120);
    return { horde: true, kind: KINDS[i % KINDS.length], x: x + Math.sin(a) * r, z: z + Math.cos(a) * r,
      size: 1.14, face: a + Math.PI, go: a, run: 1, y: i % 5 === 2 ? 1.8 : 0, lift: 0, vy: 0,
      st: i % 4 === 0 ? 'wind' : 'chase', w: 0.1, w0: 1, strike: 0, tint: 0.6, ph: a, pa: a, flash: 0 };
  });
  const fixture = { foes, mob: foes, husks: [], horde, mode: 'play', time: 1, look: { x, z }, mirror: { rt: {} } };
  const submit = reflected => {
    fixture.mirror.on = reflected;
    game.drawHorde.call(fixture);
    let bodies = 0, triangles = 0;
    for (const { n, body } of Object.values(horde.L)) {
      check(body.geometry.instanceCount === n && body.visible === !!n, 'incorrect instanced draw count');
      bodies += n;
      triangles += n * body.geometry.index.count / 3;
    }
    return { bodies, triangles };
  };
  const cameras = [[390, 844], [568, 320], [1366, 768]].map(([w, h]) => {
    const c = fixture.cam = new PerspectiveCamera(48, w / h, 0.1, 100);
    c.position.set(x, 12, z + 10);
    c.lookAt(x, 1, z);
    const all = submit(true);
    check(all.bodies === foes.length, 'a reflection needs the full crowd');
    const before = KINDS.map(k => horde.L[k].a.slice(0, horde.L[k].n * 12));
    const drawn = submit(false);
    check(drawn.triangles > 0 && drawn.triangles < all.triangles, 'missing crowd or no offscreen savings');
    for (const [i, k] of KINDS.entries()) {
      const { a, n } = horde.L[k], b = before[i];
      let j = 0;
      for (let at = 0; at < b.length; at += 12) {
        const [X, Y, Z] = b.subarray(at, at + 3);
        if (j < n && X === a[j * 12] && Z === a[j * 12 + 2]) {
          for (let f = 0; f < 12; f++) check(b[at + f] === a[j * 12 + f], 'pose or warning changed');
          j++;
        } else {
          point.set(X, Y + height(X, Z) - ground, Z).project(c);
          check(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 1, 'visible creature omitted');
        }
      }
      check(j === n, 'unexpected creature in draw');
    }
    return { width: w, height: h, all, drawn };
  });
  return { painted: horde.has, fragments, cameras };
}
