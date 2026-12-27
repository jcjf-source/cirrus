import { SETS, SLOTS, STAT, baseName, missingSetPieces, PALETTES, OMENS, SKILLS, itemLevel } from './data.js';
import { REGIONS, TRIALS, DESCENT, NODES, objectiveText, nextNode, gate, voyage, openRealm, clockTime, setChance, threatLevel,
  realmsFor, inCampaign, availableBoss, finalRealm, campaignComplete } from './atlas.js';
import { secretHint } from './sites.js';
import { BOSSES } from './bosses.js';
import { COURTS } from './roster.js';
import { PATRONS, patronFor } from './campaign.js';
import { regionalPreview, pinnedLoot, changePin } from './hunts.js';
import { lootRoute } from './loot_pin.js';
import { drillVoyage, PACKS, packName } from './practice.js';
import { compatible, FRAGMENTS, omenName } from './fragments.js';
import { TROPHIES, TROPHY_MODS } from './trophies.js';
import { bossArt, omenArt, isleArt, itemArt } from './icons.js';
import { sfx } from './audio.js';
import { openReport } from './report_book.js';
import { openHold } from './hold_panel.js';
import { canSeeRuns } from './crown.js';
import { openCrowns } from './crown_panel.js';
import { kitOptions, practiceSettings } from './trial_panel.js';

const $ = (s) => document.querySelector(s);
const short = (node) => node.boss ? BOSSES[node.boss].name.split(', ')[0] : node.name;
const option = (key, label, current) => `<option value="${key}" ${current === key ? 'selected' : ''}>${label}</option>`;
const button = (key, label, active) => `<button data-view="${key}" aria-pressed="${active}" class="quiet">${label}</button>`;

const wide = [[8,48],[21,22],[38,15],[55,17],[21,74],[38,78],[55,79],[70,48],[89,36],[55,48],[76,79],[92,79]];
const tall = [[50,7],[19,19],[19,36],[19,53],[81,19],[81,36],[81,53],[50,67],[21,83],[50,44],[53,96],[82,83]];
const beyond = [[18,24],[18,75],[48,24],[48,75],[78,24],[78,75]];
const order = (n) => String(n).padStart(2, '0');

function paths(nodes, xy, c) {
  return nodes.map((n, i) => (n.prev || []).map((id) => {
    const from = nodes.findIndex((q) => q.id === id);
    const [x, y] = xy[from], [u, v] = xy[i];
    return `<path class="${c.records[id] ? 'lit' : ''}" d="M${x} ${y}L${u} ${v}"/>`;
  }).join('')).join('');
}

