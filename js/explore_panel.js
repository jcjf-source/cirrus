// Exploration runs once per tab in its own Practice crew. Moving between
// these realms uses the regular crossing, keeping the renderer and hero.
import { BOSSES } from './bosses.js';
import { REGIONS } from './atlas.js';
import { bendAt } from './promenade.js';
import { walksInOrder, walkRealm, walkSite, walkVoyage, walkUrl, walkStop, stopName } from './explore.js';
import { lookout } from './lookout.js';
import { hole } from './props.js';
import { roomName, stageNow, stageOf, stagesFor, stageVoyage } from './realm_stages.js';

const $ = id => document.getElementById(id);
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const symbol = i => `<span class="walk-number">${i + 1}</span>`;
// A painted stage names its own rooms.
const nameOf = (s, P, i) => s.stage ? roomName(stageNow(s), P, i) : stopName(s.realm, P[i], i);
const altitude = y => (y > 0 ? '+' : '') + Number(y.toFixed(1)) + ' m';

// North is at the top. Use the running world's actual outlines and
// widths, so a fork or a side chapel can be recognised from either view.
function floorPlan({ world: { lay: { P, B } }, p, s }, yaw) {
  const bound = q => q.bound ?? q.r;
  const limits = key => [Math.min(...P.map(q => q[key] - bound(q))) - 3, Math.max(...P.map(q => q[key] + bound(q))) + 3];
  const [x, u] = limits('x'), [z, v] = limits('z');
  const path = B.map(b => {
    if (b.outline) return `<polygon points="${b.outline.map(v => v.join(',')).join(' ')}"/>`;
    const a = b.from ?? P[b.a], c = b.to ?? P[b.b];
    const curve = b.bend ? Array.from({ length: 15 }, (_, i) => {
      const { x, z } = bendAt(b.bend, i / 14);
      return `L${x} ${z}`;
    }).join(' ') : '';
    return `<path d="M${a.x} ${a.z} ${curve} L${c.x} ${c.z}" stroke-width="${2 * b.w}"/>`;
  }).join('');
  const rooms = P.map((q, i) => {
    const shape = q.hull ?
      `<polygon points="${q.hull.map(s => [s.nx * s.d + s.nz * s.lo, s.nz * s.d - s.nx * s.lo].join(',')).join(' ')}"/>` :
      `<circle r="${q.r}"/>`;
    const near = Math.abs(p.x - q.x) < 8 && Math.abs(p.z - q.z) < 6;
    const baseline = near ? p.z < q.z ? 7.2 : -2.8 : 2.4;
    const stage = q.stage ? ` data-route="${q.stage}"` : '';
    const active = q.stage && q.stage === s.hall ? ' class="walk-active"' : '';
    return `<g transform="translate(${q.x} ${q.z})" data-step="${i}"${stage}${active}>
      <title>${nameOf(s, P, i)}</title>${shape}<text y="${baseline}">${i + 1}</text></g>`;
  }).join('');
  // The arrow shows screen-up in world space. Looking from +X means looking west.
  return `<svg class="walk-map" aria-hidden="true" viewBox="${x} ${z} ${u - x} ${v - z}">
    ${path}${rooms}<g class="walk-you" transform="translate(${p.x} ${p.z}) rotate(${-yaw * 180 / Math.PI})">
      <circle r="2.95"/><path d="M0 -2.35L1.97 1.68L0 .82L-1.97 1.68Z"/></g></svg>`;
}

function moveTo(g, ui, index) {
  const p = g.world.lay.P[index];
  if (!p || !g.p) return;
  ui.drop();
  ui.walk.camera.jump(index);
  g.hero.stop();
  const [ex, ez] = p.enter ?? [0, p.boss ? 3.5 : 1.2];
  const at = g.world.clampPos({ x: p.x + ex, z: p.z + ez });
  Object.assign(g.p, at, { vx: 0, vz: 0, mx: 0, mz: 0, act: null, moving: 0 });
  g.look.set(at.x, 0, at.z - 1.5);
  g.rise = g.world.lay.ground?.(at.x, at.z) ?? 0;
  g.hero.root.position.set(at.x, g.rise, at.z);
  g.hero.face = Math.PI + (p.stage ? ui.walk.camera.yaw : 0);
  g.hero.lift = g.hero.spin = g.leadX = g.leadZ = 0;
  g.stood = g.here = index;
}

