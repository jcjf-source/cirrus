// The chart owns the map camera and preview. Only the explicit purchase and
// refund controls change the hero. Looking ahead works even with no points.
import { ARMS, TALENTS, STAR_LINKS, starArm, starNear, starPath, starStep } from './stars.js';
import { sfx } from './audio.js';
import { clamp } from './gfx.js';

const $ = s => document.querySelector(s);
const entries = Object.entries(TALENTS);
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const points = n => n + (n === 1 ? ' star' : ' stars');

function finder(s) {
  const option = ([k, n]) => `<option value="${k}">${n.name}${s.talents[k] ? ' · Charted' : ''}</option>`;
  const group = (name, list) => `<optgroup label="${name}">${list.map(option).join('')}</optgroup>`;
  return `<select id="find-star" aria-label="Find a star">
    <option value="" disabled selected>Find a star</option>${option(['root', TALENTS.root])}
    ${group('Keystones', entries.filter(([, n]) => n.key))}
    ${Object.entries(ARMS).map(([a, name]) => group(name, entries.filter(([k, n]) => !n.key && starArm(k) === a))).join('')}
  </select>`;
}

function details(ui, goal, path) {
  const { s } = ui.g, k = ui.star, t = TALENTS[k], arm = starArm(k), owned = s.talents[k];
  const crest = t.key ? 'key-' + k : 'arm-' + arm;
  const kind = (ARMS[arm] ? ARMS[arm] + ' · ' : '') + (t.key ? 'Keystone' : t.big ? 'Bright star' : 'Star');
  const onward = path.length && path[0] !== k;
  const spent = Object.keys(s.talents).length - 1;
  const left = path.length - s.pts;
  const state = owned ? 'Charted' : !onward ? (s.pts ? 'Costs 1 star' : 'Earn a star to chart this') : '';
  const price = path.length > 1 || (path.length && goal !== k)
    ? 'Path costs ' + points(path.length) + (left > 0 ? ' · Need ' + left + ' more' : '') : '';
  return `<div class="star-story scroll">
    <div class="star-heading">
      <img class="crest" src="art/ui/star-${crest}.webp" alt="" draggable="false">
      <div><div class="sub">${kind}</div><h3 id="star-name">${t.name}</h3></div>
    </div>
    <p>${t.text}</p>
    <div class="star-status" aria-live="polite">${[state, price].filter(Boolean).join(' · ')}</div>
    ${goal !== k && path.length ? `<button id="star-goal" class="quiet">To ${TALENTS[goal].name}</button>` : ''}
    ${path.length > 1 ? `<ol class="star-trail" aria-label="Shortest path">${path.map(id =>
      `<li><button data-step="${id}" aria-current="${id === k ? 'step' : 'false'}">${TALENTS[id].name}</button></li>`
    ).join('')}</ol>` : ''}
  </div>
  <div class="star-actions">
    ${onward ? `<button class="main" id="next-star" aria-label="Show next star, ${TALENTS[path[0]].name}">Show next star</button>` :
      `<button id="tk" class="main" ${ui.g.canChart(k) ? '' : 'disabled'}>${owned ? 'Charted' : 'Chart this star'}</button>`}
    <button id="rs" class="quiet" ${spent ? '' : 'disabled'}>Reset all</button>
  </div>`;
}

