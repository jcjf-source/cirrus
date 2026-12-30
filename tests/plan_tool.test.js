import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { foeGroups, foes } from '../js/editor/foes.js';
import { decode } from '../js/editor/storage.js';
import { blank, line, marker, pin, room, span, waxworks } from '../js/editor/plan.js';
import { REGIONS, objectiveText } from '../js/atlas.js';
import { BOSSES } from '../js/bosses.js';
import { REALMS } from '../js/realms.js';
import { describe, review } from '../tools/plan.mjs';

const read = name => readFileSync(new URL('../plans/' + name, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const example = () => decode(JSON.parse(read('README.md').match(/```json\n([\s\S]+?)\n```/)[1].replaceAll('\r', '')));

test('the plan written out in the guide opens in the editor, has every type of item and passes the checks', () => {
  const doc = example();
  assert.deepEqual([...new Set(doc.items.map(p => p.type))].sort(),
    ['boss', 'door', 'enemy', 'exit', 'note', 'room', 'stairs', 'start', 'treasure', 'trigger', 'wall', 'zone']);
  assert.deepEqual(review(doc).problems, []);
});

test('the guide lists every enemy, and those not made yet are the ones designed for their realms', () => {
  const guide = read('README.md'), designed = read('../ENEMIES.md').split(/^## /m);
  for (const g of foeGroups()) {
    const row = guide.split('\n').find(l => l.replace(/^\| \d+\. /, '| ').startsWith(`| ${g.name}`)) ?? '';
    assert.deepEqual([...row.matchAll(/`(\w+)`/g)].map(m => m[1]), g.foes, g.name);
    const part = designed.find(s => /^\d+\. /.test(s) && g.name.endsWith(s.split('\n')[0].replace(/^\d+\. (The )?/, '').trim()));
    if (part) assert.deepEqual([...part.matchAll(/^\| \*\*(.+?)\*\*/gm)].map(m => m[1]), g.foes.map(id => foes[id].name), g.name);
    else assert.ok(['any', 'tide'].includes(g.id), g.name);
  }
});

test('the guides give the same length for a level as the editor', () => {
  assert.ok(read('README.md').includes(`${span.min} to ${span.max} m from start to exit`));
  assert.ok(read('../docs/LEVEL_EDITOR.md').includes(`${span.min}–${span.max} m end to end`));
  const said = length => {
    const a = room(0, 0), b = room(length, 0), path = line('corridor', pin(a), pin(b));
    const doc = { ...blank('Length'), items: [a, b, path, marker('start', 0, 0, a.id), marker('exit', length, 0, b.id)] };
    return review(doc).remarks.some(r => r.includes('Most levels should be'));
  };
  assert.deepEqual([span.min - 10, span.min, span.max, span.max + 10].map(said), [true, false, false, true]);
});

test('the plan command tells the waves and the kind of each area', () => {
  const doc = example();
  doc.items[1].refs = [{ file: '01_climax.jpg' }];
  const text = describe(doc, review(doc));
  assert.match(text, /The court \[court\]:.*\n      art: 01_climax\.jpg/);
  assert.match(text, /Past the font.*\n      wave 1: 3 x Wick Runner\n      wave 2: 2 x Wax Knight/);
  assert.match(text, /The heavy guard.*comes in wave 2 of “Past the font”/);
  assert.match(text, /Dry font.*objective, round 5 m x 5 m, 2 m high/);
});

test('plan review remarks when a larger level relies on a single connector kind', () => {
  const rs = Array.from({ length: 7 }, (_, i) => room(i * 60, (i % 2) * 30));
  const paths = rs.slice(1).map((r, i) => line('corridor', pin(rs[i]), pin(r)));
  const doc = { ...blank('All corridors'), items: [...rs, ...paths, marker('start', 0, 0, rs[0].id), marker('exit', 360, 0, rs[6].id)] };
  assert.match(review(doc).remarks.join('\n'), /Mix stairs, corridors and bridges/);
});

test('the example plan is the Waxworks of the editor', () => {
  const doc = decode(JSON.parse(read('the-waxworks-example.cirrus.json'))), found = review(doc), own = review(decode(waxworks()));
  assert.deepEqual([found.problems, found.remarks], [[], []]);
  assert.equal(doc.items.length, waxworks().items.length);
  assert.ok(Math.abs(found.report.main - own.report.main) < 0.1);
});

test('the plan command names what is wrong and passes on every note', () => {
  const doc = example();
  doc.items = doc.items.filter(p => p.id !== 'climb');
  const found = review(doc), text = describe(doc, found);
  assert.ok(found.problems.some(p => p.startsWith('The court: No continuous floor')), found.problems.join('\n'));
  assert.match(text, /to put right:/);
  for (const p of [doc, ...doc.items]) if (p.notes) assert.ok(text.includes(p.notes), p.notes);
});

test('the list of levels matches the chart of the game', () => {
  const [bosses, others] = read('LEVELS.md').split('## Levels without a boss');
  const row = (text, realm) => text.split('\n').find(l => l.startsWith('| ') && l.includes(`. ${realm} |`));
  for (const { id, name } of REALMS) for (const n of REGIONS[id]) {
    if (n.boss) assert.ok(row(bosses, name).includes(`| ${n.name}: **${BOSSES[n.boss].name}** |`), n.id);
    else {
      assert.ok(row(others, name).includes(`| ${n.name} |`), n.id);
      assert.ok(others.includes(`| ${objectiveText(n)} |`), n.id);
    }
  }
});

test('every level from The Thousand Lamps on has notes', () => {
  const files = readdirSync(new URL('../plans/realms/', import.meta.url)).sort();
  assert.equal(files.length, REALMS.length - 2);
  REALMS.slice(2).forEach(({ id, name }, i) => {
    const text = read('realms/' + files[i]);
    assert.ok(text.startsWith(`# ${i + 3}. ${name}\n`), files[i]);
    assert.ok(read('LEVELS.md').includes(`(realms/${files[i]})`), files[i]);
    const levels = text.split(/^## (?=\d+\. )/m).slice(1);
    assert.equal(levels.length, REGIONS[id].length, files[i]);
    REGIONS[id].forEach((n, k) => {
      const title = `${k + 1}. ${n.name}` + (n.boss ? `: ${BOSSES[n.boss].name}` : '');
      assert.ok(levels[k].startsWith(title + '\n'), title);
      assert.ok(levels[k].includes('`' + n.id + '`'), n.id);
    });
  });
});
