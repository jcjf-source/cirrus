import { PORTRAITS, STAGE_ART } from '../js/icon_index.js';
import { FILE_LIMIT, counts, groupAttempts, mergeReport, outcome, parseReport, rematches, summary, starTotals } from './report-data.mjs';
import { TALENTS } from '../js/stars.js';
import { starMetrics } from '../js/star_results.js';

const $ = id => document.getElementById(id);
const book = new Map(), selectors = [];
const countLabels = ['Items', 'Signatures', 'Trophies', 'Featured sets', 'Random sets', 'Mythics', 'Favoured'];
const format = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const n = x => x == null ? '–' : format.format(x);
const time = x => x == null ? '–' : x < 60 ? x.toFixed(1) + 's' : Math.floor(x / 60) + 'm ' + Math.floor(x % 60) + 's';
const percent = x => x == null ? '–' : x > 0 && x < 0.001 ? 'Below 0.1%' : n(x * 100) + '%';
const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const collate = new Intl.Collator('en-GB', { numeric: true });
const order = ['Campaign', 'Practice', 'Invulnerable Practice', 'Earlier reports', 'Scripted Practice'];

// File content is only ever passed to text nodes. Selectors, classes and
// image paths are controlled by the page or the game's known icon list.
function el(name, cls, text) {
  const node = document.createElement(name);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function metric(label, value, note) {
  const box = el('div', 'metric');
  box.append(el('span', '', label), el('strong', '', value));
  if (note) box.append(el('small', '', note));
  return box;
}

function portrait(r) {
  const id = r.boss === 'banquet' && !PORTRAITS.has('banquet') ? 'table' : r.boss;
  const stage = r.target.replace('.', '-');
  const key = PORTRAITS.has(id) ? 'boss-' + id : STAGE_ART.has(stage) ? 'stage-' + stage : 'sun';
  const icon = el('img', 'portrait');
  icon.alt = '';
  icon.loading = 'lazy';
  icon.src = '../art/ui/' + key + '.webp';
  return icon;
}

function filter(id, title, read, more = false, label = read) {
  const select = el('select');
  select.id = 'by-' + id;
  const box = el('label', '', title);
  box.append(select);
  $(more ? 'more-filters' : 'main-filters').append(box);
  selectors.push({ id, read, label, select, more });
  select.addEventListener('change', draw);
}

filter('sample', 'Play mode', r => r.sample);
filter('build', 'Game build', r => r.build);
filter('target', 'Encounter', r => r.target, false, r => r.name + (r.route === 'Prologue' ? ' · Prologue' : ''));
filter('sun', 'Sun', r => r.sun);
filter('route', 'Route', r => r.route, true);
filter('start', 'Start', r => r.checkpoint, true);
filter('tier', 'Tier', r => r.tier ?? 'Unknown', true);
filter('threat', 'Threat', r => r.threat, true);
filter('level', 'Hero level', r => r.profile.level, true);
filter('stars', 'Stars', r => r.profile.stars, true);
filter('keystone', 'Keystone', r => Object.keys(r.keystones), true, k => TALENTS[k].name);
filter('name', 'Build or sword', r => r.profile.name, true);
filter('fragment', 'Fragment', r => r.profile.fragment, true);

function updateFilters() {
  for (const { id, read, label, select } of selectors) {
    const options = new Map();
    for (const r of book.values()) {
      const values = read(r);
      if (Array.isArray(values)) {
        for (const key of values) options.set(key, label(key));
      } else options.set(String(values), String(label(r)));
    }
    const old = select.value;
    const modes = id === 'sample';
    const values = [...options].sort((a, b) => modes ? order.indexOf(a[0]) - order.indexOf(b[0]) : collate.compare(a[1], b[1]));
    select.replaceChildren();
    if (!modes) select.add(new Option('All', ''));
    for (const [v, label] of values) select.add(new Option(label, v));
    if (options.has(old)) select.value = old;
  }
}

function stats(rows) {
  const s = summary(rows);
  $('totals').replaceChildren(
    metric('Cleared', s.wins + ' / ' + s.resolved, s.resolved ? percent(s.wins / s.resolved) + ' of outcomes' : 'No outcomes yet'),
    metric('Deaths', s.deaths, s.ringDeaths + ' in the ring'),
    metric('Boss time', time(s.fight), 'Median · ' + plural(s.killCount, 'timed kill')),
    metric('Untouched', s.killCount ? s.unhurt + ' / ' + s.killCount : '–', 'Boss kills with no life lost')
  );
  $('definitions').textContent = 'Time and DPS use medians from victories. Boss figures cover only time in the ring. ' +
    'Lowest life shows how far players brought the boss down on failed fights, using the median. Defeats on the approach still count in outcomes. ' +
    (rows.some(r => r.fellOnClear) ? 'When both fell, one attempt counts as a clear and a death. ' : '') +
    (s.other ? plural(s.other, 'withdrawn or unfinished attempt') + ' excluded from the figures. ' : '') +
    (rows.some(r => r.prior) ? 'Earlier files lack boss timing and unique attempt keys. Matching observations count once.' : '');
}

function starLine(k, fields) {
  const line = el('p', 'star-line');
  const icon = el('img');
  icon.alt = '';
  icon.loading = 'lazy';
  icon.src = '../art/ui/star-key-' + k + '.webp';
  const labels = fields ? starMetrics[k](fields).map(([name, result]) => name + ' ' + result).join(' · ') :
    'Earlier export without measurements';
  line.append(icon, el('b', '', TALENTS[k].name), el('span', '', labels));
  return line;
}

function stars(rows) {
  const list = Object.entries(starTotals(rows)).sort((a, b) => b[1].attempts - a[1].attempts);
  $('star-totals').hidden = !list.length;
  $('star-lines').replaceChildren(...list.map(([key, { attempts, values }]) => {
    const line = starLine(key, values);
    line.append(el('small', '', plural(attempts, 'attempt')));
    return line;
  }));
}

function details(r) {
  const box = el('details', 'attempt'), head = el('summary');
  const p = r.profile;
  head.append(el('b', r.result, outcome[r.result]), el('span', '', p.name),
    el('span', '', time(r.seconds) + ' total' + (r.court ? ' · ' + time(r.court.seconds) + ' boss' : '')));
  box.append(head);
  const facts = [
    'Level ' + p.level, plural(p.stars, 'star'), p.fragment,
    n(r.damage) + ' damage', n(r.taken) + ' life lost',
  ];
  if (r.court) {
    facts.push(n(r.court.taken) + ' life lost in the ring', n(r.court.max) + ' boss life');
    if (r.result !== 'clear') facts.push(percent(r.court.lowest) + ' lowest boss life');
  }
  if (r.fellOnClear) facts.push('You and the boss both fell');
  if (r.fps != null) facts.push(n(r.fps) + ' FPS');
  box.append(el('p', '', facts.join(' · ')));
  for (const [k, fields] of Object.entries(r.keystones)) box.append(starLine(k, fields));
  if (r.fatal) {
    const f = r.fatal;
    box.append(el('p', 'death', f.name + ' dealt ' + n(f.damage) + ' damage with ' + n(Math.ceil(f.before)) + ' life left.' +
      (f.telegraphed ? ' The hit was telegraphed.' : '')));
  }
  if (r.payout) {
    const t = r.payout, earned = counts.map((k, i) => t[k] ? countLabels[i] + ' ' + t[k] : '').filter(Boolean);
    if (r.cost) box.append(el('p', '', time(r.cost.seconds) + ' of play across ' + plural(r.cost.attempts, 'attempt') + '.'));
    box.append(el('p', '', [t.repeat ? 'Rematch' : 'First victory', 'Hero at payout · Lv ' + t.level, 'Luck ×' + t.luck.toFixed(2),
      ...earned].join(' · ')));
  }
  box.append(el('p', 'hint', p.gear.join('   /   ')));
  return box;
}

function pages(target, items, render, button) {
  let next = 0;
  const add = () => {
    const end = Math.min(items.length, next + 25);
    while (next < end) target.append(render(items[next++]));
    button.hidden = next >= items.length;
    button.onclick = button.hidden ? null : add;
  };
  target.replaceChildren();
  add();
}

function encounter(group) {
  const r = group.items[0], p = r.profile;
  const card = el('details', 'group'), head = el('summary');
  const main = el('div', 'name');
  main.append(el('h3', '', r.name));
  if ($('split').checked) main.append(el('b', '',
    [p.name, p.fragment, ...Object.keys(r.keystones).map(k => TALENTS[k].name)].join(' · ')));
  main.append(el('p', '', ['Lv ' + p.level, plural(p.stars, 'star'), 'Tier ' + n(r.tier),
    'Threat ' + r.threat, r.sun].join(' · ')));
  main.append(el('small', '', [r.build, r.route, r.checkpoint].join(' · ')));
  const values = el('div', 'values');
  const cleared = metric('Cleared', group.wins + ' / ' + group.resolved, plural(group.deaths, 'death'));
  const other = group.other ? ' · ' + group.other + ' unfinished' : '';
  cleared.lastChild.textContent += other;
  values.append(cleared, metric(r.boss ? 'Boss time' : 'Clear time', time(r.boss ? group.fight : group.completed),
    r.boss ? time(group.completed) + ' total' : 'Median'));
  if (r.boss) {
    values.append(metric('Boss DPS', n(group.dps), group.killCount ? n(group.taken) + ' life lost' : ''),
      metric('Lowest life', percent(group.lowest), group.falls ? plural(group.falls, 'boss defeat') : ''));
  }
  const avatar = portrait(r);
  head.append(avatar, main, values);
  card.append(head);
  card.addEventListener('toggle', () => {
    if (!card.open || card.childElementCount > 1) return;
    const list = el('div', 'attempts'), more = el('button', 'subtle', 'Show more attempts');
    card.append(list, more);
    pages(list, group.items, details, more);
  });
  return card;
}

function rewards(rows) {
  const sets = rematches(rows), unit = $('unit').value;
  const cost = unit === 'time' || unit === 'attempts';
  $('loot-unit').textContent = cost ?
    'Active play or attempts on completed rematches divided by items rolled. Includes earlier attempts before rising. A dash means no drops or incomplete timing. Abandoned voyages and loading are excluded.' :
    'Delivered and floor items from repeat boss victories, even those left behind. Small samples can swing widely.';
  $('rewards').hidden = !sets.length;
  $('loot').replaceChildren();
  let samples = 0;
  for (const g of sets) {
    const line = el('div', 'payout'), label = el('div', 'name');
    samples += g.n;
    label.append(el('h3', '', g.mode), el('small', '', [g.build, 'Tier ' + n(g.tier), plural(g.n, 'win')].join(' · ')));
    if (cost) label.append(el('p', '', g.timed === g.n ? time(g.seconds) + ' · ' + plural(g.attempts, 'attempt') : 'Incomplete timing'));
    line.append(label);
    const show = k => {
      if (cost && (!g[k] || g.timed !== g.n)) return '–';
      if (unit === 'time') return time(g.seconds / g[k]);
      if (unit === 'attempts') return n(g.attempts / g[k]);
      return unit === 'raw' ? n(g[k]) : n(100 * g[k] / g.n);
    };
    counts.forEach((k, i) => line.append(metric(countLabels[i], show(k))));
    $('loot').append(line);
  }
  $('loot-note').textContent = plural(samples, 'rematch', 'rematches') + ' with complete rolls. Favoured mythics also count towards mythics. ' +
    'Only Carry and Relight rematches count. Open an attempt to check its level and luck.';
}

function draw() {
  const rows = [...book.values()].filter(r => selectors.every(({ select, read }) => {
    if (!select.value) return true;
    const values = read(r);
    return Array.isArray(values) ? values.includes(select.value) : String(values) === select.value;
  }));
  const active = selectors.filter(f => f.more && f.select.value).length;
  $('active-count').textContent = active ? '(' + active + ')' : '';
  $('count').textContent = rows.length + ' of ' + plural(book.size, 'attempt');
  $('nothing').hidden = !!rows.length;
  $('analysis').hidden = !rows.length;
  if (!rows.length) return;
  stats(rows);
  stars(rows);
  const groups = groupAttempts(rows, $('split').checked);
  const compare = {
    name: () => 0, deaths: (a, b) => b.deaths - a.deaths, mass: (a, b) => b.items.length - a.items.length,
    quick: (a, b) => (a.fight ?? Infinity) - (b.fight ?? Infinity),
    slow: (a, b) => (b.fight ?? -1) - (a.fight ?? -1),
  }[$('sort').value];
  groups.sort((a, b) => compare(a, b) || collate.compare(a.items[0].name, b.items[0].name));
  pages($('groups'), groups, encounter, $('more'));
  rewards(rows);
}

$('sort').onchange = draw;
$('unit').onchange = draw;
$('split').onchange = draw;
$('reset').onclick = () => {
  for (const { id, select } of selectors) if (id !== 'sample') select.value = '';
  draw();
};
$('clear').onclick = () => {
  book.clear();
  $('results').hidden = $('clear').hidden = true;
  $('guide').hidden = $('welcome').hidden = false;
  for (const id of ['notice', 'groups', 'loot', 'totals']) $(id).replaceChildren();
  $('more').onclick = null;
  $('advanced').open = $('split').checked = false;
  $('sort').value = 'name';
  $('unit').value = 'rate';
  updateFilters();
  $('add').focus();
};

let reading = false;
async function load(files) {
  if (reading || !files.length) return;
  reading = $('add').disabled = $('clear').disabled = $('drop').disabled = true;
  const notice = $('notice');
  notice.textContent = 'Reading ' + plural(files.length, 'file') + '…';
  let added = 0, repeated = 0, updated = 0, skipped = 0, problem;
  try {
    for (const file of files) {
      try {
        if (file.size > FILE_LIMIT) throw Error('Files must be 2 MB or smaller');
        const changes = mergeReport(book, parseReport(await file.text()));
        added += changes.added;
        repeated += changes.duplicates;
        updated += changes.updated;
      } catch (error) {
        skipped++;
        problem ??= file.name.slice(0, 80) + ' — ' + error.message;
      }
    }
    notice.textContent = [added + ' new', updated ? updated + ' updated' : '', repeated ? repeated + ' repeated' : '',
      skipped ? skipped + ' skipped' : ''].filter(Boolean).join(' · ');
    if (problem) notice.append(el('p', 'death', problem));
    if (!book.size) return;
    $('guide').hidden = $('welcome').hidden = true;
    $('results').hidden = $('clear').hidden = false;
    updateFilters();
    draw();
  } finally {
    reading = $('add').disabled = $('clear').disabled = $('drop').disabled = false;
  }
}

$('add').onclick = $('drop').onclick = () => $('files').click();
$('files').onchange = () => {
  const files = Array.from($('files').files);
  $('files').value = '';
  load(files);
};
document.addEventListener('dragover', e => {
  e.preventDefault();
  if (!reading && e.dataTransfer.types.includes('Files')) $('drag').hidden = false;
});
document.addEventListener('dragleave', e => { if (!e.relatedTarget) $('drag').hidden = true; });
document.addEventListener('drop', e => {
  e.preventDefault();
  $('drag').hidden = true;
  load(Array.from(e.dataTransfer.files));
});
