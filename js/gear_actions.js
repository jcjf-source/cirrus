import { canGraft, donors, graftQuote, inBuild, itemKey } from './inventory.js';
import { scrapItem } from './bag_review.js';
import { SIGNATURES } from './spoils.js';
import { BAG_SIZE, MYTHICS, SLOTS, TEMPER_MAX, baseName, canReroll, itemLines, setOf, temperMul } from './items.js';
import { BOSSES } from './bosses.js';
import { setMatches, wornCount } from './set_catalogue.js';
import { setFocus } from './set_labels.js';
import { bossArt, glyph } from './icons.js';
import { sfx } from './audio.js';

const options = (pairs, current) => pairs.map(([key, name]) =>
  `<option value="${key}" ${key === current ? 'selected' : ''}>${name}</option>`).join('');

// A redraw can follow a rotation, a control change or a forge action.
// Keep the draft only while this piece is still on the anvil.
const transfers = new WeakMap();

export function gearControls(ui, on) {
  transfers.delete(ui);
  const g = ui.g, hero = g.s, it = ui.sel;
  const selected = () => it && g.s === hero && ui.sel === it &&
    (hero.gear[it.slot] === it || hero.bag.includes(it));
  const move = wear => {
    if (!selected()) return false;
    if (wear) {
      if (!hero.bag.includes(it)) return false;
      g.equip(it);
    } else {
      if (!g.unequip(it)) return false;
      ui.resetBag();
    }
    ui.keep();
    const close = document.getElementById('sx');
    const cell = document.querySelector(`#pbody .cell[data-item="${itemKey(it)}"]`);
    document.getElementById('card').scrollTop = 0;
    (close?.offsetWidth ? close : cell)?.focus();
    return false;
  };
  on('#eq', () => move(true));
  on('#unequip', () => move(false));
  on('#sc', () => {
    if (selected()) scrapItem(ui, it);
    return false;
  });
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
    if (!selected()) return false;
    if (it.locked) delete it.locked;
    else it.locked = true;
    sfx(it.locked ? 'lock' : 'unlock');
    g.save();
    if (!g.saveIssue) ui.toast(it.locked ? 'Locked · protected from scrap and Wear best' : 'Unlocked');
    ui.keep();
    // Under Locked or Scrappable the item may have left this view.
    (document.getElementById('lock-item') || document.getElementById('bag-view'))?.focus();
    return false;
  });
}

