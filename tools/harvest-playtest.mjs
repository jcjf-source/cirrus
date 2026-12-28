import { grove } from '../js/harvest.js';

export async function checkHarvest({ g, arena, place, wait, atCue, check, step, ticks }) {
  const chase = await arena('gleaner');
  check(chase.rigged && chase.m.at?.heap && chase.m.at.palm && chase.m.at.tip, 'The Gleaner carries a rigged basket and scythe');
  check(g.world.g.getObjectByName('altar') && !g.world.g.getObjectByName('railBay'), 'The Orchard loads altars without Shelf rails');
  place(g.p, 0, 0);
  wait(() => chase.windfalls.length === 2, 'first windfalls');
  check(chase.windfalls.every(f => !f.gone && f.boss === chase && f.fx.mesh.parent), 'Both harvest marks belong to the Gleaner');
  for (const { x, z } of chase.windfalls) {
    place(g.p, x - chase.B.x, z - chase.B.z);
    step();
  }
  atCue(chase, 'gather', 0.93);
  check(chase.m.fruit === null, 'The Gleaner reaches for stolen fruit with an empty hand');
  atCue(chase, 'empty');
  check(!chase.taken.length && chase.vuln > 0 && !grove(g).fruit.length, 'Stealing every fruit exposes the Gleaner');
  chase.hp = chase.max * 0.49;
  atCue(chase, 'spill');
  place(g.p, 0, 0);
  wait(() => chase.windfalls.length === 3, 'second windfalls');
  check(chase.phase === 2 && new Set(chase.windfalls.map(f => f.skin)).size === 3, 'The second harvest has three varieties');
  for (const f of chase.windfalls) {
    atCue(chase, 'gather', 0.93);
    check(chase.m.fruit === f.skin, 'The hand picks up ' + f.skin);
    atCue(chase, f.skin, 0.6);
    check(f.gone && chase.taken.includes(f.skin), 'Gleaner collects and releases ' + f.skin);
  }
  atCue(chase, 'furrow', 0.65);
  atCue(chase, 'reap', 0.15);
  g.ui.hud();
  check(document.querySelector('#boss em').textContent.includes('LETHAL') && chase.cast.duration > 1,
    'The committed reaping sweep gives a full lethal warning');
  atCue(chase, 'return', 0.65);
  wait(() => chase.harvest, 'another picking');
  const basket = [...chase.windfalls];
  g.slay(chase);
  step();
  check(!grove(g).fruit.length && basket.every(f => f.fx.dead) && chase.m.court.move === 'death', 'Killing the Gleaner cancels the race');

  const guest = await arena('banquet');
  place(g.p, 0, 1);
  g.practice.safe = false;
  const hp = g.p.hp;
  atCue(guest, 'row', 0.35);
  check(guest.rigged && guest.m.mouth && guest.m.jaws > 0.6, 'The Guest opens its jaws during the warning');
  check(g.world.g.getObjectByName('table') && !g.world.g.getObjectByName('altar'), 'Tables replace the previous court’s altars');
  const glass = guest.m.glass;
  check(glass?.isSkinnedMesh && glass.material.transparent && !glass.castShadow && !glass.material.depthWrite,
    'The broken wineglass follows the table and lets the background through');
  const table = guest.row;
  check(Math.hypot(g.p.x - table.bell.x, g.p.z - table.bell.z) > 2.25,
    'The first lid demands a sidestep even if an attack breaks it');
  const lid = table.cover.mesh.getObjectByName('cloche');
  check(lid?.material.map && table.parts.every(p => p.floor.mesh.getObjectByName('biteRow')),
    'The breakable cloche and all three banks of teeth are painted');
  check(table.parts.every(p => p.floor.mesh.parent && p.warning) && !table.open, 'A marked row has three sections and a lid');
  const saved = { touch: g.in.touch, mx: g.in.mx, my: g.in.my };
  Object.assign(g.in, { touch: true, mx: 0, my: 0 });
  place(g.p, table.bell.x - guest.B.x + 2, table.bell.z - guest.B.z);
  g.hero.face = Math.PI / 2; // facing away from the lid
  g.start('attack');
  Object.assign(g.in, saved);
  check(g.p.act.tgt === table.bell, 'A thumb tap targets the lid even with the boss behind it');
  wait(() => table.open, 'sword reaches lid');
  const shards = g.fx.items.find(it => it.mesh?.material?.uniforms?.glaze?.value === lid.material.map);
  check(shards?.mesh.geometry.attributes.uv && shards.mesh.geometry.userData.keep, 'The broken lid keeps its painting');
  check(g.target(40) === guest, 'Opening the lid returns aim to the boss');
  check(table.open && table.parts[1].floor.dead && !table.parts[0].floor.dead, 'A real swing clears exactly the marked place');
  atCue(guest, 'choke');
  check(guest.vuln > 0 && g.p.hp === hp, 'Standing in the opened place wedges the jaws');
  guest.hp = guest.max * 0.46;
  atCue(guest, 'column', 0.2);
  check(guest.phase === 2 && guest.row.vertical, 'The table turns in phase two');
  check(shards.dead && !shards.mesh.parent, 'Lid pieces leave the court before the next warning');
  g.st.myth.husk = 1;
  g.p.inv = 0;
  wait(() => !guest.row, 'vertical bite');
  check(guest.m.jaws < 0.25, 'The jaw closes on the column hit');
  check(g.p.hp < hp && g.pw.husk > g.time && !g.p.dead, 'Only the Empty Cuirass saves the hero in an intact column');
  delete g.st.myth.husk;
  g.practice.safe = true;
  atCue(guest, 'row', 0.22);
  check(!guest.row.vertical, 'Missing a counter triggers the crossing row');
  check(guest.row.parts.every(p => Math.abs(p.floor.t - p.warning.t) < 1e-6),
    'The crossing teeth rise in time with their warnings');
  place(g.p, -7, -6);
  atCue(guest, 'crawl', 0.2);
  const lane = guest.marks.find(m => !m.dead)?.mesh;
  const back = (guest.x - lane.position.x) * Math.sin(guest.face) + (guest.z - lane.position.z) * Math.cos(guest.face);
  check(Math.abs(back - 2.2) < 1e-6, 'The lunge warns behind the jaws as well as in front');
  atCue(guest, 'gnash', 0.65);
  wait(() => guest.row, 'second helping');
  const { x, z } = guest.row.bell;
  place(g.p, x - guest.B.x, z - guest.B.z);
  g.boom(x, z, 1.2, 0.1);
  atCue(guest, 'choke');
  ticks(24);
  check(!guest.row && guest.vuln > 0, 'A second-phase wedge cancels the next helping');
  atCue(guest, 'crumbs', 0.65);
  const teeth = g.scene.getObjectByName('biteTeeth'), jaw = teeth?.parent;
  check(teeth?.material.map && jaw.getObjectByName('biteFloor') && jaw.getObjectByName('bitePetals'),
    'The banquet Guest shares the Maw’s painted circular bite');
  wait(() => teeth.scale.y < 0.5 || !jaw.parent, 'teeth retract');
  check(jaw.parent && jaw.position.y === 0, 'The banquet teeth fold back before the gold lip sinks');
  wait(() => guest.row, 'last row');
  const row = guest.row;
  g.slay(guest);
  step();
  check(!guest.row && row.cover.dead && row.parts.every(p => p.warning.dead && p.floor.dead), 'Death clears every jaw, lid and warning');
}
