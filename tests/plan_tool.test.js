import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decode } from '../js/editor/storage.js';
import { waxworks } from '../js/editor/plan.js';
import { describe, review } from '../tools/plan.mjs';

const read = name => readFileSync(new URL('../plans/' + name, import.meta.url), 'utf8');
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
