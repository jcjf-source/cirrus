// The chart owns the map camera and preview. Only the explicit purchase and
// refund controls change the hero. Looking ahead works even with no points.
import { ARMS, TALENTS, STAR_LINKS, starArm, starNear, starPath, starPlan, starStep } from './stars.js';
import { className } from './data.js';
import { starCrest, starCount as points, starReading } from './star_preview.js';
import { starBook, reviewStars, rankNotice } from './star_book.js';
import { pathId, pathOf, pathRank, MILESTONES } from './paths.js';
import { pinnedRoute, suggestedRoute } from './star_guides.js';
import { bindPath, pathButton } from './path_panel.js';
import { reassignStars } from './star_exchange.js';
import { reportsOf } from './combat_report.js';
import { lastStarResult } from './star_results.js';
import { openSheet } from './stat_panel.js';
import { sfx } from './audio.js';
import { clamp } from './gfx.js';


const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function finder(s) {
  const entries = Object.entries(TALENTS);
  const option = ([k, n]) => `<option value="${k}">${n.name}${s.talents[k] ? ' · Charted' : ''}</option>`;
  const group = (name, list) => `<optgroup label="${name}">${list.map(option).join('')}</optgroup>`;
  return `<select id="find-star" aria-label="Find a star">
    <option value="" disabled selected>Find a star</option><option value="search">Search all stars…</option>
    ${option(['root', TALENTS.root])}
    ${group('Crowns', entries.filter(([, n]) => n.crown))}
    ${group('Keystones', entries.filter(([, n]) => n.key))}
    ${Object.entries(ARMS).map(([a, name]) => group(name, entries.filter(([k, n]) => !n.key && !n.crown && starArm(k) === a))).join('')}
  </select>`;
}

function details(ui, goal, path, plan) {
  const { s } = ui.g, k = ui.star, t = TALENTS[k], arm = starArm(k), owned = s.talents[k];
  const reading = starReading(s, k);
  const previous = t.key && lastStarResult(reportsOf(s), k);
  const kind = k === 'root' ? className(s) + ' · Chart centre' :
    ARMS[arm] + ' · ' + (t.crown ? 'Crown' : t.key ? 'Keystone' : t.big ? 'Bright star' : 'Star');
  const onward = path.length && path[0] !== k;
  const spent = Object.keys(s.talents).length - 1;
  const left = path.length - s.pts;
  const discipline = pathOf(s), rank = pathRank(s), unlocked = MILESTONES[rank];
  const advance = unlocked ? `${discipline.talents[rank][0]} in ${points(unlocked - spent)}` : 'All five talents unlocked';
  const home = k === 'root' ? `<div class="star-overview">
    <p>${discipline.name} · ${spent} / ${Object.keys(TALENTS).length - 1} charted</p>
    <p>${advance}</p>
    ${Object.entries(ARMS).map(([arm,name]) => {
      const n = Object.keys(s.talents).filter(id => starArm(id) === arm).length;
      const size = Object.keys(TALENTS).filter(id => starArm(id) === arm).length;
      const crown = arm + 'C', show = 'Show ' + TALENTS[crown].name;
      return `<button data-arm="${arm}" title="${show}" aria-label="${name}, ${n} of ${size} stars. ${show}">
        <img alt="" src="${starCrest(crown)}" class="${s.talents[crown] ? 'lit' : ''}">
        <span>${name}</span><meter value="${n}" max="${size}"></meter>${n}</button>`;
    }).join('')}
  </div>` : '';
  const trade = !owned && k === goal && spent && left > 0 && starPath({ root: 1 }, k, true).length <= spent + s.pts;
  const state = home ? 'Choose an arm to see its crown.' : owned ? 'Charted' :
    !onward ? (s.pts || trade ? 'Costs 1 star' : 'Earn a star to chart this') : '';
  const price = path.length > 1 || (path.length && goal !== k)
    ? 'Path costs ' + points(path.length) + (left > 0 ? ' · Need ' + left + ' more' : '') : '';
  const next = onward && k === goal;
  const action = k === 'root' ? '<button class="main" id="star-browse">Browse stars</button>' :
    owned && onward ? '<button class="main" id="next-star">Show next star</button>' :
    owned ? `<button id="refund-star" class="main">${plan.cost === -1 ? 'Refund star' : 'Refund ' + points(-plan.cost)}</button>` :
    trade ? `<button class="main" id="reassign-stars" aria-haspopup="dialog">Reassign stars</button>${next ? '<button class="quiet" id="chart-route">View path</button>' : ''}` :
    onward ? `${next ? `<button id="chart-route" class="${left > 0 ? 'quiet' : 'main'}">${left > 0 ? 'View path' : 'Chart ' + points(path.length)}</button>` : ''}
      <button class="${!next || left > 0 ? 'main' : 'quiet'}" id="next-star" aria-label="Show next star, ${TALENTS[path[0]].name}">${next ? 'Next star' : 'Show next star'}</button>` :
    `<button id="tk" class="main" ${ui.g.canChart(k) ? '' : 'disabled'}>Chart this star</button>`;
  return `<div class="star-story scroll">
    <div class="star-heading">
      <img class="crest" src="${starCrest(k)}" alt="" draggable="false">
      <div><div class="sub">${kind}</div><h3 id="star-name">${t.name}</h3></div>
    </div>
    ${home || `<p>${t.text}</p>`}
    ${reading ? `<p class="star-reading">${reading}</p>` : ''}
    ${plan && k === goal && Math.abs(plan.cost) === 1 ? rankNotice(s, plan.after) : ''}
    ${previous ? `<p class="star-previous">${previous}</p>` : ''}
    <div class="star-status" aria-live="polite">${[state, price].filter(Boolean).join(' · ')}</div>
    ${plan && k === goal ? `<button id="star-stats" class="quiet">${owned ? 'Stats after refund' : 'Compare stats'}</button>` : ''}
    ${goal !== k && path.length ? `<button id="star-goal" class="quiet">To ${TALENTS[goal].name}</button>` : ''}
    ${path.length > 1 ? `<ol class="star-trail" aria-label="Shortest path">${path.map(id =>
      `<li><button data-step="${id}" aria-current="${id === k ? 'step' : 'false'}">${TALENTS[id].name}</button></li>`
    ).join('')}</ol>` : ''}
  </div>
  <div class="star-actions${next ? ' route' : ''}">
    ${action}
    <button id="rs" class="quiet" ${spent ? '' : 'disabled'}>Reset all</button>
  </div>`;
}

