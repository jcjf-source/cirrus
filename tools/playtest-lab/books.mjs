// What the playtest lab can choose from, and how a build is made. Builds are the recipes of the Sandbox (js/lab_model.js),
// so a file or link saved there can be used here. worker.mjs loads tools/headless.mjs first, and only then this file.
import { readFileSync } from 'node:fs';
import * as D from '../../js/data.js';
import { NODES } from '../../js/atlas.js';
import { REALMS } from '../../js/realms.js';
import { BOSSES } from '../../js/bosses.js';
import { FRAGMENTS, compatible, omenName } from '../../js/fragments.js';
import { PATHS, jobForPath } from '../../js/paths.js';
import { itemsFor } from '../../js/items.js';
import { decode } from '../../js/editor/storage.js';
import { plannedStage } from '../../js/plan_stages.js';
import { stagesFor } from '../../js/realm_stages.js';
import { labBuild, labSheet, labTitle } from '../../js/lab_model.js';
import { labSuit } from '../../js/lab_gear.js';
import { LAB_BOSSES } from '../../js/lab_targets.js';
import { readSetup } from '../../js/lab_exchange.js';
import { suggestedRoute } from '../../js/star_guides.js';

const root = new URL('../../', import.meta.url);
const jobs = { gladiator: 'Gladiator', huntsman: 'Huntsman', penitent: 'Penitent' };
function need(ok, message) {
  if (!ok) throw Error(message);
}

/* ---------- what there is ---------- */
function levels() {
  const known = new Set([...Object.keys(D.FOES), ...Object.keys(D.HORDE)]), list = [];
  for (const realm of REALMS) for (const s of stagesFor(realm.id)) {
    const plan = plannedStage(realm.id, s.slug), node = NODES[s.node];
    const row = { id: `level:${realm.id}/${s.slug}`, realm: realm.name, name: node.name, boss: node.boss ? BOSSES[node.boss].name.split(', ')[0] : '',
      threat: node.baseThreat + 1, gear: D.itemLevel(node.baseThreat, D.LEVEL_CAP), why: '' };
    if (!plan) row.why = 'Still on the older island layout';
    else try {
      const foes = decode(JSON.parse(readFileSync(new URL(plan.plan, root), 'utf8'))).items.filter(i => i.type === 'enemy').map(i => i.enemy);
      const missing = [...new Set(foes)].filter(k => !known.has(k));
      if (!foes.length) row.why = 'No enemies in its plan';
      else if (missing.length) row.why = 'Enemies not in the game yet: ' + missing.join(', ');
    } catch (e) { row.why = 'Its plan could not be read: ' + e.message; }
    list.push(row);
  }
  return list;
}

export function catalogue() {
  const names = Object.fromEntries(REALMS.map(r => [r.id, r.name]));
  const paths = Object.entries(PATHS).flatMap(([job, group]) => Object.entries(group).map(([id, p]) => {
    const sets = itemsFor({ job }).SETS;
    return { id, job, className: jobs[job] ?? job, name: p.name,
      outfits: [...sets.filter(s => s.path === id), ...sets.filter(s => !s.path)].map(s => ({ id: s.id, name: s.name, own: !!s.path })) };
  }));
  const skills = Object.fromEntries(Object.keys(PATHS).map(job => [job, D.ORDER.map(id => {
    const k = D.skillsFor({ job })[id];
    return { id, name: k.name, mods: k.mods.map(m => ({ id: m.id, name: m.name ?? m.id })),
      fragments: Object.keys(FRAGMENTS).filter(f => compatible(f, id, { job })) };
  })]));
  return {
    paths, skills, fragments: Object.keys(FRAGMENTS).map(id => ({ id, name: omenName(id) ?? id })),
    levels: levels(),
    bosses: LAB_BOSSES.map(({ id, name, node }) => ({ id: 'boss:' + id, realm: names[node.realm] && node.key !== 'beyond' ? names[node.realm] : 'The Beyond',
      name: name.split(', ')[0], threat: node.baseThreat + 1, gear: D.itemLevel(node.baseThreat, D.LEVEL_CAP) })),
    cap: D.LEVEL_CAP, horizon: D.LEVEL_HORIZON,
  };
}

/* ---------- builds ---------- */
// The same build with all of its gear at another level
export function fit(build, il) {
  const recipes = Object.fromEntries(Object.entries(build.recipes).map(([slot, r]) => {
    const { raisedFrom, raisedVia, rerolled, ...rest } = r;
    return [slot, { ...rest, il }];
  }));
  return labBuild({ ...build, il, recipes });
}

function present(build, name) {
  const { hero, stats } = labSheet(build, { job: 'gladiator' }), stars = Object.keys(hero.talents).length - 1;
  return { name: name || labTitle(build), title: labTitle(build), build,
    sheet: { dps: Math.round(stats.dps), life: Math.round(stats.life), armour: Math.round(stats.armour || 0), stars, unspent: build.level - stars } };
}

// A file from Sandbox → Save file, a link from Copy link, or a combat report made there
function fromText(text) {
  let source = text.trim();
  const at = source.indexOf('#setup=');
  if (at >= 0) source = new URLSearchParams(source.slice(at + 1)).get('setup') || '';
  const found = readSetup(source);
  need(found, 'This is not a Sandbox build. Use Save file or Copy link in the Sandbox, from this version of the game.');
  return found.setup.build;
}

function fromChoices({ path, level, il, outfit, mix, temper, stars, route, mods, fragment }) {
  const job = jobForPath(path);
  need(job, 'Choose a path');
  const hero = { job };
  const raw = { path, level: Number(level), il: Number(il) };
  need(Number.isInteger(raw.level) && raw.level >= 1 && raw.level <= D.LEVEL_HORIZON, `Hero level: a whole number from 1 to ${D.LEVEL_HORIZON}`);
  need(Number.isInteger(raw.il) && raw.il >= 1 && raw.il <= 200, 'Gear level: a whole number from 1 to 200');
  need(!outfit || itemsFor(hero).SETS.some(s => s.id === outfit), 'That set belongs to another class');
  // Without a set every slot gets an ordinary rare
  raw.recipes = labSuit(hero, outfit || 'none', raw.il, !!mix);
  for (const r of Object.values(raw.recipes)) r.temper = Number(temper) || 0;
  if (stars === 'none') raw.stars = [];
  else if (stars === 'own') {
    const list = String(route || '').split(/[\s,]+/).filter(Boolean), have = new Set(['root']);
    for (const k of list) {
      need(Object.hasOwn(D.TALENTS, k) && k !== 'root', `There is no star called "${k}"`);
      need(!have.has(k), `The star ${k} is in the list twice`);
      need(D.starNear(k).some(q => have.has(q)), `The star ${k} does not touch the centre or a star before it`);
      have.add(k);
    }
    need(list.length <= raw.level, `${list.length} stars need hero level ${list.length}`);
    raw.stars = list;
  } else raw.stars = suggestedRoute(path).slice(0, raw.level);
  if (mods) raw.mods = { ...PATHS[job][path].kit, ...mods }; // the skills left out keep the form the path suggests
  if (fragment?.id) {
    need(compatible(fragment.id, fragment.skill, hero), 'That fragment does not fit that skill');
    raw.socket = fragment;
  }
  return labBuild(raw);
}

export function make({ name, text, choices }) {
  const build = text ? fromText(text) : fromChoices(choices);
  return present(build, String(name || '').trim().slice(0, 60));
}
