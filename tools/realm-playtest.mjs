// In a fresh /?explore=shelf tab, run
// await (await import('./tools/realm-playtest.mjs')).realmPlaytest()
// Each transition uses the player's picker. Walking uses the game's own
// movement step and collisions, including the two ends of every link.
import { choirPlaytest } from './choir-playtest.mjs';
import { palacePlaytest } from './palace-playtest.mjs';
import { walksInOrder } from '../js/explore.js';
import { REGIONS } from '../js/atlas.js';
import { bendAt } from '../js/promenade.js';
import { onFloor, onCrossing, floorAt } from '../js/footprint.js';
import { SAVE, LEGACY } from '../js/saves.js';
import { sightDistance } from '../js/lookout.js';

const $ = selector => document.querySelector(selector);
const check = (ok, why) => { if (!ok) throw Error(why); };
const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
function click(selector) {
  const item = $(selector);
  check(item && !item.disabled && item.offsetWidth, 'Missing control ' + selector);
  item.click();
}
async function land(g, node) {
  const start = performance.now();
  do {
    await tick();
    check(performance.now() - start < 90000, 'Loading ' + node.id);
  } while (g.leaving);
  check(g.s.node === node.id && g.mode === 'play' && !g.paused && !g.world.lock, 'Arrival ' + node.id);
  check(g.s.walk && !g.foes.length && !g.loot.length && !g.boss, 'Encounter at ' + node.id);
}

function stop(index) {
  click('#walk-chart');
  click('#walk-book button[data-step="' + index + '"]');
}

function inspectStop(g, name) {
  const w = g.world, { x, z } = g.p;
  for (const s of w.solids) {
    check(Math.hypot(x - s.x, z - s.z) >= s.r + .499, 'Obstructed arrival at ' + name);
  }
  for (let i = 0; i < 16; i++) {
    const distance = sightDistance(g.p, w.screens, 17, i * Math.PI / 8, .29);
    check(distance >= 5.599 && distance <= 17, 'Invalid camera clearance at ' + name);
  }
}

// A working route can still have silently fallen back to the old scenery.
// Check the actual world after the renderer has updated its transforms.
function inspectLandmarks(w, realm) {
  const expected = {
    sea: ['seaProw', 'seaBuoy', 'seaPearl'],
    hours: ['hoursClock', 'hoursGnomon', 'hoursGlass'],
    ivory: ['ivoryKnight'], foundry: ['foundryCrucible'],
    archive: ['archivePress'], winter: ['winterReliquary'],
    garden: ['gardenTwinSun'], unsetting: ['unsettingRing'],
  };
  const missing = new Set(expected[realm]);
  w.g.traverse(m => {
    const name = m.userData.landmark;
    if (!name) return;
    check(expected[realm]?.includes(name), 'Unexpected ' + name + ' at ' + realm);
    m.traverse(part => check(part.matrixWorld.elements.every(Number.isFinite), 'Broken transform on ' + name));
    missing.delete(name);
  });
  check(!missing.size, 'Missing scenery in ' + realm + ' — ' + [...missing].join(', '));
}

function inspectCourt(g, id) {
  const w = g.world, court = w.lay.P[g.bossAt];
  check(court.r === 16.5 && court.boss && onFloor(court, g.p.x, g.p.z), 'Circle ' + id);
  check(!w.solids.some(s => Math.hypot(s.x - court.x, s.z - court.z) < s.r + court.r - .001),
    'Scenery inside the arena at ' + id);
  // Check the whole rim at the actual radius available to the player.
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, r = court.r - .5;
    const x = court.x + r * Math.sin(a), z = court.z + r * Math.cos(a);
    const q = w.clampPos({ x, z });
    check(Math.hypot(x - q.x, z - q.z) < .001, 'Blocked rim at ' + id + ' angle ' + a);
  }
  inspectStop(g, id);
}

