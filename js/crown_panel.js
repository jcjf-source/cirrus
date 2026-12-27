// The route is a list of normal rematches. The chart and bag remain
// available at every stop. Only a successful departure starts the next leg.
import { NODES, threatLevel, voyage } from './atlas.js';
import { OMENS } from './data.js';
import { bossArt, omenArt, glyph } from './icons.js';
import { chartName } from './chart_routes.js';
import { hiddenCourt, pathTo } from './loot_pin.js';
import { sfx } from './audio.js';
import { CROWNS, missingCourts, newRun, nextCourt, recordKey, runLive, timeText } from './crown.js';
import { ranks } from './leaderboard.js';
import { leaderboardPanel } from './leaderboard_panel.js';

const $ = id => document.getElementById(id);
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
    const node = NODES[id], locked = !chart.records[id];
    const split = plan.splits[i], here = i === plan.splits.length && plan.state !== 'ready';
    const state = locked ? 'Unbeaten' : split ? timeText(split.ms) : here ?
      plan.state === 'active' ? 'In battle' : plan.state === 'failed' ? 'Fallen' : 'Next' :
      'Threat ' + (threatLevel(node, plan.tier) + 1);
    return `<li class="${split ? 'won' : here ? 'current' : locked ? 'locked' : ''}" ${here ? 'aria-current="step"' : ''}>
      <small>${i + 1}</small>${bossArt(node.boss, !hiddenCourt(chart, node))}
      <div><b>${chartName(chart, node)}</b>
        <small>${split ? percent(split.health) + ' life · ' + split.flasks + (split.flasks === 1 ? ' drink left' : ' drinks left') + ' · ' + split.hits + (split.hits === 1 ? ' hit' : ' hits') :
          (node.realm === 'shelf' ? 'Shelf' : 'Orchards') + ' · ' + node.type}</small></div>
      <span>${state}</span></li>`;
  }).join('');
}

function nextPreview(g, run) {
  if (run.state === 'complete' || run.state === 'failed') return '';
  const id = CROWNS[run.key].stops[run.splits.length];
  const v = voyage(g.conquest, g.s, NODES[id], run.tier, run.relight, 1);
  if (!v || !g.conquest.records[id]) return '';
  return `<div class="crown-next"><h3>${run.state === 'active' ? 'Now' : 'Next'} · ${chartName(g.conquest, NODES[id])}</h3>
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
    <label class="crown-sun">${glyph(plan.relight ? 'relight' : 'carry')}
      <select id="crown-sun" aria-label="Sun for every court">
        <option value="carry">Carry</option><option value="relight" ${plan.relight ? 'selected' : ''}>Relight</option>
      </select></label>
  </div>`;
}