export function explorePanel(g, ui) {
  const book = $('walk-book'), inside = $('walk-pages'), bar = $('walk-tools');
  let paused = false, last, timer, hidden = false, directions;
  // A guide owns one world and is discarded on a crossing.
  function navigatorForWalk() {
    if (directions && directions.world !== g.world) {
      directions.dispose();
      directions = null;
    }
    return directions;
  }
  const caption = $('walk-caption');
  // Each realm keeps its own full walk as the first entry.
  const stages = $('walk-stage'), overview = $('walk-overlook');
  const inspect = $('walk-inspect');
  let listedRealm, listedDetails;
  // Keep both selectors usable in a single row on tall phones. Only the
  // displayed label changes. The full title, value and selection survive
  // rotation, including while a detail is being inspected.
  const narrow = matchMedia('(max-width: 519px)');
  function fitSelectors() {
    for (const select of [stages, inspect]) for (const option of select.options) {
      if (option.dataset.short) option.label = narrow.matches ? option.dataset.short : option.text;
    }
  }
  narrow.addEventListener('change', fitSelectors);
  function choice(title, value, short) {
    const option = new Option(title, value);
    if (short) {
      option.title = title;
      option.dataset.short = short;
      if (narrow.matches) option.label = short;
    }
    return option;
  }
  function hint(label, force = false, guide) {
    if (!label || hidden && !force) return;
    clearTimeout(timer);
    caption.textContent = label;
    if (guide) {
      const line = document.createElement('small');
      line.textContent = guide;
      caption.append(' ', line);
    }
    caption.classList.add('show');
    timer = setTimeout(() => caption.classList.remove('show'), guide ? 4500 : 2800);
  }
  const camera = g.exploring && lookout(g, ui, $('walk-look'), hint, () => { updateBar(); setUrl(); }, hole);
  const atTitle = () => g.mode === 'title';
  const here = () => g.world.platformAt(g.p.x, g.p.z);
  const close = () => {
    book.close();
    if (g.exploring && !g.leaving) g.paused = paused;
  };
  const hideKey = !ui.keyActions.has('KeyH');
  function controls(hide) {
    hidden = hide;
    document.body.classList.toggle('walk-clear', hide);
    if (hide) hint(ui.i.touch ? 'Tap to show controls' : hideKey ? 'Click or press H to show controls' : 'Click to show controls', true);
    else caption.classList.remove('show');
  }
  const updateBar = () => {
    const realm = walkRealm(g.s.realm);
    $('walk-name').textContent = realm.name;
    if (listedRealm !== g.s.realm) {
      listedRealm = g.s.realm;
      const list = stagesFor(listedRealm);
      stages.hidden = !list.length;
      const ivory = listedRealm === 'ivory';
      const short = { 'regimental-chapel': 'Standards', lists: 'Measure', 'audience-court': 'Audience',
        citadel: 'Sorrel', 'behind-the-veil': 'Armour' };
      stages.replaceChildren(choice(ivory || listedRealm === 'stair' ? 'The original walk' : 'The full walk', '', ivory ? 'Original' : null),
        ...list.map(s => choice(s.title, s.slug, ivory && (short[s.slug] || s.title.replace(/^The /, '')))));
    }
    stages.value = stageNow(g.s)?.slug ?? '';
    const outside = camera.overlooking;
    const details = g.world.lay.view?.details;
    if (listedDetails !== details) {
      listedDetails = details;
      inspect.hidden = !details?.length;
      inspect.replaceChildren(new Option('Inspect', ''), ...(details ?? []).map(d => choice(d.label, d.id, d.short)));
    }
    inspect.value = camera.inspecting || '';
    inspect.title = camera.inspecting ? inspect.selectedOptions[0]?.text || 'Inspect a detail' : 'Inspect a detail';
    overview.hidden = !g.world.lay.view?.overlook;
    overview.textContent = outside ? 'Return' : 'Overlook';
    overview.classList.toggle('returning', outside);
    overview.title = outside ? 'Return to your walking view' : 'See this stage from outside';
    const mode = $('walk-view'), eye = $('walk-look');
    mode.setAttribute('aria-pressed', outside ? camera.closer : g.practice.wide);
    mode.textContent = outside ? camera.closer ? 'Zoom out' : 'Zoom in' : g.practice.wide ? 'Close view' : 'Wide view';
    mode.title = (outside ? 'Zoom' : 'Change view') + ' · ' + ui.shortcut('wide');
    const label = camera.inspecting ? 'Reset close-up' : outside ? 'Reset overlook' : 'Look around';
    eye.setAttribute('aria-label', label);
    eye.title = label + (ui.keyActions.has('KeyL') ? '' : ' · L');
  };
  const setUrl = (index = g.world.lay.P.indexOf(last)) => {
    const at = index < 0 || index === g.world.lay.start ? undefined :
      index === g.bossAt ? 'arena' : (index || stageNow(g.s)) ? index + 1 : undefined;
    const look = camera.inspecting ? 'detail-' + camera.inspecting : camera.overlooking ? 'overlook' : camera.active;
    const url = walkUrl(g.s.realm, g.s.boss, at, g.practice.wide, look, g.s.job, stageNow(g.s)?.slug, !!g.s.stage);
    if (location.search !== url) history.replaceState(null, '', url);
  };
  // These stages share one physical world. Crossing a landing changes the
  // address and camera preset, never the crew, the world or the live camera.
  function enterStage(slug) {
    const lay = g.world.lay;
    if (!lay.selectStage?.(lay, slug)) return false;
    g.s.hall = slug;
    g.s.node = stageOf(g.s.realm, slug).node;
    g.s.boss = lay.court || null;
    g.bossAt = lay.court ? lay.ring ?? lay.start : -1;
    updateBar();
    return true;
  }
  function jump(index) {
    navigatorForWalk()?.clear();
    const p = g.world.lay.P[index];
    if (p?.stage && p.stage !== g.s.hall) enterStage(p.stage);
    moveTo(g, ui, index);
    g.world.setting?.track?.(g.p);
    updateBar();
  }
  const update = () => {
    if (g.leaving || g.paused || g.mode !== 'play') return;
    // A roll can start without a direction key or stick movement.
    if (camera.overlooking && (g.in.mx || g.in.my || g.p.act?.id === 'dodge')) camera.overlook(false);
    if (!camera.active) {
      // The fixed cameras also need to clear the correct storey.
      if (g.world.lay.stages) hole.value.set(1.6, 1, g.rise || 0);
      else hole.value.set(1, .88, 0);
    }
    navigatorForWalk()?.update(g.p, camera);
    const i = here(), stop = g.world.lay.P[i];
    if (!stop || stop === last) return;
    last = stop;
    if (stop.stage) {
      if (stop.stage !== g.s.hall) enterStage(stop.stage);
      setUrl(i);
      hint(stopName(g.s.realm, stop, i) + (stop.y || g.s.realm === 'stair' ? ' · ' + altitude(stop.y) : ''), false, stop.guide);
      return;
    }
    hint(stop.boss && !stageNow(g.s) ? BOSSES[g.s.boss].name : nameOf(g.s, g.world.lay.P, i));
  };
  // A stage visits the same chart site with its own floor and starting view.
  async function change(node, arena, stage, mission = false) {
    if (!node || g.leaving) return;
    if (!g.exploring || atTitle()) {
      location.assign(walkUrl(node.realm, node.boss, null, false, false, g.s.job, stage));
      return;
    }
    close();
    ui.drop();
    const outside = stage && !mission && camera.overlooking;
    const staged = stageNow(g.s);
    const original = g.s.realm === 'ivory' && !!g.s.stage;
    if (stage && !mission && node.realm === g.s.realm && enterStage(stage)) {
      camera.start();
    } else if (stage ? node.realm !== g.s.realm || staged?.slug !== stage || original !== mission : staged || g.s.node !== node.id) {
      // Keep the same framing when comparing a realm's five arenas.
      const entering = g.s.realm !== node.realm;
      const ready = await g.depart(stage ? stageVoyage(g.account, node.realm, stage, mission) : walkVoyage(g.account, node));
      if (!ready) {
        hint('Could not load this realm. Try again.');
        return;
      }
      // A stage has a view of its own, so do not carry it back to the walk.
      if (stage || staged && !entering && camera.active) camera.start();
      else if (entering) camera.reset();
      g.practice.preview = node;
    }
    const index = arena ? g.world.lay.start ?? g.bossAt : 0;
    jump(index);
    update();
    if (outside) camera.overlook(true);
    setUrl(index);
  }
  function realms() {
    const active = g.exploring && !atTitle();
    return `<div class="walk-grid">${walksInOrder.map((r, i) => `<button data-realm="${r.id}"
        ${active && r.id === g.s.realm ? 'aria-current="true"' : ''}>
        <img src="art/ui/walk-${r.id}.jpg" alt=""><small>${roman[i]}</small><span>${r.name}</span>
      </button>`).join('')}</div>
      <footer><span>Explore without enemies. Your campaign stays as you left it.</span>
        ${active ? '<a href="./">Main menu</a>' : '<span class="walk-motion">Move with ' +
          ['up', 'left', 'down', 'right'].map(id => ui.shortcut(id)).join(' ') + ' · Drag to look around</span>'}</footer>`;
  }
  function map() {
    directions = navigatorForWalk() ?? g.world.setting?.visitorGuide?.(g.world, bar, hint);
    const i = here(), { P, rooms, stages } = g.world.lay, list = stagesFor(g.s.realm);
    function landing(p, k) {
      const other = rooms && !rooms.includes(k) ? ' class="walk-away"' : '';
      const current = k === i ? ' aria-current="location"' : '';
      const height = rooms ? `<span class="walk-height">${altitude(p.y)}</span>` : '';
      return `<button data-step="${k}"${current}${other}>${symbol(k)}${nameOf(g.s, P, k)}${height}</button>`;
    }
    function stageButton(s) {
      const route = stages?.get(s.slug);
      const numbers = route?.rooms;
      const span = numbers ? `<span class="walk-span">${numbers.length > 1 ? (numbers[0]+1)+'–' : ''}${numbers.at(-1)+1}</span>` : '';
      const current = s === stageNow(g.s) ? ' aria-current="true"' : '';
      return `<button data-hall="${s.slug}"${current}>${span}${s.title}</button>`;
    }
    return `<div class="walk-guide${rooms ? ' walk-climb' : ''}">
        ${directions?.map(g.p, camera) ?? floorPlan(g, camera.yaw)}
        <section class="walk-landings">${rooms ? `
          <h3>Landings<button data-index aria-expanded="false" aria-controls="walk-stops">All ${P.length}</button></h3>
          <div id="walk-stops">${P.map(landing).join('')}</div>` :
          `<h3>Travel to</h3>${P.map(landing).join('')}`}
        </section>
        <section class="walk-courts"><h3>${rooms ? 'Original arenas' : 'Boss arenas'}</h3>
          ${REGIONS[g.s.realm].filter(n => n.boss).map(n => `<button data-court="${n.boss}"
            ${n.id === g.s.node && !stageNow(g.s) ? 'aria-current="true"' : ''}>${BOSSES[n.boss].name}</button>`).join('')}
        </section>
        ${list.length ? `<section class="walk-stages"><h3>${g.s.realm === 'stair' ? 'The climb' : rooms ? 'The palace' : 'Stages'}</h3>
          ${list.map(stageButton).join('')}
        </section>` : ''}
      </div>
      <footer><span class="walk-tip">Choose a stop to jump there. The blue dot is you.</span>
        <button data-hide>Hide controls${hideKey && !ui.i.touch ? ' · H' : ''}</button>
        ${g.s.realm === 'ivory' && stageNow(g.s) ? `<button data-layout>${rooms ? 'Mission layout' : 'Palace layout'}</button>` : ''}
        <button data-realms>All realms</button></footer>`;
  }
  function open(page = 'realms') {
    if (g.leaving) return;
    if (hidden) controls(false);
    const isMap = page === 'map' && g.exploring && !atTitle();
    $('walk-heading').textContent = isMap ? stageNow(g.s)?.title ?? walkRealm(g.s.realm).name : 'Explore realms';
    inside.innerHTML = isMap ? map() : realms();
    if (isMap) {
      const guide = inside.querySelector('.walk-guide');
      directions?.attach(guide, g.p, camera, close);
      // Every stop also has a full-size button. In the index the plan
      // can use the width of a phone, with no tiny targets required.
      const expand = guide.querySelector('[data-index]');
      if (expand) expand.onclick = () => {
        const all = guide.classList.toggle('walk-index');
        expand.setAttribute('aria-expanded', all);
        expand.textContent = all ? 'This stage' : 'All ' + g.world.lay.P.length;
        book.scrollTop = 0;
      };
      const mark = e => {
        const item = e.target.closest('[data-step], [data-hall]')?.dataset;
        const route = item?.route ?? item?.hall;
        for (const el of guide.querySelectorAll('[data-step], [data-hall]')) {
          const { step, hall, route: stage } = el.dataset;
          const match = (step != null && step === item?.step) ||
            (route && (route === hall || (route === stage && item?.hall)));
          el.classList.toggle('marked', !!match);
        }
      };
      guide.onpointerover = guide.onfocusin = mark;
      guide.onpointerleave = guide.onfocusout = () => guide.querySelectorAll('.marked').forEach(el => el.classList.remove('marked'));
    }
    if (!book.open) {
      paused = g.paused;
      ui.drop();
      if (!atTitle()) g.paused = true;
      book.showModal();
    }
    book.scrollTop = 0;
    $('walk-close').focus({ preventScroll: true });
  }
  $('explore-realms').onclick = () => open();
  $('walk-close').onclick = close;
  book.oncancel = e => { e.preventDefault(); close(); };
  book.onclick = e => {
    if (e.target === book) return close();
    if (e.target.closest('[data-hide]')) {
      close();
      controls(true);
      return;
    }
    if (e.target.closest('[data-layout]')) {
      change(walkSite(g.s.realm), true, stageNow(g.s).slug, !!g.s.hall);
      return;
    }
    const item = e.target.closest('[data-step], [data-realm], [data-court], [data-hall], [data-realms]');
    if (!item) return;
    const { step, realm, court, hall } = item.dataset;
    if (hall) change(walkSite(g.s.realm), true, hall, g.s.realm === 'ivory' && !!g.s.stage);
    else if (realm === 'ivory' || realm === 'stair') change(walkSite(realm), true, stagesFor(realm)[0].slug);
    else if (realm && g.exploring && g.s.realm === realm && !stageNow(g.s)) close();
    else if (realm) change(walkSite(realm), false);
    else if (court) change(walkSite(g.s.realm, court), true);
    else if (step !== undefined) {
      jump(Number(step));
      setUrl(Number(step));
      close();
      update();
    } else open();
  };
  if (!g.exploring) return;
  document.body.classList.add('exploring');
  book.onkeydown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || ui.keyActions.get(e.code) !== 'chart') return;
    // Keep native keyboard navigation in the dialog for rebound controls.
    if (e.code === 'Space' || e.code.startsWith('Arrow')) return;
    e.stopPropagation();
    e.preventDefault();
    if (e.repeat) return;
    if (inside.querySelector('.walk-map')) close();
    else open('map');
  };
  // One tap restores a clean view. A drag can still steer or turn the camera.
  const view = g.r.domElement;
  let tap;
  view.addEventListener('pointerdown', e => {
    if (hidden && e.isPrimary) tap = e;
  });
  view.addEventListener('pointerup', e => {
    if (hidden && tap?.pointerId === e.pointerId && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 5)
      controls(false);
    if (e.isPrimary) tap = null;
  });
  addEventListener('keydown', e => { if (hidden && e.key === 'Tab') controls(false); });
  $('walk-name').onclick = () => open();
  $('walk-name').title = 'Explore realms · Esc';
  $('walk-chart').title = 'Map · ' + ui.shortcut('chart');
  overview.onclick = () => camera.overlook();
  inspect.onchange = () => {
    inspect.blur();
    camera.overlook(!!inspect.value, inspect.value);
  };
  stages.onchange = async () => {
    const slug = stages.value;
    stages.blur(); // or the keys that move the hero would pick stages
    stages.disabled = true;
    try { await change(walkSite(g.s.realm), !!slug, slug || undefined, !!slug && g.s.realm === 'ivory' && !!g.s.stage); }
    finally { stages.disabled = false; updateBar(); }
  };
  $('walk-chart').onclick = () => open('map');
  $('walk-view').onclick = () => {
    if (camera.overlooking) camera.toggleZoom();
    else {
      camera.reset();
      g.practice.wide = !g.practice.wide;
    }
    updateBar();
    setUrl();
  };
  return {
    open, camera, update, toggleView: () => $('walk-view').click(),
    toggleControls() { if (!g.leaving && !g.paused && !atTitle()) controls(!hidden); },
    start() {
      bar.hidden = false;
      updateBar();
      const params = new URLSearchParams(location.search);
      const lay = g.world.lay;
      if (lay.selectStage) enterStage(g.s.hall);
      const at = params.get('at');
      const index = lay.selectStage && at === 'arena' ? g.bossAt : walkStop(at, lay.P);
      if (params.has('look') || stageNow(g.s)) camera.start();
      if (index >= 0) jump(index);
      else if (stageNow(g.s)) jump(lay.start ?? g.bossAt);
      update();
      const look = params.get('look');
      if (look === 'overlook' && lay.view?.overlook) camera.overlook(true);
      else if (look?.startsWith('detail-') && lay.view?.details?.some(d => d.id === look.slice(7))) camera.overlook(true, look.slice(7));
    },
  };
}
