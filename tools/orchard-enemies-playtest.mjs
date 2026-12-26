import { dropFruit, grove } from '../js/harvest.js';

// Exercise real warnings, hit checks and harvesting. Reposition actors in
// the same court so these cases also cover friendly fire and shared props.
export async function checkGrove({ g, arena, ready, place, wait, check, ticks, step }) {
  const extra = (kind, x, z) => {
    const B = g.world.lay.P[g.bossAt];
    const f = g.spawn(kind, B.x + x, B.z + z, g.bossAt, 'court', false, true);
    f.cd = 30;
    return f;
  };
  const cherub = await arena('cherub'), victim = extra('gardener', 0, 0);
  place(g.p, 0, 3);
  place(cherub, 0, -6);
  ready(cherub);
  place(g.p, 0, 0);
  wait(() => cherub.crop?.locked, 'pear stops tracking');
  const target = cherub.crop.at;
  check(Math.hypot(target.x - g.p.x, target.z - g.p.z) < 0.5, 'Pear follows first and then commits');
  place(g.p, 5, 0);
  place(victim, 0, 0);
  wait(() => !cherub.crop, 'pear impact');
  check(victim.hp < victim.max && victim.stun > 0 && grove(g).fruit.length === 1, 'Pear breaks a Gardener’s guard and leaves fruit');
  g.p.um = 10;
  Object.assign(g.p, target);
  ticks(16);
  check(!grove(g).fruit.length && g.p.um >= 19, 'The player harvests Umbra once');

  const gardener = await arena('gardener');
  const plant = () => {
    place(gardener, 0, -7);
    place(g.p, 0, 0);
    ready(gardener);
    check(!!gardener.hedge && !gardener.hedge.live, 'A Gardener marks two stakes before the thorns rise');
    return gardener.hedge;
  };
  const first = plant(), knot = first.ends[0];
  g.boom(knot.x, knot.z, 1.2, 0.2);
  check(first.gone && !gardener.tele && gardener.stun > 0, 'An early cut breaks the channel');
  gardener.cd = 10;
  ticks(49);
  const second = plant();
  wait(() => second.live, 'thorns rise');
  g.practice.safe = false;
  const hp = g.p.hp;
  place(g.p, 0, -1.45);
  step();
  check(g.p.hp < hp, 'Walking through the grown hedge hurts');
  place(g.p, 4, 2);
  place(gardener, 0, -1.45);
  step();
  check(second.gone && gardener.vuln > 2 && gardener.hp < gardener.max, 'The Gardener catches on its own thorns');

  const maw = await arena('maw'), food = extra('gardener', 0, 0);
  place(g.p, 0, 0);
  place(maw, 0, -5);
  g.practice.safe = false;
  const before = g.p.hp;
  ready(maw);
  ticks(24);
  place(food, 1, 0);
  wait(() => maw.st === 'rest', 'bite');
  check(food.dead && maw.chew > 3 && g.p.hp === before, 'A Maw eats the Gardener and spares the player');
  ticks(110);
  place(g.p, 0, 0);
  place(maw, 0, -5);
  ready(maw);
  wait(() => maw.st === 'rest', 'empty bite');
  check(!maw.chew && g.p.hp < before, 'A hungry Maw bites the player');

  const hart = await arena('graft');
  for (const f of g.foes) f.cd = 60;
  place(hart, 0, 0);
  place(g.p, 5, 0);
  const pear = dropFruit(g, { x: hart.x + 1.7, z: hart.z });
  ready(hart);
  check(hart.crop?.food === pear, 'Hart targets a loose pear');
  place(g.p, 1.7, 0);
  ticks(17);
  check(pear.gone && hart.vuln > 0 && !hart.tele, 'Stealing the graft exposes the Hart');
  const ally = extra('gardener', 0, -7);
  place(hart, 7, 0);
  place(g.p, 0, 0);
  ticks(50);
  ready(ally);
  wait(() => ally.hedge?.live, 'hedge for the Hart');
  const hedge = ally.hedge;
  place(g.p, 6, 4);
  place(hart, 0, -1.45);
  ready(hart);
  wait(() => hart.crop?.move === 'swing', 'grafted branch');
  check(hedge.gone && !ally.hedge && !ally.stun, 'The Hart tears up a whole hedge');
  const hp2 = g.p.hp;
  g.practice.safe = false;
  place(g.p, 0, 0);
  wait(() => !hart.crop, 'graft swing');
  check(g.p.hp === hp2, 'Inside the hook is safe');
  place(hart, 0, 0);
  place(g.p, 4, 0);
  dropFruit(g, { x: hart.x - 1.2, z: hart.z });
  ready(hart);
  wait(() => hart.crop?.move === 'swing', 'grafted pear');
  wait(() => !hart.crop, 'graft swing outside');
  check(g.p.hp < hp2, 'The graft hits the marked ring');
  const loose = dropFruit(g, g.p);
  await arena('cherub');
  check(!grove(g).fruit.length && !loose.fx.mesh.parent, 'Retry discards the old harvest and all its models');
}
