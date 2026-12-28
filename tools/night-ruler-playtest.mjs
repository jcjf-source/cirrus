// Full rotations of the two Practice rulers with Tailwind. Start this
// from a throwaway /?dev game. No campaign progress or settings are kept.
import { practiceCrew } from '../js/practice.js';
import { lethalMove } from '../js/realms.js';
import { windup } from '../js/telegraph.js';
import { courtNotes } from '../js/attack_notes.js';
import { guideEntries, guideLead, orderedMoves } from '../js/guide_entries.js';

export async function nightRulerPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Start a Practice game first.');
  const results = [], original = { ...g.practice };
  let e, p, id, cast;
  const cues = new Set(), hits = new Set();
  const { blow, shoot, bossHit } = g;
  function check(ok, label) {
    if (!ok) throw Error(id + ' · ' + label + ' · ' + [e?.phase, e?.i, cast?.move].join('/'));
    results.push(id + ' · ' + label);
  }
  function step() {
    g.step(1 / 30);
    if (g.cine) { g.cine = null; ui.cine(false); }
    if (!e) return;
    cast = windup(e);
    if (cast) cues.add(cast.move);
    if (![e.hp, e.x, e.z, e.next].every(Number.isFinite)) throw Error(id + ' · invalid state');
  }
  const wait = (fn, message, n = 650) => {
    while (n-- > 0 && !fn()) step();
    if (!fn()) throw Error(id + ' · timeout ' + message + ' at ' + [e?.phase, e?.i, cast?.move, e?.hp, e?.next].join('/'));
  };
  const place = (q, d = 0) => Object.assign(p, { x: q.x, z: q.z + d, vx: 0, vz: 0 });
  async function start(who) {
    id = who;
    g.paused = true;
    await new Promise(resolve => setTimeout(resolve));
    const { account, preview, drill } = practiceCrew(id, new URLSearchParams({ class: g.s.job })), [hero] = account.heroes;
    Object.assign(g.practice, { preview, drill, safe: true, kit: 'rare', wide: false });
    await Promise.all([g.invite(hero), g.loadScenery(hero)]);
    g.sail({ ...hero, drill });
    g.summon();
    g.paused = false;
    e = cast = null;
    wait(() => g.boss, 'summon');
    e = g.boss;
    p = g.p;
    p.act = null;
    place(e.B, 5);
    wait(() => !e.immune, 'entrance');
    check(e.timed && e.who === id && e.phaseFloor === e.max / 2, 'protected entrance');
    e.sp = 1.2;
    hits.clear();
    cues.clear();
  }
  function secondPhase() {
    const marks = [...e.marks];
    g.hit(e, 1e8, { proc: true });
    check(!e.dead && e.hp === e.max / 2, 'overkill stops at the change');
    wait(() => e.phase === 2, 'phase change');
    check(!e.phaseFloor && e.immune && marks.every(m => m.dead), 'old cues retired');
    wait(() => !e.immune, 'phase two');
  }
  g.testing = true;
  g.blow = function (actor, inside, damage, kind, move) {
    if (kind === 'boss') hits.add(move);
    return blow.apply(this, arguments);
  };
  g.shoot = function (x, z, yaw, v, dmg, r, options) {
    if (options?.telegraph === 'boss') hits.add(options.move);
    return shoot.apply(this, arguments);
  };
  g.bossHit = function (d, src, move) {
    hits.add(move);
    return bossHit.apply(this, arguments);
  };
  try {
    for (const who of ['lamp', 'choir']) {
      await start(who);
      let cut = false, copied = false;
      const notes = courtNotes(id);
      const fatal = notes.find(n => lethalMove(id, n.move));
      for (const phase of [1, 2]) {
        if (phase === 2) secondPhase();
        const count = (who === 'lamp' ? 6 : 5) + phase;
        for (let i = 0; i < 4700 && e.i <= count; i++) {
          step();
          if (!cut && e.L?.lamps.length) {
            const lamp = e.L.lamps[0];
            place(lamp);
            wait(() => hits.has('lamplight'), 'standing lantern burn');
            g.hit(lamp.foe, 1000, { proc: true });
            step();
            check(lamp.out && e.L.dark.length, 'striking a lantern creates shelter');
            cut = true;
          }
          if (!cut && e.limbs?.length) {
            const arm = e.limbs[0], hp = e.hp;
            check(!arm.phaseFloor && !arm.immune, 'a detached hand can be cut');
            g.hit(arm, 1e7, { proc: true });
            step();
            check(e.vuln > 0 && e.hp < hp && !e.limbs.length, 'breaking the hand exposes the flock');
            cut = true;
          }
          if (e.L?.echo && !copied) {
            copied = true;
            g.press('attack');
          }
          if (e.L?.wax && !hits.has('waxRing')) place(e.B, 13);
        }
        check(e.i > count, 'finished rotation ' + phase);
      }
      check(cut, 'a breakable object appeared');
      const untimed = new Set(['lamplight', 'waxRing', 'exhale']);
      for (const n of notes) if (!untimed.has(n.move)) check(cues.has(n.move), 'timed ' + n.move + ' seen ' + [...cues]);
      check(hits.has(fatal.move) && hits.has(who === 'lamp' ? 'double' : 'exhale'), 'primary attacks and secondary threats resolved');
      const allowed = new Set(notes.map(n => n.move));
      check([...hits].every(m => allowed.has(m)), 'no unnamed hit ' + [...hits]);
      g.hit(e, 1e8, { proc: true });
      wait(() => g.s.finished, 'victory');
      check(e.dead && !g.boss, 'reward delivered');

      await start(who);
      wait(() => cast?.move === fatal.move, 'lethal warning', 3900);
      ui.hud();
      check(document.querySelector('#boss em span:last-child').textContent.startsWith('LETHAL'), 'lethal HUD');
      const m = e.marks.find(m => !m.dead && m.attack === fatal.move);
      check(m && m.dur >= 1.3, 'warning lasts at least 1.3 seconds under Tailwind');
      place(who === 'lamp' ? e : e.B);
      g.practice.safe = false;
      p.inv = 0;
      p.hp = g.st.life;
      g.st.evade = 0;
      wait(() => p.dead || m.dead, 'lethal impact');
      const page = guideLead(guideEntries(g), g.report);
      check(p.dead && g.report.recent.at(-1)?.move === fatal.move, 'full life to zero with correct source');
      check(page?.boss === id && orderedMoves(page, '')[0]?.move === fatal.move && page.last === 'Killing blow',
        'correct Practice guide page and counter');
    }
    return results;
  } finally {
    delete g.blow;
    delete g.shoot;
    delete g.bossHit;
    Object.assign(g.practice, original);
    g.testing = false;
    g.paused = true;
    ui.voyage();
  }
}
