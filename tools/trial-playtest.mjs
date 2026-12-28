// In an isolated Practice tab, run the same inputs against a pack and
// a mobile boss. This is a wiring check. Neither the inputs nor the frame
// durations stand in for a player's timing or a real device's performance.
import { practiceCrew } from '../js/practice.js';
import { TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS, SOLO_LEVEL, trialName } from '../js/trials.js';
import { decode } from '../js/saves.js';
import { keystones, starRows } from '../js/star_record.js';

const rotation = {
  plain: [], finish: ['roar'], quake: ['leap', 'fissure'], spin: ['chain', 'roar', 'whirl'],
  bleed: ['roar', 'chain', 'whirl'], night: ['roar', 'chain', 'night'],
  sever: ['attack', 'chain', 'roar', 'chain'], toll: ['night', 'fissure', 'chain'],
  thunder: ['roar', 'leap', 'fissure'], thread: ['dodge', 'attack', 'leap', 'attack'],
};

export async function trialPlaytest({ eclipse = false } = {}) {
  const { game: g, ui } = window.cirrus || {};
  if (!g?.dev || g.mode !== 'play' || g.leaving || g.testing) throw Error('Open /?dev and select Practice first.');
  const original = { ...g.practice }, input = g.in, results = [];
  g.in = { ...input, mx: 0, my: 0, attack: false, whirl: false, touch: true, ground: null, keys: {} };
  g.testing = true;
  const step = () => g.step(1 / 30);
  try {
    for (const target of ['fountain', 'doves']) {
      for (const kit of ['plain', ...Object.keys(TRIAL_BUILDS), ...Object.keys(MYTHIC_BUILDS), ...Object.keys(SOLO_BUILDS)]) {
        const mythic = MYTHIC_BUILDS[kit] || SOLO_BUILDS[kit];
        const level = mythic?.solo ? SOLO_LEVEL : mythic ? 40 : 11, temper = mythic ? 6 : 0;
        const check = (ok, message) => { if (!ok) throw Error(kit + ' / ' + target + ' · ' + message); };
        const { preview, drill, account: { heroes: [hero] } } = practiceCrew(target, new URLSearchParams({ class:g.s.job }));
        g.paused = true;
        await new Promise(resolve => setTimeout(resolve));
        Object.assign(g.practice, { preview, drill, safe: true, kit, level, temper, eclipse });
        await g.invite(hero);
        g.sail({ ...hero, drill });
        g.summon();
        g.paused = false;
        Object.assign(g.in, { attack: false, whirl: false, mx: 0, my: 0 });
        const r = g.report;
        check(g.s.lvl === level && r.profile.name === trialName(kit), 'wrong build');
        if (mythic) {
          check(mythic.key ? r.profile.stars.length === level && g.s.talents[mythic.key] :
            r.profile.stars.length === level - 1 && g.s.pts === 1, 'wrong keystone allocation');
          if (mythic.solo) check(keystones.every(k => !!g.s.talents[k] === (mythic.key === k)), 'extra keystone');
          check(g.s.gear.sword.temper === temper && Object.values(g.s.gear).every(it => it.myth), 'missing mythics or temper');
        }
        if (kit !== 'plain') check(g.s.socket?.eclipse === eclipse, 'wrong fragment face');
        for (let i = 0; i < 160; i++) {
          step();
          if (!g.cine && g.foes.some(e => !e.dead && !e.enter && !e.immune && !(e.born > 0))) break;
        }
        const queue = [...(rotation[kit] || ['attack', 'chain', 'night', 'roar'])];
        let spinUntil = 0;
        for (let i = 0; i < 315 && r.result === 'live'; i++) {
          const p = g.p, t = g.target(30);
          const dx = t ? t.x - p.x : 0, dz = t ? t.z - p.z : 0;
          const d = Math.hypot(dx, dz);
          g.in.mx = d > 1.85 ? dx / d : 0;
          g.in.my = d > 1.85 ? dz / d : 0;
          if (!p.act && queue.length && t && d < 5) {
            const id = queue.shift();
            if (id === 'whirl') spinUntil = i + 70;
            else g.press(id);
          }
          g.in.whirl = i < spinUntil;
          g.in.attack = !g.in.whirl && !queue.length && !p.buf && d < 3;
          step();
          check(Number.isFinite(p.hp + p.x + p.z + r.damage + r.seconds), 'invalid actor or report');
        }
        check(r.hits > 0 && r.damage > 0 && !g.p.dead, 'no damage landed');
        check(g.s.lvl === level && g.s.xp === 0, 'fixed level drift');
        check(Math.abs(Object.values(r.outgoing).reduce((sum, q) => sum + q.damage, 0) - r.damage) < 0.001, 'credit mismatch');
        const keys = starRows(r);
        for (const id of keystones) check(!!keys[id] === !!g.s.talents[id],
          'keystone mismatch ' + id);
        check(Object.values(keys).every(fields => Object.values(fields).every(n => Number.isFinite(n) && n >= 0)), 'invalid keystone count');
        if (keys.bK2) check(keys.bK2.damage === (r.outgoing.severance?.damage || 0), 'Severance damage drift');
        decode(JSON.stringify(g.account));
        results.push({ target, kit, hits: r.hits, sources: Object.keys(r.outgoing) });
      }
    }
    return results;
  } finally {
    g.paused = true;
    g.testing = false;
    g.in = input;
    Object.assign(g.practice, original);
    ui.voyage();
  }
}
