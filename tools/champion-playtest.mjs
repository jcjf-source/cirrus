// In a fresh /?dev tab, click Practice and run
// await (await import('./tools/champion-playtest.mjs')).championPlaytest()
import { championScale, CHAMPION_KINDS } from '../js/champions.js';
import { championTrait, drillVoyage, packName } from '../js/practice.js';
import { trialOf } from '../js/trials.js';

export async function championPlaytest() {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Open /?dev and select Practice first.');
  const original = { ...g.practice }, input = g.in, results = [];
  g.in = { ...input, mx: 0, my: 0, attack: false, whirl: false, ground: null, keys: {} };
  g.testing = true;
  try {
    for (const [index, kind] of CHAMPION_KINDS.entries()) {
      const id = 'champion-' + kind, kit = index % 2 ? 'plain' : 'quake';
      const check = (ok, msg) => { if (!ok) throw Error(id + ' · ' + msg); };
      const v = drillVoyage(g.conquest, g.s, 0, id);
      g.paused = true;
      await Promise.all([g.loadScenery(v), g.invite(v)]);
      Object.assign(g.practice, { safe: true, level: 11, kit, eclipse: true });
      check(g.sail(v) !== false, 'drill refused');
      g.summon();
      g.paused = false;
      let actors;
      for (let frame = 0; frame < 90; frame++) {
        g.step(1 / 30);
        actors = g.foes.filter(e => e.pack === 'court' && !e.dead);
        if (actors.length && actors.every(e => !e.enter)) break;
      }
      check(g.objective?.drill === id && !('drill' in g.s), 'selection missing or stored on hero');
      check(g.report.drill === id && g.report.site === packName(id) && g.report.safe, 'wrong report');
      check(g.s.lvl === 11 && g.report.profile.name === trialOf(kit).name, 'wrong preset');
      check(kit === 'plain' ? !g.s.socket : g.s.socket?.eclipse, 'wrong fragment');
      check(actors.length === 2 && actors.every(e => e.kind === kind && !e.enter && e.m.root.visible), 'missing pair');
      const [champion, regular] = actors.sort((a, b) => a.x - b.x);
      check(champion.elite?.id === championTrait(id) && !regular.elite, 'wrong trait or side');
      check(champion.x < g.p.x && regular.x > g.p.x && Math.abs(champion.z - regular.z) < 0.1, 'misaligned pair');
      check(champion.size === championScale(kind) && regular.size === 1, 'wrong scale');
      const position = () => actors.flatMap(e => [e.x, e.z]);
      const before = position(), elapsed = g.report.seconds;
      if (index === 0) g.st.myth.moon = true; // simulate keeping the orbiting amulet
      for (let i = 0; i < 95; i++) g.step(1 / 30);
      check(g.objective.comparing && position().every((v, i) => v === before[i]), 'pair broke formation before input');
      check(g.report.seconds === elapsed, 'inspection counted as combat');
      check(actors.every(e => e.hp === e.max) && !g.report.damage, 'passive damage landed before input');
      if (index % 2) g.in.mx = 1;
      else g.in.attack = true;
      g.step(1 / 30);
      g.in.mx = 0;
      g.in.attack = false;
      check(!g.objective.comparing && actors.every(e => !e.immune), 'movement or attack did not start combat');
      g.step(1 / 30);
      check(g.report.seconds > elapsed, 'combat timer did not resume');
      results.push({ kind, trait: champion.elite.id, scale: champion.size, kit });
    }
    return results;
  } finally {
    g.paused = true;
    g.testing = false;
    g.in = input;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
