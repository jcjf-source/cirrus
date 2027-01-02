// The page of the playtest lab. tools/playtest-lab.mjs answers it.
const $ = id => document.getElementById(id), main = $('main');
const store = { get: (k, other) => { try { return JSON.parse(localStorage.getItem('playtest.' + k)) ?? other; } catch { return other; } },
  set: (k, v) => localStorage.setItem('playtest.' + k, JSON.stringify(v)) };
// Guesses to start from. Compare them with runs of your own and change them here on the page
const LEVELS = [
  { id: 'beginner', name: 'Beginner', dodge: 0.6, perfect: 0.1, reaction: 0.5, drink: 0.3, on: true },
  { id: 'average', name: 'Average', dodge: 0.85, perfect: 0.4, reaction: 0.25, drink: 0.4, on: true },
  { id: 'skilled', name: 'Skilled', dodge: 1, perfect: 0.9, reaction: 0.05, drink: 0.45, on: true },
];
const wish = { builds: [], targets: [], skills: LEVELS, repeats: 3, lives: 5, tier: 1, match: false, workers: 0, ...store.get('wish', {}) };
let book, builds = [], tab = store.get('tab', 'builds'), shown = null, pick = null, view = 'all', state = { running: false }, runName = '';

/* ---------- helpers ---------- */
// Text always goes in as text, never as markup
function h(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.includes('-') || k === 'role') e.setAttribute(k, v);
    else e[k] = v;
  }
  e.append(...children.flat().filter(c => c != null && c !== false));
  return e;
}
async function call(method, path, body) {
  let res;
  try {
    res = await fetch('/playtest-api/' + path, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  } catch { throw Error('The playtest lab is not running any more. Start it again with: npm run playtest'); }
  const value = await res.json();
  if (!res.ok) throw Error(value.error + (value.where ? '\n' + value.where : ''));
  return value;
}
function say(text, ok = false) {
  const n = $('notice');
  n.textContent = text || '';
  n.hidden = !text;
  n.classList.toggle('ok', ok);
}
// Runs something a button asked for and shows what went wrong
const does = f => async event => {
  const b = event?.currentTarget;
  if (b?.tagName === 'BUTTON') b.disabled = true;
  say('');
  try { await f(event); } catch (e) { say(e.message); } finally { if (b?.tagName === 'BUTTON') b.disabled = false; }
};
const clock = s => s == null ? '–' : Math.floor(Math.round(s) / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
const mean = list => list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
const middle = list => { const s = [...list].sort((a, b) => a - b), i = s.length >> 1; return s.length ? (s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2) : null; };
const percent = n => Math.round(n * 100) + '%';
const one = n => n == null ? '–' : n.toFixed(1);
const plural = (n, word) => n.toLocaleString('en-GB') + ' ' + word + (n === 1 ? '' : 's');
const newId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const option = (value, text, chosen) => h('option', { value, selected: value === chosen }, text);
const saveWish = () => store.set('wish', wish);
function toggle(list, id, on) {
  const i = list.indexOf(id);
  if (on && i < 0) list.push(id);
  if (!on && i >= 0) list.splice(i, 1);
  saveWish();
}

/* ---------- builds ---------- */
async function saveBuilds(next) {
  await call('PUT', 'builds', next);
  builds = next;
}
async function addBuilds(list) {
  const made = [];
  for (const wishFor of list) made.push({ id: newId(), ...await call('POST', 'make', wishFor) });
  await saveBuilds([...builds, ...made]);
  for (const b of made) toggle(wish.builds, b.id, true);
  draw();
  say(made.length === 1 ? `Added “${made[0].name}”.` : `Added ${made.length} builds.`, true);
}

const form = { path: '', name: '', level: 40, il: 23, outfit: '', mix: false, temper: 0, stars: 'suggested', route: '', mods: null, fragment: '', ...store.get('form', {}) };
function buildForm() {
  const path = book.paths.find(p => p.id === form.path) ?? book.paths[0], skills = book.skills[path.job];
  if (form.path !== path.id) Object.assign(form, { path: path.id, outfit: path.outfits[0]?.id ?? '', mods: null, fragment: '' });
  const set = (k, v, redraw) => { form[k] = v; store.set('form', form); if (redraw) draw(); };
  const field = (label, control) => h('label', {}, label, control);
  const number = (k, max) => h('input', { type: 'number', min: k === 'temper' ? 0 : 1, max, value: form[k], onchange: e => set(k, +e.target.value) });
  const own = path.outfits.find(o => o.id === form.outfit)?.own;
  return h('section', { class: 'panel' }, h('h2', {}, 'Make a build'),
    h('div', { class: 'fields' },
      field('Path', h('select', { onchange: e => { const p = book.paths.find(q => q.id === e.target.value); Object.assign(form, { outfit: p.outfits[0]?.id ?? '', mods: null, fragment: '' }); set('path', p.id, true); } },
        book.paths.map(p => option(p.id, p.className + ' · ' + p.name, path.id)))),
      field('Name (optional)', h('input', { value: form.name, maxLength: 60, onchange: e => set('name', e.target.value) })),
      field(`Hero level (campaign ends at ${book.cap})`, number('level', book.horizon)),
      field('Gear level', number('il', 200)),
      field('Gear', h('select', { onchange: e => set('outfit', e.target.value, true) }, path.outfits.map(o => option(o.id, o.name, form.outfit)), option('', 'Ordinary rares', form.outfit))),
      field('Temper', number('temper', 6)),
      field('Stars', h('select', { onchange: e => set('stars', e.target.value, true) }, option('suggested', 'Suggested route', form.stars), option('none', 'None', form.stars), option('own', 'My own list', form.stars))),
      field('Fragment', h('select', { onchange: e => set('fragment', e.target.value) }, option('', 'None', form.fragment),
        skills.flatMap(k => k.fragments.flatMap(f => ['', '!'].map(dark => option([f, k.id, dark].join(':'), `${book.fragments.find(q => q.id === f).name} on ${k.name}${dark ? ' · Eclipse' : ''}`, form.fragment))))))),
    own && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: form.mix, onchange: e => set('mix', e.target.checked) }), 'Add three pieces of the partner set (4 + 3)'),
    form.stars === 'own' && h('label', { class: 'stack' }, 'Star IDs in the order you buy them, such as c1 c3 c5 c6', h('textarea', { value: form.route, onchange: e => set('route', e.target.value) })),
    h('details', {}, h('summary', {}, 'Skill forms'), h('div', { class: 'fields', style: 'margin-top:12px' }, skills.map(k => field(k.name,
      h('select', { onchange: e => { form.mods ??= {}; if (e.target.value === '*') delete form.mods[k.id]; else form.mods[k.id] = e.target.value; set('mods', Object.keys(form.mods).length ? form.mods : null); } },
        option('*', 'The path’s usual form', form.mods?.[k.id] ?? '*'), option('', 'Original skill', form.mods?.[k.id]), k.mods.map(m => option(m.id, m.name, form.mods?.[k.id]))))))),
    h('div', { class: 'row' },
      h('button', { class: 'main', onclick: does(() => addBuilds([{ name: form.name, choices: choices(form) }])) }, 'Add build'),
      h('button', { onclick: does(() => addBuilds(book.paths.map(p => ({ name: '', choices: { path: p.id, level: form.level, il: form.il, outfit: p.outfits[0]?.id ?? '', temper: form.temper, stars: 'suggested' } })))) }, 'Add all nine paths'),
      h('span', { class: 'soft small' }, 'All nine use the hero level, gear level and temper above.')));
}
function choices(f) {
  const [id, skill, dark] = f.fragment.split(':'), path = book.paths.find(p => p.id === f.path);
  return { path: f.path, level: f.level, il: f.il, outfit: f.outfit, mix: f.mix && !!path.outfits.find(o => o.id === f.outfit)?.own, temper: f.temper, stars: f.stars, route: f.route,
    mods: f.mods, fragment: id ? { id, skill, eclipse: dark === '!' } : null };
}

