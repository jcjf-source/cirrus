import { SETS, SLOTS, STAT, baseName, missingSetPieces, PALETTES, OMENS, SKILLS, BAG_SIZE, itemLevel } from './data.js';
import { REGIONS, TRIALS, DESCENT, NODES, objectiveText, nextNode, gate, voyage, startTier, openRealm, clockTime, setChance, threatLevel,
  realmsFor, inCampaign, availableBoss, finalRealm, campaignComplete } from './atlas.js';
import { secretHint } from './sites.js';
import { BOSSES } from './bosses.js';
import { COURTS } from './roster.js';
import { PATRONS, patronFor } from './campaign.js';
import { regionalPreview, pinnedLoot, changePin } from './hunts.js';
import { huntReward } from './set_hunts.js';
import { lootRoute, pathTo } from './loot_pin.js';
import { chartName, opensAfter, suggestedCourse, neighbour } from './chart_routes.js';
import { drillVoyage, drillSite, PACKS, packName, championKind, championTrait } from './practice.js';
import { omenName } from './fragments.js';
import { TROPHIES, TROPHY_MODS } from './trophies.js';
import { SIGNATURES } from './spoils.js';
import { bossArt, omenArt, isleArt, itemArt, glyph } from './icons.js';
import { sfx } from './audio.js';
import { openReport } from './report_book.js';
import { islandItems, isKept } from './hold.js';
import { openGuide } from './field_guide.js';
import { openHold } from './hold_panel.js';
import { buildSelection } from './loadouts.js';
import { canSeeRuns } from './crown.js';
import { openCrowns } from './crown_panel.js';
import { kitOptions, practiceSettings } from './trial_panel.js';
import { chooseTrial } from './trials.js';

const $ = (s) => document.querySelector(s);
const stacked = matchMedia('(max-width: 930px)');
const option = (key, label, current) => `<option value="${key}" ${current === key ? 'selected' : ''}>${label}</option>`;
const button = (key, label, active) => `<button data-view="${key}" aria-pressed="${active}" class="quiet">${label}</button>`;

function packOptions(pack) {
  const options = pair => Object.keys(PACKS).filter(id => !!championKind(id) === pair)
    .map(id => option(id, packName(id), pack)).join('');
  return `<optgroup label="Enemy packs">${options(false)}</optgroup>
    <optgroup label="Champions with regulars">${options(true)}</optgroup>`;
}
const packAction = id => championKind(id) ? glyph('champion-' + championTrait(id)) + 'Fight pair' : 'Fight pack';
const sailingError = id => `<p id="${id}-error" class="sailing-note" role="alert" hidden>Could not load the destination. Check your connection.</p>`;

const wide = [[8,48],[21,22],[38,15],[55,17],[21,74],[38,78],[55,79],[70,48],[89,36],[55,48],[76,79],[92,79]];
const tall = [[50,7],[19,19],[19,36],[19,53],[81,19],[81,36],[81,53],[50,67],[21,83],[50,44],[53,96],[82,83]];
const beyond = [[18,24],[18,75],[48,24],[48,75],[78,24],[78,75]];
const order = (n) => String(n).padStart(2, '0');

function paths(nodes, xy, c, chosen, unlocks) {
  return nodes.map((n, i) => (n.prev || []).map((id) => {
    const from = nodes.findIndex((q) => q.id === id);
    const [x, y] = xy[from], [u, v] = xy[i];
    const active = (n === chosen && c.records[id]) || (chosen.id === id && unlocks.includes(n));
    return `<path class="${active ? 'course' : c.records[id] ? 'lit' : ''}" d="M${x} ${y}L${u} ${v}"/>`;
  }).join('')).join('');
}

