// HUD, floating numbers, menus and every kind of input. The painted art lives in icons.js.
import { clearActions } from './action_buffer.js';
import { DODGE_TIME } from './skill_rules.js';
import { finishing } from './star_combat.js';
import { canSever, thirdBlow, TimeCue } from './star_cues.js';
import { playFrame } from './framing.js';
import { isResting, restingView, saveView, tiltBy, twoFingers, zoomBy } from './camera_view.js';
import { placeLoot } from './loot_labels.js';
import { championCrest, drawChampions, numberRow, repaintChampions, warmChampions } from './champion_plates.js';
import { brief, hitText, showNumber, HIT_GLYPHS, numericHit } from './comfort.js';
import { pausePanel, saveNote } from './pause_panel.js';
import { openingRetryHint, routeStatus } from './mission_status.js';
import { saveWarnings } from './save_store.js';
import { AUTO_SLAM, GLEAM } from './combat_timing.js';
import { firmament } from './firmament.js';
import { skillPanel } from './skill_panel.js';
import { abilityName, actionAt, barFor, positionOf } from './action_bar.js';
import { practiceHint } from './path_coach.js';
import { techniqueId } from './paths.js';
import { inspectPiece } from './set_labels.js';
import { maskGlyph } from './bell_icons.js';
import { SOUL_LIMIT } from './penitent_skills.js';
import { announceLevel, gearLabel, newSkill, pickupLabel, seenSkill, skillLabel } from './discovery.js';
import { starRoom, pendingPlan } from './star_planner.js';
import { characters } from './characters.js';
import { openSets } from './set_book.js';
import { wardrobe } from './wardrobe.js';
import { trophyList } from './trophy_list.js';
import { buildBook, buildLinks } from './build_book.js';
import { buildSelection } from './loadouts.js';
import { assignBuilds } from './build_assign.js';
import { openSheet } from './stat_panel.js';
import { openUpgrades, upgradesAvailable } from './forge_book.js';
import { canImprove } from './forge_plan.js';
import { openHold } from './hold_panel.js';
import { isMovement, keyMap, keyText, readControls, updateMouse, updateMovement } from './controls.js';
import { openGuide } from './field_guide.js';
import { fatalArt, fatalMove, lastBlow, openReport, retryHint } from './report_book.js';
import { SIGNATURES } from './spoils.js';
import { itemKey } from './inventory.js';
import { bagTools, bindBag } from './bag_panel.js';
import { manageGear } from './gear_manager.js';
import { wanted } from './wanted.js';
import { describeWanted, editWanted } from './wanted_panel.js';
import { gearControls, signatureText, tradeoffs, equipButton, scrapButton, forgeNotice, temperPreview, graftPanel, wireForge } from './gear_actions.js';
import { windup } from './telegraph.js';
import { DESCENT, objectiveText, clockTime, availableBoss } from './atlas.js';
import { trophyStats, trophyTarget } from './trophies.js';
import { guardCount } from './shelf.js';
import { rel } from './lift.js';
import { T, clamp } from './gfx.js';
import * as D from './data.js';
import { sfx, setOn, isOn, start as audioStart } from './audio.js';
import { BOSSES } from './bosses.js';
import { skillArt, itemArt, hasMythArt, glyph, buffArt, bossArt, speaker } from './icons.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s),
  pc = (v) => Math.round(v * 100) + '%',
  el = (cls, html, tag = 'div') => {
    const d = document.createElement(tag);
    d.className = cls;
    d.innerHTML = html;
    return d;
  };
