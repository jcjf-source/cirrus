// The route is a list of normal rematches. The chart and bag remain
// available at every stop. Only a successful departure starts the next leg.
import { NODES, gate, threatLevel, voyage } from './atlas.js';
import { BOSSES } from './bosses.js';
import { OMENS } from './data.js';
import { bossArt, omenArt } from './icons.js';
import { CROWNS, missingCourts, newRun, nextCourt, recordKey, runLive, timeText } from './crown.js';
import { ranks } from './leaderboard.js';
import { leaderboardPanel } from './leaderboard_panel.js';

const $ = id => document.getElementById(id);
const label = id => BOSSES[NODES[id].boss].name.split(', ')[0];
const percent = n => Math.max(1, Math.round(n * 100)) + '%';
const sun = relight => relight ? 'Relight' : 'Carry';

function records(hero, key, relight) {
  const best = hero.crowns?.[recordKey(key, relight)];
  const stat = (name, text) => `<div><small>${name}</small><b>${text}</b></div>`;
  const rank = tier => tier ? 'Tier ' + tier : '—';
  return `<div class="crown-record">
    <h3>${sun(relight)} · Personal best</h3>
    ${best ? `<div class="crown-numbers">
      ${stat('Highest tier', best.tier)}${stat('Time at this tier', timeText(best.ms))}
      ${stat('No drinks', rank(best.dry))}${stat('No hits', rank(best.untouched))}
    </div><p>${best.wins} ${best.wins === 1 ? 'victory' : 'victories'}</p>` :
    '<p>Finish to record your tier and time. Earn separate marks for taking no hits and using no drinks.</p>'}
  </div>`;
}

function courts(chart, plan) {
  return CROWNS[plan.key].stops.map((id, i) => {
    const node = NODES[id], locked = !chart.records[id], hidden = node.key === 'secret' && gate(chart, node);
    const split = plan.splits[i], here = i === plan.splits.length && plan.state !== 'ready';
    const state = locked ? 'Unbeaten' : split ? timeText(split.ms) : here ?
      plan.state === 'active' ? 'In battle' : plan.state === 'failed' ? 'Fallen' : 'Next' :
      'Threat ' + (threatLevel(node, plan.tier) + 1);
    return `<li class="${split ? 'won' : here ? 'current' : locked ? 'locked' : ''}">
      <small>${i + 1}</small>${bossArt(node.boss, !hidden)}
      <div><b>${hidden ? 'Hidden court' : label(id)}</b>
        <small>${split ? percent(split.health) + ' life · ' + split.hits + (split.hits === 1 ? ' hit' : ' hits') :
          (node.realm === 'shelf' ? 'Shelf' : 'Orchards') + ' · ' + node.type}</small></div>
      <span>${state}</span></li>`;
  }).join('');
}

function nextPreview(g, run) {
  if (run.state === 'complete' || run.state === 'failed') return '';
  const id = CROWNS[run.key].stops[run.splits.length];
  const v = voyage(g.conquest, g.s, NODES[id], run.tier, run.relight, 1);
  if (!v || !g.conquest.records[id]) return '';
  return `<div class="crown-next"><h3>${run.state === 'active' ? 'Now' : 'Next'} · ${label(id)}</h3>
    ${v.omens.map(o => {
      const omen = OMENS.find(q => q.id === o);
      return `<div>${omenArt(o)}<p><b>${omen.name}</b> ${omen.text}</p></div>`;
    }).join('')}</div>`;
}

function setup(g, plan) {
  const steps = Array.from({ length: g.s.best + 1 }, (_, k) => `<option value="${k}" ${plan.tier === k ? 'selected' : ''}>Tier ${k + 1}</option>`);
  return `<div class="crown-routes" role="group" aria-label="Crown routes">${Object.entries(CROWNS).map(([key, r]) => {
    const count = r.stops.length - missingCourts(g.conquest, key).length;
    return `<button data-crown="${key}" class="quiet" aria-pressed="${key === plan.key}">
      ${r.name}<small>${count} / ${r.stops.length} beaten</small></button>`;
  }).join('')}</div>
  <div class="crown-select">
    <select id="crown-tier" aria-label="Run tier">${steps.join('')}</select>
    <select id="crown-sun" aria-label="Sun for every court">
      <option value="carry">Carry</option><option value="relight" ${plan.relight ? 'selected' : ''}>Relight</option>
    </select>
  </div>`;
}