function buildsPage() {
  const text = h('textarea', { placeholder: 'Paste a Sandbox link here' });
  const file = h('input', { type: 'file', accept: '.json,application/json', multiple: true, hidden: true, onchange: does(async e => {
    const files = [...e.target.files];
    e.target.value = '';
    await addBuilds(await Promise.all(files.map(async f => ({ name: f.name.replace(/\.json$/i, ''), text: await f.text() }))));
  }) });
  return [
    h('div', { class: 'two' }, buildForm(), h('section', { class: 'panel' }, h('h2', {}, 'Bring one from the Sandbox'),
      h('p', { class: 'soft' }, 'The Sandbox can change every item, roll and star. Make a build there, then use Copy link or Save file.'),
      h('div', { class: 'row' }, h('a', { href: '/index.html?dev=lab', target: '_blank', style: 'color:var(--gold)' }, 'Open the Sandbox')), text,
      h('div', { class: 'row' }, h('button', { onclick: does(async () => { if (!text.value.trim()) throw Error('Paste a link first'); await addBuilds([{ text: text.value }]); }) }, 'Add from link'),
        h('button', { onclick: () => file.click() }, 'Open files…'), file))),
    h('section', { class: 'panel' }, h('h2', {}, 'Your builds'),
      builds.length ? h('div', { class: 'scroll' }, h('table', {},
        h('tr', {}, ['Name', 'Build', 'Hero', 'Gear'].map(t => h('th', {}, t)), ['Stars', 'Sheet DPS', 'Life'].map(t => h('th', { class: 'n' }, t)), h('th', {})),
        builds.map(b => h('tr', {},
          h('td', {}, h('input', { value: b.name, 'aria-label': 'Name', maxLength: 60, style: 'width:100%;min-width:180px', onchange: does(e => saveBuilds(builds.map(q => q.id === b.id ? { ...q, name: e.target.value.trim() || q.title } : q))) })),
          h('td', { class: 'small' }, b.title), h('td', {}, 'Level ' + b.build.level), h('td', {}, 'Level ' + b.build.il),
          h('td', { class: 'n' }, b.sheet.stars), h('td', { class: 'n' }, b.sheet.dps.toLocaleString('en-GB')), h('td', { class: 'n' }, b.sheet.life.toLocaleString('en-GB')),
          h('td', { class: 'n' }, h('button', { class: 'small', onclick: does(async () => {
            if (!confirm(`Remove “${b.name}”? Results that used it are kept.`)) return;
            await saveBuilds(builds.filter(q => q.id !== b.id));
            toggle(wish.builds, b.id, false);
            draw();
          }) }, 'Remove')))))) : h('p', { class: 'soft' }, 'None yet. “Add all nine paths” is a quick way to start.')),
  ];
}