function cross(g, b, reverse) {
  const { P } = g.world.lay, start = reverse ? b.b : b.a, end = reverse ? b.a : b.b;
  stop(start);
  const p = g.p, target = P[end], bends = [];
  if (b.bend) for (let i = 0; i <= 9; i++) bends.push(bendAt(b.bend, reverse ? 1 - i / 9 : i / 9));
  bends.push(target);
  let n = 0;
  for (const q of bends) {
    const tolerance = q === target ? 2.3 : .68;
    for (let i = 0; i < 368; i++) {
      const x = q.x - p.x, z = q.z - p.z, d = Math.hypot(x, z);
      if (d <= tolerance) break;
      g.in.mx = x / d; g.in.my = z / d;
      g.step(1 / 30);
      n++;
      if (i === 367) {
        const at = [p.x.toFixed(1), p.z.toFixed(1)];
        g.in.mx = g.in.my = 0;
        return `${start} to ${end} stopped at ${at.join(', ')}`;
      }
      if (floorAt(P, p.x, p.z) < 0 && !onCrossing(g.world.lay, p.x, p.z, 0))
        return `${start} to ${end} outside at ${p.x},${p.z}`;
    }
  }
  g.in.mx = g.in.my = 0;
  return onFloor(target, p.x, p.z, .5) ? n : `${start} missed ${end}`;
}

export async function realmPlaytest({ realms, arenas = true, walk = true, visit } = {}) {
  const g = window.cirrus?.game;
  check(g?.exploring && g.mode === 'play' && !g.leaving && !g.paused && !$('dialog[open]'), 'Open an Explore tab first');
  const report = [], errors = [];
  const records = () => JSON.stringify([localStorage.getItem(SAVE), localStorage.getItem(LEGACY), g.conquest]);
  const initial = records();
  try {
    for (const { id } of walksInOrder) {
      if (realms && !realms.includes(id)) continue;
      click('#walk-name');
      const buttons = document.querySelectorAll('#walk-book [data-realm]');
      check(buttons.length === walksInOrder.length, 'Incomplete picker');
      const current = id === g.s.realm, ruler = REGIONS[id].find(n => n.key === 'ruler');
      click('#walk-book [data-realm="' + id + '"]');
      // These cards start on the painted walk. Exercise it before
      // returning to the original walk and the five arenas.
      const continuous = id === 'ivory' || id === 'stair';
      let palace, climb;
      if (continuous) {
        await land(g, REGIONS[id].find(n => n.key === 'arrival'));
        if (walk && id === 'ivory') palace = await palacePlaytest();
        if (walk && id === 'stair') climb = await choirPlaytest();
      }
      if (continuous || current && g.s.node !== ruler.id) {
        click('#walk-chart');
        click('#walk-book [data-court="' + ruler.boss + '"]');
      }
      await land(g, ruler);
      const { P, B } = g.world.lay;
      const row = { id, stops: P.length, paths: B.length, frames: 0, arenas: 0 };
      if (climb) row.climb = climb;
      if (palace) row.palace = palace;
      if (walk) {
        for (let i = 0; i < P.length; i++) {
          stop(i);
          check(onFloor(P[i], g.p.x, g.p.z, .5), id + ' jump to ' + i);
          inspectStop(g, id + ' stop ' + i);
        }
        for (const b of B) {
          for (const reverse of [false, true]) {
            const result = cross(g, b, reverse);
            if (typeof result === 'string') errors.push(id + ' ' + result);
            else row.frames += result;
          }
          await tick();
        }
        g.in.mx = g.in.my = 0;
        check(!g.boss && !g.world.lock && !g.foes.length && !g.loot.length && !g.cine && !g.p.dead && !g.s.finished, id + ' encounter');
      }
      const sites = REGIONS[id].filter(n => n.boss && (arenas || n.key === 'ruler'));
      for (const site of sites.sort((a, b) => Number(b.key === 'ruler') - Number(a.key === 'ruler'))) {
        click('#walk-chart');
        click('#walk-book [data-court="' + site.boss + '"]');
        await land(g, site);
        inspectCourt(g, site.id);
        for (let i = 0; i < 6; i++) g.step(1 / 30);
        g.view();
        inspectLandmarks(g.world, id);
        check(!g.r.getContext().getError() && !g.r.getContext().isContextLost(), 'Graphics ' + site.id);
        if (visit) await visit(g, site);
        row.arenas++;
      }
      g.save();
      check(records() === initial, 'Campaign changed in ' + id);
      report.push(row);
      console.log(id, JSON.stringify(row), errors.filter(e => e.startsWith(id + ' ')));
    }
  } finally {
    g.in.mx = g.in.my = 0;
  }
  check(!errors.length, errors.join('\n'));
  return report;
}
