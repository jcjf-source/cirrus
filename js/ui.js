// HUD, floating numbers, menus and every kind of input. The painted art lives in icons.js.
import { clearActions } from './action_buffer.js';
import { DODGE_TIME } from './skill_rules.js';
import { playFrame } from './framing.js';
import { showNumber } from './comfort.js';
import { bindComfort, comfortMenu } from './comfort_panel.js';
import { AUTO_SLAM, GLEAM } from './combat_timing.js';
import { firmament, reliquary } from './firmament.js';
import { characters } from './characters.js';
import { wardrobe } from './wardrobe.js';
import { trophyList } from './trophy_list.js';
import { buildBook, buildLinks } from './build_book.js';
import { openSheet, skillFacts } from './stat_panel.js';
import { openHold } from './hold_panel.js';
import { saveWarnings } from './save_store.js';
import { isMovement, keyMap, keyText, readControls, updateMovement } from './controls.js';
import { editControls } from './control_panel.js';
import { fatalArt, fatalMove, lastBlow, openReport, retryHint } from './report_book.js';
import { syncLeap } from './loadouts.js';
import { SIGNATURES } from './spoils.js';
import { bagMatches, crafted, protectedItem } from './inventory.js';
import { suggestWear } from './bag_plan.js';
import { reviewBag } from './bag_review.js';
import { filters, gearControls, signatureText, tradeoffs, scrapButton, graftPanel, wireGraft } from './gear_actions.js';
import { windup } from './telegraph.js';
import { DESCENT, objectiveText, clockTime, availableBoss } from './atlas.js';
import { trophyStats, trophyTarget } from './trophies.js';
import { guardCount } from './shelf.js';
import { rel } from './lift.js';
import { T, clamp } from './gfx.js';
import * as D from './data.js';
import { sfx, setOn, isOn, mix, setMix, start as audioStart } from './audio.js';
import { BOSSES } from './bosses.js';
import { skillArt, itemArt, glyph, omenArt, buffArt, bossArt, speaker } from './icons.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s),
  pc = (v) => Math.round(v * 100) + '%',
  el = (cls, html, tag = 'div') => {
    const d = document.createElement(tag);
    d.className = cls;
    d.innerHTML = html;
    return d;
  };
// big numbers stay short: 12480 reads 12.5k
const brief = (n) => (n < 1e4 ? String(Math.round(n)) : n < 1e6 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'k' : (n / 1e6).toFixed(1) + 'm');

// menus sit side by side here, and in one column otherwise; style.css asks the same question
const WIDE = matchMedia('(min-width: 700px), (min-width: 560px) and (max-height: 520px)');
// distance of each button from the bottom right corner, and its size: two arcs swept by the thumb around the attack button
const TOUCH = {
  attack: [66, 70, 88],
  dodge: [153, 50, 58],
  fissure: [136, 120, 58],
  whirl: [80, 158, 58],
  leap: [213, 72, 52],
  chain: [198, 134, 52],
  roar: [158, 184, 52],
  night: [104, 217, 54],
  flask: [32, 206, 48],
};
const LABEL = { attack: 'Attack', dodge: 'Dodge', flask: 'Drink Duskwater' };
const TABS = { gear: 'Gear', stars: 'Stars', arts: 'Skills', menu: 'Menu' };
const GUISE = { aurelienne: ['Veiled', 'Unveiled', 'Unforgiving'], other: ['Composed', 'Unmasked', 'Undone'] };
// what a run of kills is called, once it is long enough to deserve a name
const RUNS = [
  [5, 'put out'],
  [20, 'and counting'],
  [50, 'a dark evening'],
  [100, 'lights out'],
  [200, 'total eclipse'],
];
// the first hour's lessons, in order of urgency: spoken when they matter, and gone for good once you have done the thing.
// first: only on the first island. on: what to light up. say: [with thumbs, with keys]
const calm = (g) => !g.fighting() && g.rt - (g.ui.busyT || 0) > 1;
const LESSONS = [
  {
    id: 'flask',
    on: '.t-flask',
    when: (g) => g.p.hp < g.st.life * 0.5 && g.p.flasks > 0,
    done: (g) => g.p.drink > 0,
    say: ['You are bleeding. Drink Duskwater', 'You are bleeding. Press {flask} to drink Duskwater'],
  },
  { id: 'move', first: 1, when: () => true, done: (g) => Math.hypot(g.p.x, g.p.z - 2.6) > 2.5, say: ['Drag anywhere to walk', '{up} {left} {down} {right} to walk'] },
  {
    id: 'swing',
    first: 1,
    on: '.t-attack',
    when: () => true,
    done: (g) => g.p.act?.id === 'attack',
    say: ['Hold the sword to swing. It finds its own way', 'Hold the left mouse button or {attack} to swing'],
  },
  {
    id: 'dodge',
    first: 1,
    on: '.t-dodge',
    when: (g) => g.fighting() && (g.p.hp < g.st.life * 0.9 || g.s.kills > 9),
    done: (g) => g.p.act?.id === 'dodge',
    say: ['Crimson means move. This rolls you clear', 'Crimson means move. {dodge} rolls you clear'],
  },
  {
    id: 'skill',
    first: 1,
    on: '.t-fissure',
    when: (g) => g.s.kills > 4 && g.p.um >= 25 && g.fighting(),
    done: (g) => !!D.SKILLS[g.p.act?.id],
    say: ['Swings gather Umbra, the violet ring. Skills spend it', 'Swings gather Umbra. Press {fissure} or hold {whirl} to spend it'],
  },
  {
    id: 'gear',
    on: '[data-open=gear]',
    when: (g) => calm(g) && g.s.bag.some((b) => b.fresh && g.better(b)),
    done: () => false,
    say: ['There is something better in your bag', 'There is something better in your bag. Press {gear}'],
  },
  {
    id: 'star',
    on: '#lvl',
    when: (g) => calm(g) && g.s.pts > 0,
    done: (g) => Object.keys(g.s.talents).length > 1,
    say: ['You have a star to spend. Tap your level', 'You have a star to spend. Press {stars}'],
  },
  {
    id: 'shape',
    on: '[data-open=arts]',
    when: (g) => calm(g) && g.s.lvl > 2,
    done: (g) => Object.values(g.s.mods).some(Boolean),
    say: ['Each skill can be shaped one of three ways, for free', 'Each skill can be shaped one of three ways, for free. Press {arts}'],
  },
];
const SIFT = ['Nothing', 'Common', 'Enchanted', 'Rare'];
const bossTitle = (id) => BOSSES[id]?.title || '';
const bossName = (id) => (BOSSES[id]?.name || 'Somebody bright').replace(', ' + bossTitle(id), '');
const star8 = Array.from(
  { length: 14 },
  (_, i) => `<s style="--a:${((i * 137) % 180) - 90}deg;--d:${60 + ((i * 53) % 70)}px;--w:${(i % 4) * 0.03}s"></s>`,
).join('');

/* ---------- lettering for the fight: every digit is painted once, then stamped ---------- */
const HAND = {
  '': { size: 26, fill: ['#fbf4e2', '#efe4c8', '#cfbf98'], line: '#16110c', w: 2.6 },
  crit: { size: 41, fill: ['#fff0c0', '#eec056', '#b57a24'], line: '#1c1006', w: 3.2 },
  hurt: { size: 31, fill: ['#ffb9a8', '#e2595a', '#b02c36'], line: '#1a0507', w: 2.8 },
  ward: { size: 24, fill: ['#efffff', '#a2e3ff', '#7ba6f0'], line: '#0a1728', w: 2.6 },
  heal: { size: 21, fill: ['#e6f0dc', '#93b98e'], line: '#10190f', w: 2.6 },
  dot: { size: 18, fill: ['#e6dcd2', '#ad8a9c'], line: '#170f15', w: 2.4 },
};
const SERIF = "'Gowun Batang',Georgia,serif",
  SANS = "'Gowun Dodum',sans-serif";
class Lettering {
  constructor(d) {
    this.d = Math.max(1.5, d);
    this.words = new Map();
    this.sheets = {};
    for (const k in HAND) this.sheets[k] = this.paint(HAND[k], [...'0123456789+-.km']);
  }
  paint(h, parts) {
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      s = h.size * this.d,
      pad = (h.w + 3) * this.d, // room for the shadow that falls under it
      font = `700 ${s}px ${SERIF}`;
    x.font = font;
    const ws = parts.map((t) => x.measureText(t).width),
      H = s * 1.15 + pad * 2;
    c.width = Math.ceil(ws.reduce((a, w) => a + w + pad * 2 + 2, 0));
    c.height = Math.ceil(H);
    x.font = font;
    x.lineJoin = 'round';
    const g = x.createLinearGradient(0, pad + s * 0.15, 0, pad + s * 0.95);
    h.fill.forEach((f, i) => g.addColorStop(i / (h.fill.length - 1), f));
    const map = {};
    let at = 0;
    parts.forEach((t, i) => {
      const y = pad + s * 0.88;
      x.strokeStyle = h.line;
      x.lineWidth = h.w * this.d;
      x.shadowColor = 'rgba(4,3,6,.92)';
      x.shadowOffsetX = 1.1 * this.d;
      x.shadowOffsetY = 1.9 * this.d;
      x.shadowBlur = 0.9 * this.d;
      x.strokeText(t, at + pad, y);
      x.shadowColor = 'transparent';
      x.fillStyle = g;
      x.fillText(t, at + pad, y);
      map[t] = [at, ws[i] + pad * 2, ws[i]];
      at += ws[i] + pad * 2 + 2;
    });
    return { c, map, H: c.height, pad };
  }
  // centred on x, y at scale k
  stamp(x2d, txt, kind, x, y, k) {
    let sh = this.sheets[kind] || this.sheets[''],
      word = !/^[-+]?[\d.]+[km]?$/.test(txt);
    if (word) {
      const id = kind + '|' + txt;
      if (this.words.size > 60) this.words.clear();
      sh = this.words.get(id);
      if (!sh) this.words.set(id, (sh = this.paint({ ...(HAND[kind] || HAND['']), size: kind === 'crit' ? 23 : 17 }, [txt])));
    }
    const q = k / this.d,
      list = word ? [txt] : txt;
    let w = 0;
    for (const ch of list) w += sh.map[ch][2];
    let px = x - (w * q) / 2 - sh.pad * q;
    for (const ch of list) {
      const m = sh.map[ch];
      x2d.drawImage(sh.c, m[0], 0, m[1], sh.H, px, y - (sh.H * q) / 2, m[1] * q, sh.H * q);
      px += m[2] * q;
    }
  }
}

export function makeInput() {
  const i = {
    mx: 0,
    my: 0,
    attack: false,
    whirl: false,
    touch: matchMedia('(pointer:coarse)').matches,
    mouse: { x: 0, y: 0 },
    ground: null,
    keys: {},
  };
  return i;
}

