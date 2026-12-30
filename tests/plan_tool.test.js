import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { decode } from '../js/editor/storage.js';
import { waxworks } from '../js/editor/plan.js';
import { REGIONS, objectiveText } from '../js/atlas.js';
import { BOSSES } from '../js/bosses.js';
import { REALMS } from '../js/realms.js';
import { describe, review } from '../tools/plan.mjs';

const read = name => readFileSync(new URL('../plans/' + name, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const example = () => decode(JSON.parse(read('README.md').match(/```json\n([\s\S]+?)\n```/)[1].replaceAll('\r', '')));

test('the plan written out in the guide opens in the editor, has every type of item and passes the checks', () => {
  const doc = example();
  assert.deepEqual([...new Set(doc.items.map(p => p.type))].sort(),
    ['boss', 'door', 'enemy', 'exit', 'note', 'room', 'stairs', 'start', 'treasure', 'wall', 'zone']);
  assert.deepEqual(review(doc).problems, []);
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
