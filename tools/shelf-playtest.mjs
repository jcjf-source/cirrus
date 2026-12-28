// Run after clicking Practice. Position actors for each case, then use the
// game's own wind-ups, hit resolution, collision and encounter cleanup.
import { practiceCrew } from '../js/practice.js';
import { guarding } from '../js/shelf.js';
import { checkHarvest } from './harvest-playtest.mjs';
import { checkPowers } from './power-playtest.mjs';
import { checkChampionCombat } from './champion-combat-playtest.mjs';
import { checkGrove } from './orchard-enemies-playtest.mjs';
import { checkOrchards } from './orchard-playtest.mjs';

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
  const ticks = (n) => { for (let i = 0; i < n; i++) step(); };
  const atCue = (e, move, u = 0) =>
    wait(() => e.m.court.move === move && e.m.court.progress >= u, e.who + ' ' + move + ' ' + u, 360);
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
    const { account, preview, drill } = practiceCrew(id, new URLSearchParams({ class: g.s.job })), [hero] = account.heroes;
    Object.assign(g.practice, { preview, drill, safe: true, kit: 'rare' });
    await g.invite(hero);
    g.sail({ ...hero, drill });
    if (Object.hasOwn(g.s, 'drill')) throw Error('Practice selection leaked into hero data');
    // Rush recalculates stats on a kill and again three seconds later.
    // Remove passive evasion at its source on this throwaway practice kit.
    for (const item of Object.values(g.s.gear)) {
      delete item?.st?.evade;
      delete item?.imp?.evade;
    }
    if (id === 'maw') g.s.gear.boots.st.rush = 0.12;
    g.stats();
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
    const painted = (e) => e.m.kind === e.kind && !!e.m.host && !!e.m.mat.userData.u.uArt?.value?.image;
    const usher = await arena('usher');
    check(painted(usher), 'Usher wears his own painted rig');
    g.practice.safe = false;
    for (const behind of [true, false]) {
      place(usher, 0, 0);
      place(g.p, 0, 2.5);
      const hp = g.p.hp;
      ready(usher);
      check(usher.m.move === 'blow', 'Bow starts the Usher’s staff sweep');
      if (behind) {
        place(g.p, 0, -2.5);
        usher.jolt = 0.1;
        const mark = usher.tele;
        wait(() => usher.w < 0.08, 'last beat of the sweep');
        check(!mark.dead && Math.abs(mark.t - (usher.w0 - usher.w)) < 1e-6, 'Staff warning stays in time through hit pause');
      }
      wait(() => usher.st === 'rest', 'sweep');
      check(behind ? g.p.hp === hp : g.p.hp < hp, behind ? 'Safe behind the bow' : 'Staff hits in front');
    }

    // A brief stun can wear off before the pillar was due. The abandoned
    // cast must stay cancelled even after its caster starts moving again.
    usher.stun = 12;
    for (const kind of ['candle', 'weaver']) {
      place(g.p, 0, 0);
      g.p.hp = g.st.life;
      const caster = g.spawn(kind, B.x, B.z - 6, g.bossAt, kind, false, true);
      caster.born = 0;
      caster.sp = 1.2;
      if (kind === 'weaver') caster.m.move = 'blow';
      ready(caster);
      const marks = caster.pillars.map(({ mark }) => mark);
      check(marks.length === (kind === 'candle' ? 1 : 3) && marks[0].dur === caster.w0,
        caster.name + ' opens with a pillar on the cast clock');
      g.cancel(caster);
      caster.stun = 0.12;
      caster.cd = 30;
      ticks(44);
      check(marks.every(m => m.dead) && g.p.hp === g.st.life, caster.name + ' leaves no hits after a short interrupt');
      caster.stun = 12;
    }

    // The damaging rim used to extend beyond the Falling Candles mark.
    const omens = g.s.omens;
    g.s.omens = ['ash'];
    g.pw.ash = g.p.inv = 0;
    place(g.p, 0, 0);
    step();
    place(g.p, 2.1, 0);
    wait(() => g.p.hp < g.st.life, 'Falling Candles impact', 40);
    check(g.report.recent.at(-1)?.move === 'ash', 'The Falling Candles omen identifies its own hit');
    g.s.omens = omens;

    const runner = await arena('runner');
    wait(() => runner.crowned && runner.flock.every((f) => guarding(f, runner)), 'crown');
    check(painted(runner), 'Runner wears his own painted rig');
    const crown = runner.m.host.crown;
    wait(() => crown.up > 0.8 && crown.k > 0.8, 'crown rising from the Runner’s palm');
    check(runner.m.crowned && runner.m.host.j.crown.visible, 'The crown stays aloft while the Runner is guarded');
    const before = runner.hp, birds = [...runner.flock];
    for (const bird of birds) bird.stun = 1.4;
    ticks(21);
    check(!runner.m.crowned && crown.k < 0.1, 'Stunned Wisps leave the Runner without a crown');
    wait(() => runner.m.crowned && crown.k > 0.8, 'Wisps return to guard the Runner');
    g.hit(runner, 1, { sw: 1 });
    check(runner.hp === before && birds.some((f) => f.hp < f.max), 'Wisp takes a sword strike');
    g.hit(runner, 0.1, { src: 'whirl' });
    check(runner.hp < before, 'Whirlwind reaches the Runner');
    g.cancel(runner);
    check(birds.every((f) => !f.leader) && !runner.crowned && !runner.m.crowned, 'Broken crown releases every guard');
    wait(() => !runner.m.host.j.crown.visible, 'broken crown disappears');

    const mason = await arena('mason'), w = g.world;
    check(painted(mason), 'Mason wears his own painted rig');
    const baseline = w.solids.length;
    const build = () => {
      place(mason, 0, -6);
      place(g.p, 0, 0);
      ready(mason);
      check(mason.jet && w.panels.length === 2, 'Mason raises both panels');
    };
    build();
    const marble = w.panels[0].fx.mesh.material.map;
    check(marble && w.panels.every(p => p.fx.mesh.name === 'masonPanel' && p.fx.mesh.material.map === marble),
      'Both walls have the Mason’s painted spout');
    check(mason.m.move === 'halo', 'Mason calls up his water jet');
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
    check(g.fx.items.some(it => it.mesh?.material?.uniforms?.glaze?.value === marble),
      'The sword breaks a panel into painted stone');
    const keeper = g.spawn('keeper', B.x + 3, B.z - 8, g.bossAt, 'court', false, true);
    place(g.p, 3, 0);
    ready(keeper);
    wait(() => keeper.st === 'charge', 'rush');
    check(painted(keeper) && keeper.m.move === 'charge', 'Keeper lowers the painted basin for his rush');
    wait(() => keeper.stun > 0, 'collision');
    check(keeper.vuln > 0 && w.panels.length === 0 && w.solids.length === baseline, 'Keeper breaks the panel and staggers');
    check(keeper.m.host.basin.gone, 'The Keeper loses his basin on impact');
    keeper.cd = mason.cd = 30;
    ticks(75);
    check(!keeper.m.host.basin.gone, 'The basin returns after the stagger');
    build();
    g.cancel(mason);
    check(!mason.tele && !mason.jet && w.solids.length === baseline, 'Interrupt clears the jet and collision');
    build();
    g.slay(mason);
    check(!w.panels.length && w.solids.length === baseline, 'Death removes cover');

    const pascal = await arena('pascal');
    const flags = g.world.g.getObjectByName('standard');
    check(flags?.getObjectByName('cloth')?.count === 2, 'Two painted standards fly behind Pascal');
    const rail = g.world.g.getObjectByName('railBay')?.children[0];
    check(rail?.isInstancedMesh && rail.count > 0 && g.world.g.getObjectByName('landing'),
      'Pascal’s court has painted landings and instanced rails');
    g.practice.wide = true;
    g.view();
    const edge = g.cam.position.clone();
    let extent = 0;
    for (let j = 0; j < 72; j++) {
      const a = Math.PI * j / 36;
      edge.set(B.x + B.r * Math.sin(a), 0, B.z + B.r * Math.cos(a)).project(g.cam);
      extent = Math.max(extent, Math.abs(edge.x), Math.abs(edge.y));
    }
    check(extent < 1 && !Object.hasOwn(g.s, 'wide'), 'Practice can frame the entire ring without changing the hero');
    g.practice.wide = original.wide;
    place(pascal, 6, -4);
    place(g.p, 6, 3);
    wait(() => pascal.cycle === 1, 'Pascal aims');
    ticks(8);
    ui.hud();
    const label = document.querySelector('#boss em');
    check(!document.querySelector('#say.show') && label.classList.contains('winding') && label.textContent.includes('Shield rush'),
      'Dialogue clears before the timed rush warning');
    const status = label.getBoundingClientRect();
    check(status.left >= 0 && status.right <= innerWidth, 'The boss notice fits on screen');
    const cast = pascal.cast;
    g.hit(pascal, 0.15);
    check(pascal.nextGuard > g.time && pascal.cast === cast, 'A guarded impact preserves the active warning');
    place(g.p, -2, 3);
    wait(() => pascal.m.atk === 1, 'release pose');
    check(pascal.m.move === 'charge', 'Pascal uses the shield rush pose');
    step();
    const host = pascal.m.host;
    check(host?.play ? host.play.name === 'rush' && host.play.u > 0 : host?.hot,
      'The painted or stand-in rig receives the release frame');
    wait(() => pascal.vuln > 0, 'Pascal hits rim');
    check(Math.abs(pascal.x - B.x - 6) < 0.1 && pascal.z > B.z + 8, 'Off-centre rush follows its warning');

    atCue(pascal, 'fall');
    atCue(pascal, 'down', 0.35);
    check(pascal.vuln > 0 && pascal.m.host.play.name === 'down', 'A miss tips Pascal onto his back');
    atCue(pascal, 'rise');
    atCue(pascal, 'slam');
    atCue(pascal, 'steps', 0.24);
    check(pascal.marks.some((mark) => !mark.dead), 'The first steps have visible warning lanes');
    pascal.hp = pascal.max * 0.4;
    atCue(pascal, 'break', 0.52);
    check(pascal.phase === 2 && pascal.defend() === 1, 'Breaking the shield ends the damage reduction');
    atCue(pascal, 'slam', 0.7);
    wait(() => pascal.m.court.progress < 0.25, 'second slam');
    check(pascal.m.court.move === 'slam', 'The two-handed follow-up resets the same clip');
    atCue(pascal, 'swing', 0.75);
    g.slay(pascal);
    ticks(12);
    check(pascal.m.host.play.name === 'death', 'Pascal keeps the broken rig throughout death');
    wait(() => g.s.finished, 'Pascal payout');

    const block = await arena('pascal');
    place(g.p, 0, 2);
    atCue(block, 'brace', 0.8);
    g.p.inv = 0;
    atCue(block, 'skid');
    check(!(block.vuln > 0), 'Eating the charge denies the opening');

    const ninth = await arena('doves');
    check(g.world.g.getObjectByName('cage')?.count > 0 && g.world.g.getObjectByName('pennant')?.count > 0,
      'The Doves have painted perches and pennants');
    wait(() => ninth.flock?.length === 8 && ninth.flock.every((f) => guarding(f, ninth)), 'eight guards');
    check(Math.abs(ninth.defend() - 0.2) < 0.001, 'All eight Doves protect the ninth');
    check(ninth.flock.every(f => f.max === 300) && !ninth.cycle, 'All eight guards join before the first turn');
    atCue(ninth, 'pass', 0.4);
    check(ninth.passing && !ninth.crownSign.visible, 'No false target while the crown is in flight');
    wait(() => ninth.crownSign.visible, 'mark the new carrier');
    const carrier = ninth.carrier;
    check(carrier !== ninth && carrier.m.court.crowned && !ninth.m.court.crowned &&
      ninth.flock.filter((f) => f.m.court.crowned).length === 1, 'The crown passes to one living dove');
    atCue(ninth, 'wire', 0.18);
    const threads = () => ninth.marks.filter((m) => !m.dead && m.mesh?.isGroup).length;
    const strands = threads();
    g.slay(carrier);
    ticks(3);
    check(ninth.carrier === ninth && ninth.vuln > 0 && !ninth.crownSign.visible, 'Killing the carrier exposes the queen');
    check(strands > 0 && threads() === strands - 1, 'Killing a dove snaps exactly its own wire');
    for (const f of ninth.flock) if (!f.dead) g.slay(f);
    atCue(ninth, 'crash', 0.6);
    atCue(ninth, 'grounded', 0.1);
    check(ninth.vuln > 0 && !threads(), 'The last guard brings her down and clears every wire');
    atCue(ninth, 'rise');
    check(ninth.defend() === 1 && !g.foes.some((f) => f.leader === ninth), 'Crown stays exposed for the phase');
    g.hit(ninth, 1e5, { proc: 1 });
    check(ninth.hp === ninth.max / 2 && !ninth.dead, 'A lethal strike cannot skip the second flock');
    g.harm(ninth, ninth.max);
    check(ninth.hp === ninth.max / 2, 'Indirect damage respects the same transition');
    wait(() => ninth.called === 2, 'guards return', 360);
    check(ninth.flock.length === 8 && ninth.flock.every((f) => !f.dead), 'Eight guards return once in phase two');
    atCue(ninth, 'scatter', 0.18);
    check(!ninth.immune && ninth.cast?.move === 'scatter', 'The queen warns before bursting as the flock scatters');
    g.slay(ninth);
    wait(() => g.s.finished, 'payout');
    check(!g.boss && !g.world.lock && !g.foes.some((f) => f.pack === 'boss'), 'Court clears on victory');
    check(g.bolts.length === 0, 'No hostile shards after victory');
    check(!ninth.crownSign.parent, 'Victory retires the crown marker');
    check(!g.outro && !ninth.cast && ninth.dissolved, 'The outro releases its camera and attack sounds on payout');

    const dame = await arena('parasol');
    const orrery = g.world.g.getObjectByName('orrery');
    check(orrery && g.world.g.getObjectByName('screen'), 'The eclipse and screens frame Parasol');
    const hoops = [1, 2, 3].map(i => orrery.getObjectByName('hoop' + i));
    const angles = hoops.map(hoop => hoop.rotation.y);
    place(g.p, 0, 4);
    atCue(dame, 'shade', 0.58);
    check(hoops.every((hoop, i) => hoop.rotation.y !== angles[i]), 'All three rings turn independently');
    const lid = dame.m.shadeAnchor.getWorldPosition(dame.m.root.position.clone());
    const [dx, dy, dz] = g.sunAt;
    check(Math.hypot(lid.x - lid.y * dx / dy - dame.shade.x, lid.z - lid.y * dz / dy - dame.shade.z) < 0.03 &&
      Math.abs(dame.shade.r - dame.m.shadeRadius * dame.size) < 0.01, 'The actual canopy casts the safe circle');
    atCue(dame, 'shade', 0.94);
    const spot = dame.shade;
    const atLeft = { x: B.x - 11, z: B.z + 2, mx: 0 };
    const framing = dame.fight.focus(dame, atLeft);
    const compact = g.cam.aspect < 1 || (g.in.touch && innerHeight <= 520);
    check(compact ? framing?.span > Math.max(dame.x + dame.r, spot.x + spot.r) - atLeft.x &&
      framing.x > atLeft.x && Number.isFinite(framing.z) : !framing,
      'Compact framing includes Parasol and her moving shade');
    g.p.inv = 0;
    g.practice.safe = false;
    const sunHP = g.p.hp;
    place(g.p, spot.x - B.x, spot.z - B.z);
    atCue(dame, 'tremble');
    check(g.p.hp === sunHP, 'Inside the shade survives the glare');
    place(g.p, 9, 0);
    wait(() => !dame.shade, 'first snap');
    check(!dame.fight.focus(dame, g.p), 'The camera releases the shade after the snap');
    check(g.p.hp === sunHP, 'Leaving the shade dodges the snap');
    g.practice.safe = true;
    atCue(dame, 'thrust');
    atCue(dame, 'spin');
    atCue(dame, 'shade', 0.94);
    g.practice.safe = false;
    place(g.p, 10, -2);
    g.p.inv = 0;
    // Deliberately miss this lethal test at full life. The one-use
    // death save lets us test the following snap in the same fight.
    g.p.hp = g.st.life;
    g.st.myth.husk = 1;
    ui.hud();
    check(document.querySelector('#boss em span:last-child').textContent.includes('LETHAL'), 'Lethal glare is announced');
    const outsideHP = g.p.hp;
    atCue(dame, 'tremble');
    check(g.p.hp < outsideHP, 'Uncovered ground burns at the end of the glide');
    atCue(dame, 'snap', 0.31);
    check(!g.p.dead && g.pw.husk > g.time && g.report.recent.at(-1).damage >= outsideHP,
      'Only the Empty Cuirass saved a full-life hero from the glare');
    delete g.st.myth.husk;
    g.p.hp = g.st.life;
    const snapHP = g.p.hp;
    place(g.p, dame.shade.x - B.x, dame.shade.z - B.z);
    g.p.inv = 0;
    wait(() => !dame.shade, 'second snap');
    check(g.p.hp < snapHP, 'The same shade hurts when the ribs close');
    g.practice.safe = true;
    atCue(dame, 'curtsey');
    atCue(dame, 'sweep');
    atCue(dame, 'tendrils', 0.32);
    g.slay(dame);
    wait(() => g.s.finished, 'Parasol payout');

    const guest = await arena('guest'), terrain = g.world.solids.length;
    const silver = g.scene.getObjectByName('quicksilver');
    check(silver?.material.map && silver.parent.name === 'basin' && !silver.castShadow, 'The pool and spills have their own silver surface');
    const water = g.world.g.getObjectByName('water');
    check(water?.isInstancedMesh && water.count === 4 && !water.castShadow && water.material.userData.keep,
      'Four cascades share the animated water material');
    atCue(guest, 'idle');
    check(guest.m.root.position.y < -0.3 && !guest.onFoot, 'The Guest is sunk to the waist before half health');
    atCue(guest, 'sweep');
    place(g.p, 4, 2);
    g.start('attack');
    ticks(19);
    g.start('fissure');
    ticks(19);
    g.startDodge();
    ticks(12);
    place(g.p, -3, 6);
    atCue(guest, 'mirror', 0.36);
    check(guest.replay.map((a) => a.id).join() === 'attack,fissure,dodge' &&
      g.doubles.some((h) => h.root.parent), 'The equipped doubles replay the last three actual moves');
    const old = guest.marks.slice();
    const dealt = g.hit(guest, 1e6, { proc: 1 });
    const half = guest.max / 2;
    g.harm(guest, 1e6);
    check(guest.hp === half && dealt > 0 && dealt <= half && !guest.dead, 'A killing blow and its proc stop at half life');
    atCue(guest, 'vault', 0.1);
    check(guest.phase === 2 && guest.immune && guest.m.host.play.name === 'vault' &&
      g.doubles.every((h) => !h.root.parent) && old.every((it) => it.dead), 'Vault interrupts the replay and retires its attacks');
    const { x, z } = guest.landing;
    const dodgeHP = g.p.hp;
    g.practice.safe = false;
    g.p.inv = 0;
    place(g.p, 3, -6);
    atCue(guest, 'vault', 0.42);
    check(guest.m.root.position.y > guest.m.rim && !guest.onFoot, 'The Guest clears the lip in the air');
    wait(() => guest.onFoot, 'vault landing');
    check(Math.hypot(guest.x - x, guest.z - z) < 0.01 && guest.m.court.progress >= 0.599 &&
      guest.m.court.progress < 0.65 && !guest.immune && g.p.hp === dodgeHP, 'The landing hits the fixed mark at the sword key');
    g.practice.safe = true;
    const stop = g.world.clampPos({ x: B.x + 1, z: B.z });
    check(g.world.solids.includes(guest.basin) && stop.x > B.x + 2.8, 'The vacated basin still blocks movement');
    atCue(guest, 'idle');
    let closest = Infinity;
    wait(() => {
      closest = Math.min(closest, Math.hypot(guest.x - B.x, guest.z - B.z));
      return guest.m.court.move === 'mirror' && guest.m.court.progress >= 0.65;
    }, 'moving replay');
    check(closest >= guest.basin.r && Math.hypot(guest.x - x, guest.z - z) > 6 &&
      guest.m.root.position.y === 0 && g.doubles.some((h) => h.root.parent), 'The Guest pursues on foot around the basin while his doubles attack');
    atCue(guest, 'slump');
    check(guest.vuln > 0 && guest.m.root.position.y === 0, 'Avoiding every reflection exposes him on dry ground');
    g.harm(guest, 1e6);
    ticks(10);
    check(guest.dead && guest.m.host.play.name === 'death' && guest.m.level === 0, 'His armour sinks into a new puddle where he fell');
    wait(() => g.s.finished, 'Guest payout');
    check(g.world.solids.length === terrain && !guest.m.root.parent && g.doubles.every((h) => !h.root.parent),
      'The basin and doubles leave with the boss');

    const rematch = await arena('guest');
    atCue(rematch, 'idle');
    const nextPool = g.scene.getObjectByName('quicksilver');
    check(nextPool && nextPool !== silver && nextPool.material === silver.material && nextPool.geometry === silver.geometry,
      'The rematch reuses the painting and replaces the old pool');
    place(g.p, 0, 8);
    g.harm(rematch, 1e6);
    check(rematch.hp === rematch.max / 2, 'Indirect damage alone also triggers the vault');
    atCue(rematch, 'vault', 0.2);
    g.practice.safe = false;
    g.p.inv = 0;
    const hitHP = g.p.hp;
    wait(() => rematch.onFoot, 'standing in the landing');
    check(g.p.hp < hitHP, 'Standing on the landing mark takes the hit');
    g.practice.safe = true;
    await arena('pascal');
    check(!g.world.solids.includes(rematch.basin) && !rematch.m.root.parent, 'Restarting practice retires the abandoned fountain');
    await checkPowers({ g, arena, place, wait, step, check });
    await checkChampionCombat({ g, arena, place, wait, check, ticks, step });
    await checkGrove({ g, arena, ready, place, wait, check, ticks, step, painted });
    await checkOrchards({ g, arena, place, wait, check, step, ticks, atCue });
    await checkHarvest({ g, arena, place, wait, atCue, check, step, ticks });

    const saint = await arena('aurelienne');
    const fires = g.world.flames.filter(([, y, , size]) => y === 1.98 && size === 1.3);
    check(g.world.g.getObjectByName('coals')?.count === 2 && fires.length === 2, 'Both flames sit in Aurelienne’s painted braziers');
    saint.hp = saint.max * 0.75;
    wait(() => saint.shield > 0, 'first prayer', 420);
    const advice = document.getElementById('toast'), instruction = advice.textContent;
    check(advice.classList.contains('show') && instruction.includes('Break the halo'), 'Prayer announces how to interrupt it');
    const framesCourt = () => {
      const rim = { x: B.x + B.r - 0.8, z: B.z };
      const first = saint.frameTarget?.(rim);
      ticks(16);
      const target = saint.frameTarget?.(rim);
      return g.cam.aspect < 1 ? first?.span < target?.span && Math.abs(target.x - B.x) < 0.001 &&
        target.z === B.z && target.span >= B.r + 6 : !first && !target;
    };
    check(framesCourt(), 'Prayer keeps the halo in view from the edge on portrait');
    const beforePrayer = saint.hp;
    check(saint.shield === saint.max / 4 * 0.055, 'The timed halo retains its original break requirement');
    g.damageFoe(saint, saint.shield * 0.43);
    step();
    ui.hud();
    const prayerLabel = document.querySelector('#boss em');
    check(prayerLabel.classList.contains('winding') && prayerLabel.textContent.includes('6 / 10'),
      'The prayer shows the remaining halo segments as they break');
    g.damageFoe(saint, saint.shield);
    wait(() => saint.vuln > 0, 'broken halo');
    check(!saint.frameTarget, 'Breaking the halo releases the camera');
    check(!advice.classList.contains('show'), 'An early halo break also retires its instruction');
    ui.hud();
    check(!prayerLabel.classList.contains('winding') && prayerLabel.textContent.includes('Exposed'),
      'Breaking the halo retires its warning and reveals the counter window');
    check(saint.shield === 0 && saint.hp === beforePrayer, 'Breaking the halo exposes Aurelienne without draining her health');
    saint.hp = saint.max * 0.26;
    wait(() => saint.phase === 2 && saint.shield > 0, 'second prayer', 420);
    place(g.p, B.r - 0.8, 0);
    // Stay protected through the feathers. Only the last instant of
    // prayer should be able to hit the player in this check.
    const halo = saint.marks[0];
    wait(() => halo.dur - halo.t < 0.12, 'halo about to burst', 360);
    g.p.hp = g.st.life;
    const rimHP = g.p.hp, prayingHP = saint.hp;
    g.st.myth.husk = 1;
    g.practice.safe = false;
    g.p.inv = 0;
    wait(() => !saint.shield, 'prayer burst');
    check(g.pw.husk > g.time && g.report.recent.at(-1).damage >= rimHP, 'An intact halo is lethal even at full health');
    delete g.st.myth.husk;
    check(!g.p.dead && Math.hypot(g.p.x - B.x, g.p.z - B.z) > B.r - 1.5 && g.p.hp < rimHP,
      'An unbroken halo hits all the way to the arena wall');
    check(saint.hp === prayingHP + saint.max * 0.05, 'Only a completed prayer heals Aurelienne');
    const feathers = g.quills.filter(f => !f.it.dead);
    g.bossDrop(saint);
    check(feathers.length && feathers.every(f => f.it.dead), 'Retiring a prayer also retires its flying feathers');
    place(saint, 0, -5);
    place(g.p, 0, 0);
    g.p.hp = g.st.life;
    g.p.inv = 0;
    g.spearsMove(saint, g.bossTurn(saint));
    wait(() => saint.marks.length, 'first spear');
    const spear = saint.marks[0], previousHit = g.report.recent.at(-1);
    wait(() => spear.dead || g.report.recent.at(-1) !== previousHit, 'spear impact');
    const spearHit = g.report.recent.at(-1);
    check(spear.dead && spearHit !== previousHit && spearHit?.move === 'spears' && spearHit.damage > 0,
      'The spear warning lasts right up to the hit');
    g.bossDrop(saint);
    place(saint, 0, 0);
    place(g.p, 0, 3.4);
    g.cocoonMove(saint, g.bossTurn(saint));
    const opening = saint.marks[0];
    wait(() => opening.dur - opening.t < 0.19, 'wings about to open');
    g.hero.face = 0;
    g.p.dodges = 1;
    g.p.cleanT = 0;
    g.press('dodge');
    wait(() => opening.dead, 'wings open');
    check(g.p.act?.clean && Math.hypot(g.p.x - saint.x, g.p.z - saint.z) > 3.8,
      'A late roll clear of the opening wings earns Perfect');
    g.bossDrop(saint);
    wait(() => !g.p.act, 'roll recovery');
    place(saint, 0, -5);
    place(g.p, 0, 0);
    g.p.hp = g.st.life;
    g.p.inv = 12;
    g.beamMove(saint, g.bossTurn(saint));
    wait(() => saint.marks.length === 3, 'tracking beam starts');
    const beam = saint.marks[1];
    wait(() => beam.dead, 'tracking beam ends');
    g.p.inv = 0;
    step();
    check(g.p.hp === g.st.life, 'No invisible beam can hit after the line disappears');
    g.practice.safe = true;
    g.bossDrop(saint);
    g.clapMove(saint, g.bossTurn(saint));
    check(framesCourt(), 'Clap keeps the origin of its wedge visible on portrait');
    g.bossDrop(saint);
    check(!saint.frameTarget, 'An interrupted clap releases the camera');
    g.judgeMove(saint, g.bossTurn(saint));
    ui.dismissToast(instruction);
    check(advice.classList.contains('show') && advice.textContent === 'Hide in the dark',
      'An earlier instruction cannot dismiss the next one');
    const judgement = saint.marks[0];
    check(framesCourt(), 'Judgement frames the court without choosing a shelter');
    wait(() => judgement.dead, 'Judgement resolves');
    check(!saint.frameTarget, 'Judgement releases the camera on impact');

    // A bleed can take her with you. Keep the fatal attempt even when
    // the player rises before her halo lands.
    const attempt = g.report, clears = g.s.clears;
    g.practice.safe = false;
    g.st.thorns = g.p.inv = g.pw.ward = 0;
    g.p.hp = saint.hp = 1;
    saint.bleed = 4;
    g.bossHit(800, saint, 'judge');
    wait(() => g.mode === 'dead' && g.bossDead, 'shared fall');
    check(g.p.hp === 0 && !g.s.finished && document.getElementById('retry-cost').textContent.includes('both fell'),
      'Both deaths are visible before the clear payout');
    document.getElementById('rise').click();
    wait(() => g.s.finished, 'shared fall rewards');
    check(g.report === attempt && attempt.fellOnClear && attempt.result === 'clear' && attempt.payout?.complete &&
      attempt.recent.at(-1)?.after === 0 && g.s.clears === clears + 1,
      'Rising during the outro keeps one report with both the fatal hit and the clear');

    const stag = await arena('stag');
    stag.force = 'reap';
    wait(() => stag.marks.some(m => m.tell === 'Antler sweep'), 'antler sweep', 420);
    ui.hud();
    check(prayerLabel.textContent.includes('Antler sweep') && prayerLabel.classList.contains('winding'),
      'Florimond announces the antler sweep on his own clock');
    check(g.world.g.getObjectByName('antlers')?.children[0]?.material.map && !g.world.g.getObjectByName('coals'),
      'Florimond’s antlers replace the Shelf decorations');
    place(g.p, 0, 3);
    stag.force = 'cage';
    wait(() => stag.marks.some(m => m.tell === 'Thorn cage'), 'rising boughs');
    const cage = stag.marks.filter(m => m.tell === 'Thorn cage');
    check(cage.length === 1 && Math.hypot(cage[0].mesh.position.x - g.p.x, cage[0].mesh.position.z - g.p.z) < 0.01,
      'The rising boughs mark one continuous ring around the player');
    g.practice.safe = false;
    const beforeCage = g.p.hp;
    g.p.inv = 0;
    place(g.p, 4.1, 3);
    wait(() => cage[0].dead, 'boughs rise');
    check(g.p.hp < beforeCage && g.foes.filter(f => f.name === 'Bough').length === 12,
      'The ring strikes before the twelve boughs can be cut');
    // A shielded player at one life must survive a fully absorbed hit.
    g.p.hp = 1;
    g.p.inv = 0;
    g.pw.gift = { id: 'aegis', name: 'Hallowed', t: 20 };
    g.pw.giftT = 0;
    g.useGift(1 / 30);
    const ward = g.pw.ward;
    g.blow(stag, () => true, 1, 'boss', 'cage');
    check(g.p.hp >= 1 && !g.p.dead && g.p.inv > 0 && g.pw.ward < ward && g.report.recent.at(-1).damage === 0,
      'A stolen shield can stop a blow completely at one life');
    g.practice.safe = true;
    g.p.dodges = 1;
    g.p.cleanT = 0;
    g.press('dodge');
    step();
    const safeHp = g.p.hp;
    g.blow(stag, () => true, stag.dmg, 'boss', 'close');
    check(g.p.act?.clean && g.p.hp === safeHp, 'Invulnerable practice rewards a timed roll through a hit');
    return results;
  } finally {
    Object.assign(g.practice, original);
    g.testing = false;
    g.paused = true;
    ui.voyage();
  }
}