export function openCrowns(ui, showCourse, retry) {
  if ($('crown-book')) return;
  const g = ui.g, hero = g.s;
  const preferOrchards = hero.realm === 'orchards' || missingCourts(g.conquest, 'shelf').length > 0;
  const defaultKey = preferOrchards && !missingCourts(g.conquest, 'orchards').length ? 'orchards' : 'shelf';
  let plan = retry || g.crown || newRun(defaultKey, hero.difficulty, false);
  let confirm = false, error = !!retry;
  const modal = document.createElement('dialog');
  modal.id = 'crown-book';
  modal.setAttribute('aria-labelledby', 'crown-title');
  modal.innerHTML = `<div class="report-top"><h2 id="crown-title">${glyph('crown')}Crown Runs</h2>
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
      openCrowns(ui, showCourse, plan);
    }
  };
  function draw(focus) {
    const route = CROWNS[plan.key], ready = plan.state === 'ready', complete = plan.state === 'complete';
    const count = plan.splits.length, missing = missingCourts(g.conquest, plan.key);
    const goal = NODES[missing[0]], [next] = goal ? pathTo(g.conquest, goal) : [];
    const active = plan.state === 'active', failed = plan.state === 'failed';
    const time = plan.ms + (active ? Math.round((g.report?.seconds || 0) * 1000) : 0);
    const life = failed ? '0%' : percent(active ? g.p.hp / g.st.life : plan.health);
    const title = complete ? 'Run complete' : plan.state === 'failed' ? 'Run ended' :
      plan.state === 'active' ? 'Court ' + (count + 1) : count + ' / ' + route.stops.length + ' defeated';
    const save = g.dev ? 'Practice runs are temporary. Personal records stay unchanged.' :
      g.saveIssue ? 'Saving is unavailable. Reloading may lose this run.' :
      active ? 'Reloading now ends this run.' : 'Saves between courts. Reloading mid-fight ends the run.';
    const action = ready || plan.state === 'between' ?
      `<button id="crown-start" class="main" ${missing.length ? 'disabled' : 'aria-describedby="crown-save"'}>${ready ? 'Start run' : 'Sail to next court'}</button>` :
      plan.state === 'active' ? '<button id="crown-return" class="main">Return to battle</button>' :
      '<button id="crown-new" class="main">Choose another run</button>';
    const running = runLive(plan);
    const retire = confirm ? '<button id="crown-end">End run and keep loot</button><button id="crown-cancel">Keep going</button>' :
      '<button id="crown-retire" class="quiet">End run</button>';
    const message = goal ? `Defeat ${chartName(g.conquest, goal)}${missing.length > 1 ? ' and ' + (missing.length - 1) + ' more' : ''} to unlock this route.` :
      plan.state === 'failed' ? 'The run is over. The current court is now an ordinary rematch. Your earlier victories still count.' :
      complete ? (plan.improved || 'Victory') + (plan.flasks === 3 ? ' · No drinks' : '') + (!plan.hits ? ' · No hits' : '') :
      (plan.relight ? 'Relight every court for extra omens and deathless trophies.' : 'Carry the sun for patron miracles and a chance at boss rares.');
    body.innerHTML = `${ready ? setup(g, plan) : `<div class="crown-result">
      <div><small>${route.name} · Tier ${plan.tier + 1} · ${sun(plan.relight)}</small><h3>${title}</h3></div>
      <div><small>${failed ? 'Time in won courts' : 'Elapsed'}</small><b>${timeText(time)}</b></div>
      <div><small>${active || failed ? 'Life left' : 'Life carried'}</small><b>${life}</b></div>
      <div><small>Drinks left</small><b>${plan.flasks} / 3</b></div></div>`}
      <div class="crown-main">
        <div class="crown-plan">
          <p class="crown-rule">One life · Three drinks · ${route.stops.length}&nbsp;courts</p>
          <p role="status">${message}</p>
          ${next ? `<button id="crown-find" class="quiet">Show next step · ${chartName(g.conquest, next)}</button>` : ''}
          ${!goal && (ready || running) ? `<p id="crown-save" class="${g.saveIssue || active ? 'sailing-note' : 'crown-help'}">${save}</p>` : ''}
          ${ready && !goal && !g.dev && (g.parked || !hero.finished) ?
            `<p class="sailing-note">Starting a run ${g.parked ? 'replaces your saved voyage' : 'leaves your current fight'}.</p>` : ''}
          <div class="crown-actions">${confirm ? '' : action}${running ? retire : ''}</div>
          ${error ? '<p role="alert" id="crown-error">That court could not load. Your progress is intact. Try again.</p>' : ''}
          ${goal ? '' : nextPreview(g, plan)}
          ${g.dev ? '' : records(hero, plan.key, plan.relight)}
        </div>
        <ol class="crown-stops">${courts(g.conquest, plan)}</ol>
      </div>
      <p class="crown-help">Your life and drinks carry over between courts. Gear and skills can heal you. The Broken Oath costs one drink. Each victory pays its usual rewards.</p>
      <p class="crown-help">${g.dev ? 'Practice runs are temporary.' : 'Records track your fastest time at the highest tier.'} Menus and cinematics pause the clock. You keep collected loot even if the run ends early.</p>`;
    for (const b of body.querySelectorAll('[data-crown]')) b.onclick = () => {
      plan = newRun(b.dataset.crown, plan.tier, plan.relight);
      sfx('destination');
      error = false;
      draw('[aria-pressed=true]');
    };
    if (ready) {
      $('crown-tier').onchange = () => { plan.tier = +$('crown-tier').value; draw('#crown-tier'); };
      $('crown-sun').onchange = () => {
        plan.relight = $('crown-sun').value === 'relight';
        sfx(plan.relight ? 'relight' : 'carry');
        draw('#crown-sun');
      };
    }
    if ($('crown-find')) $('crown-find').onclick = () => {
      close();
      showCourse(next, next === goal && plan.relight);
    };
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
  if (retry && $('crown-start')) {
    $('crown-start').setAttribute('aria-describedby', 'crown-error crown-save');
    $('crown-start').focus({ preventScroll: true });
    $('crown-start').scrollIntoView({ block: 'center' });
  }
}
