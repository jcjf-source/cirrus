// The rules: movement, combat, enemies, the boss, loot and travel. Rendering lives in the other modules.
import { T, glowMat, TAU, clamp, lerp, damp, angDiff, rand, pick, toon, box, Geo, ico, tor, cone } from './gfx.js';
import { World, layout, chestMesh } from './world.js';
import { Hero, foeModel } from './models.js';
import { FX, Trail, DANGER } from './fx.js';
import { sfx, setMood } from './audio.js';
import { Post } from './post.js';
import * as D from './data.js';

const SAVE = 'cirrus.save.v1', O = new T.Object3D();
const fresh = () => ({ v: 1, lvl: 1, xp: 0, pts: 1, shards: 0, gear: { sword: D.starter() }, bag: [], talents: { root: 1 }, mods: {}, tier: 0, seed: 11, pal: 'dawn', omens: [], isle: '', kills: 0, first: true, clears: 0 });

export class Game {
  constructor(canvas, input) {
    this.in = input; this.ui = null;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; this.maxPR = Math.min(devicePixelRatio || 1, 2); this.pr = Math.min(this.maxPR, input.touch ? 1.6 : 2);
    this.post = new Post(r); this.quality = input.touch ? 1 : 2; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(42, 1, .5, 420); this.look = new T.Vector3(); this.shakeV = 0;
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1.3); this.sun = new T.DirectionalLight(0xffffff, 2.45); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536); const c = this.sun.shadow.camera; c.left = c.bottom = -19; c.right = c.top = 19; c.near = 1; c.far = 90; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .04; this.scene.add(this.hemi, this.sun, this.sun.target);
    this.fx = new FX(this.scene); this.hero = new Hero(this.scene); this.trail = new Trail(this.scene);
    const bg = ico(1, 2); this.bolts = []; this.boltA = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: DANGER }), 220); this.boltB = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: 0xfff2dc }), 220); for (const b of [this.boltA, this.boltB]) { b.frustumCulled = false; this.scene.add(b); }
    const ar = new T.Shape(); ar.moveTo(0, .55); ar.lineTo(.42, -.2); ar.lineTo(0, .02); ar.lineTo(-.42, -.2); this.arrow = new T.Mesh(new T.ShapeGeometry(ar).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x4a2ba8, side: T.DoubleSide, transparent: true, opacity: .85 })); this.scene.add(this.arrow);
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(20,6,48,.62)'); g.addColorStop(.5, 'rgba(20,6,48,.36)'); g.addColorStop(1, 'rgba(20,6,48,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); this.blob = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }), 70); this.blob.frustumCulled = false; this.scene.add(this.blob); }
    this.mode = 'title'; this.paused = false; this.time = 0; this.freeze = 0; this.slow = 1; this.nums = []; this.foes = []; this.loot = []; this.tasks = []; this.p = null;
    this.s = this.load() || fresh(); this.resize();
  }
  /* ---------- save ---------- */
  load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 && s.gear ? { ...fresh(), ...s } : null; } catch { return null; } }
  save() { try { localStorage.setItem(SAVE, JSON.stringify(this.s)); } catch { /* private mode: play on without saving */ } }
  wipe() { try { localStorage.removeItem(SAVE); } catch { /* nothing to clear */ } this.s = fresh(); }

  /* ---------- islands ---------- */
  build() {
    const s = this.s; this.fx.clear(); for (const e of this.foes) e.m.free(); for (const l of this.loot) l.g.removeFromParent(); this.foes = []; this.loot = []; this.bolts = []; this.tasks = []; this.world?.dispose();
    const lay = layout(s.seed, s.first); s.isle = lay.name; const w = this.world = new World(this.scene, lay, s.pal, !this.in.touch), pal = D.PALETTES[s.pal];
    this.hemi.color.set(pal.hemi[0]); this.hemi.groundColor.set(pal.hemi[1]); this.sun.color.set(pal.sun); this.seen = {}; this.boss = null; this.bossDead = false; this.cleared = {}; this.check = { x: 0, z: 0 };
    this.populate(lay); const v = lay.P.findIndex(p => p.kind === 'vault'); this.chest = null;
    if (v > 0) { const p = lay.P[v], g = chestMesh(w.mat), x = p.x + Math.sin(p.a) * 4.5, z = p.z - Math.cos(p.a) * 4.5; g.position.set(x, 0, z); g.rotation.y = Math.atan2(p.x - x, p.z - z); w.g.add(g); w.solids.push({ x, z, r: .9 }); this.chest = { x, z, g, v, open: false }; }
  }
  omen(id) { return this.s.omens.includes(id); }
  populate(lay) {
    const mul = this.omen('horde') ? 1.4 : 1, S = this.s.first;
    const packs = { meadow: [[['wisp', 4], ['votary', 1]], [['votary', 3], ['choir', 2]]], ruins: [[['votary', 3], ['choir', 2]], [['wisp', 6]], [['votary', 2], ['choir', 2], ['candle', 1]]], grove: [[['hart', 1], ['wisp', 5]], [['votary', 4], ['choir', 1]], [['hart', 1], ['choir', 3], ['candle', 1]]], vault: [[['votary', 3], ['candle', 1]]] };
    const pool = [[['wisp', 6], ['choir', 1]], [['votary', 4], ['candle', 1]], [['hart', 2], ['choir', 1]], [['choir', 4], ['candle', 1]], [['votary', 2], ['hart', 1], ['wisp', 3]], [['choir', 3], ['wisp', 4]]];
    lay.P.forEach((p, i) => {
      if (p.kind === 'dock') { if (S) for (let k = 0; k < 3; k++) this.spawn('wisp', p.x + rand(-3, 3), p.z - 4.5 + rand(-1, 1), i, 'd'); return; }
      if (p.boss) { this.bossAt = i; return; }
      const list = S || p.kind === 'vault' ? packs[p.kind] : [pick(pool), pick(pool), pick(pool), ...(this.s.tier > 2 ? [pick(pool)] : [])], b = lay.B.find(q => q.b === i), from = lay.P[b.a], ux = (p.x - from.x), uz = (p.z - from.z), d = Math.hypot(ux, uz);
      list.forEach((pk, n) => { const f = p.kind === 'vault' ? .1 : lerp(-.12, .58, list.length > 1 ? n / (list.length - 1) : .5), side = (n % 2 ? 1 : -1) * p.r * .22, cx = p.x + ux / d * p.r * f - uz / d * side, cz = p.z + uz / d * p.r * f + ux / d * side; let lead = p.kind === 'vault' || (S && p.kind === 'grove' && n === 2) || this.omen('elite') || (!S && Math.random() < .3);
        for (const [k, c] of pk) for (let j = 0; j < Math.max(1, Math.round(c * (k === 'candle' ? 1 : mul))); j++) { const el = lead && k !== 'wisp' && k !== 'candle'; if (el) lead = false; const a = rand(TAU), q = rand(.5, 3.4); this.spawn(k, cx + Math.sin(a) * q, cz + Math.cos(a) * q, i, i + '-' + n, el); } });
    });
  }
  spawn(kind, x, z, plat, pack, elite, alert) {
    const d = D.FOES[kind], m = foeModel(kind), t = this.s.tier, hp = d.hp * D.scaleHp(t) * (this.omen('tough') ? 1.35 : 1) * (elite ? 4.2 : 1), o = { x, z };
    this.world.clampPos(o, d.r); m.root.position.set(o.x, 0, o.z); if (elite) m.root.scale.setScalar(1.32); this.scene.add(m.root);
    const e = { kind, d, m, x: o.x, z: o.z, hx: o.x, hz: o.z, vx: 0, vz: 0, hp, max: hp, r: d.r * (elite ? 1.25 : 1), face: rand(TAU), st: 'idle', t: rand(2), cd: rand(.4, 1.6), stun: 0, vuln: 0, bleed: 0, shield: 0, flash: 0, mv: 0, plat, pack, elite: elite ? pick(D.TRAITS) : null, name: elite ? pick(D.ELITE_NAMES) + ', ' + d.name : d.name, dmg: d.dmg * D.scaleDmg(t) * (this.omen('glare') ? 1.25 : 1) * (elite ? 1.25 : 1), ph: rand(9), sp: (this.omen('swift') ? 1.2 : 1) * (elite && 0 ? 1 : 1) };
    if (e.elite?.id === 'quick') e.sp *= 1.35; if (alert) { e.st = 'chase'; e.born = .5; } this.foes.push(e); return e;
  }
  warm() { // compile every effect and creature up front, so the first fight does not stutter
    const f = this.fx; f.decal('circle', 0, 0, { r: 1 }); f.ring(0, 0, 1); f.slash(0, 0, 0, 0, 1, 1, 1); f.pool(0, 0, 1, 1); f.beam(0, 0, 1, DANGER, 1); this.keepWarm = f.items.map(i => i.mesh); for (const k in D.FOES) { const m = foeModel(k); this.scene.add(m.root); this.keepWarm.push(m.root); } this.r.compile(this.scene, this.cam); for (const m of this.keepWarm) m.removeFromParent(); f.items = [];
  }
  begin() { // place the player at the start of the current island
    this.build(); const st = this.stats(); this.p = { x: 0, z: 2.5, vx: 0, vz: 0, hp: st.life, um: 40, act: null, cds: {}, leaps: 2, dodge: 0, dodges: 2, inv: 0, combo: 0, comboT: 0, flasks: 3, sip: 0, roar: 0, dead: 0, buf: null, bufT: 0, moving: 0, hold: 0 };
    this.hero.face = Math.PI; this.mode = 'play'; this.slow = 1; this.look.set(0, 0, 2); this.camZoom = 1; this.refreshSword(); setMood(0); this.enter(0); this.save();
  }
  refreshSword() { const g = this.s.gear.sword; if (g) this.hero.setSword(g.base, g.rarity); this.trail.u.b.value.set(this.hero.edge); }
  stats() { const s = this.st = D.statsOf(this.s.gear, this.s.talents, this.s.lvl); return s; }
  enter(i) { if (i < 0 || this.seen[i]) return; this.seen[i] = 1; const p = this.world.lay.P[i], L = D.LINES[p.kind]; if (i) this.check = this.entry(i); if (this.s.first) this.ui.banner(...L); else if (i === 0) this.ui.banner(this.s.isle, 'Tier ' + (this.s.tier + 1) + (this.s.omens.length ? ' · ' + this.s.omens.map(o => D.OMENS.find(q => q.id === o).name).join(', ') : '')); else if (p.kind === 'vault' || p.boss) this.ui.banner(...L); }
  entry(i) { const L = this.world.lay, b = L.B.find(q => q.b === i), p = L.P[i], f = L.P[b.a], d = Math.hypot(f.x - p.x, f.z - p.z); return { x: p.x + (f.x - p.x) / d * (p.r + 1), z: p.z + (f.z - p.z) / d * (p.r + 1) }; }

  /* ---------- helpers ---------- */
  after(t, f) { this.tasks.push(dt => { t -= dt; if (t <= 0) { f(); return false; } return true; }); }
  shake(v) { this.shakeV = Math.min(1.1, Math.max(this.shakeV, v)); }
  near(x, z, r, f) { for (const e of [...this.foes]) if (!e.dead && Math.hypot(e.x - x, e.z - z) < r + e.r) f(e); }
  num(e, txt, kind) { this.nums.push({ x: e.x + rand(-.4, .4), y: (e.m ? Math.min(e.m.h, 3.4) : 2) + .2, z: e.z, txt, kind, t: 0 }); if (this.nums.length > 60) this.nums.shift(); }
  target(range = 9) { const p = this.p, i = this.in; let fx = i.mx, fz = i.my; if (Math.hypot(fx, fz) < .2) { fx = Math.sin(this.hero.face); fz = Math.cos(this.hero.face); } let b = null, bs = Infinity; for (const e of this.foes) { if (e.dead || e.born > 0) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) - e.r; if (d > range) continue; const s = d - (dx * fx + dz * fz) / (d + e.r + .01) * 1.8 - (this.boss === e ? -.5 : 0); if (s < bs) { bs = s; b = e; } } return b; }
  aim() { const p = this.p, i = this.in; if (!i.touch && i.ground) return Math.atan2(i.ground.x - p.x, i.ground.z - p.z); const t = this.target(); if (t) return Math.atan2(t.x - p.x, t.z - p.z); return Math.hypot(i.mx, i.my) > .2 ? Math.atan2(i.mx, i.my) : this.hero.face; }

  /* ---------- damage ---------- */
  hit(e, mult, o = {}) {
    if (e.dead || e.immune || e.born > .2) return; const s = this.st, p = this.p; let crit = o.crit || (!o.dot && Math.random() < s.crit), d = rand(s.min, s.max) * mult * (1 + s.inc + (o.src ? s['s_' + o.src] || 0 : 0));
    if (p.roar > 0) d *= 1.3; if (crit) d *= 1.5 + s.critd; if (e.vuln > 0) d *= 1.35; if (s.execute && e.hp < e.max * .3) d *= 1 + s.execute; if (s.eclipse && p.hp < s.life / 2) d *= 1.35;
    d = Math.max(1, Math.round(d)); if (e.shield > 0) { const a = Math.min(e.shield, d); e.shield -= a; e.hp -= d - a; } else e.hp -= d;
    e.flash = 1; this.num(e, d, crit ? 'crit' : o.dot ? 'dot' : ''); this.alert(e);
    const dx = e.x - p.x, dz = e.z - p.z, l = Math.hypot(dx, dz) || 1, big = e.kind === 'boss', kn = (o.knock ?? 4) * (big ? 0 : e.elite ? .35 : e.kind === 'hart' ? .5 : 1);
    if (!o.dot) { e.vx += dx / l * kn; e.vz += dz / l * kn; const y = Math.min(1.5, e.m.h * .55); this.fx.burst(e.x - dx / l * e.r, y, e.z - dz / l * e.r, crit ? 9 : 4, [0xffffff, 0xc7a2ff, this.hero.edge], crit ? 8 : 5, { s: .28 }); this.fx.shards(e.x, y, e.z, crit ? 4 : 2, [0xffffff, 0xffd98a], 4, dx / l * 3, dz / l * 3); sfx(crit ? 'crit' : 'hit');
      this.freeze = Math.max(this.freeze, crit ? .055 : .028); this.shake(crit ? .28 : .12); if (s.loh) this.heal(s.loh, 1); if (p.roar > 0 && this.s.mods.roar === 'blood') this.heal(d * .06 + 2, 1); }
    if (o.stun && !big) { e.stun = Math.max(e.stun, o.stun * (e.elite ? .5 : 1)); this.cancel(e); } else if (!o.dot && !e.elite && ['wisp', 'choir', 'votary', 'candle'].includes(e.kind) && mult >= 1.4) { e.stun = Math.max(e.stun, .3); this.cancel(e); }
    if (e.hp <= 0) this.slay(e); return d;
  }
  heal(v, quiet) { const p = this.p; if (p.dead) return; p.hp = Math.min(this.st.life, p.hp + v); if (!quiet) this.num({ x: p.x, z: p.z }, '+' + Math.round(v), 'heal'); }
  cancel(e) { if (e.tele) { this.fx.kill(e.tele); e.tele = null; } if (e.st === 'wind' || e.st === 'charge') { e.st = 'chase'; e.cd = 1; } e.m.atk = 0; }
  alert(e) { if (e.st !== 'idle') return; for (const f of this.foes) if (f.pack === e.pack && f.st === 'idle') { f.st = 'chase'; f.cd = rand(.2, 1.2); } }
  slay(e) {
    e.dead = true; this.cancel(e); if (e.beam) { e.beam.removeFromParent(); e.beam = null; } const p = this.p, s = this.s, w = e.kind === 'boss'; if (w) return this.bossDie(e);
    s.kills++; sfx('shatter'); const y = Math.min(1.4, e.m.h * .5), n = e.elite ? 26 : e.kind === 'wisp' ? 6 : 13, dx = e.x - p.x, dz = e.z - p.z, l = Math.hypot(dx, dz) || 1; this.fx.shards(e.x, y, e.z, n, [0xffffff, 0xffe9d8, 0xffd070, 0xf7c5c5], 6, dx / l * 5, dz / l * 5); this.fx.burst(e.x, y, e.z, e.elite ? 22 : 9, [0xffd98a, 0xffffff, 0xffb27a], 6, { vy: 3, s: .5 }); this.fx.beam(e.x, e.z, e.r * .8, 0xffe7a8, .4, 8); if (e.elite) { this.shake(.5); this.freeze = .09; this.fx.ring(e.x, e.z, 6, 0xffd070, .6); sfx('boom'); }
    e.m.free(); this.foes = this.foes.filter(f => f !== e); this.xp(e.d.xp * (e.elite ? 5 : 1) * Math.pow(1.33, s.tier)); this.drop(e); if (this.st.killheal) this.heal(this.st.life * this.st.killheal, 1); p.um = Math.min(100, p.um + 2); p.sip += e.elite ? 6 : 1; if (p.sip >= 12) { p.sip -= 12; if (p.flasks < 3) { p.flasks++; this.ui.toast('Duskwater refilled'); } }
    if (this.st.myth.crown && p.cds.night > 0) p.cds.night -= 1; if (this.st.myth.heart && !e.chainKill) { const x = e.x, z = e.z; this.after(.12, () => { this.fx.ring(x, z, 3.2, 0x9a6bff, .4); this.fx.burst(x, 1, z, 12, [0x2a0f66, 0x9a6bff], 7); this.near(x, z, 3, f => { f.chainKill = true; this.hit(f, .9, { knock: 5 }); if (!f.dead) f.chainKill = false; }); }); }
    if (!this.foes.some(f => f.plat === e.plat) && !this.cleared[e.plat]) { this.cleared[e.plat] = 1; if (this.world.lay.P[e.plat].kind !== 'dock') { this.ui.toast('The light here is out'); p.flasks = Math.min(3, p.flasks + 1); } }
  }
  xp(v) { const s = this.s; s.xp += v; while (s.xp >= D.xpFor(s.lvl) && s.lvl < 40) { s.xp -= D.xpFor(s.lvl); s.lvl++; s.pts++; this.stats(); this.p.hp = this.st.life; sfx('level'); this.fx.ring(this.p.x, this.p.z, 6, 0x9a6bff, .8); this.fx.beam(this.p.x, this.p.z, 1.2, 0x7a4dff, .9); this.fx.burst(this.p.x, 1, this.p.z, 26, [0x9a6bff, 0xffffff, 0x2a0f66], 8, { vy: 5 }); const k = D.ORDER.find(q => D.SKILLS[q].lvl === s.lvl); this.ui.level(s.lvl, k); } }
  hurt(d, src, kind) {
    const p = this.p; if (p.dead || p.inv > 0 || this.mode !== 'play') return false; const s = this.st; d *= 1 - s.armour / (s.armour + 95 * Math.pow(1.17, this.s.tier)); if (p.act?.id === 'whirl' && s.stormeye) d *= .8; if (s.eclipse && p.hp < s.life / 2) d *= .8; if (p.act?.id === 'leap') d *= .5;
    d = Math.max(1, Math.round(d)); p.hp -= d; this.num({ x: p.x, z: p.z }, '-' + d, 'hurt'); this.hero.mat.userData.u.uFlashC.value.set(DANGER); this.hero.mat.userData.u.uFlash.value = .8; this.shake(.35); sfx('hurt'); this.ui.hurt(); if (p.hp <= 0) this.die(); return true;
  }
  die() { const p = this.p; p.hp = 0; p.dead = 1; p.act = null; this.hero.stop(); this.slow = .25; sfx('death'); this.fx.burst(p.x, 1, p.z, 40, [0x1a0b3d, 0x7a4dff, 0xc7a2ff], 7, { vy: 4, l: 1.4 }); this.after(.55, () => { this.slow = 1; this.mode = 'dead'; this.ui.died(); }); }
  revive() {
    const p = this.p, L = this.world.lay; this.bolts = []; if (this.boss) { const b = this.boss; this.boss = null; this.world.lock = null; b.dead = true; this.cancel(b); b.m.free(); this.fx.clear(); this.tasks = []; this.foes = this.foes.filter(f => f !== b && f.pack !== 'boss' || (f.m.free(), false)); this.seen[this.bossAt] = 0; setMood(0); }
    p.x = this.check.x; p.z = this.check.z; p.hp = this.st.life; p.um = 50; p.dead = 0; p.inv = 2; p.flasks = 3; p.act = null; p.cds = {}; for (const f of this.foes) { this.cancel(f); f.x = f.hx; f.z = f.hz; f.st = 'idle'; f.hp = Math.max(f.hp, f.max * .5); } this.hero.root.visible = true; this.mode = 'play'; this.slow = 1; this.fx.beam(p.x, p.z, 1.3, 0x7a4dff, .8);
  }

  /* ---------- player ---------- */
  can(id) { const p = this.p, k = D.SKILLS[id]; if (this.s.lvl < k.lvl) return 'lvl'; if (id === 'leap' && this.s.mods.leap === 'twice' ? p.leaps < 1 : p.cds[id] > 0) return 'cd'; if (p.um < k.cost) return 'um'; return ''; }
  press(id) { if (this.mode !== 'play' || !this.p || this.p.dead) return; this.p.buf = id; this.p.bufT = .28; }
  flask() { const p = this.p; if (!p || p.dead || p.flasks < 1 || p.drink > 0 || p.hp >= this.st.life) return sfx('deny'); p.flasks--; p.drink = .7; sfx('drink'); this.num({ x: p.x, z: p.z }, 'Duskwater', 'heal'); }
  startDodge() {
    const p = this.p, max = this.st.motion ? 2 : 1; p.dodges = Math.min(p.dodges, max); if (p.dodges < 1 || p.act?.id === 'leap') return false; p.dodges--; const i = this.in, m = Math.hypot(i.mx, i.my) > .2, a = m ? Math.atan2(i.mx, i.my) : this.hero.face; p.act = { id: 'dodge', t: 0, dur: .44, a }; p.inv = Math.max(p.inv, .38); this.hero.face = a; this.hero.spin = 0; this.hero.play('roll', .44); sfx('dodge'); p.sure = !!this.st.motion; this.fx.burst(p.x, .3, p.z, 7, [0xffffff, 0xd9c6ff], 4, { s: .5 });
    if (this.st.myth.wing) { const x = p.x, z = p.z; this.fx.pool(x, z, 1.6, .6); this.after(.5, () => { this.boom(x, z, 3, 1.6, { src: null }); }); } return true;
  }
  boom(x, z, r, mult, o = {}) { this.fx.ring(x, z, r, o.c || 0x7a4dff, .45); this.fx.burst(x, .5, z, 14, [0x2a0f66, 0x9a6bff, 0xffffff], r * 2.6); for (let i = 0; i < r * 2.2; i++) { const a = rand(TAU), d = rand(.2, .9) * r; this.fx.spike(x + Math.sin(a) * d, z + Math.cos(a) * d, .55, d * .02); } this.near(x, z, r, e => this.hit(e, mult, { knock: 6, ...o })); this.shake(.35); sfx('boom'); }
  start(id) {
    const p = this.p, h = this.hero, s = this.st, sp = (1 + s.aspd) * (p.roar > 0 ? 1.2 : 1), k = D.SKILLS[id];
    if (id === 'attack') { const n = p.comboT > 0 ? p.combo : 0; h.face = this.aim(); const dur = (n === 2 ? .66 : .5) / sp; p.act = { id, n, t: 0, dur, at: (n === 2 ? .53 : .4), fired: false }; h.play('swing' + n, dur); p.combo = (n + 1) % 3; p.comboT = dur + .55; const t = this.target(5.5); if (t && this.in.touch) { const d = Math.hypot(t.x - p.x, t.z - p.z) - t.r; if (d > 1.7) { p.vx += Math.sin(h.face) * Math.min(9, (d - 1.2) * 4.5); p.vz += Math.cos(h.face) * Math.min(9, (d - 1.2) * 4.5); } } return; }
    const why = this.can(id); if (why) { if (p.denyT !== id + why) { p.denyT = id + why; sfx('deny'); this.ui.deny(id, why); this.after(.5, () => { p.denyT = null; }); } p.buf = null; return; }
    if (id !== 'whirl') { p.um -= k.cost; if (id === 'leap' && this.s.mods.leap === 'twice') { p.leaps--; } else p.cds[id] = k.cd * (1 - s.cdr); }
    h.spin = 0; if (id !== 'roar') h.face = this.aim();
    if (id === 'fissure') { p.act = { id, t: 0, dur: .56 / sp, at: .52 }; h.play('slam', .56 / sp); sfx('heavy'); }
    if (id === 'whirl') { p.act = { id, t: 0, dur: 1e9, tick: 0, n: 0, spun: 0 }; h.play('spin', 1e9); }
    if (id === 'leap') { let tx, tz; const R = 9, i = this.in, t = this.target(R + 1); if (!i.touch && i.ground) { tx = i.ground.x; tz = i.ground.z; } else if (t) { tx = t.x - Math.sin(h.face) * .8; tz = t.z - Math.cos(h.face) * .8; } else { tx = p.x + Math.sin(h.face) * 7; tz = p.z + Math.cos(h.face) * 7; } const d = Math.hypot(tx - p.x, tz - p.z), q = Math.min(1, R / (d || 1)), g = this.world.clampPos({ x: p.x + (tx - p.x) * q, z: p.z + (tz - p.z) * q }); p.act = { id, t: 0, dur: .72, x0: p.x, z0: p.z, x1: g.x, z1: g.z }; h.play('leap', .78); p.inv = Math.max(p.inv, .55); sfx('swing', 1); this.fx.burst(p.x, .2, p.z, 10, [0xffffff, 0xd9c6ff], 5, { s: .5 }); }
    if (id === 'chain') { p.act = { id, t: 0, dur: .5, at: .42 }; h.play('throw', .5); }
    if (id === 'roar') { p.act = { id, t: 0, dur: .62, at: .42 }; h.play('roar', .62); }
    if (id === 'night') { p.act = { id, t: 0, dur: .7, at: .5 }; h.play('night', .7); p.inv = Math.max(p.inv, .5); }
  }
  fire(a) {
    const p = this.p, h = this.hero, s = this.st, f = h.face, ar = 1 + s.area, md = this.s.mods[a.id], sx = Math.sin(f), sz = Math.cos(f);
    if (a.id === 'attack') {
      let n = 0; const crit = p.sure; p.sure = false; const rg = 3.5 * Math.sqrt(ar);
      if (a.n < 2) { sfx('swing', a.n); this.fx.slash(p.x + sx * .2, 1.05, p.z + sz * .2, f, rg, 3.1, a.n ? 1 : -1, { c2: h.edge, tilt: a.n ? .12 : -.12 }); this.near(p.x, p.z, rg - .3, e => { if (Math.abs(angDiff(f, Math.atan2(e.x - p.x, e.z - p.z))) < 1.45 || Math.hypot(e.x - p.x, e.z - p.z) < e.r + .7) { this.hit(e, 1, { crit }); n++; } }); }
      else { sfx('heavy'); const x = p.x + sx * 2.1, z = p.z + sz * 2.1, r = 2.35 * Math.sqrt(ar); this.fx.ring(x, z, r + .4, 0x5a35c8, .35); for (let i = 0; i < 6; i++) this.fx.spike(x + rand(-1, 1) * r * .6, z + rand(-1, 1) * r * .6, .5, i * .012); this.shake(.24); this.near(x, z, r, e => { this.hit(e, 1.75, { crit, knock: 8 }); n++; }); if (s.myth.daybreak) this.fissure(f, .5); }
      if (n) p.um = Math.min(100, p.um + (9 + Math.min(4, n - 1) * 2.5) * (1 + s.gain));
    }
    if (a.id === 'fissure') { const go = m => { for (const d of md === 'fork' ? [-.42, 0, .42] : [0]) this.fissure(f + d, m * (md === 'fork' ? .65 : 1), p.x, p.z); }; go(1); if (md === 'after') { const x = p.x, z = p.z; this.after(.6, () => this.fissure(f, .7, x, z)); } }
    if (a.id === 'chain') this.chain(f, md);
    if (a.id === 'roar') { sfx('roar'); p.roar = 8; p.um = Math.min(100, p.um + 40); this.shake(.6); for (let i = 0; i < 3; i++) this.after(i * .1, () => this.fx.ring(p.x, p.z, 5 + i * 2.4, i % 2 ? 0xc7a2ff : 0x4a1c9a, .55)); this.near(p.x, p.z, 8, e => { this.alert(e); if (e.kind !== 'boss') { e.stun = Math.max(e.stun, .45); this.cancel(e); } if (md === 'dread') { e.vuln = 8; this.num(e, 'Dread', 'dot'); } }); }
    if (a.id === 'night') {
      const i = this.in, t = this.target(12); let x, z; if (!i.touch && i.ground) { const d = Math.hypot(i.ground.x - p.x, i.ground.z - p.z), q = Math.min(1, 11 / (d || 1)); x = p.x + (i.ground.x - p.x) * q; z = p.z + (i.ground.z - p.z) * q; } else if (t) { x = t.x; z = t.z; } else { x = p.x + sx * 5; z = p.z + sz * 5; }
      if (md === 'rain') { const L = this.foes.filter(e => !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 13).sort(() => Math.random() - .5); for (let k = 0; k < 7; k++) this.after(k * .13, () => { const e = L[k % (L.length || 1)], q = e && !e.dead ? e : { x: x + rand(-4, 4), z: z + rand(-4, 4) }; this.skySword(q.x + rand(-.5, .5), q.z + rand(-.5, .5), 2.4, 3 * ar ** .5, 2.7, .32); }); }
      else if (md === 'hole') { this.fx.pool(x, z, 6.4 * ar, 1.7); let l = 1.05; this.tasks.push(dt => { l -= dt; this.near(x, z, 9 * ar, e => { if (e.kind === 'boss') return; const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz) || 1, v = Math.min(d, 9 * dt * (e.elite ? .5 : 1)); e.x += dx / d * v; e.z += dz / d * v; e.stun = Math.max(e.stun, .1); this.alert(e); }); return l > 0; }); this.after(.75, () => this.skySword(x, z, 6, 5.6 * ar, 9.5, .5)); }
      else { this.fx.pool(x, z, 5.4 * ar, 1.1); this.skySword(x, z, 6, 5.4 * ar, 9, .6); }
    }
  }
  skySword(x, z, size, r, mult, fall) {
    const g = new T.Group(); for (const c of this.hero.sword.children) { const m = new T.Mesh(c.geometry, c.material.type === 'MeshBasicMaterial' ? glowMat() : toon()); g.add(m); } g.rotation.set(Math.PI, rand(TAU), .12); g.scale.setScalar(size);
    const dur = fall + .75; let done = false; this.fx.add(g, dur, t => { const s = t * dur, k = clamp(s / fall, 0, 1); g.position.set(x, 2 * size + (1 - k ** 3) * 38 - .3 * size - Math.max(0, s - fall - .45) * size * 5, z); if (k >= 1 && !done) { done = true; const big = size > 4; this.boom(x, z, r, mult, { src: 'night', knock: big ? 12 : 5, stun: big ? 1 : .3 }); if (big) { this.shake(1.1); this.freeze = .1; sfx('big'); this.fx.ring(x, z, r * 1.5, 0xc7a2ff, .7); this.fx.beam(x, z, r * .5, 0x4a1c9a, .5, 18); this.fx.shards(x, .5, z, 26, [0x2c2350, 0x7a5fd0, 0xb8a4f0], 12); } } });
  }
  fissure(f, mult, x = this.p.x, z = this.p.z) { const sx = Math.sin(f), sz = Math.cos(f), L = 10 * (1 + this.st.area), hit = new Set(); let d = .8, n = 0; sfx('boom'); this.shake(.38); this.tasks.push(dt => { d += 30 * dt; while (n < d) { const X = x + sx * n, Z = z + sz * n; if (n > .8) { this.fx.spike(X + rand(-.4, .4), Z + rand(-.4, .4), lerp(.8, 1.35, n / L)); this.fx.spike(X + rand(-.8, .8), Z + rand(-.8, .8), .55); if (Math.random() < .5) this.fx.burst(X, .4, Z, 2, [0x9a6bff, 0x2a0f66], 4); } n += .48; } this.near(x + sx * d, z + sz * d, 1.35 * (1 + this.st.area), e => { if (!hit.has(e)) { hit.add(e); this.hit(e, D.SKILLS.fissure.mult * mult, { src: 'fissure', knock: 5 }); } }); return d < L; }); }
  chain(f, md) {
    const p = this.p, round = md === 'round', R = (round ? 7 : 9.5) * (1 + this.st.area * .5), got = []; sfx('chain'); this.near(p.x, p.z, R, e => { if (round || Math.abs(angDiff(f, Math.atan2(e.x - p.x, e.z - p.z))) < .62 || Math.hypot(e.x - p.x, e.z - p.z) < 1.6) got.push(e); }); if (round) { this.fx.slash(p.x, .9, p.z, f, R, TAU * .98, 1, { dur: .4, c: 0x120a2a }); }
    const link = (tx, tz, e) => { const g = new Geo(); for (let i = 0; i < 16; i++) g.add(tor(.13, .045, 8), i % 2 ? 0x2c2350 : 0x7a5fd0, { p: [0, 0, (i + .5) / 16], r: [i % 2 ? 1.57 : 0, 1.57, 0], s: [.6, 1, 1] }); const m = new T.Mesh(g.build(), toon()), hk = new T.Mesh(new Geo().add(cone(.16, .55, 5), [0x7a5fd0, 0xffffff], { r: [1.57, 0, 0] }).build(), m.material), w = new T.Group(); w.add(m, hk); this.fx.add(w, .42, t => { const k = t < .3 ? t / .3 : 1, X = e && !e.dead && t > .3 ? e.x : lerp(p.x, tx, k), Z = e && !e.dead && t > .3 ? e.z : lerp(p.z, tz, k), d = Math.max(.1, Math.hypot(X - p.x, Z - p.z)), kk = !e && t > .3 ? 1 - (t - .3) / .7 : 1; w.position.set(p.x, 1.1, p.z); w.rotation.y = Math.atan2(X - p.x, Z - p.z); m.scale.set(1, 1, d * kk); hk.position.z = d * kk; }); };
    if (!got.length && !round) link(p.x + Math.sin(f) * R, p.z + Math.cos(f) * R); got.forEach((e, i) => { link(e.x, e.z, e); this.after(.13, () => { if (e.dead) return; this.hit(e, D.SKILLS.chain.mult, { src: 'chain', knock: 0, stun: .8 }); if (md === 'barbed' && !e.dead) { e.bleed = 4; } if (e.kind === 'boss' || e.dead) return; const a = round ? Math.atan2(e.x - p.x, e.z - p.z) : f + (i - (got.length - 1) / 2) * .22; let l = .2; this.tasks.push(dt => { l -= dt; const q = 1 - Math.exp(-16 * dt), tx = p.x + Math.sin(a) * (1.5 + e.r), tz = p.z + Math.cos(a) * (1.5 + e.r); e.x += (tx - e.x) * q; e.z += (tz - e.z) * q; return l > 0 && !e.dead; }); }); });
  }
  updatePlayer(dt) {
    const p = this.p, h = this.hero, i = this.in, s = this.st, w = this.world; const ml = Math.min(1, Math.hypot(i.mx, i.my));
    for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] -= dt; p.leapT = (p.leapT || 0) + (p.leaps < 2 ? dt : 0); if (p.leapT > 5 * (1 - s.cdr)) { p.leapT = 0; p.leaps++; } const md = this.st.motion ? 2 : 1; if (p.dodges < md) { p.dodgeT = (p.dodgeT || 0) + dt; if (p.dodgeT > 1.1) { p.dodgeT = 0; p.dodges++; } }
    p.inv = Math.max(0, p.inv - dt); p.roar = Math.max(0, p.roar - dt); p.comboT -= dt; p.bufT -= dt; if (p.bufT <= 0) p.buf = null; if (p.drink > 0) { p.drink -= dt; this.heal(s.life * .5 / .7 * dt, 1); if (Math.random() < .4) this.fx.mote(p.x + rand(-.5, .5), rand(.2, 1.5), p.z + rand(-.5, .5), { vy: 2, c: 0x9a6bff, s: .3 }); } p.um = Math.min(100, p.um + dt * 2.5); if (!this.foes.some(e => e.st !== 'idle')) p.hp = Math.min(s.life, p.hp + dt * s.life * .02);
    if (p.roar > 0 && Math.random() < .5) this.fx.mote(p.x + rand(-.6, .6), rand(0, 1), p.z + rand(-.6, .6), { vy: rand(1.5, 3), c: pick([0x4a1c9a, 0xc7a2ff]), s: .35, l: .6 });
    h.mat.userData.u.uFlash.value = Math.max(0, h.mat.userData.u.uFlash.value - dt * 5); h.mat.userData.u.uRim.value.set(p.roar > 0 ? 0xe0a0ff : 0xb9a2ff).multiplyScalar(p.roar > 0 ? 1.1 : .55);
    if (p.dead) { h.pose.cr = damp(h.pose.cr, .6, 5, dt); h.update(dt * .2, this.time, 0); return; }
    let a = p.act, spd = 6.1 * (1 + s.ms), mv = 1;
    // a dodge cuts through anything; skills cut through a swing that has already landed
    if (p.buf === 'dodge' && a?.id !== 'dodge' && this.startDodge()) { p.buf = null; a = p.act; }
    if (a) {
      a.t += dt; const f = a.t / a.dur;
      if (a.at && !a.fired && f >= a.at) { a.fired = true; this.fire(a); }
      if (a.id === 'dodge') { mv = 0; const v = 13.5 * (1 - f * .55); p.x += Math.sin(a.a) * v * dt; p.z += Math.cos(a.a) * v * dt; h.tumble = f * TAU; if (Math.random() < .6) this.fx.mote(p.x, rand(.2, 1), p.z, { c: 0x5a35c8, s: .6, l: .35 }); }
      else if (a.id === 'leap') { mv = 0; const k = clamp(a.t / .56, 0, 1); p.x = lerp(a.x0, a.x1, k); p.z = lerp(a.z0, a.z1, k); h.lift = Math.sin(Math.PI * k) * 3.3; if (k >= 1 && !a.fired) { a.fired = true; h.lift = 0; const r = 3.5 * (1 + s.area); this.boom(p.x, p.z, r, D.SKILLS.leap.mult, { src: 'leap', stun: 1.1, knock: 7 }); this.freeze = .05; this.shake(.6); if (this.s.mods.leap === 'crater') { const x = p.x, z = p.z; this.fx.pool(x, z, r, 4); let l = 4, tk = 0; this.tasks.push(q => { l -= q; tk -= q; if (tk <= 0) { tk = .5; this.near(x, z, r, e => this.hit(e, .55, { dot: 1 })); } return l > 0; }); } } }
      else if (a.id === 'whirl') {
        mv = .82; const cost = 15 * (s.stormeye ? .6 : 1); p.um -= cost * dt; a.tick -= dt; h.spin += dt * 17 * (1 + s.aspd); const grow = s.myth.grasp ? 1 + Math.min(.6, a.t * .16) : 1, r = 3.15 * (1 + s.area) * grow;
        if (this.s.mods.whirl === 'pull') this.near(p.x, p.z, r + 4, e => { if (e.kind === 'boss' || e.kind === 'hart' && e.st === 'charge') return; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1; if (d > 1.7) { e.x += dx / d * 4.6 * dt; e.z += dz / d * 4.6 * dt; } });
        if (a.tick <= 0) { a.tick = .23 / (1 + s.aspd) / (p.roar > 0 ? 1.2 : 1); a.n++; sfx('swing', a.n % 3); this.fx.slash(p.x, 1, p.z, h.face + h.spin, r, 4.6, 1, { c2: h.edge, dur: .26 }); this.near(p.x, p.z, r, e => this.hit(e, D.SKILLS.whirl.mult, { src: 'whirl', knock: this.s.mods.whirl === 'pull' ? 0 : 1.6 })); if (this.s.mods.whirl === 'blades' && a.n % 2 === 0) { const f0 = rand(TAU); for (let k = 0; k < 3; k++) this.blade(f0 + k * TAU / 3); } }
        if (!i.whirl && a.t > .3 || p.um <= 0) { a.dur = 0; h.stop(); h.face += h.spin; h.spin = 0; }
      } else mv = a.id === 'attack' ? .42 : a.id === 'chain' ? .5 : .15;
      if (a.t >= a.dur) { p.act = a = null; h.tumble = 0; h.lift = 0; }
    }
    const busy = a && !(a.id === 'attack' && a.fired && a.t / a.dur > (a.n === 2 ? .72 : .62)); let want = p.buf; if (!want && i.whirl && (!a || a.id !== 'whirl') && !this.can('whirl')) want = 'whirl'; if (!want && i.attack) want = 'attack';
    if (want && want !== 'dodge' && (!busy || (a.id === 'attack' && want !== 'attack' && (!a.fired || true)) || (a.id === 'whirl' && want !== 'whirl' && want !== 'attack'))) { if (a?.id === 'whirl') { h.face += h.spin; h.spin = 0; } if (want === 'whirl' && !i.whirl && p.buf !== 'whirl') want = null; if (want) { this.start(want); if (p.buf === want) p.buf = null; } }
    const vx = i.mx * spd * mv, vz = i.my * spd * mv; p.vx = damp(p.vx, 0, 9, dt); p.vz = damp(p.vz, 0, 9, dt); p.x += (vx + p.vx) * dt; p.z += (vz + p.vz) * dt; if (p.act?.id !== 'leap') w.clampPos(p, .5);
    if (p.act?.id !== 'leap' && p.act?.id !== 'dodge') for (const e of this.foes) { if (e.dead || e.kind === 'wisp') continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), m = e.r * .8 + .35; if (d < m && d > .01) { p.x = e.x + dx / d * m; p.z = e.z + dz / d * m; w.clampPos(p, .5); } }
    const run = ml * mv; if (run > .1 && !p.act) h.face += angDiff(h.face, Math.atan2(i.mx, i.my)) * (1 - Math.exp(-14 * dt)); p.moving = damp(p.moving, p.act?.id === 'dodge' || p.act?.id === 'leap' ? 0 : ml * Math.min(1, mv * 1.2), 12, dt);
    const la = Math.atan2(i.mx, i.my) - h.face - h.spin; h.root.position.set(p.x, 0, p.z); h.update(dt, this.time, p.moving, { x: ml ? Math.sin(la) : 0, z: ml ? Math.cos(la) : 1 }); const c = h.cname, f = h.clip ? h.ct / h.cd : 0; this.trail.update(dt, !!h.clip && (c === 'spin' || (/^s(wing|lam)|leap/.test(c) && f > .22 && f < .75)), h.b, h.t);
    if (p.moving > .5 && Math.random() < dt * 9) this.fx.mote(p.x + rand(-.2, .2), .1, p.z + rand(-.2, .2), { vy: .6, c: 0xffffff, s: .35, l: .4 });
    this.enter(w.platformAt(p.x, p.z)); const B = w.lay.P[this.bossAt]; if (!this.boss && !this.bossDead && Math.hypot(p.x - B.x, p.z - B.z) < B.r - 3) this.bossStart(B);
    if (this.chest && !this.chest.open && Math.hypot(p.x - this.chest.x, p.z - this.chest.z) < 2.2 && !this.foes.some(e => e.plat === this.chest.v && !e.dead)) this.openChest();
    this.atShip = this.bossDead && Math.hypot(p.x - w.shipAt[0], p.z - w.shipAt[2]) < 7.5;
  }
  blade(f) { const p = this.p, m = new T.Mesh(new Geo().add(ico(.3, 0), [0x1a0b3d, 0xb98cff], { s: [2, .3, .8] }).build(), toon()), hit = new Set(); let x = p.x + Math.sin(f) * 1.5, z = p.z + Math.cos(f) * 1.5; this.fx.add(m, .75, (t, q) => { const d = t * 11; const X = x + Math.sin(f) * d, Z = z + Math.cos(f) * d; q.position.set(X, 1, Z); q.rotation.y += .5; this.near(X, Z, .7, e => { if (!hit.has(e)) { hit.add(e); this.hit(e, .7, { src: 'whirl', knock: 2 }); } }); }); }
  openChest() { const c = this.chest; c.open = true; sfx('loot', 2); this.fx.beam(c.x, c.z, .8, 0xffd24a, 1.1); this.fx.burst(c.x, 1, c.z, 30, [0xffd24a, 0xffffff], 7, { vy: 6 }); let l = 0; this.tasks.push(dt => { l += dt; c.g.userData.lid.rotation.x = -Math.min(1, l * 4) * 1.9; return l < .4; }); for (let k = 0; k < 4; k++) this.after(.15 + k * .12, () => this.toss(D.makeItem(this.il(), k === 0 ? (Math.random() < .25 ? 3 : 2) : Math.max(1, D.rollRarity(2)), k === 1 ? 'sword' : null), c.x, c.z)); this.coins(c.x, c.z, 10); }

  /* ---------- loot ---------- */
  il() { return Math.max(1, Math.round(1 + this.s.tier * 2.4 + Math.min(3, (this.s.lvl - 1) * .35))); }
  luck() { return this.s.omens.reduce((a, o) => a * D.OMENS.find(q => q.id === o).loot, 1) * (1 + this.s.tier * .06); }
  drop(e) {
    if (e.elite) { this.toss(D.makeItem(this.il(), Math.random() < .06 * this.luck() ? 3 : 2), e.x, e.z); this.toss(D.makeItem(this.il(), 1), e.x, e.z); this.coins(e.x, e.z, 6); return; }
    if (e.pack === 'boss') return; if (Math.random() < e.d.drop * Math.min(2, this.luck()) || (this.s.kills === 4 && this.s.first)) this.toss(D.makeItem(this.il(), this.s.kills === 4 ? 1 : D.rollRarity(this.luck()), this.s.kills === 4 ? 'sword' : null), e.x, e.z); if (Math.random() < .45) this.coins(e.x, e.z, 1 + rand(3) | 0);
  }
  coins(x, z, n) { for (let i = 0; i < n; i++) this.toss({ coin: Math.round(rand(2, 5) * (1 + this.s.tier * .35)) }, x, z); }
  toss(it, x, z) {
    const a = rand(TAU), d = it.coin ? rand(.6, 2) : rand(1, 2.4), q = this.world.clampPos({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }, .8), g = new T.Group(); this.lg ??= { coin: new Geo().add(ico(.15, 0), [0x3a2088, 0x9a6bff], { s: [.8, 1.4, .8] }).build(), gem: new T.OctahedronGeometry(.3), beam: new T.CylinderGeometry(.13, .2, 5.5, 10, 1, true) };
    if (it.coin) g.add(new T.Mesh(this.lg.coin, this.world.mat)); else { const c = D.RARITY[it.rarity].color, m = new T.Mesh(this.lg.gem, new T.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: .35, gradientMap: this.world.mat.gradientMap })); m.scale.set(.8, 1.2, .8); m.castShadow = true; g.add(m); if (it.rarity) { const b = new T.Mesh(this.lg.beam, this.fx.beamMat(c, .5 + it.rarity * .12)); b.position.y = 2.75; b.scale.set(1 + it.rarity * .45, .55 + it.rarity * .25, 1 + it.rarity * .45); b.position.y *= b.scale.y; b.renderOrder = 3; g.add(b); g.userData.beam = b; } this.after(.35, () => { sfx('loot', it.rarity); if (it.rarity > 1) this.fx.ring(q.x, q.z, 1.8 + it.rarity * .4, c, .6); }); }
    g.position.set(x, .6, z); this.scene.add(g); this.loot.push({ it, g, x0: x, z0: z, x: q.x, z: q.z, t: 0 });
  }
  updateLoot(dt) {
    const p = this.p; for (const l of this.loot) { l.t += dt; const k = Math.min(1, l.t / .45), b = l.g.children[0]; if (!l.pull) { l.g.position.set(lerp(l.x0, l.x, k), .45 + Math.sin(k * Math.PI) * 1.7, lerp(l.z0, l.z, k)); b.position.y = k < 1 ? 0 : Math.sin(this.time * 3 + l.x) * .09; } b.rotation.y += dt * 2.4; if (l.g.userData.beam) l.g.userData.beam.visible = k >= 1;
      const d = Math.hypot(p.x - l.x, p.z - l.z); if (l.t > .5 && !p.dead) { if (l.it.coin) { if (d < 4.2 || l.pull) { l.pull = 1; const q = 1 - Math.exp(-13 * dt); l.x += (p.x - l.x) * q; l.z += (p.z - l.z) * q; l.g.position.set(l.x, .8, l.z); if (d < .7) { l.gone = 1; this.s.shards += l.it.coin; sfx('coin'); } } } else if (d < 2.1) { if (this.s.bag.length >= 30) { if (!this.fullT || this.time - this.fullT > 4) { this.fullT = this.time; this.ui.toast('Your bag is full'); } } else { l.gone = 1; this.take(l.it); } } } if (l.gone) { l.g.removeFromParent(); l.g.userData.beam?.material.dispose(); } }
    this.loot = this.loot.filter(l => !l.gone);
  }
  take(it) { this.s.bag.push(it); it.fresh = 1; sfx('ui'); this.ui.got(it); if (!this.s.gear[it.slot]) { this.equip(it, true); this.ui.toast('Equipped ' + it.name); } }
  equip(it, quiet) { const s = this.s, old = s.gear[it.slot], i = s.bag.indexOf(it); if (i < 0) return; s.bag.splice(i, 1); if (old) s.bag.splice(i, 0, old); s.gear[it.slot] = it; delete it.fresh; const f = this.p ? this.p.hp / this.st.life : 1; this.stats(); if (this.p) this.p.hp = f * this.st.life; if (it.slot === 'sword') this.refreshSword(); if (!quiet) sfx('chain'); this.save(); }
  scrap(list) { let v = 0; for (const it of list) { const i = this.s.bag.indexOf(it); if (i >= 0) { this.s.bag.splice(i, 1); v += D.scrapValue(it); } } this.s.shards += v; sfx('shatter'); this.save(); return v; }
  temper(it) { const c = D.temperCost(it); if (this.s.shards < c || it.temper >= 6) return false; this.s.shards -= c; it.temper = (it.temper || 0) + 1; this.stats(); sfx('crit'); this.save(); return true; }

  /* ---------- enemies ---------- */
  shoot(x, z, a, v, dmg, r = .28, o = {}) { if (this.bolts.length < 215) this.bolts.push({ x, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, dmg, r, l: 4.5, ...o }); }
  updateBolts(dt) {
    const p = this.p; let i = 0; for (const b of this.bolts) { b.l -= dt; if (b.curl) { const c = Math.cos(b.curl * dt), s = Math.sin(b.curl * dt), x = b.vx * c - b.vz * s; b.vz = b.vx * s + b.vz * c; b.vx = x; } b.x += b.vx * dt; b.z += b.vz * dt; const y = 1; if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + .38 && this.hero.lift < 1 && !p.dead) { if (p.inv <= 0) { this.hurt(b.dmg); b.l = 0; this.fx.burst(b.x, y, b.z, 6, [DANGER, 0xffffff], 5); } } if (b.l > 0) { O.position.set(b.x, y, b.z); O.rotation.set(0, 0, 0); O.scale.setScalar(b.r * (1.15 + Math.sin(this.time * 20 + i) * .1)); O.updateMatrix(); this.boltA.setMatrixAt(i, O.matrix); O.position.y += b.r * .55; O.position.z += b.r * .45; O.scale.setScalar(b.r * .6); O.updateMatrix(); this.boltB.setMatrixAt(i, O.matrix); i++; } }
    this.bolts = this.bolts.filter(b => b.l > 0); this.boltA.count = this.boltB.count = i; this.boltA.instanceMatrix.needsUpdate = this.boltB.instanceMatrix.needsUpdate = true;
  }
  updateFoes(dt) {
    const p = this.p, w = this.world; for (const e of [...this.foes]) {
      if (e.dead) continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || .01, vis = d < 40 || e.kind === 'boss'; e.m.root.visible = vis; if (!vis) continue;
      e.flash = Math.max(0, e.flash - dt * 7); e.m.mat.userData.u.uFlash.value = e.flash * .75; e.vuln -= dt; if (e.bleed > 0) { const q = Math.floor(e.bleed * 2); e.bleed -= dt; if (Math.floor(e.bleed * 2) < q) { this.hit(e, .375, { dot: 1 }); if (e.dead) continue; } }
      if (e.born > 0) { e.born -= dt; e.m.root.scale.setScalar(clamp(1 - e.born * 2, .05, 1) * (e.elite ? 1.32 : 1)); }
      e.vx = damp(e.vx, 0, 8, dt); e.vz = damp(e.vz, 0, 8, dt); e.x += e.vx * dt; e.z += e.vz * dt; let mv = 0, turn = 7; const ang = Math.atan2(dx, dz), sp = e.d.spd * e.sp, go = (a, v) => { e.x += Math.sin(a) * v * dt; e.z += Math.cos(a) * v * dt; mv = Math.min(1, v / e.d.spd); }; e.t -= dt; e.cd -= dt * e.sp;
      if (e.kind === 'boss') this.bossThink(e, dt, d, ang, go);
      else if (e.stun > 0) { e.stun -= dt; turn = 0; if (Math.random() < dt * 5) this.fx.mote(e.x + rand(-.4, .4), Math.min(3, e.m.h), e.z, { c: 0x9a6bff, vy: 1, s: .3 }); }
      else if (e.st === 'idle') { turn = 0; if (e.t < 0) { e.t = rand(2, 5); e.wa = rand(TAU); } if (e.t < 1 && e.wa !== undefined && Math.hypot(e.x - e.hx, e.z - e.hz) < 2.5) { go(e.wa, .7); e.face += angDiff(e.face, e.wa) * dt * 3; } else if (e.t < 1) e.wa = Math.atan2(e.hx - e.x, e.hz - e.z); if (d < 10.5 && !p.dead) this.alert(e); }
      else if (d > 26 || p.dead) { e.st = 'idle'; this.cancel(e); }
      else if (e.st === 'rest') { if (e.t <= 0) e.st = 'chase'; e.m.atk = damp(e.m.atk, 0, 7, dt); turn = 1.5; }
      else this.think(e, dt, d, ang, go);
      if (e.elite?.id === 'blaze' && e.st !== 'idle') { e.nova = (e.nova ?? 3) - dt; if (e.nova < 0) { e.nova = 4.5; for (let k = 0; k < 10; k++) this.shoot(e.x, e.z, k / 10 * TAU, 5.5, e.dmg * .5); this.fx.ring(e.x, e.z, 2.4, DANGER, .4); sfx('bolt'); } } if (e.elite?.id === 'aegis' && e.st !== 'idle') { e.wardT = (e.wardT ?? 2) - dt; if (e.wardT < 0) { e.wardT = 8; e.shield = Math.max(e.shield, e.max * .22); } }
      if (e.dead) continue; for (const f of this.foes) if (f !== e && !f.dead) { const X = e.x - f.x, Z = e.z - f.z, q = X * X + Z * Z, m = (e.r + f.r) * .95; if (q < m * m && q > 1e-5) { const l = Math.sqrt(q), k = (m - l) * .5 * (e.kind === 'boss' ? 0 : 1); e.x += X / l * k; e.z += Z / l * k; } }
      if (e.st !== 'charge') w.clampPos(e, e.r); else w.clampPos(e, e.r, false);
      if (turn && e.st !== 'wind' && e.st !== 'charge' && !e.fix) e.face += angDiff(e.face, ang) * (1 - Math.exp(-turn * dt)); e.mv = damp(e.mv, mv, 8, dt); e.m.root.position.set(e.x, 0, e.z); e.m.root.rotation.y = e.face; e.m.update(this.time + e.ph, dt, e.mv);
    }
  }
  wind(e, t, kind, o) { e.st = 'wind'; e.w0 = e.w = t / e.sp; if (kind) e.tele = this.fx.decal(kind, e.x, e.z, { dur: e.w, ...o }); sfx('warn'); }
  land(e, t) { if (e.tele) { this.fx.kill(e.tele); e.tele = null; } e.st = 'rest'; e.t = t; }
  think(e, dt, d, ang, go) {
    const p = this.p, sp = e.d.spd * e.sp, S = e.elite ? 1.25 : 1; if (e.st === 'wind') { e.w -= dt; e.m.atk = clamp(1 - e.w / e.w0, 0, .98); }
    if (e.kind === 'wisp') { if (e.st === 'chase') { go(ang + Math.sin(this.time * 3 + e.ph) * .5, sp); if (d < 1.7) this.wind(e, .62, 'circle', { r: 1.9 }); } else if (e.w <= 0) { if (d < 2.1) this.hurt(e.dmg); this.fx.burst(e.x, .7, e.z, 16, [DANGER, 0xffd070, 0xffffff], 8); this.fx.ring(e.x, e.z, 2, DANGER, .3); e.hp = 0; this.slay(e); } }
    else if (e.kind === 'choir') { if (e.st === 'chase') { if (d > 8) go(ang, sp); else if (d < 4.2) go(ang + Math.PI, sp * .8); else go(ang + Math.PI / 2 * (e.ph > 4.5 ? 1 : -1), sp * .45); if (e.cd <= 0 && d < 11) { this.wind(e, .55); this.fx.add(this.halo(e), e.w0, t => { }); } } else if (e.w <= 0) { for (const k of e.elite ? [-.5, -.25, 0, .25, .5] : [-.22, 0, .22]) this.shoot(e.x, e.z, ang + k, 7.6, e.dmg); sfx('bolt'); this.land(e, .35); e.cd = rand(2, 2.8); } else e.face += angDiff(e.face, ang) * dt * 6; }
    else if (e.kind === 'votary') { if (e.st === 'chase') { if (d > 2.5 * S) go(ang, sp); else if (e.cd <= 0) { e.face = ang; this.wind(e, .78, 'cone', { r: 3.7 * S, half: .62, yaw: ang }); } } else if (e.w <= 0) { if (d < 3.7 * S + .3 && Math.abs(angDiff(e.face, ang)) < .7) this.hurt(e.dmg); this.fx.slash(e.x, 1.1, e.z, e.face, 3.7 * S, 1.3, 1, { c: 0xff6a5a, c2: 0xffe0a0, dur: .2 }); sfx('swing', 1); e.m.atk = 1; this.land(e, .8); e.cd = rand(.7, 1.3); } }
    else if (e.kind === 'hart') { if (e.st === 'chase') { if (d > 8) go(ang, sp); else if (d < 4.5 && e.cd > 0) go(ang + 2.4, sp * .9); if (e.cd <= 0 && d < 10) { e.face = ang; this.wind(e, .92, 'line', { len: 12, w: 1.9 * S, yaw: ang }); } } else if (e.st === 'wind' && e.w <= 0) { this.fx.kill(e.tele); e.tele = null; e.st = 'charge'; e.run = 0; e.hitP = false; sfx('heavy'); } else if (e.st === 'charge') { const v = 24 * dt; e.run += v; e.x += Math.sin(e.face) * v; e.z += Math.cos(e.face) * v; this.fx.mote(e.x, .3, e.z, { c: 0xffffff, s: .8, l: .4, vy: 1 }); if (!e.hitP && Math.hypot(p.x - e.x, p.z - e.z) < e.r + .8) { e.hitP = true; if (this.hurt(e.dmg)) { p.vx += Math.sin(e.face) * 13; p.vz += Math.cos(e.face) * 13; } } if (e.run > 11) { this.land(e, 1.15); e.cd = rand(1.6, 2.6); } } }
    else if (e.kind === 'candle') { const mate = this.foes.find(f => f !== e && f.pack === e.pack && !f.dead && f.kind !== 'candle'); if (e.st === 'chase') { if (d < 7) go(ang + Math.PI, sp); else if (mate && Math.hypot(mate.x - e.x, mate.z - e.z) > 6) go(Math.atan2(mate.x - e.x, mate.z - e.z), sp); if (e.cd <= 0) { if (mate) { this.wind(e, 1); this.fx.ring(e.x, e.z, 3, 0xffd070, 1); } else if (d < 10) { const x = p.x, z = p.z; this.wind(e, .95); this.fx.decal('circle', x, z, { r: 2.1, dur: .95 }); this.after(.95, () => { this.fx.beam(x, z, 1.5, 0xffb27a, .35); this.fx.burst(x, .4, z, 10, [DANGER, 0xffe0a0], 6); if (Math.hypot(p.x - x, p.z - z) < 2.3) this.hurt(16 * D.scaleDmg(this.s.tier)); }); e.solo = 1; } } } else if (e.w <= 0) { if (!e.solo) { this.near(e.x, e.z, 10, f => { if (f.kind !== 'candle' && f.kind !== 'boss') { f.shield = Math.max(f.shield, Math.min(f.max * .35, 90 * D.scaleHp(this.s.tier))); f.hp = Math.min(f.max, f.hp + f.max * .12); this.fx.burst(f.x, 1, f.z, 6, [0xffd070, 0xffffff], 3, { vy: 3 }); } }); sfx('choir'); } e.solo = 0; this.land(e, .6); e.cd = 3.4; } }
  }
  halo(e) { const m = new T.Mesh(tor(.5, .05, 24), new T.MeshBasicMaterial({ color: DANGER })); m.position.set(e.x, 2, e.z); m.rotation.x = 1.57; return m; }

  /* ---------- the Kindly Light ---------- */
  bossStart(B) {
    const w = this.world, e = this.spawn('boss', B.x, B.z - 6, this.bossAt, 'boss'); e.st = 'boss'; e.face = 0; e.phase = 1; e.next = 3; e.i = 0; e.immune = true; e.B = B; e.max = e.hp = e.max * (this.s.first ? .82 : 1); this.boss = e; w.lock = { x: B.x, z: B.z, r: B.r }; setMood(1); sfx('choir'); this.shake(.4); this.ui.say('Little shadow. You came all this way to be forgiven.');
    const m = new T.Mesh(new T.CylinderGeometry(B.r + .4, B.r + .4, 3.4, 60, 1, true), this.fx.beamMat(0xffb58a, .5)); m.position.set(B.x, 1.7, B.z); this.wall?.removeFromParent(); this.wall = m; w.g.add(m); this.after(2.4, () => { e.immune = false; });
    for (let k = 0; k < 4; k++) this.after(k * .3, () => this.fx.ring(e.x, e.z, 3 + k * 2.5, 0xffd98a, .8));
  }
  bossThink(e, dt, d, ang, go) {
    const p = this.p, B = e.B; e.next -= dt; e.m.atk = damp(e.m.atk, e.cast > 0 ? 1 : 0, 6, dt); e.cast = (e.cast || 0) - dt; if (p.dead) return;
    if (!e.fix && e.cast <= 0 && d > 6) go(ang, e.d.spd * e.sp * (e.phase > 1 ? 1.25 : 1));
    if (e.phase === 1 && e.hp < e.max * .5) { e.phase = 2; e.immune = true; e.next = 3.4; e.i = 0; e.cast = 3; e.shield = 0; this.bolts = []; this.ui.say('You see me now? Good. Then see EVERYTHING.'); sfx('shatter'); sfx('big'); this.shake(1); this.freeze = .14; this.after(.5, () => { e.m.broken = .001; this.fx.shards(e.x, 4.2, e.z, 40, [0xffffff, 0xffd98a, 0xffe9e0], 9); this.fx.beam(e.x, e.z, 2.5, 0xffa04a, 1.2, 22); for (let k = 0; k < 24; k++) this.shoot(e.x, e.z, k / 24 * TAU, 6, e.dmg * .6); }); this.after(2.4, () => { e.immune = false; }); return; }
    if (e.next > 0) return; const seq = e.phase === 1 ? ['spears', 'sweep', 'rings', 'summon', 'spears', 'charge'] : ['judge', 'beam', 'spiral', 'sweep', 'spears', 'summon', 'charge']; const a = seq[e.i++ % seq.length], q = 1 / e.sp, alive = f => () => { if (this.boss === e && !e.dead) f(); }, dm = e.dmg;
    if (a === 'spears') { e.cast = 1.6; const n = e.phase === 1 ? 6 : 10; for (let k = 0; k < n; k++) this.after(k * .24 * q, alive(() => { const x = p.x + this.in.mx * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0), z = p.z + this.in.my * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0), r = 2.1, t = .95 * q; this.fx.decal('circle', x, z, { r, dur: t }); this.after(t, alive(() => { this.fx.beam(x, z, 1.3, 0xffd98a, .35); this.fx.burst(x, .4, z, 9, [DANGER, 0xffe0a0, 0xffffff], 7); this.shake(.2); sfx('boom'); if (Math.hypot(p.x - x, p.z - z) < r + .2) this.hurt(dm); })); })); e.next = (n * .24 + 1.5) * q; }
    if (a === 'sweep') { e.cast = 2.3; e.fix = true; const one = (t0, s) => this.after(t0, alive(() => { e.face = Math.atan2(p.x - e.x, p.z - e.z); const f = e.face, t = .95 * q; this.fx.decal('cone', e.x, e.z, { r: 9, half: 1, yaw: f, dur: t }); sfx('warn'); this.after(t, alive(() => { this.fx.slash(e.x, 1.2, e.z, f, 9, 2.1, s, { c: 0xff6a4a, c2: 0xfff0b0, dur: .3 }); sfx('heavy'); this.shake(.4); if (Math.hypot(p.x - e.x, p.z - e.z) < 9.3 && Math.abs(angDiff(f, Math.atan2(p.x - e.x, p.z - e.z))) < 1.05) this.hurt(dm * 1.25); })); })); one(0, 1); one(1.15 * q, -1); if (e.phase > 1) one(2.3 * q, 1); this.after((e.phase > 1 ? 3.4 : 2.3) * q, () => { e.fix = false; }); e.next = (e.phase > 1 ? 4.2 : 3.4) * q; }
    if (a === 'rings') { e.cast = 2; for (let k = 0; k < 3; k++) this.after((.5 + k * .75) * q, alive(() => { const n = 20, off = k * .16, gap = rand(n) | 0; for (let j = 0; j < n; j++) if ((j + n - gap) % n > 2) this.shoot(e.x, e.z, off + j / n * TAU, 6.2, dm * .55, .32); this.fx.ring(e.x, e.z, 3, DANGER, .4); sfx('bolt'); })); e.next = 3.6 * q; }
    if (a === 'spiral') { e.cast = 3.4; e.fix = true; let l = 3.2, k = 0, tk = 0; const dir = Math.random() < .5 ? 1 : -1; this.tasks.push(q2 => { if (this.boss !== e || e.dead) return false; l -= q2; tk -= q2; if (tk <= 0) { tk = .11; k++; for (let j = 0; j < 4; j++) this.shoot(e.x, e.z, dir * k * .17 + j * TAU / 4, 6.4, dm * .5, .3); if (k % 3 === 0) sfx('bolt'); } if (l <= 0) e.fix = false; return l > 0; }); e.next = 4.6 * q; }
    if (a === 'summon') { e.cast = 1; this.ui.say(pick(['Sing for them, my dears.', 'My children never leave me.', 'Come, little ones. Come and help.'])); sfx('choir'); const L = e.phase === 1 ? ['wisp', 'wisp', 'wisp', 'choir'] : ['wisp', 'wisp', 'wisp', 'choir', 'votary']; if (this.foes.length < 9) L.forEach((k, j) => { const f = j / L.length * TAU + rand(1), x = B.x + Math.sin(f) * 9, z = B.z + Math.cos(f) * 9; this.fx.beam(x, z, .8, 0xffe7a8, .6); this.spawn(k, x, z, this.bossAt, 'boss', false, true); }); e.next = 2.8 * q; }
    if (a === 'charge') { e.cast = 1.5; e.fix = true; const f = e.face = Math.atan2(p.x - e.x, p.z - e.z), t = 1.05 * q; this.fx.decal('line', e.x, e.z, { len: 15, w: 4, yaw: f, dur: t }); sfx('warn'); this.after(t, alive(() => { let l = 15, done = false; sfx('heavy'); this.tasks.push(q2 => { if (e.dead || this.boss !== e) return false; const v = Math.min(l, 30 * q2); l -= v; e.x += Math.sin(f) * v; e.z += Math.cos(f) * v; this.fx.mote(e.x, 1, e.z, { c: 0xffe0a0, s: 1.6, l: .5 }); if (!done && Math.hypot(p.x - e.x, p.z - e.z) < 2.5) { done = true; if (this.hurt(dm * 1.2)) { p.vx += Math.cos(f) * 12; p.vz -= Math.sin(f) * 12; } } if (l <= 0) { e.fix = false; this.shake(.4); this.fx.ring(e.x, e.z, 4, 0xffd98a, .4); return false; } return true; }); })); e.next = 3 * q; }
    if (a === 'beam') { e.cast = 4; e.fix = true; let f = e.face = Math.atan2(p.x - e.x, p.z - e.z); const len = 30, t = 1.1 * q; this.fx.decal('line', e.x, e.z, { len, w: 2.2, yaw: f, dur: t }); sfx('warn'); this.after(t, alive(() => { let l = 2.8, tk = 0; const bm = this.fx.decal('line', e.x, e.z, { len, w: 2.2, yaw: f, dur: 2.8, solid: 1, c: 0xff6a3a, track: mm => { mm.rotation.y = f; } }), core = new T.Mesh(box(1, .7, 1).translate(0, 0, .5), new T.MeshBasicMaterial({ color: 0xfff1c0 })); core.scale.set(.9, 1, len); core.position.set(e.x, 1.2, e.z); this.fx.add(core, 2.8, z => { core.rotation.y = f; core.scale.x = .8 + Math.sin(z * 90) * .15; }); sfx('big'); this.tasks.push(q2 => { if (this.boss !== e || e.dead) { this.fx.kill(bm); return false; } l -= q2; tk -= q2; f += clamp(angDiff(f, Math.atan2(p.x - e.x, p.z - e.z)), -.62 * q2 * e.sp, .62 * q2 * e.sp); e.face = f; this.shake(.15); const X = p.x - e.x, Z = p.z - e.z, al = X * Math.sin(f) + Z * Math.cos(f), ac = Math.abs(X * Math.cos(f) - Z * Math.sin(f)); if (al > 0 && ac < 1.35 && tk <= 0) { if (this.hurt(dm * .6)) tk = .35; } if (l <= 0) e.fix = false; return l > 0; }); })); e.next = 5 * q; }
    if (a === 'judge') { // the whole floor burns; only the dark is safe
      e.cast = 3.4; e.fix = true; sfx('choir'); const S = []; for (let k = 0; k < 3; k++) { const f = rand(1) + k * TAU / 3, r = rand(5, 10); S.push({ x: B.x + Math.sin(f) * r, z: B.z + Math.cos(f) * r }); } const t = 3.1 * q; this.fx.decal('circle', B.x, B.z, { r: B.r, dur: t, a: .8 }); for (const s of S) this.fx.pool(s.x, s.z, 2.9, t + .7); this.ui.toast('Hide in the dark', 2600); this.after(t, alive(() => { this.shake(1); sfx('big'); this.ui.flash(); this.fx.ring(B.x, B.z, B.r, 0xffe0a0, .6); if (!S.some(s => Math.hypot(p.x - s.x, p.z - s.z) < 3)) this.hurt(dm * 2.6); e.fix = false; })); e.next = 4.4 * q; }
  }
  bossDie(e) {
    const s = this.s; this.bossDead = true; this.boss = null; e.dead = true; this.tasks = []; this.bolts = []; for (const it of this.fx.items) this.fx.kill(it); this.slow = .3; this.freeze = .2; sfx('big'); sfx('choir'); setMood(0); this.shake(1.1); this.ui.say('But… who will keep them warm…'); for (const f of [...this.foes]) if (f !== e && f.pack === 'boss') { f.hp = 0; this.slay(f); }
    for (let k = 0; k < 6; k++) this.after(k * .13, () => { this.fx.shards(e.x, 2 + rand(2), e.z, 18, [0xffffff, 0xffd98a, 0xf7c5c5], 9); this.fx.burst(e.x, 3, e.z, 16, [0xffd98a, 0xffffff], 9); this.shake(.6); sfx('shatter'); });
    this.after(.8, () => { this.slow = 1; e.m.free(); this.foes = this.foes.filter(f => f !== e); this.fx.beam(e.x, e.z, 3, 0x7a4dff, 1.4, 26); this.fx.ring(e.x, e.z, 14, 0x7a4dff, 1); this.wall?.removeFromParent(); this.world.lock = null; sfx('big'); s.clears++; s.kills++; this.xp(e.d.xp * Math.pow(1.33, s.tier)); const L = [s.first ? 3 : Math.random() < .22 * this.luck() ? 3 : 2, 2, 2, 1, 1]; L.forEach((r, k) => this.after(.3 + k * .16, () => this.toss(D.makeItem(this.il() + 1, r, r === 2 && k === 1 ? 'sword' : null), e.x, e.z))); this.coins(e.x, e.z, 14); this.p.flasks = 3; this.world.callShip(); this.after(2.2, () => this.ui.banner('The light is out', 'Your airship is coming alongside. Gather your spoils and board her.')); this.save(); });
  }
  voyages() { const t = this.s.tier + 1, pals = ['noon', 'amber', 'lilac', 'dawn'], om = [...D.OMENS].sort(() => Math.random() - .5); return [0, 1, 2].map(i => { const seed = 1 + Math.random() * 1e9 | 0, o = om.slice(i, i + (i === 0 ? 1 : i === 1 ? (t > 2 ? 2 : 1) : 2)).map(q => q.id), tier = t + (i === 2 ? 1 : 0); return { seed, tier, omens: o, pal: pals[(this.s.clears + i - 1 + 4) % 4], name: layout(seed, false).name }; }); }
  sail(v) { Object.assign(this.s, { seed: v.seed, tier: v.tier, omens: v.omens, pal: v.pal, first: false }); this.begin(); }

  /* ---------- where next ---------- */
  guide() {
    const p = this.p, w = this.world, L = w.lay; if (this.bossDead) return this.atShip ? null : { x: w.shipAt[0], z: w.shipAt[2] }; if (this.boss || this.foes.some(e => !e.dead && e.st !== 'idle')) return null; let here = w.platformAt(p.x, p.z);
    let goal = L.P.findIndex((q, i) => i && q.kind !== 'vault' && !q.boss && !this.cleared[i] && this.foes.some(e => e.plat === i)); if (goal < 0) goal = this.bossAt; if (here < 0) { let b = 1e9; L.P.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z) - q.r; if (d < b) { b = d; here = i; } }); }
    if (here === goal) { const e = this.foes.filter(f => f.plat === goal).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return e || L.P[goal]; }
    const prev = { [here]: -1 }, Q = [here]; while (Q.length) { const c = Q.shift(); if (c === goal) break; for (const b of L.B) for (const [f, t] of [[b.a, b.b], [b.b, b.a]]) if (f === c && !(t in prev)) { prev[t] = c; Q.push(t); } } let n = goal; while (prev[n] !== here && prev[n] !== undefined && prev[n] !== -1) n = prev[n]; const A = L.P[here], C = L.P[n], d = Math.hypot(C.x - A.x, C.z - A.z), mx = A.x + (C.x - A.x) / d * A.r, mz = A.z + (C.z - A.z) / d * A.r; return Math.hypot(mx - p.x, mz - p.z) < 3 || Math.hypot(p.x - A.x, p.z - A.z) > A.r - .5 && w.platformAt(p.x, p.z) < 0 ? C : { x: mx, z: mz };
  }

  /* ---------- frame ---------- */
  step(dt) {
    if (!this.paused) this.post.tick(dt);
    if (this.mode === 'title') { this.time += dt; this.world.update(this.time, dt, this.cam); this.hero.update(dt, this.time, 0); this.fx.update(dt); return; }
    if (this.paused) return; const real = dt; if (this.freeze > 0) { this.freeze -= dt; dt *= .04; } dt *= this.slow; this.time += dt; this.stT = (this.stT || 0) + real; if (this.stT > 12) { this.stT = 0; this.save(); }
    this.updatePlayer(dt); this.updateFoes(dt); this.updateBolts(dt); const T0 = this.tasks; this.tasks = []; const keep = T0.filter(f => f(dt) !== false); this.tasks = this.wipeTasks ? [] : [...keep, ...this.tasks]; this.updateLoot(dt); this.fx.update(dt); this.world.update(this.time, dt, this.cam); for (const n of this.nums) n.t += real; this.nums = this.nums.filter(n => n.t < .85);
    const p = this.p, g = this.guide(); this.arrow.visible = !!g && !p.dead; if (g) { const a = Math.atan2(g.x - p.x, g.z - p.z), r = 1.9 + Math.sin(this.time * 5) * .12; this.arrow.position.set(p.x + Math.sin(a) * r, .09, p.z + Math.cos(a) * r); this.arrow.rotation.y = a; }
    this.shakeV = Math.max(0, this.shakeV - real * 2.6); const port = clamp(1.2 - this.cam.aspect, 0, .7), k = 1 - Math.exp(-7 * real), lz = port * 2.6 + (this.boss ? -1.2 : 0); this.look.x += (p.x + this.in.mx * 1 - this.look.x) * k; this.look.z += (p.z + this.in.my * 1 + lz - this.look.z) * k;
  }
  view() {
    const c = this.cam, asp = c.aspect; if (this.mode === 'title') { const t = this.time * .045, s = this.world.shipAt; const tall = asp < .9, R = tall ? 25 : 19; c.fov = tall ? 50 : 40; c.updateProjectionMatrix(); c.position.set(s[0] - 6 + Math.sin(-.62 + Math.sin(t) * .22) * R, 3.6, s[2] + Math.cos(-.62 + Math.sin(t) * .22) * R); c.lookAt(s[0] - 4.2, tall ? 5.6 : 4.6, s[2] - 1); this.sun.position.set(s[0] - 22, 30, s[2] + 8); this.sun.target.position.set(s[0] - 4, 0, s[2]); }
    else { const port = clamp(1.2 - asp, 0, .7), D0 = (15.8 + port * 10.5) * (this.boss ? 1.14 : 1), pitch = .9; c.fov = 42 + port * 9; this.camD = lerp(this.camD || D0, D0, .05); c.updateProjectionMatrix(); const q = this.shakeV ** 2 * .75, sx = rand(-1, 1) * q, sy = rand(-1, 1) * q; c.position.set(this.look.x + sx, Math.sin(pitch) * this.camD + sy, this.look.z + Math.cos(pitch) * this.camD); c.lookAt(this.look.x + sx * .6, .8, this.look.z); this.sun.position.set(this.look.x - 17, 32, this.look.z + 9); this.sun.target.position.set(this.look.x, 0, this.look.z - 2); }
    this.sun.target.updateMatrixWorld(); const u = this.world.petal; u.c.value.set(this.mode === 'title' ? c.position.x : this.look.x, 5, this.mode === 'title' ? c.position.z - 14 : this.look.z); if (this.p) this.world.push.value.set(this.p.x, 0, this.p.z); this.blobs(); this.post.render(this.scene, c, this.time);
  }
  blobs() { let i = 0; const put = (x, z, r) => { if (i < 70) { O.position.set(x, .045, z); O.rotation.set(0, 0, 0); O.scale.set(r, 1, r); O.updateMatrix(); this.blob.setMatrixAt(i++, O.matrix); } }; const h = this.hero; put(h.root.position.x, h.root.position.z, .95 - h.lift * .12); for (const e of this.foes) if (e.m.root.visible && !e.dead) put(e.x, e.z, e.r * 1.75); this.blob.count = i; this.blob.instanceMatrix.needsUpdate = true; }
  tune(ms) { // drop resolution when frames run long, raise it again when there is room
    this.avg = lerp(this.avg || 16, Math.min(80, ms), .04); this.tq = (this.tq || 0) + 1; if (this.tq < 70) return; if (this.avg > 23 && this.pr > .75) { this.pr = Math.max(.75, this.pr * .85); this.tq = 0; this.resize(); } else if (this.avg < 15 && this.pr < this.maxPR && !this.in.touch) { this.pr = Math.min(this.maxPR, this.pr * 1.1); this.tq = 0; this.resize(); } if (this.avg > 30 && this.pr <= .8 && this.sun.shadow.mapSize.x > 800) { this.sun.shadow.mapSize.set(768, 768); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
  }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.post.size(Math.round(w * this.pr), Math.round(h * this.pr), this.quality); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fx.pts.material.uniforms.h.value = h * this.pr * 1.05; }
}
