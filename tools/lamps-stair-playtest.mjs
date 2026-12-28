// The eight locals of the Thousand Lamps and the Choir Stair. Run after clicking Practice, see README, with one of their ids to try only that one. Everybody is put where the case
// needs them, and then the game's own warnings, blows and interruptions are used.
import { practiceCrew } from '../js/practice.js';
import { dropFlame, waxOf } from '../js/lamplit_ai.js';

export async function lampsStairPlaytest(only) {
  const { game: g } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Open /?dev and select Practice first.');
  const results = [], original = { ...g.practice };
  let B, who = '';
  const check = (ok, label) => { if (!ok) throw Error(who + ' · ' + label); results.push(label); };
  const step = () => g.step(1 / 30), ticks = (n) => { for (let i = 0; i < n; i++) step(); };
  const wait = (done, label, frames = 240) => { for (let i = 0; i < frames && !done(); i++) step(); if (!done()) throw Error(who + ' · timed out at ' + label); };
  const place = (o, x, z) => Object.assign(o, { x: B.x + x, z: B.z + z, vx: 0, vz: 0 });
  const ready = (e) => { e.st = 'chase'; g.nextGo = e.cd = e.t = 0; g.p.inv = 0; step(); };
  const extra = (kind, x, z) => { const f = g.spawn(kind, B.x + x, B.z + z, g.bossAt, 'court', false, true); f.cd = 60; return f; };
  const painted = (e) => e.m.kind === e.kind && !!e.m.host && !!e.m.mat.userData.u.uArt?.value?.image;
  // does it cost anything to stand there until it is over?
  const costs = (until, label, x, z) => { g.practice.safe = false; g.p.hp = g.st.life; const hp = g.p.hp; wait(() => { if (x !== undefined) place(g.p, x, z); return until(); }, label); g.practice.safe = true; return hp - g.p.hp > 0; };
  async function arena(id) {
    who = id;
    g.paused = true;
    await new Promise((done) => setTimeout(done));
    const { account, preview, drill } = practiceCrew(id, new URLSearchParams({ class: g.s.job })), [hero] = account.heroes;
    Object.assign(g.practice, { preview, drill, safe: true, kit: 'rare' });
    await g.invite(hero);
    g.sail({ ...hero, drill });
    for (const item of Object.values(g.s.gear)) { delete item?.st?.evade; delete item?.imp?.evade; }
    g.stats();
    g.summon();
    B = g.world.lay.P[g.bossAt];
    g.paused = false;
    step();
    const e = g.foes.find((f) => f.kind === id);
    wait(() => !e.enter && !(e.born > 0), 'entrance');
    for (const f of [...g.foes]) if (f !== e) { f.m.free(); f.dead = true; }
    g.foes = [e];
    e.cd = 60;
    check(painted(e), 'wears its own painted rig');
    return e;
  }
  g.testing = true;
  try {
    if (!only || only === 'porter') {
      const porter = await arena('porter');
      const pour = () => { place(porter, 0, -4); place(g.p, 0, 0); ready(porter); wait(() => porter.deed?.move === 'spill', 'the vat', 90); };
      pour();
      check(costs(() => porter.st === 'rest', 'the spill', 0, 0) && waxOf(g).pools.length === 1, 'The vat hurts in front and leaves wax');
      place(g.p, 0, 0.6); step();
      check(waxOf(g).wade, 'Wax slows whoever stands in it');
      place(g.p, 6, 5); step();
      check(!waxOf(g).wade, 'Dry floor does not');
      pour();
      check(!costs(() => porter.st === 'rest', 'the spill behind him', 0, -7), 'Behind the vat is safe');
      pour();
      porter.stun = 0.5;
      g.cancel(porter);
      check(porter.stun > 2 && porter.vuln > 2 && !porter.tele, 'A stagger tips the wax over the Porter');
    }
    if (!only || only === 'wickrunner') {
      const runner = await arena('wickrunner');
      const run = () => { place(runner, 0, -6); place(g.p, 0, 0); ready(runner); wait(() => runner.deed?.move === 'spark', 'the run'); return runner.deed.wick; };
      const wick = run();
      check(Math.hypot(wick.x1 - wick.x0, wick.z1 - wick.z0) > 6 && runner.m.move === 'spark', 'A wick lies where he ran');
      const mid = [(wick.x0 + wick.x1) / 2 - B.x, (wick.z0 + wick.z1) / 2 - B.z];
      check(costs(() => wick.gone, 'the fire', ...mid), 'The wick burns whoever is on it');
      ticks(30);
      const second = run();
      runner.stun = 1;
      g.cancel(runner);
      ticks(2);
      check(second.gone && second.burn < 0 && !second.m.parent, 'Interrupted, the wick never lights');
    }
    if (!only || only === 'waxknight') {
      const knight = await arena('waxknight');
      place(knight, 0, -3); place(g.p, 0, 0); ready(knight);
      check(knight.shield > 0, 'The Knight comes with a coat of wax');
      g.hit(knight, 1.75);
      check(knight.shield > 0 && !(knight.stun > 1.5), 'Cold wax holds against a heavy blow');
      g.cancel(knight); knight.stun = 0; knight.cd = 60;
      knight.soft = 4;
      g.hit(knight, 1.75);
      check(knight.shield === 0 && knight.stun > 1.5 && knight.vuln > 1.5, 'Softened, it breaks at once');
      knight.stun = 0; knight.y = 0; knight.hp = knight.max;
      place(g.p, 0, 9);
      for (let i = 0; i < 260 && knight.deed?.move !== 'mend'; i++) { knight.cd = 0; knight.stun = 0; step(); }
      check(knight.deed?.move === 'mend', 'He dips it again');
      wait(() => knight.shield > 0, 'the new wax');
    }
    if (!only || only === 'lampthief') {
      const thief = await arena('lampthief'), pal = extra('votary', 5, -5);
      place(thief, 0, -5); place(g.p, 0, 6);
      dropFlame(g, thief.x + 1.5, thief.z);
      ready(thief);
      wait(() => thief.m.carry, 'picks the flame up');
      pal.stun = 20;
      wait(() => pal.emp > 0, 'lights the champion');
      check(!thief.m.carry, 'The champion’s weapon is lit');
      waxOf(g).flames.forEach((f) => (f.gone = true));
      thief.m.carry = true;
      thief.stun = 1;
      g.cancel(thief);
      const loose = waxOf(g).flames.at(-1);
      check(!thief.m.carry && loose, 'A stagger makes it drop the flame');
      g.p.sure = false;
      ticks(16);
      Object.assign(g.p, { x: loose.x, z: loose.z });
      step();
      check(loose.gone && g.p.sure, 'Whoever walks over it is kindled');
    }
    if (!only || only === 'prefect') {
      const boss = await arena('prefect'), choir = [-3, 0, 3].map((x) => extra('choir', x, -8));
      choir.forEach((f) => (f.pack = boss.pack));
      const count = () => { place(boss, 0, -6); place(g.p, 0, 1); choir.forEach((f, i) => { place(f, i * 3 - 3, -8); f.cd = 60; }); g.bolts.length = 0; ready(boss); wait(() => boss.deed?.move === 'count', 'the count', 60); };
      count();
      wait(() => boss.m.count === 3, 'three fingers');
      check(!g.bolts.length, 'Nobody sings before the third finger');
      wait(() => boss.st === 'rest', 'the choir');
      check(g.bolts.length === 9, 'All three Choirlings fire together');
      check(g.bolts.every(b => b.shooter === 'choir'), 'The volley identifies the Choirlings for the combat report');
      ticks(70);
      count();
      wait(() => boss.m.count === 2, 'two fingers');
      boss.stun = 1;
      g.cancel(boss);
      check(boss.m.count === 0 && !g.bolts.length, 'A stagger loses the count');
    }
    if (!only || only === 'page') {
      const page = await arena('page'), votary = extra('votary', 0, -2);
      votary.pack = page.pack;
      place(page, 0, -8); place(g.p, 0, 0);
      votary.face = 0;
      g.wind(votary, 0.3, 'cone', { r: 3.7, half: 0.62, yaw: 0 });
      wait(() => votary.st === 'rest' || votary.st === 'chase', 'the first blow');
      votary.cd = 60; votary.stun = 30;
      ready(page);
      wait(() => page.deed?.move === 'echo', 'the sheet', 60);
      step();
      check(page.deed.kind === 'cone' && page.m.flash === 1, 'The Page lights up with the same mark');
      check(costs(() => page.st === 'rest', 'the copy', 0, 0), 'The copy lands in the same place');
    }
    if (!only || only === 'imp') {
      const imp = await arena('imp');
      const whirl = () => { place(imp, 0, 0); place(g.p, 0, 3.4); ready(imp); wait(() => imp.deed?.move === 'whirl', 'the bell', 90); };
      whirl();
      ticks(12);
      const r = imp.deed.ring;
      ticks(30);
      check(imp.deed.ring > r && imp.m.whirl, 'The bell goes further out');
      check(!costs(() => imp.st === 'rest', 'the swing', 0.9, 0), 'Close to the Imp is safe');
      ticks(80);
      whirl();
      check(costs(() => imp.st !== 'wind', 'the swing', 0, 3.4), 'The bell hits what it passes');
    }
    if (!only || only === 'stall') {
      const pew = await arena('stall'), singer = extra('choir', 0, -5);
      singer.pack = pew.pack;
      wait(() => !(singer.born > 0), 'the singer');
      pew.face = 0;
      place(pew, 0, 0); place(g.p, 0, 4); ready(pew);
      g.cancel(pew); pew.cd = pew.sat = 60; pew.face = 0; pew.guard = 1e9; pew.hp = pew.max = singer.hp = singer.max = 1e6;
      const dealt = (e) => { let n = 0; for (let i = 0; i < 30; i++) { const hp = e.hp; g.hit(e, 1, { knock: 0, crit: false }); n += hp - e.hp; } return n; };
      const front = dealt(pew);
      place(g.p, 0, -4);
      check(dealt(pew) > front * 2, 'The Stall turns blows from the front, and not from behind');
      pew.stun = singer.stun = 0;
      place(g.p, 0, 5); place(singer, 0, -3);
      const over = dealt(singer);
      place(g.p, 5, -3);
      check(dealt(singer) > over * 1.8, 'It shelters whoever sings behind it');
      place(g.p, 0, 7); place(pew, 0, 0); pew.face = 0; pew.vx = pew.vz = 0; pew.sat = 0;
      ready(pew);
      wait(() => pew.deed?.move === 'step', 'a row', 60);
      step();
      check(pew.bare && pew.m.plant === 0, 'Its legs are bare while it steps');
      const z0 = pew.z;
      wait(() => pew.st === 'rest', 'the step');
      check(pew.z - z0 > 2, 'It comes a row forward');
      pew.cd = pew.sat = 60;
      const small = extra('imp', 0, -4);
      place(pew, 0, 0); place(g.p, 0, -7);
      ready(small);
      wait(() => small.deed?.move === 'whirl', 'the bell and the Stall', 90);
      wait(() => pew.stun > 0, 'the bell topples the Stall');
      check(pew.vuln > 0 && small.st === 'rest', 'An Imp can knock the Stall over');
    }
    return results;
  } finally {
    g.testing = false;
    Object.assign(g.practice, original);
  }
}
