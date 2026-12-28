// One practice court exercises timed powers together, with a stationary
// target and a fixed damage roll so an exact bonus can be checked.
import { referenceRare, SETS, SLOTS } from '../js/items.js';
import { nightPower, swingFactor } from '../js/skill_rules.js';

export async function checkPowers({ g, arena, place, wait, step, check }) {
  const e = await arena('usher'), p = g.p, hero = g.s;
  const storm = SETS.find(set => set.id === 'storm');
  for (const slot of Object.keys(SLOTS)) {
    const piece = storm.pieces.find(q => q.slot === slot);
    const item = referenceRare(5, slot, piece, ['life', 'armour', 'dmg', 'inc', 'ms', 'area']);
    if (piece) item.set = storm.id;
    hero.gear[slot] = item;
  }
  hero.gear.amulet.myth = 'debt';
  hero.lvl = 11;
  hero.talents = { root: 1, t1: 1, t2: 1, t3: 1, t4: 1, t5: 1, t7: 1, tK: 1, pK: 1 };
  hero.mods = { night: 'stand', leap: 'twice' };
  const s = g.stats();
  s.max = s.min;
  s.evade = 0;
  // One Perfect Blow still allows skill crits. Fix the seven Nightfall
  // rolls so the exact Debt comparison below cannot vary between runs.
  check(!s.crit && s.skillcrit > 0, 'One Perfect Blow keeps the critical chance of skills');
  s.skillcrit = 0;
  g.practice.safe = false;
  place(p, 0, 0);
  place(e, 0, 2);
  p.um = 100;
  // The last sliver must survive rounding until the actual cast frame.
  p.cds.night = g.cdOf('night') / 130;
  p.hp = 0.4;
  g.ui.hud();
  check(+g.ui.btn.night.style.getPropertyValue('--cd') > 0 && g.can('night') === 'cd',
    'Nightfall stays visibly on cooldown until ready');
  check(g.ui.els.hpn.textContent.startsWith('1 /'), 'A fraction of a life never reads as zero');
  p.cds.night = 0;
  p.hp = s.life;
  g.ui.hud();
  check(+g.ui.btn.night.style.getPropertyValue('--cd') === 0 && !g.can('night'),
    'The ready signal and the first legal Nightfall agree');
  e.max = e.hp = 1000000;
  e.stun = 60;
  g.bleed(e);
  const base = s.min * swingFactor(s, 'night') * g.dealt(e, { src: 'night' });
  const charged = base * 1.8;
  const ground = g.in.ground;
  try {
    g.in.ground = e;
    g.start('night');
    wait(() => !p.act, 'Nightfall cast');
  } finally {
    g.in.ground = ground;
  }

  // Start spinning after paying for Nightfall but before its sword lands.
  // A bolt at point-blank range and a curved feather arrive together.
  const feather = { a: Math.PI, curl: 0.2, t: 0, v: 6.2 };
  g.shoot(p.x, p.z + 0.82, Math.PI, 8, 25, 0.32);
  g.plumes(p.x, p.z + 1.9, [feather], 25, 'plumes');
  g.start('whirl');
  g.skySword(e.x, e.z, 2.4, 2.4, 2, 0.3, { credit: 'verdict' });
  step();
  check(p.hp === s.life && !g.bolts.length && feather.gone, 'Storm swats both nearby shots before either can hurt');
  g.shoot(p.x, p.z + 1, Math.PI, 8, 25, 0.32);
  check(!g.bolts.length, 'Storm removes a shot launched inside the spin immediately');
  const until = g.time + 6.7;
  for (let i = 0; i < 300 && g.time < until; i++) {
    place(e, 0, 2);
    step();
  }
  const { night, bleed, whirl, verdict } = g.report.outgoing;
  check(night?.hits === 7 && night.damage === Math.round(charged * nightPower('stand')) + 6 * Math.round(charged * 1.2),
    'Debt stays on the paid Nightfall and all six later strikes');
  check(whirl?.hits > 0 && verdict?.damage === Math.round(base * 2), 'A free sword cast alongside Nightfall gets no Debt bonus');
  check(bleed?.hits === 8, 'Hit pause preserves all eight bleed ticks');
  s.skillcrit = 1;
  g.hit(e, 1, { src: 'night', knock: 0 });
  check(night.crits === 1, 'Nightfall can still crit with One Perfect Blow');

  const crits = g.report.crits;
  g.startDodge();
  wait(() => !p.act, 'Perpetual Motion roll');
  place(p, 0, 0);
  place(e, 0, 2);
  g.hero.face = 0;
  g.fire({ id: 'attack', n: 2, pw: 1 });
  check(!s.crit && !p.sure && g.report.crits === crits + 1 && Math.abs(g.dealt(e, { sw: 1.75 }) / g.dealt(e, { sw: 1 }) - 2.5) < 1e-6,
    'Perpetual Motion guarantees a critical third swing even with One Perfect Blow');

  hero.gear.amulet.myth = 'hourglass';
  g.stats();
  p.leaps = 0;
  p.leapT = g.cdOf('leap') - 0.4;
  p.um = 100;
  const before = p.cds.night;
  g.start('fissure');
  check(p.leaps === 1 && Math.abs(p.leapT - 0.6) < 1e-6 && p.cds.night === before - 1,
    'Hourglass finishes one Leap charge and puts the remaining time toward the next');

  hero.mods.leap = 'hunt';
  p.cds.leap = 4;
  const wisp = g.spawn('wisp', p.x + 1, p.z + 1, g.bossAt, 'court', false, true);
  Object.assign(wisp, { born: 0, st: 'wind', w: 0, w0: 0.58, cd: 0 });
  g.hit(e, 1, { src: 'leap', knock: 0 });
  g.think(wisp, 0.03, 1, 0, () => {});
  check(wisp.spent && p.cds.leap === 4, 'A Wisp detonating after a nonlethal Leap gives no refund');
  hero.gear.amulet.myth = 'heart';
  g.stats();
  const small = g.spawn('pilgrim', e.x + 1, e.z, g.bossAt, 'court', false, true);
  small.born = 0;
  small.hp = 1;
  g.hit(small, 1, { src: 'leap', knock: 0 });
  g.popping(0.2);
  check(!p.cds.leap && g.report.outgoing.heart?.hits === 1, 'A Tide kill refunds Red Landing and credits Heart of the Choir');
}
