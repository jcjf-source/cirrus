import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/three.js';
import * as D from '../js/data.js';
import '../js/audio.js';
import { fresh } from '../js/saves.js';
import { pickPath } from '../js/paths.js';
import { sourceName, startReport } from '../js/combat_report.js';
import { skillPreview } from '../js/skill_rules.js';
import { ARENA_CROWNS, ARENA_PATHS, ARENA_TECHNIQUES, arenaPreview } from '../js/arena_paths.js';

// The renderer creates two noise textures at import. Give them blank
// canvases, then exercise the real Combat, Powers, effect clock and meshes.
const context = new Proxy({}, { get(_, k) {
  return k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { Combat } = await import('../js/combat.js');
const { wieldShade } = await import('../js/arena_combat.js');
const { Powers } = await import('../js/powers.js');
const { FX } = await import('../js/fx.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;

const noop = () => {};
const foe = (x = 0, z = 2, kind = 'boss') => ({
  x, z, r: .5, kind, hp: 1e6, max: 1e6, bleed: 0, stun: 0, vx: 0, vz: 0,
  st: 'chase', m: { h: 2, atk: 0 }, size: 1, y: 0, born: 0,
});
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' != ' + y);

class Deck extends Powers(Combat(class {})) {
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

test('all three Gladiator kits are legal and eight techniques share their live slots and sheet factors', () => {
  const g = new Deck('castellan');
  assert.equal(Object.keys(ARENA_PATHS).length, 3);
  assert.equal(Object.keys(ARENA_TECHNIQUES).length, 8);
  assert.equal(Object.keys(ARENA_CROWNS).length, 6);
  const selected = new Set();
  for (const path of Object.values(ARENA_PATHS)) {
    assert.ok(path.opening);
    assert.equal(path.talents.length, 5);
    assert.deepEqual(Object.keys(path.kit), D.ORDER);
    for (const [key, form] of Object.entries(path.kit)) {
      assert.ok(D.SKILLS[key].mods.some(m => m.id === form), form);
      selected.add(form);
    }
  }
  const slots = new Set();
  for (const [id, art] of Object.entries(ARENA_TECHNIQUES)) {
    slots.add(art.slot);
    assert.ok(selected.has(id), id + ' preview');
    assert.equal(sourceName(id), art.name);
    const preview = skillPreview(g.st, art.slot, id);
    close(preview.hit, arenaPreview(id).mult * 100);
    assert.equal(preview.repeat, arenaPreview(id).repeat);
  }
  assert.deepEqual([...slots], D.ORDER);
});

test('Castellan braces once per wind-up and spends only after landing a swing', () => {
  const g = new Deck('castellan');
  g.cast('rampart');
  g.hurt(100, g.foes[0]);
  assert.equal(g.p.hp, 960);
  assert.equal(g.p.arena.seals, 1);
  g.p.inv = 0;
  g.hurt(100, g.foes[0]);
  assert.equal(g.p.hp, 860);
  g.tick(.7);
  assert.equal(g.buffs().find(b => b.name === 'Reprisal').n, 1);
  g.foes[0].ward = () => 0;
  g.cast('attack');
  g.tick(.55);
  assert.equal(g.log('reprisal').length, 0);
  delete g.foes[0].ward;
  g.cast('attack');
  g.tick(.55);
  assert.equal(g.log('reprisal').length, 1);
  assert.equal(g.log('reprisal')[0].damage, 210);
  assert.equal(g.p.arena.seals, 0);
});

test('Castellan perfect timing doubles the counter, resumes both cooldowns and drops one crown', () => {
  const g = new Deck('castellan', 32);
  startReport(g, 'Practice');
  g.s.mods.leap = 'twice';
  g.p.leaps = 0;
  g.p.leapT = 2.2;
  g.p.cds.chain = 6;
  g.p.um = 0;
  g.startDodge();
  g.perfect();
  g.perfect();
  assert.equal(g.p.arena.seals, 1);
  g.p.combo = 2;
  g.p.comboT = 1;
  const swing = g.cast('attack');
  swing.gleam = true;
  swing.fired = true;
  g.fire(swing);
  assert.equal(g.log('reprisal')[0].damage, 420);
  assert.equal(g.p.um, 18 + 16 + 9);
  assert.equal(g.p.cds.chain, 3);
  assert.equal(g.p.leaps, 1);
  close(g.p.leapT, .2);
  g.tick(.55);
  assert.equal(g.log('reprisal')[1].damage, 320);
  assert.deepEqual(g.report.paths.castellan, { setup: 2, payoff: 1, final: 1, rank: 5 });
  assert.equal(g.log('reprisal').length, 2);
});

test('bracing works in safe practice, but misses, self hits and fatal warnings do not give seals', () => {
  const g = new Deck('castellan');
  g.practice = { safe: true };
  const boss = g.boss = { who: 'pascal', dmg: 100 };
  g.cast('fissure');
  g.hurt(30, { self: 'ash' });
  g.bossHit(100, boss, 'slam');
  assert.equal(g.p.arena.seals, 0);
  g.bossHit(100, boss, 'sweep');
  assert.equal(g.p.hp, 1000);
  assert.equal(g.p.arena.seals, 1);
  g.tick(6.2, 30);
  g.cast('attack');
  g.tick(.55);
  assert.equal(g.log('reprisal').length, 0);
});

test('two sword notches can be harvested only once and the new bleed survives Severance', () => {
  const g = new Deck('bloodletter', 3);
  g.st.sever = 1;
  for (let i = 0; i < 2; i++) {
    g.cast('attack');
    g.tick(.52);
  }
  assert.equal(g.buffs().find(b => b.id === 'bloodletter').n, 2);
  g.cast('chain');
  g.tick(.6);
  assert.equal(g.log('harvest').length, 1);
  assert.equal(g.log('harvest')[0].damage, 220);
  assert.equal(g.log('severance').length, 0);
  assert.equal(g.foes[0].bleed, 4);
  g.cast('whirl');
  g.tick(.5);
  assert.equal(g.log('harvest').length, 1);
  assert.equal(g.p.arena.cuts.size, 0);
});

test('Bloodletter marks once per paid cast, harvests a crowd once per foe and pays out once per second', () => {
  const g = new Deck('bloodletter', 32, [foe(-.6, 2), foe(.6, 2), foe(0, 3)]);
  startReport(g, 'Practice');
  g.s.mods.fissure = 'fork';
  g.cast('fissure');
  g.tick(.7);
  assert.ok(g.log('fissure').length > 3);
  assert.deepEqual([...g.p.arena.cuts.values()].map(m => m.n), [1, 1, 1]);
  g.cast('attack');
  g.tick(.51);
  g.cast('attack');
  g.tick(.51);
  assert.deepEqual([...g.p.arena.cuts.values()].map(m => m.n), [3, 3, 3]);
  g.p.hp = 500;
  g.p.um = 20;
  g.cast('chain');
  g.tick(.7);
  assert.equal(g.log('harvest').filter(h => h.damage === 330).length, 3);
  assert.deepEqual(g.report.paths.bloodletter, { setup: 11, payoff: 3, final: 1, rank: 5 });
  assert.equal(g.log('harvest').filter(h => h.damage === 160).length, 2);
  assert.equal(g.p.hp, 520);
  close(g.p.um, 20 - 10 + 12 + .7 * 2.5);
  assert.equal(g.p.arena.cuts.size, 2);
});

test('the final Bloodletter talent returns one knife to a lone boss and obeys its recovery budget', () => {
  const g = new Deck('bloodletter', 32);
  g.boss = g.foes[0];
  g.boss.mendLeft = .01;
  g.p.hp = 300;
  for (let i = 0; i < 3; i++) {
    g.cast('attack');
    g.tick(.68);
  }
  g.cast('irontree');
  g.tick(1.4);
  assert.equal(g.p.hp, 310);
  assert.equal(g.p.arena.cuts.get(g.boss).n, 1);
  assert.equal(g.log('harvest').length, 2);
});

test('a Revenant dodge leaves a blade, but its mark expires and cannot be banked across paths', () => {
  const g = new Deck('revenant');
  g.startDodge();
  assert.equal(g.buffs().find(b => b.id === 'revenant').n, 1);
  g.tick(4.1, 30);
  g.cast('attack');
  g.tick(.6);
  assert.equal(g.log('afterblade').length, 0);
  g.startDodge();
  pickPath(g.s, 'castellan');
  g.syncArena();
  pickPath(g.s, 'revenant');
  g.syncArena();
  g.tick(.5);
  assert.equal(g.p.arena.shades.length, 0);
  assert.equal(g.fx.items.some(it => it.mesh?.renderOrder === 4), false);
});

test('two intersecting shade blades make one crossing with two backstrokes and a delayed burst', () => {
  const g = new Deck('revenant', 32);
  startReport(g, 'Practice');
  g.startDodge();
  g.tick(.5);
  g.in.ground = { x: 0, z: -.5 };
  g.cast('leap');
  g.tick(.78);
  assert.equal(g.buffs().find(b => b.id === 'revenant').n, 2);
  g.p.um = 20;
  g.in.ground = g.foes[0];
  g.cast('attack');
  g.tick(.35);
  assert.equal(g.p.arena.shades.length, 0);
  assert.equal(g.log('afterblade').length, 2);
  close(g.p.um, 20 + 20 + 9 + .35 * 2.5);
  g.tick(.55);
  assert.deepEqual(g.log('afterblade').map(h => h.damage), [205, 205, 115, 115, 330]);
  assert.deepEqual(g.report.paths.revenant, { setup: 2, payoff: 2, final: 1, rank: 5 });
});

test('a shade pays once if a foe walks into its backstroke, even when the outward cut missed', () => {
  for (const outward of [false, true]) {
    const e = foe(outward ? 0 : 5, 2), g = new Deck('revenant', 8, [e]);
    startReport(g, 'Practice');
    g.p.um = 0;
    g.p.arena.shades.push({ x: 0, z: 0, until: 4 });
    wieldShade(g, { school: g.p.arena }, { x: 0, z: 5 });
    assert.equal(g.p.um, outward ? 10 : 0);
    e.x = 0;
    g.tick(.45);
    assert.equal(g.log('afterblade').length, outward ? 2 : 1);
    close(g.p.um, 10 + .45 * 2.5);
    assert.equal(g.report.paths.revenant.payoff, 1);
  }
});

test('a paid Rampart keeps its wall and Verse even if the player swaps to another form', () => {
  const g = new Deck('bloodletter', 18, [foe(-4, 3), foe(4, 3), foe(0, 8)]);
  g.s.socket = { id: 'verse', skill: 'fissure', eclipse: true };
  const cast = g.cast('rampart');
  g.s.mods.fissure = 'fork';
  g.tick(.85);
  assert.ok(cast.gem.fired);
  assert.equal(g.log('fissure').length, 0);
  assert.deepEqual(g.log('rampart').map(h => h.guard), [3, 3]);
  assert.equal(g.log('verse').length, 2);
  close(g.log('verse')[0].mult, 2.05 * .85);
  assert.equal(g.log('verse')[0].launch.z, 6);
  assert.deepEqual([...g.p.arena.cuts.values()].map(m => m.n), [1, 1]);
  close(g.p.um, 75 + .85 * 2.5);
});

test('Pale Cutter sweeps both segments at different frame rates and re-aims at the turn', () => {
  for (const fps of [30, 60, 120]) {
    const g = new Deck('bloodletter', 18, [foe(0, 2), foe(4, 4.5)]);
    g.cast('palecutter');
    g.tick(.52, fps);
    g.p.x = 8;
    g.tick(.65, fps);
    const hits = g.log('palecutter');
    assert.deepEqual(hits.map(h => h.e), g.foes);
    assert.deepEqual(hits.map(h => h.damage), [135, 135]);
    assert.equal(g.tasks.length, 0);
  }
});

test('replacing a school retires its pending effects without cancelling a paid projectile', () => {
  const g = new Deck('bloodletter', 18);
  g.s.socket = { id: 'verse', skill: 'fissure', eclipse: false };
  g.cast('palecutter');
  g.tick(.42);
  assert.equal(g.p.arena.cuts.size, 1);
  pickPath(g.s, 'revenant');
  g.syncArena();
  pickPath(g.s, 'bloodletter');
  g.syncArena();
  g.tick(1.2);
  assert.equal(g.log('palecutter').length, 2);
  assert.equal(g.log('verse').length, 2);
  assert.equal(g.p.arena.cuts.size, 0);
});

test('Catherine Wheel guides the same held channel with a touch stick or the mouse', () => {
  for (const touch of [false, true]) {
    const g = new Deck('bloodletter', 0, [foe(0, 4), foe(4, 0), foe(0, -2)]);
    Object.assign(g.in, { touch, whirl: true });
    g.cast('wheel');
    g.tick(.45);
    assert.equal(g.log('wheel').length, 2);
    assert.ok(g.log('wheel').every(h => h.e === g.foes[0]));
    Object.assign(g.in, { ground: { x: 4, z: 0 }, mx: touch ? 1 : 0 });
    g.tick(.24);
    g.in.whirl = false;
    g.tick(.1);
    assert.equal(g.log('wheel').at(-1).e, g.foes[1]);
    assert.ok(g.log('wheel').every(h => h.damage === 80));
    assert.equal(g.p.act, null);
    close(g.p.um, 100 - 15 * .69 + 2.5 * (.79 - 1/60));
  }
});

test('Secret Passage crosses each body once and shares one fragment between flight and landing', () => {
  const g = new Deck('bloodletter', 18, [foe(0, 2), foe(0, 7), foe(3, 3)]);
  g.in.ground = { x: 0, z: 8 };
  g.s.socket = { id: 'verse', skill: 'leap', eclipse: false };
  g.cast('passage');
  g.tick(1.25);
  assert.deepEqual(g.log('passage').map(h => h.damage), [145, 145, 175]);
  assert.deepEqual([...g.p.arena.cuts.values()].map(m => m.n), [1, 1]);
  assert.equal(g.log('verse').length, 1);
  close(g.log('verse')[0].mult, 1.75 * .65);
});

test('Iron Tree gathers lesser enemies on an anchored target and strikes twice', () => {
  const g = new Deck('castellan', 0, [foe(0, 7), foe(3, 6, 'choir'), foe(-2, 8, 'sentinel')]);
  g.in.ground = g.foes[0];
  g.cast('irontree');
  g.tick(1.4);
  assert.equal(g.log('irontree').length, 6);
  assert.ok(g.log('irontree').every(h => h.damage === 110));
  assert.equal(g.foes[0].z, 7);
  assert.ok(g.foes[1].x < .6);
  assert.equal(g.foes[2].x, -2);
  assert.equal(g.log('irontree').filter(h => h.guard === 2).length, 2);
});

test('The Black Standard stays at the cast site and cannot mitigate a fatal boss attack', () => {
  const g = new Deck('castellan', 0, []);
  g.cast('standard');
  g.tick(.7);
  assert.equal(g.buffs().find(b => b.name === 'Under the standard').n, '−25%');
  g.hurt(100);
  assert.equal(g.p.hp, 925);
  g.p.x += 8;
  g.p.inv = 0;
  g.hurt(100);
  assert.equal(g.p.hp, 825);
  g.p.x = 0;
  g.p.inv = 0;
  g.boss = { who: 'pascal', dmg: 100 };
  g.cast('fissure');
  g.die = () => { g.p.dead = true; };
  g.bossHit(100, g.boss, 'slam');
  assert.ok(g.p.dead);
  assert.equal(g.p.arena.seals, 0);
});

test('At the Crossroads overlaps at a stationary target, Midnight Retinue follows movement', () => {
  const g = new Deck('castellan');
  g.in.ground = g.foes[0];
  g.cast('crossroads');
  g.tick(1.6);
  assert.deepEqual(g.log('crossroads').map(h => h.damage), Array(5).fill(320));
  const r = new Deck('castellan', 0, [foe(), foe(12, 0)]);
  r.cast('retinue');
  r.tick(1.3);
  assert.equal(r.log('retinue').length, 1);
  r.p.x = 12;
  r.tick(3);
  assert.deepEqual(r.log('retinue').map(h => h.e.x), [0, 12, 12, 12, 12]);
  assert.ok(r.log('retinue').every(h => h.damage === 300));
});

test('all six crowns activate on real, legal routes before the current level cap', () => {
  const samples = { c: 'rampart', t: 'wheel', b: 'irontree', w: 'standard', d: 'passage', e: 'crossroads' };
  for (const [arm, { name, st }] of Object.entries(ARENA_CROWNS)) {
    const g = new Deck('castellan');
    const key = arm + 'C', path = D.starPath(g.s.talents, key), id = Object.keys(st)[0];
    assert.equal(path.at(-1), key);
    assert.ok(path.length <= D.LEVEL_CAP);
    for (const k of path) {
      assert.ok(D.canChartStar(g.s, k), k);
      g.s.talents[k] = 1;
      g.s.pts--;
    }
    g.st = D.statsOf(g.s.gear, g.s.talents, g.s.lvl);
    g.syncArena();
    assert.equal(g.st[id], 1, id);
    assert.equal(D.TALENTS[key].name, name);
    assert.equal(sourceName(id), name);
    g.in.whirl = arm === 't';
    g.in.ground = g.foes[0];
    const a = g.cast(samples[arm]);
    assert.ok(a[{ lastHook: 'single', narrowGate: 'gate' }[id] || id], key);
    g.tick(1.6, 30);
    if (arm === 'e') g.cast('attack');
    if (arm === 't') g.in.whirl = false;
    g.tick(.8, 30);
    const hits = g.log(arm === 'b' ? 'irontree' : id);
    assert.ok(hits.length, key);
    assert.ok(hits.every(h => Number.isFinite(h.damage) && h.damage > 0));
  }
});

test('the Battering Ram pays an available dodge once at release, never on cancel', () => {
  for (const [motion, initial, left] of [[0, 2, 0], [1, 2, 1], [0, 0, 0]]) {
    const g = new Deck('castellan');
    Object.assign(g.st, { ram: 1, motion });
    g.p.dodges = initial;
    g.cast('rampart');
    g.tick(.6);
    assert.equal(g.p.dodges, left);
    assert.equal(g.log('ram').length, initial ? 1 : 0);
    if (initial) {
      assert.equal(g.log('ram')[0].guard, 3);
      assert.equal(g.log('ram')[0].damage, 230);
    }
  }
  const g = new Deck('castellan');
  Object.assign(g.st, { ram: 1, motion: 1 });
  g.p.dodges = 2;
  g.cast('fissure');
  g.startDodge();
  g.tick(.9);
  assert.equal(g.log('ram').length, 0);
  assert.equal(g.p.dodges, 1);
});

test('Flywheel slows the channel and fires once on a deliberate release after four pulses', () => {
  for (const id of ['wheel', 'whirl']) {
    const g = new Deck('castellan', 0, [foe(0, 8), foe(-4, 6)]);
    const control = new Deck('castellan', 0, []);
    g.st.flywheel = 1;
    for (const run of [g, control]) {
      Object.assign(run.in, { whirl: true, my: 1, ground: { x: 0, z: 8 } });
      run.cast(id);
      run.tick(.77);
    }
    close(g.p.z, control.p.z * .5);
    assert.equal(g.log('flywheel').length, 0);
    assert.equal(g.buffs().find(b => b.name === 'The Flywheel').n, '4/4');
    g.in.whirl = false;
    g.tick(.3);
    assert.deepEqual(g.log('flywheel').map(h => h.damage), [210]);
    assert.equal(g.log('flywheel')[0].e, g.foes[0]);
  }
  const tap = new Deck('castellan');
  tap.st.flywheel = 1;
  tap.cast('whirl');
  tap.tick(.5);
  assert.equal(tap.log('flywheel').length, 0);
  tap.in.whirl = true;
  tap.cast('whirl');
  tap.tick(.8);
  tap.in.whirl = false;
  tap.startDodge();
  tap.tick(.5);
  assert.equal(tap.log('flywheel').length, 0);
});

test('Last Hook triples one chosen target’s hits for ordinary hooks and both Iron Tree strikes', () => {
  for (const id of ['irontree', 'chain']) {
    const g = new Deck('castellan', 0, [foe(-1, 3), foe(0, 2), foe(1, 3)]);
    g.st.lastHook = 1;
    g.s.mods.chain = id === 'chain' ? 'round' : id;
    g.in.ground = g.foes[2];
    const expected = id === 'chain' ? 360 : 330;
    close(skillPreview(g.st, 'chain', g.s.mods.chain).hit, expected);
    assert.deepEqual(g.chainTargets(0, g.s.mods.chain).got, [g.foes[2]]);
    g.cast(id);
    g.tick(1.5);
    assert.deepEqual(g.log(id).map(h => h.damage), id === 'chain' ? [360] : [330, 330]);
    assert.ok(g.log(id).every(h => h.e === g.foes[2]));
    assert.deepEqual(g.foes.map(e => e.bleed), [0, 0, 4]);
  }
});

test('War Choir halves actual and previewed Roar gain and follows the player, once per foe', () => {
  const g = new Deck('castellan', 0, [foe(0, 2), foe(9, 2, 'choir')]);
  Object.assign(g.st, { warChoir: 1, roargain: 20 });
  g.p.um = 0;
  assert.equal(skillPreview(g.st, 'roar', 'standard').restores, 30);
  g.cast('standard');
  g.st.warChoir = 0;
  g.tick(.8);
  close(g.p.um, 32);
  assert.equal(g.log('warChoir').length, 1);
  assert.equal(g.foes[0].stun, 0);
  g.p.x = 9;
  g.tick(.6);
  g.p.x = 0;
  g.tick(.6);
  assert.deepEqual(g.log('warChoir').map(h => h.e), g.foes);
  assert.equal(g.foes[1].stun, .85);
  assert.ok(g.log('warChoir').every(h => h.mult === 1.8));
  g.tick(7);
  g.foes.push(foe());
  g.tick(.4);
  assert.equal(g.log('warChoir').length, 2);
  assert.equal(g.p.standard, null);
});

test('Narrow Gate shortens flight and calls exactly one sword per endpoint, without retriggering Nightfall', () => {
  const g = new Deck('revenant', 3, [foe(0, .6), foe(0, 4), foe(0, 9)]);
  g.st.narrowGate = 1;
  g.in.ground = { x: 0, z: 9 };
  let ultimates = 0;
  g.onNight = () => ultimates++;
  const cast = g.cast('passage');
  close(cast.z1, 5);
  g.tick(1.3, 30);
  close(g.p.z, 5);
  assert.deepEqual(g.log('narrowGate').map(h => h.damage), [135, 135]);
  assert.deepEqual(g.log('narrowGate').map(h => h.e), g.foes.slice(0, 2));
  assert.equal(ultimates, 0);
});

test('King’s Judgement makes every Nightfall form share a single timed claim per cast', () => {
  for (const id of ['night', 'crossroads', 'retinue', 'rain', 'hole', 'stand']) {
    const g = new Deck('castellan');
    g.st.judgement = 1;
    g.in.ground = g.foes[0];
    if (['rain', 'hole', 'stand'].includes(id)) g.s.mods.night = id;
    const cast = g.cast(['rain', 'hole', 'stand'].includes(id) ? 'night' : id);
    close(skillPreview(g.st, 'night', cast.mod).cd, 32.5);
    close(g.p.cds.night, 32.5);
    g.tick(1.7);
    assert.ok(g.buffs().some(b => b.name === 'King’s Judgement'), id);
    g.cast('attack');
    g.tick(.95);
    g.cast('attack');
    g.tick(1.4);
    assert.deepEqual(g.log('judgement').map(h => h.damage), [650], id);
    assert.ok(!g.buffs().some(b => b.name === 'King’s Judgement'));
  }
});

test('a stale or expired Judgement cannot be reclaimed after a new attempt', () => {
  const g = new Deck('castellan');
  g.st.judgement = 1;
  g.cast('crossroads');
  g.tick(6.4);
  g.cast('attack');
  g.tick(1);
  assert.equal(g.log('judgement').length, 0);
  const next = new Deck('castellan');
  next.st.judgement = 1;
  next.cast('crossroads');
  next.tick(.72);
  next.p.arena = null;
  next.syncArena();
  next.tick(.9);
  assert.equal(next.log('crossroads').length, 0);
  assert.ok(!next.buffs().some(b => b.name === 'King’s Judgement'));
});

test('both faces of Second Verse repeat both passes of the moon blade', () => {
  for (const eclipse of [false, true]) {
    const g = new Deck('bloodletter', 18, [foe(0, 6)]);
    g.s.socket = { id: 'verse', skill: 'fissure', eclipse };
    g.cast('palecutter');
    g.tick(1.75);
    assert.equal(g.log('palecutter').length, 2);
    assert.equal(g.log('verse').length, 2);
    for (const h of g.log('verse')) close(h.mult, 1.35 * (eclipse ? .85 : .65));
    assert.equal(g.p.arena.cuts.get(g.foes[0]).n, 1);
  }
});

test('a broken target converts a swing to an execution without losing path input or marking the splash', () => {
  const g = new Deck('bloodletter', 0, [foe(), foe(1.2, 2)]);
  g.foes[0].broke = 2;
  g.in.ground = g.foes[0];
  assert.equal(g.cast('attack').id, 'execute');
  g.tick(.8);
  assert.equal(g.log('execute').length, 2);
  assert.deepEqual([...g.p.arena.cuts.keys()], [g.foes[0]]);
  const guard = new Deck('castellan');
  guard.cast('fissure');
  guard.hurt(100, guard.foes[0]);
  guard.tick(.8);
  guard.foes[0].broke = 2;
  guard.cast('attack');
  guard.tick(.8);
  assert.equal(guard.log('reprisal').length, 1);
});

test('guarding a held third swing then releasing on the gleam spends both seals at 30, 60 and 120 FPS', () => {
  for (const fps of [30, 60, 120]) {
    const g = new Deck('castellan', 32);
    Object.assign(g.p, { combo: 2, comboT: 1 });
    g.in.attack = true;
    g.press('attack');
    g.tick(.55, fps);
    assert.ok(g.p.act.hold);
    g.hurt(100, g.foes[0]);
    assert.equal(g.p.arena.seals, 1);
    assert.equal(g.p.hp, 960);
    g.in.attack = false;
    g.tick(.9, fps);
    assert.deepEqual(g.log('reprisal').map(h => h.damage), [420, 320]);
  }
});

test('fresh level-one Gladiators can trigger all three openings before spending a star', () => {
  const make = path => {
    const g = new Deck(path);
    Object.assign(g.s, { lvl: 1, pts: 1 });
    g.p.um = 40;
    g.p.arena = null;
    return g;
  };
  const c = make('castellan');
  c.press('fissure');
  c.tick(.12);
  c.hurt(100, c.foes[0]);
  c.tick(.55);
  c.press('attack');
  c.tick(.55);
  assert.equal(c.log('reprisal').length, 1);

  const b = make('bloodletter');
  for (let i = 0; i < 2; i++) {
    b.press('attack');
    b.tick(.54);
  }
  b.in.whirl = true;
  b.tick(.36);
  assert.equal(b.log('harvest')[0].damage, 220);

  const r = make('revenant');
  r.press('dodge');
  r.tick(.52);
  r.in.ground = r.foes[0];
  r.press('attack');
  r.tick(.55);
  assert.equal(r.log('afterblade')[0].damage, 205);
});

test('XP stops at the live cap even when one kill spans two levels and the report keeps counting', () => {
  for (const job of Object.keys(D.CLASSES)) {
    const g = new Deck('castellan');
    g.s = Object.assign(fresh(job), { lvl: 38, pts: 38 });
    D.selectClass(g.s);
    const seen = [];
    g.stats = () => g.st;
    g.ui.level = level => seen.push(level);
    g.fx.levelUp = noop;
    startReport(g, 'Practice');
    const payout = D.xpFor(38) + D.xpFor(39) + 7;
    g.xp(payout);
    g.xp(D.xpFor(40) * 300);
    assert.deepEqual(seen, [39, 40]);
    assert.equal(g.s.pts, 40);
    assert.equal(g.s.lvl, 40);
    assert.equal(g.s.xp, 0);
    assert.equal(g.report.spoils.xp, payout + D.xpFor(40) * 300);
  }
  D.selectClass();
});

test('Dread boosts the same hits on rulers and crowds and never overwrites a natural opening', () => {
  const g = new Deck('castellan', 0, [foe(), foe(0, 2, 'mob')]);
  g.s.mods.roar = 'dread';
  g.cast('roar');
  g.tick(.6);
  for (const e of g.foes) {
    assert.ok(e.dreadUntil > g.time);
    assert.equal(g.hit(e, 1), 156);
    e.vuln = 1;
    assert.equal(g.hit(e, 1), e.kind === 'boss' ? 195 : 176);
    e.vuln = 0;
  }
  g.time += 9;
  g.p.roar = 0;
  assert.equal(g.hit(g.foes[0], 1), 100);
});
