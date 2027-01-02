// One run of the playtest lab: a build plays a level from its start to its exit, or fights one boss.
// Everything happens in the game's own files. worker.mjs loads tools/headless.mjs first, and only then this file.
import { headlessGame } from '../headless.mjs';
import { Bot } from './bot.mjs';
import { fit } from './books.mjs';
import * as D from '../../js/data.js';
import { BOSSES } from '../../js/bosses.js';
import { NODES } from '../../js/atlas.js';
import { attackNote } from '../../js/attack_notes.js';
import { sourceName } from '../../js/combat_report.js';
import { labSheet } from '../../js/lab_model.js';

const DT = 1 / 30, STILL = 60; // seconds without any progress before a run counts as stuck
const round = (n, k = 1) => Math.round(n * 10 ** k) / 10 ** k;
function need(ok, message) {
  if (!ok) throw Error(message);
}

// The same seed gives the same luck
function seeded(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function killer(r) {
  const hit = r?.recent?.at(-1);
  if (!hit) return 'Unknown';
  const who = hit.id === 'boss' ? BOSSES[r.boss]?.name.split(', ')[0] : (D.FOES[hit.kind] ?? D.HORDE[hit.kind])?.name;
  const move = attackNote(r.boss, hit, r.profile)?.name;
  return [who || hit.id, move].filter(Boolean).join(' · ');
}

// job: { build, target: 'level:lamps/warrant' or 'boss:pascal', skill, seed, tier, lives, seconds, match }
export async function play({ build, target, skill, seed, tier = 1, lives = 5, seconds, match = false }) {
  const [kind, id] = target.split(/:(.*)/), level = kind === 'level', [realm, stage] = id.split('/');
  const params = new URLSearchParams(level ? { play: realm, stage, class: build.job } : { dev: id, class: build.job });
  location.search = '?' + params;
  location.href = 'http://localhost/?' + params;
  const g = headlessGame(), random = Math.random;
  try {
    need(level ? g.playing : g.practice?.preview?.boss === id, 'The game could not open ' + target);
    need(g.s.job === build.job, 'The game opened with another class');
    await g.invite(g.s);

    // Dress the hero. Without a kit or a level, Practice leaves what the hero wears alone
    const worn = match ? fit(build, D.itemLevel(NODES[g.s.node].baseThreat + tier - 1, build.level)) : build;
    Object.assign(g.s, labSheet(worn, g.s).hero, { xp: 0, bag: [], parcel: [], builds: [] });
    Object.assign(g.practice, { kit: '', level: 0, temper: 0, drill: null, safe: false });
    if (!level) g.s.seed = 1088 + seed;
    Math.random = seeded(seed);
    need(g.sail({ ...g.s, tier: tier - 1, difficulty: tier - 1, drill: null }) !== false, 'The game refused the voyage to ' + target);
    g.practice.fixedLevel = build.level; // no levels gained on the way
    need(!level || g.paths, 'This level has no floor to fight on');
    need(g.s.lvl === build.level, 'The hero did not keep the level of the build');
    g.summon();

    const bot = new Bot(g, build.path, skill, seeded(seed * 7919 + 17));
    const limit = seconds || (level ? 600 : 300), reports = new Set(), deaths = [], rooms = [];
    const roomAt = () => (level && g.world.lay.P[g.here < 0 ? g.stood : g.here]?.called) || '';
    let t = 0, combat = 0, film = 0, deadT = 0, still = 0, drinks = 0, flasks = g.p.flasks, state = '', anchor = { x: g.p.x, z: g.p.z }, result, arrived = false;

    while (!result) {
      const p = g.p;
      if (g.report) reports.add(g.report);
      arrived ||= !!g.boss;
      if (g.bossDead && (!level || g.atShip)) { result = 'won'; break; }
      if (t >= limit) { result = 'time'; break; }
      if (p.dead) {
        if (!deadT) deaths.push({ t: round(t), room: roomAt(), by: killer(g.report) });
        if (!level) { result = 'died'; break; }
        if (deaths.length >= lives) { result = 'gave up'; break; }
        deadT += DT;
        if (deadT > 2.6) {
          g.revive();
          bot.reset();
          deadT = still = 0;
          flasks = g.p.flasks;
        }
      }
      const doing = bot.drive(DT); // lets go of every button while dead
      if (!g.p.dead) {
        if (doing === 'fight') combat += DT;
        if (p.flasks < flasks) drinks += flasks - p.flasks;
        flasks = p.flasks;
      }
      g.step(DT);
      if (g.cine) {
        if ((film += DT) > 120) throw Error('A cutscene never ended');
        continue;
      }
      film = 0;
      t += DT;
      need(Number.isFinite(g.p.hp + g.p.x + g.p.z), 'A number in the fight stopped being a number');
      if (!level && !arrived && t > 40) throw Error('The boss never arrived');

      const here = roomAt();
      if (here && !rooms.some(r => r.name === here)) rooms.push({ name: here, t: round(t) });
      // Anything that shows the run is getting somewhere
      const o = g.objective;
      const now = [Math.round(g.report?.damage || 0), o?.solved, o?.show, o?.plots?.filter(q => q.done).length, Math.ceil(g.shrine?.left || 0), g.foes.length].join();
      if (now !== state || Math.hypot(g.p.x - anchor.x, g.p.z - anchor.z) > 3) {
        state = now;
        anchor = { x: g.p.x, z: g.p.z };
        still = 0;
      } else if ((still += DT) > STILL) result = 'stuck';
    }

    const all = [...reports], sum = f => all.reduce((n, r) => n + (f(r) || 0), 0), sources = {};
    for (const r of all) for (const [k, q] of Object.entries(r.outgoing)) {
      const name = sourceName(k, r.profile);
      sources[name] = Math.round((sources[name] || 0) + q.damage);
    }
    const last = all.at(-1);
    return {
      result, seconds: round(t), combat: round(combat), deaths, rooms, drinks,
      damage: Math.round(sum(r => r.damage)), taken: Math.round(sum(r => r.taken)), healing: Math.round(sum(r => r.healing)),
      dodges: sum(r => r.dodges), perfects: sum(r => r.perfects), thirds: sum(r => r.slams), gleams: sum(r => r.gleams),
      bossLeft: result !== 'won' && last?.court ? round(last.court.lowest, 3) : null,
      end: { room: roomAt(), x: Math.round(g.p.x), z: Math.round(g.p.z) }, life: Math.round(g.st.life), sources,
    };
  } finally {
    Math.random = random;
    try { g.world?.dispose(); } catch { /* it is thrown away in any case */ }
  }
}