// menus sit side by side here, and in one column otherwise; style.css asks the same question
// Only the widest layout can show the worn gear, bag and card at the same time.
const WIDE = matchMedia('(min-width: 951px)');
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
const bellHints = {
  souls: 'Land three bell swings to light a mask',
  ivory: 'Red souls can only attack. Earn an ivory soul to heal',
  masks: 'All masks are full. Spend a soul first',
  tithe: 'Blood Tithe needs more than 25% life',
  target: 'No open target within 11 metres',
};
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
    when: (g) => g.p.hp < g.st.life * 0.5 && g.p.flasks > 0 && !g.st.myth.oath,
    done: (g) => g.p.drink > 0,
    say: ['Low life. Tap the flask to heal', 'Low life. Press {flask} to drink Duskwater'],
  },
  { id: 'move', first: 1, when: () => true, done: (g) => Math.hypot(g.p.x, g.p.z - 2.6) > 2.5, say: ['Drag to move', 'Move with {up} {left} {down} {right}'] },
  {
    id: 'swing',
    first: 1,
    on: '.t-attack',
    when: () => true,
    done: (g) => g.p.act?.id === 'attack',
    say: ['Hold the sword to attack', 'Hold {attack} or the left mouse button to swing'],
    bow: ['Hold the bow to shoot nearby foes', 'Aim with the mouse. Hold {attack} or left click to shoot'],
    bell: ['Hold the bell. Three hits earn a soul', 'Hold {attack} or left click. Three hits earn a soul'],
  },
  {
    id: 'dodge',
    first: 1,
    on: '.t-dodge',
    when: (g) => g.fighting() && (g.p.hp < g.st.life * 0.9 || g.s.kills > 9),
    done: (g) => g.p.act?.id === 'dodge',
    say: ['Tap Dodge to roll clear of red marks', 'Press {dodge} to roll clear of red marks'],
  },
  {
    id: 'skill',
    first: 1,
    on: '.t-fissure',
    when: (g) => g.bell ? g.bell.count === SOUL_LIMIT && !g.can('fissure') && g.fighting() :
      g.quiver ? g.quiver.count >= 2 && !g.can('fissure') : g.s.kills > 4 && !g.st.blood && g.p.um >= 25 && g.fighting(),
    done: (g) => g.quiver || g.bell ? g.p.act?.id === 'fissure' : !!D.SKILLS[g.p.act?.id],
    say: ['Swings build Umbra. Tap {name_fissure} to spend it', 'Swings build Umbra. Press {fissure} or hold {whirl} to spend it'],
    bow: ['Step back to tighten the chains, then tap {name_fissure}', 'Step back to tighten the chains, then press {fissure}'],
    bell: ['Three masks lit. Tap {name_fissure} for two blasts', 'Three masks lit. Press {fissure} for two blasts'],
  },
  {
    id: 'volley',
    first: 1,
    on: '.t-whirl',
    when: (g) => (g.quiver || g.bell) && g.s.tips.l_skill && g.fighting() && !g.can('whirl'),
    done: (g) => !!(g.quiver || g.bell) && g.p.act?.id === 'whirl',
    say: ['Tap {name_whirl} to plant three arrows', 'Press {whirl} to plant three arrows'],
    bell: ['Tap {name_whirl} to call a shade for one soul', 'Press {whirl} to call a shade for one soul'],
  },
  {
    id: 'gear',
    on: '[data-open=gear]',
    when: (g) => calm(g) && g.s.bag.some((b) => b.fresh && g.better(b)),
    done: () => false,
    say: ['Tap Gear to compare items', 'Press {gear} to compare your new gear'],
  },
  {
    id: 'star',
    on: '#lvl',
    when: (g) => calm(g) && g.s.pts > 0,
    done: (g) => Object.keys(g.s.talents).length > 1,
    say: ['Tap your level to spend a star', 'Press {stars} to spend a star'],
  },
  {
    id: 'shape',
    on: '[data-open=arts]',
    when: (g) => calm(g) && g.s.lvl > 2,
    done: (g) => Object.values(g.s.mods).some(Boolean),
    say: ['Tap Skills to shape a move', 'Press {arts} to shape a skill for free'],
  },
];
// The practice crew starts with three masks. Follow the player's actual
// spends so an early Last Rites never prompts a sacrifice into a full row.
const CHOIR_LESSONS = [
  {
    id: 'shade', on: '.t-whirl',
    when: g => g.bell.count === SOUL_LIMIT && !g.can('whirl'),
    done: g => g.bell.count < SOUL_LIMIT,
    say: ['Tap {name_whirl} to send one shade', 'Press {whirl} to spend a soul on a shade'],
  },
  {
    id: 'tithe', on: '.t-roar',
    when: g => g.bell.count === SOUL_LIMIT - 1 && !g.can('roar'),
    done: g => g.bell.red > 0 || g.bell.count < SOUL_LIMIT - 1,
    say: ['Tap {name_roar} for a red soul', 'Press {roar} to trade 25% life for a red soul'],
  },
  {
    id: 'rites', on: '.t-fissure',
    when: g => g.s.tips.l_shade && g.bell.count === SOUL_LIMIT && !g.can('fissure'),
    done: g => !g.bell.count,
    say: ['Tap {name_fissure} for two blasts', 'Three masks lit. Press {fissure} for two blasts'],
  },
  {
    id: 'refill', on: '.t-attack',
    when: g => !g.bell.count && g.fighting(),
    done: g => g.s.tips.l_rites && g.bell.count > 0,
    say: ['Hold the bell. Three hits earn a soul', 'Hold {attack} or left click. Three hits earn a soul'],
  },
  ...LESSONS,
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
    for (const k in HAND) this.sheets[k] = this.paint(HAND[k], [...HIT_GLYPHS]);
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
  stamp(x2d, txt, kind, x, y, k, place) {
    let sh = this.sheets[kind] || this.sheets[''],
      word = !numericHit(txt);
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
    if (place) [x, y] = place(x, y, (w + 2 * sh.pad) * q, sh.H * q);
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
    warmChampions();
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
      b.setAttribute('aria-label', k?.name || (id === 'attack' && game.quiver ? 'Shoot' : id === 'attack' && game.bell ? 'Swing bell' : LABEL[id]));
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
    this.classCounters();
    this.tollCue = new TimeCue();
    this.roarCue = new TimeCue();
    const crest = (button, key) => {
      const badge = el('star-signal', buffArt('star-key-' + key) + '<span></span>', 'span');
      badge.setAttribute('aria-hidden', 'true');
      badge.hidden = true;
      button.append(badge);
      return badge;
    };
    this.crests = {
      attack: crest(this.btn.attack, 'pK'), sword: crest(box, 'pK'), chain: crest(this.btn.chain, 'bK2'),
      night: crest(this.btn.night, 'eK2'), roar: crest(this.btn.roar, 'wK2'),
    };
    this.setControls(readControls());
    // the painted frames of the menus, fetched before the first menu is opened
    for (const k of ['panel', 'btn-main', 'btn-iron', 'btn-quiet', 'divider-sun', 'divider-fleur', 'banner', 'close', 'tab', 'wax']) new Image().src = `art/ui/${k}.webp`;
    if (input.touch) for (const k of ['touch-attack', 'touch-quatrefoil', 'touch-arch', 'touch-arch-ult', 'touch-flask', 'touch-stick']) new Image().src = `art/ui/${k}.webp`;
    $('#close').onclick = () => this.close();
    $('#ptabs').innerHTML = Object.entries(TABS)
      .map(([k, n]) => `<button data-t="${k}">${glyph(k)}<span>${n}</span></button>`)
      .join('');
    this.saveSignal();
    for (const b of $$('#ptabs button'))
      b.onclick = () => {
        if (b.dataset.t !== 'stars' && pendingPlan(this, () => b.click())) return;
        this.tab = b.dataset.t;
        this.forging = false;
        this.pickSel();
        sfx('ui');
        this.render();
      };
    $('#death-report').onclick = () => openReport(this);
    $('#death-guide').onclick = () => openGuide(this);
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
  // a graphics reset wipes the lettering and plates painted so far, so paint them again
  repaint() {
    this.letters = null;
    this.tags = new WeakMap();
    repaintChampions();
  }
  frameBounds() {
    this.padBounds = null;
    this.playFrame = playFrame(innerWidth, innerHeight, this.i.touch, this.controls?.left, this.inset);
  }
  // true while a menu hides the island completely, so the frame loop can rest
  get covered() {
    return !$('#panel').hidden || !$('#voyage').hidden || $('#combat-report').open || $('#walk-book').open || !!$('#field-guide')?.open || !!$('#lab')?.open;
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
    this.sightButton();
    this.frameBounds();
  }

  classCounters() {
    this.arrowCount?.remove();
    this.masks?.remove();
    if (this.g.quiver) {
      this.arrowCount = el('planted', '', 'span');
      this.arrowCount.setAttribute('aria-hidden', 'true');
      this.btn.fissure.append(this.arrowCount);
    }
    if (this.g.bell) {
      this.masks = el('souls', maskGlyph.repeat(SOUL_LIMIT) + '<i></i><i></i><i></i>', 'div');
      this.masks.setAttribute('role', 'img');
      $('#bars').append(this.masks);
    }
  }
  labRefresh() {
    const g=this.g;
    this.classCounters();
    this.btn.fissure.removeAttribute('aria-description');
    this.btn.fissure.classList.remove('double-peal');
    this.btn.attack.querySelector('.art').innerHTML=skillArt('attack',g.s);
    this.btn.attack.setAttribute('aria-label',g.quiver?'Shoot':g.bell?'Swing bell':LABEL.attack);
    for (const key of ['_souls','_planted','_return','_third','_sever','_toll','_bottled','_l','_p','_goal']) delete this[key];
    for (const k of D.ORDER) for (const prefix of ['technique-','st','cd','n']) delete this[prefix+k];
    this.sel=this.skyStudy=this.starUndo=this.fitting=this.tracking=this.buildBook=null;
    this.forging=false;
    this.shotK='';
    this.resetBag();
    this.setControls(this.controls);
  }
  /* ---------- input ---------- */
  setControls(controls) {
    this.controls = controls;
    this.controlBar = barFor(this.g.s);
    // Keep button identity (cooldown mask, arrow count, touch listeners,
    // buffered releases and hints) bound to the original skill.
    for (const [i, id] of this.controlBar.entries()) {
      const b = this.btn[id], slot = D.ORDER[i], [x, y, size] = TOUCH[slot];
      b.dataset.position = slot;
      b.style.setProperty('--x', x);
      b.style.setProperty('--y', y);
      b.style.setProperty('--s', size);
      b.parentElement.insertBefore(b, this.btn.dodge);
    }
    this.keyActions = keyMap(controls.keys);
    this.labClockChanged?.();
    document.body.classList.toggle('left-pad', controls.left);
    this.frameBounds();
    for (const [id, b] of Object.entries(this.btn)) {
      const badge = b.querySelector('em.key');
      if (badge) badge.textContent = this.shortcut(id);
      const name = abilityName(this.g.s, id) || (this.g.quiver && id === 'attack' && 'Shoot');
      b.title = (name || (this.g.bell && id === 'attack' ? 'Swing bell' : LABEL[id])) + ' · ' + controls.keys[positionOf(this.g.s, id)].filter(Boolean).map(keyText).join(' / ');
    }
    this._ls = undefined;
  }
  shortcut(id) {
    return keyText(this.controls.keys[positionOf(this.g.s, id)][0]);
  }
  down(id, source) {
    const g = this.g;
    // A hidden panel can accept a strike while the visitor is within reach.
    if (g.exploring && id !== 'dodge' && !(id === 'attack' && g.world?.lay?.canStrike?.(g.p))) return;
    if (g.mode !== 'play' || g.paused || g.leaving || g.p?.dead || g.cine?.lock) return;
    audioStart();
    if (g.labClock?.held && id !== 'flask' && !this.i.touch && this.i.seen) {
      // A trip to the Step button crosses the arena. Keep the selected
      // spot on the floor available while the pointer is over the clock.
      this.pointer();
      g.labClock.aim = this.i.ground;
    }
    if (id === 'attack' || id === 'whirl') {
      this.held[id].add(source);
      if (this.i[id]) return;
      this.i[id] = true;
      g.press(id);
    } else if (id === 'flask' && g.labClock?.held) g.labClock.flask = true;
    else if (id === 'flask') g.flask();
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
  // the player's own camera. Explore and the wide view of Practice have theirs
  get steers() {
    const g = this.g;
    return g.mode === 'play' && !g.exploring && !g.practice?.wide && !g.paused && !g.leaving && !g.cine && !this.covered;
  }
  sight(view) {
    this.g.sight = view;
    this.sightButton();
    clearTimeout(this.sightT);
    this.sightT = setTimeout(() => saveView(view), 300);
  }
  sightButton() {
    const g = this.g;
    $('#view-reset').hidden = !this.i.touch || !g?.sight || isResting(g.sight) || !!g.exploring || !!g.practice?.wide;
  }
  bindSight(v) {
    v.addEventListener('wheel', (e) => {
      // Ctrl and a pinch on a trackpad belong to the browser's own zoom.
      if (!this.steers || e.ctrlKey) return;
      const d = clamp((e.shiftKey ? e.deltaY || e.deltaX : e.deltaY) * (e.deltaMode ? 18 : 1), -200, 200);
      if (!d) return;
      e.preventDefault();
      this.sight(e.shiftKey ? tiltBy(this.g.sight, -d * 0.0012) : zoomBy(this.g.sight, Math.exp(d * 0.0009)));
    }, { passive: false });
    // the middle button would start the browser's own scrolling
    v.addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
    $('#view-reset').onclick = () => this.sight(restingView());
    this.sightButton();
  }
  bind() {
    const i = this.i,
      v = $('#view'),
      st = $('#stick'),
      nub = st.firstElementChild;
    let sid = null,
      ox = 0,
      oy = 0;
    // Pointer events send down/up for the first/last mouse button only.
    // The edges of a chord arrive as moves, with button naming the change.
    let canvasPointer = null;
    // the middle button tilts the camera, whatever the other two are doing
    let lens = null;
    const pair = twoFingers();
    const tilt = (dy) => dy && this.sight(tiltBy(this.g.sight, -dy / (0.6 * innerHeight)));
    this.bindSight(v);
    const edge = (button, pressed) => {
      if (button === 0) {
        if (pressed) this.down('attack', 'mouse');
        else this.up('attack', 'mouse');
      } else if (button === 2) {
        i.secondary = pressed;
        if (pressed) {
          this.rightAction = actionAt(this.g.s, 'whirl');
          this.down(this.rightAction, 'mouse');
        } else {
          this.up(this.rightAction, 'mouse');
          this.rightAction = null;
        }
      }
    };
    v.addEventListener('pointerdown', (e) => {
      audioStart();
      if (this.walk?.camera.grab(e)) return;
      if (e.pointerType === 'touch') {
        this.setTouch(true);
        if (this.steers && pair.down(e.pointerId, e.clientX, e.clientY, e.timeStamp)) {
          sid = null;
          st.hidden = true;
          i.mx = i.my = 0;
        }
        if (sid === null && !pair.active && this.g.mode === 'play') {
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
        updateMouse(i, this.g, e, v);
        canvasPointer = e.pointerId;
        if (e.button === 1 && this.steers) lens = e.clientY;
        edge(e.button, true);
      }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        const change = pair.move(e.pointerId, e.clientX, e.clientY);
        if (change && !this.steers) pair.drop();
        else if (change) {
          tilt(change.tilt);
          if (change.zoom !== 1) this.sight(zoomBy(this.g.sight, change.zoom));
        }
      }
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
        this.walk?.camera.align();
      } else if (e.pointerType !== 'touch') {
        updateMouse(i, this.g, e, v);
        if (!(e.buttons & 4) || !this.steers) lens = null;
        else if (lens !== null) {
          tilt(e.clientY - lens);
          lens = e.clientY;
        } else if (e.button === 1 && e.target === v) lens = e.clientY;
        if (e.pointerId === canvasPointer && (e.button === 0 || e.button === 2)) {
          const pressed = !!(e.buttons & (e.button === 0 ? 1 : 2));
          if (!pressed || e.target === v) edge(e.button, pressed);
        }
      }
    });
    const end = (e) => {
      pair.up(e.pointerId);
      if (e.pointerId === sid) {
        sid = null;
        st.hidden = true;
        i.mx = i.my = 0;
      }
      if (e.pointerId === canvasPointer) {
        canvasPointer = lens = null;
        edge(0, false);
        edge(2, false);
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    addEventListener('contextmenu', (e) => e.preventDefault());
    const move = () => {
      updateMovement(i);
      this.walk?.camera.align();
    };
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || $('dialog[open]')) return;
      if (e.key === 'Tab') {
        // Keyboard focus must stay on the menu or defeat screen, even if a
        // redraw removed the button that had it. Native dialogs trap their own.
        const panel = $('#panel:not([hidden]), #dead:not([hidden])');
        if (!panel) return;
        const stops = [...panel.querySelectorAll('button:enabled, input:enabled, select:enabled, summary, a[href], [tabindex="0"]')]
          .filter(b => b.tabIndex >= 0 && b.getClientRects().length);
        const first = stops[0], last = stops.at(-1);
        if (first && (!panel.contains(e.target) || e.target === (e.shiftKey ? first : last))) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
        return;
      }
      if (e.target?.matches?.('input, textarea, select, [contenteditable=true]') && e.code !== 'Escape') return;
      if (e.code === 'Space' && e.target?.closest?.('#lab-tools button')) return;
      // None of these can be assigned to an action, so they are always free.
      if (this.steers && ['PageUp', 'PageDown', 'Home'].includes(e.code)) {
        e.preventDefault();
        return this.sight(e.code === 'Home' ? restingView() : tiltBy(this.g.sight, e.code === 'PageUp' ? 0.125 : -0.125));
      }
      if (e.repeat || i.keys[e.code]) {
        if (i.keys[e.code]) e.preventDefault();
        return;
      }
      if (e.key === '/' && !$('#panel').hidden && $('#bag-search')) {
        e.preventDefault();
        const search = $('#bag-search');
        search.focus({ preventScroll: true });
        search.select();
        search.scrollIntoView({ block: 'start' });
        return;
      }
      const action = actionAt(this.g.s, this.keyActions.get(e.code));
      if (!action && this.labClockKey?.(e.code)) return e.preventDefault();
      if (!action && e.code === 'KeyL' && this.walk) return this.walk.camera.toggle();
      if (!action && e.code === 'KeyH' && this.walk) return this.walk.toggleControls();
      if (e.code === 'Escape') {
        // An Escape that opens a native dialog must not dismiss it too.
        if (this.walk || this.skyStudy) e.preventDefault();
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
        if (this.walk) return this.walk.toggleView();
        if (this.g.dev && !this.covered) this.g.practice.wide = !this.g.practice.wide;
        this.sightButton();
        return;
      }
      if (action === 'chart') {
        if (!$('#voyage').hidden) $('#stay').click();
        else if (this.fromChart) this.close();
        else if (!this.g.leaving) this.voyage();
        return;
      }
      if (['gear', 'stars', 'arts'].includes(action)) {
        if (this.walk) return;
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
      if (isMovement(action)) move();
      else this.down(action, e.code);
    });
    addEventListener('keyup', (e) => {
      const action = i.keys[e.code];
      if (!action) return;
      delete i.keys[e.code];
      if (isMovement(action)) move();
      else this.up(action, e.code);
    });
    const drop = () => {
      this.walk?.camera.stop();
      i.keys = {};
      i.mx = i.my = 0;
      canvasPointer = this.rightAction = lens = null;
      pair.drop();
      i.attack = i.whirl = i.secondary = false;
      clearActions(this.g.p);
      if (this.g.labClock) {
        this.g.labClock.queued = 0;
        this.g.labClock.flask = false;
        this.g.labClock.aim = null;
      }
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
    if (this.labClockHover && this.g.labClock?.aim && !i.touch) {
      i.ground = this.g.labClock.aim;
      return;
    }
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
  newIsland() {
    this.clearSpeech();
    if (!this.g.saveIssue) {
      clearTimeout(this.tT);
      $('#toast').classList.remove('show');
    }
    $('#got').replaceChildren();
    warmChampions();
    // A failed CSS background can stay missing for the rest of a browser
    // session. Only install the backdrop once the painting has loaded.
    if (!this.chamber) {
      const image = this.chamber = new Image();
      image.onload = () => $('#panel').style.setProperty('--armoury', 'url("art/ui/armoury.webp")');
      image.onerror = () => { this.chamber = null; };
      image.src = 'art/ui/armoury.webp';
    }
  }
  saveSignal() {
    const message = saveWarnings[this.g.saveIssue];
    const note = $('#save-note');
    if (note) note.textContent = saveNote(this.g);
    if (!message || this.tab === 'menu' && !$('#panel').hidden) this.clearSaveToast();
    for (const button of $$('#tabs [data-open=menu], #ptabs [data-t=menu]')) {
      if (message) button.dataset.saveIssue = this.g.saveIssue.startsWith('backup') ? 'Backup' : 'Unsaved';
      else delete button.dataset.saveIssue;
      button.setAttribute('aria-label', message ? 'Menu · ' + message : 'Menu');
      button.title = message || 'Menu';
    }
  }
  clearSaveToast() {
    const text = $('#toast').textContent;
    if (Object.values(saveWarnings).includes(text)) this.dismissToast(text);
  }
  dismissToast(text) {
    const toast = $('#toast');
    if (!toast.classList.contains('show') || toast.textContent !== text) return;
    clearTimeout(this.tT);
    toast.classList.remove('show');
  }
  say(t, entrance = false) {
    sfx('say');
    // Retire the last room's notice before the boss arrives. New combat
    // instructions and any active save warning still have priority.
    if (entrance && !this.g.saveIssue) $('#toast').classList.remove('show');
    $('#say').classList.toggle('entrance', entrance);
    $('#banner').classList.remove('show');
    $('#say').innerHTML = `<span>“${t}”</span>`;
    this.show($('#say'), 3600, 'sT');
  }
  get speaking() {
    return $('#toast').classList.contains('show') || $('#say').classList.contains('show');
  }
  get advising() {
    return !!this._ls || this.speaking;
  }
  toast(t, ms = 1900) {
    $('#toast').innerHTML = `<span>${t}</span>`;
    this.show($('#toast'), ms, 'tT');
  }
  level(l, k) {
    announceLevel(this, l, k);
  }
  got(it, worn, stowed = false) {
    const c = D.colorOf(it),
      prize = it.champion || it.signature || it.trophy || it.myth || it.set,
      myth = it.signature ? SIGNATURES[it.signature] : it.myth && D.MYTHICS.find((m) => m.id === it.myth),
      sub = pickupLabel(it, worn, stowed, wanted(this.g.s, it)),
      d = el(
        `r${it.rarity}${it.set ? ' set' : ''}${prize ? ' prize' : ''}`,
        `<span class="pic">${this.icon(it)}</span><span><b>${it.name}</b>${sub ? `<small>${sub}</small>` : ''}${myth ? `<q>${myth.text}</q>` : ''}</span>`,
      ),
      b = $('#got');
    d.style.setProperty('--c', c);
    // A small pickup at the end of a burst must not push the court prize
    // off a phone. Keep the latest first within each rank.
    const rank = it.rarity === 3 ? 4 : prize ? 3 : worn ? 2 : it.rarity;
    d.dataset.rank = rank;
    b.insertBefore(d, [...b.children].find(q => +q.dataset.rank <= rank) || null);
    while (b.children.length > 3) b.lastChild.remove();
    const ms = myth ? 6000 : prize ? 4600 : rank >= 2 ? 3600 : 2400;
    d.style.setProperty('--linger', ms + 'ms');
    d.onanimationend = e => { if (e.target === d) d.remove(); };
    // The animation waits for entrances and speeches. Reduced motion and
    // old browsers can disable animations altogether.
    setTimeout(() => d.remove(), ms + 5000);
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
    if (this.g.bell && bellHints[why]) {
      const knots = why === 'target' && this.g.boss?.aimPoints?.length;
      this.toast(knots ? 'Swing the bell at a gold knot first' : bellHints[why], 1400);
    }
    if (why === 'um') this.toast(this.g.quiver ? 'Hit foes with arrows to build Umbra' : this.g.bell ? 'Hit foes with the bell to build Umbra' : 'Not enough Umbra. Swing your sword to build it', 1200);
    if (why === 'arrows') this.toast('Plant an arrow first to use ' + abilityName(this.g.s, 'fissure'), 1200);
    if (why === 'grapnel') this.toast('Plant an arrow at least a metre away for Grapnel', 1200);
    if (why === 'cage') this.toast('Iron Maiden will release its arrows after the crush', 1200);
    if (why === 'hp') this.toast('Too little blood left to pay for it', 1200);
    if (why === 'lvl') this.toast(`${D.SKILLS[id].name} unlocks at level ${D.SKILLS[id].lvl}`, 1200);
  }
  died() {
    this.drop();
    this.clearSpeech();
    $('#got').replaceChildren();
    $('#toast').classList.remove('show');
    const r = this.g.report, move = fatalMove(r), fatal = lastBlow(r);
    $('#dead .orb').innerHTML = fatalArt(r);
    $('#fatal-move').textContent = move || '';
    $('#fatal-move').hidden = !move;
    $('#retry-lesson').textContent = retryHint(r) || 'Shadows do not stay down.';
    this.retryCost();
    $('#fatal-note').hidden = !fatal;
    $('#fatal-note').textContent = fatal;
    $('#death-report').hidden = !r;
    $('#dead').hidden = false;
    $('#dead').scrollTop = 0;
  }
  retryCost() {
    const run = this.g.report?.crown;
    const ended = run && this.g.crown?.state === 'failed' ? 'Crown Run ended at court ' + run.court + '/' + run.total + '. ' : '';
    const cost = this.g.practice?.lab ? 'Retry this encounter or adjust your setup in Sandbox.' :
      this.g.bossDead && this.g.s.boss
      ? ended + 'You both fell. ' + (this.g.s.trophyLost ? 'Trophy lost. ' : '') + 'Rise to collect your spoils.'
      : ended ? ended + 'Rise for an ordinary rematch. Your spoils are safe.'
      : this.g.s.trophyLost ? 'Trophy lost. A set piece can still drop. Relight the court to try again.'
      : saveWarnings[this.g.saveIssue] || openingRetryHint(this.g, id => this.shortcut(id));
    $('#retry-cost').hidden = !cost;
    $('#retry-cost').textContent = cost;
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
  starSignals() {
    const { g } = this, { p, st, rt = 0 } = g;
    const log = !p.dead && g.report?.starLog;
    const saved = this.tollCue.read(st.toll && log, log?.eK2?.saved || 0, rt);
    const granted = this.roarCue.read(st.bottled && log, log?.wK2?.granted || 0, rt);
    const show = (id, text, meaning) => {
      const badge = this.crests[id], button = this.btn[id];
      badge.hidden = !meaning;
      badge.lastChild.textContent = meaning ? text : '';
      if (!button) return;
      if (meaning) button.setAttribute('aria-description', meaning);
      else button.removeAttribute('aria-description');
    };
    this.set('_third', thirdBlow(g), ready => {
      show('attack', 'III', ready && (g.quiver ? 'One Perfect Shot ready' : 'One Perfect Blow ready'));
      show('sword', g.quiver ? 'Shot III' : 'Swing III', ready);
    });
    this.set('_sever', canSever(g), ready => show('chain', '', ready && 'Severance · bleed in reach'));
    this.set('_toll', saved, n => show('night', '−' + n + 's', n && 'Midnight Toll saved ' + n + 's'));
    this.set('_bottled', granted, n => show('roar', '+' + n + 's', n && 'Bottled Thunder added ' + n + 's'));
  }
  missionStatus() {
    const g = this.g, { run, objective, shrine, node } = g;
    if (g.cine) return '';
    if (g.practice?.lab) return this.labStatus?.() || '';
    if (g.bossDead) {
      if (!g.s.finished || g.atShip) return '';
      if (g.paths) return 'Follow the gold tip to the way out';
      return g.here === g.bossAt ? 'Airship · Head to the right edge of the court' : 'Follow the gold tip back to the airship';
    }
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
    if (objective?.comparing) return 'Move or attack to start';
    if (objective?.rounds) return 'Round ' + objective.wave + '/' + objective.rounds + (g.practice.safe ? ' · Invulnerable' : '');
    if (objective?.drill) return g.practice.safe ? 'Practice · Invulnerable' : 'Practice';
    const route = routeStatus(g);
    if (route) return route;
    if (objective?.caption) return objective.caption;
    if (objective?.signs) return 'Signs · ' + node.signs.split('').join(' → ') + ' · ' + objective.solved + '/3';
    if (objective?.key === 'watch' && shrine?.on)
      return 'Guard the altar · ' + Math.ceil(shrine.left) + 's · ' + Math.ceil(shrine.hp / shrine.max * 100) + '%';
    if (objective?.key === 'west') return node.name + ' · Wave ' + objective.wave + ' of 2';
    return !g.s.boss && !g.tide ? objectiveText(node) : '';
  }
  dodgeHud(p, st) {
    const remaining = p.dodges < 1 ? clamp(1 - (p.dodgeT || 0) / DODGE_TIME, 0, 1) : 0;
    this.set('_d', Math.ceil(remaining * 60), (v) => {
      this.btn.dodge.style.setProperty('--cd', v / 60);
    });
    this.set('_rolls', st.motion ? String(p.dodges) : '', v => { this.btn.dodge.querySelector('b').textContent = v; });
  }
  hud() {
    const g = this.g,
      p = g.p,
      s = g.s,
      st = g.st;
    const aim = !!p && !this.walk && !this.i.touch && g.mode === 'play' && !g.paused && !g.leaving && !g.cine && !p.dead && !this.covered;
    this.set('_aim', aim, (v) => document.body.classList.toggle('combat-aim', v));
    this.set('_aimOn', aim && !!(this.i.attack || this.i.secondary), (v) => document.body.classList.toggle('combat-aim-active', v));
    if (!p) return;
    if (this.walk) {
      this.walk.update();
      return this.dodgeHud(p, st);
    }
    if (this.controlBar !== barFor(s)) this.setControls(this.controls);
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
    // Damage and recovery can leave a living hero below half a point.
    const shownLife = p.hp > 0 ? Math.max(1, Math.round(p.hp)) : 0;
    this.set('_reserved', st.reserved || 0, (v) => {
      const bar = E.hpn.parentNode;
      bar.classList.toggle('reserved', v > 0);
      if (v) bar.title = 'The Fourth Voice reserves ' + v + ' life';
      else bar.removeAttribute('title');
    });
    this.set('_h', shownLife * 1e5 + st.life, () => {
      E.hp.style.transform = E.lag.style.transform = slide(p.hp / st.life);
      E.hpn.textContent = this.labNumber ? `${this.labNumber(shownLife)} / ${this.labNumber(st.life)}` : `${shownLife} / ${st.life}`;
      this.set('_low', p.hp < st.life * 0.32, (v) => $('.hp').classList.toggle('low', v));
    });
    this.set('_u', Math.round(p.um), (v) => {
      E.um.style.transform = slide(v / 100);
      E.orbit.style.strokeDashoffset = 100 - v;
      this.set('_uf', v >= 100, (f) => $('#hud').classList.toggle('full', f));
    });
    this.set('_x', s.lvl >= D.LEVEL_CAP ? 100 : Math.round((s.xp / D.xpFor(s.lvl)) * 100), (v) => {
      E.xp.style.strokeDashoffset = 100 - v;
    });
    this.set('_l', s.lvl, (v) => {
      E.lvl.textContent = v;
      $('#lvl').title = 'Level ' + v + (v >= D.LEVEL_CAP ? ' · Current cap' : '') + ' · Open Stars';
    });
    this.set('_p', s.pts, (v) => {
      $('#lvl').classList.toggle('pts', v > 0);
      $('#lvl em').textContent = v || '';
    });
    let fresh = 0;
    for (const b of s.bag) if (b.fresh) fresh++;
    const full = s.bag.length >= D.BAG_SIZE;
    if (fresh !== this._f || full !== this._bagFull) {
      this._f = fresh;
      this._bagFull = full;
      const b = $('[data-open=gear]');
      b.classList.toggle('dot', fresh > 0);
      b.classList.toggle('bag-full', full);
      b.setAttribute('aria-label', gearLabel(fresh, full));
    }
    if (p.act) seenSkill(this, p.act.id);
    if (g.bell) {
      const { earned, red, count, progress: beats, cadence } = g.bell;
      this.set('_souls', `${earned}.${red}.${beats}.${cadence}.${techniqueId(s, 'fissure')}`, () => {
        const row = this.masks;
        for (let i = 0; i < SOUL_LIMIT; i++) {
          const svg = row.children[i], tick = row.children[i + SOUL_LIMIT];
          svg.classList.toggle('ivory', i < earned);
          svg.classList.toggle('red', i >= earned && i < count);
          tick.classList.toggle('lit', i < beats || count === SOUL_LIMIT);
          tick.hidden = i >= cadence;
        }
        const status = earned + ' ivory · ' + red + ' red · ' +
          (count === SOUL_LIMIT ? techniqueId(s, 'fissure') ? abilityName(s, 'fissure') + ' ready' : 'Last Rites rings twice' : beats + '/' + cadence + ' hits towards a soul');
        row.setAttribute('aria-label', status);
        this.btn.fissure.setAttribute('aria-description', status);
        this.btn.fissure.classList.toggle('double-peal', count === SOUL_LIMIT);
      });
    }
    if (g.quiver) {
      const { feather, pins } = g.quiver;
      const count = pins.reduce((n,pin) => n + !pin.locked, 0);
      this.set('_planted', count, n => {
        this.arrowCount.textContent = n;
        this.arrowCount.classList.toggle('filled', n > 0);
        this.btn.fissure.setAttribute('aria-description', n === 1 ? '1 arrow ready' : n + ' arrows ready');
      });
      this.set('_return', feather ? 'feather' : pins.some(p => p.type === 'royal' && !p.locked) ? 'crown' :
        pins.some(p => p.taut) ? 'taut' : '', k => {
        this.arrowCount.classList.toggle('gold', k === 'feather' || k === 'crown');
        this.arrowCount.classList.toggle('taut', k === 'taut');
      });
    }
    const inReach = g.bell?.inReach;
    for (const id of D.ORDER) {
      const b = this.btn[id],
        k = D.SKILLS[id],
        lock = s.lvl < k.lvl,
        two = id === 'leap' && s.mods.leap === 'twice',
        max = g.cdOf(id) || 1,
        cd = lock ? 0 : two ? (p.leaps < 1 ? 1 - p.leapT / max : 0) : clamp((p.cds[id] || 0) / max, 0, 1);
      // The last sliver drives the ready flash and sound. Rounding
      // Nightfall down to zero can signal before even a buffered tap works.
      this.set('cd' + id, Math.ceil(cd * 60), (v) => {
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
      this.set('technique-' + id, techniqueId(s, id), () => {
        b.querySelector('.art').innerHTML = skillArt(id, s);
        b.title = abilityName(s, id) + ' · ' + this.controls.keys[positionOf(this.g.s, id)].filter(Boolean).map(keyText).join(' / ');
        b.setAttribute('aria-label', skillLabel(s, id));
      });
      const dry = !g.canPay(id) || g.bell?.need(id, inReach) || (g.quiver && ((id === 'fissure' && !g.quiver.callable) ||
        (id === 'leap' && s.mods.leap === 'grapnel' && !g.quiver.chains.hook)));
      this.set('st' + id, lock ? 'lock' : dry ? 'dry' : '', (v) => {
        b.classList.toggle('lock', v === 'lock');
        b.classList.toggle('dry', v === 'dry');
        b.setAttribute('aria-label', skillLabel(s, id));
      });
    }
    this.dodgeHud(p, st);
    this.set('_k', p.flasks, (v) => {
      this.btn.flask.querySelector('em').textContent = v;
      this.btn.flask.classList.toggle('dry', !v);
    });
    this.starSignals();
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
      this.set('_executioner', !st.headsman ? 0 : finishing(B) ? 2 : 1, v => {
        E.bossBar.classList.toggle('executioner', v > 0);
        E.bossBar.classList.toggle('finish', v === 2);
      });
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
      if (B.fight || B.timed || B.who === 'aurelienne' || B.who === 'stag') {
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
        const fatal = cast && (D.lethalMove(B.who, cast.move ?? B.cast?.move) ||
          ['Reach the dark', 'Break halo', 'Hoof slam', 'Cage closing'].includes(cast.label));
        if (fatal) status = 'LETHAL · ' + status;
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
      $('#mission').classList.toggle('pair', !!g.objective?.comparing);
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
    const fighting = g.fighting();
    if (fighting) this.busyT = now;
    const playing = g.mode === 'play' && !g.cine && !g.paused && !g.p.dead && g.p.act?.id !== 'arrive';
    let L = null;
    if (s.clears < 2 && playing)
      for (const q of g.bell && g.practice?.kit === 'choir' ? CHOIR_LESSONS : LESSONS) {
        if (s.tips['l_' + q.id] || (q.first && !s.first)) continue;
        if (q.done(g)) s.tips['l_' + q.id] = 1;
        else if (!L && q.when(g)) L = q;
      }
    if (playing && L?.id !== 'flask') L = practiceHint(g, this.speaking ? 0 : dt, fighting) || L;
    if (L && !L.mentor && !this.speaking) {
      // said once and ignored is an answer too; only the first two insist
      this.told ??= {};
      this.told[L.id] = (this.told[L.id] || 0) + dt;
      if (L.id !== 'move' && L.id !== 'swing' && this.told[L.id] > 14) s.tips['l_' + L.id] = 1;
    }
    this.set('_ls', L, () => {
      for (const n of $$('.look')) n.classList.remove('look');
      $('#hint').classList.toggle('show', !!L);
      $('#hint').classList.toggle('mentor', !!L?.mentor);
      if (!L) return;
      const slot = L.on?.startsWith('.t-') && L.on.slice(3);
      const lesson = !L.mentor && slot && techniqueId(s, slot)
        ? [`Tap ${abilityName(s, slot)}`, `Press ${this.shortcut(slot)} to use ${abilityName(s, slot)}`]
        : g.quiver && L.bow || g.bell && L.bell || L.say;
      $('#hint span').textContent = lesson[this.i.touch ? 0 : 1].replace(/\{(name_)?(\w+)\}/g,
        (_, name, id) => name ? abilityName(s, id) : this.shortcut(id));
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
      max = (this.buffMax ??= {}), key = b => b.id + '|' + b.name;
    this.set('_bf', L.map(key).join(), () => {
      box.innerHTML = L.map((b) => `<div title="${b.name}" aria-label="${b.name}">${b.boss ? bossArt(b.id) : buffArt(b.id)}<i></i><b></b></div>`).join('');
      for (const k in max) if (!L.some(b => key(b) === k)) Reflect.deleteProperty(max, k);
      document.body.classList.toggle('buffed', L.length > 0);
      this.buffWas = [];
    });
    L.forEach((b, i) => {
      const timer = key(b), full = b.t ? (max[timer] = Math.max(max[timer] || 0, b.t)) : 0,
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
    const champions = (this.onScreenChampions ??= []);
    champions.length = 0;
    for (const e of g.foes) {
      if (many && !e.elite && e.m.swarm) continue;
      const local = (e.st === 'wind' || e.crowned) && e.d?.body;
      if (e.dead || e.kind === 'boss' || (e.hp >= e.max && !e.elite && !local && !(e.shield > 0)) || !e.m.root.visible) continue;
      if (e.elite) {
        if (e.m.root.scale.x > e.size * 0.25) champions.push(e);
        continue;
      }
      this.at(e.x, e.m.h + 0.25, e.z);
      const x = this.px, y = this.py;
      if (x < -60 || x > W + 60 || y < 0 || y > H) continue;
      this.inked = true;
      const w = 40;
      this.meter(x, y, w, 4, e.hp / e.max, '#b8323f', '#e08a88');
      if (e.shield > 0) {
        c.fillStyle = '#a2e3ff';
        c.fillRect(x - w / 2, y - 4, w * clamp(e.shield / (e.max * 0.35), 0, 1), 2);
      }
      if (local) {
        this.tag(e, e.name, '#ffe3b0', x, y - 13, 1);
        const n = guardCount(e);
        c.fillStyle = '#ffd366';
        for (let j = 0; j < n; j++) c.fillRect(x - n * 5 + j * 10 + 1, y + 4, 8, 3);
      }
    }
    this.altarBounds = null;
    if (g.shrine?.on) {
      // kept on the screen, so you always know how it is faring
      const A = g.shrine,
        low = A.hp < A.max * 0.35, compact = H <= 520, left = Math.ceil(A.left);
      this.at(A.x, 4.3, A.z);
      const x = clamp(this.px, 76 + this.inset.left, W - 76 - this.inset.right),
        top = Math.min(150, H * 0.28) + this.inset.top,
        target = clamp(this.py, top, H * 0.62);
      // Lift the bar smoothly over the hero when they pass behind the altar.
      // On short screens keep the countdown beside the title.
      this.at(g.p.x, 2.45, g.p.z);
      const clearance = this.py - (compact ? 12 : 40) + Math.max(0, Math.abs(x - this.px) - 90) * 2,
        y = clamp(clearance, top, target);
      this.inked = true;
      this.meter(x, y, 120, 8, A.hp / A.max, low ? '#ff5c78' : '#b29d70', low ? '#ffc2cc' : '#e4dbc7', true);
      this.tag(A, compact ? 'Altar · ' + left + 's' : 'Guard the altar', '#ffe3b0', x, y - 14, 1);
      if (!compact) L.stamp(c, String(left), 'heal', x, y + 24, 1.15);
      this.altarBounds = compact ? [x, y - 8, 148, 36] : [x, y + 6, 126, 64];
    }
    const blocked = champions.length ? drawChampions(this, champions, W, H) : undefined;
    this.labels(W, H, blocked);
    // A roll and a drink can land on the same frame. Keep those words
    // apart, and stop boss damage from obscuring a guard or phase cue.
    const heroRows = this.heroRows ??= new Map(), bossRows = this.bossRows ??= new Map();
    for (const n of g.nums) {
      if (!showNumber(g.feedback.numbers, n.txt, n.kind)) continue;
      // The plate already says Broken. Keep the damage number readable
      // and leave the word as a fallback when either would be missing.
      if (n.txt === 'Broken') {
        if (n.e.dead || !(n.e.broke > 0)) continue;
        if (blocked && this.plated.has(n.e)) {
          if (g.p.act?.id === 'execute' && g.p.act.tgt === n.e) continue;
          if (g.nums.some(hit => hit.e === n.e && typeof hit.txt === 'number' &&
              showNumber(g.feedback.numbers, hit.txt, hit.kind))) continue;
        }
      }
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
        pop = 1 + Math.max(0, 1 - n.t / 0.14) ** 2 * (crit && num ? 0.9 : 0.35),
        rise = (1 - (1 - k) ** 3) * (crit ? 40 : 30);
      if (num && !n.seen) {
        n.seen = 1;
        this.norm = this.norm ? this.norm * 0.94 + n.txt * 0.06 : n.txt;
      }
      c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
      const flare = crit && num && n.t < 0.3 ? 30 * big * (0.7 + n.t * 2) : 0;
      // Use the dimensions of the cached lettering. No layout reads or
      // repeated text measurement in the middle of a crowded fight.
      const rows = n.e === g.p ? heroRows : n.e === g.boss ? bossRows : null;
      const place = rows || (blocked && this.plated.size) ? (x, y, width, height) => {
        const margin = Math.min(width / 2, W / 2);
        if (!num) x = clamp(x, margin, W - margin);
        if (rows) {
          n.above ??= rows === bossRows;
          y = numberRow(rows, n, x, y, width, height * 0.72, H);
        }
        if (blocked && this.plated.size) y = numberRow(this.plated, n, x, y, Math.max(width, flare * 2.5), Math.max(height, flare * 2), H);
        if (rows && rows.size < 4) rows.set(n, [x, y, width, height * 0.72]);
        if (flare) this.burst(x, y, flare, 1 - n.t / 0.3);
        return [x, y];
      } : null;
      if (flare && !place) this.burst(this.px, this.py - rise, flare, 1 - n.t / 0.3);
      L.stamp(c, hitText(n.txt), n.kind || '', this.px, this.py - rise, big * pop * small, place);
    }
    this.plated?.clear();
    heroRows.clear();
    bossRows.clear();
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
  plate(owner, txt, col, rank) {
    const badge = owner.champion && championCrest()?.naturalWidth ? championCrest() : null;
    let t = this.tags.get(owner);
    if (!t || t.d !== this.d || t.txt !== txt || t.col !== col || t.rank !== rank || t.badge !== badge) {
      const c = document.createElement('canvas'),
        q = c.getContext('2d'),
        d = this.d,
        font = `${rank > 0 ? 700 : 400} ${rank > 0 ? 13 : 12.5}px ${rank > 0 ? SERIF : SANS}`;
      q.font = font;
      const w = Math.ceil(q.measureText(txt).width) + 32 + (badge ? 22 : 0),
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
      if (badge) q.drawImage(badge, 14, 0, 20, 20);
      q.fillText(txt, w / 2 + (badge ? 11 : 0), 14.5);
      t = { c, w, h, d, txt, col, rank, badge };
      this.tags.set(owner, t);
    }
    return t;
  }
  tag(owner, txt, col, x, y, rank) {
    const t = this.plate(owner, txt, col, rank);
    this.cx.drawImage(t.c, x - t.w / 2, y - t.h / 2, t.w, t.h);
  }
  // The first name drawn must already clear the hero, the gold direction
  // marker and both hands. Read the stationary controls once per layout.
  lootObstacles(p) {
    const rect = el => {
      const r = el.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height];
    };
    this.padBounds ??= [...$$('#skills button, #vitals, #tabs')].map(rect);
    const blocked = this.padBounds.slice();
    if (this.altarBounds) blocked.push(this.altarBounds);
    const riddle = this.g.objective;
    if (riddle?.lightPuzzle) {
      // The picture and the active key are clues. A drop behind them
      // can wait for a free label position until the puzzle is over.
      const reserve = (q, width, height) => {
        this.at(q.x, 0, q.z);
        const x = this.px, base = this.py;
        this.at(q.x + width / 2, height, q.z);
        blocked.push([x, (base + this.py) / 2, Math.abs(x - this.px) * 2 + 12, Math.abs(base - this.py) + 14]);
      };
      if (riddle.screen) reserve(riddle.screen, riddle.screen.width, 3.6);
      for (const q of riddle.plots) reserve(q, 2 * q.radius, 2.1);
    }
    for (const el of $$('#mission:not([hidden]), #sail:not([hidden]), #stick:not([hidden]), #streak.show, #got > div, #say.show span, #banner.show, #toast.show span, #hint.show span, #tide.show, #boss:not([hidden]), #buffs > div')) {
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const r = rect(el);
      if (r[2] && r[3]) blocked.push(r);
    }
    this.at(p.x, 0, p.z);
    const x = this.px, feet = this.py;
    this.at(p.x, 2.5, p.z);
    blocked.push([x, (feet + this.py) / 2, 48, Math.abs(feet - this.py) + 16]);
    const guide = this.g.eclipse.u;
    if (guide.on.value > 0.05) {
      const way = guide.way.value;
      this.at(p.x + 1.65 * way.x, 0.075, p.z + 1.65 * way.y);
      blocked.push([(x + this.px) / 2, (feet + this.py) / 2, Math.abs(x - this.px) + 18, Math.abs(feet - this.py) + 18]);
    }
    return blocked;
  }
  labels(W, H, blocked) {
    const used = (this.used ??= []),
      list = (this.found ??= []);
    used.length = list.length = 0;
    // lesser finds keep quiet while there is something to fight
    const busy = this.g.foes.some((e) => !e.dead && e.st !== 'idle' && e.st !== 'march');
    const rule = this.g.s.wanted;
    for (const l of this.g.loot) {
      if (l.it.coin || !l.down || l.sift) continue;
      // A roll stays fixed on the ground. Only the rule can change.
      if (l.rule !== rule) {
        l.rule = rule;
        l.wanted = wanted(this.g.s, l.it);
      }
      if (l.it.rarity > 1 || l.wanted || !busy) list.push(l);
    }
    if (!list.length) return;
    list.sort((a, b) => +!!b.wanted - +!!a.wanted || b.it.rarity - a.it.rarity || +!!b.it.champion - +!!a.it.champion || a.x - b.x);
    const p = this.g.p, inset = this.inset;
    const told = document.body.classList;
    const bounds = {
      top: inset.top + (W > 1000 && H > 520 ? 90 : told.contains('boss') || told.contains('tide') ? (H <= 520 ? 80 : 160) : 69),
      bottom: H - inset.bottom - 3, left: inset.left + 3, right: W - inset.right - 3,
    };
    for (const l of list) {
      this.at(l.x, 1, l.z);
      const x = this.px, y = this.py;
      if (x < 0 || x > W || y < bounds.top || y > H) continue;
      const plain = l.it.rarity < 2 && !l.it.set && !l.wanted;
      // after a tide the lawn is covered: plain things speak only when you are near, and never all at once
      if (used.length >= 8) break;
      if (plain && (used.length >= 5 || Math.hypot(l.x - p.x, l.z - p.z) > 7)) continue;
      blocked ??= this.lootObstacles(p);
      const t = this.plate(l.it, (l.wanted ? '✦ ' : '') + l.it.name, D.colorOf(l.it), l.it.rarity);
      const spot = placeLoot(x, y, t.w, bounds, blocked);
      if (!spot) continue;
      this.inked = true;
      used.push(spot);
      blocked.push(spot);
      this.cx.drawImage(t.c, spot[0] - t.w / 2, spot[1] - t.h / 2, t.w, t.h);
    }
  }

  /* ---------- panels ---------- */
  resetBag() {
    this.bagSlot = this.bagSearch = '';
    this.bagView = 'all';
  }
  pickSel() {
    this.fitting = this.tracking = this.buildBook = null;
    this.resetBag();
    this.bagOrder = 'fresh';
    // land on something new if there is any, otherwise leave a phone's small screen clear
    const s = this.g.s;
    if (this.tab === 'gear' && !s.bag.includes(this.sel)) this.sel = WIDE.matches ? s.bag.find((b) => b.fresh) || s.gear.sword : null;
  }
  openFromChart(tab, trigger, reviewNew = false, item) {
    if ($('#voyage').hidden || this.g.mode !== 'play' || this.g.leaving) return;
    this.fromChart = { trigger, top: $('#voyage').scrollTop };
    $('#voyage').hidden = true;
    this.open(tab, reviewNew, item);
    if (reviewNew && !WIDE.matches) $('#pbody .hold')?.scrollIntoView({ block: 'start' });
    if (!item) $('#close').focus({ preventScroll: true });
  }
  open(tab, reviewNew = false, item) {
    const g = this.g;
    if (tab !== 'stars' && pendingPlan(this, () => this.open(tab, reviewNew, item))) return;
    if (this.walk) return this.walk.open();
    if (g.mode !== 'play' || g.leaving || !$('#voyage').hidden) return;
    audioStart();
    sfx('ui');
    this.drop();
    g.paused = true;
    this.tab = tab === 'builds' ? 'gear' : tab;
    this.forging = false;
    if (reviewNew) this.sel = null;
    this.pickSel();
    // Go straight to the outfit preview. Rendering the bag first could
    // mark an unrelated new drop as seen before the player ever saw it.
    if (tab === 'builds') this.buildBook = { index: buildSelection(g.s).index, course: true };
    if (item) this.sel = item;
    if (reviewNew) this.bagView = 'fresh';
    $('#toast').classList.remove('show');
    $('#panel').hidden = false;
    document.activeElement?.blur();
    this.render();
    if (!item) $(tab === 'menu' ? '#back' : '#close').focus({ preventScroll: true });
    if (item) {
      const selected = $('#pbody .cell.sel');
      selected?.scrollIntoView({ block: 'center' });
      selected?.focus({ preventScroll: true });
    }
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
    if (pendingPlan(this, () => this.close())) return;
    sfx('close');
    this.skyStudy = this.starUndo = null;
    $('#panel').hidden = true;
    this.g.paused = false;
    this.finishReview();
    document.activeElement?.blur();
    this.g.save();
    if (!this.fromChart) this.labResume?.();
    if (this.fromChart) {
      const { trigger, top } = this.fromChart;
      this.fromChart = false;
      this.g.paused = true;
      $('#voyage').hidden = false;
      this.redrawChart();
      $('#voyage').scrollTop = top;
      const target = document.getElementById(trigger) || $('#to-gear');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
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
    if (this.tab !== 'stars') this.skyStudy = this.starUndo = null;
    for (const b of $$('#ptabs button')) {
      b.classList.toggle('on', b.dataset.t === this.tab);
      b.classList.toggle('dot', b.dataset.t === 'stars' && this.g.s.pts > 0 || b.dataset.t === 'arts' && newSkill(this.g.s));
      b.setAttribute('aria-current', b.dataset.t === this.tab ? 'page' : 'false');
    }
    $('#pname').textContent = { gear: 'Gear', stars: 'Star chart', arts: 'Skills', menu: 'Paused' }[this.tab];
    $('#purse').innerHTML =
      this.tab === 'stars' ? `${glyph('stars')}<b>${this.g.s.pts}</b> to chart` : `${glyph('shard')}<b>${brief(this.g.s.shards)}</b>`;
    $('#panel').dataset.tab = this.tab;
    $('#pbody').className = 'v-' + this.tab;
    this[this.tab]();
  }
  // draw again without losing the place: scrolling and keyboard focus stay where they were
  keep() {
    const box = $('#pbody'),
      top = box.scrollTop,
      y = [...$$('#pbody .scroll')].map((n) => n.scrollTop),
      a = document.activeElement,
      field = $('#build-name') || (a === $('#bag-search') ? a : null),
      draft = field && { value: field.value, start: field.selectionStart, end: field.selectionEnd },
      key = ['item', 'id', 'k', 'angle'].find(name => a?.dataset?.[name]),
      target = !$('#panel').contains(a) ? '' : a.id ? '#' + CSS.escape(a.id) :
        key ? `[data-${key}="${CSS.escape(a.dataset[key])}"]` : '';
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
    const input = draft && document.getElementById(field.id);
    if (input) {
      input.value = draft.value;
      input.setSelectionRange(draft.start, draft.end);
    }
    let focus = target && $('#panel ' + target);
    // Short landscape hides the portrait and its controls.
    if (focus && focus.closest('.wear') && getComputedStyle(focus).visibility === 'hidden')
      focus = $('#loot-guide');
    if (focus) {
      focus.focus({ preventScroll: true });
      // Respect scroll-padding reserved for the sticky item card on rotation.
      if (box.contains(focus)) focus.scrollIntoView({ block: 'nearest' });
    }
  }
  score(it) {
    const s = this.g.s,
      a = this.g.st,
      b = D.statsOf({ ...s.gear, [it.slot]: it }, s.talents, s.lvl, s);
    return { b, d: b.dps / a.dps - 1, l: b.life - a.life, r: b.armour - a.armour, v: this.g.worth(it) };
  }
  art(it) {
    if (it.slot === 'sword' && this.g.s.job === 'gladiator' && !it.set && !D.BASES.sword[it.base]?.icon && !(it.rarity === 3 && hasMythArt(it.slot, it.myth)))
      return `<img alt="" src="${this.g.swordShot(it)}">`;
    return this.icon(it);
  }
  // a mythic may have a picture of its own; a rare that has only borrowed its power keeps the look of its base
  icon(it) {
    return itemArt(it.slot, it.base, it.rarity === 3 && it.myth, it.set);
  }
  cell(it, slot, v) {
    if (!it) return `<button class="cell empty" disabled aria-label="Empty ${D.SLOTS[slot]}">${itemArt(slot)}</button>`;
    const up = v > 1.01, match = wanted(this.g.s, it);
    return `<button class="cell r${it.rarity} ${it.set ? 'set' : it.trophy ? 'trophy' : it.signature ? 'signature' : ''} ${this.sel === it ? 'sel' : ''} ${up ? 'up' : ''}" style="--c:${D.colorOf(it)}" data-id="${it.id}" data-item="${itemKey(it)}" aria-pressed="${it === this.sel}" aria-label="${it.name}, ${D.SLOTS[it.slot]}, level ${it.il}, ${this.kind(it)}${match ? ', wanted roll' : ''}${it.fresh ? ', new' : ''}${it.locked ? ', locked' : ''}${up ? ', better than what you wear' : ''}">${this.icon(it)}${match ? '<i class="wanted-mark" aria-hidden="true">✦</i>' : ''}${it.locked ? '<b class="padlock"></b>' : ''}${it.temper ? `<em>+${it.temper}</em>` : ''}${it.fresh && !it.locked ? '<u></u>' : ''}</button>`;
  }
  kind(it, includeOrigin = true) {
    if (it.signature) return 'Boss rare';
    if (it.trophy) return it.myth ? 'Imprinted trophy' : 'Trophy';
    const kind = it.set ? 'Set piece' : it.rarity === 2 && it.myth ? 'Imprinted' : D.RARITY[it.rarity].name;
    return includeOrigin && it.champion ? 'Champion · ' + kind : kind;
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
    if (this.sel?.fresh && s.bag.includes(this.sel) && !$('#panel').inert) {
      (this.viewed ??= new Set()).add(this.sel);
      if (!s.tips.l_gear && g.better(this.sel)) s.tips.l_gear = 1;
    }
    if (this.forging) return this.forge(this.sel);
    const side = (l) => l.map((k) => (k in D.SLOTS ? this.cell(s.gear[k], k) : '')).join(''),
      known = ['helm', 'amulet', 'gloves', 'ring', 'sword', 'chest', 'boots'],
      stat = (k, v, n) => `<div>${glyph(k)}<b>${brief(v)}</b><span>${n}</span></div>`;
    $('#pbody').innerHTML =
      `<div class="scroll wear"><div class="doll"><div id="shot"><button id="inspect" class="quiet" aria-label="Inspect worn gear">Inspect</button></div><div class="col">${side(known.slice(0, 4))}</div><div class="col">${side([...known.slice(4), ...Object.keys(D.SLOTS).filter((k) => !known.includes(k))])}</div></div>` +
      `<div class="sum">${stat('dps', st.dps, 'damage/s')}${stat('life', st.life, 'life')}${stat('arm', st.armour, 'armour')}</div></div>` +
      `<div class="scroll hold"><div class="bag-actions"><button id="loot-guide">Find loot</button><button id="path-sets" aria-haspopup="dialog">Path sets</button><button id="builds">Builds</button><button id="gear-stats">Stats</button></div>
      ${s.parcel.length || s.bag.length ? `<div class="storage-actions">
        <button id="manage-gear" class="quiet">${glyph('copies')}Manage gear</button>
        ${s.parcel.length ? `<button class="quiet" id="open-hold">${glyph('hold')}Ship’s hold (${s.parcel.length})</button>` : ''}</div>` : ''}${bagTools(this)}` +
      `<div class="sift"><h4 id="sfl">Scrap on pick-up, up to</h4><div class="seg" role="group" aria-labelledby="sfl">${SIFT.map((n, i) => `<button data-k="sf${i}" data-n="${i}" class="${s.sift === i ? 'on' : ''}" aria-pressed="${s.sift === i}">${n}</button>`).join('')}</div><p>Keeps upgrades, champion prizes, boss rewards, sets and mythics. Also keeps forged gear, locked items and pieces in saved builds.</p>
      <label class="auto-stow"><input type="checkbox" id="stow-copies" ${s.stowCopies ? 'checked' : ''}>Send spare copies to the hold</label>
      <p>Store weaker duplicate mythics and set pieces when picked up. First copies, upgrades and champion prizes still go into the bag.</p>
      <button id="bag-wanted" class="quiet">${glyph('spoils')}<span>Wanted rolls<small>${describeWanted(s.wanted)}</small></span></button></div></div>` +
      `<aside id="card" class="scroll">${this.card(this.sel)}</aside>`;
    {
      const box = $('#shot'),
        k = worn.map((q) => q.slot + q.base + '_' + q.rarity + (q.set || '')).join(),
        w = Math.max(120, box.clientWidth),
        h = Math.max(120, box.clientHeight),
        key = k + '/' + w + '/' + h + (g.st.fourth ? '/voice' : '');
      if ($('#panel').inert) this.shot = document.createElement('canvas'); // only a rehearsal
      else if (this.shotK !== key || this.shot?.job?.cancelled) {
        this.shotK = key;
        this.shot = g.heroShot(w, h);
      }
      this.shot.setAttribute('role', 'img');
      this.shot.setAttribute('aria-label', D.CLASSES[s.job].name + ' wearing ' + worn.map(it => it.name).join(', '));
      box.append(this.shot);
    }
    bindBag(this, (it) => (this.sel = it === this.sel && !WIDE.matches ? null : it));
    const on = (id, f) => {
      const b = $(id);
      if (b)
        b.onclick = (e) => {
          if (f(e.currentTarget) !== false) this.keep();
        };
    };
    gearControls(this, on);
    if (g.practice?.lab) {
      $('#pbody .sift').hidden=true;
      $('#loot-guide').textContent='Edit gear';
      $('#loot-guide').onclick=()=>this.labGear({slot:this.sel?.slot || 'sword',item:s.bag.includes(this.sel)?this.sel:null});
      if ($('#find-trophy')) $('#find-trophy').textContent='Edit rolls';
    }
    $('#gear-stats').onclick = () => openSheet(g);
    $('#path-sets').onclick = () => openSets(this);
    $('#stow-copies').onchange = e => {
      g.setStowCopies(e.target.checked);
      sfx('ui');
    };
    if ($('#manage-gear')) $('#manage-gear').onclick = () => manageGear(this, { start: this.sel });
    $('#bag-wanted').onclick = () => editWanted(this, feedback => {
      this.keep();
      if (feedback && (g.dev || !g.saveIssue)) this.toast(feedback);
      $('#bag-wanted')?.focus({ preventScroll: true });
    });
    if ($('#open-hold')) $('#open-hold').onclick = () => openHold(this);
    if ($('#compare-item')) $('#compare-item').onclick = () => openSheet(g, { candidate: this.sel });
    const toBuild = (index, fromItem = false) => {
      this.buildBook = { index, fromPreset: fromItem ? index : null };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    };
    on('#builds', () => toBuild(0));
    for (const b of $$('#card [data-preset]')) b.onclick = () => toBuild(+b.dataset.preset, true);
    if ($('#assign-piece')) $('#assign-piece').onclick = () => assignBuilds(this, this.sel, text => {
      this.keep();
      this.toast(text);
      ($('#assign-piece') || $('#builds'))?.focus({ preventScroll: true });
    });
    const inspect = (item) => {
      sfx('inspect');
      this.fitting = { item, angle: 'front' };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    };
    on('#find-trophy', () => {
      const { slot, base } = this.sel;
      if (g.practice?.lab) {
        this.labGear({slot,item:s.bag.includes(this.sel)?this.sel:null});
        return false;
      }
      this.tracking = { slot, base, kind: 'trophy' };
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    });
    on('#inspect', () => inspect(null));
    on('#try-on', () => inspect(this.sel));
    on('#fg', () => {
      sfx('ui');
      this.forging = true;
      this.render();
      $('#pbody').scrollTop = 0;
      $('#fb').focus({ preventScroll: true });
      return false;
    });
    on('#sx', () => {
      const prev = this.sel;
      this.sel = null;
      this.keep();
      $(`#pbody .cell[data-item="${itemKey(prev)}"]`)?.focus({ preventScroll: true });
      return false;
    });
    for (const b of $$('.sift button[data-n]'))
      b.onclick = () => {
        g.setSift(+b.dataset.n);
        sfx('ui');
        this.keep();
      };
  }
  pickCells(f) {
    const s = this.g.s;
    const pieces = new Map([...s.bag, ...Object.values(s.gear)].filter(Boolean).map(it => [itemKey(it), it]));
    for (const b of $$('#pbody .cell[data-item]'))
      b.onclick = () => {
        const it = pieces.get(b.dataset.item);
        if (!it || this.g.s !== s || (s.gear[it.slot] !== it && !s.bag.includes(it))) return;
        f(it);
        sfx(this.sel ? 'inspect' : 'close');
        this.keep();
        const card = $('#card');
        if (card) card.scrollTop = 0;
        if (b.closest('.wear') && $('#sx')?.offsetWidth) $('#sx').focus({ preventScroll: true });
      };
  }
  head(it) {
    const worn = this.g.s.gear[it.slot] === it, base = D.baseName(it);
    const match = wanted(this.g.s, it) ? '<div class="wanted-tag">✦ Wanted roll</div>' : '';
    const style = it.name.includes(base) ? '' : base + ' · ';
    const source = it.champion ? `<div class="prize-source">${glyph('champion')}Champion · ${D.FOES[it.champion].name}</div>` : '';
    return `<h3>${it.name}${it.temper ? ' +' + it.temper : ''}</h3><div class="sub">${style}${this.kind(it, false)} ${D.SLOTS[it.slot].toLowerCase()} · Lv&nbsp;${it.il}${worn ? ' · worn' : ''}</div>${source}${match}`;
  }
  trophy(it, lines, compare = () => '') {
    if (!it.trophy) return '';
    const name = BOSSES[it.trophy.boss].name.split(', ')[0];
    return `<section class="trophy-roll"><h4>Deathless · ${name}</h4>${lines.filter((l) => l.kind === 'trophy')
      .map((l) => `<p>${l.text} ${l.range ? '<small>(' + l.range.join('–') + '%)</small>' : ''}${compare(l)}</p>`).join('')}</section>`;
  }
  // powers and sets, the same on the card and at the forge
  gifts(it, info = inspectPiece(this.g.s, it), L = D.itemLines(it, info.n, this.g.s)) {
    const { set: S, label, active } = info;
    const gear = { ...this.g.s.gear, [it.slot]: it };
    return (
      L.filter((l) => l.kind === 'power')
        .map((l) => `<p class="myth">${l.text}</p>`)
        .join('') +
      (S
        ? `<div class="setof"><h4>${S.name}<span>${S.pieces.map((q) => `<i class="${gear[q.slot]?.set === S.id ? 'on' : ''}" title="${q.name}">${itemArt(q.slot, q.base, null, it.set)}</i>`).join('')}</span></h4>
          ${S.path ? `<strong class="${active ? 'good' : ''}">${label}</strong>` : ''}${L.filter(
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
      arm = (q) => q?.arm ? Math.round(q.arm * D.temperMul(q)) : 0,
      info = inspectPiece(g.s, it),
      L = D.itemLines(it, info.n, g.s),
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
    return `<div class="card r${it.rarity} ${it.set ? 'set' : ''} ${worn ? 'worn' : ''}" style="--c:${D.colorOf(it)}"><div class="hd"><span class="pic">${this.art(it)}</span><div>${this.head(it)}<span class="item-tools"><button id="lock-item" aria-pressed="${!!it.locked}">${it.locked ? 'Unlock' : 'Lock'}</button><button id="find-trophy">Find trophies</button>${!worn && (it.set || !['amulet', 'ring'].includes(it.slot)) ? '<button id="try-on">Try on</button>' : ''}</span></div><button id="sx" aria-label="Close item details">×</button></div>${
      f
        ? `<div class="vs">${old ? delta(f.v - 1, 'overall', 1) : ''}${delta(f.d, 'damage', 1)}${delta(f.l, 'life')}${delta(f.r, 'armour')}</div>`
        : ''
    }${worn ? '' : '<button id="compare-item" class="quiet">Compare stats and powers</button>'}${buildLinks(g.s, it)}${signatureText(it)}${list('base', (l) => `<li>${l.text} ${it.dmg ? diff(avg(it) - avg(old)) : diff(arm(it) - arm(old))}</li>`)}${list('imp', (l) => `<li>${l.text} ${l.k in it.st || l.k in incoming ? '' : diff(l.v - sum(old, l.k), isPc(l.k))}</li>`)}${this.trophy(it, L,
      (l) => l.k in it.st ? '' : diff(sum(it, l.k) - sum(old, l.k), isPc(l.k)))}${list(
      'affix',
      (l) => `<li>${l.text} ${diff(sum(it, l.k) - sum(old, l.k), isPc(l.k))}${this.grade(l)}</li>`,
    )}${lost.length ? `<ul class="lost">${lost.map((k) => `<li class="${sum(old, k) < 0 ? 'good' : ''}">${sum(old, k) < 0 ? 'Restores' : 'Loses'} ${num(sum(old, k), isPc(k))} ${D.STAT[k]?.[0] || k}</li>`).join('')}</ul>` : ''}${tradeoffs(g.s, it, old)}${this.gifts(it, info, L)}<div class="acts">${
      equipButton(g.s, it)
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
      info = inspectPiece(s, it),
      L = D.itemLines(it, info.n, s),
      price = (c) => `<small class="${s.shards < c ? 'poor' : ''}">${glyph('shard')}${c.toLocaleString('en-GB')}</small>`,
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
      `<div class="scroll works"><div class="forge-plans">
        ${canImprove(it, il) ? `<button id="plan-upgrades" class="quiet">${glyph('forge')}Plan upgrades</button>` : ''}
        ${upgradesAvailable(s.gear, il) && (it !== s.gear[it.slot] || Object.keys(s.gear).length > 1) ?
          `<button id="plan-outfit" class="quiet">${glyph('outfit')}Worn outfit</button>` : ''}
      </div>${forgeNotice(s, it)}${signatureText(it)}${this.trophy(it, L)}` +
      (has
        ? `<section><div><h4>Temper</h4><div class="pips">${Array.from({ length: D.TEMPER_MAX }, (_, i) => `<i class="${i < t ? 'on' : ''} ${hit === 'tm' && i === t - 1 ? 'new' : ''}"></i>`).join('')}</div><p>${temperPreview(it)}</p></div>${D.canTemper(it) ? pay('tm', D.temperCost(it), 'Temper', 1) : ''}</section>`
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
      `<section class="lines"><h4>Imprint a mythic power <span>${learned} of ${D.MYTHICS.length} remembered</span></h4>${this.gifts(it, info, L)}${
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
      ($('#fg') || $('#sx') || $('#close')).focus();
    };
    this.pickCells((q) => (this.sel = q));
    wireForge(this, it);
    if ($('#plan-upgrades')) $('#plan-upgrades').onclick = () => openUpgrades(this, { item: it });
    if ($('#plan-outfit')) $('#plan-outfit').onclick = () => openUpgrades(this);
  }

  /* ---------- the star chart ---------- */
  stars() {
    starRoom(this);
  }

  /* ---------- skills ---------- */
  arts() {
    skillPanel(this);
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
    this.clearSaveToast();
    pausePanel(this);
  }

  /* ---------- the voyage ---------- */
  voyage(target, startRelit) {
    const g = this.g;
    if (this.walk) return this.walk.open('map');
    if (g.mode !== 'play' || g.leaving) return;
    if (pendingPlan(this, () => this.voyage(target, startRelit))) return;
    if (g.practice?.lab) return this.lab?.();
    this.skyStudy = this.starUndo = null;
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