/* ---------- a new run ---------- */
function tick(list, item, label, note, off) {
  return h('label', { class: 'check' + (off ? ' off' : ''), title: off || '' },
    h('input', { type: 'checkbox', checked: !off && list.includes(item), disabled: !!off, onchange: e => { toggle(list, item, e.target.checked); tally(); } }),
    h('span', {}, label, note && h('span', { class: 'soft small' }, ' · ' + note)));
}
function groups(items) {
  const realms = Map.groupBy(items, t => t.realm);
  return [...realms].map(([realm, list]) => {
    const open = list.filter(t => !t.why);
    return h('details', { open: open.some(t => wish.targets.includes(t.id)) }, h('summary', {}, realm, h('span', { class: 'soft small' }, open.length ? ` · ${open.length} ready` : ' · not ready: ' + list[0].why)),
      h('div', { class: 'stack', style: 'margin:10px 0 14px 4px;gap:8px;color:inherit;font-size:15px' },
        open.length > 1 && h('div', { class: 'row' }, ['All', 'None'].map(t => h('button', { class: 'small', onclick: () => { for (const q of open) toggle(wish.targets, q.id, t === 'All'); draw(); } }, t))),
        h('div', { class: 'list' }, list.map(t => tick(wish.targets, t.id, t.name, [t.boss, 'gear ' + t.gear].filter(Boolean).join(' · '), t.why)))));
  });
}
const count = () => {
  const ready = new Set([...book.levels, ...book.bosses].filter(t => !t.why).map(t => t.id));
  return builds.filter(b => wish.builds.includes(b.id)).length * wish.targets.filter(t => ready.has(t)).length * wish.skills.filter(s => s.on).length * wish.repeats;
};
function tally() {
  const n = count(), b = $('go');
  if (!b) return;
  b.textContent = n ? 'Start ' + plural(n, 'run') : 'Start';
  b.disabled = !n || state.running;
}
function runPage() {
  const amount = (k, label, max, note) => h('label', {}, label, h('input', { type: 'number', min: 1, max, value: wish[k], title: note || '', onchange: e => { wish[k] = Math.max(1, Math.min(max, Math.round(+e.target.value) || 1)); e.target.value = wish[k]; saveWish(); tally(); } }));
  const share = (s, k) => h('td', {}, h('input', { type: 'number', min: 0, max: 100, value: Math.round(s[k] * 100), 'aria-label': s.name + ' ' + k, onchange: e => { s[k] = Math.max(0, Math.min(100, +e.target.value || 0)) / 100; saveWish(); } }), ' %');
  const name = h('input', { placeholder: 'For example: before the Snuffer change', maxLength: 80, value: runName, oninput: e => { runName = e.target.value; }, style: 'flex:1;min-width:220px' });
  return [
    h('div', { class: 'two' },
      h('section', { class: 'panel' }, h('div', { class: 'row ends' }, h('h2', {}, 'Builds'),
        h('div', { class: 'row' }, ['All', 'None'].map(t => h('button', { class: 'small', onclick: () => { for (const b of builds) toggle(wish.builds, b.id, t === 'All'); draw(); } }, t)))),
        builds.length ? h('div', { class: 'list' }, builds.map(b => tick(wish.builds, b.id, b.name, `level ${b.build.level}, gear ${b.build.il}`))) : h('p', { class: 'soft' }, 'Add a build on the Builds page first.')),
      h('section', { class: 'panel' }, h('h2', {}, 'Player skill'),
        h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, ['', 'Warnings dodged', 'Perfect third blows', 'Reaction', 'Drinks below'].map(t => h('th', {}, t))),
          wish.skills.map(s => h('tr', {}, h('td', {}, h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.on, onchange: e => { s.on = e.target.checked; saveWish(); tally(); } }), s.name)), share(s, 'dodge'), share(s, 'perfect'),
            h('td', {}, h('input', { type: 'number', min: 0, max: 5, step: 0.05, value: s.reaction, 'aria-label': s.name + ' reaction', onchange: e => { s.reaction = Math.max(0, Math.min(5, +e.target.value || 0)); saveWish(); } }), ' s'), share(s, 'drink'))))),
        h('p', { class: 'soft small' }, 'These are starting guesses. Play a level yourself and change Average until it matches you.'))),
    h('div', { class: 'two' },
      h('section', { class: 'panel' }, h('h2', {}, 'Levels'), groups(book.levels)),
      h('section', { class: 'panel' }, h('h2', {}, 'Bosses on their own'), groups(book.bosses))),
    h('section', { class: 'panel' }, h('h2', {}, 'Settings'),
      h('div', { class: 'fields' }, amount('repeats', 'Repeats of each', 50), amount('lives', 'Deaths before giving up a level', 50), amount('tier', 'Enemy tier', 13), amount('workers', `Runs side by side (up to ${book.workers})`, book.workers)),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: wish.match, onchange: e => { wish.match = e.target.checked; saveWish(); } }), 'Match gear level to each level or boss, instead of using the gear level of the build'),
      h('p', { class: 'soft small' }, 'The gear number beside each level is what a level 40 hero finds there at tier 1. Gear far above it makes everything look easy.'),
      h('div', { class: 'row' }, name, h('button', { id: 'go', class: 'main', onclick: does(async () => {
        const { id } = await call('POST', 'run', { ...wish, skills: wish.skills.filter(s => s.on), name: name.value });
        Object.assign(state, { running: true, id, done: 0 });
        await open(id);
        show('results');
        watch();
      }) }, 'Start')))];
}

