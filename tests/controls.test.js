import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, ORDER } from '../js/data.js';
import { CONTROL_KEY, newControls, keyText, allowedKey, readControls, saveControls, keyMap, bindKey, updateMouse, updateMovement } from '../js/controls.js';

test('default keyboard shortcuts still match the six skills, gear aliases and both movement layouts', () => {
  const a = newControls(), { keys } = a, map = keyMap(keys);
  assert.equal(a.left, false);
  for (const [i, id] of ORDER.entries()) {
    assert.equal(keyText(keys[id][0]), SKILLS[id].key);
    assert.equal(map.get('Digit' + (i + 1)), id);
  }
  for (const [id, code] of Object.entries({ up: 'KeyW', left: 'ArrowLeft', down: 'KeyS', right: 'ArrowRight',
    dodge: 'Space', attack: 'KeyJ', gear: 'KeyB', chart: 'KeyG', sound: 'KeyM', wide: 'KeyO' })) {
    assert.equal(map.get(code), id);
  }
});

test('edits exchange occupied keys, including two slots of one action, without orphaning primary keys', () => {
  const { keys } = newControls();
  assert.deepEqual(bindKey(keys, 'up', 0, 'KeyS'), { other: 'down', prev: 'KeyW' });
  assert.equal(keyMap(keys).get('KeyW'), 'down');
  assert.equal(keyMap(keys).get('KeyS'), 'up');
  bindKey(keys, 'gear', 1, 'KeyI');
  assert.deepEqual(keys.gear, ['KeyB', 'KeyI']);
  bindKey(keys, 'gear', 1, '');
  assert.equal(keyMap(keys).has('KeyI'), false);
  const snapshot = structuredClone(keys);
  assert.equal(bindKey(keys, 'attack', 1, 'KeyS').error, 'occupied');
  assert.equal(bindKey(keys, 'attack', 0, '').error, 'primary');
  for (const code of ['F5', 'Escape', 'Tab', 'ControlLeft', 'MetaRight', 'constructor', 'KeyAB']) {
    assert.equal(allowedKey(code), false);
    assert.equal(bindKey(keys, 'dodge', 0, code).error, 'reserved');
  }
  assert.deepEqual(keys, snapshot);
  bindKey(keys, 'attack', 1, 'Digit1');
  assert.equal(keyMap(keys).get('Digit1'), 'attack');
  assert.deepEqual(keys.fissure, ['KeyQ', '']);
  bindKey(keys, 'dodge', 0, 'ShiftRight');
  assert.equal(keyText(keys.dodge[0]), 'R Shift');
  assert.equal(newControls().keys.dodge[0], 'Space');
});

test('storage failures and corrupt or overlapping maps leave a playable default layout', () => {
  const saved = {};
  const storage = { getItem: k => saved[k], setItem: (k, v) => { saved[k] = v; } };
  const a = newControls();
  a.left = true;
  bindKey(a.keys, 'gear', 0, 'KeyZ');
  assert.equal(saveControls(a, storage), true);
  assert.deepEqual(readControls(storage), a);
  assert.deepEqual(Object.keys(saved), [CONTROL_KEY]);
  a.keys.dodge[0] = 'KeyZ';
  assert.equal(saveControls(a, storage), false);
  for (const raw of ['{', null, '42', '{}', JSON.stringify(a), '{"left":false,"keys":[]}']) {
    saved[CONTROL_KEY] = raw;
    assert.deepEqual(readControls(storage), newControls());
  }
  const blocked = { getItem() { throw Error(); }, setItem() { throw Error(); } };
  assert.deepEqual(readControls(blocked), newControls());
  assert.equal(saveControls(newControls(), blocked), false);
});

test('menu clicks leave keyboard aim free until a pointer returns to the island', () => {
  const input = { mouse: {} }, game = { mode: 'title' }, surface = {}, menu = {};
  const point = (target, buttons = 0) => updateMouse(input, game, { target, buttons, clientX: 72, clientY: 99 }, surface);
  point(menu);
  assert.equal(input.seen, false);
  point(surface);
  assert.equal(input.seen, false);
  game.mode = 'play';
  point(surface);
  assert.equal(input.seen, true);
  assert.deepEqual(input.mouse, { x: 72, y: 99 });
  input.ground = { x: 10, z: 12 };
  game.paused = true;
  point(menu);
  assert.equal(input.seen, false);
  assert.equal(input.ground, null);
  point(surface);
  assert.equal(input.seen, false);
  game.paused = false;
  point(menu);
  assert.equal(input.seen, false);
  point(surface, 1);
  assert.equal(input.seen, true);
  input.attack = true;
  point(menu, 1);
  assert.equal(input.seen, true);
  point(menu);
  assert.equal(input.seen, false);
  input.whirl = true;
  point(menu, 2);
  assert.equal(input.seen, true);
  game.leaving = true;
  point(surface);
  assert.equal(input.seen, false);
});

test('overlapping movement keys cancel opposites and retain a held alias on release', () => {
  const input = { keys: { KeyW: 'up', ArrowUp: 'up', KeyD: 'right', KeyJ: 'attack' } };
  updateMovement(input);
  assert.ok(Math.abs(Math.hypot(input.mx, input.my) - 1) < 1e-12);
  assert.equal(input.mx, -input.my);
  delete input.keys.KeyW;
  input.keys.KeyA = 'left';
  updateMovement(input);
  assert.equal(input.mx, 0);
  assert.equal(input.my, -1);
  input.keys.ArrowDown = 'down';
  updateMovement(input);
  assert.equal(input.my, 0);
});
