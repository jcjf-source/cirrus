// These accents never move actors, deal damage or delay a turn. In
// particular, a shield spark must not cancel the wind-up it describes.
import { sfx } from './audio.js';
import { guardCount } from './shelf.js';
import { land, shed } from './ruler_fx.js';

const gold = 0xffcd60, cream = 0xfff1cc, water = 0x82e5ff, petal = 0xff919e;
const accents = {
  pascal:   { colours: [gold, cream, 0x675d60], sound: 'clang' },
  doves:    { colours: [cream, 0xffffff, gold], sound: 'rustle' },
  parasol:  { colours: [0x532a78, petal, gold], sound: 'ribs' },
  guest:    { colours: [water, 0xffffff, 0x9f97df], sound: 'spill' },
  widow:    { colours: [0x8c62d8, cream, gold], sound: 'snap' },
  pippin:   { colours: [petal, 0x95e59e, cream], sound: 'wax' },
  gleaner:  { colours: [petal, water, gold], sound: 'sheath' },
  banquet:  { colours: [0xc93755, cream, gold], sound: 'wedge' },
  wick:     { colours: [0xff873e, gold, cream], sound: 'rustle' },
  bailiff:  { colours: [gold, 0xcf4539, cream], sound: 'wax' },
  snuffer:  { colours: [0xe48944, 0x773827, gold], sound: 'clang' },
  uncounted: { colours: [cream, 0xbb8bdd, water], sound: 'rustle' },
  precentor: { colours: [water, gold, 0x897cdd], sound: 'snap' },
  clapper:  { colours: [gold, 0xb36e65, water], sound: 'clang' },
  soloist:  { colours: [water, 0x9372ef, cream], sound: 'snap' },
  rest:     { colours: [0x9372ef, water, 0xccefff], sound: 'wedge' },
};

export function announce(g, e, intro) {
  const a = accents[e.who];
  if (!a) return;
  const { x, z } = e;
  if (e.who !== 'guest') {
    g.fx.beam(x, z, 1.9, a.colours[0], intro * 0.85);
    sfx(a.sound, 0.57, g.pan(x));
  }
  // A low arc around the feet keeps even a short entrance visible.
  for (let i = 0; i < 18; i++) {
    const yaw = i * Math.PI / 9, k = i % 3;
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    g.fx.mote(x + 3.2 * dx, 0.2, z + 3.2 * dz, {
      vx: -dx * 1.6, vy: 1.7 + k, vz: -dz * 1.6, c: a.colours[k], s: 0.44, l: intro * 0.94,
    });
  }
  e.contact = (px, py, pz, crit) => {
    if (g.time < (e.nextAccent ?? 0)) return;
    const exposed = e.vuln > 0;
    const guarded = !exposed && ((e.who === 'pascal' && e.phase === 1) || (e.who === 'doves' && guardCount(e)) ||
      e.who === 'bailiff' || (e.who === 'uncounted' && e.defend?.() < 1));
    if (guarded) {
      if (g.time >= (e.nextGuard ?? 0)) {
        g.num(e, 'Guarded', 'dot');
        e.nextGuard = g.time + 1.6;
      }
      g.fx.sparks(px, py + 0.45, pz, 10, [cream, gold], 9);
      sfx(e.who === 'pascal' || e.who === 'bailiff' ? 'clang' : 'rustle', 0.56, g.pan(px));
    } else if (exposed) {
      g.fx.shards(px, py, pz, crit ? 9 : 6, a.colours, 6);
      e.sqv = (e.sqv || 0) - 1.4;
      sfx('snap', 0.42, g.pan(px));
    } else if (e.who === 'guest' && !e.onFoot) {
      g.fx.ring(px, pz, 1.06, water, 0.48, 1.06);
      g.fx.burst(px, 1.06, pz, 7, a.colours, 3.8);
    } else g.fx.sparks(px, py, pz, crit ? 7 : 3, a.colours, 4);
    e.nextAccent = g.time + (guarded ? 0.25 : 0.14);
  };
}

export function lastBreath(g, e, u) {
  const a = accents[e.who];
  if (!a) return;
  const x = e.x, z = e.z;
  if (!e.fellSound && u >= 0.38) {
    e.fellSound = true;
    sfx(a.sound, 0.78, g.pan(x));
    g.fx.shards(x, 1.1, z, 12, a.colours, 5);
    land(g, e, x, z, 3.2);
  }
  // it has already started to come off them
  if (u < 0.95 && g.time > (e.shedT ?? 0)) {
    e.shedT = g.time + 0.09;
    shed(g, e, 1 + 1.6 * (1 - u), 2, 3, { r: 1.5 });
  }
  if (u >= 0.8 && !e.dissolved) {
    e.dissolved = true;
    g.fx.burst(x, 0.55, z, 18, a.colours, 4, { vy: 2.1, l: 0.81 });
  }
}
