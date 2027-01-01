// A mission without a ruler uses the same citadel, ship and reward path. Its final
// encounter is driven by the existing waves, altar, procession or Tide.
import { pick } from './random.js';
import { localWaves, champions } from './sites.js';
import { startSite, tendSite } from './site_events.js';
import { solveLocal, closeSite } from './secret_sites.js';
import { sfx } from './audio.js';
import { outside } from './mission_status.js';
import { fountainWave } from './shelf.js';
import { CHAIN_YARD, TRAINING_ROUNDS, PACKS, packName, championKind, championTrait } from './practice.js';
import { startLabCourt, updateLabCourt } from './lab_targets.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function train(g, o) {
  const { B, drill } = o;
  const round = drill === 'rounds' ? TRAINING_ROUNDS[o.wave] : null;
  if (!o.wave) g.p.um = 100;
  o.quiet = 0;
  if (round) {
    o.wave++;
    o.rounds = TRAINING_ROUNDS.length;
    g.ui.banner(round.name, packName(drill) + ' · Round ' + o.wave + ' of ' + o.rounds, 'drill');
  } else g.ui.banner(packName(drill), 'Training pack · Extra life · Full Umbra', 'drill');
  for (const [kind, x, z, trait] of (round ? round.foes : CHAIN_YARD)) {
    const e = g.spawn(kind, B.x + x, B.z + z, g.bossAt, 'court', trait);
    e.home = g.bossAt;
    e.xpk = 0;
    const life = round ? (trait ? 4 + g.s.lvl * .26 : 7 + g.s.lvl * .5) : (trait ? 5 : 14);
    e.hp = e.max = Math.round(e.max * life);
    g.entrance(e, 'beam', round ? .5 : .15);
  }
}