export class UI {
  constructor(game, input) {
    this.g = game;
    this.i = input;
    game.ui = this;
    this.tab = 'gear';
    this.sel = null;
    this.over = $('#over');
    this.cx = this.over.getContext('2d');
    this.v = new T.Vector3();
    this.tags = new WeakMap();
    $('#hush').innerHTML = speaker;
    $('#hush').onclick = () => this.hush();
    this.hushed();
    for (const b of $$('#tabs button')) {
      b.innerHTML = glyph(b.dataset.open);
      b.onclick = () => this.open(b.dataset.open);
    }
    $('#lvl').onclick = () => this.open('stars');
    this.btn = {};
    this.held = { attack: new Set(), whirl: new Set() };
    const box = $('#skills');
    for (const id of ['attack', 'fissure', 'whirl', 'leap', 'chain', 'roar', 'night', 'dodge', 'flask']) {
      const k = D.SKILLS[id],
        b = el('t-' + id, '', 'button');
      b.setAttribute('aria-label', k?.name || LABEL[id]);
      b.innerHTML = `<span class="art">${skillArt(id)}</span><i></i><b></b>${id === 'attack' ? '' : `<em class="${id === 'flask' ? 'n' : 'key'}"></em>`}`;
      if (id === 'attack')
        b.innerHTML +=
          '<svg class="orbit" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="v" cx="50" cy="50" r="46" pathLength="100" transform="rotate(-90 50 50)"/></svg>';
      const [x, y, s] = TOUCH[id];
      b.style.cssText = `--x:${x};--y:${y};--s:${s}`;
      box.append(b);
      this.btn[id] = b;
      this.bindBtn(b, id);
    }
    this.setControls(readControls());
    // the painted frames of the menus, fetched before the first menu is opened
    for (const k of ['panel', 'btn-main', 'btn-iron', 'btn-quiet', 'divider-sun', 'divider-fleur', 'banner', 'close', 'tab', 'wax']) new Image().src = `art/ui/${k}.webp`;
    if (input.touch) for (const k of ['touch-attack', 'touch-quatrefoil', 'touch-arch', 'touch-arch-ult', 'touch-flask', 'touch-stick']) new Image().src = `art/ui/${k}.webp`;
    $('#close').onclick = () => this.close();
    $('#ptabs').innerHTML = Object.entries(TABS)
      .map(([k, n]) => `<button data-t="${k}">${glyph(k)}<span>${n}</span></button>`)
      .join('');
    for (const b of $$('#ptabs button'))
      b.onclick = () => {
        this.tab = b.dataset.t;
        this.forging = false;
        this.pickSel();
        sfx('ui');
        this.render();
      };
    $('#death-report').onclick = () => openReport(this);
    $('#rise').onclick = () => {
      $('#dead').hidden = true;
      game.revive();
    };
    $('#sail').onclick = () => this.voyage();
    $('#stay').onclick = () => {
      // A parked hero has no local island to replay. Only Set sail may replace the saved voyage.
      if (game.parked) return characters(game);
      if (game.docked && game.crownLive) return $('#crown-open').click();
      $('#voyage').hidden = true;
      if (game.docked) {
        game.docked = game.s.finished = false;
        game.beginAttempt(false);
        delete game.s.trophyLost;
        game.save();
      }
      game.paused = false;
    };
    this.bind();
    this.setTouch(input.touch);
    this.size();
    // the numbers are painted with the display face, so paint them again once it has arrived
    document.fonts?.load(`700 30px ${SERIF}`, '0').then(
      () => (this.letters = null),
      () => {},
    );
    addEventListener('resize', () => {
      game.resize();
      this.size();
      this.shotK = '';
      if (!$('#panel').hidden) this.keep();
    });
  }
  size() {
    const d = (this.d = Math.min(devicePixelRatio || 1, 2));
    this.over.width = innerWidth * d;
    this.over.height = innerHeight * d;
    this.letters = null;
    const style = getComputedStyle(document.documentElement);
    const edge = id => parseFloat(style.getPropertyValue('--s' + id)) || 0;
    this.inset = { top: edge('t'), bottom: edge('b'), left: edge('l'), right: edge('r') };
    this.frameBounds();
  }
  frameBounds() {
    this.playFrame = playFrame(innerWidth, innerHeight, this.i.touch, this.controls?.left, this.inset);
  }
  // true while a menu hides the island completely, so the frame loop can rest
  get covered() {
    return !$('#panel').hidden || !$('#voyage').hidden || $('#combat-report').open;
  }
  // sound on or off, from the title or with a key
  hush() {
    setOn(!isOn());
    this.hushed();
    if (!$('#panel').hidden && this.tab === 'menu') this.keep();
    else if (this.g.mode !== 'title') this.toast(isOn() ? 'Sound on' : 'Sound off', 1200);
  }
  hushed() {
    const b = $('#hush'),
      on = isOn();
    b.classList.toggle('off', !on);
    b.setAttribute('aria-pressed', !on);
  }
  setTouch(t) {
    if (this.i.touch !== t) this._ls = undefined;
    this.i.touch = t;
    document.body.classList.toggle('touch', t);
    this.frameBounds();
  }

