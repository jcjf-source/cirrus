// Device preferences are independent of heroes and exported crews. A damaged
// preference should never cost a player a working way to move or open Gear.
export const CONTROL_KEY = 'cirrus.controls.v1';
const defaults = {
  up: ['KeyW', 'ArrowUp'], left: ['KeyA', 'ArrowLeft'], down: ['KeyS', 'ArrowDown'], right: ['KeyD', 'ArrowRight'],
  attack: ['KeyJ'], dodge: ['Space'], flask: ['KeyV'],
  fissure: ['KeyQ', 'Digit1'], whirl: ['KeyE', 'Digit2'], leap: ['KeyR', 'Digit3'],
  chain: ['KeyF', 'Digit4'], roar: ['KeyC', 'Digit5'], night: ['KeyX', 'Digit6'],
  gear: ['KeyI', 'KeyB'], stars: ['KeyT'], arts: ['KeyK'], chart: ['KeyG'], sound: ['KeyM'], wide: ['KeyO'],
};
const actions = Object.keys(defaults);
const symbols = {
  ArrowUp: '↑', ArrowLeft: '←', ArrowDown: '↓', ArrowRight: '→',
  Space: 'Space', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', Minus: '−', Equal: '=',
  BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.', Slash: '/', Backslash: '\\',
  Semicolon: ';', Quote: '’', Backquote: '\u0060', IntlBackslash: 'Intl',
  NumpadAdd: 'N+', NumpadSubtract: 'N−', NumpadMultiply: 'N×', NumpadDivide: 'N÷', NumpadDecimal: 'N.',
};
export const keyText = code => symbols[code] || code.replace(/^(Key|Digit)/, '').replace('Numpad', 'N');
export const allowedKey = code => typeof code === 'string' && (Object.hasOwn(symbols, code) ||
  /^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code));
export const newControls = () => ({ left: false, keys: Object.fromEntries(
  actions.map(action => [action, [defaults[action][0], defaults[action][1] || '']])) });

export function keyMap(keys) {
  const map = new Map();
  for (const action of actions) {
    const pair = keys?.[action];
    if (!Array.isArray(pair) || pair.length !== 2 || !pair[0]) return null;
    for (const code of pair) {
      if (code === '') continue;
      if (!allowedKey(code) || map.has(code)) return null;
      map.set(code, action);
    }
  }
  return map;
}

// Edit a draft. Swapping two occupied buttons never leaves either action
// unbound. Backspace and Delete are handled by the editor, not assigned here.
export function bindKey(keys, action, slot, code) {
  if (!Object.hasOwn(defaults, action) || (slot !== 0 && slot !== 1)) return { error: 'action' };
  if (!code && slot === 0) return { error: 'primary' };
  if (code !== '' && !allowedKey(code)) return { error: 'reserved' };
  const prev = keys[action][slot];
  if (prev === code) return {};
  const other = code && actions.find(id => keys[id].includes(code));
  if (other) {
    const index = keys[other].indexOf(code);
    if (!prev && index === 0) return { error: 'occupied', other };
    keys[other][index] = prev;
  }
  keys[action][slot] = code;
  return { other, prev };
}

export function readControls(storage) {
  try {
    const raw = (storage || globalThis.localStorage).getItem(CONTROL_KEY);
    const v = raw && JSON.parse(raw);
    if (typeof v?.left === 'boolean' && keyMap(v.keys)) return v;
  } catch { /* Storage can be blocked. */ }
  return newControls();
}

export function saveControls(value, storage) {
  if (typeof value?.left !== 'boolean' || !keyMap(value.keys)) return false;
  try {
    const raw = JSON.stringify(value);
    const local = storage || globalThis.localStorage;
    local.setItem(CONTROL_KEY, raw);
    return local.getItem(CONTROL_KEY) === raw;
  } catch { return false; }
}

// Moving over Play or a panel must not aim the next keyboard swing at a
// menu button. Keep an ongoing mouse attack aimed while crossing the HUD.
export function updateMouse(input, game, event, surface) {
  const dragging = (event.buttons & 1 && input.attack) || (event.buttons & 2 && (input.secondary || input.whirl));
  input.seen = game.mode === 'play' && !game.paused && !game.leaving && !game.p?.dead &&
    (event.target === surface || !!dragging);
  if (!input.seen) {
    input.ground = null;
    return;
  }
  input.mouse.x = event.clientX;
  input.mouse.y = event.clientY;
}

export const isMovement = id => ['left', 'right', 'up', 'down'].includes(id);
export function updateMovement(input) {
  const held = new Set(Object.values(input.keys));
  const x = Number(held.has('right')) - Number(held.has('left'));
  const y = Number(held.has('down')) - Number(held.has('up'));
  const length = Math.hypot(x, y) || 1;
  input.mx = x / length;
  input.my = y / length;
}