export function openCrowns(ui, retry) {
  if ($('crown-book')) return;
  const g = ui.g, hero = g.s;
  const defaultKey = hero.realm === 'orchards' && !missingCourts(g.conquest, 'orchards').length ? 'orchards' : 'shelf';
  let plan = retry || g.crown || newRun(defaultKey, hero.difficulty, false);
  let confirm = false, error = !!retry;
  const modal = document.createElement('dialog');
  modal.id = 'crown-book';
  modal.setAttribute('aria-labelledby', 'crown-title');
  modal.innerHTML = `<div class="report-top"><h2 id="crown-title">Crown Runs</h2>
      <button id="crown-close" aria-label="Back to chart"></button></div>
      <div class="crown-scroll scroll"></div>`;
  document.body.append(modal);
  const body = modal.querySelector('.crown-scroll');
  const board = ranks.on && !g.dev ? leaderboardPanel() : null;
  const close = () => {
    modal.close();
    modal.remove();
  };
  const depart = async () => {
    const v = nextCourt(g.conquest, hero, plan);
    if (!v || g.leaving) return;
    close();
    $('voyage').hidden = true;
    ui.fromChart = false;
    if (await g.depart(v) === false) {
      g.paused = true;
      $('voyage').hidden = false;
      ui.redrawChart();
      openCrowns(ui, plan);
    }
  };
  function draw(focus) {
    const route = CROWNS[plan.key], ready = plan.state === 'ready', complete = plan.state === 'complete';
    const count = plan.splits.length, locked = missingCourts(g.conquest, plan.key).length;
    const title = complete ? 'Run complete' : plan.state === 'failed' ? 'Run ended' :
      plan.state === 'active' ? 'Court ' + (count + 1) : count + ' / ' + route.stops.length + ' defeated';
    const action = ready || plan.state === 'between' ?
      `<button id="crown-start" class="main" ${locked ? 'disabled' : ''}>${ready ? 'Start run' : 'Sail to next court'}</button>` :
      plan.state === 'active' ? '<button id="crown-return" class="main">Return to battle</button>' :
      '<button id="crown-new" class="main">Choose another run</button>';
    const running = runLive(plan);
    const retire = confirm ? '<button id="crown-end">End run and keep loot</button><button id="crown-cancel">Keep going</button>' :
      '<button id="crown-retire" class="quiet">End run</button>';
    const message = locked ? 'Defeat the unbeaten courts on the chart to unlock this route.' :
      plan.state === 'failed' ? 'The run is over. The current court is now an ordinary rematch. Your earlier victories still count.' :
      complete ? (plan.improved || 'Victory') + (plan.flasks === 3 ? ' · No drinks' : '') + (!plan.hits ? ' · No hits' : '') :
      (plan.relight ? 'Relight every court for extra omens and deathless trophies.' : 'Carry the sun for patron miracles and a chance at boss rares.');
    body.innerHTML = `${ready ? setup(g, plan) : `<div class="crown-result">
      <div><small>${route.name} · Tier ${plan.tier + 1} · ${sun(plan.relight)}</small><h3>${title}</h3></div>
      <div><small>Elapsed</small><b>${timeText(plan.ms)}</b></div>
      <div><small>${plan.state === 'active' ? 'Starting life' : 'Life carried'}</small><b>${percent(plan.health)}</b></div>
      <div><small>Drinks left</small><b>${plan.flasks} / 3</b></div></div>`}
      <div class="crown-main">
        <div class="crown-plan">
          <p class="crown-rule">One life · Three drinks · ${route.stops.length} courts</p>
          <p>${message}</p>
          <div class="crown-actions">${confirm ? '' : action}${running ? retire : ''}</div>
          ${error ? '<p role="alert">That court could not load. Your progress is intact. Try again.</p>' : ''}
          ${nextPreview(g, plan)}
          ${records(hero, plan.key, plan.relight)}
        </div>
        <ol class="crown-stops">${courts(g.conquest, plan)}</ol>
      </div>
      <p class="crown-help">Your life percentage at each victory carries forward. Drinks never refill. Between-fight recovery is off. Gear and skill healing still work. Each fight pays its usual rewards.</p>
      <p class="crown-help">${g.dev ? 'Practice runs are temporary.' : 'The game saves between courts. Records track your fastest time at the highest tier. Menus and cinematics pause the clock.'} Reloading mid-fight ends the run. You keep earned loot.</p>`;
    for (const b of body.querySelectorAll('[data-crown]')) b.onclick = () => {
      plan = newRun(b.dataset.crown, plan.tier, plan.relight);
      error = false;
      draw('[aria-pressed=true]');
    };
    if (ready) {
      $('crown-tier').onchange = () => { plan.tier = +$('crown-tier').value; draw('#crown-tier'); };
      $('crown-sun').onchange = () => { plan.relight = $('crown-sun').value === 'relight'; draw('#crown-sun'); };
    }
    if ($('crown-start')) $('crown-start').onclick = depart;
    if ($('crown-return')) $('crown-return').onclick = () => {
      close();
      $('stay').click();
    };
    if ($('crown-new')) $('crown-new').onclick = () => {
      plan = newRun(plan.key, plan.tier, plan.relight);
      draw('[aria-pressed=true]');
      body.scrollTop = 0;
    };
    if ($('crown-retire')) $('crown-retire').onclick = () => { confirm = true; draw('#crown-cancel'); };
    if ($('crown-cancel')) $('crown-cancel').onclick = () => { confirm = false; draw('#crown-retire'); };
    if ($('crown-end')) $('crown-end').onclick = () => {
      g.crown = null;
      delete g.s.crownStop;
      g.save();
      close();
      ui.redrawChart();
      $('crown-open')?.focus({ preventScroll: true });
    };
    if (board) {
      body.querySelector('.crown-main').after(board.el);
      board.show(plan);
    }
    if (focus) body.querySelector(focus)?.focus({ preventScroll: true });
  }
  $('crown-close').onclick = close;
  modal.onclose = () => modal.remove();
  draw();
  modal.showModal();
}