/* ---------- results ---------- */
const words = { won: 'Won', died: 'Died', 'gave up': 'Gave up', time: 'Out of time', stuck: 'Stuck', error: 'Error' };
async function open(id) {
  shown = await call('GET', 'runs/' + id);
  store.set('run', id);
}
function measure(rows) {
  const played = rows.filter(r => r.result !== 'error'), won = played.filter(r => r.result === 'won');
  return { rows, played, won, rate: played.length ? won.length / played.length : null, time: middle(won.map(r => r.seconds)), deaths: mean(played.map(r => r.deaths.length)) };
}
function cell(run, b, t) {
  const m = measure(run.rows.filter(r => r.build === b.id && r.target === t.id && (view === 'all' || r.skill === view)));
  if (!m.rows.length) return h('td', {}, h('div', { class: 'cell soft' }, 'Waiting'));
  const stuck = m.played.filter(r => r.result === 'stuck').length, tint = m.rate == null ? 'transparent' : `color-mix(in srgb, var(--good) ${Math.round(m.rate * 100)}%, var(--bad))`;
  const on = pick?.b === b.id && pick?.t === t.id;
  return h('td', {}, h('button', { class: 'cell', 'aria-pressed': String(on), style: `background:color-mix(in srgb, ${tint} 38%, var(--panel))`, onclick: () => { pick = on ? null : { b: b.id, t: t.id }; draw(); if (pick) $('detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } },
    m.rate == null ? h('b', {}, 'Error') : [h('b', {}, percent(m.rate) + ' won'), h('span', {}, clock(m.time) + ' to win'), h('span', {}, one(m.deaths) + ' deaths'), stuck > 0 && h('span', {}, stuck + ' stuck')]));
}
function ranking(title, totals, format = n => String(n)) {
  const list = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 8), top = list[0]?.[1];
  return h('div', { class: 'stack', style: 'gap:6px;color:inherit' }, h('h3', {}, title), list.length ? list.map(([k, n]) => h('div', { class: 'bar' }, h('span', {}, k), h('i', { style: `width:${100 * n / top}%` }), h('span', {}, format(n)))) : h('p', { class: 'soft small' }, 'Nothing to show'));
}
function detail(run) {
  const b = run.builds.find(q => q.id === pick.b), t = run.targets.find(q => q.id === pick.t), all = run.rows.filter(r => r.build === pick.b && r.target === pick.t);
  const rows = all.filter(r => view === 'all' || r.skill === view), played = rows.filter(r => r.result !== 'error');
  const killers = {}, places = {}, damage = {};
  for (const r of played) {
    for (const d of r.deaths) { killers[d.by] = (killers[d.by] || 0) + 1; if (d.room) places[d.room] = (places[d.room] || 0) + 1; }
    for (const [k, n] of Object.entries(r.sources)) damage[k] = (damage[k] || 0) + n;
  }
  const total = Object.values(damage).reduce((a, n) => a + n, 0), head = (list, from = 1) => h('tr', {}, list.map((x, i) => h('th', { class: i >= from ? 'n' : '' }, x)));
  const figures = list => list.map(x => h('td', { class: 'n' }, x)), skill = id => run.skills.find(s => s.id === id)?.name ?? id;
  return h('section', { class: 'panel', id: 'detail' }, h('div', { class: 'row ends' }, h('h2', {}, `${b.name} in ${t.name}`), h('button', { class: 'small', onclick: () => { pick = null; draw(); } }, 'Close')),
    h('div', { class: 'scroll' }, h('table', {}, head(['Player', 'Won', 'Time to win', 'In combat', 'Deaths', 'Damage taken', 'Dodges', 'Perfect dodges', 'Perfect third blows', 'Flasks']),
      run.skills.map(s => {
        const m = measure(all.filter(r => r.skill === s.id)), avg = f => mean(m.played.map(f)), thirds = avg(r => r.thirds);
        return m.played.length > 0 && h('tr', {}, h('td', {}, s.name), figures([`${m.won.length} of ${m.played.length}`, clock(m.time), clock(middle(m.won.map(r => r.combat))), one(m.deaths), Math.round(avg(r => r.taken)).toLocaleString('en-GB'),
          one(avg(r => r.dodges)), one(avg(r => r.perfects)), thirds ? percent(avg(r => r.gleams) / thirds) : '–', one(avg(r => r.drinks))]));
      }))),
    h('div', { class: 'two' }, ranking('What killed the hero', killers), ranking('Damage by source', damage, n => percent(n / total))),
    Object.keys(places).length > 0 && h('div', { class: 'two' }, ranking('Where the hero died', places)),
    h('details', {}, h('summary', {}, 'Every run'), h('div', { class: 'scroll' }, h('table', {}, head(['Player', 'Seed', 'Result', 'Time', 'In combat', 'Deaths', 'Notes'], 3),
      rows.map(r => h('tr', {}, h('td', {}, skill(r.skill)), h('td', {}, r.seed), h('td', {}, words[r.result] ?? r.result), figures(r.result === 'error' ? ['–', '–', '–'] : [clock(r.seconds), clock(r.combat), r.deaths.length]),
        h('td', { class: 'small', style: 'white-space:pre-wrap' }, r.result === 'error' ? r.error + (r.where ? '\n' + r.where : '') : r.result === 'won' ? '' :
          [r.end.room && 'Ended in ' + r.end.room, `at ${r.end.x}, ${r.end.z}`, r.bossLeft != null && percent(r.bossLeft) + ' of the boss’s life left'].filter(Boolean).join(' · '))))))));
}
function download(run) {
  const safe = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s; };
  const keys = ['result', 'seconds', 'combat', 'damage', 'taken', 'healing', 'dodges', 'perfects', 'thirds', 'gleams', 'drinks', 'bossLeft'];
  const lines = [['build', 'target', 'realm', 'player', 'seed', ...keys, 'deaths', 'killed by', 'ended in', 'error'], ...run.rows.map(r => {
    const t = run.targets.find(q => q.id === r.target);
    return [run.builds.find(b => b.id === r.build).name, t.name, t.realm, run.skills.find(s => s.id === r.skill).name, r.seed, ...keys.map(k => r[k]), r.deaths?.length, r.deaths?.map(d => d.by).join('; '), r.end?.room, r.error];
  })];
  const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(safe).join(',')).join('\r\n')], { type: 'text/csv' })), download: `playtest-${run.id}.csv` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const title = r => (r.name || new Date(r.started).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }));
