// Run after clicking Practice. Position actors for each case, then use the
// game's own wind-ups, hit resolution, collision and encounter cleanup.
import { practiceCrew } from '../js/practice.js';
import { guarding } from '../js/shelf.js';

export async function shelfPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Open /?dev and select Practice first.');
  const results = [], original = { ...g.practice };
  let B;
  const check = (ok, label) => {
    if (!ok) throw Error(g.s.node + ' · ' + label);
    results.push(label);
  };
  const step = () => g.step(1 / 30);
  const wait = (ready, label, frames = 240) => {
    for (let i = 0; i < frames && !ready(); i++) step();
    if (!ready()) throw Error(g.s.node + ' · timed out at ' + label);
  };
  const place = (actor, x, z) => Object.assign(actor, { x: B.x + x, z: B.z + z, vx: 0, vz: 0 });
  const ready = (e) => {
    e.st = 'chase';
    g.nextGo = e.cd = e.t = 0;
    g.p.inv = 0;
    step();
  };
  async function arena(id) {
    g.paused = true;
    await new Promise((resolve) => setTimeout(resolve));
    const { account, preview, drill } = practiceCrew(id), [hero] = account.heroes;
    Object.assign(g.practice, { preview, drill, safe: true, kit: 'rare' });
    await g.invite(hero);
    g.sail({ ...hero, drill });
    if (Object.hasOwn(g.s, 'drill')) throw Error('Practice selection leaked into hero data');
    // A randomly rolled dodge on practice gear must not mask a collision.
    g.st.evade = 0;
    g.summon();
    B = g.world.lay.P[g.bossAt];
    g.paused = false;
    step();
    if (g.boss) return g.boss;
    const e = g.foes.find((f) => f.kind === id);
    if (!e) throw Error('No ' + id + ' in the practice court');
    e.cd = 30;
    wait(() => !e.enter && !(e.born > 0), 'entrance');
    return e;
  }
  g.testing = true;
  try {
    const usher = await arena('usher');
    g.practice.safe = false;
    for (const behind of [true, false]) {
      place(usher, 0, 0);
      place(g.p, 0, 2.5);
      const hp = g.p.hp;
      ready(usher);
      if (behind) place(g.p, 0, -2.5);
      wait(() => usher.st === 'rest', 'sweep');
      check(behind ? g.p.hp === hp : g.p.hp < hp, behind ? 'Safe behind the bow' : 'Staff hits in front');
    }

    const runner = await arena('runner');
    wait(() => runner.crowned && runner.flock.every((f) => guarding(f, runner)), 'crown');
    const before = runner.hp, birds = [...runner.flock];
    g.hit(runner, 1, { sw: 1 });
    check(runner.hp === before && birds.some((f) => f.hp < f.max), 'Wisp takes a sword strike');
    g.hit(runner, 0.1, { src: 'whirl' });
    check(runner.hp < before, 'Whirlwind reaches the Runner');
    g.cancel(runner);
    check(birds.every((f) => !f.leader) && !runner.crowned, 'Broken crown releases every guard');

    const mason = await arena('mason'), w = g.world;
    const baseline = w.solids.length;
    const build = () => {
      place(mason, 0, -6);
      place(g.p, 0, 0);
      ready(mason);
      check(mason.jet && w.panels.length === 2, 'Mason raises both panels');
    };
    build();
    const gap = w.clampPos({ x: B.x, z: B.z - 1.5 });
    const wall = w.clampPos({ x: B.x + 3, z: B.z - 1.4 });
    check(Math.abs(gap.z - B.z + 1.5) < 0.01 && wall.z > B.z - 1, 'Only the panels obstruct movement');
    g.practice.safe = false;
    const hp = g.p.hp;
    wait(() => !mason.jet, 'water jet');
    check(g.p.hp < hp, 'Jet hits its marked lane');
    g.practice.safe = true;
    place(g.p, 0, -1.5);
    g.hero.face = -Math.PI / 2;
    const kills = g.s.kills;
    g.fire({ id: 'attack', n: 0 });
    check(w.panels.length === 1 && w.panels[0].x > B.x && kills === g.s.kills, 'Sword opens one panel without kill credit');
    const keeper = g.spawn('keeper', B.x + 3, B.z - 8, g.bossAt, 'court', false, true);
    place(g.p, 3, 0);
    ready(keeper);
    wait(() => keeper.st === 'charge', 'rush');
    wait(() => keeper.stun > 0, 'collision');
    check(keeper.vuln > 0 && w.panels.length === 0 && w.solids.length === baseline, 'Keeper breaks the panel and staggers');
    build();
    g.cancel(mason);
    check(!mason.tele && !mason.jet && w.solids.length === baseline, 'Interrupt clears the jet and collision');
    build();
    g.slay(mason);
    check(!w.panels.length && w.solids.length === baseline, 'Death removes cover');

    const pascal = await arena('pascal');
    place(pascal, 6, -4);
    place(g.p, 6, 3);
    wait(() => pascal.cycle === 1, 'Pascal aims');
    place(g.p, -2, 3);
    wait(() => pascal.m.atk === 1, 'release pose');
    check(pascal.m.move === 'charge', 'Pascal uses the shield rush pose');
    step();
    check(!pascal.m.host || pascal.m.host.hot, 'Host rig receives the release frame');
    wait(() => pascal.vuln > 0, 'Pascal hits rim');
    check(Math.abs(pascal.x - B.x - 6) < 0.1 && pascal.z > B.z + 8, 'Off-centre rush follows its warning');

    const ninth = await arena('doves');
    wait(() => ninth.flock?.length === 8 && ninth.flock.every((f) => guarding(f, ninth)), 'eight guards');
    check(Math.abs(ninth.defend() - 0.2) < 0.001, 'All eight Doves protect the ninth');
    for (const f of ninth.flock) g.slay(f);
    wait(() => ninth.cycle >= 2, 'next flock turn', 360);
    check(ninth.defend() === 1 && !g.foes.some((f) => f.leader === ninth), 'Crown stays exposed for the phase');
    ninth.hp = ninth.max * 0.4;
    wait(() => ninth.called === 2, 'guards return', 360);
    check(ninth.flock.length === 8 && ninth.flock.every((f) => !f.dead), 'Eight guards return once in phase two');
    g.slay(ninth);
    wait(() => g.s.finished, 'payout');
    check(!g.boss && !g.world.lock && !g.foes.some((f) => f.pack === 'boss'), 'Court clears on victory');
    check(g.bolts.length === 0, 'No hostile shards after victory');
    return results;
  } finally {
    Object.assign(g.practice, original);
    g.testing = false;
    g.paused = true;
    ui.voyage();
  }
}
