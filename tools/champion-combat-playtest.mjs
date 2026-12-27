// Combat checks for champions in an ordinary, active practice court. The
// comparison drill and its pre-combat hold are tested by champion-playtest.
import { championRadius, championReach, championScale } from '../js/champions.js';
import { CHAMPION_LIFE, scaleDmg, scaleHp } from '../js/data.js';

export async function checkChampionCombat({ g, arena, place, wait, check, ticks, step }) {
  const regular = await arena('usher'), p = g.p;
  const B = g.world.lay.P[g.bossAt];
  place(regular, -8, 0);
  regular.stun = 60;
  place(p, 0, 3);
  const spawn = (kind, trait, x = 0, z = -3) => {
    const e = g.spawn(kind, B.x + x, B.z + z, g.bossAt, 'court', trait, true);
    e.born = e.cd = g.nextGo = g.formT = 0;
    return e;
  };
  const retire = e => {
    g.cancel(e);
    e.dead = true;
    e.m.free();
    g.foes = g.foes.filter(f => f !== e);
  };

  const usher = spawn('usher', 'quick', 0, 0);
  step();
  check(!g.objective.comparing && usher.st === 'wind' && usher.sp === 1.35 &&
    usher.size === championScale(usher.kind) && usher.r === championRadius(usher.kind, usher.d.r),
    'A Swift champion in ordinary combat attacks without waiting for input');
  place(p, 0, 3.9 * championReach(usher) + 0.12);
  g.practice.safe = false;
  p.inv = 0;
  const life = p.hp;
  wait(() => usher.st !== 'wind', 'champion staff sweep');
  check(p.hp === life, 'A larger Usher cannot hit beyond the edge of his sweep');
  g.practice.safe = true;
  retire(usher);

  const candle = spawn('candle', 'blaze');
  candle.nova = 0;
  candle.cd = 10;
  step();
  const rays = g.bolts.filter(b => b.move === 'blaze');
  check(rays.length === 10 && rays.every(b => b.champion === 'blaze' && b.shooter === 'candle' &&
    b.dmg === 10 * scaleDmg(g.threat)), 'Radiant candles fire ten credited rays at half beam damage');
  retire(candle);
  g.bolts.length = 0;

  place(p, 0, 3);
  const bearer = spawn('bellbearer', 'quick', 0, 0);
  wait(() => bearer.st === 'wind' && bearer.m.atk > 0.9, 'Bellbearer late wind-up');
  const mace = bearer.m.host;
  check(mace.hot && !!mace.strike, 'The mace starts moving before its warning ends');
  g.batter(bearer, bearer.guard);
  ticks(12);
  check(bearer.broke > 0 && !bearer.tele && !mace.hot && !mace.strike,
    'A late guard break cancels the weapon motion as well as the warning');
  retire(bearer);

  place(p, 0, 3);
  const solarius = spawn('solarius', 'quick', 0, 0), axe = solarius.m.host;
  wait(() => solarius.m.move === 'slam', 'Solarius follow-up');
  check(solarius.st === 'wind' && axe.strike === axe.k.moves.blow && axe.since > 0,
    'The Solarius sweep lands before its queued slam takes over the weapon');
  wait(() => solarius.st === 'rest', 'Solarius slam');
  check(axe.strike === axe.k.moves.slam && axe.since > 0,
    'The follow-up slam has its own release');
  retire(solarius);

  place(p, 0, 3);
  const dive = spawn('seraph', 'quick');
  dive.turns = 1;
  wait(() => dive.st === 'charge', 'Seraph dive');
  ticks(4);
  const spear = dive.m.host;
  check(dive.st === 'charge' && spear.strike === spear.k.moves.charge && spear.since > 0.1,
    'A diving Seraph lowers the spear during the rush');
  retire(dive);

  place(p, 0, 3);
  const seraph = spawn('seraph', 'aegis');
  seraph.wardT = 0;
  step();
  check(seraph.shield === seraph.max * 0.22, 'Aegis forms a shield before the break');
  wait(() => g.bolts.some(b => b.move === 'seraph'), 'first feather fan');
  const first = g.bolts.slice();
  g.batter(seraph, seraph.guard - 0.5);
  check(!seraph.broke && seraph.shield > 0, 'Guard holds until the last half point');
  g.batter(seraph, 0.5);
  seraph.wardT = 0;
  ticks(20);
  check(seraph.broke > 0 && seraph.shield === 0 && !seraph.pz && first.length === 9 &&
    g.bolts.length > 0 && g.bolts.every(b => first.includes(b) && b.champion === 'aegis'),
    'Broken cancels the second feather fan and shield but keeps airborne feathers');
  retire(seraph);
  g.bolts.length = 0;

  const choir = [-3, 0, 3].map(x => spawn('choir', !x && 'quick', x));
  for (const e of choir) e.cd = 10;
  step();
  const singer = choir[1];
  g.batter(singer, singer.guard);
  g.songCd.set(singer.pack, 0);
  step();
  check(singer.broke > 0 && singer.st === 'chase' && !singer.tele,
    'A Broken Choirling cannot be recalled into the group volley');
  choir.forEach(retire);

  const hart = spawn('hart', 'quick');
  wait(() => hart.st === 'charge', 'first champion Hart rush');
  g.batter(hart, hart.guard);
  check(hart.broke > 0 && hart.st !== 'charge', 'Guard break stops a charging Hart');
  const start = g.loot.length;
  g.slay(hart);
  const drops = g.loot.slice(start);
  check(drops.length === 8 && drops.filter(l => l.it.coin).length === 6,
    'A Hart slain before its return rush still drops two items and six coins');
  check(drops.filter(l => l.it.champion === 'hart' && l.it.rarity >= 2).length === 1,
    'Exactly one Rare or better prize bears the fallen Hart’s mark');

  const echo = spawn('hart', false);
  echo.again = 1;
  wait(() => echo.st === 'charge', 'Second Verse Hart rush');
  check(echo.again && !echo.returnRush, 'An ordinary rush preserves Second Verse without granting a return rush');
  retire(echo);

  // The opening vault has a champion, a body in front and a Candlemother
  // behind. Catch her mid-cast with an ordinary Votary still in the way.
  const i = g.in, input = { mx: i.mx, my: i.my, ground: i.ground };
  // Rush can expire three seconds after the Hart dies, recalculating the
  // practice weapon and killing the repeated target partway through.
  g.pw.rush = 0;
  g.st = { ...g.st, min: 1, max: 1, crit: 0, bleedc: 0 };
  const champion = spawn('votary', 'aegis', 0, -1.2), front = spawn('votary', false, 0, 1.75);
  const side = spawn('votary', false, -1.8, 1), mother = spawn('candle', false, 0, -5);
  champion.wardT = champion.stun = front.stun = side.stun = 60;
  champion.pz = champion.guard - 0.5;
  champion.shield = champion.max * 0.22;
  champion.hp = champion.max * 0.8;
  wait(() => mother.st === 'wind' && mother.w < 0.6, 'blessing wind-up');
  g.loud = 8;
  g.hit(champion, 1, { src: 'attack' });
  check(champion.impactAt === g.rt && champion.broke > 0 && !champion.shield,
    'A crowded impact still marks the guard break and strips the shield');
  wait(() => mother.st !== 'wind', 'blessing');
  check(front.shield > 0 && champion.emp > 0 && champion.hp > champion.max * 0.8 &&
    champion.broke > 0 && !champion.shield, 'The blessing heals both but cannot replace a Broken shield');
  retire(mother);

  const aim = e => {
    p.tgt = front;
    const dx = e.x - p.x, dz = e.z - p.z, length = Math.hypot(dx, dz);
    i.ground = i.touch ? null : { x: e.x, z: e.z };
    i.mx = i.touch ? dx / length : 0;
    i.my = i.touch ? dz / length : 0;
  };
  aim(side);
  check(g.reach(g.aim()) === side, 'Turning away still targets a nearby ordinary foe');
  if (!i.touch) {
    aim(front);
    check(g.reach(g.aim()) === front, 'Clicking the blocking Votary still selects it');
    // At the side of the screen, the same ray meets an enlarged torso
    // and the ordinary waist-height aim plane at quite different points.
    place(p, 0, 3);
    place(champion, 4.4, 3);
    place(front, 1.25, 3);
    g.view();
    const mouse = i.mouse, seen = i.seen;
    const pointAt = e => {
      g.ui.at(e.x, e.m.h * e.size * 0.45, e.z);
      i.mouse = { x: g.ui.px, y: g.ui.py };
      i.seen = true;
      g.ui.pointer();
      p.tgt = front;
      return g.reach(g.aim());
    };
    try {
      check(pointAt(champion) === champion && pointAt(front) === front,
        'A projected mouse click distinguishes the enlarged torso from the fighter in front');
    } finally {
      Object.assign(i, { mouse, seen, ground: input.ground });
    }
  }
  retire(side);

  const far = i.touch ? 5.6 : 4.2;
  place(champion, 0, 3 - champion.r - far - 0.2);
  aim(champion);
  check(g.reach(g.aim()) !== champion, 'A Broken champion beyond sword reach cannot draw an execution');
  for (const hz of [15, 30, 60, 144]) {
    const dt = Math.min(1 / hz, 0.034);
    place(p, 0, 3);
    place(front, 0, 1.75);
    place(champion, 0, 3 - champion.r - far + 0.1);
    p.um = p.mx = p.mz = 0;
    champion.broke = 2;
    champion.hp = champion.max;
    front.hp = front.max;
    aim(champion);
    g.start('attack');
    i.mx = i.my = 0;
    const swing = p.act;
    check(swing?.id === 'execute' && swing.tgt === champion, 'A blocker cannot steal the execution at ' + hz + ' fps');
    for (let j = 0; j < 2 / dt && !swing.fired; j++) g.step(dt);
    const gap = Math.hypot(champion.x - p.x, champion.z - p.z) - champion.r;
    check(swing.fired && !champion.broke && gap < 2 && p.um >= 25 &&
      champion.hp <= champion.max - Math.ceil(champion.max * 0.4),
      'The execution reaches the target and pays out at ' + hz + ' fps');
    wait(() => !p.act, 'execution recovery');
  }
  retire(front);
  for (const remaining of [2, 0.8, 0.04]) {
    place(p, 0, 3);
    place(champion, 0, 0);
    p.um = p.mx = p.mz = 0;
    champion.hp = champion.max;
    champion.broke = remaining;
    champion.jolt = 0;
    aim(champion);
    g.start('attack');
    i.mx = i.my = 0;
    const swing = p.act, started = g.time;
    p.dodges = p.dodgeT = 0;
    check(!g.startDodge() && p.act === swing && swing.id === 'execute',
      'A rejected roll keeps the execution with ' + remaining + 's of Broken');
    ticks(4);
    p.dodges = 1;
    g.press('dodge');
    step();
    const left = Math.max(0, remaining - (g.time - started));
    check(p.act?.id === 'dodge' && !swing.fired && p.um < 25 && Math.abs(champion.broke - left) < 1e-6,
      'A roll cancels only the execution extension with ' + remaining + 's of Broken');
    wait(() => p.act?.t > 0.24, 'roll into swing');
    aim(champion);
    g.press('attack');
    wait(() => p.act?.id !== 'dodge', 'buffered attack');
    i.mx = i.my = 0;
    check(p.act?.id === (left > 0 ? 'execute' : 'attack'),
      'Buffered Attack follows the actual opening after canceling with ' + remaining + 's of Broken');
    wait(() => !p.act, 'post-roll recovery');
  }
  retire(champion);

  // At threat 1 an Usher can be below 40% life and survive a rounded
  // execution with 0.04 HP. Use the same fractional scaling as spawn().
  place(p, 0, 3);
  const wounded = spawn('usher', 'quick', 0, 0);
  wounded.max = wounded.d.hp * scaleHp(1) * CHAMPION_LIFE;
  wounded.hp = wounded.max - Math.ceil(wounded.max * 0.6);
  g.batter(wounded, wounded.guard);
  aim(wounded);
  g.start('attack');
  i.mx = i.my = 0;
  const last = p.act;
  wait(() => last.fired, 'execution at the life threshold');
  check(last.id === 'execute' && wounded.dead, 'The execution minimum includes fractional life at 40%');
  Object.assign(i, input);
  g.stats();
}
