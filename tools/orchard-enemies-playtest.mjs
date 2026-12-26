import { dropFruit, grove } from '../js/harvest.js';
import { swingTargets } from '../js/partitions.js';

// Exercise real warnings, hit checks and harvesting. Reposition actors in
// the same court so these cases also cover friendly fire and shared props.
export async function checkGrove({ g, arena, ready, place, wait, check, ticks, step, painted }) {
  const extra = (kind, x, z) => {
    const B = g.world.lay.P[g.bossAt];
    const f = g.spawn(kind, B.x + x, B.z + z, g.bossAt, 'court', false, true);
    f.cd = 30;
    return f;
  };
  const cherub = await arena('cherub'), victim = extra('gardener', 0, 0);
  place(g.p, 0, 3);
  place(cherub, 0, -6);
  check(painted(cherub) && cherub.m.pearAt && cherub.m.host.j.pear, 'The Cherub carries a painted pear');
  ready(cherub);
  const thrown = cherub.crop.fx.mesh;
  check(cherub.m.pear === false && cherub.m.host.j.pear.scale.x < 0.001 &&
    thrown.material !== cherub.m.mat && thrown.material.userData.u.uArt.value === cherub.m.mat.userData.u.uArt.value,
    'The released pear keeps its painting and leaves the hands empty');
  place(g.p, 0, 0);
  wait(() => cherub.crop?.locked, 'pear stops tracking');
  const target = cherub.crop.at;
  check(Math.hypot(target.x - g.p.x, target.z - g.p.z) < 0.5, 'Pear follows first and then commits');
  place(g.p, 5, 0);
  place(victim, 0, 0);
  wait(() => !cherub.crop, 'pear impact');
  check(!thrown.parent && cherub.m.host.j.pear.scale.x < 0.01, 'The thrown pear breaks on impact before a new one grows');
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
  check(painted(gardener) && gardener.m.move === 'halo' && !!gardener.m.host.j.hoop,
    'The painted Gardener raises both dibbers to plant a hedge');
  const input = { ...g.in, touch: true, mx: 0, my: 0 };
  const targets = () => swingTargets({ world: g.world, foes: g.foes, p: g.p, in: input });
  check(first.ends.every(q => targets().includes(q)), 'Both marked stakes can be targeted on touch');
  place(gardener, 0, -2);
  check(targets() === g.foes, 'A stake does not draw a neutral melee swing away from an enemy');
  input.mx = -1;
  check(targets().includes(knot), 'Steering towards a stake can break off melee');
  place(gardener, 0, -7);
  g.boom(knot.x, knot.z, 1.2, 0.2);
  check(!targets().includes(knot), 'An uprooted stake immediately stops attracting attacks');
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

  ticks(105);
  place(gardener, 0, -3);
  place(g.p, 0, 0);
  ready(gardener);
  check(gardener.crop?.move === 'thorn' && gardener.m.move === 'blow', 'A nearby player draws the one-handed thorn fan');

  const maw = await arena('maw'), food = extra('gardener', 0, 0);
  check(painted(maw) && maw.m.root.position.y >= -0.01, 'The painted Maw stands on its roots');
  place(g.p, 0, 0);
  place(maw, 0, -5);
  g.practice.safe = false;
  const before = g.p.hp;
  ready(maw);
  const bite = maw.crop.fx, teeth = bite.mesh.getObjectByName('biteTeeth'), petals = bite.mesh.getObjectByName('bitePetals');
  check(teeth?.material.map && petals?.material.map && bite.mesh.getObjectByName('biteFloor'), 'The Maw opens a painted circular bite');
  const start = petals.scale.x;
  ticks(24);
  check(petals.scale.x < start && teeth.scale.y > 0.2, 'Petals draw inward as the teeth rise');
  place(food, 1, 0);
  wait(() => maw.st === 'rest', 'bite');
  check(!bite.dead && bite.mesh.position.y === 0 && teeth.scale.y > 0.7, 'The rim stays on the ground through the bite');
  check(food.dead && maw.chew > 3 && g.p.hp === before, 'A Maw eats the Gardener and spares the player');
  check(g.pw.rush > 0 && !g.st.evade, 'The swallowed Gardener triggers the kill bonus without restoring passive dodge');
  ticks(3);
  check(maw.m.court.move === 'chew' && maw.m.host.chew > 0 && maw.m.root.position.y >= -0.01,
    'A fed Maw chews above the ground');
  ticks(107);
  check(bite.dead && !bite.mesh.parent, 'The Maw retracts its teeth while chewing');
  check(!g.pw.rush && !g.st.evade, 'The next Maw bite tests contact even after the speed bonus expires');
  place(g.p, 0, 0);
  place(maw, 0, -5);
  ready(maw);
  wait(() => maw.st === 'rest', 'empty bite');
  check(!maw.chew && g.p.hp < before, 'A hungry Maw bites the player');

  const hart = await arena('graft');
  check(painted(hart) && hart.m.graftAt && hart.m.host.j.cradle, 'The Hart has an attachment between its antlers');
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
  const branch = hart.crop.fx.mesh;
  ticks(4);
  check(hart.m.feast === 1 && branch.position.distanceTo(hart.m.graftAt()) < 0.001,
    'The uprooted branch stays between the antlers as the Hart turns');
  const hp2 = g.p.hp;
  g.practice.safe = false;
  place(g.p, 0, 0);
  wait(() => !hart.crop, 'graft swing');
  check(g.p.hp === hp2, 'Inside the hook is safe');
  check(!branch.parent && !hart.m.feast, 'The swing releases its branch and clears the feeding glow');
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
