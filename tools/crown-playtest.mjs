// In a fresh Practice tab this exercises both ten-court paths and the
// real reward callbacks. Travel is shortened and the lethal hit is scripted.
// No player data or record is changed.
import { CROWNS, newRun, nextCourt } from '../js/crown.js';
import { decode } from '../js/saves.js';

export async function crownPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.testing || g.leaving || g.crownLive)
    throw Error('Open /?dev and select Practice first.');
  const original = { ...g.practice }, totals = [], records = JSON.stringify(g.s.crowns);
  const check = (ok, why) => { if (!ok) throw Error(g.s.node + ' · ' + why); };
  const step = () => {
    g.p.inv = 120;
    g.step(1 / 30);
  };
  g.testing = true;
  Object.assign(g.practice, { kit: 'plain', level: 12, safe: true });
  try {
    for (const relight of [false, true]) {
      const run = newRun('ten', 0, relight);
      for (const [i, id] of CROWNS.ten.stops.entries()) {
        const leg = nextCourt(g.conquest, g.s, run, 818 + i);
        check(leg?.node === id, 'wrong or unavailable rematch');
        g.paused = true;
        await new Promise(resolve => setTimeout(resolve));
        await g.invite(leg);
        check(g.sail(leg) !== false, 'failed to start');
        g.summon();
        g.paused = false;
        g.cine = null;
        ui.cine(false);
        const p = g.p, r = g.report, place = g.world.lay.P[g.bossAt];
        check(g.crownLive && r.crown.court === i + 1 && g.s.sun === (relight ? 'relight' : 'carry'), 'wrong route');
        check(p.hp === Math.max(1, Math.round(g.st.life * run.health)), 'life reset');
        check(p.flasks === Math.max(0, 3 - i), 'drinks reset');
        Object.assign(p, { x: place.x, z: place.z + 4, act: null, inv: 120 });
        g.hero.lift = 0;
        p.hp = g.st.life / 2;
        if (i === 1) g.st.myth.oath = 1;
        g.flask();
        g.flask();
        if (i === 1) check(g.pw.oath > g.time, 'The Broken Oath did not spend a drink');
        check(run.flasks === Math.max(0, 2 - i), 'wrong drink charge');
        p.flasks = 3;
        step();
        check(p.flasks === run.flasks, 'refill bypassed the limit');
        for (let j = 0; !g.boss && j < 1500; j++) step();
        check(g.boss?.who === leg.boss, 'wrong court');
        for (let j = 0; j < 240; j++) step();
        g.boss.hp = 0;
        g.slay(g.boss);
        for (let j = 0; !g.s.finished && j < 2000; j++) step();
        const last = i === CROWNS.ten.stops.length - 1;
        check(g.s.finished && run.state === (last ? 'complete' : 'between'), 'failed to advance');
        check(r.result === 'clear' && run.splits.at(-1).node === id, 'missing split');
        check(!relight || [...g.s.bag, ...g.s.parcel].some(q => q.trophy?.boss === leg.boss), 'missing trophy');
        const h = decode(JSON.stringify(g.crewSnapshot())).heroes[g.account.active];
        check(!h.crown && JSON.stringify(h.crowns) === records, 'a practice record was saved');
        ui.hud();
        ui.draw();
      }
      totals.push({ sun: relight ? 'Relight' : 'Carry', wins: run.splits.length, drinks: 3 - run.flasks });
    }
    return totals;
  } finally {
    g.paused = true;
    g.testing = false;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
