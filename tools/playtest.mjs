// Run in a fresh ?dev tab after clicking Practice. See README.
// Drives the real encounters, actor updates, callbacks, rewards and save decoder.
// Teleporting and scripted damage intentionally remove aim and gear from the test.
import { NODES, DESCENT, voyage } from '../js/atlas.js';
import { decode } from '../js/saves.js';
import { earlyMissions, checkRelics, checkSite } from './site-playtest.mjs';
import { nightMissions, checkNightSite } from './night-site-playtest.mjs';
import { BOSSES } from '../js/bosses.js';
import { bossLife, scaleHp } from '../js/realms.js';

export async function playtest({ relight = false, sitesOnly = false } = {}) {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Open /?dev and select Practice first.');
  g.testing = true;
  g.paused = true;
  const check = (ok, text) => {
    if (!ok) throw Error(g.s.node + ' · ' + text);
  };
  const walk = (point, dz = 0) => {
    Object.assign(g.p, { x: point.x, z: point.z + dz, act: null, inv: 120 });
    g.hero.lift = 0;
  };
  const trophies = () => [...g.s.bag, ...g.s.parcel].filter((it) => it.trophy);
  const held = trophies().length;
  const step = (damage = false) => {
    g.p.inv = 120;
    g.step(1 / 30);
    if (damage) {
      for (const e of [...g.foes]) {
        if (e.kind !== 'boss' && !e.enter &&
            (e.plat === g.here || e.plat === -6 || ['tide', 'court', 'parade'].includes(e.pack))) {
          g.hit(e, 1e5, { proc: 1 });
        }
      }
    }
  };
  function until(done, label, frames = 2100) {
    for (let i = 0; i < frames && !done(); i++) step(i % 4 === 0);
    check(done(), 'timed out at ' + label);
  }
  async function start(node, i) {
    g.paused = true;
    await new Promise((resolve) => setTimeout(resolve)); // let the browser present progress between fights
    const v = voyage(g.conquest, g.s, node, node === DESCENT ? g.s.depth : 0, relight && !!node.boss, 181 + i);
    await g.invite(v);
    g.sail(v);
    g.summon();
    g.cine = null;
    ui.cine(false);
    g.paused = false;
    return g.world.lay.P[g.bossAt];
  }
  function win() {
    if (g.boss) {
      g.boss.hp = 0;
      g.slay(g.boss);
      if (!g.s.finished) check(!g.guide(), 'the tip must wait for the ship to leave its old dock');
    }
    until(() => g.s.finished, 'reward');
    ui.hud();
    ui.draw();
    decode(JSON.stringify(g.account));
    check(g.bossDead && g.conquest.records[g.s.node], 'missing clear');
    const r = g.report;
    check(r.node === g.s.node && r.result === 'clear' && r.seconds > 0, 'missing combat report');
    check(r.kills === g.s.kills - r.startKills, 'report kill count');
    const sum = rows => Object.values(rows).reduce((a, b) => a + b.damage, 0);
    check(Math.abs(r.damage - sum(r.outgoing)) < 0.001 && Math.abs(r.taken - sum(r.incoming)) < 0.001, 'damage breakdown');
    g.paused = true;
  }
  const fights = Object.values(NODES).filter((node) => node.boss && node !== DESCENT);
  const missions = [...earlyMissions, ...nightMissions, 'sea.arrival', 'unsetting.clue'];
  try {
    check(fights.length === Object.keys(BOSSES).length, 'incomplete boss roster');
    if (!sitesOnly) for (const [i, node] of fights.entries()) {
      const court = await start(node, i);
      walk(court, 5);
      step();
      const e = g.boss;
      check(e?.who === node.boss, 'wrong fight');
      const life = e.d.hp * scaleHp(g.threat) * (g.omen('tough') ? 1.35 : 1);
      check(Math.abs(e.baseLife - life) < 0.001, 'wrong health for breakable parts');
      check(e.max === bossLife(life, false, g.threat).max && e.hp === e.max, 'boss life did not scale exactly once');
      for (let frame = 0; frame < 730; frame++) {
        if (frame === 280) e.hp = e.max * 0.43;
        if (frame % 135 === 0) walk(court, frame % 2 ? 7 : -2);
        step();
        if (frame % 30 === 0) {
          ui.hud();
          ui.draw();
          check([g.p.hp, g.p.x, g.p.z, e.x, e.z, e.hp, e.m.h].every(Number.isFinite), 'invalid actor');
        }
      }
      check(e.phase >= 2 && (!e.d.body || e.cycle >= 2), 'stalled fight');
      const before = trophies().length;
      win();
      const rewards = trophies();
      check(rewards.length === before + Number(relight), 'wrong number of trophies');
      if (relight) {
        check(rewards.at(-1).trophy.boss === node.boss, 'wrong trophy');
        g.onClear();
        check(trophies().length === rewards.length, 'duplicate trophy');
      }
    }
    for (const [i, id] of missions.entries()) {
      const node = NODES[id], court = await start(node, i);
      if (earlyMissions.includes(id) && node.key === 'arrival') checkRelics(g, check);
      walk(court);
      step();
      if (earlyMissions.includes(id)) checkSite({ g, node, walk, until, step, check });
      else if (nightMissions.includes(id)) checkNightSite({ g, node, walk, until, step, check });
      else if (node.key === 'clue') {
        until(() => g.objective.signs, 'signs');
        for (const digit of node.signs) {
          walk(g.objective.signs[+digit - 1]);
          step();
        }
      }
      win();
    }
    if (sitesOnly) return { missions: missions.length };
    for (const bind of [true, false]) {
      const court = await start(DESCENT, bind ? 1 : 2), depth = g.s.depth;
      walk(g.world.lay.P[g.parade.i]);
      until(() => g.run.stolen, 'procession');
      walk(g.world.lay.P[g.parade.i + 1]);
      until(() => g.run.ebb, 'Tide');
      if (bind) {
        walk(g.shrine);
        until(() => g.run.bound, 'binding');
      }
      walk(court, 5);
      until(() => !!g.boss, 'Ignace');
      g.boss.hp = g.boss.max * 0.4;
      step();
      check(g.run.returned === !bind, 'wrong flame state');
      if (!bind) g.run.seconds = 361;
      win();
      check(g.s.depth === depth + Number(bind), 'wrong depth after timed clear');
    }
    check(trophies().length === held + (relight ? fights.length : 0), 'unexpected trophy outside the courts');
    return { bosses: fights.length, missions: missions.length, descents: 2, trophies: trophies().length - held };
  } finally {
    g.testing = false;
    g.paused = true;
    ui.voyage();
  }
}
