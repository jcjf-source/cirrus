import { BAG_VIEWS, canGraft, donors, graftQuote, inBuild } from './inventory.js';
import { SIGNATURES } from './spoils.js';
import { MYTHICS, SLOTS, canReroll, itemLines, setOf } from './items.js';
import { BOSSES } from './bosses.js';
import { bossArt, glyph } from './icons.js';

const options = (pairs, current) => pairs.map(([key, name]) =>
  `<option value="${key}" ${key === current ? 'selected' : ''}>${name}</option>`).join('');

export function filters(ui) {
  const count = ui.g.s.bag.filter(it => it.fresh).length;
  const views = { ...BAG_VIEWS, fresh: count ? `New (${count})` : 'New' };
  return `<div class="bag-filter">
    <select aria-label="Filter bag by slot" id="bag-slot">${options([['', 'All slots'], ...Object.entries(SLOTS)], ui.bagSlot)}</select>
    <select aria-label="Filter bag by type" id="bag-view">${options(Object.entries(views), ui.bagView)}</select>
    </div>`;
}

export function gearControls(ui, on) {
  const g = ui.g;
  for (const [id, key] of [['#bag-slot', 'bagSlot'], ['#bag-view', 'bagView']]) {
    document.querySelector(id).onchange = (e) => {
      ui[key] = e.target.value;
      if (g.s.bag.includes(ui.sel)) ui.sel = null;
      ui.keep();
    };
  }
  on('#clear-bag', () => { ui.bagSlot = ''; ui.bagView = 'all'; });
  on('#loot-guide', () => {
    document.querySelector('#toast').classList.remove('show');
    const it = ui.sel || g.s.gear.sword;
    ui.tracking = { slot: it.slot, base: it.base, set: it.set, kind: it.set ? 'set' : it.myth ? 'power' : 'signature', back: 'loot-guide' };
    ui.render();
    document.querySelector('#pbody').scrollTop = 0;
    document.querySelector('#fb').focus({ preventScroll: true });
    return false;
  });
  on('#lock-item', () => {
    const it = ui.sel;
    if (it.locked) delete it.locked;
    else it.locked = true;
    g.save();
    ui.toast(it.locked ? 'Locked · protected from scrap and Wear best' : 'Unlocked');
  });
}

export function signatureText(it) {
  if (!it.signature) return '';
  const id = it.signature;
  return `<div class="boss-gift">${bossArt(id)}<div><b>${BOSSES[id].name.split(', ')[0]} · Carry</b>
    <p>${SIGNATURES[id].text}</p></div></div>`;
}

// Overall worth is an estimate. Show the actual powers and set thresholds at stake.
export function tradeoffs(hero, it, old) {
  if (old === it) return '';
  const facts = [];
  if (old?.signature && it.signature !== old.signature) facts.push(['bad', 'Lose ' + SIGNATURES[old.signature].name]);
  if (old?.myth && old.myth !== it.myth) facts.push(['bad', 'Lose ' + MYTHICS.find(m => m.id === old.myth).name]);
  if (old?.set !== it.set) {
    for (const [q, lose] of [[old, true], [it, false]]) {
      const set = setOf(q);
      if (!set) continue;
      const now = Object.values(hero.gear).filter(b => b.set === set.id).length;
      const row = set.rows.find(r => r.n === now + (lose ? 0 : 1));
      if (row) facts.push([lose ? 'bad' : 'good', `${lose ? 'Lose' : 'Gain'} ${set.name} (${row.n}) · ${row.text}`]);
    }
  }
  return facts.map(([c, text]) => `<p class="swap-effect ${c}">${text}</p>`).join('');
}

export function scrapButton(hero, it, value) {
  if (hero.gear[it.slot] === it) return '';
  const blocked = it.locked ? 'Locked' : inBuild(hero, it) ? 'In build' : '';
  return blocked ? `<button disabled>${blocked}</button>` :
    `<button id="sc" aria-label="Scrap for ${value} shards">Scrap <small>${glyph('shard')}+${value}</small></button>`;
}

export function graftPanel(hero, it) {
  if (it.graft) return '<section><p>Grafted · The transfer is spent. You can still swap individual lines.</p></section>';
  if (!canGraft(it)) return '';
  const available = donors(hero, it);
  return `<section class="graft"><details id="transfer">
    <summary>Graft a line <small>Once per rare</small></summary>
    <p>Transfer one affix from a spare rare ${SLOTS[it.slot].toLowerCase()} to this piece. The roll scales to level ${it.il}. The spare is consumed.</p>
    ${available.length ? '<div id="graft-choices"></div>' :
    '<p>Keep a spare rare of the same slot in your bag. Locked items, builds, boss rewards, set pieces and items already grafted or imprinted are protected.</p>'}
  </details></section>`;
}

export function wireGraft(ui, it) {
  const box = document.getElementById('graft-choices');
  if (!box) return;
  const g = ui.g, h = g.s, sources = donors(h, it);
  const lines = (q) => itemLines(q).filter(l => l.kind === 'affix' && canReroll(q, l.k));
  const out = lines(it);
  let donor = sources[0], removed = out[0].k, added = '', armed = false;
  const field = (id, name, choices, current) =>
    `<label>${name}<select id="${id}">${options(choices, current)}</select></label>`;
  function draw(focus) {
    const candidates = lines(donor).map(l => [l.k, graftQuote(h, it, donor, removed, l.k)])
      .filter(([, quote]) => quote).map(([k, quote]) => [k, quote.line.text]);
    if (!candidates.some(([k]) => k === added)) added = candidates[0]?.[0] || '';
    const quote = graftQuote(h, it, donor, removed, added);
    box.innerHTML =
      field('spare', 'Sacrifice', sources.map((q, i) => [i, `${q.name} · Lv ${q.il}`]), sources.indexOf(donor)) +
      field('remove-line', 'Replace', out.map(l => [l.k, l.text]), removed) +
      (quote ? field('gain-line', 'Gain at this level', candidates, added) +
        `<p class="graft-result">${armed ? 'Permanently destroy ' + donor.name + '?' : 'Keeps the remaining lines and any imprint.'}</p>
         <button id="commit-graft" class="pay ${armed ? 'confirm' : ''}" ${h.shards < quote.cost ? 'disabled' : ''}>
            ${armed ? 'Confirm sacrifice' : 'Graft'} <small>${glyph('shard')}${quote.cost}</small></button>` :
        '<p>No eligible transfer. Choose another line or spare item.</p>');
    for (const select of box.querySelectorAll('select')) select.onchange = () => {
      armed = false;
      if (select.id === 'spare') donor = sources[Number(select.value)];
      if (select.id === 'remove-line') removed = select.value;
      if (select.id === 'gain-line') added = select.value;
      draw(select.id);
    };
    const button = box.querySelector('#commit-graft');
    if (button) button.onclick = () => {
      if (!armed) {
        armed = true;
        draw('commit-graft');
        return;
      }
      if (!g.graft(it, donor, removed, added)) return;
      ui.struck = 'cut:' + added;
      ui.keep();
      ui.toast(quote.line.text + ' · Grafted');
    };
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  draw();
}
