// Run nightDuelPlaytest() after entering a disposable /?dev Practice game.
// Use the actual loading, AI, movement, damage, phase and payout paths.
import { practiceCrew } from '../js/practice.js';
import { attackNote, courtNotes } from '../js/attack_notes.js';
import { lethalMove } from '../js/realms.js';
import { windup } from '../js/telegraph.js';
import { COURTS } from '../js/roster.js';

const roster = [...COURTS.lamps.slice(0, 4), ...COURTS.stair.slice(0, 4)];
const place = (p, at, dx = 0, dz = 0) => Object.assign(p, { x: at.x + dx, z: at.z + dz, vx: 0, vz: 0 });

export async function nightDuelPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Start a Practice game first.');
  const results = [], original = { ...g.practice }, { blow, shoot } = g;
  const hits = [], cues = new Set();
  let e, p, id;
  function check(ok, message) {
    if (!ok) throw Error(id + ' · ' + message + ' · ' + e?.m.court.move + ' ' + e?.phase);
    results.push(id + ' · ' + message);
  }
  function step() {
    g.step(1 / 30);
    if (g.cine) { g.cine = null; ui.cine(false); }
    if (e?.cast && windup(e)?.label) cues.add(e.cast.move);
    if (e && ![e.x, e.z, e.hp, e.next, e.m.court.progress].every(Number.isFinite)) throw Error(id + ' · invalid state');
  }
  function wait(ready, label, frames = 330) {
    for (let i = 0; i < frames && !ready(); i++) step();
    if (!ready()) throw Error(id + ' · timed out at ' + label + ' · ' + e?.m.court.move + '/' + e?.phase + '/' + e?.cycle);
  }
  function ticks(n) { while (n-- > 0) step(); }
  const move = name => wait(() => e.m.court.move === name, name, 1120);
  async function start(who, { isolateHit = false } = {}) {
    id = who;
    g.paused = true;
    await new Promise(resolve => setTimeout(resolve));
    const { account, preview, drill } = practiceCrew(id, new URLSearchParams({ class: g.s.job })), [hero] = account.heroes;
    // Falling Candles can land just before a lethal cast and grant
    // post-hit invulnerability. Keep the omen in both normal rotations.
    if (isolateHit) hero.omens = hero.omens.filter(omen => omen !== 'ash');
    Object.assign(g.practice, { preview, drill, safe: true, kit: 'rare', wide: false });
    await Promise.all([g.invite(hero), g.loadScenery(hero)]);
    g.sail({ ...hero, drill });
    g.summon();
    g.paused = false;
    e = null;
    wait(() => g.boss, 'summon');
    e = g.boss;
    p = g.p;
    place(p, e.B, 0, 5);
    p.act = null;
    p.inv = 0;
    wait(() => !e.immune, 'entrance');
    check(e.fight && e.who === id && e.phaseFloor === e.max / 2, 'authored entrance and protected second phase');
    hits.length = 0;
    cues.clear();
  }
  function change() {
    const old = [...e.marks], turn = e.turnId;
    g.hit(e, 1e8, { proc: true });
    check(e.hp === e.max / 2 && !e.dead, 'overkill stops at half');
    wait(() => e.phase === 2, 'protected change');
    check(e.turnId > turn && old.every(mark => mark.dead) && !e.cast && !e.duel && !e.defend && !e.phaseFloor,
      'phase change cancels warnings, protections and pending actions');
  }
  const advanced = name => wait(() => e.m.court.move !== name, 'release ' + name);
  const exposed = () => {
    wait(() => e.vuln > 0, 'exposed');
    check(!e.cast && !e.duel && e.marks.every(m => m.dead) && e.m.court.move === 'stagger', 'counter retires active hazards');
  };
  g.testing = true;
  g.blow = function (actor, inside, damage, kind, move) {
    if (actor === e && kind === 'boss') hits.push({ move, inside: inside(p.x, p.z), phase: e.phase });
    return blow.apply(this, arguments);
  };
  g.shoot = function (x, z, yaw, v, dmg, r, o) {
    if (o?.telegraph === 'boss') hits.push({ move: o.move, phase: e.phase });
    return shoot.apply(this, arguments);
  };
  try {
    // First let the attacks finish. Speed up the second half to catch
    // warnings or temporary scenery that mistakenly used wall-clock time.
    for (const who of roster) {
      await start(who);
      e.sp = 1.2;
      for (const phase of [1, 2]) {
        if (phase === 2) change();
        const first = e.cycle;
        const count = phase === 1 ? 4 : 5;
        let input = false;
        for (let i = 0; i < 1600 && e.cycle <= first + count; i++) {
          if (id === 'rest' && e.m.court.move === 'listen' && !input) {
            input = true;
            g.press('attack');
          }
          step();
        }
        check(e.cycle > first + count, 'completed turn cycle ' + phase);
        check(hits.some(h => h.phase === phase && lethalMove(id, h.move)), 'committed lethal move in phase ' + phase);
      }
      const moves = new Set(courtNotes(id).map(n => n.move));
      for (const name of moves) {
        check(cues.has(name), name + ' has a visible timed wind-up');
        check(hits.some(h => h.move === name), name + ' reaches real damage or projectile resolution');
      }
      check(hits.every(h => moves.has(h.move)), 'all attacks have counter advice');
      const old = [...e.marks], count = hits.length;
      g.hit(e, 1e8, { proc: true });
      check(e.dead && !e.duel && !e.cast && old.every(m => m.dead), 'death clears every live mark');
      wait(() => g.s.finished, 'outro and payout');
      check(!g.outro && !g.boss && hits.length === count, 'no late attack after death');
    }

    await start('bailiff');
    move('melt');
    const wax = e.duel.pool;
    place(p, wax.aim);
    move('bailiffRush');
    place(p, e.B, -9, 0);
    exposed();
    check(Math.hypot(e.x - wax.x, e.z - wax.z) <= 2.24 && e.ward(1, {}) === 1, 'wax trap stops the rushing body and releases armour');
    ticks(32);
    check(e.vuln > 0 && Math.hypot(e.x - wax.x, e.z - wax.z) <= 2.24, 'cancelled rush stays grounded');

    await start('snuffer');
    move('lastLight');
    change();
    move('lastLight');
    const first = e.duel.flame;
    place(p, first);
    step();
    check(e.duel.flame !== first && e.cast.move === 'lastLight', 'phase two has two independently timed catches');
    place(p, e.duel.flame);
    exposed();
    ticks(60);
    check(!hits.some(h => h.move === 'lastLight'), 'catches cancel the whole-floor hit');

    await start('uncounted');
    move('light');
    place(p, e.duel.pool);
    check(e.ward(1, {}) > 1.5, 'lamp strengthens melee');
    place(p, e.B, 10, 0);
    check(e.ward(1, {}) < 0.35, 'outside the light the ward is active');
    move('blackout');
    check(!e.defend && e.ward(1, {}) === 1, 'lamp ward drops before blackout');
    advanced('blackout');
    check(hits.find(h => h.move === 'blackout')?.inside === false, 'walking out avoids blackout');

    await start('precentor');
    move('downbeat');
    g.hit(e, 0.001, { sw: 1 });
    g.hit(e, 0.001, { sw: 1.75, proc: true });
    check(e.cast?.move === 'downbeat', 'light hits and echoes cannot interrupt');
    ticks(63);
    g.hit(e, 0.001, { sw: 1.75 });
    exposed();
    ticks(64);
    check(!hits.some(h => h.move === 'downbeat'), 'heavy swing cancels pending downbeat');

    await start('clapper');
    move('aimBell');
    place(p, e.duel.behind);
    move('bellTongue');
    check(e.duel.stop.x === e.x && e.duel.stop.z === e.z, 'bell truncates the dangerous lane');
    exposed();
    check(hits.find(h => h.move === 'bellTongue')?.inside === false, 'bell takes the hit and shields the player');

    await start('soloist');
    move('shatter');
    const panels = e.marks.map(m => m.mesh?.getObjectByName('stairMirror')).filter(Boolean);
    check(panels.length === 3 && panels.filter(group => group.children.some(child => child.castShadow)).length === 1,
      'only one pane casts a shadow');
    place(p, e.duel.shade);
    exposed();
    check(!hits.some(h => h.move === 'shatter'), 'true shadow shelters the player');

    await start('rest');
    move('listen');
    g.press('dodge');
    ticks(24);
    check(e.duel.count === 0, 'rolls are silent');
    exposed();
    check(!hits.some(h => h.move === 'reply'), 'silence earns an opening without a reply');

    // Let one real lethal attack from each boss land on a full bar.
    // Disable random evasion on this throwaway kit to exercise the hit.
    for (const who of roster) {
      await start(who, { isolateHit: true });
      const fatal = courtNotes(id).find(n => lethalMove(id, n.move));
      move(fatal.move);
      if (id === 'uncounted') place(p, e.duel.pool);
      if (id === 'bailiff') place(p, e, 3.3 * Math.sin(e.face), 3.3 * Math.cos(e.face));
      g.st.evade = 0;
      p.inv = 0;
      p.hp = g.st.life;
      g.practice.safe = false;
      ui.hud();
      const label = document.querySelector('#boss em span:last-child');
      check(label.textContent.startsWith('LETHAL') && label.scrollWidth <= label.clientWidth + 1,
        fatal.move + ' shows its warning before the hit');
      wait(() => p.dead || e.cast?.move !== fatal.move, 'real ' + fatal.move);
      const wound = g.report.recent.at(-1);
      check(p.dead && p.hp === 0 && wound?.move === fatal.move && attackNote(id, wound)?.hint === fatal.hint,
        'a missed ' + fatal.move + ' kills at full life and records the right counter');
    }
    return results;
  } finally {
    delete g.blow;
    delete g.shoot;
    Object.assign(g.practice, original);
    g.testing = false;
    g.paused = true;
    ui.voyage();
  }
}
