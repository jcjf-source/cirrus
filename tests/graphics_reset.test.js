import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');

// The browser may keep an ordinary canvas on the graphics card, and a driver reset wipes it. Floors, attack warnings and
// other paintings used in the world are made only once, so they ask for ordinary memory with willReadFrequently.
// The canvases below are either redrawn all the time or painted again by ui.repaint().
const REDRAWN = { 'ui.js': 3, 'champion_plates.js': 1, 'darkroom.js': 1 };

test('paintings used in the world survive a graphics reset', () => {
  for (const f of readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js'))) {
    // map.image is a painting that already exists: it keeps the memory it was made with
    const plain = [...read(f).matchAll(/(map\.image)?\.getContext\('2d'\)/g)].filter((m) => !m[1]);
    assert.equal(plain.length, REDRAWN[f] || 0, `${f}: use getContext('2d', { willReadFrequently: true })`);
  }
});

test('the fight lettering is painted again once the graphics return', () => {
  assert.match(read('main.js'), /webglcontextrestored[\s\S]*?game\.restoreGraphics\(\);\s*ui\.repaint\(\);/);
});