export function equipButton(hero, it) {
  if (hero.gear[it.slot] !== it) return '<button id="eq" class="main">Equip</button>';
  if (it.slot === 'sword') return '';
  const full = hero.bag.length >= BAG_SIZE;
  return `<button id="unequip" ${full ? 'disabled aria-label="Unequip unavailable. Your bag is full."' : ''}>${full ? 'Bag full' : 'Unequip'}</button>`;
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
  if (old?.signature && it.signature !== old.signature) facts.push(['bad', 'Power lost · ' + SIGNATURES[old.signature].name]);
  if (old?.myth && old.myth !== it.myth) facts.push(['bad', 'Power lost · ' + MYTHICS.find(m => m.id === old.myth).name]);
  if (old?.set !== it.set) {
    for (const [q, lose] of [[old, true], [it, false]]) {
      const set = setOf(q);
      if (!set) continue;
      const now = wornCount(hero.gear, set);
      const row = set.rows.find(r => r.n === now + (lose ? 0 : 1));
      if (!row) continue;
      const school = set.path ? setFocus(set) + ' · ' : '';
      if (!setMatches(set, hero)) {
        facts.push(['', `${set.name} · Pieces ${now} → ${now + (lose ? -1 : 1)} · ${school}Dormant`]);
      } else {
        facts.push([lose ? 'bad' : 'good', `${lose ? 'Lose' : 'Gain'} ${set.name} (${row.n}) · ${school}${row.text}`]);
      }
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

export function forgeNotice(hero, it) {
  const links = hero.builds?.filter(b => b.gear[it.slot] === it.id).map(b => b.name);
  const lock = it.locked ? 'This item is locked against scrap. You can still forge it.' : '';
  const shared = links?.length ? 'Changes also apply to ' + links.join(' · ') + '.' : '';
  return lock || shared ? `<p class="forge-notice">${[lock, shared].filter(Boolean).join(' ')}</p>` : '';
}

export function temperPreview(it) {
  const t = it.temper || 0;
  if (t >= TEMPER_MAX) return 'Fully tempered';
  // The 8% increment applies to the base, so later steps add less than
  // 8% of today's value. Low-level armour may round to the same integer.
  const show = level => (it.dmg || [it.arm]).map(n => Math.round(n * temperMul({ temper: level }))).join('–');
  const now = show(t), next = show(t + 1);
  return now === next ? `+8% of base. Still rounds to ${next}.` :
    `${it.dmg ? 'Damage' : 'Armour'} ${now} → <b>${next}</b>`;
}

const title = it => it.name + (it.temper ? ' +' + it.temper : '');
const spareName = (it, i) => `#${i + 1} · ${title(it)} · Lv ${it.il}`;
const lineOf = (hero, it, key) => itemLines(it, 0, hero).find(l => l.kind === 'affix' && l.k === key)?.text;
const owned = (ui, hero, it) => ui.forging && ui.sel === it && ui.g.s === hero &&
  (hero.gear[it.slot] === it || hero.bag.includes(it));

function spareDetail(hero, it) {
  const history = [it.raised && 'Raised', it.recut && 'Swapped'].filter(Boolean);
  const base = [baseName(it), ...history].join(' · ');
  return `<p class="forge-spare"><b>${base}</b> ${itemLines(it, 0, hero).map(l => l.text).join(' · ')}</p>`;
}

// Save the exact pieces shown, including any tempering or graft. Forging a
// shared item changes all its builds. The safe action gets keyboard focus.
function confirmForge(ui, it, { heading, detail, action, cost, donor, control, apply }) {
  if (document.getElementById('forge-confirm')) return;
  const hero = ui.g.s;
  const snapshot = () => JSON.stringify([it, donor, forgeNotice(hero, it)]);
  const before = snapshot();
  const modal = document.createElement('dialog');
  modal.id = 'forge-confirm';
  modal.setAttribute('aria-labelledby', 'forge-heading');
  modal.setAttribute('aria-describedby', 'forge-detail');
  modal.innerHTML = `<div class="scroll" tabindex="0">
    <h2 id="forge-heading">${heading}</h2>
    <div id="forge-detail">${detail}${forgeNotice(hero, it)}</div>
    <p role="alert" hidden></p></div>
    <div class="forge-actions"><button id="forge-cancel" autofocus>Cancel</button>
      <button id="forge-accept" class="quiet">${action}<small>${cost} shards</small></button></div>`;
  document.body.append(modal);
  const cancel = modal.querySelector('#forge-cancel'), accept = modal.querySelector('#forge-accept');
  cancel.onclick = () => modal.close();
  modal.onclose = () => {
    modal.remove();
    // Rotating the screen rebuilds the forge under this dialog.
    if (ui.forging && document.activeElement === document.body) {
      const button = control.id ? document.getElementById(control.id) :
        document.querySelector(`.works [data-f="${control.dataset.f}"]`);
      const target = button?.offsetWidth && !button.disabled ? button : document.getElementById('fb');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'nearest' });
    }
  };
  accept.onclick = () => {
    if (owned(ui, hero, it) && snapshot() === before && apply()) {
      modal.close();
      finishForge(ui);
      return;
    }
    const warning = modal.querySelector('[role=alert]');
    modal.querySelector('#forge-heading').textContent = 'No changes made';
    modal.querySelector('#forge-detail').hidden = true;
    warning.hidden = false;
    warning.textContent = 'The gear or shard balance changed. Nothing was spent.';
    modal.querySelector('.scroll').scrollTop = 0;
    accept.hidden = true;
    cancel.textContent = 'Back to the forge';
    cancel.focus();
    modal.onclose = () => {
      modal.remove();
      if (!ui.forging) return;
      ui.keep();
      document.getElementById('fb')?.focus();
    };
  };
  modal.showModal();
}

function finishForge(ui) {
  const result = ui.struck;
  ui.keep();
  const next = document.querySelector(`.works [data-f="${result}"]:enabled`) ||
    document.querySelector('.seat .sel') || document.getElementById('fb');
  document.querySelector('.works .new')?.scrollIntoView({ block: 'nearest' });
  next?.focus({ preventScroll: true });
  next?.scrollIntoView({ block: 'nearest' });
}

export function graftPanel(hero, it) {
  if (it.graft) return '<section><p>Grafted · The transfer is spent. You can still swap individual lines.</p></section>';
  if (!canGraft(it)) return '';
  const available = donors(hero, it);
  return `<section class="graft"><details id="transfer">
    <summary id="graft-summary">Graft a line <small>Once per rare</small></summary>
    <p>Move one line from a spare rare ${SLOTS[it.slot].toLowerCase()}. The roll scales to level ${it.il}. This destroys the spare.</p>
    ${available.length ? '<div id="graft-choices"></div>' :
    '<p>Keep a spare rare of the same slot in your bag. Locked items, builds, boss rewards, set pieces and items already grafted or imprinted are protected.</p>'}
  </details></section>`;
}

function wireGraft(ui, it) {
  const previous = transfers.get(ui);
  transfers.delete(ui);
  const details = document.getElementById('transfer');
  if (!details) return;
  const g = ui.g, h = g.s, sources = donors(h, it);
  const same = previous?.hero === h && previous.it === it;
  const draft = { hero: h, it, open: false };
  transfers.set(ui, draft);
  details.ontoggle = () => { draft.open = details.open; };
  const box = document.getElementById('graft-choices');
  if (!box) {
    if (same && !previous.donor) details.open = draft.open = previous.open;
    return;
  }
  const lines = (q) => itemLines(q, 0, h).filter(l => l.kind === 'affix' && canReroll(q, l.k));
  const out = lines(it);
  // Remember the actual spare, never its position or a legacy numeric id.
  if (same && sources.includes(previous.donor) && out.some(l => l.k === previous.removed)) {
    Object.assign(draft, previous);
    details.open = draft.open;
  } else Object.assign(draft, { donor: sources[0], removed: out[0].k, added: '' });
  const field = (id, name, choices, current) =>
    `<label>${name}<select id="${id}">${options(choices, current)}</select></label>`;
  function draw(focus) {
    const { donor, removed } = draft;
    const candidates = lines(donor).map(l => [l.k, graftQuote(h, it, donor, removed, l.k)])
      .filter(([, quote]) => quote).map(([k, quote]) => [k, quote.line.text]);
    if (!candidates.some(([k]) => k === draft.added)) draft.added = candidates[0]?.[0] || '';
    const { added } = draft;
    const quote = graftQuote(h, it, donor, removed, added);
    box.innerHTML =
      field('spare', 'Sacrifice', sources.map((q, i) => [i, spareName(q, i)]), sources.indexOf(donor)) +
      spareDetail(h, donor) +
      field('remove-line', 'Replace', out.map(l => [l.k, l.text]), removed) +
      (quote ? field('gain-line', 'Gain at this level', candidates, added) +
        `<p class="graft-result">Keeps the remaining lines and any imprint.</p>
         <button id="commit-graft" class="pay" aria-label="Graft for ${quote.cost} shards" ${h.shards < quote.cost ? 'disabled' : ''}>
            Graft <small>${glyph('shard')}${quote.cost.toLocaleString('en-GB')}</small></button>` :
        '<p>No eligible transfer. Choose another line or spare item.</p>');
    for (const select of box.querySelectorAll('select')) select.onchange = () => {
      if (select.id === 'spare') draft.donor = sources[Number(select.value)];
      if (select.id === 'remove-line') draft.removed = select.value;
      if (select.id === 'gain-line') draft.added = select.value;
      draft.open = details.open;
      draw(select.id);
    };
    const button = box.querySelector('#commit-graft');
    if (button) button.onclick = () => confirmForge(ui, it, {
      heading: 'Sacrifice ' + title(donor) + '?',
      detail: `<p>On <b>${title(it)}</b>, replace ${lineOf(h, it, removed)} with <b>${quote.line.text}</b>. This uses its only graft.</p>
        <p>Permanently destroy spare ${spareName(donor, sources.indexOf(donor))}.</p>${spareDetail(h, donor)}`,
      action: 'Confirm sacrifice', donor, control: button, cost: quote.cost.toLocaleString('en-GB'),
      apply: () => {
        const current = graftQuote(h, it, donor, removed, added);
        if (!current || current.cost !== quote.cost || current.line.v !== quote.line.v) return false;
        if (!g.graft(it, donor, removed, added)) return false;
        ui.struck = 'cut:' + added;
        if (!g.saveIssue) ui.toast(quote.line.text + ' · Grafted');
        return true;
      },
    });
    if (focus) {
      const next = document.getElementById(focus);
      next?.focus({ preventScroll: true });
      next?.scrollIntoView({ block: 'nearest' });
    }
  }
  draw();
}

// Keep the graft picker separate. Its own price and confirmation depend
// on the two selected lines, rather than just the item on the anvil.
export function wireForge(ui, it) {
  wireGraft(ui, it);
  const g = ui.g, hero = g.s;
  for (const button of document.querySelectorAll('.works .pay[data-f]')) {
    const [action, key] = button.dataset.f.split(':');
    const cost = button.querySelector('small').textContent;
    const old = action === 'cut' ? lineOf(hero, it, key) : MYTHICS.find(m => m.id === it.myth)?.name;
    const power = action === 'imp' && MYTHICS.find(m => m.id === key);
    const name = action === 'cut' ? 'Swap ' + old : power ? (old ? 'Replace ' + old + ' with ' : 'Imprint ') + power.name :
      (action === 'tm' ? 'Temper ' : 'Raise ') + title(it);
    button.setAttribute('aria-label', name + ' for ' + cost + ' shards');
    const apply = () => {
      const n = action === 'tm' ? g.temper(it) : action === 'up' ? g.raise(it) :
        action === 'cut' ? g.reroll(it, key) : g.imprint(it, key);
      if (n) ui.struck = action === 'cut' ? 'cut:' + n : action;
      return !!n;
    };
    button.onclick = () => {
      if (!owned(ui, hero, it)) return;
      if (old && (action === 'cut' || power) && (it.locked || inBuild(hero, it))) {
        const detail = power ? `Replace <b>${old}</b> with <b>${power.name}</b>.` :
          `Swap <b>${old}</b> for a random line. The result can be weaker.`;
        confirmForge(ui, it, {
          heading: 'Change ' + title(it) + '?', detail: `<p>${detail}</p>`,
          action: power ? 'Replace power' : 'Confirm swap', control: button, cost, apply,
        });
      } else if (apply()) finishForge(ui);
    };
  }
}