// The two orientations share buttons, so a rotation never loses the selected destination.
function constellations(c, nodes, chosen) {
  const trials = nodes === TRIALS, unlocks = opensAfter(c, chosen);
  const links = trials ? '' : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <g class="long-chart">${paths(nodes, wide, c, chosen, unlocks)}</g><g class="high-chart">${paths(nodes, tall, c, chosen, unlocks)}</g></svg>`;
  return `<div class="constellation ${trials ? 'trials' : ''}" role="group" aria-label="Destinations. Use arrow keys to browse and Enter to inspect.">${links}` +
    nodes.map((node, i) => {
      const [x,y] = (trials ? beyond : wide)[i], [u,v] = trials ? [i % 2 ? 74 : 26, Math.floor(i / 2) * 32 + 16] : tall[i],
        locked = gate(c, node), won = c.records[node.id], secret = locked && node.key === 'secret',
        icon = node.boss ? bossArt(node.boss, !secret) : isleArt(PALETTES[node.pal], i, node.id),
        title = chartName(c, node);
      return `<button style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%" data-node="${node.id}"
        aria-label="${title} · ${won ? 'Cleared' : locked ? 'Locked' : 'Available'}"
        tabindex="${chosen === node ? 0 : -1}" aria-controls="course-details" aria-pressed="${chosen === node}"
        class="destination ${won ? 'won' : locked ? 'locked' : 'available'} ${node.boss ? 'duel-node' : ''}">
        <span>${icon}<i>${won ? '✓' : locked ? '•' : '◆'}</i></span><b>${title}</b></button>`;
    }).join('') + '</div>';
}

function rewards(node, g, relight) {
  const c = g.conquest, cleared = c.records[node.id], bonus = [];
  const piece = huntReward(g.s, node);
  if (piece) bonus.push('Pinned · ' + piece.name + ' guaranteed');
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
  // Campaign bosses show their actual trophy or signature just below.
  if (bonus.length) return bonus.join('  ·  ');
  if (SIGNATURES[node.boss]) return '';
  return node.boss ? 'Court spoils' : 'Rare equipment and shards';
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

function sailingNote(g) {
  if (g.parked) return 'Sailing replaces your saved voyage.';
  if (g.crownLive) return 'Sailing elsewhere ends this Crown Run. You keep collected loot.';
  if (g.dev) return '';
  if (!g.s.finished) return g.s.first ? 'Back returns to the opening fight. Sailing replaces it.' :
    'Sailing now leaves your current fight.';
  const left = g.loot?.filter(l => !l.sift && !l.it.coin && !isKept(l.it, g.s)).length;
  if (!left) return '';
  if (islandItems(g).length) {
    const full = g.s.bag.length >= BAG_SIZE ? 'Bag full · ' : '';
    return `${full}${left} ${left === 1 ? 'item' : 'items'} left behind if you sail. <button type="button" id="review-loot" class="quiet">Review drops</button>`;
  }
  const tip = g.s.bag.length + left > BAG_SIZE ? 'Make room in Gear before going back.' :
    `Go back to collect ${left === 1 ? 'it' : 'them'}.`;
  return `You’ll leave ${left} ${left === 1 ? 'piece' : 'pieces'} of gear behind. ${tip}`;
}

function buildLink(g) {
  if (!g.s.builds?.length) return '';
  const { title, label } = buildSelection(g.s);
  const later = g.practice?.kit ? ' · Practice kit on departure' : '';
  return `<button id="course-builds" class="quiet">${glyph('outfit')}
    <span><small>${label}${later}</small><b>${title}</b></span><span>Builds ›</span></button>`;
}

function detail(g, node, tier, relight, raised) {
  const c = g.conquest, locked = gate(c, node), descent = node === DESCENT;
  const best = descent ? g.s.times[tier + 1] : c.records[node.id];
  const boss = BOSSES[node.boss], hidden = locked && node.key === 'secret';
  const desc = descent ? 'Take the procession’s flame. Break the Tide, then bind it at the altar or race Ignace.' :
    hidden ? secretHint(node.realm) : boss ? boss.lines?.[1] || 'Face the Kindly Light beneath the broken halo.' : objectiveText(node);
  const image = node.boss ? bossArt(node.boss, !hidden) : isleArt(PALETTES[node.pal], 20, node.id);
  const v = voyage(c, g.s, node, tier, relight, 1);
  const distance = !v ? 'Locked' : v.length ? `${v.length} approach ${v.length === 1 ? 'island' : 'islands'}` : 'Direct to court';
  const title = hidden ? 'Hidden court' : boss?.name || node.name;
  const heading = `<div class="course-title">${image}<div>
    <small>${node.type}${best ? ' · Best ' + (descent ? clockTime(best) : 'tier ' + best) : ''}</small>
    <h3 id="course-name" tabindex="-1">${title}</h3><span>${distance}</span></div>
    <button id="route-back" class="quiet" aria-label="Return to chart">Chart</button></div>
    <p class="course-desc">${desc}</p>`;
  if (locked) {
    const [next] = pathTo(c, node);
    return heading + `<p class="course-lock">${locked} to unlock.</p>` +
      (next ? `<button class="quiet" data-route="${next.id}">Show next step · ${chartName(c, next)}</button>` : '');
  }
  const unlocks = opensAfter(c, node).map(n => chartName(c, n));
  const warning = sailingNote(g), bonus = rewards(node, g, relight);
  const threat = threatLevel(node, v.tier), il = itemLevel(threat, g.practice?.level || g.s.lvl);
  const omens = v.omens.map((id) => OMENS.find((o) => o.id === id));
  const luck = Math.round((omens.reduce((n, o) => n * o.loot, 1) - 1) * 100);
  return heading + `${unlocks.length ? `<p class="course-opens">Opens <b>${unlocks.join(' · ')}</b></p>` : ''}
    <div class="course-loot"><small>Threat ${threat + 1} · Gear Lv ${il} · +${luck}% omen bonus</small>${bonus ? `<p>${bonus}</p>` : ''}${regionalPreview(g.s, node, relight, il)}${trophyPreview(node, relight, il)}</div>
    <div class="course-omens">${omens.map((o) => `<div class="omen">${omenArt(o.id)}<span><b>${o.name}</b> ${o.text}</span></div>`).join('')}</div>
    ${descent ? '' : `<div class="sun-choice" role="group" aria-label="Choose the sun for this voyage">
      <button class="quiet" data-sun="carry" aria-pressed="${!relight}">${glyph('carry')}<span>Carry sun<small>Miracle</small></span></button>
      <button class="quiet" data-sun="relight" aria-pressed="${relight}">${glyph('relight')}<span>Relight<small>+1 omen</small></span></button></div>
      <p class="course-help" role="status">${relight ? (TROPHIES[node.boss] ? 'One extra omen. Win without dying to turn one rare into the trophy.' : 'One extra omen. If a set piece drops, missing slots come first.') : PATRONS[patronFor(c, g.s.patron)] + ' on a perfect finisher.'}</p>`}
    ${buildLink(g)}
    ${warning ? `<p class="sailing-note" id="sailing-note">${warning}</p>` : ''}
    ${raised ? '<p class="tier-hint">One tier above your best here. Lower it if you like.</p>' : ''}
    ${sailingError('depart')}
    <div class="sail-row">
      <div class="tier-choice">
        <button aria-label="Lower ${descent ? 'depth' : 'tier'}" data-step="-1" ${tier === 0 ? 'disabled' : ''}>−</button>
        <b role="status">${descent ? 'Depth' : 'Tier'} ${tier + 1}</b>
        <button aria-label="Raise ${descent ? 'depth' : 'tier'}" data-step="1" ${tier >= (descent ? g.s.depth : g.s.best) ? 'disabled' : ''}>+</button></div>
      ${!g.dev && !descent && tier < g.s.best ? `<button id="tier-next" class="quiet" data-step="${g.s.best - tier}">Try Tier ${g.s.best + 1}</button>` : ''}
      <button id="depart" class="main" ${warning ? 'aria-describedby="sailing-note"' : ''}>${v.length === 0 && best ? 'Rematch' : 'Set sail'}</button>
    </div>`;
}

export function firmament(ui, target, startRelit = true) {
  const g = ui.g, c = g.conquest, s = g.s;
  const realms = realmsFor(c), repeat = g.dev && !s.first;
  const total = Object.keys(BOSSES).filter(id => availableBoss(c, id)).length;
  target = inCampaign(c, target) ? NODES[target.id] : null;
  let chosen = target || (repeat ? g.node : suggestedCourse(c, s, g.report)),
    region = chosen === DESCENT ? 'descent' : chosen.key === 'beyond' ? 'beyond' : chosen.realm,
    // Until the player sets a tier, each site suggests its own. Practice stays where it was put.
    picked = !!g.dev, tier = picked ? s.difficulty : startTier(c, s, chosen), depth = s.depth, relight = !!target && startRelit,
    pack = g.practice?.drill || 'usher', previewPack = !!g.practice?.drill && !target;
  function selectSite(node) {
    chosen = node;
    if (!picked) tier = startTier(c, s, node);
    previewPack = false;
  }
  const root = $('#routes'), chart = $('#voyage');
  const selected = () => root.querySelector('.destination[aria-pressed=true]');
  const panel = () => detail(g, chosen, chosen === DESCENT ? depth : tier, relight, !picked && tier > s.difficulty);
  function inspect() {
    $('#course-name').focus({ preventScroll: true });
    $('#course-details').scrollIntoView({ block: stacked.matches ? 'start' : 'nearest' });
  }
  function showCourse(node, light = relight) {
    if (!inCampaign(c, node)) return;
    selectSite(node);
    region = node.key === 'beyond' ? 'beyond' : node.realm;
    relight = light;
    sfx('destination');
    draw();
    inspect();
  }
  function backToMap() {
    const focus = selected() || $('#region');
    focus.focus({ preventScroll: true });
    chart.scrollTop = 0;
    focus.scrollIntoView({ block: 'nearest' });
  }
  function draw() {
    $('#stay').textContent = g.parked ? 'Crew' : g.docked ? (g.crownLive ? 'Run' : 'Replay') : 'Back';
    const pin = lootRoute(c, s.lootPin, s);
    const fresh = s.bag.filter(it => it.fresh).length;
    const trials = region === 'beyond', descent = region === 'descent',
      nodes = trials ? TRIALS : REGIONS[region], r = realms.find((r) => r.id === region),
      unlocked = realms.filter((realm) => c.records[realm.id + '.ruler']),
      visits = Object.keys(c.records).filter((id) => NODES[id]?.boss && NODES[id] !== DESCENT && inCampaign(c, NODES[id])).length,
      complete = region === finalRealm && campaignComplete(c),
      count = nodes?.filter((n) => c.records[n.id]).length;
    const options = realms.map((realm, i) => option(realm.id, order(i + 1) + ' · ' + realm.name +
      (openRealm(c, realm.id) ? '' : '  (locked)'), region)).join('');
    const fork = r && c.records[r.id + '.arrival'] && !c.records[r.id + '.a'] && !c.records[r.id + '.b'];
    root.innerHTML = `<div class="course-tabs"><select aria-label="Realm" id="region">
        ${r ? '' : '<option value="">Realms</option>'}${options}</select>
        ${g.dev ? button('descent','Descent',descent) + button('beyond','Beyond',trials) : ''}
        <div class="course-tools">
          <button id="to-gear" class="quiet">${glyph('gear')}<span>Gear${fresh ? `<small> · ${fresh} new</small>` : ''}</span></button>
          <button id="chart-guide" class="quiet">${glyph('bestiary')}<span>Field guide</span></button>
          ${g.report ? `<button class="quiet" id="chart-report">${glyph('report')}<span>Combat report</span></button>` : ''}
          ${canSeeRuns(c) ? `<button id="crown-open" class="${g.crownLive ? 'main' : 'quiet'}">${glyph('crown')}<span>${g.crown?.state === 'between' ? 'Next court' : g.crownLive ? 'Run progress' : 'Crown Runs'}</span></button>` : ''}
        </div>
      </div>
      <div class="course-grid">
        <div class="route-view" data-realm="${region}"><div class="region-title"><small>${g.dev ? 'Practice · ' : complete ? 'Campaign complete · ' : ''}${descent ? 'Trial of the Lamplighter' :
          count + ' / ' + nodes.length + ' cleared'}</small>
        <h3>${r?.name || (descent ? 'The Descent' : 'The Beyond')}</h3>
        <p>${g.parked ? 'Your saved voyage is beyond these two realms. Choose a new voyage to replace it.' :
          complete ? 'Florimond has fallen. Explore both realms or Relight a court to hunt for a trophy.' :
          fork ? 'Follow either path. Win one duel to reach the gate or both to unlock a bounty.' :
          r ? (c.records[r.id + '.ruler'] ? r.end : r.story) : descent ? 'The procession, the Tide, the altar. Every detour costs time.' : 'Six challenges beyond the chart. Their doors stay open once earned.'}</p></div>
        <button class="quiet" id="course-preview" aria-controls="course-details">Preview · ${chartName(c, chosen)}</button>
        ${pinnedLoot(g, pin)}
        ${descent ? `<div class="descent-art">${bossArt('lamp')}<h3>Ignace</h3><p>Best depth · ${s.depth}</p></div>` : constellations(c, nodes, chosen)}
        <div class="course-legend"><span>◆ Open</span><span>✓ Cleared</span><span>• Locked</span><span>${visits} / ${total} bosses</span></div>
        </div>
        <aside class="course-panel" id="course-details" aria-labelledby="course-name">${panel()}</aside>
      </div>
      <div class="course-foot">
        <label>Patron<select id="patron" aria-label="Patron">${option('', 'Stolen light', s.patron || '')}
        ${unlocked.map((realm) => {
          const id = COURTS[realm.id][4];
          return option(id, BOSSES[id].name.split(', ')[0], s.patron);
        }).join('')}</select></label>
        <button id="socket-link" class="quiet">${s.socket ? omenArt(s.socket.id) + omenName(s.socket.id) + ' · ' + SKILLS[s.socket.skill].name :
          glyph('reliquary') + (c.fragments.length ? 'Equip fragment' : 'Reliquary') + ' · ' + c.fragments.length + ' / 3'}</button>
        ${g.report?.result === 'clear' ? `<button id="chart-spoils" class="quiet">${glyph('spoils')}Spoils</button>` : ''}
        ${s.parcel.length ? `<button id="claim" class="quiet">${glyph('hold')}Ship’s hold (${s.parcel.length})</button>` : ''}
      </div>
      ${g.dev ? `<div class="course-foot practice-foot">
          <button id="trial-open" class="quiet">Test builds · Lv ${g.practice.level || s.lvl}</button>
          ${sailingError('start-pack')}
          <div class="drill-controls">
          <select id="practice-pack" aria-label="Practice enemy pack">${packOptions(pack)}</select>
          <button id="start-pack" class="quiet">${packAction(pack)}</button></div>
          <label>Practice kit<select id="kit" aria-label="Practice kit">${kitOptions(g.practice.kit)}</select></label>
          <button id="safe" class="quiet" aria-pressed="${g.practice.safe}">Invulnerable · ${g.practice.safe ? 'On' : 'Off'}</button>
          <button id="wide" class="quiet" aria-pressed="${!!g.practice.wide}">Wide view · ${g.practice.wide ? 'On' : 'Off'}</button>
        </div>` : ''}`;
    if (pin) {
      root.querySelector('[data-follow]').onclick = () => showCourse(pin.next, pin.relight);
      root.querySelector('[data-unpin]').onclick = () => {
        changePin(g);
        draw();
        $('#region').focus({ preventScroll: true });
      };
    }
    $('#region').onchange = (ev) => {
      if (!realms.some(r => r.id === ev.target.value)) return;
      region = ev.target.value;
      selectSite(openRealm(c, region) ? nextNode(c, region, true) : REGIONS[region][0]);
      draw();
      $('#region').focus({ preventScroll: true });
    };
    $('#course-preview').onclick = inspect;
    if (g.dev) {
      $('#practice-pack').onchange = (ev) => {
        pack = ev.target.value;
        previewPack = true;
        const start = $('#start-pack');
        delete start.dataset.endRun;
        $('#start-pack-error').hidden = true;
        start.removeAttribute('aria-describedby');
        start.innerHTML = packAction(pack);
      };
      $('#kit').onchange = ev => {
        const previous = g.practice.level;
        chooseTrial(g.practice, ev.target.value, s.lvl);
        if (previous !== g.practice.level || s.builds?.length) {
          draw();
          $('#kit').focus({ preventScroll: true });
        }
      };
      $('#trial-open').onclick = () => practiceSettings(g, {
        course: { name: chartName(c, chosen), threat: threatLevel(chosen, descent ? depth : tier) },
        pack: { name: packName(pack), threat: threatLevel(drillSite(pack), tier) },
        previewPack,
      }, forPack => {
        previewPack = forPack;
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
    const patronEffect = () => 'Carry sun · ' + PATRONS[patronFor(c, s.patron)] + ' on a perfect finisher.';
    $('#patron').title = patronEffect();
    $('#patron').onchange = (ev) => {
      if (ev.target.value && !unlocked.some(r => COURTS[r.id][4] === ev.target.value)) return;
      s.patron = ev.target.value || null;
      ev.target.title = patronEffect();
      g.save();
      updatePanel();
    };
    if ($('#chart-report')) $('#chart-report').onclick = () => openReport(ui);
    if ($('#chart-spoils')) $('#chart-spoils').onclick = () => openReport(ui, 'spoils');
    $('#chart-guide').onclick = () => openGuide(ui);
    if ($('#crown-open')) $('#crown-open').onclick = () => openCrowns(ui, showCourse);
    $('#to-gear').onclick = () => ui.openFromChart('gear', 'to-gear', !!fresh);
    $('#socket-link').onclick = toSkills;
    if ($('#claim')) $('#claim').onclick = () => openHold(ui);
  }
  // Keep the selected site, expanded reward and the control under the
  // player's finger steady when a different sun changes the panel height.
  function updatePanel(control) {
    const box = $('#course-details'), expanded = box.querySelector('details[open]');
    const top = control?.getBoundingClientRect().top;
    box.innerHTML = panel();
    if (expanded) box.querySelector('details')?.setAttribute('open', '');
    if (!control) return;
    const { sun, step } = control.dataset;
    const next = box.querySelector(sun ? `[data-sun="${sun}"]` : `[data-step="${step}"]`) || box.querySelector('[data-step]:enabled');
    chart.scrollTop += next.getBoundingClientRect().top - top;
    const focus = next.disabled ? box.querySelector('[data-step]:enabled') : next;
    focus?.focus({ preventScroll: true });
  }
  function toSkills(e) {
    ui.skill = s.socket?.skill || 'fissure';
    ui.openFromChart('arts', e.currentTarget.id);
    if (e.currentTarget.id === 'socket-link') $('#jump-reliquary')?.click();
  }
  $('#to-arts').onclick = toSkills;
  chart.onkeydown = ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return;
    // The chart covers the battle HUD, so Tab should never land on a hidden skill.
    if (ev.key === 'Tab') {
      const stops = [...chart.querySelectorAll('button:enabled,select:enabled,summary')]
        .filter(b => b.tabIndex >= 0 && b.getClientRects().length);
      const first = stops[0], last = stops.at(-1);
      if (ev.target === (ev.shiftKey ? first : last)) {
        ev.preventDefault();
        (ev.shiftKey ? last : first).focus();
      }
      return;
    }
    if (ev.key === 'Escape' && stacked.matches && ev.target.closest('#course-details')) {
      ev.preventDefault();
      ev.stopPropagation();
      return backToMap();
    }
    if (!ev.target.matches('[data-node]') || !ev.key.startsWith('Arrow')) return;
    ev.preventDefault();
    const list = [...root.querySelectorAll('[data-node]')];
    const i = neighbour(list.map(b => b.getBoundingClientRect()), list.indexOf(ev.target), ev.key);
    if (i < 0) return;
    selectSite(NODES[list[i].dataset.node]);
    sfx('destination');
    draw();
    selected().focus({ preventScroll: true });
    selected().scrollIntoView({ block: 'nearest' });
  };
  root.onclick = async (ev) => {
    const b = ev.target.closest('button');
    if (!b || !root.contains(b)) return;
    const { view, node, sun, step, route } = b.dataset;
    if (b.id === 'route-back') return backToMap();
    if (b.id === 'course-builds') return ui.openFromChart('builds', b.id);
    if (b.id === 'review-loot') return openHold(ui, undefined, true);
    if (route) return showCourse(NODES[route]);
    if (b.id === 'depart' || (g.dev && b.id === 'start-pack')) {
      const v = b.id === 'start-pack' ? drillVoyage(c, s, tier, pack) :
        voyage(c, s, chosen, chosen === DESCENT ? depth : tier, relight);
      if (!v || g.leaving) return;
      // A suggested tier is for this rematch only. It never follows the hero to new ground.
      if (!picked && chosen !== DESCENT) v.difficulty = s.difficulty;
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
        const error = $('#' + b.id + '-error');
        error.hidden = false;
        b.setAttribute('aria-describedby', error.id + (b.id === 'depart' && $('#sailing-note') ? ' sailing-note' : ''));
        b.textContent = 'Retry';
        b.focus();
        b.scrollIntoView({ block: 'center' });
      }
      return;
    }
    if (view) {
      if (!g.dev || !['descent', 'beyond'].includes(view)) return;
      region = view;
      selectSite(view === 'descent' ? DESCENT : TRIALS.find((t) => !gate(c, t) && !c.records[t.id]) || TRIALS[0]);
      sfx('ui');
      draw();
      root.querySelector(`[data-view="${view}"]`).focus({ preventScroll: true });
    } else if (node && inCampaign(c, NODES[node])) {
      selectSite(NODES[node]);
      sfx('destination');
      draw();
      if (stacked.matches || !ev.detail) inspect();
      else selected().focus({ preventScroll: true });
    } else if (sun || step) {
      if (sun) relight = sun === 'relight';
      else if (chosen === DESCENT) depth = Math.min(s.depth, Math.max(0, depth + Number(step)));
      else {
        picked = true;
        tier = Math.min(s.best, Math.max(0, tier + Number(step)));
      }
      sfx(sun || 'ui');
      updatePanel(b);
    }
  };
  ui.redrawChart = () => {
    const was = root.contains(document.activeElement) && document.activeElement.id;
    const expanded = root.querySelector('#course-details details[open]');
    draw();
    if (expanded) root.querySelector('#course-details details')?.setAttribute('open', '');
    if (was) (document.getElementById(was) || $('#to-gear')).focus({ preventScroll: true });
  };
  draw();
  $('#voyage').scrollTop = 0;
  const run = g.crown;
  if (!target && run && ['between', 'complete'].includes(run.state) && run.presented !== run.splits.length) {
    run.presented = run.splits.length;
    $('#crown-open')?.focus({ preventScroll: true });
    openCrowns(ui, showCourse);
  }
  if (target) inspect();
  else if (!$('dialog[open]')) (stacked.matches ? $('#course-preview') : selected() || $('#region')).focus({ preventScroll: true });
}
