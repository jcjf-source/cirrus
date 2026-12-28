// Lets Node load and step the real game without a browser, a graphics card or
// sound. Import this before anything in js/. Rules, AI, effects that carry
// damage and animation timing all run from the game's own files. Only the
// picture and the page are missing.
import { registerHooks } from 'node:module';

if (!registerHooks) {
  console.error('This needs Node 22.15 or newer. You have ' + process.version + '.');
  process.exit(1);
}

// js/three.js re-exports the vendored library. Swap its two classes that talk
// to a graphics card. The name declared here wins over the re-exported one.
const three = `
export * from './vendor/three.module.min.js';
import { WebGLRenderTarget } from './vendor/three.module.min.js';
const any = new Proxy(function () {}, {
  get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : any,
  apply: () => any,
  set: () => true,
});
const quiet = ['setPixelRatio', 'setSize', 'setRenderTarget', 'render', 'compile', 'clear', 'setViewport', 'setScissor', 'setScissorTest', 'initTexture'];
export class WebGLRenderer {
  constructor({ canvas }) {
    Object.assign(this, { domElement: canvas, shadowMap: {}, state: any, properties: any,
      extensions: { has: () => false, get: () => null }, info: { programs: [], render: {} },
      capabilities: { getMaxAnisotropy: () => 1 } });
    for (const k of quiet) this[k] = () => {};
  }
  getContext() { return any; }
  getPixelRatio() { return 1; }
  getRenderTarget() { return null; }
}
export class PMREMGenerator {
  fromScene() { return new WebGLRenderTarget(1, 1); }
  dispose() {}
}`;
// Three.js rolls dice to name every mesh. Give it its own, so that whatever is
// built or already cached cannot shift the seeded luck of a fight.
const ownDice = source => 'const dice = Math.random;\n' + String(source).replaceAll('Math.random()', 'dice()');
registerHooks({
  load(url, context, next) {
    if (url.endsWith('/js/three.js')) return { format: 'module', source: three, shortCircuit: true };
    const loaded = next(url, context);
    return url.endsWith('/js/vendor/three.module.min.js') ? { ...loaded, source: ownDice(loaded.source) } : loaded;
  },
});

const none = () => {};
// Solid white. Cloth and feathers are cut to the shape of their painting, so a see-through one would leave nothing to build.
const pixels = (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4).fill(255) });
const gradient = () => ({ addColorStop: none });
// A canvas that accepts every brush stroke and stays blank.
const brush = canvas => new Proxy({
  canvas, getImageData: (x, y, w, h) => pixels(w, h), createImageData: pixels, measureText: () => ({ width: 10 }),
  createRadialGradient: gradient, createLinearGradient: gradient, createConicGradient: gradient,
  createPattern: () => ({ setTransform: none }),
}, { get: (o, k) => k in o ? o[k] : none });

class Element {
  width = 300;
  height = 150;
  children = [];
  dataset = {};
  style = { setProperty: none };
  classList = { add: none, remove: none, toggle: none, contains: () => false };
  getContext() { return this.brush ??= brush(this); }
  querySelector() { return new Element(); }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
}
for (const k of ['append', 'appendChild', 'remove', 'setAttribute', 'removeAttribute', 'toggleAttribute', 'addEventListener', 'removeEventListener'])
  Element.prototype[k] = none;

// Every painting "arrives" at once as a blank square.
class Picture extends Element {
  set src(_) {
    this.width = this.height = this.naturalWidth = this.naturalHeight = 4;
    queueMicrotask(() => this.onload?.());
  }
}

const page = new Element();
Object.assign(page, {
  createElement: () => new Element(), createElementNS: () => new Element(), getElementById: () => new Element(),
  body: new Element(), head: new Element(), documentElement: new Element(), hidden: false,
});
for (const [k, value] of Object.entries({
  window: globalThis, document: page, Image: Picture, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  location: { search: '?dev', hostname: 'localhost', href: 'http://localhost/?dev' },
  matchMedia: () => ({ matches: false, addEventListener: none }),
  localStorage: { getItem: () => null, setItem: none, removeItem: none },
  Worker: class { postMessage() {} terminate() {} }, // bakes sounds nobody will hear
  addEventListener: none, removeEventListener: none,
  requestAnimationFrame: f => setTimeout(f), requestIdleCallback: f => setTimeout(f),
})) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });

const { Game } = await import('../js/game.js');
const { shatterGeo } = await import('../js/foes.js');
const { FOES } = await import('../js/data.js');
// The game cuts these pieces while its title is up. Doing it in the middle of
// a fight would use up some of that fight's luck.
for (const [kind, d] of Object.entries(FOES)) if (kind !== 'boss' && !d.body) shatterGeo(kind);
// Sorrel adds the pose for her blade lock after the game has worked out how
// fast each pose is passed through, so it lacks those speeds and drawing the
// hero throws until the pose is reached. Still is the right speed for one pose.
const { CLIPS } = await import('../js/hero.js');
let lock;
Object.defineProperty(CLIPS, 'lock', { configurable: true, get: () => lock, set(clip) {
  for (const pose of clip) pose.m ??= Object.fromEntries(Object.keys(pose).map(k => [k, 0]));
  lock = clip;
} });

// A fresh Practice game. It can't read or write a save.
export function headlessGame() {
  const input = { mx: 0, my: 0, attack: false, whirl: false, touch: true, ground: null, keys: {} };
  const g = new Game(document.createElement('canvas'), input);
  // Banners, toasts and speech go nowhere.
  g.ui = new Proxy({ playFrame: null }, { get: (o, k) => k in o ? o[k] : none });
  g.testing = true;
  // Nobody sees the mantle move, and it takes a third of the time.
  g.hero.cape.update = g.hero.waist.update = none;
  return g;
}
