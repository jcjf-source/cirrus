import assert from 'node:assert/strict';
import * as T from '../js/three.js';
import * as D from '../js/data.js';
import '../js/audio.js';
import { fresh } from '../js/saves.js';
import { pickPath } from '../js/paths.js';
import { ARENA_TECHNIQUES } from '../js/arena_paths.js';

// The renderer creates two noise textures at import. Give them blank
// canvases, then exercise the real Combat, Powers, effect clock and meshes.
const context = new Proxy({}, { get(_, k) {
  return k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { Combat } = await import('../js/combat.js');
const { Powers } = await import('../js/powers.js');
const { FX } = await import('../js/fx.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;

export const noop = () => {};
export const foe = (x = 0, z = 2, kind = 'boss') => ({
  x, z, r: .5, kind, hp: 1e6, max: 1e6, bleed: 0, stun: 0, vx: 0, vz: 0,
  st: 'chase', m: { h: 2, atk: 0 }, size: 1, y: 0, born: 0,
});
export const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' != ' + y);

export class Deck extends Powers(Combat(class {})) {
  constructor(path, stars = 0, foes = [foe()]) {
    super();
    this.s = fresh();
    D.selectClass(this.s);
    pickPath(this.s, path);
    const owned = new Set(['root']);
    for (const k of owned) for (const next of D.starNear(k)) if (owned.size <= stars) owned.add(next);
    this.s.talents = Object.fromEntries([...owned].map(k => [k, 1]));
    this.s.lvl = 40;
    this.s.pts = 40 - stars;
    // Keep the same weapon roll without gear or critical chance at each rank.
    this.st = { ...D.statsOf(this.s.gear, {}, 1), min: 100, max: 100, life: 1000, crit: 0, critd: 0 };
    this.p = { x: 0, z: 0, hp: 1000, um: 100, inv: 0, cds: {}, dodges: 1, leaps: 2,
      combo: 0, comboT: 0, streakT: 0, mx: 0, mz: 0, vx: 0, vz: 0, moving: 0, roar: 0, rollBuffer: 0 };
    this.pw = { near: 0, dodged: -9, hunger: 0 };
    this.hero = { face: 0, spin: 0, ct: 0, edge: 0xffc591, t: new T.Vector3(), sword: new T.Group(),
      root: new T.Group(), feet: { landed: -1 }, play: noop, stop: noop, update: noop,
      mat: { userData: { u: { uFlash: { value: 0 }, uRim: { value: new T.Color() },
        uFlashC: { value: new T.Color() } } } } };
    this.foes = foes;
    this.in = { mx: 0, my: 0, ground: { x: 0, z: 4 }, touch: false, attack: false, whirl: false };
    this.world = { clampPos: p => p, rocksBy: () => [] };
    this.exploring = true;
    this.cam = { position: new T.Vector3(2, 8, -10) };
    this.fx = new FX(new T.Scene());
    this.ui = { hurt: noop, toast: noop, deny(id, reason) { assert.fail(id + ' denied ' + reason); } };
    this.trail = { update: noop };
    this.post = { kick: 0, wave: noop };
    this.buzz = this.shake = this.miracle = this.punch = this.camKick = this.num = this.tip = noop;
    this.time = this.rt = this.threat = this.freeze = 0;
    this.mode = 'play';
    this.tasks = [];
    this.hits = [];
    this.syncArena();
  }
  pan() { return 0; }
  omen() { return false; }
  fighting() { return true; }
  target() { return this.foes[0]; }
  aim() { return Math.atan2(this.in.ground.x - this.p.x, this.in.ground.z - this.p.z); }
  near(x, z, r, fn) {
    for (const e of this.foes) if (!e.dead && Math.hypot(e.x - x, e.z - z) < r + e.r) fn(e);
  }
  after(delay, fn) {
    this.tasks.push(dt => { if ((delay -= dt) > 1e-9) return true; fn(); return false; });
  }
  hit(e, mult, options) {
    const damage = super.hit(e, mult, options);
    if (damage) this.hits.push({ e, mult, damage, ...options });
    return damage;
  }
  log(id) { return this.hits.filter(h => (h.credit || h.src) === id); }
  tick(seconds, fps = 60) {
    while (seconds > 1e-9) {
      const dt = Math.min(seconds, 1 / fps);
      seconds -= dt;
      this.rt = this.time += dt;
      this.updatePlayer(dt);
      const old = this.tasks;
      this.tasks = [];
      this.tasks = [...old.filter(fn => fn(dt) !== false), ...this.tasks];
      this.fx.update(dt);
    }
  }
  cast(id) {
    const { slot } = ARENA_TECHNIQUES[id] || {};
    if (slot) this.s.mods[slot] = id;
    this.start(id);
    return this.p.act;
  }
}