export function starPanel(ui, body = document.getElementById('pbody')) {
  const $ = selector => body.querySelector(selector);
  const { s } = ui.g;
  const can = k => ui.g.canChart(k);
  if (!TALENTS[ui.star]) {
    const route = pinnedRoute(s)?.stars || suggestedRoute(pathId(s));
    ui.star = route.find(can) || Object.keys(TALENTS).find(can) || 'root';
  }
  if (!TALENTS[ui.starGoal] || s.talents[ui.starGoal]) ui.starGoal = ui.star;
  body.innerHTML =
    `<div class="star-space">
      <div class="sky">
        <svg id="chart" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Star chart" aria-describedby="star-help"></svg>
        <button class="map-inset" type="button" title="Show the whole chart" aria-label="Show the whole chart"><svg viewBox="-102 -102 344 344" aria-hidden="true"></svg></button>
        ${pathButton(s)}
        ${ui.starUndo ? `<button id="star-undo" class="quiet" aria-label="Undo last star change">Undo <small>${ui.starUndo.kind === 'trade' ? 'Reassignment' :
          Math.abs(ui.starUndo.cost) + (ui.starUndo.cost > 0 ? ' spent' : ' back')}</small></button>` : ''}
      </div>
      <div class="star-tools" role="group" aria-label="Chart controls">
        ${finder(s)}
        <button id="star-book" class="quiet" aria-haspopup="dialog" aria-label="Browse stars, crowns and keystones">Browse</button>
        <button id="zoom-out" class="quiet" aria-label="Zoom out">−</button>
        <button id="zoom-in" class="quiet" aria-label="Zoom in">+</button>
        <button id="fit" class="quiet" aria-label="Show the whole chart">Fit</button>
      </div>
    </div>
    <aside class="card star" aria-labelledby="star-name"></aside>`;
  const box = $('#chart'), card = $('.star');
  bindPath(ui, body);
  const choose = (k, follow = false) => {
    if (!TALENTS[k]) return;
    ui.star = k;
    if (!follow) ui.starGoal = k;
    sfx('focusstar');
    // A phone may rotate while its search dialog is open. The original
    // SVG was replaced by the resize handler, so paint the current one.
    if (!box.isConnected) {
      ui.render();
      document.querySelector('#chart .sel')?.focus({ preventScroll: true });
      return;
    }
    update();
    box.querySelector('.sel').focus({ preventScroll: true });
  };
  const panTo = drawChart(ui, box, can, choose, $);
  if (box.clientWidth < 286) $('#find-star').options[0].textContent = 'Find';
  function commit(plan, undo = false) {
    const prior = pathRank(s);
    if (!ui.g.applyStarPlan(plan, undo)) return false;
    if (plan.kind === 'guide' && !undo) {
      ui.star = ui.starGoal = 'root';
      ui.eye = { x: 0, y: 0, k: 1 };
    }
    const rank = pathRank(s);
    if (rank > prior && !ui.g.draftName) ui.toast('Unlocked · ' + pathOf(s).talents[rank - 1][0]);
    ui.starUndo = undo ? null : plan;
    ui.lit = undo ? plan.removed : plan.gained;
    ui.render();
    document.querySelector('#chart .sel')?.focus({ preventScroll: true });
    return true;
  }
  const update = () => {
    const k = ui.star, goal = ui.starGoal, path = starPath(s.talents, goal, true);
    const plan = starPlan(s, s.talents[k] ? 'refund' : 'route', k, true);
    card.className = 'card star' + (TALENTS[k].key || TALENTS[k].crown ? ' key' : '') + (s.talents[k] ? ' on' : can(k) ? ' ok' : '');
    card.innerHTML = details(ui, goal, path, plan);
    const origin = path.length && starNear(path[0]).find(id => s.talents[id]);
    const trail = origin ? [origin, ...path] : [];
    for (const node of box.querySelectorAll('[data-k]')) {
      const id = node.dataset.k, sel = id === k;
      node.classList.toggle('sel', sel);
      node.classList.toggle('trail', path.length > 1 && path.includes(id));
      node.setAttribute('tabindex', sel ? '0' : '-1');
      node.setAttribute('aria-pressed', String(sel));
    }
    for (const line of box.querySelectorAll('[data-edge]')) {
      const [a,b] = line.dataset.edge.split(' '), i = trail.indexOf(a);
      line.classList.toggle('trail', path.length > 1 && i >= 0 && Math.abs(i - trail.indexOf(b)) === 1 && trail.includes(b));
    }
    panTo(k);
    for (const b of card.querySelectorAll('[data-arm]')) b.onclick = () => choose(b.dataset.arm + 'C');
    if ($('#next-star')) $('#next-star').onclick = () => choose(path[0], true);
    if ($('#star-goal')) $('#star-goal').onclick = () => choose(goal);
    for (const step of card.querySelectorAll('[data-step]')) step.onclick = () => choose(step.dataset.step, true);
    if ($('#tk')) $('#tk').onclick = () => commit(plan);
    if ($('#reassign-stars')) $('#reassign-stars').onclick = () => reassignStars(ui, k, commit);
    if ($('#star-stats')) $('#star-stats').onclick = () =>
      openSheet(ui.g, { preset: { name: (plan.cost < 0 ? 'Refund ' : 'Path to ') + TALENTS[k].name, change: { talents: plan.after } } });
    if ($('#star-browse')) $('#star-browse').onclick = () => starBook(ui, choose, 'all');
    if ($('#chart-route')) $('#chart-route').onclick = () => reviewStars(ui, plan, commit);
    if ($('#refund-star')) $('#refund-star').onclick = () => {
      if (plan.cost === -1 && !rankNotice(s, plan.after)) commit(plan);
      else reviewStars(ui, plan, commit);
    };
    const reset = $('#rs'), spent = Object.keys(s.talents).length - 1;
    reset.onblur = () => {
      delete reset.dataset.sure;
      reset.textContent = 'Reset all';
    };
    reset.onclick = () => {
      if (!reset.dataset.sure) {
        reset.dataset.sure = '1';
        reset.textContent = 'Refund ' + spent + '?';
        return;
      }
      ui.star = goal;
      commit(starPlan(s, 'reset'));
    };
  };
  $('#star-book').onclick = () => starBook(ui, choose);
  if ($('#star-undo')) $('#star-undo').onclick = () => {
    if (!commit(ui.starUndo, true)) {
      ui.starUndo = null;
      ui.render();
      ui.toast('Your stars changed. Undo is no longer available.');
    }
  };
  $('#find-star').onchange = e => {
    if (e.target.value === 'search') starBook(ui, choose, 'all');
    else choose(e.target.value);
    e.target.value = '';
  };
  update();
  return { choose, commit };
}

