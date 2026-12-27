// A fixed-level rematch audit. Run with Node. Does not load the renderer,
// read a save or grant anything to a player. See LOOT.md for assumptions.
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { Campaign } from '../js/campaign.js';
import { DropTable } from '../js/drop_table.js';
import { newAccount } from '../js/saves.js';
import { REGIONS, voyage, setChance } from '../js/atlas.js';
import { SIGNATURES, SIGNATURE_LIMIT, REGIONAL } from '../js/spoils.js';

const localNodes = Object.keys(REGIONAL).flatMap(id => REGIONS[id]);
const courts = localNodes.filter(n => SIGNATURES[n.boss]);
const modes = ['carry', 'relight', 'revived'];
const seed = 271226;

// Roll through the normal clear transaction and boss table. Keep one of
// every set piece and remember powers after the chest has fully rolled.
// Gear and level stay fixed, so new luck stats cannot cloud the comparison.
class Rematch extends Campaign(DropTable(class {})) {
  constructor(node, mode, tier, level) {
    super();
    this.account = newAccount();
    this.s = this.account.heroes[0];
    this.p = { dead: false };
    this.direct = [];
    this.owned = new Set();
    for (const n of localNodes) this.conquest.records[n.id] = tier;
    Object.assign(this.s, { lvl: level, first: false, best: tier - 1 });
    const leg = voyage(this.conquest, this.s, node, tier - 1, mode !== 'carry', 1);
    if (leg?.length !== 0) throw Error('Missing rematch ' + node.id);
    Object.assign(this.s, leg, { trophyLost: mode === 'revived' });
  }
  save() {}
  after() {}
  take(it) {
    this.direct.push(it);
    this.keep(it);
  }
  keep(it) {
    if (it.myth) this.s.codex[it.myth] = 1;
    if (!it.set) return;
    const id = it.set + '/' + it.slot;
    if (this.owned.has(id)) return;
    this.s.bag.push(it);
    this.owned.add(id);
  }
  clear() {
    this.s.finished = false;
    this.direct.length = 0;
    const reserved = this.onClear();
    const floor = this.bossDrops(reserved);
    for (const it of floor) this.keep(it);
    return { direct: this.direct, floor };
  }
}

// The item factory reads Math.random. Use a private sequence per case
// so filtering to one boss reproduces its full-table result. Always restore
// the process RNG, including when a game rule throws.
function sample(node, mode, wins, tier, level) {
  let state = seed + courts.indexOf(node) * modes.length + modes.indexOf(mode);
  const original = Math.random;
  Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  try {
    const g = new Rematch(node, mode, tier, level);
    const counts = { items: 0, signature: 0, trophy: 0, featured: 0, otherSet: 0, mythic: 0, favoured: 0 };
    const target = SIGNATURES[node.boss];
    let wait = 0, longest = 0;
    for (let i = 0; i < wins; i++) {
      const { direct, floor } = g.clear();
      const featured = direct.filter(it => it.set);
      const signatures = direct.filter(it => it.signature);
      const trophies = direct.filter(it => it.trophy);
      const total = direct.length + floor.length;
      if (total !== 5 + featured.length || featured.length > 1 || featured.some(it => it.set !== node.set) ||
          floor[1]?.slot !== 'sword' || signatures.length > 1 || signatures.some(it => it.signature !== node.boss) ||
          (mode !== 'carry' && signatures.length) || trophies.length !== Number(mode === 'relight') ||
          trophies.some(it => it.trophy.boss !== node.boss)) throw Error('Unexpected payout at ' + node.id);
      counts.items += total;
      counts.featured += featured.length;
      counts.signature += signatures.length;
      counts.trophy += trophies.length;
      if (mode === 'carry') {
        longest = Math.max(longest, ++wait);
        if (wait > SIGNATURE_LIMIT) throw Error('Miss limit exceeded at ' + node.id);
        if (signatures.length) wait = 0;
      }
      for (const it of floor) {
        if (it.set) counts.otherSet++;
        if (it.myth) counts.mythic++;
        if (it.myth === target.myth) counts.favoured++;
      }
    }
    return { boss: node.boss, mode, wins, level, tier, luck: g.luck(),
      setChance: setChance(node, true, mode !== 'carry'), longest, counts };
  } finally {
    Math.random = original;
  }
}

export function lootAudit({ wins = 2000, tier = 1, level = 11, boss } = {}) {
  for (const [label, value, cap] of [['wins', wins, 1000000], ['tier', tier, 1000], ['level', level, 1000]]) {
    if (!Number.isInteger(value) || value < 1 || value > cap) throw RangeError(`${label} must be a whole number from 1 to ${cap}`);
  }
  const selected = courts.filter(n => boss == null || n.boss === boss);
  if (!selected.length) throw Error('Unknown court. Choose ' + courts.map(n => n.boss).join(', '));
  const rows = selected.flatMap(n => modes.map(mode => sample(n, mode, wins, tier, level)));
  return { seed, rows };
}

function show({ rows }) {
  const { tier, level, wins } = rows[0];
  console.log(`${wins} victories per boss and sun choice · Tier ${tier} · Level ${level} · Seed ${seed}`);
  console.log('Items per 100 repeat victories. Revived means a Relit win after dying. Wait is the longest Carry streak in wins, including the drop.');
  const metrics = (rows, mode) => {
    const list = rows.filter(row => row.mode === mode);
    const n = list.reduce((s, r) => s + r.wins, 0);
    const rate = key => +(100 * list.reduce((s, r) => s + r.counts[key], 0) / n).toFixed(2);
    return { mode, items: rate('items'), bossRare: rate('signature'), trophy: rate('trophy'),
      featured: rate('featured'), randomSet: rate('otherSet'), mythic: rate('mythic'),
      favoured: rate('favoured'), wait: Math.max(...list.map(r => r.longest)) || '–' };
  };
  console.table(rows.map(r => ({ boss: r.boss, ...metrics([r], r.mode) })));
  if (rows.length > modes.length) console.table(modes.map(mode => metrics(rows, mode)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: {
    wins: { type: 'string', default: '2000' }, level: { type: 'string', default: '11' },
    tier: { type: 'string', default: '1' }, boss: { type: 'string' }, json: { type: 'boolean' },
  } });
  const result = lootAudit({ wins: +values.wins, level: +values.level, tier: +values.tier, boss: values.boss });
  if (values.json) console.log(JSON.stringify(result, null, 2));
  else show(result);
}