let history = [];
function resultsPage() {
  const list = h('section', { class: 'panel' }, h('div', { class: 'row' }, h('label', { class: 'row' }, 'Run', h('select', { onchange: does(async e => { pick = null; view = 'all'; await open(e.target.value); draw(); }) },
    history.length ? history.map(r => option(r.id, `${title(r)} · ${r.done} of ${r.total}${r.version ? ' · version ' + r.version : ''}`, shown?.id)) : option('', 'None yet'))),
    shown && h('button', { class: 'small', onclick: () => download(shown) }, 'Save as spreadsheet'),
    shown && h('button', { class: 'small', onclick: does(async () => {
      if (!confirm('Delete the results of this run?')) return;
      await call('DELETE', 'runs/' + shown.id);
      shown = pick = null;
      await show('results');
    }) }, 'Delete')));
  if (!shown) return [list, h('p', { class: 'soft' }, 'Results appear here while a run is under way.')];
  const { setup: s } = shown, errors = shown.rows.filter(r => r.result === 'error');
  return [list, h('section', { class: 'panel' },
    h('div', { class: 'row ends' }, h('h2', {}, title(shown)), h('div', { class: 'row' }, [{ id: 'all', name: 'All players' }, ...shown.skills].map(k => h('button', { class: 'small' + (view === k.id ? ' main' : ''), 'aria-pressed': String(view === k.id), onclick: () => { view = k.id; draw(); } }, k.name)))),
    h('p', { class: 'soft small' }, `${plural(s.repeats, 'repeat')} · tier ${s.tier} · gives up after ${plural(s.lives, 'death')} · ${s.match ? 'gear matched to each level' : 'gear as built'}. Times are the median of the runs that won. Select a cell for details.`),
    errors.length > 0 && h('p', { class: 'small' }, `${plural(errors.length, 'run')} failed with an error and ${errors.length === 1 ? 'is' : 'are'} left out of the figures. Latest: ${errors.at(-1).error}`),
    h('div', { class: 'scroll' }, h('table', { class: 'matrix' }, h('tr', {}, h('th', {}, 'Build'), shown.targets.map(t => h('th', {}, t.name, h('div', { class: 'small' }, t.id.startsWith('boss:') ? 'Boss' : t.boss || t.realm)))),
      shown.builds.map(b => h('tr', {}, h('th', {}, b.name), shown.targets.map(t => cell(shown, b, t))))))), pick && detail(shown)];
}