function drawChart(ui, box, can, choose, $) {
  const entries = Object.entries(TALENTS);
  const s = ui.g.s,
    T0 = TALENTS,
    W = box.clientWidth || 360,
    H = box.clientHeight || 360,
    V = (ui.eye ??= { x: 0, y: 0 });
  let x0 = 99,
    x1 = 0,
    y0 = 99,
    y1 = 0;
  for (const n of Object.values(T0)) {
    x0 = Math.min(x0, n.x);
    x1 = Math.max(x1, n.x);
    y0 = Math.min(y0, n.y);
    y1 = Math.max(y1, n.y);
  }
  const u = Math.min(W / (x1 - x0 + 19), H / (y1 - y0 + 24)),
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    f = (v) => v.toFixed(2),
    px = 13 / u,
    R = T0.root || { x: 50, y: 50 };
  // Start with the inner circuits readable even on a phone. Fit always
  // gives an overview. The miniature keeps orientation while approaching a crown.
  const initial = clamp(Math.min(4.2, Math.max(2.9, H / 146)) / u, 1.4, 5.8);
  V.k ??= initial;
  const map = $('.map-inset');
  const pinned = new Set(ui.g.draftName ? [] : pinnedRoute(s)?.stars);
  const line = ([a, b]) => 'M' + T0[a].x + ' ' + T0[a].y + 'L' + T0[b].x + ' ' + T0[b].y;
  const mark = ([id, n]) => `<circle cx="${n.x}" cy="${n.y}" r="${n.crown ? 9 : 4.5}" fill="${s.talents[id] ? '#ffe297' : '#c3a57d'}"/>`;
  map.firstElementChild.innerHTML =
    `<path d="${STAR_LINKS.map(line).join('')}" fill="none" stroke="#a38c72" stroke-width="2.2"/>
    <path d="${STAR_LINKS.filter(([a,b]) => s.talents[a] && s.talents[b]).map(line).join('')}" fill="none" stroke="#ffe5a2" stroke-width="4"/>
    ${entries.filter(([id,n]) => n.crown || s.talents[id]).map(mark).join('')}<rect fill="#a5eee322" stroke="#a5eee3" stroke-width="4"/><circle id="here" r="9" fill="#fff"/> `;
  const lens = map.querySelector('rect');
  let sky = '',
    lines = '',
    nodes = '';
  for (let i = 0; i < 430; i++) {
    const x = ((i * 61.803) % 350) - 105,
      y = ((i * 97.37) % 360) - 110;
    sky += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.13 + (i % 5) * 0.06)}" fill="${i % 7 ? '#dfd5bd' : '#ffe6b0'}" opacity="${0.25 + (i % 6) * 0.1}" ${i % 9 ? '' : `class="tw" style="animation-delay:${-(i % 11) * 0.6}s"`}/>`;
  }
  // an astrolabe behind the constellation: rings, spokes and a graded rim
  for (const [r, o] of [
    [12, 0.26],
    [33, 0.17],
    [46, 0.14], [84, .13], [105, .22], [126, .12], [147, .2], [162, .18],
  ])
    sky += `<circle cx="${R.x}" cy="${R.y}" r="${r}" fill="none" stroke="#e9bd6c" stroke-opacity="${o}" stroke-width=".22"/>`;
  sky += `<circle cx="${R.x}" cy="${R.y}" r="65.5" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width="1.600" stroke-dasharray=".2 1.755"/><circle cx="${R.x}" cy="${R.y}" r="67" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width=".25"/>`;
  sky += `<circle cx="70" cy="70" r="150" fill="none" stroke="#f6c486" stroke-opacity=".35" stroke-width="1.8" stroke-dasharray=".22 2.4"/>`;
  for (let i = 0; i < 6; i++) {
    sky += `<g transform="rotate(${i * 60} 70 70)" stroke="#f2d498" fill="none">
      <path d="M70 3Q-3 -26 70 -89Q143 -26 70 3Z" opacity=".2" stroke-width=".25"/>
      <path d="M70 -78 79 -89 70 -100 61 -89Z" stroke-width=".55" opacity=".7"/>
      <circle cx="70" cy="-89" r="8.2" stroke-width=".35" opacity=".6"/>
      <path d="M70 2V-79M-5 -59.9 36.5 12" stroke-width=".22" opacity=".24"/>
    </g>`;
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    sky += `<line x1="${f(R.x + Math.sin(a) * 12)}" y1="${f(R.y + Math.cos(a) * 12)}" x2="${f(R.x + Math.sin(a) * 65.5)}" y2="${f(R.y + Math.cos(a) * 65.5)}" stroke="#d8cbaf" stroke-opacity=".12" stroke-width=".2"/>`;
  }
  for (const [k, q] of STAR_LINKS) {
    const n = T0[k],
      m = T0[q],
      both = s.talents[k] && s.talents[q],
      open = !both && ((s.talents[k] && can(q)) || (s.talents[q] && can(k))),
      d = Math.hypot(m.x - n.x, m.y - n.y) || 1,
      g = 2.4,
      ax = n.x + ((m.x - n.x) / d) * g,
      ay = n.y + ((m.y - n.y) / d) * g,
      bx = m.x - ((m.x - n.x) / d) * g,
      by = m.y - ((m.y - n.y) / d) * g,
      back = s.talents[q] && !s.talents[k],
      path = back ? `M${f(bx)} ${f(by)}L${f(ax)} ${f(ay)}` : `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}`;
    lines += both ? `<path class="l on" d="${path}"/><path class="l run" d="${path}"/>` : `<path data-edge="${k} ${q}" class="l ${open ? 'open' : ''}" d="${path}"/>`;
  }
  for (const [k, n] of entries) {
    const on = s.talents[k],
      ok = can(k),
      big = n.crown ? 6 : n.key ? 4.1 : n.big || k === 'root' ? 3.4 : 2.5,
      sprite = k === 'root' ? 'star-root' : n.key ? 'star-key-' + k : n.big ? 'star-bright' : 'star-node',
      sz = n.crown ? 13.8 : k === 'root' ? 9.2 : n.key ? 13.2 : n.big ? 8.5 : 6.3;
    nodes +=
      `<g data-k="${k}" role="button" tabindex="-1" aria-label="${n.name}. ${n.text}. ${on ? 'Charted' : ok ? 'Ready to chart' : 'Uncharted'}" class="${n.crown ? 'major crown-star' : n.key ? 'major' : ''} ${on ? 'on' : ok ? 'ok' : ''} ${ui.lit?.includes(k) ? 'lit' : ''} ${k === ui.star ? 'sel' : ''}"><circle cx="${n.x}" cy="${n.y}" r="5.200" fill="transparent"/>` +
      (pinned.has(k) && !on ? `<circle class="star-pin" cx="${n.x}" cy="${n.y}" r="${big + 1.3}"/>` : '') +
      (on || ok ? `<circle class="halo" cx="${n.x}" cy="${n.y}" r="${big * 2.1}" fill="url(#${on ? 'gOn' : 'gOk'})"/>` : '') +
      `<image class="s" href="${n.crown ? starCrest(k) : 'art/ui/' + sprite + '.webp'}" x="${f(n.x - sz / 2)}" y="${f(n.y - sz / 2)}" width="${f(sz)}" height="${f(sz)}"/>` +
      `<circle class="star-ring" cx="${n.x}" cy="${n.y}" r="${n.crown ? 8.1 : n.key ? 6.3 : 4.5}"/>` +
      `</g>`;
  }
  ui.lit = null;
  box.innerHTML = `<desc id="star-help">Use arrow keys to move, Home to return to the centre and Enter to focus the action. Drag to pan. Pinch or scroll to zoom.</desc><defs><radialGradient id="gOn"><stop stop-color="#ffe9b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><radialGradient id="gOk"><stop stop-color="#d8644a" stop-opacity=".7"/><stop offset="1" stop-color="#a83020" stop-opacity="0"/></radialGradient><radialGradient id="neb"><stop stop-color="#8d784c" stop-opacity=".55"/><stop offset="1" stop-color="#8d784c" stop-opacity="0"/></radialGradient><radialGradient id="neb2"><stop stop-color="#857147" stop-opacity=".32"/><stop offset="1" stop-color="#857147" stop-opacity="0"/></radialGradient></defs><ellipse cx="${R.x}" cy="${R.y - 6}" rx="62" ry="46" fill="url(#neb)"/><ellipse cx="22" cy="76" rx="46" ry="26" fill="url(#neb2)"/><ellipse cx="82" cy="20" rx="42" ry="28" fill="url(#neb2)"/>${sky}<g class="links">${lines}</g>${nodes}<g class="star-labels"></g>`;
  // Draw names at screen size and only where there is room. Zooming into a
  // cluster lets more names fit. Dragging the map keeps each label in place.
  const labels = box.querySelector('.star-labels');
  let lastK;
  const relabel = () => {
    const size = px / V.k;
    const taken = entries.map(([, n]) => {
      const r = n.crown ? 8.2 : n.key ? 6.1 : n.big ? 3.7 : 2.9;
      return [n.x - r, n.y - r, n.x + r, n.y + r];
    });
    const order = entries.filter(([, n]) => (n.crown && size < 6.5) || (n.key && size < 4.6) || (n.big && size < 3.7) || size < 1.2);
    order.sort(([, a], [, b]) => (b.crown || 0) - (a.crown || 0) || (b.key || 0) - (a.key || 0) || (b.big || 0) - (a.big || 0));
    let names = '';
    for (const [k, n] of order) {
      const w = (n.name.length * 0.54 + 0.7) * size, span = Math.max(W / u, 340);
      if (w > span * 0.53) continue;
      const gap = n.crown ? 9 : n.key ? 6.6 : n.big ? 4.2 : 3.3;
      const left = cx - span / 2 + 1, right = cx + span / 2 - w - 1;
      const centre = clamp(n.x - w / 2, left, right);
      const outside = [n.x < cx ? n.x - gap - w : n.x + gap, n.y + size * 0.32];
      const options = [[centre, n.y + gap + size], [centre, n.y - gap - size * 0.35]];
      if (n.key || n.crown) options.unshift(outside);
      for (const [l, y] of options) {
        const top = y - size, bottom = y + 0.35 * size;
        if (l < left || l > right || top < cy - H / u / 2 || bottom > cy + H / u / 2) continue;
        if (taken.some(q => q[0] < l + w && q[2] > l && q[1] < bottom && q[3] > top)) continue;
        taken.push([l, top, l + w, bottom]);
        names += `<text data-label="${k}" x="${f(l + w / 2)}" y="${f(y)}" text-anchor="middle">${n.name}</text>`;
        break;
      }
    }
    labels.innerHTML = names;
    box.style.setProperty('--t', size + 'px');
  };
  const maxZoom = clamp(11 / u, 3, 14);
  const aim = () => {
    V.k = clamp(V.k, 1, maxZoom);
    box.classList.toggle('distant', u * V.k < 2.7);
    const w = W / u / V.k, h = H / u / V.k;
    const mx = Math.max(0, (x1 - x0 + 19 - w) / 2);
    const my = Math.max(0, (y1 - y0 + 24 - h) / 2);
    V.x = clamp(V.x, -mx, mx);
    V.y = clamp(V.y, -my, my);
    box.setAttribute('viewBox', `${f(cx + V.x - w / 2)} ${f(cy + V.y - h / 2)} ${f(w)} ${f(h)}`);
    map.hidden = V.k < 1.3;
    lens.setAttribute('x', cx + V.x - w / 2);
    lens.setAttribute('y', cy + V.y - h / 2);
    lens.setAttribute('width', w);
    lens.setAttribute('height', h);
    if (V.k !== lastK) relabel();
    lastK = V.k;
    $('#zoom-out').disabled = $('#fit').disabled = V.k <= 1;
    $('#zoom-in').disabled = V.k >= maxZoom;
  };
  const reveal = k => {
    const n = TALENTS[k];
    const here = map.querySelector('#here');
    here.setAttribute('cx', n.x);
    here.setAttribute('cy', n.y);
    const q = u * V.k, pad = Math.max(10, 46 / q);
    const w = Math.max(0, W / (2 * q) - pad), h = Math.max(0, H / (2 * q) - pad);
    if (Math.abs(n.x - cx - V.x) > w || Math.abs(n.y - cy - V.y) > h) {
      V.x = n.x - cx;
      V.y = n.y - cy;
    }
    V.x = clamp(V.x, n.x - cx - w, n.x - cx + w);
    V.y = clamp(V.y, n.y - cy - h, n.y - cy + h);
    aim();
  };
  const scale = () => (box.getBoundingClientRect().width / W || 1) * u * V.k;
  const zoom = (factor, x, y) => {
    const old = V.k;
    V.k = clamp(old * factor, 1, maxZoom);
    V.x += (x - cx - V.x) * (1 - old / V.k);
    V.y += (y - cy - V.y) * (1 - old / V.k);
    aim();
  };
  const point = (x, y) => {
    const b = box.getBoundingClientRect(), q = scale();
    return [cx + V.x + (x - b.left - b.width / 2) / q, cy + V.y + (y - b.top - b.height / 2) / q];
  };
  $('#fit').onclick = () => {
    V.k = 1;
    V.x = V.y = 0;
    aim();
    box.querySelector('.sel').focus({ preventScroll: true });
  };
  map.onclick = $('#fit').onclick;
  for (const [id, factor] of [['zoom-out', 1 / 1.5], ['zoom-in', 1.5]]) {
    const control = $('#' + id);
    control.onclick = () => {
      const n = TALENTS[ui.star];
      zoom(factor, n.x, n.y);
      reveal(ui.star);
      if (control.disabled) box.querySelector('.sel').focus({ preventScroll: true });
    };
  }
  box.onwheel = e => {
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1);
    zoom(Math.exp(-delta * 0.0015), ...point(e.clientX, e.clientY));
  };
  const pointers = new Map();
  let moved = 0, label = '';
  box.onpointerdown = e => {
    if (e.button !== 0) return;
    moved = pointers.size ? Infinity : 0;
    label = e.target.dataset.label;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    box.setPointerCapture(e.pointerId);
  };
  box.onpointermove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    moved += Math.abs(dx) + Math.abs(dy);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (moved <= 8) return;
    if (pointers.size === 2) {
      const [x, y] = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1];
      const old = Math.hypot(prev[0] - x, prev[1] - y);
      if (old) zoom(Math.hypot(e.clientX - x, e.clientY - y) / old, ...point((prev[0] + x) / 2, (prev[1] + y) / 2));
    }
    const q = scale() * pointers.size;
    V.x -= dx / q;
    V.y -= dy / q;
    aim();
  };
  box.onpointerup = box.onpointercancel = box.onlostpointercapture = e => pointers.delete(e.pointerId);
  box.onclick = e => {
    const accessible = e.detail === 0 && e.target.closest('[data-k]')?.dataset.k;
    if (accessible) return choose(accessible);
    if (moved > 8) return;
    if (label) return choose(label);
    // In a dense cluster the closest star wins, regardless of draw order.
    const [x, y] = point(e.clientX, e.clientY);
    let k, r = 30 / scale();
    for (const [id, n] of entries) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < r) {
        r = d;
        k = id;
      }
    }
    if (k) {
      if (V.k < 1.2 && u < 2.75) {
        V.k = initial;
        V.x = T0[k].x - cx;
        V.y = T0[k].y - cy;
      }
      choose(k);
    }
  };
  box.onkeydown = e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === '/') {
      e.preventDefault();
      return starBook(ui, choose, 'all');
    }
    const d = directions[e.key], k = ui.star;
    if (!d && !['Enter', ' ', 'Home'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (d || e.key === 'Home') {
      const next = d ? starStep(k, ...d) : 'root';
      if (e.key === 'Home') { V.k = initial; V.x = V.y = 0; }
      if (k !== next || e.key === 'Home') choose(next);
    } else {
      const action = $('.star-actions .main:enabled') || $('#find-star');
      action.focus({ preventScroll: true });
    }
  };
  return reveal;
}