export function starPanel(ui) {
  const { s } = ui.g;
  const can = k => ui.g.canChart(k);
  if (!TALENTS[ui.star]) ui.star = Object.keys(TALENTS).find(can) || 'root';
  if (!TALENTS[ui.starGoal] || s.talents[ui.starGoal]) ui.starGoal = ui.star;
  $('#pbody').innerHTML =
    `<div class="star-space">
      <div class="sky">
        <svg id="chart" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Star chart" aria-describedby="star-help"></svg>
      </div>
      <div class="star-tools" role="group" aria-label="Chart controls">
        ${finder(s)}
        <button id="zoom-out" class="quiet" aria-label="Zoom out">−</button>
        <button id="zoom-in" class="quiet" aria-label="Zoom in">+</button>
        <button id="fit" class="quiet" aria-label="Show the whole chart">Fit</button>
      </div>
    </div>
    <aside class="card star" aria-labelledby="star-name"></aside>`;
  const box = $('#chart'), card = $('#pbody .star');
  const choose = (k, follow = false) => {
    if (!TALENTS[k]) return;
    ui.star = k;
    if (!follow) ui.starGoal = k;
    sfx('focusstar');
    update();
    box.querySelector('.sel').focus({ preventScroll: true });
  };
  const panTo = drawChart(ui, box, can, choose);
  const update = () => {
    const k = ui.star, goal = ui.starGoal, path = starPath(s.talents, goal);
    card.className = 'card star' + (TALENTS[k].key ? ' key' : '') + (s.talents[k] ? ' on' : can(k) ? ' ok' : '');
    card.innerHTML = details(ui, goal, path);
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
    if ($('#next-star')) $('#next-star').onclick = () => choose(path[0], true);
    if ($('#star-goal')) $('#star-goal').onclick = () => choose(goal);
    for (const step of card.querySelectorAll('[data-step]')) step.onclick = () => choose(step.dataset.step, true);
    if ($('#tk')) $('#tk').onclick = () => {
      if (!ui.g.chart(k)) return;
      ui.lit = k;
      ui.render();
      $('#chart .sel').focus({ preventScroll: true });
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
      ui.g.resetStars();
      ui.star = goal;
      sfx('refundstars');
      ui.render();
      $('#chart .sel').focus({ preventScroll: true });
    };
  };
  $('#find-star').onchange = e => {
    choose(e.target.value);
    e.target.value = '';
  };
  update();
}

