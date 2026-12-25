// HUD, panels, floating numbers and every kind of input.
import { T, clamp } from './gfx.js';
import * as D from './data.js';
import { sfx, setOn, isOn, start as audioStart } from './audio.js';
const $ = (s) => document.querySelector(s),
  pc = (v) => Math.round(v * 100) + '%';
const svg = (p, x = '') => `<svg viewBox="0 0 24 24" ${x}>${p}</svg>`;
export const ICON = {
  attack: '<path d="M20 3l-1 5-9 9-3-3 9-9zM5 13l6 6M7 17l-4 4"/>',
  dodge: '<path d="M4 17c3 2 7 1 9-2s1-7-2-8M8 4l3 3-3 3M15 19h5M17 15h4"/>',
  flask: '<path d="M10 3h4M11 3v5L6 17a3 3 0 003 4h6a3 3 0 003-4l-5-9V3M8 15h8"/>',
  fissure: '<path d="M12 2v7M9 4h6M12 9l-3 5 4 2-3 6M5 13l3 3M19 13l-4 3M3 20l4-1M21 20l-5-1"/>',
  whirl: '<path d="M12 12a2 2 0 102 2M12 8a5.500 5.500 0 105.500 5.500M12 4a9 9 0 109 9M12 4l4-2M12 4l3 3"/>',
  leap: '<path d="M4 20C5 9 11 4 18 6M18 6l-5-2M18 6l-3 4M9 21h11M12 17l2 4M18 16l-1 5"/>',
  chain: '<path d="M3 9a3 3 0 013-3h2a3 3 0 010 6H6a3 3 0 01-3-3zM9 9h6M14 9a3 3 0 013-3h1c3 0 3 5 3 7a4 4 0 01-7 2M14 15l-1 3M14 15l3 1"/>',
  roar: '<path d="M4 9v6l5 1 6 4V4L9 8zM18 9c1 2 1 4 0 6M20.500 6.500c2 3 2 8 0 11"/>',
  night: '<path d="M12 22l-2-5V6l2-4 2 4v11zM7 6h10M3 12l2 1M21 12l-2 1M4 19l3-1M20 19l-3-1"/>',
  gear: '<path d="M6 8h12l1.500 13h-15zM9 8V6a3 3 0 016 0v2M9 13h6"/>',
  stars:
    '<path d="M12 3l1.500 4L18 8l-4 2-1 5-2-5-5-2 4.500-1zM5 16l.7 2 2 .5-2 .7L5 21l-.7-1.800-2-.7 2-.5zM18 15l1 2.500 2.500.7-2.500.8L18 21l-.8-2-2.500-.8 2.500-.7z"/>',
  arts: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sword: '<path d="M20 3l-1 5-9 9-3-3 9-9zM5 13l6 6M7 17l-4 4"/>',
  helm: '<path d="M5 20v-8a7 7 0 0114 0v8h-4v-6H9v6zM5 9L3 4M19 9l2-5M12 5v5"/>',
  chest: '<path d="M8 3L4 6l2 5v9h12v-9l2-5-4-3c-1 3-7 3-8 0zM12 9v11M7 14h10"/>',
  gloves: '<path d="M7 21v-6l-3-4 2-1 2 2V4h2.500v6V3H13v7V4h2.500v7V6H18v9l-1 6zM7 18h10"/>',
  boots: '<path d="M8 3h7v11l5 3v4H7zM8 7h7M7 17h7"/>',
  amulet: '<path d="M5 3c0 7 3 10 7 11 4-1 7-4 7-11M12 14l3 3-3 5-3-5z"/>',
  ring: '<path d="M12 9a6 6 0 110 12 6 6 0 010-12zM9 4h6l2 2.500L12 9 7 6.500z"/>',
};
const TOUCH = {
  attack: [62, 66, 86],
  dodge: [152, 46, 58],
  fissure: [140, 116, 58],
  whirl: [78, 152, 58],
  leap: [214, 72, 52],
  chain: [198, 136, 52],
  roar: [143, 185, 52],
  night: [79, 214, 52],
  flask: [32, 182, 48],
};
const KEYS = { dodge: 'Space', flask: 'V' };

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
    this.lagEl = $('#bars .lag');
    this.over = $('#over');
    this.cx = this.over.getContext('2d');
    this.v = new T.Vector3();
    document.querySelectorAll('#tabs button').forEach((b) => {
      b.innerHTML = svg(ICON[b.dataset.open]);
      b.onclick = () => this.open(b.dataset.open);
    });
    $('#lvl').onclick = () => this.open('stars');
    this.btn = {};
    const box = $('#skills');
    for (const id of ['attack', 'fissure', 'whirl', 'leap', 'chain', 'roar', 'night', 'dodge', 'flask']) {
      const b = document.createElement('button');
      b.className = 't-' + id;
      b.setAttribute('aria-label', D.SKILLS[id]?.name || { attack: 'Attack', dodge: 'Dodge', flask: 'Drink Duskwater' }[id]);
      b.innerHTML =
        svg(ICON[id]) +
        `<em class="${id === 'flask' ? '' : 'key'}">${id === 'attack' ? '' : D.SKILLS[id]?.key || KEYS[id]}</em>${D.SKILLS[id] ? '<b></b>' : ''}`;
      const [x, y, s] = TOUCH[id];
      b.style.cssText = `--x:${x};--y:${y};--s:${s}`;
      box.append(b);
      this.btn[id] = b;
      this.bindBtn(b, id);
    }
    $('#close').onclick = () => this.close();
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
    addEventListener('resize', () => {
      game.resize();
      this.size();
      this.shotK = '';
    });
  }
  size() {
    const d = (this.d = Math.min(devicePixelRatio || 1, 2));
    this.over.width = innerWidth * d;
    this.over.height = innerHeight * d;
  }
  setTouch(t) {
    this.i.touch = t;
    document.body.classList.toggle('touch', t);
  }

  /* ---------- input ---------- */
  down(id) {
    const g = this.g;
    audioStart();
    if (id === 'attack') this.i.attack = true;
    else if (id === 'whirl') {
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
  flashEl(el, html, ms, key) {
    el.innerHTML = html;
    el.classList.add('show');
    clearTimeout(this[key]);
    this[key] = setTimeout(() => el.classList.remove('show'), ms);
  }
  banner(a, b) {
    const el = $('#banner');
    el.children[0].textContent = a;
    el.children[1].textContent = b;
    el.classList.add('show');
    clearTimeout(this.bT);
    this.bT = setTimeout(() => el.classList.remove('show'), 3600);
  }
  say(t) {
    $('#banner').classList.remove('show');
    this.flashEl($('#say'), `<span>“${t}”</span>`, 3600, 'sT');
  }
  toast(t, ms = 1900) {
    this.flashEl($('#toast'), `<span>${t}</span>`, ms, 'tT');
  }
  level(l, k) {
    this.toast(k ? `Level ${l}. ${D.SKILLS[k].name} is yours` : `Level ${l}. New star to chart`, 2800);
  }
  got(it, worn) {
    const d = document.createElement('div');
    d.textContent = it.name + (worn ? ', equipped' : '');
    d.style.color = D.colorOf(it);
    const b = $('#got');
    b.append(d);
    while (b.children.length > 4) b.firstChild.remove();
    setTimeout(() => d.remove(), 2600);
  }
  hurt() {
    $('#banner').classList.remove('show');
    const h = $('#hurt');
    h.style.transition = 'none';
    h.style.opacity = 0.65;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        h.style.transition = '';
        h.style.opacity = 0;
      }),
    );
  }
  flash() {
    const h = $('#flash');
    h.style.transition = 'none';
    h.style.opacity = 0.85;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        h.style.transition = '';
        h.style.opacity = 0;
      }),
    );
  }
  deny(id, why) {
    const b = this.btn[id];
    b.classList.remove('no');
    void b.offsetWidth;
    b.classList.add('no');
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
  hud() {
    const g = this.g,
      p = g.p,
      s = g.s,
      st = g.st;
    if (!p) return;
    const set = (k, v, f) => {
        if (this[k] !== v) {
          this[k] = v;
          f(v);
        }
      },
      q = (this.barEls ??= document.querySelectorAll('#bars i.v')),
      sc = (v) => `scaleX(${v})`;
    set('_h', Math.round(p.hp) + '/' + st.life, (v) => {
      q[0].style.transform = this.lagEl.style.transform = sc(clamp(p.hp / st.life, 0, 1));
      $('#bars b').textContent = v.replace('/', ' / ');
    });
    set('_u', Math.round(p.um), (v) => {
      q[1].style.transform = sc(v / 100);
    });
    set('_x', Math.round((s.xp / D.xpFor(s.lvl)) * 200), (v) => {
      q[2].style.transform = sc(v / 200);
    });
    set('_l', s.lvl, (v) => {
      $('#lvl').textContent = v;
    });
    set('_p', s.pts > 0, (v) => {
      $('#lvl').classList.toggle('pts', v);
      document.querySelector('[data-open=stars]').classList.toggle('dot', v);
    });
    set(
      '_f',
      s.bag.some((b) => b.fresh),
      (v) => document.querySelector('[data-open=gear]').classList.toggle('dot', v),
    );
    for (const id of D.ORDER) {
      const b = this.btn[id],
        k = D.SKILLS[id],
        lock = s.lvl < k.lvl,
        two = id === 'leap' && s.mods.leap === 'twice',
        max = (two ? k.cd * (1 - st.cdr) : g.cdOf(id)) || 1,
        cd = lock ? 0 : two ? (p.leaps < 1 ? 1 - p.leapT / max : 0) : clamp((p.cds[id] || 0) / max, 0, 1);
      set('cd' + id, Math.round(cd * 60), (v) => {
        b.style.setProperty('--cd', v / 60);
        if (!v && this['was' + id]) {
          b.classList.remove('rdy');
          void b.offsetWidth;
          b.classList.add('rdy');
          sfx('ready');
        }
        this['was' + id] = v > 0;
      });
      set('n' + id, cd > 0 && max > 1 ? Math.ceil(cd * max) : '', (v) => {
        b.querySelector('b').textContent = v;
      });
      set('st' + id, lock ? 'lock' : !g.canPay(id) ? 'dry' : '', (v) => {
        b.classList.toggle('lock', v === 'lock');
        b.classList.toggle('dry', v === 'dry');
      });
    }
    set('_d', p.dodges < 1, (v) => this.btn.dodge.style.setProperty('--cd', v ? 1 : 0));
    set('_k', p.flasks, (v) => {
      this.btn.flask.querySelector('em').textContent = v;
      this.btn.flask.classList.toggle('dry', !v);
    });
    set('_b', !!g.boss, (v) => {
      $('#boss').hidden = !v;
      if (v) $('#boss span').textContent = g.boss.name;
    });
    if (g.boss)
      set('_bh', Math.ceil((g.boss.hp / g.boss.max) * 400), (v) => {
        $('#boss i.v').style.transform = $('#boss i.lag').style.transform = sc(Math.max(0, v / 400));
      });
    set('_s', !!g.atShip, (v) => {
      $('#sail').hidden = !v;
    });
  }
  draw() {
    const c = this.cx,
      g = this.g,
      d = this.d,
      W = innerWidth,
      H = innerHeight,
      v = this.v;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, W, H);
    if (g.mode === 'title' || !g.p || g.cine) return;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    const P = (x, y, z) => {
      v.set(x, y, z).project(g.cam);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    };
    for (const e of g.foes) {
      if (e.dead || e.kind === 'boss' || (e.hp >= e.max && !e.elite && !(e.shield > 0)) || !e.m.root.visible) continue;
      const [x, y] = P(e.x, e.m.h * (e.elite ? 1.35 : 1) + 0.25, e.z);
      if (x < -60 || x > W + 60 || y < 0 || y > H) continue;
      const w = e.elite ? 92 : 42,
        h = e.elite ? 7 : 5;
      c.fillStyle = '#1c1238d0';
      c.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
      c.fillStyle = e.elite ? '#ff8a3a' : '#e8486c';
      c.fillRect(x - w / 2, y, w * clamp(e.hp / e.max, 0, 1), h);
      if (e.shield > 0) {
        c.fillStyle = '#ffe9a0';
        c.fillRect(x - w / 2, y - 4, w * clamp(e.shield / (e.max * 0.35), 0, 1), 3);
      }
      if (e.elite) {
        c.font = "700 14px 'Gowun Batang',serif";
        c.lineWidth = 4;
        c.strokeStyle = '#fff6';
        c.strokeStyle = '#fffffff0';
        const t = e.elite.name + ' ' + e.name;
        c.strokeText(t, x, y - 8);
        c.fillStyle = '#7a2a14';
        c.fillText(t, x, y - 8);
      }
    }
    const used = [];
    for (const l of [...g.loot].sort((a, b) => (b.it.rarity || 0) - (a.it.rarity || 0))) {
      if (l.it.coin || l.sift || !l.down) continue;
      let [x, y] = P(l.x, 1, l.z);
      if (x < 0 || x > W || y < 0 || y > H) continue;
      c.font = "14px 'Gowun Dodum',sans-serif";
      const w = c.measureText(l.it.name).width + 16;
      for (let k = 0; k < 6 && used.some((u) => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 22); k++) y -= 23;
      used.push([x, y, w]);
      c.fillStyle = '#1c1238d8';
      c.beginPath();
      c.roundRect(x - w / 2, y - 15, w, 21, 6);
      c.fill();
      c.fillStyle = D.colorOf(l.it);
      c.fillText(l.it.name, x, y);
    }
    for (const n of g.nums) {
      const [x, y] = P(n.x, n.y, n.z),
        k = n.t / 0.85,
        big = n.kind === 'crit',
        s = (big ? 30 : n.kind === 'dot' ? 16 : n.kind === 'hurt' ? 22 : 20) * (1 + Math.max(0, 0.12 - n.t) * (big ? 7 : 4));
      c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      c.font = `700 ${s}px 'Gowun Batang',Georgia,serif`;
      c.lineWidth = 5;
      const [a, b] = { crit: ['#ffe45c', '#5a1c9a'], hurt: ['#ff4560', '#fff'], heal: ['#1c9a6a', '#fff'], dot: ['#e0ccff', '#3a1c7a'] }[n.kind] || [
        '#fff',
        '#2a1546',
      ];
      c.strokeStyle = b;
      c.strokeText(n.txt, x, y - k * 34);
      c.fillStyle = a;
      c.fillText(n.txt, x, y - k * 34);
    }
    c.globalAlpha = 1;
  }

  /* ---------- panels ---------- */
  open(tab) {
    const g = this.g;
    if (g.mode !== 'play') return;
    audioStart();
    sfx('ui');
    this.drop();
    g.paused = true;
    this.tab = tab;
    $('#panel').hidden = false;
    $('#ptabs').innerHTML = [
      ['gear', 'Gear'],
      ['stars', 'Stars'],
      ['arts', 'Skills'],
      ['menu', 'Menu'],
    ]
      .map(([k, n]) => `<button data-t="${k}">${n}</button>`)
      .join('');
    document.querySelectorAll('#ptabs button').forEach((b) => {
      b.onclick = () => {
        this.tab = b.dataset.t;
        sfx('ui');
        this.render();
        $('#pbody').scrollTop = 0;
      };
    });
    if (tab === 'gear' && !this.g.s.bag.includes(this.sel)) this.sel = g.s.bag.find((b) => b.fresh) || g.s.gear.sword;
    this.render();
  }
  close() {
    $('#panel').hidden = true;
    this.g.paused = false;
    for (const b of this.g.s.bag) delete b.fresh;
    this.g.save();
  }
  render() {
    document.querySelectorAll('#ptabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === this.tab));
    this[this.tab]();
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
      v: this.g.worth(it),
    };
  }
  cell(it, slot) {
    if (!it) return `<button class="cell" disabled aria-label="Empty ${D.SLOTS[slot]}">${svg(ICON[slot])}</button>`;
    const worn = this.g.s.gear[it.slot] === it;
    return `<button class="cell ${this.sel === it ? 'sel' : ''} ${it.fresh ? 'fresh' : ''} ${!worn && this.score(it).v > 1.01 ? 'up' : ''}" style="--c:${D.colorOf(it)}" data-id="${it.id}" aria-label="${it.name}">${it.slot === 'sword' ? `<img alt="" src="${this.g.swordShot(it)}">` : svg(ICON[it.slot])}</button>`;
  }
  gear() {
    const g = this.g,
      s = g.s,
      st = g.st;
    if (!s.bag.includes(this.sel) && !Object.values(s.gear).includes(this.sel)) this.sel = s.gear.sword;
    const junk = g.weaker(2);
    $('#pbody').innerHTML =
      `<div class="gear"><div><div class="hero" id="shot"></div><div class="sum"><div><b>${Math.round(st.dps)}</b>Damage/s</div><div><b>${st.life}</b>Life</div><div><b>${st.armour}</b>Armour</div><div><b>${s.shards}</b>Dusk shards</div></div><div class="slots">${Object.keys(
        D.SLOTS,
      )
        .map((k) => this.cell(s.gear[k], k))
        .join(
          '',
        )}</div><div class="cap"><span>Bag ${s.bag.length} / 30</span><button id="sift">On pick-up break down: ${['nothing', 'common', 'up to enchanted', 'up to rare'][s.sift]}</button><button id="junk" ${junk.length ? '' : 'disabled'}>${junk.length ? `Break down ${junk.length} weaker` : 'Nothing to break down'}</button></div><div class="bag">${s.bag.map((b) => this.cell(b)).join('')}</div></div><div id="card">${this.card(this.sel)}</div></div>`;
    {
      const k = s.gear.sword ? D.swordLook(s.gear.sword) + '_' + s.gear.sword.rarity : '',
        w = $('#shot').clientWidth;
      if (this.shotK !== k + w) {
        this.shotK = k + w;
        this.shot = g.heroShot(w, 190);
        this.shot.style.cssText = 'position:static;width:100%;height:100%';
      }
      $('#shot').append(this.shot);
    }
    document.querySelectorAll('.cell[data-id]').forEach((b) => {
      b.onclick = () => {
        this.sel = [...s.bag, ...Object.values(s.gear)].find((q) => q.id === +b.dataset.id);
        sfx('ui');
        this.keep();
      };
    });
    $('#sift').onclick = () => {
      g.setSift((s.sift + 1) % 4);
      sfx('ui');
      this.keep();
    };
    $('#junk').onclick = () => {
      this.toast(`+${g.scrap(junk)} Dusk shards`);
      this.keep();
    };
    const on = (id, f) => {
      const b = $(id);
      if (b) b.onclick = f;
    };
    on('#eq', () => {
      g.equip(this.sel);
      this.keep();
    });
    on('#sc', () => {
      this.toast(`+${g.scrap([this.sel])} Dusk shards`);
      this.sel = null;
      this.keep();
    });
    on('#tm', () => {
      g.temper(this.sel);
      this.keep();
    });
  }
  keep() {
    const b = $('#pbody'),
      y = b.scrollTop;
    this.render();
    b.scrollTop = y;
  }
  card(it) {
    if (!it) return '';
    const g = this.g,
      worn = g.s.gear[it.slot] === it,
      c = D.temperCost(it),
      f = worn ? null : this.score(it),
      sg = (v, t, u = '') =>
        Math.abs(v) < (u ? 0.005 : 1)
          ? ''
          : `<span class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${u ? pc(Math.abs(v)) : Math.abs(Math.round(v))} ${t}</span>`;
    return `<div class="card" style="--c:${D.colorOf(it)}"><h3>${it.name}${it.temper ? ' +' + it.temper : ''}</h3><div class="sub">${D.RARITY[it.rarity].name} ${D.SLOTS[it.slot].toLowerCase()}, item level ${it.il}${worn ? ', equipped' : ''}</div>${this.lines(it)}${f ? `<div class="vs">${sg(f.d, 'damage', '%') + sg(f.l, 'life') + sg(f.r, 'armour') || 'About the same as what you wear'}</div>` : ''}<div class="acts">${worn ? '' : '<button id="eq" class="main">Equip</button>'}${!D.canTemper(it) ? '' : `<button id="tm" ${g.s.shards < c ? 'disabled' : ''}>Temper +8% (${c} shards)</button>`}${worn ? '' : `<button id="sc">Break down (+${D.scrapValue(it)})</button>`}</div>${this.forge(it)}</div>`;
  }
  lines(it) {
    const n = it.set ? Object.values(this.g.s.gear).filter((q) => q?.set === it.set).length : 0,
      L = D.itemLines(it, n),
      li = (k) =>
        L.filter((l) => k.includes(l.kind))
          .map((l) => `<li>${l.text}</li>`)
          .join('');
    return `<ul>${li(['base', 'imp', 'affix'])}</ul>${L.filter((l) => l.kind === 'power')
      .map((l) => `<p class="myth">${l.text}</p>`)
      .join('')}${
      it.set
        ? `<p style="color:${D.SET_COLOR};margin:8px 0 2px">${D.setOf(it).name}, ${n} of ${D.setOf(it).pieces.length}</p>${L.filter(
            (l) => l.kind === 'set',
          )
            .map((l) => `<div style="opacity:${l.on ? 1 : 0.55};font-size:15px">${l.text}</div>`)
            .join('')}`
        : ''
    }`;
  }
  // the deeper forge: re-cut one affix, raise to the current level, imprint a learned power
  forge(it) {
    const g = this.g,
      has = (c) => (g.s.shards < c ? 'disabled' : ''),
      cut = D.rerollCost(it),
      keys = Object.keys(it.st).filter((k) => D.canReroll(it, k)),
      up = D.raiseCost(it, g.il()),
      imp = g.imprints(it),
      ic = D.imprintCost(it);
    if (!keys.length && !g.canRaise(it) && !imp.length) return '';
    // one listener for every forge button, whichever card is showing
    this.forgeOn ??=
      document.addEventListener('click', (e) => {
        const b = e.target.closest?.('[data-forge]');
        if (!b || !this.sel) return;
        const [a, v] = b.dataset.forge.split(':');
        if (a === 'cut') g.reroll(this.sel, v);
        if (a === 'up') g.raise(this.sel);
        if (a === 'imp') g.imprint(this.sel, v);
        this.keep();
      }) || 1;
    return `<details ${this.forgeOpen ? 'open' : ''} ontoggle="cirrus.ui.forgeOpen=this.open" style="margin-top:12px"><summary>Forge</summary><div class="acts">${g.canRaise(it) ? `<button data-forge="up" ${has(up)}>Raise to level ${g.il()} (${up} shards)</button>` : ''}${keys.map((k) => `<button data-forge="cut:${k}" ${has(cut)}>Swap “${D.STAT[k][0]}” (${cut})</button>`).join('')}${imp.map((m) => `<button data-forge="imp:${m.id}" ${has(ic)}>Imprint ${m.name} (${ic})</button>`).join('')}</div></details>`;
  }
  stars() {
    const s = this.g.s,
      T0 = D.TALENTS,
      can = (k) => this.g.canChart(k),
      pickd = this.star && T0[this.star] ? this.star : 'c1',
      t = T0[pickd];
    let L = '',
      N = '';
    let bg = '';
    for (let i = 0; i < 70; i++)
      bg += `<circle cx="${(i * 37.7) % 100}" cy="${(i * 61.3) % 96}" r="${0.12 + (i % 4) * 0.07}" fill="#cbb3ff" opacity="${0.25 + (i % 5) * 0.1}"/>`;
    for (const [k, n] of Object.entries(T0)) {
      for (const q of n.to) {
        const m = T0[q],
          on = s.talents[k] && s.talents[q];
        L += `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" stroke="${on ? '#ffe08a' : '#5b4694'}" stroke-width="${on ? 0.8 : 0.4}"/>`;
      }
      const on = s.talents[k],
        ok = can(k),
        r = n.key ? 3.6 : n.big ? 2.9 : k === 'root' ? 3.2 : 2.1,
        pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          q = i % 2 ? r * 0.52 : r * 1.25;
        pts.push((n.x + Math.sin(a) * q).toFixed(2) + ',' + (n.y - Math.cos(a) * q).toFixed(2));
      }
      N += `<g data-k="${k}"><circle cx="${n.x}" cy="${n.y}" r="5.4" fill="transparent"/>${k === pickd ? `<circle cx="${n.x}" cy="${n.y}" r="${r + 1.8}" fill="none" stroke="#fff" stroke-width=".35"/>` : ''}<polygon points="${pts.join(' ')}" fill="${on ? '#ffe08a' : ok ? '#ff9dbb' : '#7a63b8'}"/>${n.big || n.key ? `<text x="${n.x}" y="${n.y + r + 4.2}" ${n.x < 10 ? 'style="text-anchor:start" dx="-4"' : n.x > 90 ? 'style="text-anchor:end" dx="4"' : ''}>${n.name}</text>` : ''}</g>`;
    }
    $('#pbody').innerHTML =
      `<div class="gear"><div class="sky"><svg viewBox="0 0 100 96">${bg}${L}${N}</svg></div><div><div class="card" style="--c:#fff"><h3>${t.name}</h3><div class="sub">${t.key ? 'Keystone star' : t.big ? 'Bright star' : 'Star'}${s.talents[pickd] ? ', charted' : ''}</div><ul><li>${t.text}</li></ul><div class="acts"><button id="tk" class="main" ${can(pickd) ? '' : 'disabled'}>Chart this star</button></div></div><div class="cap"><span>${s.pts} star${s.pts === 1 ? '' : 's'} left to chart</span><button id="rs">Reset all</button></div></div></div>`;
    document.querySelectorAll('.sky g').forEach((b) => {
      b.onclick = () => {
        this.star = b.dataset.k;
        sfx('ui');
        this.keep();
      };
    });
    $('#tk').onclick = () => {
      if (this.g.chart(pickd)) this.keep();
    };
    $('#rs').onclick = () => {
      this.g.resetStars();
      sfx('ui');
      this.keep();
    };
  }
  arts() {
    const s = this.g.s,
      st = this.g.st,
      avg = ((st.min + st.max) / 2) * (1 + st.inc);
    $('#pbody').innerHTML = `<div class="arts">${D.ORDER.map((id) => {
      const k = D.SKILLS[id],
        off = s.lvl < k.lvl;
      return `<div class="art ${off ? 'off' : ''}"><div>${svg(ICON[id])}<div><h3>${k.name}</h3><small>${off ? `Unlocks at level ${k.lvl}` : [k.mult ? `${Math.round(avg * k.mult * (1 + (st['s_' + id] || 0)))} damage` : '', k.cost ? (st.blood ? `${(this.g.costOf(id) * 0.3).toFixed(1)}% life` : `${Math.round(this.g.costOf(id))} Umbra`) + (k.hold ? ' a second' : '') : 'free', this.g.cdOf(id) > 1 ? `${this.g.cdOf(id).toFixed(1)}s cooldown` : ''].filter(Boolean).join(', ')}</small></div></div><p>${k.text}</p><div class="mods">${k.mods.map((m) => `<button data-s="${id}" data-m="${m.id}" class="${s.mods[id] === m.id ? 'on' : ''}" ${off ? 'disabled' : ''}>${m.name}<span>${m.text}</span></button>`).join('')}</div></div>`;
    }).join('')}</div>`;
    document.querySelectorAll('.mods button').forEach((b) => {
      b.onclick = () => {
        const { s: i, m } = b.dataset;
        s.mods[i] = s.mods[i] === m ? null : m;
        if (i === 'leap' && this.g.p) this.g.p.leaps = 1;
        sfx('ui');
        this.g.save();
        this.keep();
      };
    });
  }
  menu() {
    const t = this.i.touch,
      on = isOn(),
      pic = this.g.fixed ? this.g.quality : 'auto';
    $('#pbody').innerHTML = `<div class="menu"><h2>Paused</h2><dl>${(t
      ? [
          ['Move', 'Drag anywhere on the open screen'],
          ['Attack', 'Hold the big sword. It aims for you'],
          ['Whirlwind', 'Hold to keep spinning'],
          ['Coral red', 'Always means move'],
          ['Umbra', 'Swings build it, skills spend it'],
        ]
      : [
          ['WASD', 'Move'],
          ['Mouse', 'Aim. Hold left to attack, right to whirl'],
          ['Q E R F C X', 'Skills'],
          ['Space', 'Dodge'],
          ['V', 'Drink Duskwater'],
          ['I T K', 'Gear, stars, skills'],
          ['Coral red', 'Always means move'],
        ]
    )
      .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
      .join('')}</dl><div class="row" id="pic"><span>Picture</span>${[
      ['auto', 'Auto'],
      [2, 'High'],
      [1, 'Balanced'],
      [0, 'Light'],
    ]
      .map(([k, n]) => `<button data-p="${k}" class="${pic === k ? 'on' : ''}">${n}</button>`)
      .join(
        '',
      )}</div><div class="row"><button id="snd">Sound ${on ? 'on' : 'off'}</button><button id="wipe">Start over</button></div><p style="margin:0;color:var(--soft)">Progress is saved in this browser only.</p></div>`;
    $('#snd').onclick = () => {
      setOn(!on);
      this.render();
    };
    document.querySelectorAll('#pic button').forEach((b) => {
      b.onclick = () => {
        const v = b.dataset.p;
        this.g.picture(v === 'auto' ? v : +v);
        this.shotK = '';
        this.render();
      };
    });
    $('#wipe').onclick = (e) => {
      if (e.target.dataset.sure) {
        this.g.wipe();
        this.g.begin();
        this.close();
      } else {
        e.target.dataset.sure = 1;
        e.target.textContent = 'Tap again to erase everything';
      }
    };
  }
  voyage() {
    const g = this.g,
      L = g.voyages();
    this.drop();
    g.paused = true;
    g.atShip = false;
    $('#voyage').hidden = false;
    const hex = (h) => '#' + h.toString(16).padStart(6, '0');
    $('#isles').innerHTML = L.map((v, i) => {
      const p = D.PALETTES[v.pal],
        loot = v.omens.reduce((a, o) => a * D.OMENS.find((q) => q.id === o).loot, 1);
      return `<button data-i="${i}"><i style="background:linear-gradient(${hex(p.sky[0])},${hex(p.sky[1])} 60%,${hex(p.grass[1])} 61%,${hex(p.grass[0])})"></i><div><h3>${v.name}</h3><span>${v.realmName}, tier ${v.tier + 1}</span>${v.omens
        .map((o) => {
          const q = D.OMENS.find((z) => z.id === o);
          return `<span>${q.name}: ${q.text}</span>`;
        })
        .join('')}<span class="loot">+${Math.round((loot - 1) * 100)}% loot</span></div></button>`;
    }).join('');
    const go = g.goal();
    $('#isles').insertAdjacentHTML(
      'afterbegin',
      `<p style="margin:0">${go.realm.name}. ${go.done ? go.realm.end : `${go.text}: ${go.n} of ${go.need}`}</p>`,
    );
    document.querySelectorAll('#isles button').forEach((b) => {
      b.onclick = () => {
        $('#voyage').hidden = true;
        g.paused = false;
        g.sail(L[+b.dataset.i]);
      };
    });
  }
}
