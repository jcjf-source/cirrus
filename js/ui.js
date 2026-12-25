// HUD, floating numbers, menus and every kind of input. The painted art lives in icons.js.
import { T, clamp } from './gfx.js';
import * as D from './data.js';
import { sfx, setOn, isOn, start as audioStart } from './audio.js';
import { addPaint, skillArt, itemArt, glyph, omenArt, isleArt, logo } from './icons.js';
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
const KEYS = { dodge: 'Space', flask: 'V' };
const LABEL = { attack: 'Attack', dodge: 'Dodge', flask: 'Drink Duskwater' };
const TABS = { gear: 'Gear', stars: 'Stars', arts: 'Skills', menu: 'Menu' };
const GUISE = ['Kindly', 'Unveiled', 'Unforgiving', 'Undone'];

/* ---------- lettering for the fight: every digit is painted once, then stamped ---------- */
const HAND = {
  '': { size: 25, fill: ['#ffffff', '#ffffff', '#cdbcff'], line: '#2a1458', w: 3.6 },
  crit: { size: 40, fill: ['#fffde8', '#ffe06a', '#ff9d2e'], line: '#4a1048', w: 5 },
  hurt: { size: 27, fill: ['#ffe3e6', '#ff6a80', '#ff3b5c'], line: '#4a0418', w: 4 },
  heal: { size: 21, fill: ['#f2fff8', '#7bf0b6'], line: '#0c4a3a', w: 3.6 },
  dot: { size: 18, fill: ['#fbf3ff', '#cfaeff'], line: '#34146e', w: 3.2 },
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
      pad = h.w * this.d,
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
      x.lineWidth = pad * 1.05;
      x.strokeText(t, at + pad, y);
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
    addPaint();
    $('#logo').innerHTML = logo();
    for (const b of $$('#tabs button')) {
      b.innerHTML = glyph(b.dataset.open);
      b.onclick = () => this.open(b.dataset.open);
    }
    $('#lvl').onclick = () => this.open('stars');
    this.btn = {};
    const box = $('#skills');
    for (const id of ['attack', 'fissure', 'whirl', 'leap', 'chain', 'roar', 'night', 'dodge', 'flask']) {
      const k = D.SKILLS[id],
        b = el('t-' + id, '', 'button');
      b.setAttribute('aria-label', k?.name || LABEL[id]);
      b.innerHTML = `<span class="art">${skillArt(id)}</span><i></i><b></b>${id === 'attack' ? '' : `<em class="${id === 'flask' ? 'n' : 'key'}">${k?.key || KEYS[id]}</em>`}`;
      if (id === 'attack')
        b.innerHTML +=
          '<svg class="orbit" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46.500"/><circle class="v" cx="50" cy="50" r="46.500" pathLength="100"/></svg>';
      const [x, y, s] = TOUCH[id];
      b.style.cssText = `--x:${x};--y:${y};--s:${s}`;
      box.append(b);
      this.btn[id] = b;
      this.bindBtn(b, id);
    }
    $('#close').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>';
    $('#close').onclick = () => this.close();
    $('#ptabs').innerHTML = Object.entries(TABS)
      .map(([k, n]) => `<button data-t="${k}">${glyph(k)}<span>${n}</span></button>`)
      .join('');
    for (const b of $$('#ptabs button'))
      b.onclick = () => {
        this.tab = b.dataset.t;
        this.pickSel();
        sfx('ui');
        this.render();
      };
    $('#rise').onclick = () => {
      $('#dead').hidden = true;
      game.revive();
    };
    $('#sail').onclick = () => this.voyage();
    $('#stay').onclick = () => {
      $('#voyage').hidden = true;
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
  }
  // true while a menu hides the island completely, so the frame loop can rest
  get covered() {
    return !$('#panel').hidden || !$('#voyage').hidden;
  }
  setTouch(t) {
    this.i.touch = t;
    document.body.classList.toggle('touch', t);
  }

  /* ---------- input ---------- */
  down(id) {
    const g = this.g;
    audioStart();
    if (id === 'attack') {
      this.i.attack = true;
      g.press('attack');
    } else if (id === 'whirl') {
      this.i.whirl = true;
      g.press('whirl');
    } else if (id === 'flask') g.flask();
    else g.press(id);
  }
  up(id) {
    if (id === 'attack') this.i.attack = false;
    if (id === 'whirl') this.i.whirl = false;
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
      this.down(id);
    });
    const off = () => {
      b.classList.remove('on');
      this.up(id);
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
        if (e.button === 0) i.attack = true;
        if (e.button === 2) this.down('whirl');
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
        if (e.button === 0) i.attack = false;
        if (e.button === 2) i.whirl = false;
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    addEventListener('contextmenu', (e) => e.preventDefault());
    const K = {
        KeyQ: 'fissure',
        KeyE: 'whirl',
        KeyR: 'leap',
        KeyF: 'chain',
        KeyC: 'roar',
        KeyX: 'night',
        Digit1: 'fissure',
        Digit2: 'whirl',
        Digit3: 'leap',
        Digit4: 'chain',
        Digit5: 'roar',
        Digit6: 'night',
        Space: 'dodge',
        KeyV: 'flask',
        KeyJ: 'attack',
      },
      P = { KeyI: 'gear', KeyB: 'gear', KeyT: 'stars', KeyK: 'arts' };
    const mv = () => {
      const k = i.keys,
        x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0),
        y = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0),
        l = Math.hypot(x, y) || 1;
      i.mx = x / l;
      i.my = y / l;
    };
    addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Escape') {
        if (!$('#panel').hidden) this.close();
        else if (!$('#voyage').hidden) $('#stay').click();
        else if (this.g.mode === 'play') this.open('menu');
        return;
      }
      if (P[e.code] && this.g.mode === 'play') {
        if (!$('#panel').hidden && this.tab === P[e.code]) this.close();
        else this.open(P[e.code]);
        return;
      }
      if (this.g.mode !== 'play' || this.g.paused) return;
      if (/^(Key[WASD]|Arrow)/.test(e.code)) {
        i.keys[e.code] = 1;
        mv();
        this.setTouch(false);
        e.preventDefault();
      }
      if (K[e.code]) {
        e.preventDefault();
        this.setTouch(false);
        this.down(K[e.code]);
      }
    });
    addEventListener('keyup', (e) => {
      delete i.keys[e.code];
      if (/^(Key[WASD]|Arrow)/.test(e.code)) mv();
      if (K[e.code]) this.up(K[e.code]);
    });
    const drop = () => {
      i.keys = {};
      i.mx = i.my = 0;
      i.attack = i.whirl = false;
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
  say(t) {
    sfx('say');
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
    const r = D.RARITY[it.rarity],
      d = el(
        `r${it.rarity}`,
        `<span class="pic">${itemArt(it.slot, it.base)}</span><span><b>${it.name}</b>${worn ? '<small>Equipped</small>' : it.rarity > 1 ? `<small>${r.name}</small>` : ''}</span>`,
      ),
      b = $('#got');
    d.style.setProperty('--c', r.color);
    b.prepend(d);
    while (b.children.length > 3) b.lastChild.remove();
    setTimeout(() => d.remove(), it.rarity > 1 ? 3600 : 2400);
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
    this.pulse($('#hurt'), 0.7);
  }
  flash() {
    this.pulse($('#flash'), 0.85);
  }
  replay(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }
  deny(id, why) {
    this.replay(this.btn[id], 'no');
    if (why === 'um') this.toast('Not enough Umbra. Swing your sword to build it', 1200);
    if (why === 'lvl') this.toast(`${D.SKILLS[id].name} unlocks at level ${D.SKILLS[id].lvl}`, 1200);
  }
  died() {
    this.drop();
    $('#dead').hidden = false;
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
        bossV: $('#boss .v'),
        bossLag: $('#boss .lag'),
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
        max = k.cd * (1 - st.cdr) || 1,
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
      this.set('st' + id, lock ? 'lock' : p.um < k.cost ? 'dry' : '', (v) => {
        b.classList.toggle('lock', v === 'lock');
        b.classList.toggle('dry', v === 'dry');
      });
    }
    this.set('_d', p.dodges < 1, (v) => {
      this.btn.dodge.style.setProperty('--cd', v ? 1 : 0);
    });
    this.set('_k', p.flasks, (v) => {
      this.btn.flask.querySelector('em').textContent = v;
      this.btn.flask.classList.toggle('dry', !v);
    });
    this.set('_b', !!g.boss, (v) => {
      $('#boss').hidden = !v;
      document.body.classList.toggle('boss', v);
      if (v) $('#boss span').textContent = g.boss.name;
    });
    if (g.boss) {
      this.set('_bh', Math.ceil((g.boss.hp / g.boss.max) * 400), (v) => {
        E.bossV.style.transform = E.bossLag.style.transform = slide(v / 400);
      });
      this.set('_bp', g.boss.phase || 1, (v) => {
        $('#boss em').textContent = GUISE[Math.min(v, GUISE.length) - 1];
        this.replay($('#boss'), 'turn');
      });
    }
    this.set('_s', !!g.atShip, (v) => {
      $('#sail').hidden = !v;
    });
    this.streak(s.kills);
  }
  // a quiet tally that only appears once the bodies are falling quickly
  streak(kills) {
    const now = this.g.rt || 0;
    if (kills > (this.k0 ?? kills)) {
      if (now - (this.kT || 0) > 2.6) this.run = 0;
      this.run = (this.run || 0) + kills - this.k0;
      this.kT = now;
      if (this.run >= 5) {
        const n = $('#streak');
        n.firstChild.textContent = this.run;
        n.classList.add('show');
        this.replay(n, 'hit');
      }
    }
    this.k0 = kills;
    if (this.run && now - this.kT > 2.6) {
      this.run = 0;
      $('#streak').classList.remove('show');
    }
  }
  at(x, y, z) {
    const v = this.v.set(x, y, z).project(this.g.cam);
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
    for (const e of g.foes) {
      if (e.dead || e.kind === 'boss' || (e.hp >= e.max && !e.elite && !(e.shield > 0)) || !e.m.root.visible) continue;
      this.at(e.x, e.m.h * (e.elite ? 1.35 : 1) + 0.25, e.z);
      let x = this.px;
      const y = this.py;
      if (x < -60 || x > W + 60 || y < 0 || y > H) continue;
      this.inked = true;
      const w = e.elite ? 96 : 40,
        h = e.elite ? 7 : 4;
      if (e.elite) x = clamp(x, w / 2 + 12, W - w / 2 - 12);
      this.meter(x, y, w, h, e.hp / e.max, e.elite ? '#ff9a3d' : '#f0506f', e.elite ? '#ffd9a0' : '#ff9fb2', e.elite);
      if (e.shield > 0) {
        c.fillStyle = '#ffe9a0';
        c.fillRect(x - w / 2, y - 4, w * clamp(e.shield / (e.max * 0.35), 0, 1), 2);
      }
      if (e.elite) {
        // how close it is to breaking open
        if (e.guard) this.meter(x, y + h + 3, w * 0.72, 2, e.broke > 0 ? e.broke / 3.6 : e.pz / e.guard, e.broke > 0 ? '#ffe45c' : '#b98cff', '#fff');
        this.tag(e, e.elite.name + ' ' + e.name.split(',')[0], '#ffe3b0', x, y - 13, 1);
      }
    }
    if (g.shrine?.on) {
      this.at(g.shrine.x, 4.3, g.shrine.z);
      this.inked = true;
      this.meter(this.px, this.py, 110, 7, g.shrine.hp / g.shrine.max, '#9a6bff', '#e0ccff', true);
      L.stamp(c, String(Math.ceil(g.shrine.left)), 'dot', this.px, this.py - 14, 1);
    }
    this.labels(W, H);
    for (const n of g.nums) {
      this.at(n.x, n.y, n.z);
      if (this.px < -40 || this.px > W + 40 || this.py < -20 || this.py > H) continue;
      this.inked = true;
      const k = n.t / 0.85,
        crit = n.kind === 'crit',
        num = typeof n.txt === 'number',
        big = num && this.norm ? clamp(0.86 + 0.16 * Math.log2(1 + n.txt / this.norm), 0.86, 1.3) : 1,
        pop = 1 + Math.max(0, 1 - n.t / 0.14) ** 2 * (crit ? 0.9 : 0.35),
        rise = (1 - (1 - k) ** 3) * (crit ? 40 : 30);
      if (num && !n.seen) {
        n.seen = 1;
        this.norm = this.norm ? this.norm * 0.94 + n.txt * 0.06 : n.txt;
      }
      c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
      if (crit && num && n.t < 0.3) this.burst(this.px, this.py - rise, 30 * big * (0.7 + n.t * 2), 1 - n.t / 0.3);
      L.stamp(c, num ? brief(n.txt) : String(n.txt), n.kind || '', this.px, this.py - rise, big * pop);
    }
    c.globalAlpha = 1;
  }
  meter(x, y, w, h, v, col, hi, gilt) {
    const c = this.cx,
      l = x - w / 2;
    c.fillStyle = gilt ? '#e9bd6c' : '#120825c0';
    c.beginPath();
    c.moveTo(l - 5, y + h / 2);
    c.lineTo(l, y - 1.5);
    c.lineTo(l + w, y - 1.5);
    c.lineTo(l + w + 5, y + h / 2);
    c.lineTo(l + w, y + h + 1.5);
    c.lineTo(l, y + h + 1.5);
    c.fill();
    if (gilt) {
      c.fillStyle = '#160a30';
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
    c.fillStyle = '#fff3b8';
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
        plate.addColorStop(o, '#150a30' + a);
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
    for (const l of this.g.loot) if (!l.it.coin && l.t > 0.45 && (l.it.rarity > 1 || !busy)) list.push(l);
    if (!list.length) return;
    list.sort((a, b) => b.it.rarity - a.it.rarity);
    for (const l of list) {
      this.at(l.x, 1, l.z);
      const x = this.px;
      let y = this.py;
      if (x < 0 || x > W || y < 0 || y > H) continue;
      this.inked = true;
      const w = this.tags.get(l.it)?.w || 90;
      for (let k = 0; k < 6 && used.some((u) => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 20); k++) y -= 21;
      used.push([x, y, w]);
      this.tag(l.it, l.it.name, D.RARITY[l.it.rarity].color, x, y, l.it.rarity);
    }
  }

  /* ---------- panels ---------- */
  pickSel() {
    // land on something new if there is any, otherwise leave a phone's small screen clear
    const s = this.g.s;
    if (this.tab === 'gear' && !s.bag.includes(this.sel)) this.sel = WIDE.matches ? s.bag.find((b) => b.fresh) || s.gear.sword : null;
  }
  open(tab) {
    const g = this.g;
    if (g.mode !== 'play') return;
    audioStart();
    sfx('ui');
    this.drop();
    g.paused = true;
    this.tab = tab;
    this.pickSel();
    $('#panel').hidden = false;
    document.activeElement?.blur();
    this.render();
  }
  close() {
    sfx('close');
    $('#panel').hidden = true;
    this.g.paused = false;
    for (const b of this.g.s.bag) delete b.fresh;
    document.activeElement?.blur();
    this.g.save();
  }
  render() {
    for (const b of $$('#ptabs button')) {
      b.classList.toggle('on', b.dataset.t === this.tab);
      b.classList.toggle('dot', b.dataset.t === 'stars' && this.g.s.pts > 0);
      b.setAttribute('aria-current', b.dataset.t === this.tab ? 'page' : 'false');
    }
    $('#pname').textContent = { gear: 'Gear', stars: 'The star chart', arts: 'Skills', menu: 'Paused' }[this.tab];
    $('#purse').innerHTML = `${glyph('shard')}<b>${brief(this.g.s.shards)}</b>`;
    $('#pbody').className = 'v-' + this.tab;
    this[this.tab]();
  }
  // draw again without losing the place: scrolling and keyboard focus stay where they were
  keep() {
    const box = $('#pbody'),
      top = box.scrollTop,
      y = [...$$('#pbody .scroll')].map((n) => n.scrollTop),
      a = document.activeElement,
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
    if (k && $('#pbody ' + k)) $('#pbody ' + k).focus({ preventScroll: true });
  }
  score(it) {
    const s = this.g.s,
      a = this.g.st,
      b = D.statsOf({ ...s.gear, [it.slot]: it }, s.talents, s.lvl);
    return {
      b,
      d: b.dps / a.dps - 1,
      l: b.life - a.life,
      r: b.armour - a.armour,
      v: (b.dps / a.dps) * Math.sqrt((b.life * (1 + b.armour / 95)) / (a.life * (1 + a.armour / 95))),
    };
  }
  art(it) {
    return it.slot === 'sword' ? `<img alt="" src="${this.g.swordShot(it)}">` : itemArt(it.slot, it.base);
  }
  cell(it, slot, v) {
    if (!it) return `<button class="cell empty" disabled aria-label="Empty ${D.SLOTS[slot]}">${itemArt(slot)}</button>`;
    const up = v > 1.01;
    return `<button class="cell r${it.rarity} ${this.sel === it ? 'sel' : ''} ${up ? 'up' : ''}" style="--c:${D.RARITY[it.rarity].color}" data-id="${it.id}" aria-label="${it.name}, ${D.RARITY[it.rarity].name}${up ? ', better than what you wear' : ''}">${this.art(it)}${it.temper ? `<em>+${it.temper}</em>` : ''}${it.fresh ? '<u></u>' : ''}</button>`;
  }
  // wear whatever improves you, one piece at a time, until nothing does
  best() {
    let n = 0;
    for (; n < 20; n++) {
      let b = null,
        bv = 1.01;
      for (const it of this.g.s.bag) {
        const v = this.score(it).v;
        if (v > bv) {
          bv = v;
          b = it;
        }
      }
      if (!b) break;
      this.g.equip(b, true);
    }
    if (n) sfx('equip');
    return n;
  }
  gear() {
    const g = this.g,
      s = g.s,
      st = g.st,
      worn = Object.values(s.gear);
    if (!s.bag.includes(this.sel) && !worn.includes(this.sel)) this.sel = WIDE.matches ? s.gear.sword : null;
    const val = new Map(s.bag.map((b) => [b, this.score(b).v])),
      junk = s.bag.filter((b) => b.rarity < 2 && val.get(b) <= 1.01),
      ups = s.bag.filter((b) => val.get(b) > 1.01).length,
      side = (l) => l.map((k) => (k in D.SLOTS ? this.cell(s.gear[k], k) : '')).join(''),
      known = ['helm', 'amulet', 'gloves', 'ring', 'sword', 'chest', 'boots'],
      stat = (k, v, n) => `<div>${glyph(k)}<b>${brief(v)}</b><span>${n}</span></div>`,
      bag = [...s.bag].sort((a, b) => (b.fresh || 0) - (a.fresh || 0) || b.rarity - a.rarity || b.il - a.il),
      pad = Math.max(12, Math.ceil(bag.length / 6) * 6) - bag.length;
    $('#pbody').innerHTML =
      `<div class="scroll wear"><div class="doll"><div id="shot"></div><div class="col">${side(known.slice(0, 4))}</div><div class="col">${side([...known.slice(4), ...Object.keys(D.SLOTS).filter((k) => !known.includes(k))])}</div></div>` +
      `<div class="sum">${stat('dps', st.dps, 'damage/s')}${stat('life', st.life, 'life')}${stat('arm', st.armour, 'armour')}</div></div>` +
      `<div class="scroll hold"><div class="cap"><span>Bag <b>${s.bag.length}</b> / 30</span><button id="best" ${ups ? '' : 'disabled'}>Wear best</button><button id="junk" ${junk.length ? '' : 'disabled'}>Scrap ${junk.length || 'none'}</button></div><div class="bag">${bag.map((b) => this.cell(b, b.slot, val.get(b))).join('')}${'<i class="cell"></i>'.repeat(pad)}</div>${bag.length ? '' : '<p class="note">Nothing in the bag. The islands are full of people with better things than you.</p>'}</div>` +
      `<aside id="card" class="scroll">${this.card(this.sel)}</aside>`;
    {
      const box = $('#shot'),
        k = worn.map((q) => q.slot + q.base + '_' + q.rarity).join(),
        w = Math.max(120, box.clientWidth),
        h = Math.max(120, box.clientHeight);
      if (this.shotK !== k + w + h) {
        this.shotK = k + w + h;
        this.shot = g.heroShot(w, h);
      }
      box.append(this.shot);
    }
    for (const b of $$('.cell[data-id]'))
      b.onclick = () => {
        const it = [...s.bag, ...Object.values(s.gear)].find((q) => q.id === +b.dataset.id);
        this.sel = it === this.sel && !WIDE.matches ? null : it;
        sfx('ui');
        this.keep();
      };
    const on = (id, f) => {
      const b = $(id);
      if (b)
        b.onclick = () => {
          f();
          this.keep();
        };
    };
    on('#best', () => {
      const n = this.best();
      this.toast(n === 1 ? 'One piece changed' : `${n} pieces changed`);
      this.sel = null;
    });
    on('#junk', () => this.toast(`${junk.length} scrapped for ${g.scrap(junk)} Dusk shards`));
    on('#eq', () => g.equip(this.sel));
    on('#sc', () => {
      this.toast(`+${g.scrap([this.sel])} Dusk shards`);
      this.sel = null;
    });
    on('#tm', () => g.temper(this.sel));
    on('#sx', () => (this.sel = null));
  }
  card(it) {
    if (!it) return '';
    const g = this.g,
      old = g.s.gear[it.slot],
      worn = old === it,
      m = D.temperMul(it),
      m0 = old ? D.temperMul(old) : 1,
      c = D.temperCost(it),
      r = D.RARITY[it.rarity],
      f = worn ? null : this.score(it),
      myth = it.myth && D.MYTHICS.find((q) => q.id === it.myth),
      delta = (v, n, pct) => {
        const z = Math.abs(v) < (pct ? 0.005 : 1);
        return `<div class="${z ? '' : v > 0 ? 'good' : 'bad'}"><b>${z ? '=' : (v > 0 ? '+' : '−') + (pct ? pc(Math.abs(v)) : brief(Math.abs(v)))}</b>${n}</div>`;
      },
      diff = (v, pct) =>
        worn || !v || Math.abs(v) < (pct ? 0.005 : 0.5)
          ? ''
          : `<i class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '▲' : '▼'}${pct ? pc(Math.abs(v)) : Math.round(Math.abs(v))}</i>`,
      avg = (q, k) => (q?.dmg ? ((q.dmg[0] + q.dmg[1]) / 2) * k : 0),
      name = (k) => D.STAT[k] || [k, 0],
      rows = [];
    if (it.dmg) rows.push([`${Math.round(it.dmg[0] * m)} to ${Math.round(it.dmg[1] * m)} sword damage`, diff(avg(it, m) - avg(old, m0))]);
    if (it.arm) rows.push([`${Math.round(it.arm * m)} armour`, diff(it.arm * m - (old?.arm || 0) * m0)]);
    for (const [k, v] of Object.entries(it.st)) rows.push([`+${name(k)[1] ? pc(v) : v} ${name(k)[0]}`, diff(v - (old?.st[k] || 0), name(k)[1])]);
    const lost = worn || !old ? [] : Object.entries(old.st).filter(([k]) => !(k in it.st));
    // sets are optional: { name, pieces: [[count, text]] } or anything close to it
    const set = it.set && D.SETS && (Array.isArray(D.SETS) ? D.SETS.find((q) => q.id === it.set) : D.SETS[it.set]);
    return `<div class="card r${it.rarity}" style="--c:${r.color}"><div class="hd"><span class="pic">${this.art(it)}</span><div><h3>${it.name}${it.temper ? ' +' + it.temper : ''}</h3><div class="sub">${r.name} ${D.SLOTS[it.slot].toLowerCase()}, item level ${it.il}${worn ? ', equipped' : ''}</div></div><button id="sx" aria-label="Put away">×</button></div>${
      f ? `<div class="vs">${delta(f.d, 'damage', 1)}${delta(f.l, 'life')}${delta(f.r, 'armour')}</div>` : ''
    }<ul>${rows.map(([a, b]) => `<li>${a} ${b}</li>`).join('')}${lost.map(([k, v]) => `<li class="lost">Loses ${name(k)[1] ? pc(v) : v} ${name(k)[0]}</li>`).join('')}</ul>${myth ? `<p class="myth">${myth.text}</p>` : ''}${set ? `<p class="myth">${set.name}</p>` : ''}<div class="acts">${
      worn ? '' : '<button id="eq" class="main">Equip</button>'
    }${it.temper >= 6 || (!it.dmg && !it.arm) ? '' : `<button id="tm" ${g.s.shards < c ? 'disabled' : ''} aria-label="Temper, 8% stronger, costs ${c} shards">Temper <small>${glyph('shard')}${c}</small></button>`}${worn ? '' : `<button id="sc" aria-label="Scrap for ${D.scrapValue(it)} shards">Scrap <small>${glyph('shard')}+${D.scrapValue(it)}</small></button>`}</div></div>`;
  }

  /* ---------- the star chart ---------- */
  near() {
    // links run both ways, whichever star names them
    if (this.web) return this.web;
    const w = (this.web = {});
    for (const k in D.TALENTS) w[k] ??= [];
    for (const [k, n] of Object.entries(D.TALENTS))
      for (const q of n.to) {
        w[k].push(q);
        w[q].push(k);
      }
    return w;
  }
  stars() {
    const s = this.g.s,
      T0 = D.TALENTS,
      web = this.near(),
      can = (k) => !s.talents[k] && s.pts > 0 && web[k].some((q) => s.talents[q]);
    if (!T0[this.star]) this.star = Object.keys(T0).find(can) || 'root';
    const t = T0[this.star],
      kind = t.key ? 'Keystone' : t.big ? 'Bright star' : 'Star',
      why = s.talents[this.star] ? 'Charted' : can(this.star) ? '' : s.pts < 1 ? 'No stars left to spend' : 'Chart a star next to it first';
    $('#pbody').innerHTML =
      `<div class="sky"><svg id="chart" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Star chart"></svg><div class="pts"><b>${s.pts}</b> to chart</div><button id="fit" aria-label="Show the whole chart" hidden>Whole sky</button></div>` +
      `<aside class="card star ${t.key ? 'key' : ''}"><div class="sub">${kind}${why ? ' · ' + why : ''}</div><h3>${t.name}</h3><p>${t.text}</p><div class="acts"><button id="tk" class="main" ${can(this.star) ? '' : 'disabled'}>Chart this star</button><button id="rs" ${Object.keys(s.talents).length > 1 ? '' : 'disabled'}>Reset all</button></div></aside>`;
    this.chart(can);
    $('#tk').onclick = () => {
      if (!can(this.star)) return;
      s.talents[this.star] = 1;
      s.pts--;
      this.lit = this.star;
      this.g.stats();
      sfx('loot', 2);
      this.g.save();
      this.keep();
    };
    $('#rs').onclick = (e) => {
      if (!e.currentTarget.dataset.sure) {
        e.currentTarget.dataset.sure = 1;
        e.currentTarget.textContent = 'Really?';
        return;
      }
      s.pts += Object.keys(s.talents).length - 1;
      s.talents = { root: 1 };
      this.g.stats();
      sfx('ui');
      this.g.save();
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
    const u = Math.min(W / (x1 - x0 + 12), H / (y1 - y0 + 19)),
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
      sky += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.13 + (i % 5) * 0.06)}" fill="${i % 7 ? '#cdbcff' : '#ffe6b0'}" opacity="${0.25 + (i % 6) * 0.1}" ${i % 9 ? '' : `class="tw" style="animation-delay:${-(i % 11) * 0.6}s"`}/>`;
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
      sky += `<line x1="${f(R.x + Math.sin(a) * 14)}" y1="${f(R.y + Math.cos(a) * 14)}" x2="${f(R.x + Math.sin(a) * 56)}" y2="${f(R.y + Math.cos(a) * 56)}" stroke="#b9a5ff" stroke-opacity=".12" stroke-width=".2"/>`;
    }
    for (const [k, n] of Object.entries(T0))
      for (const q of n.to) {
        const m = T0[q],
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
    const star = (x, y, r, w, n = 4) => {
      let d = '';
      for (let i = 0; i < n * 2; i++) {
        const a = (i * Math.PI) / n,
          q = i % 2 ? r * w : r;
        d += (i ? 'L' : 'M') + f(x + Math.sin(a) * q) + ' ' + f(y - Math.cos(a) * q);
      }
      return d + 'Z';
    };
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
        big = n.key ? 4.1 : n.big || k === 'root' ? 3.4 : 2.5;
      nodes +=
        `<g data-k="${k}" role="button" tabindex="0" aria-label="${n.name}. ${n.text}" class="${on ? 'on' : ok ? 'ok' : ''} ${k === this.lit ? 'lit' : ''} ${k === this.star ? 'sel' : ''}"><circle cx="${n.x}" cy="${n.y}" r="5.200" fill="transparent"/>` +
        (on || ok ? `<circle class="halo" cx="${n.x}" cy="${n.y}" r="${big * 2.1}" fill="url(#${on ? 'gOn' : 'gOk'})"/>` : '') +
        (n.key
          ? `<circle class="o" cx="${n.x}" cy="${n.y}" r="4.700"/><path class="o" d="${star(n.x, n.y, 6, 0.82, 8)}"/>`
          : n.big || k === 'root'
            ? `<circle class="o" cx="${n.x}" cy="${n.y}" r="3.700"/>`
            : '') +
        `<path class="s" d="${star(n.x, n.y, big, 0.34)}"/><path class="s in" d="${star(n.x, n.y, big * 0.55, 0.4, 4)}" transform="rotate(45 ${n.x} ${n.y})"/>` +
        (k === this.star ? `<circle class="pick" cx="${n.x}" cy="${n.y}" r="${n.key ? 7 : 5.2}"/>` : '') +
        (tags[k] || '') +
        `</g>`;
    }
    this.lit = null;
    box.innerHTML = `<defs><radialGradient id="gOn"><stop stop-color="#ffe9b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><radialGradient id="gOk"><stop stop-color="#ff9dbb" stop-opacity=".7"/><stop offset="1" stop-color="#ff6f9c" stop-opacity="0"/></radialGradient><radialGradient id="neb"><stop stop-color="#6a3fd0" stop-opacity=".55"/><stop offset="1" stop-color="#6a3fd0" stop-opacity="0"/></radialGradient><radialGradient id="neb2"><stop stop-color="#c03f8a" stop-opacity=".32"/><stop offset="1" stop-color="#c03f8a" stop-opacity="0"/></radialGradient></defs><ellipse cx="${R.x}" cy="${R.y - 6}" rx="62" ry="46" fill="url(#neb)"/><ellipse cx="22" cy="76" rx="46" ry="26" fill="url(#neb2)"/><ellipse cx="82" cy="20" rx="42" ry="28" fill="url(#neb2)"/>${sky}<g class="links">${lines}</g>${nodes}`;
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
      V.x -= dx / u / V.k / P.size;
      V.y -= dy / u / V.k / P.size;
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
        q = u * V.k,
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
      avg = ((st.min + st.max) / 2) * (1 + st.inc),
      id = (this.skill ??= D.ORDER[0]),
      k = D.SKILLS[id],
      off = s.lvl < k.lvl,
      hit = k.mult ? Math.round(avg * k.mult * (1 + (st['s_' + id] || 0))) : 0,
      fact = (v, n) => `<div><b>${v}</b>${n}</div>`;
    $('#pbody').innerHTML =
      `<div class="pick">${D.ORDER.map((q) => {
        const z = D.SKILLS[q],
          lk = s.lvl < z.lvl;
        return `<button data-k="${q}" class="${q === id ? 'on' : ''} ${lk ? 'off' : ''}" aria-label="${z.name}"><span class="art">${skillArt(q)}</span><span class="nm">${lk ? 'Level ' + z.lvl : z.name}</span>${s.mods[q] ? '<i></i>' : ''}</button>`;
      }).join('')}</div>` +
      `<div class="scroll book ${off ? 'off' : ''}"><div class="face"><span class="art">${skillArt(id)}</span><div><h3>${k.name}</h3><p>${off ? `Unlocks at level ${k.lvl}. ` : ''}${k.text}</p></div></div>` +
      `<div class="facts">${hit ? fact(brief(hit), 'damage') : ''}${fact(k.cost || 'Free', k.cost ? `Umbra${k.hold ? ' a second' : ''}` : 'no Umbra')}${k.cd > 1 ? fact((k.cd * (1 - st.cdr)).toFixed(1) + 's', 'cooldown') : fact(k.hold ? 'Hold' : 'None', k.hold ? 'to keep going' : 'no cooldown')}</div>` +
      `<h4>${off ? 'What it can become' : 'Shape it one way'}</h4><div class="mods">${k.mods.map((m) => `<button data-k="${id + m.id}" data-s="${id}" data-m="${m.id}" class="${s.mods[id] === m.id ? 'on' : ''}" aria-pressed="${s.mods[id] === m.id}" ${off ? 'disabled' : ''}><b>${m.name}</b><span>${m.text}</span><em>${s.mods[id] === m.id ? 'Chosen' : 'Choose'}</em></button>`).join('')}</div></div>`;
    for (const b of $$('.pick button'))
      b.onclick = () => {
        this.skill = b.dataset.k;
        sfx('ui');
        this.keep();
      };
    for (const b of $$('.mods button'))
      b.onclick = () => {
        const { s: i, m } = b.dataset;
        s.mods[i] = s.mods[i] === m ? null : m;
        if (i === 'leap' && this.g.p) this.g.p.leaps = 1;
        sfx('ui');
        this.g.save();
        this.keep();
      };
  }

  /* ---------- pause ---------- */
  menu() {
    const t = this.i.touch,
      on = isOn(),
      pic = this.g.fixed ? this.g.quality : 'auto';
    $('#pbody').innerHTML =
      `<div class="scroll menu"><button id="back" class="main">Back to the fight</button><h4>Picture</h4><div class="seg" id="pic">${[
        ['auto', 'Auto'],
        [2, 'High'],
        [1, 'Balanced'],
        [0, 'Light'],
      ]
        .map(([k, n]) => `<button data-p="${k}" class="${pic === k ? 'on' : ''}" aria-pressed="${pic === k}">${n}</button>`)
        .join(
          '',
        )}</div><h4>Sound</h4><div class="seg" id="snd"><button data-v="1" class="${on ? 'on' : ''}" aria-pressed="${on}">On</button><button data-v="" class="${on ? '' : 'on'}" aria-pressed="${!on}">Off</button></div><h4>How to fight</h4><dl>${(t
        ? [
            ['Move', 'Drag anywhere on the open screen'],
            ['Attack', 'Hold the big sword. It aims for you'],
            ['Whirlwind', 'Hold to keep spinning'],
            ['Umbra', 'Swings fill the ring around your sword. Skills spend it'],
            ['Coral red', 'Always means move'],
          ]
        : [
            ['W A S D', 'Move'],
            ['Mouse', 'Aim. Hold left to attack, right to whirl'],
            ['Q E R F C X', 'Skills'],
            ['Space', 'Dodge'],
            ['V', 'Drink Duskwater'],
            ['I T K', 'Gear, stars, skills'],
            ['Coral red', 'Always means move'],
          ]
      )
        .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
        .join('')}</dl><div class="foot"><span>Progress is saved in this browser only.</span><button id="wipe">Start over</button></div></div>`;
    $('#back').onclick = () => this.close();
    for (const b of $$('#snd button'))
      b.onclick = () => {
        setOn(!!b.dataset.v);
        this.keep();
      };
    for (const b of $$('#pic button'))
      b.onclick = () => {
        const v = b.dataset.p;
        this.g.picture(v === 'auto' ? v : +v);
        this.shotK = '';
        this.keep();
      };
    $('#wipe').onclick = (e) => {
      if (e.target.dataset.sure) {
        this.g.wipe();
        this.close();
        this.g.depart();
      } else {
        e.target.dataset.sure = 1;
        e.target.textContent = 'Tap again to erase everything';
      }
    };
  }

  /* ---------- the voyage ---------- */
  voyage() {
    const g = this.g,
      L = g.voyages(),
      realm = D.realmAt && D.REALMS ? D.REALMS[D.realmAt(g.s.tier + 1)] : null;
    this.drop();
    g.paused = true;
    g.atShip = false;
    $('#voyage').hidden = false;
    $('#voyage > p').textContent = realm ? realm.story : 'Every island is stronger than the last. Harsher omens hide better loot.';
    $('#isles').innerHTML =
      `<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="tall" d="M50 -4C44 6 26 6 23 17S78 32 77 50S30 66 23 84"/><path class="wide" d="M-2 44C6 36 9 25 17 25S40 33 50 23S74 14 83 23"/></svg>` +
      L.map((v, i) => {
        const loot = v.omens.reduce((a, o) => a * (D.OMENS.find((q) => q.id === o)?.loot || 1), 1);
        return `<button data-i="${i}"><span class="isle">${isleArt(D.PALETTES[v.pal], i)}</span><span class="tx"><h3>${v.name}</h3><span class="tier">Tier ${v.tier + 1}<em>+${Math.round((loot - 1) * 100)}% loot</em></span>${v.omens
          .map((o) => {
            const q = D.OMENS.find((z) => z.id === o);
            return q ? `<span class="omen">${omenArt(o)}<span><b>${q.name}</b> ${q.text}</span></span>` : '';
          })
          .join('')}</span></button>`;
      }).join('');
    for (const b of $$('#isles button'))
      b.onclick = () => {
        $('#voyage').hidden = true;
        g.paused = false;
        g.depart(L[+b.dataset.i]);
      };
  }
}