export const Missions = (Base) =>
  class extends Base {
    arriveAtCourt(B) {
      if (this.practice?.lab?.target && this.s.length === 0 && startLabCourt(this, B)) return;
      if (this.s.boss) {
        if (this.run && !this.run.ebb) {
          this.tip('descent', 'Break the Tide on the middle island first.');
          return;
        }
        this.bossStart(B);
        return;
      }
      const { key } = this.node;
      this.objective = { key, B, quiet: 0, wave: 0 };
      const drill = this.practice?.preview === this.node && this.s.length === 0 && this.practice.drill;
      if (drill) {
        this.objective.drill = drill;
        if (drill === 'yard' || drill === 'rounds') return train(this, this.objective);
        const kind = championKind(drill);
        if (kind) {
          this.objective.comparing = true;
          // Match depth, facing and entrance timing so the two sizes are
          // easy to compare. Leave space for the champion's name above
          // the taller bodies on a short portrait display.
          const z = B.z + (this.cam.aspect < 1 && innerHeight <= 700 ? 5 : 3.5);
          for (const dir of [-1, 1]) {
            const e = this.spawn(kind, B.x + dir * 2.55, z, this.bossAt, 'court', dir < 0 && championTrait(drill));
            e.home = this.bossAt;
            e.xpk = 0.7;
            e.immune = true; // A passive Moon on a Leash can otherwise kill the regular during inspection.
            this.entrance(e, 'beam', 0.15);
          }
          return;
        }
        this.ui.banner(packName(drill), 'Gear and exit in the Firmament', 'drill');
        this.muster({ ...PACKS[drill], how: 'beam' }, this.bossAt, B.x, B.z - 2, { pack: 'court' });
        return;
      }
      // Game.enter already announced the objective on the final bridge.
      startSite(this, this.objective);
      if (key === 'tide') this.startTide(this.bossAt);
      else if (key === 'east') this.parade = { i: this.bossAt, t: 0.8, lost: 0 };
      else if (key === 'watch') this.raiseAltar(this.bossAt, this.world.lay);
      else this.courtWave();
    }
    courtWave() {
      const { B, key } = this.objective;
      this.objective.wave++;
      const locals = localWaves[this.node.id]?.[this.objective.wave - 1];
      if (locals) {
        this.muster({ ...locals, how: 'beam' }, this.bossAt, B.x, B.z - 3, { pack: 'court' });
        return;
      }
      if (this.node.id === 'shelf.west') {
        const pack = fountainWave(this.objective.wave, this.conquest.records[this.node.id]);
        this.muster({ ...pack, how: 'drop' }, this.bossAt, B.x, B.z - 3, { pack: 'court' });
        return;
      }
      if (key === 'gate') {
        const pair = champions[this.node.realm] ?? ['sentinel', 'votary'];
        for (const dir of [-1, 1]) {
          const e = this.spawn(pair[dir < 0 ? 0 : 1], B.x + dir * 4, B.z, this.bossAt, 'court', true, true);
          this.fx.beam(e.x, e.z, 1, 0xffd070, 0.9);
        }
        return;
      }
      for (const dir of [-1, 1]) {
        const w = { ...pick(this.realm().packs), how: dir > 0 ? 'rise' : 'drop' };
        this.muster(w, this.bossAt, B.x + dir * 4, B.z, { pack: 'court' });
      }
    }
    objectiveTarget() {
      const o = this.objective;
      if (o?.goal) return o.goal;
      if (o?.key === 'watch') return this.shrine;
      if (o?.signs) return o.signs[+this.node.signs[o.solved] - 1];
      return this.foes.find((e) => !e.dead && (e.pack === 'court' || e.pack === 'parade')) || o?.B;
    }
    readSigns(o, dt) {
      if (!o.signs) {
        o.solved = 0;
        o.pulse = 0;
        o.signs = [[0, -6], [6, 3], [-6, 3]].map(([x,z]) => ({ x: o.B.x + x, z: o.B.z + z }));
        this.ui.banner('Three signs', 'Walk the signs in order · ' + this.node.signs.split('').join('   '));
      }
      if ((o.pulse -= dt) <= 0) {
        o.pulse = 1.1;
        o.signs.forEach((q, i) => {
          const colour = this.node.signs.slice(0, o.solved).includes(String(i + 1)) ? 0x7854bf : 0xffcb60;
          this.fx.beam(q.x, q.z, 0.65, colour, 1.2, 4);
          this.fx.ring(q.x, q.z, 1.7, colour, 1.2);
          this.num(q, ['I', 'II', 'III'][i], 'crit');
        });
      }
      const index = o.signs.findIndex((q) => distance(this.p, q) < 1.7);
      if (index !== o.last && index >= 0) {
        const right = index + 1 === +this.node.signs[o.solved];
        o.solved = right ? o.solved + 1 : 0;
        sfx(right ? 'ready' : 'deny');
        this.ui.toast(o.solved === 3 ? 'A hidden passage opens' :
          (right ? 'Sign ' + o.solved + ' of 3' : 'Begin again') + ' · ' + this.node.signs.split('').join(' → '));
      }
      o.last = index;
      return o.solved === 3;
    }
    updateEncounter(dt) {
      super.updateEncounter(dt);
      if (this.objective?.lab) return updateLabCourt(this);
      if (this.objective) tendSite(this, this.objective, dt);
      if (this.p.dead || this.bossDead) return;
      if (this.run) this.updateDescent();
      const o = this.objective;
      if (o?.comparing && (this.in.mx || this.in.my || this.p.act)) {
        o.comparing = false;
        for (const e of this.foes) if (e.pack === 'court') e.immune = false;
      }
      // A retreating archer can finish a wave from the approach bridge.
      // Empty training grounds must advance even when the hero is outside.
      if (!o || (!o.drill && outside(this, o.B))) return;
      if (o.key === 'tide') {
        if (this.tide) return;
      } else if (o.key === 'watch') {
        const A = this.shrine;
        if (A.done === 'lost') {
          this.eventResetForAltar();
          this.ui.toast('The altar fell. Stand beside it to try again.', 4000);
        }
        if (A.done !== 'kept') return;
      } else if (o.key === 'east') {
        if (!this.parade.done) return;
        if (this.parade.lost) {
          this.parade = { i: this.bossAt, t: 3, lost: 0 };
          this.ui.toast('One escaped. Another procession is coming.', 3000);
          return;
        }
      } else {
        if (this.foes.some((e) => !e.dead && e.pack === 'court')) {
          o.quiet = 0;
          return;
        }
        // A fallen enemy under Second Verse can return after 0.9s.
        if ((o.quiet += dt) < 1.1) return;
        if (o.rounds && o.wave < o.rounds) return train(this, o);
        if (o.key === 'west' && o.wave < 2) {
          o.quiet = 0;
          this.courtWave();
          return;
        }
        if (o.locked) return;
        if (o.key === 'clue' && !solveLocal(this, o, dt)) return;
      }
      closeSite(this, o);
      this.objective = null;
      this.bossDead = true;
      this.s.clears++;
      this.p.flasks = 3;
      this.onClear();
      this.toss(this.make(2), this.p.x, this.p.z);
      this.coins(this.p.x, this.p.z, 8);
      this.world.callShip();
      if (o.rounds) this.ui.banner('Three rounds won', 'Open Combat report to review your path.', 'drill');
      else this.ui.banner('Passage secured', this.paths ? 'The way out is open. Follow the gold tip.' : 'The airship is alongside. Choose your next destination.');
      sfx('victory');
    }
    ebb(P) {
      super.ebb(P);
      if (this.run) this.run.ebb = true;
    }
    updateDescent() {
      const run = this.run;
      if (!run.stolen && this.parade?.done && !this.parade.lost) {
        run.stolen = true;
        this.ui.banner('Flame stolen', 'Release on the gleam to rain fire. Bind it at the altar to keep it.');
      }
      if (run.stolen && this.shrine?.done === 'kept' && !run.bound) {
        run.bound = true;
        this.ui.toast('The flame is bound. Ignace cannot reclaim it.');
      }
      if (!run.returned && run.stolen && !run.bound && this.boss?.hp <= this.boss?.max * 0.5) {
        run.returned = true;
        this.ui.say('That was never yours.');
      }
    }
  };