/* ---------- the page ---------- */
function draw() {
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
  if (!book) return;
  main.replaceChildren(...{ builds: buildsPage, run: runPage, results: resultsPage }[tab]().filter(Boolean));
  tally();
}
async function show(next) {
  tab = next;
  store.set('tab', tab);
  if (tab === 'results') {
    history = await call('GET', 'runs');
    if (!shown && history.length) await open((history.find(r => r.id === store.get('run')) ?? history[0]).id);
  }
  draw();
}
function progress() {
  const bar = $('progress'), s = state;
  bar.hidden = !s.running;
  if (!s.running) return;
  const left = s.done > 2 ? (Date.now() - s.started) / s.done * (s.total - s.done) / 1000 : null;
  bar.replaceChildren(h('strong', {}, `${s.done} of ${plural(s.total || 0, 'run')}`), h('progress', { max: s.total || 1, value: s.done }),
    h('span', { class: 'soft' }, left == null ? 'Loading the first levels' : 'About ' + clock(left) + ' left'), s.failed > 0 && h('span', {}, s.failed + ' failed'), h('button', { class: 'small', onclick: does(() => call('POST', 'stop', {})) }, 'Stop'));
}
let timer, seen = -1;
async function watch() {
  clearTimeout(timer);
  try {
    const before = state.running;
    state = await call('GET', 'state');
    progress();
    if (state.problem) say(state.problem);
    const changed = state.done !== seen || before !== state.running;
    seen = state.done;
    // Leave the page alone while something on it is open or being chosen
    const busy = pick || ['SELECT', 'INPUT'].includes(document.activeElement?.tagName);
    if (changed && tab === 'results' && shown?.id === state.id && (!busy || !state.running)) {
      await open(state.id);
      history = await call('GET', 'runs');
      draw();
    } else tally();
  } catch (e) { say(e.message); }
  if (state.running) timer = setTimeout(watch, 1500);
}

for (const b of document.querySelectorAll('[data-tab]')) b.addEventListener('click', does(() => show(b.dataset.tab)));
try {
  [book, builds] = await Promise.all([call('GET', 'catalogue'), call('GET', 'builds')]);
  wish.workers = Math.max(1, Math.min(book.workers, wish.workers || book.usual));
  await show(tab);
  await watch();
} catch (e) {
  main.replaceChildren();
  say('The playtest lab could not start.\n' + e.message);
}