  /* ---------- input ---------- */
  setControls(controls) {
    this.controls = controls;
    this.keyActions = keyMap(controls.keys);
    document.body.classList.toggle('left-pad', controls.left);
    this.frameBounds();
    for (const [id, b] of Object.entries(this.btn)) {
      const badge = b.querySelector('em.key');
      if (badge) badge.textContent = this.shortcut(id);
      b.title = (D.SKILLS[id]?.name || LABEL[id]) + ' · ' + controls.keys[id].filter(Boolean).map(keyText).join(' / ');
    }
    this._ls = undefined;
  }
  shortcut(id) {
    return keyText(this.controls.keys[id][0]);
  }
  down(id, source) {
    const g = this.g;
    if (g.mode !== 'play' || g.paused || g.leaving || g.p?.dead || g.cine?.lock) return;
    audioStart();
    if (id === 'attack' || id === 'whirl') {
      this.held[id].add(source);
      if (this.i[id]) return;
      this.i[id] = true;
      g.press(id);
    } else if (id === 'flask') g.flask();
    else g.press(id);
  }
  up(id, source) {
    if (id !== 'attack' && id !== 'whirl') return;
    this.held[id].delete(source);
    this.i[id] = !!this.held[id].size;
  }
  bindBtn(b, id) {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.pointerType === 'touch') this.setTouch(true);
      try {
        b.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic pointer */
      }
      b.classList.add('on');
      this.down(id, e.pointerId);
    });
    const off = e => {
      b.classList.remove('on');
      this.up(id, e.pointerId);
    };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bind() {
    const i = this.i,
      v = $('#view'),
      st = $('#stick'),
      nub = st.firstElementChild;
    let sid = null,
      ox = 0,
      oy = 0;
    v.addEventListener('pointerdown', (e) => {
      audioStart();
      if (e.pointerType === 'touch') {
        this.setTouch(true);
        if (sid === null && this.g.mode === 'play') {
          sid = e.pointerId;
          ox = clamp(e.clientX, 66, innerWidth - 66);
          oy = clamp(e.clientY, 66, innerHeight - 66);
          st.hidden = false;
          st.style.left = ox + 'px';
          st.style.top = oy + 'px';
          nub.style.transform = '';
        }
      } else {
        this.setTouch(false);
        i.mouse.x = e.clientX;
        i.mouse.y = e.clientY;
        i.seen = true;
        if (e.button === 0) this.down('attack', 'mouse');
        if (e.button === 2) this.down('whirl', 'mouse');
      }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerId === sid) {
        let dx = e.clientX - ox,
          dy = e.clientY - oy;
        const l = Math.hypot(dx, dy),
          m = 48;
        if (l > m) {
          const k = (l - m) / l;
          if (l > m * 1.6) {
            ox += dx * k * 0.5;
            oy += dy * k * 0.5;
            st.style.left = ox + 'px';
            st.style.top = oy + 'px';
          }
          dx *= m / l;
          dy *= m / l;
        }
        nub.style.transform = `translate(${dx}px,${dy}px)`;
        const q = Math.min(1, l / m);
        i.mx = l > 7 ? (dx / m) * (q > 0.85 ? m / Math.hypot(dx, dy) : 1) : 0;
        i.my = l > 7 ? (dy / m) * (q > 0.85 ? m / Math.hypot(dx, dy) : 1) : 0;
      } else if (e.pointerType === 'mouse') {
        i.mouse.x = e.clientX;
        i.mouse.y = e.clientY;
        i.seen = true;
      }
    });
    const end = (e) => {
      if (e.pointerId === sid) {
        sid = null;
        st.hidden = true;
        i.mx = i.my = 0;
      }
      if (e.pointerType === 'mouse') {
        if (e.button === 0 || e.type === 'pointercancel') this.up('attack', 'mouse');
        if (e.button === 2 || e.type === 'pointercancel') this.up('whirl', 'mouse');
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || $('dialog[open]')) return;
      if (e.target?.matches?.('input, textarea, select, [contenteditable=true]') && e.code !== 'Escape') return;
      if (e.repeat || i.keys[e.code]) {
        if (i.keys[e.code]) e.preventDefault();
        return;
      }
      const action = this.keyActions.get(e.code);
      if (e.code === 'Escape') {
        if (!$('#panel').hidden && (this.forging || this.tracking || this.fitting || this.buildBook)) $('#fb').click();
        else if (!$('#panel').hidden) this.close();
        else if (!$('#voyage').hidden) $('#stay').click();
        else if (this.g.mode === 'play') this.open('menu');
        return;
      }
      if (!action) return;
      // Leave native Space and arrow navigation alone inside menus.
      if ((this.covered || this.g.mode !== 'play') && (e.code === 'Space' || e.code.startsWith('Arrow'))) return;
      if (action === 'sound') return this.hush();
      if (this.g.mode !== 'play') return;
      if (action === 'wide') {
        if (this.g.dev && !this.covered) this.g.practice.wide = !this.g.practice.wide;
        return;
      }
      if (action === 'chart') {
        if (!$('#voyage').hidden) $('#stay').click();
        else if (this.fromChart) this.close();
        else if (!this.g.leaving) this.voyage();
        return;
      }
      if (['gear', 'stars', 'arts'].includes(action)) {
        if (!$('#voyage').hidden) {
          if (action === 'gear') $('#to-gear').click();
          else if (action === 'arts') $('#to-arts').click();
          else this.openFromChart(action, 'to-gear');
        } else if (!$('#panel').hidden && this.tab === action) this.close();
        else this.open(action);
        return;
      }
      if (this.g.paused || this.g.leaving) return;
      e.preventDefault();
      this.setTouch(false);
      i.keys[e.code] = action;
      if (isMovement(action)) updateMovement(i);
      else this.down(action, e.code);
    });
    addEventListener('keyup', (e) => {
      const action = i.keys[e.code];
      if (!action) return;
      delete i.keys[e.code];
      if (isMovement(action)) updateMovement(i);
      else this.up(action, e.code);
    });
    const drop = () => {
      i.keys = {};
      i.mx = i.my = 0;
      i.attack = i.whirl = false;
      clearActions(this.g.p);
      this.held.attack.clear();
      this.held.whirl.clear();
      for (const b of Object.values(this.btn)) b.classList.remove('on');
      sid = null;
      st.hidden = true;
    };
    this.drop = drop;
    addEventListener('blur', drop);
  }
  pointer() {
    const i = this.i;
    if (i.touch || !i.seen) {
      i.ground = null;
      return;
    }
    const v = this.v.set((i.mouse.x / innerWidth) * 2 - 1, 1 - (i.mouse.y / innerHeight) * 2, 0.5).unproject(this.g.cam),
      c = this.g.cam.position,
      k = (1 - c.y) / (v.y - c.y);
    i.ground = k > 0 ? { x: c.x + (v.x - c.x) * k, z: c.z + (v.z - c.z) * k } : null;
  }

  /* ---------- messages ---------- */
  show(node, ms, key) {
    node.classList.add('show');
    clearTimeout(this[key]);
    this[key] = setTimeout(() => node.classList.remove('show'), ms);
  }
  banner(a, b, kind = '') {
    const n = $('#banner');
    n.className = kind;
    n.children[0].textContent = a;
    n.children[1].textContent = b;
    this.show(n, kind ? 2600 : 3800, 'bT');
  }
  clearSpeech() {
    clearTimeout(this.sT);
    $('#say').classList.remove('show');
  }
  say(t, entrance = false) {
    sfx('say');
    $('#say').classList.toggle('entrance', entrance);
    $('#banner').classList.remove('show');
    $('#say').innerHTML = `<span>“${t}”</span>`;
    this.show($('#say'), 3600, 'sT');
  }
  toast(t, ms = 1900) {
    $('#toast').innerHTML = `<span>${t}</span>`;
    this.show($('#toast'), ms, 'tT');
  }
  level(l, k) {
    this.banner(`Level ${l}`, k ? `${D.SKILLS[k].name} is yours` : 'A new star to chart', 'lv');
  }
  got(it, worn) {
    const c = D.colorOf(it),
      myth = it.signature ? SIGNATURES[it.signature] : it.myth && D.MYTHICS.find((m) => m.id === it.myth),
      sub = [worn && 'Equipped', it.set ? D.setOf(it).name : it.trophy ? 'Deathless trophy' : it.signature ? 'Boss rare' : it.rarity > 1 && D.RARITY[it.rarity].name].filter(Boolean).join(', '),
      d = el(
        `r${it.rarity}${it.set ? ' set' : ''}`,
        `<span class="pic">${this.icon(it)}</span><span><b>${it.name}</b>${sub ? `<small>${sub}</small>` : ''}${myth ? `<q>${myth.text}</q>` : ''}</span>`,
      ),
      b = $('#got');
    d.style.setProperty('--c', c);
    b.prepend(d);
    while (b.children.length > 3) b.lastChild.remove();
    setTimeout(() => d.remove(), myth ? 6000 : it.rarity > 1 ? 3600 : 2400);
  }
  pulse(node, v) {
    node.style.transition = 'none';
    node.style.opacity = v;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        node.style.transition = '';
        node.style.opacity = 0;
      }),
    );
  }
  hurt() {
    const b = $('#banner');
    if (!b.classList.contains('lv')) b.classList.remove('show');
    this.pulse($('#hurt'), this.g.feedback.dim ? 0.2 : 0.7);
  }
  flash() {
    if (!this.g.feedback.dim) this.pulse($('#flash'), 0.5);
  }
  replay(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }
  // the same without asking the page to lay itself out again, for things that happen many times a second
  bump(node, k, ms = 180) {
    node.animate?.([{ transform: `scale(${k})` }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });
  }
  deny(id, why) {
    this.replay(this.btn[id], 'no');
    if (why === 'um') this.toast('Not enough Umbra. Swing your sword to build it', 1200);
    if (why === 'hp') this.toast('Too little blood left to pay for it', 1200);
    if (why === 'lvl') this.toast(`${D.SKILLS[id].name} unlocks at level ${D.SKILLS[id].lvl}`, 1200);
  }
  died() {
    this.drop();
    this.clearSpeech();
    $('#toast').classList.remove('show');
    const r = this.g.report, run = r?.crown, move = fatalMove(r), fatal = lastBlow(r);
    $('#dead .orb').innerHTML = fatalArt(r);
    $('#fatal-move').textContent = move || '';
    $('#fatal-move').hidden = !move;
    $('#retry-lesson').textContent = retryHint(r) || 'Shadows do not stay down.';
    const cost = run && this.g.crown?.state === 'failed'
      ? 'Crown Run ended at court ' + run.court + '/' + run.total + '. Rise for an ordinary rematch. Your spoils are safe.'
      : this.g.s.trophyLost ? 'Trophy lost. A set piece can still drop. Relight the court to try again.' : '';
    $('#retry-cost').hidden = !cost;
    $('#retry-cost').textContent = cost;
    $('#fatal-note').hidden = !fatal;
    $('#fatal-note').textContent = fatal;
    $('#death-report').hidden = !r;
    $('#dead').hidden = false;
    $('#dead').scrollTop = 0;
  }
  cine(v) {
    document.body.classList.toggle('cine', v);
    if (v) $('#banner').classList.remove('show');
  }

  /* ---------- per frame ---------- */
  // Only touches the page when a value has changed.
  set(k, v, f) {
    if (this[k] === v) return;
    this[k] = v;
    f(v);
  }
  missionStatus() {
    const g = this.g, { run, objective, shrine, node } = g;
    if (g.bossDead || g.cine) return '';
    if (run) {
      const timer = 'Depth ' + (g.s.tier + 1) + ' · ' + clockTime(run.seconds) + ' / ' + clockTime(DESCENT.limit) + ' · ';
      if (run.returned) return timer + 'Fire reclaimed';
      if (run.bound) return timer + 'Flame bound';
      if (g.boss) return timer + (run.stolen ? 'Flame stolen' : 'Defeat Ignace');
      if (run.ebb) return timer + (run.stolen && !shrine?.done ? 'Bind the flame or face Ignace' : 'Defeat Ignace');
      return timer + (g.parade?.done || g.tide ? 'Break the Tide' : 'Ambush the procession');
    }
    if (g.crownLive && g.report?.crown) {
      const c = g.report.crown;
      return 'Crown Run ' + c.court + '/' + c.total + ' · ' + clockTime(g.crown.ms / 1000 + g.report.seconds) +
        (g.s.sun === 'relight' ? ' · Relit' : '');
    }
    const trophy = trophyTarget(g.s);
    if (trophy) return g.s.trophyLost ? 'Trophy lost · Set still available' : 'Deathless · ' + D.baseName(trophy);
    if (objective?.drill) return g.practice.safe ? 'Practice · Invulnerable' : 'Practice';
    if (objective?.caption) return objective.caption;
    if (objective?.signs) return 'Signs · ' + node.signs.split('').join(' → ') + ' · ' + objective.solved + '/3';
    if (objective?.key === 'watch' && shrine?.on)
      return 'Keep it dark · ' + Math.ceil(shrine.left) + 's · ' + Math.ceil(shrine.hp / shrine.max * 100) + '%';
    if (objective?.key === 'west') return node.name + ' · Wave ' + objective.wave + ' of 2';
    return !g.s.boss && !g.tide ? objectiveText(node) : '';
  }
  hud() {
    const g = this.g,
      p = g.p,
      s = g.s,
      st = g.st;
    if (!p) return;
    const E = (this.els ??= {
        hp: $('.hp .v'),
        lag: $('.hp .lag'),
        hpn: $('.hp b'),
        um: $('.um .v'),
        xp: $('#lvl .v'),
        lvl: $('#lvl b'),
        orbit: $('.orbit .v'),
        bossBar: $('#boss .bar'),
        bossV: $('#boss .v'),
        bossLag: $('#boss .lag'),
        tide: $('#tide'),
        tideN: $('#tide b'),
        tideV: $('#tide .v'),
      }),
      slide = (v) => `translateX(${((clamp(v, 0, 1) - 1) * 100).toFixed(1)}%)`;
    this.set('_h', Math.max(0, Math.round(p.hp)) * 1e5 + st.life, () => {
      E.hp.style.transform = E.lag.style.transform = slide(p.hp / st.life);
      E.hpn.textContent = `${Math.max(0, Math.round(p.hp))} / ${st.life}`;
      this.set('_low', p.hp < st.life * 0.32, (v) => $('.hp').classList.toggle('low', v));
    });
    this.set('_u', Math.round(p.um), (v) => {
      E.um.style.transform = slide(v / 100);
      E.orbit.style.strokeDashoffset = 100 - v;
      this.set('_uf', v >= 100, (f) => $('#hud').classList.toggle('full', f));
    });
    this.set('_x', Math.round((s.xp / D.xpFor(s.lvl)) * 100), (v) => {
      E.xp.style.strokeDashoffset = 100 - v;
    });
    this.set('_l', s.lvl, (v) => {
      E.lvl.textContent = v;
    });
    this.set('_p', s.pts, (v) => {
      $('#lvl').classList.toggle('pts', v > 0);
      $('#lvl em').textContent = v || '';
    });
    let fresh = false;
    for (const b of s.bag) if (b.fresh) fresh = true;
    this.set('_f', fresh, (v) => $('[data-open=gear]').classList.toggle('dot', v));
    for (const id of D.ORDER) {
      const b = this.btn[id],
        k = D.SKILLS[id],
        lock = s.lvl < k.lvl,
        two = id === 'leap' && s.mods.leap === 'twice',
        max = g.cdOf(id) || 1,
        cd = lock ? 0 : two ? (p.leaps < 1 ? 1 - p.leapT / max : 0) : clamp((p.cds[id] || 0) / max, 0, 1);
      this.set('cd' + id, Math.round(cd * 60), (v) => {
        b.style.setProperty('--cd', v / 60);
        if (!v && this['was' + id]) {
          if (max > 1) this.replay(b, 'rdy');
          sfx('ready');
        }
        this['was' + id] = v > 0;
      });
      this.set('n' + id, lock ? 'Lv ' + k.lvl : cd > 0 && max > 1 ? Math.ceil(cd * max) : '', (v) => {
        b.querySelector('b').textContent = v;
      });
      this.set('st' + id, lock ? 'lock' : g.canPay(id) ? '' : 'dry', (v) => {
        b.classList.toggle('lock', v === 'lock');
        b.classList.toggle('dry', v === 'dry');
      });
    }
    const remaining = p.dodges < 1 ? clamp(1 - (p.dodgeT || 0) / DODGE_TIME, 0, 1) : 0;
    this.set('_d', Math.ceil(remaining * 60), (v) => {
      this.btn.dodge.style.setProperty('--cd', v / 60);
    });
    this.set('_rolls', st.motion ? String(p.dodges) : '', v => { this.btn.dodge.querySelector('b').textContent = v; });
    this.set('_k', p.flasks, (v) => {
      this.btn.flask.querySelector('em').textContent = v;
      this.btn.flask.classList.toggle('dry', !v);
    });
    const B = g.boss;
    this.set('_b', B, (v) => {
      $('#boss').hidden = !v;
      document.body.classList.toggle('boss', !!v);
      this._bp = this._cast = null;
      $('#boss em').classList.remove('winding');
      this._halo = 0;
      E.bossBar.style.removeProperty('--ward');
      if (!v) return;
      const id = v.who || 'other',
        cut = [v.notch ?? 0.5].flat();
      $('#boss .face').innerHTML = bossArt(id);
      $('#boss span').textContent = v.name.replace(', ' + bossTitle(id), '');
      $('#boss .cuts').innerHTML = cut.map((q) => `<u style="left:${q * 100}%"></u>`).join('');
      this.guise = BOSSES[id]?.guise || GUISE[id] || GUISE.other;
      this.cuts = cut.length;
    });
    if (B) {
      this.set('_bh', Math.ceil((B.hp / B.max) * 400), (v) => {
        E.bossV.style.transform = E.bossLag.style.transform = slide(v / 400);
      });
      this.set('_bp', B.phase || 1, (v) => {
        const id = B.who,
          t = bossTitle(id);
        $('#boss em').innerHTML =
          `${t ? `<span>${t}</span>` : ''}<i>${Array.from({ length: Math.max(v, this.cuts + 1) }, (_, i) => `<s class="${i < v ? 'on' : ''}"></s>`).join('')}</i><span>${this.guise[Math.min(v, this.guise.length) - 1]}</span>`;
        if (v > 1) this.replay($('#boss'), 'turn');
        this._guardLabel = null;
      });
      if (B.fight || B.who === 'aurelienne' || B.who === 'stag') {
        const cast = windup(B);
        const halo = B.halo && B.shield > 0 ? B.shield / B.halo.full : 0;
        this.set('_halo', Math.ceil(halo * 400), v => E.bossBar.style.setProperty('--ward', v / 400));
        this.set('_cast', cast ? Math.floor(100 * cast.progress) : -1, v => {
          const label = $('#boss em');
          label.classList.toggle('winding', v >= 0);
          if (v >= 0) label.style.setProperty('--wind', v / 100);
        });
        let status = B.notice || cast?.label || B.fight?.status?.(B);
        if (halo) status = 'Break halo · ' + Math.ceil(halo * B.halo.parts) + ' / ' + B.halo.parts;
        if (B.vuln > 0 && (!status || status === 'Exposed')) status = 'Exposed · ' + (Math.ceil(B.vuln * 10) / 10).toFixed(1) + 's';
        if (!status) {
          const guards = B.flock ? guardCount(B) : 0;
          status = B.who === 'pascal' ? (B.phase === 1 ? 'Shield up' : 'Two-handed') :
            B.who === 'guest' ? (B.onFoot ? 'On foot' : B.actions.length + ' / 3 memories') :
            B.who === 'parasol' ? (B.phase === 1 ? 'Black sun' : 'Living shadow') :
            B.who === 'doves' ? (!B.flock ? 'Crowned' : !guards || B.vuln > 0 ? 'Crown exposed' : guards + ' / 8 guards') :
            this.guise[Math.min(B.phase || 1, this.guise.length) - 1];
        }
        this.set('_guardLabel', status, (text) => { $('#boss em span:last-child').textContent = text; });
      }
    }
    this.tide(g.tide, E, slide);
    this.set('_goal', this.missionStatus(), (v) => {
      $('#mission').classList.toggle('drill', !!g.objective?.drill);
      $('#mission').textContent = v;
      $('#mission').hidden = !v;
    });
    this.lesson();
    if ((this.buffT = (this.buffT || 0) + 1) % 8 === 0) this.buffs();
    this.set('_s', !!g.atShip, (v) => {
      $('#sail').hidden = !v;
    });
    this.streak(s.kills);
  }
  lesson() {
    const g = this.g,
      s = g.s,
      now = g.rt || 0,
      dt = Math.min(0.1, now - (this.lessT ?? now));
    this.lessT = now;
    if (g.fighting()) this.busyT = now;
    let L = null;
    if (s.clears < 2 && g.mode === 'play' && !g.cine && !g.paused && !g.p.dead && g.p.act?.id !== 'arrive')
      for (const q of LESSONS) {
        if (s.tips['l_' + q.id] || (q.first && !s.first)) continue;
        if (q.done(g)) s.tips['l_' + q.id] = 1;
        else if (!L && q.when(g)) L = q;
      }
    if (L) {
      // said once and ignored is an answer too; only the first two insist
      this.told ??= {};
      this.told[L.id] = (this.told[L.id] || 0) + dt;
      if (L.id !== 'move' && L.id !== 'swing' && this.told[L.id] > 14) s.tips['l_' + L.id] = 1;
    }
    this.set('_ls', L, () => {
      for (const n of $$('.look')) n.classList.remove('look');
      $('#hint').classList.toggle('show', !!L);
      if (!L) return;
      $('#hint span').textContent = L.say[this.i.touch ? 0 : 1].replace(/\{(\w+)\}/g, (_, id) => this.shortcut(id));
      if (L.on) $(L.on).classList.add('look');
    });
  }
  // the swarm: how many are still coming
  tide(t, E, slide) {
    const on = !!t && t.left > 0 && !this.g.boss;
    this.set('_t', on, (v) => {
      const n = E.tide;
      clearTimeout(this.tideT);
      if (v) {
        n.className = 'show';
        n.hidden = false;
        n.lastElementChild.textContent = 'They keep coming';
        this.tenth = 10;
      } else if (t && !this.g.boss) {
        // nothing left to count; the banner says the rest
        n.className = '';
        this.tideT = setTimeout(() => (n.hidden = true), 400);
      } else n.hidden = true;
      document.body.classList.toggle('tide', v);
    });
    if (!on) return;
    this.set('_tl', t.left, (v) => {
      E.tideN.textContent = v;
      E.tideV.style.transform = slide(v / t.total);
      const k = Math.ceil((v / t.total) * 10);
      if (k !== this.tenth) {
        if (k < this.tenth) this.bump(E.tideN, 1.5, 320);
        this.tenth = k;
        E.tide.lastElementChild.textContent = v > t.total * 0.66 ? 'They keep coming' : v > t.total * 0.25 ? 'still lit' : 'Nearly dark';
      }
    });
  }
  // what is running on you, as small medallions that empty like a clock
  buffs() {
    const L = this.g.buffs(),
      box = $('#buffs'),
      max = (this.buffMax ??= {});
    this.set('_bf', L.map((b) => b.id + b.name).join(), () => {
      box.innerHTML = L.map((b) => `<div title="${b.name}" aria-label="${b.name}">${b.boss ? bossArt(b.id) : buffArt(b.id)}<i></i><b></b></div>`).join('');
      for (const k in max) if (!L.some((b) => b.id === k)) Reflect.deleteProperty(max, k);
      document.body.classList.toggle('buffed', L.length > 0);
      this.buffWas = [];
    });
    L.forEach((b, i) => {
      const full = b.t ? (max[b.id] = Math.max(max[b.id] || 0, b.t)) : 0,
        left = b.t ? Math.round((b.t / full) * 40) : 40,
        txt = b.n ?? (b.t ? Math.ceil(b.t) : ''),
        k = left + '|' + txt;
      if (this.buffWas[i] === k) return;
      this.buffWas[i] = k;
      const n = box.children[i];
      n.style.setProperty('--cd', 1 - left / 40);
      n.lastChild.textContent = txt;
    });
  }
  // a quiet tally that only appears once the bodies are falling quickly, and gets louder
  streak(kills) {
    const now = this.g.rt || 0;
    if (kills > (this.k0 ?? kills)) {
      if (now - (this.kT || 0) > 2.6) this.run = 0;
      this.run = (this.run || 0) + kills - this.k0;
      this.kT = now;
      if (this.run >= 5) {
        const n = $('#streak'),
          r = RUNS.findLastIndex((q) => this.run >= q[0]);
        n.firstChild.textContent = this.run;
        this.set('_sr', r, (v) => {
          n.className = 'show t' + v;
          n.lastChild.textContent = RUNS[v][1];
        });
        n.classList.add('show');
        if (now - (this.bumpT || 0) > 0.07) {
          this.bumpT = now;
          this.bump(n.firstChild, 1.35);
        }
      }
    }
    this.k0 = kills;
    if (this.run && now - this.kT > 2.6) {
      this.run = 0;
      this._sr = null;
      $('#streak').classList.remove('show');
    }
  }
  at(x, y, z) {
    const v = this.v.set(x, y + rel(x, z), z).project(this.g.cam);
    this.px = ((v.x + 1) / 2) * innerWidth;
    this.py = ((1 - v.y) / 2) * innerHeight;
  }
  draw() {
    const c = this.cx,
      g = this.g,
      d = this.d,
      W = innerWidth,
      H = innerHeight;
    if (this.inked) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, this.over.width, this.over.height);
      this.inked = false;
    }
    const L = (this.letters ??= new Lettering(d)); // painted on the title screen, before anyone is in a hurry
    if (g.mode !== 'play' || !g.p || g.cine || this.covered) return;
    c.setTransform(d, 0, 0, d, 0, 0);
    const many = g.foes.length > 36; // in a swarm only those worth aiming at carry a bar
    for (const e of g.foes) {
      if (many && !e.elite && e.m.swarm) continue;
      const local = (e.st === 'wind' || e.crowned) && e.d?.body;
      if (e.dead || e.kind === 'boss' || (e.hp >= e.max && !e.elite && !local && !(e.shield > 0)) || !e.m.root.visible) continue;
      this.at(e.x, e.m.h * (e.elite ? 1.35 : 1) + 0.25, e.z);
      let x = this.px;
      const y = this.py;
      if (x < -60 || x > W + 60 || y < 0 || y > H) continue;
      this.inked = true;
      const w = e.elite ? 96 : 40,
        h = e.elite ? 7 : 4;
      if (e.elite) {
        x = clamp(x, w / 2 + 12, W - w / 2 - 12);
        // how close it is to breaking open, and how long it stays so
        if (e.guard) {
          const open = e.broke > 0;
          this.meter(x, y + h + 2, w * 0.8, 4, open ? e.broke / 3.6 : e.pz / e.guard, open ? '#ffe45c' : '#d0c19f', open ? '#fff' : '#e7e0cf');
          if (open) L.stamp(c, 'Broken', 'dot', x, y + h + 17, 1 + Math.max(0, Math.sin(this.g.rt * 14)) * 0.1);
        }
      }
      this.meter(x, y, w, h, e.hp / e.max, e.elite ? '#c98a34' : '#b8323f', e.elite ? '#ffd9a0' : '#e08a88', e.elite);
      if (e.shield > 0) {
        c.fillStyle = '#a2e3ff';
        c.fillRect(x - w / 2, y - 4, w * clamp(e.shield / (e.max * 0.35), 0, 1), 2);
      }
      if (e.elite) this.tag(e, e.elite.name + ' ' + e.name.split(',')[0], '#ffe3b0', x, y - 13, 1);
      else if (local) {
        this.tag(e, e.name, '#ffe3b0', x, y - 13, 1);
        const n = guardCount(e);
        c.fillStyle = '#ffd366';
        for (let j = 0; j < n; j++) c.fillRect(x - n * 5 + j * 10 + 1, y + 4, 8, 3);
      }
    }
    if (g.shrine?.on) {
      // kept on the screen, so you always know how it is faring
      const A = g.shrine,
        low = A.hp < A.max * 0.35;
      this.at(A.x, 4.3, A.z);
      const x = clamp(this.px, 76, W - 76),
        y = clamp(this.py, 150, H * 0.62);
      this.inked = true;
      this.meter(x, y, 120, 8, A.hp / A.max, low ? '#ff5c78' : '#b29d70', low ? '#ffc2cc' : '#e4dbc7', true);
      this.tag(A, 'Keep it dark', '#ffe3b0', x, y - 14, 1);
      L.stamp(c, String(Math.ceil(A.left)), 'heal', x, y + 24, 1.15);
    }
    this.labels(W, H);
    for (const n of g.nums) {
      if (!showNumber(g.feedback.numbers, n.txt, n.kind)) continue;
      this.at(n.x, n.y, n.z);
      if (this.px < -40 || this.px > W + 40 || this.py < -20 || this.py > H) continue;
      this.inked = true;
      if (typeof n.txt === 'string' && n.txt.length > 5) this.px = clamp(this.px, 76, W - 76); // whole words stay in the picture
      // Keep the centre clear for the blade and its release cue. Pick a
      // side once, so moving the camera cannot flip a number mid-flight.
      if (n.kind === 'hurt' && n.txt[0] === '-') {
        n.side ??= this.px < 108 ? 1 : -1;
        this.px = clamp(this.px + n.side * 72, 36, W - 36);
      }
      const k = n.t / 0.85,
        crit = n.kind === 'crit',
        num = typeof n.txt === 'number',
        big = num && this.norm ? clamp(0.86 + 0.16 * Math.log2(1 + n.txt / this.norm), 0.86, 1.3) : 1,
        small = many && !crit && num ? 0.76 : 1, // a swarm makes enough noise already
        pop = 1 + Math.max(0, 1 - n.t / 0.14) ** 2 * (crit ? 0.9 : 0.35),
        rise = (1 - (1 - k) ** 3) * (crit ? 40 : 30);
      if (num && !n.seen) {
        n.seen = 1;
        this.norm = this.norm ? this.norm * 0.94 + n.txt * 0.06 : n.txt;
      }
      c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
      if (crit && num && n.t < 0.3) this.burst(this.px, this.py - rise, 30 * big * (0.7 + n.t * 2), 1 - n.t / 0.3);
      L.stamp(c, num ? brief(n.txt) : String(n.txt), n.kind || '', this.px, this.py - rise, big * pop * small);
    }
    c.globalAlpha = 1;
    const a = g.p.act;
    if (a?.id === 'attack' && a.n === 2 && (a.hold || (a.gleam && !a.fired))) {
      this.at(g.p.x, 2.55, g.p.z);
      this.inked = true;
      this.gleam(a, clamp(this.px, 42, W - 42), this.py - 8);
    }
  }
  // The two wings close on the timing diamond. Once it lights, they
  // count down the time left to release before the automatic slam.
  gleam(a, x, y) {
    const c = this.cx, t = a.hold;
    const gold = a.gleam || t >= GLEAM;
    const ratio = a.gleam ? 1 : gold ? (AUTO_SLAM - t) / (AUTO_SLAM - GLEAM) : t / GLEAM;
    const light = gold ? '#ffdc71' : '#cab5f8';
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.strokeStyle = '#1b121b';
    c.lineWidth = 2;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-37, 0);
    c.lineTo(-9, -3);
    c.lineTo(9, -3);
    c.lineTo(37, 0);
    c.lineTo(9, 3);
    c.lineTo(-9, 3);
    c.closePath();
    c.fillStyle = '#2c203b';
    c.fill();
    c.stroke();
    c.fillStyle = light;
    for (const side of [-1, 1]) {
      const tip = gold ? 8 : 34 - 26 * ratio;
      c.fillRect(side * tip, -1.5, side * 26 * ratio, 3);
    }
    const r = a.gleam ? 11 : gold ? 9 : 7;
    c.beginPath();
    c.moveTo(-r, 0);
    c.lineTo(0, -r);
    c.lineTo(r, 0);
    c.lineTo(0, r);
    c.closePath();
    c.fill();
    c.stroke();
    c.rotate(Math.PI / 4);
    c.fillStyle = gold ? '#fffbe2' : '#362649';
    c.fillRect(-3, -3, 6, 6);
    c.restore();
  }
  meter(x, y, w, h, v, col, hi, gilt) {
    const c = this.cx,
      l = x - w / 2;
    c.fillStyle = gilt ? '#e9bd6c' : '#0f0e13c0';
    c.beginPath();
    c.moveTo(l - 5, y + h / 2);
    c.lineTo(l, y - 1.5);
    c.lineTo(l + w, y - 1.5);
    c.lineTo(l + w + 5, y + h / 2);
    c.lineTo(l + w, y + h + 1.5);
    c.lineTo(l, y + h + 1.5);
    c.fill();
    if (gilt) {
      c.fillStyle = '#141318';
      c.fillRect(l, y - 0.5, w, h + 1);
    }
    c.fillStyle = col;
    c.fillRect(l, y, w * clamp(v, 0, 1), h);
    c.fillStyle = hi;
    c.fillRect(l, y, w * clamp(v, 0, 1), Math.max(1, h * 0.3));
  }
  burst(x, y, r, a) {
    const c = this.cx;
    c.globalAlpha = a;
    c.fillStyle = '#f0cc7a';
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const t = (i * Math.PI) / 8 + 0.2,
        q = i % 2 ? r * 0.42 : r * (i % 4 ? 1 : 1.35);
      c.lineTo(x + Math.cos(t) * q * 1.25, y + Math.sin(t) * q);
    }
    c.fill();
    c.globalAlpha = 1;
  }
  // a small plate of lettering, painted once per owner
  tag(owner, txt, col, x, y, rank) {
    let t = this.tags.get(owner);
    if (!t || t.d !== this.d) {
      const c = document.createElement('canvas'),
        q = c.getContext('2d'),
        d = this.d,
        font = `${rank > 0 ? 700 : 400} ${rank > 0 ? 13 : 12.5}px ${rank > 0 ? SERIF : SANS}`;
      q.font = font;
      const w = Math.ceil(q.measureText(txt).width) + 32,
        h = 20;
      c.width = w * d;
      c.height = h * d;
      q.scale(d, d);
      const plate = q.createLinearGradient(0, 0, w, 0);
      for (const [o, a] of [
        [0, '00'],
        [0.16, 'e0'],
        [0.84, 'e0'],
        [1, '00'],
      ])
        plate.addColorStop(o, '#141318' + a);
      q.fillStyle = plate;
      q.fillRect(0, 0, w, h);
      if (rank > 1) {
        const line = q.createLinearGradient(0, 0, w, 0);
        line.addColorStop(0, col + '00');
        line.addColorStop(0.5, rank > 2 ? '#ffffff' : col);
        line.addColorStop(1, col + '00');
        q.fillStyle = line;
        q.fillRect(0, 0, w, 1);
        q.fillRect(0, h - 1, w, 1);
      }
      q.font = font;
      q.textAlign = 'center';
      q.fillStyle = col;
      q.fillText(txt, w / 2, 14.5);
      t = { c, w, h, d };
      this.tags.set(owner, t);
    }
    this.cx.drawImage(t.c, x - t.w / 2, y - t.h / 2, t.w, t.h);
    return t.w;
  }
  labels(W, H) {
    const used = (this.used ??= []),
      list = (this.found ??= []);
    used.length = list.length = 0;
    // lesser finds keep quiet while there is something to fight
    const busy = this.g.foes.some((e) => !e.dead && e.st !== 'idle' && e.st !== 'march');
    for (const l of this.g.loot) if (!l.it.coin && l.down && !l.sift && (l.it.rarity > 1 || !busy)) list.push(l);
    if (!list.length) return;
    list.sort((a, b) => b.it.rarity - a.it.rarity || a.x - b.x);
    const p = this.g.p,
      side = H <= 520,
      thumbs = this.i.touch,
      told = document.body.classList,
      top = W > 1000 && !side ? 90 : told.contains('boss') || told.contains('tide') ? (side ? 80 : 160) : 76;
    for (const l of list) {
      this.at(l.x, 1, l.z);
      const x = this.px;
      let y = this.py;
      if (x < 0 || x > W || y < top || y > H || (thumbs && (this.controls.left ? x < 262 : x > W - 262) && y > H - 252)) continue;
      const w = this.tags.get(l.it)?.w || 90,
        plain = l.it.rarity < 2 && !l.it.set;
      // after a tide the lawn is covered: plain things speak only when you are near, and never all at once
      if (used.length > 7 || (plain && (used.length > 4 || Math.hypot(l.x - p.x, l.z - p.z) > 7))) continue;
      const streakLeft = thumbs && this.controls.left && H <= 520;
      if (this.run >= 5 && (streakLeft ? x - w / 2 < 110 : x + w / 2 > W - 110) && y < top + 80) continue;
      for (let k = 0; k < 6 && used.some((u) => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 20); k++) y -= 21;
      if (y < top) continue;
      this.inked = true;
      used.push([x, y, w]);
      this.tag(l.it, l.it.name, D.colorOf(l.it), x, y, l.it.rarity);
    }
  }

  /* ---------- panels ---------- */
  pickSel() {
    this.fitting = this.tracking = this.buildBook = null;
    this.bagSlot = '';
    this.bagView = 'all';
    // land on something new if there is any, otherwise leave a phone's small screen clear
    const s = this.g.s;
    if (this.tab === 'gear' && !s.bag.includes(this.sel)) this.sel = WIDE.matches ? s.bag.find((b) => b.fresh) || s.gear.sword : null;
  }
  openFromChart(tab, trigger, reviewNew = false) {
    if ($('#voyage').hidden || this.g.mode !== 'play' || this.g.leaving) return;
    this.fromChart = { trigger, top: $('#voyage').scrollTop };
    $('#voyage').hidden = true;
    this.open(tab, reviewNew);
    if (reviewNew && !WIDE.matches) $('#pbody .hold')?.scrollIntoView({ block: 'start' });
    $('#close').focus({ preventScroll: true });
  }
  open(tab, reviewNew = false) {
    const g = this.g;
    if (g.mode !== 'play' || g.leaving || !$('#voyage').hidden) return;
    if (tab === 'gear' || tab === 'arts') g.s.tips[tab === 'gear' ? 'l_gear' : 'l_shape'] = 1;
    audioStart();
    sfx('ui');
    this.drop();
    g.paused = true;
    this.tab = tab;
    this.forging = false;
    if (reviewNew) this.sel = null;
    this.pickSel();
    if (reviewNew) this.bagView = 'fresh';
    $('#toast').classList.remove('show');
    $('#panel').hidden = false;
    document.activeElement?.blur();
    this.render();
  }
  // Keep unseen item markers across trips to Skills, Pause or the chart.
  // Delay removal until the review ends so selecting a piece never makes
  // it disappear from the New filter under the player's finger.
  finishReview() {
    if (!this.viewed?.size) return false;
    for (const it of this.viewed) delete it.fresh;
    this.viewed.clear();
    return true;
  }
  close() {
    sfx('close');
    $('#panel').hidden = true;
    this.g.paused = false;
    this.finishReview();
    document.activeElement?.blur();
    this.g.save();
    if (this.fromChart) {
      const { trigger, top } = this.fromChart;
      this.fromChart = false;
      this.g.paused = true;
      $('#voyage').hidden = false;
      this.redrawChart();
      $('#voyage').scrollTop = top;
      (document.getElementById(trigger) || $('#to-gear')).focus({ preventScroll: true });
    }
  }
  // Behind the loading screen, every page is laid out once where nobody can see it. The first time a browser sets this much type
  // and unpacks the carved frames takes a third of a second, and it used to take it when somebody opened their bag
  async rehearse() {
    const p = $('#panel'),
      was = this.tab;
    if (!p.hidden || !this.g.st) return;
    p.classList.add('rehearse');
    p.inert = true;
    p.hidden = false;
    try {
      for (this.tab of ['gear', 'arts', 'stars', 'menu']) {
        this.render();
        for (let i = 0; i < 2; i++) await new Promise((f) => requestAnimationFrame(f));
      }
    } finally {
      p.hidden = true;
      p.inert = false;
      p.classList.remove('rehearse');
      $('#pbody').innerHTML = '';
      this.tab = was;
    }
  }
  render() {
    for (const b of $$('#ptabs button')) {
      b.classList.toggle('on', b.dataset.t === this.tab);
      b.classList.toggle('dot', b.dataset.t === 'stars' && this.g.s.pts > 0);
      b.setAttribute('aria-current', b.dataset.t === this.tab ? 'page' : 'false');
    }
    $('#pname').textContent = { gear: 'Gear', stars: 'The star chart', arts: 'Skills', menu: 'Paused' }[this.tab];
    $('#purse').innerHTML =
      this.tab === 'stars' ? `${glyph('stars')}<b>${this.g.s.pts}</b> to chart` : `${glyph('shard')}<b>${brief(this.g.s.shards)}</b>`;
    $('#pbody').className = 'v-' + this.tab;
    this[this.tab]();
  }
  // draw again without losing the place: scrolling and keyboard focus stay where they were
  keep() {
    const box = $('#pbody'),
      top = box.scrollTop,
      y = [...$$('#pbody .scroll')].map((n) => n.scrollTop),
      a = document.activeElement,
      field = $('#build-name'),
      draft = field && { value: field.value, start: field.selectionStart, end: field.selectionEnd },
      k = a?.id ? '#' + a.id : a?.dataset?.id ? `[data-id="${a.dataset.id}"]` : a?.dataset?.k ? `[data-k="${a.dataset.k}"]` : '';
    this.render();
    $$('#pbody .scroll').forEach((n, i) => (n.scrollTop = y[i] || 0));
    box.scrollTop = top;
    // a docked card must not hide the piece it describes
    const cell = $('.hold .cell.sel'),
      card = $('#card');
    if (cell && card && getComputedStyle(card).position === 'sticky') {
      const over = cell.getBoundingClientRect().bottom + 10 - card.getBoundingClientRect().top;
      if (over > 0) box.scrollTop += over;
    }
    const input = draft && $('#build-name');
    if (input) {
      input.value = draft.value;
      input.setSelectionRange(draft.start, draft.end);
    }
    if (k && $('#pbody ' + k)) $('#pbody ' + k).focus({ preventScroll: true });
  }
  score(it) {
    const s = this.g.s,
      a = this.g.st,
      b = D.statsOf({ ...s.gear, [it.slot]: it }, s.talents, s.lvl);
    return { b, d: b.dps / a.dps - 1, l: b.life - a.life, r: b.armour - a.armour, v: s.gear[it.slot] ? this.g.worth(it) : 9 };
  }
  art(it) {
    if (it.slot === 'sword' && !it.set && !D.BASES.sword[it.base]?.icon)
      return `<img alt="" src="${this.g.swordShot(it)}">`;
    return this.icon(it);
  }
  // a mythic may have a picture of its own; a rare that has only borrowed its power keeps the look of its base
  icon(it) {
    return itemArt(it.slot, it.base, it.rarity === 3 && it.myth, it.set);
  }
  cell(it, slot, v) {
    if (!it) return `<button class="cell empty" disabled aria-label="Empty ${D.SLOTS[slot]}">${itemArt(slot)}</button>`;
    const up = v > 1.01;
    return `<button class="cell r${it.rarity} ${it.set ? 'set' : it.trophy ? 'trophy' : it.signature ? 'signature' : ''} ${this.sel === it ? 'sel' : ''} ${up ? 'up' : ''}" style="--c:${D.colorOf(it)}" data-id="${it.id}" aria-label="${it.name}, ${this.kind(it)}${it.fresh ? ', new' : ''}${it.locked ? ', locked' : ''}${up ? ', better than what you wear' : ''}">${this.icon(it)}${it.locked ? '<b class="padlock"></b>' : ''}${it.temper ? `<em>+${it.temper}</em>` : ''}${it.fresh && !it.locked ? '<u></u>' : ''}</button>`;
  }
  kind(it) {
    if (it.signature) return 'Boss rare';
    if (it.trophy) return it.myth ? 'Imprinted trophy' : 'Trophy';
    return it.set ? 'Set piece' : it.rarity === 2 && it.myth ? 'Imprinted' : D.RARITY[it.rarity].name;
  }
  gear() {
    if (this.buildBook) return buildBook(this);
    if (this.fitting) return wardrobe(this);
    if (this.tracking) return trophyList(this);
    const g = this.g,
      s = g.s,
      st = g.st,
      worn = Object.values(s.gear);
    if (!s.bag.includes(this.sel) && !worn.includes(this.sel)) {
      this.sel = WIDE.matches ? s.gear.sword : null;
      this.forging = false;
    }
    if (this.sel?.fresh && s.bag.includes(this.sel)) (this.viewed ??= new Set()).add(this.sel);
    if (this.forging) return this.forge(this.sel);
    const val = new Map(s.bag.map((b) => [b, s.gear[b.slot] ? g.worth(b) : 9])),
      visible = s.bag.filter(b => bagMatches(s, b, this.bagSlot, this.bagView, val.get(b) > 1.01)),
      below = this.bagView === 'scrap' ? 3 : Math.max(2, s.sift),
      junk = visible.filter(b => b.rarity < below && !protectedItem(s, b) && val.get(b) <= 1.01),
      upgrades = suggestWear(s, visible),
      side = (l) => l.map((k) => (k in D.SLOTS ? this.cell(s.gear[k], k) : '')).join(''),
      known = ['helm', 'amulet', 'gloves', 'ring', 'sword', 'chest', 'boots'],
      stat = (k, v, n) => `<div>${glyph(k)}<b>${brief(v)}</b><span>${n}</span></div>`,
      rank = (b) => b.rarity + (b.set ? 0.5 : 0),
      bag = visible.sort((a, b) => (b.fresh || 0) - (a.fresh || 0) || rank(b) - rank(a) || b.il - a.il),
      pad = Math.max(12, Math.ceil(bag.length / 6) * 6) - bag.length;
    $('#pbody').innerHTML =
      `<div class="scroll wear"><div class="doll"><div id="shot"><button id="inspect" class="quiet" aria-label="Inspect worn gear">Inspect</button></div><div class="col">${side(known.slice(0, 4))}</div><div class="col">${side([...known.slice(4), ...Object.keys(D.SLOTS).filter((k) => !known.includes(k))])}</div></div>` +
      `<div class="sum">${stat('dps', st.dps, 'damage/s')}${stat('life', st.life, 'life')}${stat('arm', st.armour, 'armour')}</div></div>` +
      `<div class="scroll hold"><div class="bag-actions"><button id="loot-guide">Find loot</button><button id="builds">Builds</button><button id="gear-stats">Stats</button></div>
      ${s.parcel.length ? `<button class="quiet" id="open-hold">Ship’s hold (${s.parcel.length})</button>` : ''}${filters(this)}
      <div class="cap"><span>Bag <b>${s.bag.length}</b> / ${D.BAG_SIZE}</span><button id="best" ${upgrades.length ? '' : 'disabled'}>Wear best</button><button id="junk" ${junk.length ? '' : 'disabled'}>Scrap ${junk.length || 'none'}</button></div>
      ${this.bagView === 'fresh' ? `<div class="filtered">${visible.length} new
        ${visible.length ? '<button id="mark-seen" class="quiet" aria-label="Mark the shown items as seen">Mark as seen</button>' : ''}
        <button id="clear-bag">Show all</button></div>` :
        visible.length !== s.bag.length ? `<div class="filtered">${visible.length} shown · actions apply to these items <button id="clear-bag">Clear</button></div>` : ''}
      <div class="bag">${bag.map((b) => this.cell(b, b.slot, val.get(b))).join('')}${'<i class="cell"></i>'.repeat(pad)}</div>${s.bag.length ? '' : '<p class="note">Your bag is empty.</p>'}` +
      `<div class="sift"><h4 id="sfl">Scrap on pick-up, up to</h4><div class="seg" role="group" aria-labelledby="sfl">${SIFT.map((n, i) => `<button data-k="sf${i}" data-n="${i}" class="${s.sift === i ? 'on' : ''}" aria-pressed="${s.sift === i}">${n}</button>`).join('')}</div><p>Keeps upgrades, locked gear, saved builds, sets, mythics and boss rewards. Also keeps raised and tempered items and altered affixes.</p></div></div>` +
      `<aside id="card" class="scroll">${this.card(this.sel)}</aside>`;
    {
      const box = $('#shot'),
        k = worn.map((q) => q.slot + q.base + '_' + q.rarity + (q.set || '')).join(),
        w = Math.max(120, box.clientWidth),
        h = Math.max(120, box.clientHeight);
      if ($('#panel').inert) this.shot = document.createElement('canvas'); // only a rehearsal
      else if (this.shotK !== k + w + h) {
        this.shotK = k + w + h;
        this.shot = g.heroShot(w, h);
      }
      box.append(this.shot);
    }
    this.pickCells((it) => (this.sel = it === this.sel && !WIDE.matches ? null : it));
    const on = (id, f) => {
      const b = $(id);
      if (b)
        b.onclick = (e) => {
          if (f(e.currentTarget) !== false) this.keep();
        };
    };
    gearControls(this, on);
    on('#mark-seen', () => {
      for (const it of visible) delete it.fresh;
      this.bagView = 'all';
      g.save();
      this.keep();
      $('#bag-view').focus({ preventScroll: true });
      return false;
    });
    $('#gear-stats').onclick = () => openSheet(g);
    if ($('#open-hold')) $('#open-hold').onclick = () => openHold(this);
    if ($('#compare-item')) $('#compare-item').onclick = () => openSheet(g, { candidate: this.sel });
    const toBuild = (index) => {
      this.buildBook = { index };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    };
    on('#builds', () => toBuild(0));
    for (const b of $$('#card [data-preset]')) b.onclick = () => toBuild(+b.dataset.preset);
    const inspect = (item) => {
      this.fitting = { item, angle: 'front' };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    };
    on('#find-trophy', () => {
      const { slot, base } = this.sel;
      this.tracking = { slot, base, kind: 'trophy' };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    });
    on('#inspect', () => inspect(null));
    on('#try-on', () => inspect(this.sel));
    $('#best').onclick = () => reviewBag(this, upgrades);
    $('#junk').onclick = () => reviewBag(this, junk.map(it => ({ it })), below);
    on('#eq', () => g.equip(this.sel));
    on('#fg', () => {
      sfx('ui');
      this.forging = true;
      this.render();
      return false;
    });
    on('#sc', (b) => {
      // the rare things are worth a second tap
      if ((this.sel.rarity >= 2 || crafted(this.sel)) && !b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = 'Really?';
        return false;
      }
      this.melt(this.sel);
      this.sel = null;
    });
    on('#sx', () => (this.sel = null));
    for (const b of $$('.sift button'))
      b.onclick = () => {
        g.setSift(+b.dataset.n);
        sfx('ui');
        this.keep();
      };
  }
  // A mythic power learned from an individual scrap has its own message.
  melt(item) {
    const n = Object.keys(this.g.s.codex).length,
      v = this.g.scrap([item]);
    if (!this.g.saveIssue && Object.keys(this.g.s.codex).length === n) this.toast(`+${v} Dusk shards`);
  }
  pickCells(f) {
    const s = this.g.s;
    for (const b of $$('#pbody .cell[data-id]'))
      b.onclick = () => {
        f([...s.bag, ...Object.values(s.gear)].find((q) => q.id === +b.dataset.id));
        sfx('ui');
        this.keep();
      };
  }
  head(it) {
    const worn = this.g.s.gear[it.slot] === it, base = D.baseName(it);
    const style = it.name.includes(base) ? '' : base + ' · ';
    return `<h3>${it.name}${it.temper ? ' +' + it.temper : ''}</h3><div class="sub">${style}${this.kind(it)} ${D.SLOTS[it.slot].toLowerCase()} · Lv&nbsp;${it.il}${worn ? ' · worn' : ''}</div>`;
  }
  trophy(it, lines, compare = () => '') {
    if (!it.trophy) return '';
    const name = BOSSES[it.trophy.boss].name.split(', ')[0];
    return `<section class="trophy-roll"><h4>Deathless · ${name}</h4>${lines.filter((l) => l.kind === 'trophy')
      .map((l) => `<p>${l.text} ${l.range ? '<small>(' + l.range.join('–') + '%)</small>' : ''}${compare(l)}</p>`).join('')}</section>`;
  }
  // powers and sets, the same on the card and at the forge
  gifts(it) {
    const S = D.setOf(it),
      gear = Object.values(this.g.s.gear),
      n = S ? new Set(gear.filter((q) => q?.set === it.set).map((q) => q.slot)).size : 0,
      L = D.itemLines(it, n);
    return (
      L.filter((l) => l.kind === 'power')
        .map((l) => `<p class="myth">${l.text}</p>`)
        .join('') +
      (S
        ? `<div class="setof"><h4>${S.name}<span>${S.pieces.map((q) => `<i class="${gear.some((w) => w?.set === it.set && w.slot === q.slot) ? 'on' : ''}" title="${q.name}">${itemArt(q.slot, q.base, null, it.set)}</i>`).join('')}</span></h4>${L.filter(
            (l) => l.kind === 'set',
          )
            .map((l) => `<p class="${l.on ? 'on' : ''}"><b>${l.n}</b>${l.text.replace(/^\d+ worn: /, '')}</p>`)
            .join('')}</div>`
        : '')
    );
  }
  canForge(it) {
    const g = this.g;
    return D.canTemper(it) || g.canRaise(it) || Object.keys(it.st).some((k) => D.canReroll(it, k)) || D.canImprint(it);
  }
  card(it) {
    if (!it) return '';
    const g = this.g,
      old = g.s.gear[it.slot],
      worn = old === it,
      f = worn ? null : this.score(it),
      incoming = trophyStats(it), outgoing = old ? trophyStats(old) : {},
      sum = (q, k) => (q?.st[k] || 0) + (q?.imp?.[k] || 0) + ((q === it ? incoming : outgoing)[k] || 0),
      isPc = (k) => (D.STAT[k] || [])[1],
      num = (v, p) => (p ? pc(Math.abs(v)) : Math.abs(v) < 10 ? String(Math.round(Math.abs(v) * 10) / 10) : brief(Math.abs(v))),
      delta = (v, n, pct) => {
        const z = Math.abs(v) < (pct ? 0.005 : 1);
        return `<div class="${z ? '' : v > 0 ? 'good' : 'bad'}"><b>${z ? '=' : pct && v >= 1 ? '×' + (1 + v).toFixed(1) : (v > 0 ? '+' : '−') + num(v, pct)}</b>${n}</div>`;
      },
      diff = (v, pct) =>
        worn || !old || Math.abs(v) < (pct ? 0.005 : 0.05) ? '' : `<i class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '▲' : '▼'}${num(v, pct)}</i>`,
      avg = (q) => (q?.dmg ? ((q.dmg[0] + q.dmg[1]) / 2) * D.temperMul(q) : 0),
      arm = (q) => (q?.arm || 0) * (q ? D.temperMul(q) : 1),
      L = D.itemLines(it),
      list = (kind, row) => {
        const l = L.filter((q) => q.kind === kind);
        return l.length ? `<ul class="${kind}">${l.map(row).join('')}</ul>` : '';
      },
      lost =
        worn || !old
          ? []
          : [...new Set([...Object.keys(old.imp || {}), ...Object.keys(old.st), ...Object.keys(outgoing)])].filter(
              (k) => !(k in it.st) && !(k in (it.imp || {})) && !(k in incoming) && sum(old, k) !== 0,
            );
    return `<div class="card r${it.rarity} ${it.set ? 'set' : ''} ${worn ? 'worn' : ''}" style="--c:${D.colorOf(it)}"><div class="hd"><span class="pic">${this.art(it)}</span><div>${this.head(it)}<button id="lock-item" aria-pressed="${!!it.locked}">${it.locked ? 'Unlock' : 'Lock'}</button><button id="find-trophy">Find trophies</button>${!worn && (it.set || !['amulet', 'ring'].includes(it.slot)) ? '<button id="try-on">Try on</button>' : ''}</div><button id="sx" aria-label="Put away">×</button></div>${
      f
        ? `<div class="vs">${old ? delta(f.v - 1, 'overall', 1) : ''}${delta(f.d, 'damage', 1)}${delta(f.l, 'life')}${delta(f.r, 'armour')}</div>`
        : ''
    }${worn ? '' : '<button id="compare-item" class="quiet">Compare stats and powers</button>'}${buildLinks(g.s, it)}${signatureText(it)}${list('base', (l) => `<li>${l.text} ${it.dmg ? diff(avg(it) - avg(old)) : diff(arm(it) - arm(old))}</li>`)}${list('imp', (l) => `<li>${l.text} ${l.k in it.st || l.k in incoming ? '' : diff(l.v - sum(old, l.k), isPc(l.k))}</li>`)}${this.trophy(it, L,
      (l) => l.k in it.st ? '' : diff(sum(it, l.k) - sum(old, l.k), isPc(l.k)))}${list(
      'affix',
      (l) => `<li>${l.text} ${diff(sum(it, l.k) - sum(old, l.k), isPc(l.k))}${this.grade(l)}</li>`,
    )}${lost.length ? `<ul class="lost">${lost.map((k) => `<li class="${sum(old, k) < 0 ? 'good' : ''}">${sum(old, k) < 0 ? 'Restores' : 'Loses'} ${num(sum(old, k), isPc(k))} ${D.STAT[k]?.[0] || k}</li>`).join('')}</ul>` : ''}${tradeoffs(g.s, it, old)}${this.gifts(it)}<div class="acts">${
      worn ? '' : '<button id="eq" class="main">Equip</button>'
    }${this.canForge(it) ? `<button id="fg">${glyph('forge')}Forge</button>` : ''}${scrapButton(g.s, it, D.scrapValue(it))}</div></div>`;
  }
  // how good a roll it is, out of what it could have been
  grade(l) {
    return l.hi > l.lo ? `<u style="--q:${(0.06 + l.q * 0.94).toFixed(2)}" class="${l.q > 0.93 ? 'top' : ''}"></u>` : '';
  }

  /* ---------- the forge ---------- */
  forge(it) {
    const g = this.g,
      s = g.s,
      hit = this.struck, // what the last blow changed
      L = D.itemLines(it),
      price = (c) => `<small class="${s.shards < c ? 'poor' : ''}">${glyph('shard')}${brief(c)}</small>`,
      pay = (f, c, n, main) =>
        `<button data-f="${f}" data-k="f-${f}" class="pay ${main ? 'main' : ''}" ${s.shards < c ? 'disabled' : ''}>${n}${price(c)}</button>`,
      il = g.il(),
      t = it.temper || 0,
      cut = Object.keys(it.st).filter((k) => D.canReroll(it, k)),
      learned = Object.keys(s.codex).length,
      carry = g.imprints(it),
      has = it.dmg || it.arm,
      span = (l) => (D.STAT[l.k]?.[1] ? `${Math.round(l.lo * 100)} to ${Math.round(l.hi * 100)}%` : `${l.lo} to ${l.hi}`),
      seat = Object.keys(D.SLOTS)
        .map((k) => s.gear[k])
        .filter(Boolean);
    this.struck = null;
    if (!seat.includes(it)) seat.unshift(it);
    $('#pbody').className = 'v-forge';
    $('#pbody').innerHTML =
      `<div class="bench ${hit ? 'struck' : ''}" style="--c:${D.colorOf(it)}"><div class="anvil r${it.rarity}"><span class="pic">${this.art(it)}</span>${hit ? star8 : ''}</div><div class="what">${this.head(it)}<ul>${L.filter(
        (l) => l.kind === 'base' || l.kind === 'imp',
      )
        .map((l) => `<li class="${l.kind} ${hit && (hit === 'up' || (hit === 'tm' && l.kind === 'base')) ? 'new' : ''}">${l.text}</li>`)
        .join('')}</ul></div><div class="seat">${seat.map((q) => this.cell(q, q.slot)).join('')}</div></div>` +
      `<div class="scroll works">${signatureText(it)}${this.trophy(it, L)}` +
      (has
        ? `<section><div><h4>Temper</h4><div class="pips">${Array.from({ length: D.TEMPER_MAX }, (_, i) => `<i class="${i < t ? 'on' : ''} ${hit === 'tm' && i === t - 1 ? 'new' : ''}"></i>`).join('')}</div><p>${t >= D.TEMPER_MAX ? 'As hard as it will ever be' : `${it.dmg ? 'Damage' : 'Armour'} 8% stronger`}</p></div>${D.canTemper(it) ? pay('tm', D.temperCost(it), 'Temper', 1) : ''}</section>`
        : '') +
      (g.canRaise(it)
        ? `<section><div><h4>Raise</h4><p>Raise base stats and affixes from level ${it.il} to <b>${il}</b>.${it.trophy ? ' The trophy roll stays fixed.' : ''}</p></div>${pay('up', D.raiseCost(it, il), 'Raise')}</section>`
        : '') +
      graftPanel(s, it) +
      (cut.length
        ? `<section class="lines"><h4>Swap a line, by luck</h4>${L.filter((l) => l.kind === 'affix' && cut.includes(l.k))
            .map(
              (l) =>
                `<div class="${hit === 'cut:' + l.k ? 'new' : ''}"><span>${l.text}<em>${span(l)}</em>${this.grade(l)}</span>${pay('cut:' + l.k, D.rerollCost(it), 'Swap')}</div>`,
            )
            .join('')}${it.recut ? '<p>Every swap makes the next one dearer</p>' : ''}</section>`
        : '') +
      `<section class="lines"><h4>Imprint a mythic power <span>${learned} of ${D.MYTHICS.length} remembered</span></h4>${this.gifts(it)}${
        D.canImprint(it)
          ? carry.length
            ? carry
                .map(
                  (m) => `<div><span><b>${m.name}</b>${m.text}</span>${pay('imp:' + m.id, D.imprintCost(it), it.myth ? 'Replace' : 'Imprint')}</div>`,
                )
                .join('')
            : `<p>Scrap a mythic ${D.SLOTS[it.slot].toLowerCase()} and you remember its power. This one could carry it.</p>`
          : `<p>${it.myth || it.signature ? 'It has a power of its own already.' : it.set ? 'Set pieces answer to each other and to nobody else.' : 'Only a rare item can carry one. Scrap a mythic to learn its power.'}</p>`
      }</section></div>`;
    $('#pname').innerHTML = `<button id="fb" aria-label="Back to gear">${glyph('back')}</button>The forge`;
    if (hit) this.bump($('#purse'), 1.25, 260);
    $('#fb').onclick = () => {
      sfx('ui');
      this.forging = false;
      this.render();
    };
    wireGraft(this, it);
    this.pickCells((q) => (this.sel = q));
    for (const b of $$('.pay'))
      b.onclick = () => {
        const [a, v] = b.dataset.f.split(':'),
          n = a === 'tm' ? g.temper(it) : a === 'up' ? g.raise(it) : a === 'cut' ? g.reroll(it, v) : g.imprint(it, v);
        if (!n) return;
        this.struck = a === 'cut' ? 'cut:' + n : a;
        this.keep();
      };
  }

  /* ---------- the star chart ---------- */

  stars() {
    const s = this.g.s,
      T0 = D.TALENTS,
      can = (k) => this.g.canChart(k);
    if (!T0[this.star]) this.star = Object.keys(T0).find(can) || 'root';
    const t = T0[this.star],
      armKey = this.star === 'root' ? 'root' : { h: 'c', p: 't' }[this.star[0]] || this.star[0],
      arm = D.ARMS[armKey],
      crest = t.key ? `art/ui/star-key-${this.star}.webp` : `art/ui/star-arm-${armKey}.webp`,
      kind = (this.star !== 'root' && arm ? arm + ' · ' : '') + (t.key ? 'Keystone' : t.big ? 'Bright star' : 'Star'),
      why = s.talents[this.star] ? 'Charted' : can(this.star) ? '' : s.pts < 1 ? 'No stars left to spend' : 'Chart a star next to it first';
    $('#pbody').innerHTML =
      `<div class="sky"><svg id="chart" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Star chart"></svg><button id="fit" aria-label="Show the whole chart" hidden>Whole sky</button></div>` +
      `<aside class="card star ${t.key ? 'key' : ''} ${s.talents[this.star] ? 'on' : can(this.star) ? 'ok' : ''}"><div class="crest"><img src="${crest}" alt="" draggable="false" /></div><div class="sub">${kind}${why ? ' · ' + why : ''}</div><h3>${t.name}</h3><p>${t.text}</p><div class="acts"><button id="tk" class="main" ${can(this.star) ? '' : 'disabled'}>Chart this star</button><button id="rs" ${Object.keys(s.talents).length > 1 ? '' : 'disabled'}>Reset all</button></div></aside>`;
    this.chart(can);
    $('#tk').onclick = () => {
      if (!can(this.star)) return;
      this.lit = this.star;
      this.g.chart(this.star);
      this.keep();
    };
    $('#rs').onclick = (e) => {
      if (!e.currentTarget.dataset.sure) {
        e.currentTarget.dataset.sure = 1;
        e.currentTarget.textContent = 'Really?';
        return;
      }
      this.g.resetStars();
      sfx('ui');
      this.keep();
    };
  }
  chart(can) {
    const s = this.g.s,
      T0 = D.TALENTS,
      box = $('#chart'),
      W = box.clientWidth || 360,
      H = box.clientHeight || 360,
      V = (this.eye ??= { k: 1, x: 0, y: 0 });
    let x0 = 99,
      x1 = 0,
      y0 = 99,
      y1 = 0;
    for (const n of Object.values(T0)) {
      x0 = Math.min(x0, n.x);
      x1 = Math.max(x1, n.x);
      y0 = Math.min(y0, n.y);
      y1 = Math.max(y1, n.y);
    }
    const u = Math.min(W / (x1 - x0 + 14.5), H / (y1 - y0 + 19)),
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2 + 2,
      f = (v) => v.toFixed(2),
      px = 12.5 / u,
      R = T0.root || { x: 50, y: 50 };
    let sky = '',
      lines = '',
      nodes = '';
    for (let i = 0; i < 150; i++) {
      const x = ((i * 61.803) % 170) - 35,
        y = ((i * 97.37) % 190) - 45;
      sky += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.13 + (i % 5) * 0.06)}" fill="${i % 7 ? '#dfd5bd' : '#ffe6b0'}" opacity="${0.25 + (i % 6) * 0.1}" ${i % 9 ? '' : `class="tw" style="animation-delay:${-(i % 11) * 0.6}s"`}/>`;
    }
    // an astrolabe behind the constellation: rings, spokes and a graded rim
    for (const [r, o] of [
      [14, 0.28],
      [28, 0.2],
      [42, 0.16],
    ])
      sky += `<circle cx="${R.x}" cy="${R.y}" r="${r}" fill="none" stroke="#e9bd6c" stroke-opacity="${o}" stroke-width=".22"/>`;
    sky += `<circle cx="${R.x}" cy="${R.y}" r="56" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width="1.600" stroke-dasharray=".2 1.755"/><circle cx="${R.x}" cy="${R.y}" r="57.500" fill="none" stroke="#e9bd6c" stroke-opacity=".3" stroke-width=".25"/>`;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      sky += `<line x1="${f(R.x + Math.sin(a) * 14)}" y1="${f(R.y + Math.cos(a) * 14)}" x2="${f(R.x + Math.sin(a) * 56)}" y2="${f(R.y + Math.cos(a) * 56)}" stroke="#d8cbaf" stroke-opacity=".12" stroke-width=".2"/>`;
    }
    for (const [k, q] of D.STAR_LINKS) {
      const n = T0[k],
        m = T0[q],
        both = s.talents[k] && s.talents[q],
        open = !both && ((s.talents[k] && can(q)) || (s.talents[q] && can(k))),
        d = Math.hypot(m.x - n.x, m.y - n.y) || 1,
        g = 2.4,
        ax = n.x + ((m.x - n.x) / d) * g,
        ay = n.y + ((m.y - n.y) / d) * g,
        bx = m.x - ((m.x - n.x) / d) * g,
        by = m.y - ((m.y - n.y) / d) * g,
        back = s.talents[q] && !s.talents[k],
        path = back ? `M${f(bx)} ${f(by)}L${f(ax)} ${f(ay)}` : `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}`;
      lines += both ? `<path class="l on" d="${path}"/><path class="l run" d="${path}"/>` : `<path class="l ${open ? 'open' : ''}" d="${path}"/>`;
    }
    // names go under their star, or over it, or wait until you zoom in
    const tags = {},
      taken = Object.values(T0).map((n) => [n.x - 2, n.y - 2, n.x + 2, n.y + 2]);
    for (const [k, n] of Object.entries(T0).sort((a, b) => (b[1].key || 0) - (a[1].key || 0))) {
      if (!n.key && !n.big) continue;
      const w = n.name.length * px * 0.5,
        l = clamp(n.x - w / 2, x0 - 5, x1 + 5 - w),
        gap = n.key ? 6.4 : 4.4,
        spot = [n.y + gap + px, n.y - gap].find((y) => {
          const b = [l, y - px * 0.85, l + w, y + px * 0.2];
          return b[1] > cy - H / u / 2 + 0.5 && !taken.some((q) => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1]) && taken.push(b);
        });
      tags[k] = `<text x="${f(l + w / 2)}" y="${f(spot || n.y + gap + px)}" text-anchor="middle" ${spot ? '' : 'class="far"'}>${n.name}</text>`;
    }
    for (const [k, n] of Object.entries(T0)) {
      const on = s.talents[k],
        ok = can(k),
        big = n.key ? 4.1 : n.big || k === 'root' ? 3.4 : 2.5,
        sprite = k === 'root' ? 'star-root' : n.key ? 'star-keystone' : n.big ? 'star-bright' : 'star-node',
        sz = k === 'root' ? 8.8 : n.key ? 11.2 : n.big ? 8.2 : 5.8;
      nodes +=
        `<g data-k="${k}" role="button" tabindex="0" aria-label="${n.name}. ${n.text}" class="${on ? 'on' : ok ? 'ok' : ''} ${k === this.lit ? 'lit' : ''} ${k === this.star ? 'sel' : ''}"><circle cx="${n.x}" cy="${n.y}" r="5.200" fill="transparent"/>` +
        (on || ok ? `<circle class="halo" cx="${n.x}" cy="${n.y}" r="${big * 2.1}" fill="url(#${on ? 'gOn' : 'gOk'})"/>` : '') +
        `<image class="s" href="art/ui/${sprite}.webp" x="${f(n.x - sz / 2)}" y="${f(n.y - sz / 2)}" width="${f(sz)}" height="${f(sz)}"/>` +
        (k === this.star ? `<circle class="pick" cx="${n.x}" cy="${n.y}" r="${n.key ? 6.6 : 4.8}"/>` : '') +
        (tags[k] || '') +
        `</g>`;
    }
    this.lit = null;
    box.innerHTML = `<defs><radialGradient id="gOn"><stop stop-color="#ffe9b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><radialGradient id="gOk"><stop stop-color="#d8644a" stop-opacity=".7"/><stop offset="1" stop-color="#a83020" stop-opacity="0"/></radialGradient><radialGradient id="neb"><stop stop-color="#8d784c" stop-opacity=".55"/><stop offset="1" stop-color="#8d784c" stop-opacity="0"/></radialGradient><radialGradient id="neb2"><stop stop-color="#857147" stop-opacity=".32"/><stop offset="1" stop-color="#857147" stop-opacity="0"/></radialGradient></defs><ellipse cx="${R.x}" cy="${R.y - 6}" rx="62" ry="46" fill="url(#neb)"/><ellipse cx="22" cy="76" rx="46" ry="26" fill="url(#neb2)"/><ellipse cx="82" cy="20" rx="42" ry="28" fill="url(#neb2)"/>${sky}<g class="links">${lines}</g>${nodes}`;
    const aim = () => {
      const w = W / u / V.k,
        h = H / u / V.k,
        mx = Math.max(0, (W / u - w) / 2 + 4 * (V.k - 1)),
        my = Math.max(0, (H / u - h) / 2 + 4 * (V.k - 1));
      V.x = clamp(V.x, -mx, mx);
      V.y = clamp(V.y, -my, my);
      box.setAttribute('viewBox', `${f(cx + V.x - w / 2)} ${f(cy + V.y - h / 2)} ${f(w)} ${f(h)}`);
      box.style.setProperty('--t', px / Math.min(V.k, 1.5) + 'px');
      box.classList.toggle('close', V.k > 1.4);
      $('#fit').hidden = V.k < 1.05;
    };
    aim();
    const choose = (k) => {
      this.star = k;
      sfx('ui');
      this.keep();
    };
    const P = new Map();
    let moved = 0,
      gap = 0;
    box.onpointerdown = (e) => {
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 1) moved = 0;
      gap = 0;
    };
    box.onpointermove = (e) => {
      const o = P.get(e.pointerId);
      if (!o) return;
      const dx = e.clientX - o[0],
        dy = e.clientY - o[1];
      moved += Math.abs(dx) + Math.abs(dy);
      P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) {
        const [a, b] = [...P.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) V.k = clamp((V.k * d) / gap, 1, 2.6);
        gap = d;
      }
      const r = (box.getBoundingClientRect().width / W || 1) * u * V.k * P.size; // big screens enlarge the whole menu
      V.x -= dx / r;
      V.y -= dy / r;
      if (moved > 8) aim();
    };
    box.onpointerup =
      box.onpointercancel =
      box.onpointerleave =
        (e) => {
          P.delete(e.pointerId);
          gap = 0;
        };
    box.onwheel = (e) => {
      e.preventDefault();
      V.k = clamp(V.k * Math.exp(-e.deltaY * 0.0015), 1, 2.6);
      aim();
    };
    // the closest star to the finger wins, so small stars are still easy to hit
    box.onclick = (e) => {
      if (moved > 10) return;
      const b = box.getBoundingClientRect(),
        q = u * V.k * (b.width / W || 1),
        x = cx + V.x + (e.clientX - b.left - b.width / 2) / q,
        y = cy + V.y + (e.clientY - b.top - b.height / 2) / q;
      let k = null,
        r = 30 / q;
      for (const [id, n] of Object.entries(T0)) {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < r) {
          r = d;
          k = id;
        }
      }
      if (k) choose(k);
    };
    box.onkeydown = (e) => {
      const k = e.target.dataset?.k;
      if (k && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        choose(k);
      }
    };
    $('#fit').onclick = () => {
      V.k = 1;
      V.x = V.y = 0;
      aim();
    };
  }

  /* ---------- skills ---------- */
  arts() {
    const s = this.g.s,
      st = this.g.st,
      id = (this.skill ??= D.ORDER[0]),
      k = D.SKILLS[id],
      off = s.lvl < k.lvl;
    $('#pbody').innerHTML =
      `<div class="pick">${D.ORDER.map((q) => {
        const z = D.SKILLS[q],
          lk = s.lvl < z.lvl;
        return `<button data-k="${q}" class="${q === id ? 'on' : ''} ${lk ? 'off' : ''}" aria-label="${z.name}"><span class="art">${skillArt(q)}</span><span class="nm">${lk ? 'Level ' + z.lvl : z.name}</span>${s.mods[q] ? '<i></i>' : ''}</button>`;
      }).join('')}</div>` +
      `<div class="scroll book ${off ? 'off' : ''}"><div class="face"><span class="art">${skillArt(id)}</span><div><h3>${k.name}</h3><p>${off ? `Unlocks at level ${k.lvl}. ` : ''}${k.text}</p></div></div>` +
      skillFacts(st, id, s.mods[id]) +
      `<h4>${off ? 'What it can become' : 'Shape it one way'}</h4><div class="mods">${k.mods.map((m) => `<button data-k="${id + m.id}" data-s="${id}" data-m="${m.id}" class="${s.mods[id] === m.id ? 'on' : ''}" aria-pressed="${s.mods[id] === m.id}" ${off ? 'disabled' : ''}><b>${m.name}</b><span>${m.text}</span><em>${s.mods[id] === m.id ? 'Chosen' : 'Choose'}</em></button>`).join('')}</div></div>`;
    $('.book').insertAdjacentHTML('beforeend', reliquary(this.g, id));
    $('#skill-sheet').onclick = () => openSheet(this.g, { skill: id });
    for (const b of $$('#reliquary [data-gem]')) b.onclick = () => {
      const gem = b.dataset.gem;
      s.socket = b.getAttribute('aria-pressed') === 'true' ? null : { id: gem, skill: id, eclipse: b.dataset.dark === '1' };
      this.g.save();
      sfx('ui');
      this.keep();
    };
    for (const b of $$('.pick button'))
      b.onclick = () => {
        this.skill = b.dataset.k;
        sfx('ui');
        this.keep();
      };
    for (const b of $$('.mods button'))
      b.onclick = () => {
        const { s: i, m } = b.dataset;
        const before = s.mods[i];
        s.mods[i] = before === m ? null : m;
        if (i === 'leap') syncLeap(this.g.p, before, s.mods[i], this.g.cdOf('leap'));
        sfx('ui');
        this.g.save();
        this.keep();
      };
  }

  /* ---------- pause ---------- */
  faces() {
    const met = this.g.s.faced.filter(id => availableBoss(this.g.conquest, id));
    if (!met.length) return '<p>Reach a citadel to meet its ruler.</p>';
    return `<div class="faces">${met
      .map((id) => `<div>${bossArt(id)}<b>${bossName(id)}</b>${bossTitle(id) ? `<span>${bossTitle(id)}</span>` : ''}</div>`)
      .join('')}</div>`;
  }
  menu() {
    const shortcuts = (...ids) => ids.map(id => this.shortcut(id)).join(' ');
    const t = this.i.touch,
      on = isOn(),
      snd = mix(),
      effectsOpen = $('#combat-options')?.open,
      pic = this.g.fixed ? this.g.quality : 'auto';
    $('#pbody').innerHTML =
      `<div class="scroll menu"><button id="back" class="main">Back to the fight</button>
      ${this.g.report ? `<button class="quiet" id="open-report">${glyph('dps')}Combat report</button>` : ''}
      <div class="crew-files"><button id="atlas-link">The Firmament</button><button id="crew-link">Characters</button></div>
      <button id="control-settings" class="quiet">Controls</button>
      <p id="save-alert" role="alert" ${this.g.saveIssue ? '' : 'hidden'}>${saveWarnings[this.g.saveIssue] || ''}</p>
      <h4>Picture</h4><div class="seg" id="pic">${[
        ['auto', 'Auto'],
        [2, 'High'],
        [1, 'Balanced'],
        [0, 'Light'],
      ]
        .map(([k, n]) => `<button data-p="${k}" class="${pic === k ? 'on' : ''}" aria-pressed="${pic === k}">${n}</button>`)
        .join(
          '',
        )}</div>${comfortMenu(this.g, effectsOpen)}<h4>Sound</h4><div class="seg" id="snd"><button data-v="1" class="${on ? 'on' : ''}" aria-pressed="${on}">On</button><button data-v="" class="${on ? '' : 'on'}" aria-pressed="${!on}">Off</button></div><div class="levels${on ? '' : ' off'}">${[
          ['all', 'Everything'],
          ['music', 'Music'],
          ['fx', 'Effects'],
        ]
          .map(
            ([k, n]) =>
              `<label for="vol-${k}">${n}</label><input id="vol-${k}" type="range" min="0" max="100" step="5" value="${snd[k]}" style="--v:${snd[k]}%" /><output>${snd[k]}</output>`,
          )
          .join('')}</div><h4>How to fight</h4><dl>${(t
        ? [
            ['Move', 'Drag anywhere on the open screen'],
            ['Attack', 'Hold the big sword. It aims for you'],
            ['Dodge', 'Roll clear. Just in time is worth more'],
            ['Whirlwind', 'Hold to keep spinning'],
            ['Duskwater', 'The red flask. Kills refill it'],
            ['Umbra', 'The ring around the sword. Swings fill it, skills spend it'],
            ['Crimson', 'Always means move'],
          ]
        : [
            [shortcuts('up', 'left', 'down', 'right'), 'Move'],
            [shortcuts('attack'), 'Swing sword'],
            ['Mouse', 'Aim. Hold left to attack, right to whirl'],
            [shortcuts(...D.ORDER), 'Skills'],
            [shortcuts('dodge'), 'Dodge'],
            ['Umbra', 'Swings gather it. Skills spend it'],
            [shortcuts('flask'), 'Drink Duskwater. Kills refill it'],
            [shortcuts('gear', 'stars', 'arts'), 'Gear, stars, skills'],
            [shortcuts('chart'), 'The Firmament'],
            [shortcuts('sound'), 'Sound on or off'],
            ['Crimson', 'Always means move'],
          ]
      )
        .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
        .join(
          '',
        )}</dl><h4>Faces you have met</h4>${this.faces()}<div class="foot"><span>Progress is saved in this browser only.<br>Build ${document.documentElement.dataset.build}</span><button id="wipe">Reset hero</button></div></div>`;
    $('#back').onclick = () => this.close();
    if ($('#open-report')) $('#open-report').onclick = () => openReport(this);
    $('#atlas-link').onclick = () => this.fromChart ? this.close() : this.voyage();
    $('#crew-link').onclick = () => characters(this.g);
    $('#control-settings').onclick = () => editControls(this);
    bindComfort(this.g, $('#combat-options'));
    for (const b of $$('#snd button'))
      b.onclick = () => {
        setOn(!!b.dataset.v);
        this.hushed();
        this.keep();
      };
    for (const q of $$('.levels input')) {
      const k = q.id.slice(4);
      q.oninput = () => {
        q.style.setProperty('--v', q.value + '%');
        q.nextElementSibling.textContent = q.value;
        // whoever moves a slider wants to hear something
        if (!isOn()) {
          setOn(true);
          this.hushed();
          $('.levels').classList.remove('off');
          for (const b of $$('#snd button')) {
            b.classList.toggle('on', !!b.dataset.v);
            b.setAttribute('aria-pressed', !!b.dataset.v);
          }
        }
        setMix({ [k]: +q.value });
      };
      if (k !== 'music') q.onchange = () => sfx('swing', 1);
    }
    for (const b of $$('#pic button'))
      b.onclick = () => {
        const v = b.dataset.p;
        this.g.picture(v === 'auto' ? v : +v);
        this.shotK = '';
        this.keep();
      };
    $('#wipe').disabled = !!(this.g.dev || this.g.readOnly);
    $('#wipe').onclick = (e) => {
      if (e.target.dataset.sure) {
        this.g.resetHero();
      } else {
        e.target.dataset.sure = 1;
        e.target.textContent = 'Reset hero and replace recovery copy? Crew unlocks stay';
      }
    };
  }

  /* ---------- the voyage ---------- */
  voyage(target, startRelit) {
    const g = this.g;
    if (g.mode !== 'play' || g.leaving) return;
    if (g.bossDead && !g.s.finished) {
      if (!$('#panel').hidden) this.close();
      this.toast('Collecting the ruler’s spoils…');
      return;
    }
    this.drop();
    $('#toast').classList.remove('show');
    this.fromChart = false;
    if (this.finishReview()) g.save();
    $('#panel').hidden = true;
    g.paused = true;
    if (g.s.finished) g.bankDrops();
    $('#voyage').hidden = false;
    firmament(this, target, startRelit);
  }
}