function drawChart(ui, box, can, choose) {
  const s = ui.g.s,
    T0 = TALENTS,
    W = box.clientWidth || 360,
    H = box.clientHeight || 360,
    V = (ui.eye ??= { k: 1, x: 0, y: 0 });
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
  const u = Math.min(W / (x1 - x0 + 16), H / (y1 - y0 + 21)),
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2 + 2,
    f = (v) => v.toFixed(2),
    px = 12.5 / u,
    R = T0.root || { x: 50, y: 50 };
  let sky = '',
    lines = '',
    nodes = '';
  for (let i = 0; i < 150; i++) {
    const x = ((i * 61.803) % 170) - 35,
      y = ((i * 97.37) % 190) - 45;
    sky += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.13 + (i % 5) * 0.06)}" fill="${i % 7 ? '#dfd5bd' : '#ffe6b0'}" opacity="${0.25 + (i % 6) * 0.1}" ${i % 9 ? '' : `class="tw" style="animation-delay:${-(i % 11) * 0.6}s"`}/>`;
  }
  // an astrolabe behind the constellation: rings, spokes and a graded rim
  for (const [r, o] of [
    [14, 0.28],
    [28, 0.2],
    [42, 0.16],
  ])
    sky += `<circle cx="${R.x}" cy="${R.y}" r="${r}" fill="none" stroke="#e9bd6c" stroke-opacity="${o}" stroke-width=".22"/>`;
  sky += `<circle cx="${R.x}" cy="${R.y}" r="56" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width="1.600" stroke-dasharray=".2 1.755"/><circle cx="${R.x}" cy="${R.y}" r="57.500" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width=".25"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    sky += `<line x1="${f(R.x + Math.sin(a) * 14)}" y1="${f(R.y + Math.cos(a) * 14)}" x2="${f(R.x + Math.sin(a) * 56)}" y2="${f(R.y + Math.cos(a) * 56)}" stroke="#d8cbaf" stroke-opacity=".12" stroke-width=".2"/>`;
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
      big = n.key ? 4.1 : n.big || k === 'root' ? 3.4 : 2.5,
      sprite = k === 'root' ? 'star-root' : n.key ? 'star-keystone' : n.big ? 'star-bright' : 'star-node',
      sz = k === 'root' ? 8.8 : n.key ? 11.2 : n.big ? 8.2 : 5.8;
    nodes +=
      `<g data-k="${k}" role="button" tabindex="-1" aria-label="${n.name}. ${n.text}. ${on ? 'Charted' : ok ? 'Ready to chart' : 'Uncharted'}" class="${on ? 'on' : ok ? 'ok' : ''} ${k === ui.lit ? 'lit' : ''} ${k === ui.star ? 'sel' : ''}"><circle cx="${n.x}" cy="${n.y}" r="5.200" fill="transparent"/>` +
      (on || ok ? `<circle class="halo" cx="${n.x}" cy="${n.y}" r="${big * 2.1}" fill="url(#${on ? 'gOn' : 'gOk'})"/>` : '') +
      `<image class="s" href="art/ui/${sprite}.webp" x="${f(n.x - sz / 2)}" y="${f(n.y - sz / 2)}" width="${f(sz)}" height="${f(sz)}"/>` +
      `<circle class="star-ring" cx="${n.x}" cy="${n.y}" r="${n.key ? 6.3 : 4.5}"/>` +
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
      const r = n.key ? 5 : n.big ? 3.6 : 2.7;
      return [n.x - r, n.y - r, n.x + r, n.y + r];
    });
    const order = entries.filter(([, n]) => n.key || n.big || size < 1.2);
    order.sort(([, a], [, b]) => (b.key || 0) - (a.key || 0) || (b.big || 0) - (a.big || 0));
    let names = '';
    for (const [k, n] of order) {
      const w = (n.name.length * 0.53 + 0.6) * size, span = W / u;
      if (w > span * 0.53) continue;
      const l = clamp(n.x - w / 2, cx - span / 2 + 0.5, cx + span / 2 - w - 0.5);
      const gap = n.key ? 5.7 : n.big ? 4.2 : 3.3;
      for (const y of [n.y + gap + size, n.y - gap - size * 0.25]) {
        const top = y - size, bottom = y + 0.35 * size;
        if (top < cy - H / u / 2 || bottom > cy + H / u / 2) continue;
        if (taken.some(q => q[0] < l + w && q[2] > l && q[1] < bottom && q[3] > top)) continue;
        taken.push([l, top, l + w, bottom]);
        names += `<text data-label="${k}" x="${f(l + w / 2)}" y="${f(y)}" text-anchor="middle">${n.name}</text>`;
        break;
      }
    }
    labels.innerHTML = names;
    box.style.setProperty('--t', size + 'px');
  };
  const maxZoom = clamp(10 / u, 2.8, 5);
  const aim = () => {
    V.k = clamp(V.k, 1, maxZoom);
    const w = W / u / V.k, h = H / u / V.k;
    const mx = Math.max(0, (x1 - x0 + 16 - w) / 2);
    const my = Math.max(0, (y1 - y0 + 21 - h) / 2);
    V.x = clamp(V.x, -mx, mx);
    V.y = clamp(V.y, -my, my);
    box.setAttribute('viewBox', `${f(cx + V.x - w / 2)} ${f(cy + V.y - h / 2)} ${f(w)} ${f(h)}`);
    if (V.k !== lastK) relabel();
    lastK = V.k;
    $('#zoom-out').disabled = $('#fit').disabled = V.k <= 1;
    $('#zoom-in').disabled = V.k >= maxZoom;
  };
  const reveal = k => {
    const n = TALENTS[k];
    const w = Math.max(0, W / (2 * u * V.k) - 7), h = Math.max(0, H / (2 * u * V.k) - 7);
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
    if (k) choose(k);
  };
  box.onkeydown = e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const d = directions[e.key], k = ui.star;
    if (!d && !['Enter', ' ', 'Home'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (d || e.key === 'Home') {
      const next = d ? starStep(k, ...d) : 'root';
      if (k !== next) choose(next);
    } else {
      const action = $('.star-actions .main:enabled') || $('#find-star');
      action.focus({ preventScroll: true });
    }
  };
  return reveal;
}