// The two orientations share buttons, so a rotation never loses the selected destination.
function constellations(c, nodes, chosen) {
  const trials = nodes === TRIALS;
  const links = trials ? '' : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <g class="long-chart">${paths(nodes, wide, c)}</g><g class="high-chart">${paths(nodes, tall, c)}</g></svg>`;
  return `<div class="constellation ${trials ? 'trials' : ''}">${links}` +
    nodes.map((node, i) => {
      const [x,y] = (trials ? beyond : wide)[i], [u,v] = trials ? [i % 2 ? 74 : 26, Math.floor(i / 2) * 32 + 16] : tall[i],
        locked = gate(c, node), won = c.records[node.id], secret = locked && node.key === 'secret',
        icon = node.boss ? bossArt(node.boss, !secret) : isleArt(PALETTES[node.pal], i, node.id),
        title = secret ? 'Hidden court' : short(node);
      return `<button style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%" data-node="${node.id}"
        aria-label="${title} · ${won ? 'Cleared' : locked ? 'Locked' : 'Available'}"
        aria-pressed="${chosen === node}" class="destination ${won ? 'won' : locked ? 'locked' : 'available'} ${node.boss ? 'duel-node' : ''}">
        <span>${icon}<i>${won ? '✓' : locked ? '•' : '◆'}</i></span><b>${title}</b></button>`;
    }).join('') + '</div>';
}

function rewards(node, g, relight) {
  const c = g.conquest, cleared = c.records[node.id], bonus = [];
  if (node.fragment && !c.fragments.includes(node.fragment)) bonus.push(omenName(node.fragment) + ' fragment');
  if (node === DESCENT) {
    const gem = c.fragments.find((id) => !c.eclipses.includes(id));
    return (gem ? 'Eclipse · ' + omenName(gem) + ' · ' : '') + 'Finish within ' + clockTime(DESCENT.limit) + ' to go deeper';
  }
  if (node.eclipse && !c.eclipses.includes(node.eclipse)) bonus.push('Eclipse · ' + omenName(node.eclipse));
  if (node.key === 'ruler' && !cleared) bonus.push('Patron and mythic');
  if (node.key === 'beyond' && !cleared) bonus.push('Mythic');
  if (node.key === 'hunt') bonus.push('100 shards');
  const chance = setChance(node, cleared, relight);
  if (chance) {
    const set = SETS.find((q) => q.id === node.set), missing = missingSetPieces(g.s, set);
    bonus.push(set.name + (chance < 1 ? ' · ' + Math.round(100 * chance) + '% chance' : ' · one piece'));
    const progress = missing.length
      ? 'Missing · ' + missing.map((p) => SLOTS[p.slot]).join(', ')
      : 'All pieces owned · random piece';
    return bonus.join('  ·  ') + '<span class="set-progress">' + progress + '</span>';
  }
  return bonus.join('  ·  ') || (node.boss ? 'Ruler’s spoils' : 'Rare equipment and shards');
}

function trophyPreview(node, relight, il) {
  const target = TROPHIES[node.boss];
  if (!target || node === DESCENT) return '';
  const mod = TROPHY_MODS[target.omen];
  const name = mod.prefix + ' ' + baseName(target);
  if (!relight) return `<div class="trophy-hint">Relight for a deathless trophy · ${name}</div>`;
  return `<div class="court-trophy">${itemArt(target.slot, target.base)}
    <div><small>Deathless trophy · Lv ${il + 1}</small><b>${name}</b>
      <span>+${mod.min}–${mod.max}% ${STAT[mod.stat][0]}</span><span>−${mod.loss}% ${STAT[mod.cost][0]}</span>
    </div></div>`;
}

function detail(g, node, tier, relight) {
  const c = g.conquest, locked = gate(c, node), descent = node === DESCENT;
  const best = descent ? g.s.times[tier + 1] : c.records[node.id];
  const boss = BOSSES[node.boss], hidden = locked && node.key === 'secret';
  const desc = descent ? 'Take the procession’s flame. Break the Tide, then bind it at the altar or race Ignace.' :
    hidden ? secretHint(node.realm) : boss ? boss.lines?.[1] || 'Face the Kindly Light beneath the broken halo.' : objectiveText(node);
  const image = node.boss ? bossArt(node.boss, !hidden) : isleArt(PALETTES[node.pal], 20, node.id);
  const heading = `<div class="course-title">${image}<div><small>${node.type}${best ? ' · Best ' + (descent ? clockTime(best) : best) : ''}</small>
    <h3>${hidden ? 'Hidden court' : boss?.name || node.name}</h3></div></div><p class="course-desc">${desc}</p>`;
  if (locked) return heading + `<p class="course-lock">${locked} to unlock</p>`;
  const v = voyage(c, g.s, node, tier, relight, 1);
  const threat = threatLevel(node, v.tier), il = itemLevel(threat, g.practice?.level || g.s.lvl);
  const omens = v.omens.map((id) => OMENS.find((o) => o.id === id));
  const luck = Math.round((omens.reduce((n, o) => n * o.loot, 1) - 1) * 100);
  return heading + `<div class="course-loot"><small>Threat ${threat + 1} · Gear Lv ${il} · +${luck}% omen bonus</small><p>${rewards(node, g, relight)}</p>${regionalPreview(g.s, node, relight, il)}${trophyPreview(node, relight, il)}</div>
    <div class="course-omens">${omens.map((o) => `<div class="omen">${omenArt(o.id)}<span><b>${o.name}</b> ${o.text}</span></div>`).join('')}</div>
    ${descent ? '' : `<div class="sun-choice">
      <button class="quiet" data-sun="carry" aria-pressed="${!relight}">Carry sun</button>
      <button class="quiet" data-sun="relight" aria-pressed="${relight}">Relight</button></div>
      <p class="course-help">${relight ? (node.boss ? 'One extra omen. Win without dying to turn one rare into the trophy.' : 'One extra omen. If a set piece drops, missing slots come first.') : PATRONS[patronFor(c, g.s.patron)] + ' on a perfect finisher.'}</p>`}
    <div class="sail-row">
      <div class="tier-choice">
        <button aria-label="Lower ${descent ? 'depth' : 'tier'}" data-step="-1" ${tier === 0 ? 'disabled' : ''}>−</button>
        <b>${descent ? 'Depth' : 'Tier'} ${tier + 1}</b>
        <button aria-label="Raise ${descent ? 'depth' : 'tier'}" data-step="1" ${tier >= (descent ? g.s.depth : g.s.best) ? 'disabled' : ''}>+</button></div>
      <button id="depart" class="main">${v.length === 0 && best ? 'Rematch' : 'Set sail'}</button>
    </div>`;
}

export function firmament(ui, target, startRelit = true) {
  const g = ui.g, c = g.conquest, s = g.s;
  const realms = realmsFor(c), repeat = g.dev && !s.first;
  const total = Object.keys(BOSSES).filter(id => availableBoss(c, id)).length;
  target = inCampaign(c, target) ? NODES[target.id] : null;
  let chosen = target || (repeat ? g.node : nextNode(c, s.realm)),
    region = chosen === DESCENT ? 'descent' : chosen.key === 'beyond' ? 'beyond' : chosen.realm,
    tier = s.difficulty, depth = s.depth, relight = !!target && startRelit,
    pack = g.practice?.drill || 'usher';
  const root = $('#routes');
  function draw() {
    $('#stay').textContent = g.parked ? 'Crew' : g.docked ? (g.crownLive ? 'Run' : 'Replay') : 'Back';
    const pin = lootRoute(c, s.lootPin);
    const fresh = s.bag.filter(it => it.fresh).length;
    const trials = region === 'beyond', descent = region === 'descent',
      nodes = trials ? TRIALS : REGIONS[region], r = realms.find((r) => r.id === region),
      unlocked = realms.filter((realm) => c.records[realm.id + '.ruler']),
      visits = Object.keys(c.records).filter((id) => NODES[id]?.boss && NODES[id] !== DESCENT && inCampaign(c, NODES[id])).length,
      complete = region === finalRealm && campaignComplete(c),
      count = nodes?.filter((n) => c.records[n.id]).length;
    const options = realms.map((realm, i) => option(realm.id, order(i + 1) + ' · ' + realm.name +
      (openRealm(c, realm.id) ? '' : '  (locked)'), region)).join('');
    root.innerHTML = `<div class="course-tabs"><select aria-label="Realm" id="region">
        ${r ? '' : '<option value="">Realms</option>'}${options}</select>
        <button id="to-gear" class="quiet">Gear${fresh ? ' · ' + fresh + ' new' : ''}</button>
        ${g.dev ? button('descent','Descent',descent) + button('beyond','Beyond',trials) : ''}
        ${g.dev ? `<button id="trial-open" class="quiet">Test builds · Lv ${g.practice.level || s.lvl}</button>` : ''}
        ${canSeeRuns(c) ? `<button id="crown-open" class="${g.crownLive ? 'main' : 'quiet'}">${g.crown?.state === 'between' ? 'Next court' : g.crownLive ? 'Run progress' : 'Crown Runs'}</button>` : ''}
        ${g.report ? '<button class="quiet" id="chart-report">Combat report</button>' : ''}
      </div>
      <div class="course-grid">
        <div class="route-view"><div class="region-title"><small>${g.dev ? 'Practice · ' : complete ? 'Campaign complete · ' : ''}${descent ? 'Trial of the Lamplighter' :
          count + ' / ' + nodes.length + ' cleared'}</small>
        <h3>${r?.name || (descent ? 'The Descent' : 'The Beyond')}</h3>
        <p>${g.parked ? 'Your saved voyage is beyond these two realms. Choose a new voyage to replace it.' :
          complete ? 'Florimond has fallen. Explore both realms or Relight a court to hunt for a trophy.' :
          r ? (c.records[r.id + '.ruler'] ? r.end : r.story) : descent ? 'The procession, the Tide, the altar. Every detour costs time.' : 'Six challenges beyond the chart. Their doors stay open once earned.'}</p></div>
        ${pinnedLoot(g, pin)}
        ${descent ? `<div class="descent-art">${bossArt('lamp')}<h3>Ignace</h3><p>Best depth · ${s.depth}</p></div>` : constellations(c, nodes, chosen)}
        <div class="course-legend"><span>◆ Open</span><span>✓ Cleared</span><span>• Locked</span><span>${visits} / ${total} bosses</span></div>
        </div>
        <aside class="course-panel">${detail(g, chosen, descent ? depth : tier, relight)}
          <button id="route-back" class="quiet">Return to chart</button></aside>
      </div>
      <div class="course-foot">
        ${g.dev ? `<div class="drill-controls">
          <select id="practice-pack" aria-label="Practice enemy pack">
          ${Object.keys(PACKS).map((id) => option(id, packName(id), pack)).join('')}</select>
          <button id="start-pack" class="quiet">Fight pack</button></div>
          <label>Practice kit<select id="kit" aria-label="Practice kit">${kitOptions(g.practice.kit)}</select></label>
          <button id="safe" class="quiet" aria-pressed="${g.practice.safe}">Invulnerable · ${g.practice.safe ? 'On' : 'Off'}</button>
          <button id="wide" class="quiet" aria-pressed="${!!g.practice.wide}">Wide view · ${g.practice.wide ? 'On' : 'Off'}</button>` : ''}
        <label>Patron<select id="patron" aria-label="Patron">${option('', 'Stolen light', s.patron || '')}
        ${unlocked.map((realm) => {
          const id = COURTS[realm.id][4];
          return option(id, BOSSES[id].name.split(', ')[0], s.patron);
        }).join('')}</select></label>
        <button id="socket-link" class="quiet">${s.socket ? omenArt(s.socket.id) + omenName(s.socket.id) + ' · ' + SKILLS[s.socket.skill].name : 'Reliquary · ' + c.fragments.length + ' / 3'}</button>
        ${s.parcel.length ? `<button id="claim">Ship’s hold (${s.parcel.length})</button>` : ''}
      </div>`;
    if (pin) {
      root.querySelector('[data-follow]').onclick = () => {
        chosen = pin.next;
        region = chosen.key === 'beyond' ? 'beyond' : chosen.realm;
        relight = pin.relight;
        draw();
        root.querySelector('[data-sun][aria-pressed=true]')?.focus({ preventScroll: true });
        root.querySelector('.course-panel').scrollIntoView({ block: 'nearest' });
      };
      root.querySelector('[data-unpin]').onclick = () => {
        changePin(g);
        draw();
        $('#region').focus({ preventScroll: true });
      };
    }
    $('#region').onchange = (ev) => {
      if (!realms.some(r => r.id === ev.target.value)) return;
      region = ev.target.value;
      chosen = nextNode(c, region, true);
      draw();
      $('#region').focus({ preventScroll: true });
    };
    $('#route-back').onclick = () => { $('#voyage').scrollTop = 0; };
    if (g.dev) {
      $('#practice-pack').onchange = (ev) => { pack = ev.target.value; };
      $('#kit').onchange = (ev) => { g.practice.kit = ev.target.value; };
      $('#trial-open').onclick = () => practiceSettings(g, threatLevel(chosen, descent ? depth : tier), () => {
        draw();
        $('#trial-open').focus({ preventScroll: true });
      });
      for (const id of ['safe', 'wide']) {
        $('#' + id).onclick = () => {
          g.practice[id] = !g.practice[id];
          draw();
          $('#' + id).focus({ preventScroll: true });
        };
      }
    }
    $('#patron').onchange = (ev) => {
      if (ev.target.value && !unlocked.some(r => COURTS[r.id][4] === ev.target.value)) return;
      s.patron = ev.target.value || null;
      g.save();
      draw();
    };
    if ($('#chart-report')) $('#chart-report').onclick = () => openReport(ui);
    if ($('#crown-open')) $('#crown-open').onclick = () => openCrowns(ui);
    $('#to-gear').onclick = () => ui.openFromChart('gear', 'to-gear', !!fresh);
    $('#socket-link').onclick = toSkills;
    if ($('#claim')) $('#claim').onclick = () => openHold(ui);
  }
  function toSkills(e) {
    ui.skill = s.socket?.skill || 'fissure';
    ui.openFromChart('arts', e.currentTarget.id);
    $('#reliquary')?.scrollIntoView({ block: 'nearest' });
  }
  $('#to-arts').onclick = toSkills;
  root.onclick = async (ev) => {
    const b = ev.target.closest('button');
    if (!b || !root.contains(b)) return;
    const { view, node, sun, step } = b.dataset;
    if (b.id === 'depart' || (g.dev && b.id === 'start-pack')) {
      const v = b.id === 'start-pack' ? drillVoyage(c, s, tier, pack) :
        voyage(c, s, chosen, chosen === DESCENT ? depth : tier, relight);
      if (!v || g.leaving) return;
      if (g.crownLive && !b.dataset.endRun) {
        b.dataset.endRun = '1';
        b.textContent = 'End run and sail';
        return;
      }
      $('#voyage').hidden = true;
      ui.fromChart = false;
      if (await g.depart(v) === false) {
        g.paused = true;
        $('#voyage').hidden = false;
        $('.course-desc').textContent = 'Unable to load this destination. Check the connection and try again.';
        b.textContent = 'Retry';
        b.focus();
      }
      return;
    }
    if (view) {
      if (!g.dev || !['descent', 'beyond'].includes(view)) return;
      region = view;
      chosen = view === 'descent' ? DESCENT : TRIALS.find((t) => !gate(c, t) && !c.records[t.id]) || TRIALS[0];
    } else if (node && inCampaign(c, NODES[node])) chosen = NODES[node];
    else if (sun) relight = sun === 'relight';
    else if (step && chosen === DESCENT) depth = Math.min(s.depth, Math.max(0, depth + Number(step)));
    else if (step) tier = Math.min(s.best, Math.max(0, tier + Number(step)));
    else return;
    sfx('ui');
    const key = b.getAttribute('data-node') ? '[data-node="' + node + '"]' : view ? '[data-view="' + view + '"]' :
      sun ? '[data-sun="' + sun + '"]' : '[data-step="' + step + '"]';
    draw();
    root.querySelector(key)?.focus({ preventScroll: true });
    if (node && matchMedia('(max-width: 930px)').matches) root.querySelector('.course-panel').scrollIntoView();
  };
  ui.redrawChart = draw;
  draw();
  $('#voyage').scrollTop = 0;
  const run = g.crown;
  if (!target && run && ['between', 'complete'].includes(run.state) && run.presented !== run.splits.length) {
    run.presented = run.splits.length;
    openCrowns(ui);
  }
  if (target) {
    root.querySelector('[data-sun][aria-pressed="true"]')?.focus({ preventScroll: true });
    if (matchMedia('(max-width: 930px)').matches) root.querySelector('.course-panel').scrollIntoView();
  }
}

export function reliquary(g, skill) {
  const { socket } = g.s;
  return `<div id="reliquary"><h4>Reliquary · ${SKILLS[skill].tags.join(' · ')}</h4>
    <p>${socket ? 'One socket · ' + omenName(socket.id) + ' on ' + SKILLS[socket.skill].name : 'One shared socket. Choose a stolen omen for this skill.'}</p>
    ${Object.entries(FRAGMENTS).map(([id, d]) => {
      const here = socket?.id === id && socket.skill === skill, have = g.conquest.fragments.includes(id),
        dark = g.conquest.eclipses.includes(id), works = compatible(id, skill),
        ready = have && works && g.s.lvl >= SKILLS[skill].lvl,
        realm = realmsFor(g.conquest).find(r => NODES[r.id + '.secret'].eclipse === id),
        unlock = g.dev ? 'Unlock through the Descent or secret courts.' :
          realm ? 'Clear the hidden court in ' + realm.name + '.' : 'Unavailable in these two realms.';
      return `<div class="gem-row ${here ? 'bound' : ''}">${omenArt(id)}<div><b>${omenName(id)}</b>
        <p>${!have ? d.source : !works ? 'Fits ' + Object.keys(SKILLS).filter((k) => compatible(id,k)).map((k) => SKILLS[k].name).join(', ') : d.light}</p>
        ${have && works ? `<p>Eclipse · ${d.dark}${dark ? '' : ' ' + unlock}</p>` : ''}</div>
        ${ready ? `<div class="faces-choice">${['Light','Eclipse'].map((name,i) => {
          const on = here && !!socket.eclipse === !!i;
          return `<button data-gem="${id}" data-k="gem-${id}-${i}" data-dark="${i}" class="quiet" ${i && !dark ? 'disabled' : ''} aria-pressed="${on}">${on ? 'Remove ' : ''}${name}</button>`;
        }).join('')}</div>` : ''}</div>`;
    }).join('')}</div>`;
}
