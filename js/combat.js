// Dealing and taking damage, the player, and every skill.
import { T, glowMat, pbr, TAU, clamp, lerp, damp, angDiff, rand, pick } from './gfx.js';
import { DANGER, SPARK, FLAME, PUFF, FEATHER } from './fx.js';
import { INK, VIOLET, LILAC } from './fxskills.js';
import { RIM, RIM_K } from './hero.js';
import { hitSound, sfx, setMood, step } from './audio.js';
import { ageActions, canBufferRoll, clearActions, consumeRoll, coolingSoon, queueAction } from './action_buffer.js';
import { CHAIN_CAST, CHAIN_RELEASE, CHAIN_TRAVEL, dodgeTravel, drinkPortion, FULL_CHARGE, leaping, pulses, recoverSkills, releaseBlow, startDrink, swordPass, WHIRL_TAP, whirlStrike, whirlTime } from './combat_timing.js';
import { supportLog } from './lab_trace.js';
import { footing } from './footsteps.js';
import { altarPaused } from './mission_status.js';
import { rel } from './lift.js';
import { armFragment, echo, fragmentHit } from './fragments.js';
import * as D from './data.js';
import { actionSlot, FORK_SCALE, nightPower, roarGain, roarTime, swingFactor, whirlInterval } from './skill_rules.js';
import { finishing, lowLife, perfectStars, sureSwing } from './star_combat.js';
import { interceptingWisp, releaseFlock } from './shelf.js';
import { cancelOrchard } from './harvest.js';
import { cancelLamp, lampAI } from './lamplit_ai.js';
import { cancelStair, stairAI } from './stairway_ai.js';
import { WADE } from './lamplit.js';
import { clearPanels, strikeScenery, swingTargets } from './partitions.js';
import { trophyTarget } from './trophies.js';
import { arenaContact, arenaGuard, arenaPerfect, arenaSwing, prepareArena, syncArena } from './arena_combat.js';
import { arenaPreview } from './arena_paths.js';
import { arenaLine, armTechnique, crossroads, hookTargets, ironTree, passage, retinue, standard, wheelCentre } from './arena_techniques.js';
import { claimJudgement, flywheel, gateSwords, judge, warChoir } from './arena_crowns.js';

// how much a creature resists being thrown, and how hard the sword bites when it meets it
const WEIGHT = { cherub: 0.8, gardener: 1, maw: 1.8, graft: 1.5, porter: 1.6, wickrunner: 0.85, waxknight: 1.5, lampthief: 0.9, prefect: 1.1, page: 0.8, imp: 0.8, stall: 2.4, wisp: 0.55, choir: 0.8, votary: 1, candle: 1, weaver: 0.9, hart: 1.35, keeper: 1.5, runner: 0.8, sentinel: 1.5, solarius: 1.5, seraph: 1.1, bellbearer: 1.6, boss: 1.6 };
const FALL = ['Down you go', 'Mind the step', 'Long way down', 'Try flying', 'No railing'];

export const Combat = (Base) =>
  class extends Base {
    syncArena() { syncArena(this); }

    /* ---------- damage ---------- */
    // Scripted transitions have to survive both weapon hits and indirect damage.
    // Report only the part that landed to leech, secondary effects and the HUD.
    damageFoe(e, d) {
      if (e.labDummy) return d;
      const absorbed = Math.min(e.shield || 0, d);
      if (absorbed) e.shield -= absorbed;
      if (e.phaseFloor && d - absorbed >= e.hp - e.phaseFloor) {
        const taken = Math.max(0, e.hp - e.phaseFloor);
        e.hp -= taken;
        return taken + absorbed;
      }
      e.hp -= d - absorbed;
      return d;
    }
    hit(e, mult, o = {}) {
      if (e.dead || e.immune || e.born > 0.2) return;
      if (e.crowned) {
        const guard = interceptingWisp(e, o);
        if (guard) {
          this.num(e, 'Intercepted', 'dot');
          this.fx.ring(guard.x, guard.z, 1.2, 0xffda79, 0.35);
          return this.hit(guard, mult, o);
        }
      }
      const swingPower = mult;
      if (e.ward && !(mult = e.ward(mult, o))) return; // a guard or a parry has its say first
      const s = this.st,
        p = this.p;
      const chance = s.perfect && D.SKILLS[o.src] ? s.skillcrit : s.crit;
      const rolls = this.labHits;
      let crit = o.crit || (!o.dot && (rolls ? rolls.critical(chance) : Math.random() < chance)),
        d = (rolls ? rolls.weapon(s.min, s.max) : rand(s.min, s.max)) * mult * swingFactor(s, o.src);
      if (p.roar > 0) d *= 1.3;
      if (crit) d *= 1.5 + s.critd;
      if (e.vuln > 0) d *= e.kind === 'boss' ? 1.5 : 1.35;
      else if (this.bell?.perjury(e)) d *= 1.35;
      else if (e.dreadUntil > this.time) d *= 1.2;
      if (e.broke > 0) d *= 1.25;
      if (s.execute && e.hp < e.max * 0.3) d *= 1 + s.execute;
      d = Math.max(1, o.floor || 0, Math.round(d * this.dealt(e, o)));
      const shield = e.shield, lowTarget = finishing(e);
      d = this.damageFoe(e, d);
      if (!d) return;
      // Report the blow before any on-contact bonuses it releases. An
      // immediate follow-up can change this target's remaining life too.
      this.report?.strike(this.s, e, d, crit, o, s, p, lowTarget);
      // A repeated strike meets its own target's guard exactly once.
      if (o.bellSwing) this.bell.connect(o.bellSwing, e, swingPower);
      if (o.arena) arenaContact(this, o.arena, e);
      if (o.judgement) judge(this, o.judgement, e);
      if (p.arena?.attempt?.judgement && (o.arena?.id === 'attack' || (o.src === 'execute' && o.floor)))
        claimJudgement(this, e);
      if (o.gem) fragmentHit(this, e, o.gem);
      e.flash = 1;
      this.num(e, d, shield >= d ? 'ward' : crit ? 'crit' : o.dot ? 'dot' : '');
      if (e.horde) {
        this.alert(e);
        this.strew(e, d, crit, mult, o);
        return d;
      }
      const over = -e.hp / e.max; // how far past dead, for the messier ends
      this.alert(e);
      const source = o.launch || p,
        dx = e.x - source.x,
        dz = e.z - source.z,
        l = Math.hypot(dx, dz) || 1,
        big = e.kind === 'boss',
        wt = WEIGHT[e.kind] || 1,
        kn = ((o.knock ?? 4) * (big || e.labDummy ? 0 : e.elite && !(e.broke > 0) ? 0.35 : 1)) / wt;
      if (!o.dot) {
        // blows push along the sweep of the blade as well as straight back
        const sd = (o.side || 0) * 0.65,
          ux = dx / l + (dz / l) * sd,
          uz = dz / l - (dx / l) * sd,
          ul = Math.hypot(ux, uz) || 1;
        e.vx += (ux / ul) * kn;
        e.vz += (uz / ul) * kn;
        if (kn > 0.5) {
          e.kb = 0.45;
          e.kbSrc = o.src;
        }
        e.jolt = Math.max(e.jolt || 0, o.src === 'whirl' ? 0.03 : 0.05 + Math.min(2.4, mult) * 0.022);
        // Keep the swarm budget, but give a champion one clear impact
        // even if several smaller bodies took the same swing first.
        const loud = (this.loud = (this.loud || 0) + 1) < 7 || (e.elite && e.impactAt !== this.rt);
        if (loud && e.elite) e.impactAt = this.rt;
        const y = e.elite ? (e.y || 0) + Math.min(2.15, e.m.h * e.size * 0.48) : Math.min(1.5, e.m.h * 0.55),
          hx = e.x - (dx / l) * e.r * 0.8,
          hz = e.z - (dz / l) * e.r * 0.8,
          hv = Math.min(1.6, mult) * (crit ? 1.35 : 1);
        if (big) e.contact?.(hx, y, hz, crit);
        if (loud) this.fx.impact(hx, y, hz, dx / l, dz / l, { crit, big, power: hv, edge: this.hero.edge });
        else this.fx.sparks(hx, y, hz, 2, [this.hero.edge, 0xffffff], 12, dx / l, dz / l);
        // The execution has its own impact. Leave ordinary crowd hits intact.
        if (o.src !== 'execute' || !o.floor) sfx(hitSound(crit, o, this.bell), hv, this.pan(e.x));
        e.kx = (e.kx || 0) + (dx / l) * 5.5 * hv * (big ? 0.12 : e.elite ? 0.5 : 1);
        e.kz = (e.kz || 0) + (dz / l) * 5.5 * hv * (big ? 0.12 : e.elite ? 0.5 : 1);
        e.sqv = (e.sqv || 0) + (big ? 1 : 4) * hv;
        const up = o.lift || (e.y > 0.25 ? 3.2 : 0); // anything already in the air stays there a little longer
        if (up && !big && !e.labDummy && (!e.elite || e.broke > 0) && e.kind !== 'wisp') {
          e.vy = Math.max(e.vy || 0, up / Math.sqrt(wt));
          e.y = Math.max(e.y || 0, 0.01);
          e.stun = Math.max(e.stun, 0.55);
          this.cancel(e);
        }
        this.camKick(dx / l, dz / l, o.arrow ? (crit ? .065 : .022) : crit ? 0.22 : 0.08);
        {
          const bite = 0.7 + wt * 0.35 + (e.elite ? 0.2 : 0);
          this.freeze = Math.max(
            this.freeze,
            o.arrow ? (crit ? .026 : .009) : o.src === 'whirl' ? (crit ? 0.024 : 0.008) * bite : Math.min(0.13, (0.026 + Math.min(3, mult) * 0.016 + (crit ? 0.034 : 0)) * bite),
          );
        }
        this.shake(o.arrow ? (crit ? .12 : .045) : crit ? 0.3 : 0.14);
        if (crit) this.post.kick = Math.max(this.post.kick, big ? 0.4 : 0.25);
      }
      if (o.stun && !big) {
        e.stun = Math.max(e.stun, o.stun * (e.elite ? 0.5 : 1));
        this.cancel(e);
      }
      this.onHit(e, d, crit, o);
      if (big && e.hp > 0 && !e.dead) {
        const bonus = D.riposteDamage(e, d, o);
        if (bonus) this.harm(e, bonus, 'riposte');
      }
      if (e.hp <= 0) {
        if (!e.dead) this.slay(e, over, o.src);
      } else if (!o.dot && e.guard) this.batter(e, mult * (crit ? 1.4 : 1) * (o.guard ?? (o.src === 'whirl' ? 1.15 : 1)));
      return d;
    }
    // Every blow chips at a creature's balance. Lesser ones reel; champions crack open and wait for the end.
    batter(e, v) {
      if (e.broke > 0) return;
      e.pz += v;
      e.pzT = 2.4;
      if (e.pz < e.guard) return;
      e.pz = 0;
      if (!e.elite) {
        if (e.kind === 'boss' || e.st === 'charge') return;
        e.stun = Math.max(e.stun, e.kind === 'hart' ? 0.7 : 0.42);
        e.sqv = (e.sqv || 0) + 5;
        e.guard *= 1.35; // each time it learns to stand firmer
        return this.cancel(e);
      }
      e.broke = 3.6;
      e.stun = 0;
      e.shield = 0;
      this.cancel(e);
      // Scatter from the struck side of the larger model, not inside it.
      const dx = this.p.x - e.x, dz = this.p.z - e.z;
      const reach = e.r * 0.8 / (Math.hypot(dx, dz) || 1);
      const x = e.x + dx * reach, z = e.z + dz * reach;
      const y = (e.y || 0) + Math.min(2.65, e.m.h * e.size * 0.56);
      this.num(e, 'Broken', 'crit');
      this.fx.shards(x, y, z, 14, [0xffffff, 0xffd98a, 0xffc45a], 8);
      this.fx.sparks(x, y, z, 20, [0xffc45a, 0xfff0c0], 15);
      this.fx.ring(e.x, e.z, 3.4, 0xffd070, 0.5);
      this.post.wave(e.x, 1, e.z, 0.7, this.cam);
      this.freeze = Math.max(this.freeze, 0.11);
      this.shake(0.5);
      this.punch(0.7);
      sfx('guardbreak', 1, this.pan(e.x));
      this.tip('broke', 'Guard broken. Face the champion and press Attack.');
    }
    // a line of advice, once in a lifetime
    tip(id, text) {
      const t = (this.s.tips ??= {});
      // one thing at a time: what is passed over now is said the next time it happens
      if (t[id] || this.time - (this.tipT ?? -9) < 6 || (id === 'gleam' && this.s.lvl < 3)) return;
      t[id] = 1;
      this.tipT = this.time;
      this.ui.toast(text, 3200);
    }
    mend(v) {
      const missing = this.st.life - this.p.hp;
      if (this.p.dead || this.p.hp <= 0 || missing <= 0) return;
      this.heal(this.boss ? D.bossRecovery(this.boss, this.time, this.st.life, Math.min(missing, v)) : v, 1);
    }
    heal(v, quiet) {
      const p = this.p;
      if (p.dead) return;
      const prior = p.hp;
      p.hp = Math.min(this.st.life, p.hp + v);
      if (this.report?.result === 'live') supportLog(this.report).healing += Math.max(0, p.hp - prior);
      if (!quiet) this.num({ x: p.x, z: p.z }, '+' + Math.round(v), 'heal');
    }
    cancel(e) {
      if (e.crop || e.hedge) cancelOrchard(this, e);
      if (lampAI[e.kind]) cancelLamp(this, e);
      else if (stairAI[e.kind]) cancelStair(this, e);
      if (e.flock) releaseFlock(e);
      if (e.secondFan) e.secondFan = null;
      if (e.pillars) {
        for (const pillar of e.pillars) this.fx.kill(pillar.mark);
        e.pillars = null;
      }
      if (e.kind === 'mason' && (e.jet || e.dead)) {
        e.jet = null;
        clearPanels(this, e);
      }
      e.hush?.();
      if (e.tele) {
        this.fx.kill(e.tele);
        e.tele = null;
      }
      if (e.st === 'wind' || e.st === 'charge') {
        e.st = 'chase';
        e.cd = 1;
      }
      if (e.m.atk > 0) e.m.host?.interrupt?.();
      e.m.atk = 0;
    }
    alert(e) {
      if (e.st !== 'idle' && e.st !== 'march') return;
      if (e.st === 'march') sfx('choir');
      else sfx(e.horde ? 'alert_wisp' : 'alert_' + (e.d.voice || e.kind), 1, this.pan(e.x));
      for (const f of this.foes)
        if (f.pack === e.pack && (f.st === 'idle' || f.st === 'march')) {
          f.st = 'chase';
          f.cd = rand(0.4, 1.4);
          // a start of surprise
          f.sqv = (f.sqv || 0) - 5;
          if (f.kind !== 'wisp' && !(f.y > 0)) {
            f.vy = rand(2.4, 3.8);
            f.y = 0.01;
          }
        }
    }
    // over the edge: the full reward, and a long fall
    fell(e, dx, dz) {
      const v = Math.max(6.5, Math.hypot(e.vx, e.vz)),
        l = Math.hypot(dx, dz) || 1;
      this.num(e, pick(FALL), 'crit');
      this.fallers.push({
        e,
        vx: (dx / l) * v,
        vz: (dz / l) * v,
        vy: 4.5 + (e.vy || 0) * 0.5,
        y: e.y || 0,
        w: rand(4, 8) * (Math.random() < 0.5 ? -1 : 1),
      });
      if (!e.m.swarm) sfx('finish');
      e.fell = true;
      this.slay(e, 0, e.kbSrc);
    }
    updateFallers(dt) {
      for (const f of this.fallers) {
        const e = f.e;
        f.vy -= 22 * dt;
        f.y += f.vy * dt;
        e.m.root.position.x += f.vx * dt;
        e.m.root.position.z += f.vz * dt;
        e.m.root.position.y = f.y;
        e.m.root.rotation.x += f.w * dt;
        if (f.y > -16) continue;
        f.done = true;
        const q = e.m.root.position;
        this.fx.burst(q.x, q.y, q.z, 14, [0xffdf9a, 0xffffff], 7, { s: 0.6, l: 0.9 });
        e.m.free();
      }
      if (this.fallers.some((f) => f.done)) this.fallers = this.fallers.filter((f) => !f.done);
    }
    // something flew into something solid
    slam(e, nx, nz, solid) {
      const v = Math.hypot(e.vx, e.vz);
      e.kb = 0;
      e.vx = nx * v * 0.25;
      e.vz = nz * v * 0.25;
      e.sqv = (e.sqv || 0) + 7;
      this.fx.dust(e.x - nx * e.r, e.z - nz * e.r, 7, 0.9);
      this.camKick(-nx, -nz, 0.14);
      this.shake(0.28);
      sfx('boom', 0.35, this.pan(e.x));
      e.stun = Math.max(e.stun, e.elite ? 0.3 : 0.7);
      this.cancel(e);
      if (solid) this.hit(e, 0.7, { knock: 0, src: 'slam' });
    }
    slay(e, over = 0, src) {
      if (e.dead) return; // your thorns may have been quicker
      e.dead = true;
      if (e.snap) return e.snap(e); // a thing in a boss fight, not a creature
      this.cancel(e);
      if (e.beam) {
        e.beam.removeFromParent();
        e.beam = null;
      }
      const p = this.p,
        s = this.s,
        w = e.kind === 'boss';
      if (w) return this.bossDie(e);
      if (e.horde) return this.reap(e, over, 0, { src });
      s.kills++;
      sfx('shatter_' + (e.elite ? 'elite' : e.d.voice || e.kind), 1, this.pan(e.x));
      p.streak = p.streakT > 0 ? p.streak + 1 : 1;
      p.streakT = 1;
      if (p.streak === 8) {
        this.freeze = Math.max(this.freeze, 0.07);
        this.punch(0.8);
        this.fx.ring(p.x, p.z, 5.5, LILAC, 0.5);
        this.post.wave(p.x, 0.6, p.z, 0.8, this.cam);
        this.buzz(14);
        sfx('finish');
      }
      const y = Math.min(1.4, e.m.h * 0.5),
        dx = e.x - p.x,
        dz = e.z - p.z,
        l = Math.hypot(dx, dz) || 1;
      if (!e.fell) {
        // The cached whole-body shatter still has the Keeper's basin.
        if (e.m.host?.basin?.gone) this.fx.shards(e.x, y, e.z, 27, [0xffedd1, 0x965c26, 0xffda97], 8);
        else this.fx.shatter(e.m.kind ?? e.d.body ?? e.kind, e.m.root, dx / l, dz / l, (e.elite ? 1.35 : 1) + Math.min(0.5, over * 0.5));
      }
      this.fx.slain(e.x, y, e.z, dx / l, dz / l, !!e.elite);
      const last = !this.foes.some((f) => f !== e && !f.dead && f.pack === e.pack);
      if (e.elite || (last && e.pack !== 'd' && e.kind !== 'wisp' && !this.boss && !this.pending(e.plat))) this.finish(e);
      if (e.pack === 'parade' && this.parade) {
        this.parade.x = e.x;
        this.parade.z = e.z;
      }
      if (e.elite) {
        this.shake(0.6);
        this.freeze = 0.12;
        this.post.wave(e.x, 1, e.z, 1, this.cam);
        sfx('boom');
      }
      if (!e.fell) e.m.free();
      this.foes = this.foes.filter((f) => f !== e);
      this.mourn(e, over);
      this.xp(e.d.xp * (e.elite ? 5 : 1) * (e.xpk ?? 1) * D.scaleXp(this.threat));
      if (!e.weak || Math.random() < 0.3) this.drop(e);
      this.onSlay(e, src);
      if (this.st.killheal) this.heal(this.st.life * this.st.killheal, 1);
      p.um = Math.min(100, p.um + 2);
      p.sip += (e.elite ? 6 : e.weak ? 0.35 : 1) * (1 + (this.st.sipx || 0));
      if (p.sip >= 12) {
        p.sip -= 12;
        if (p.flasks < 3 && !this.crownLive) {
          p.flasks++;
          this.ui.toast('Duskwater refilled');
        }
      }
      if (this.st.myth.crown && p.cds.night > 0) p.cds.night -= 1;
      if (this.st.myth.heart && !e.chainKill) {
        const x = e.x,
          z = e.z;
        this.after(0.12, () => {
          this.fx.blast(x, z, 3.6, INK, LILAC, 0.45);
          this.fx.crest(x, z, 0.5, 3, 1.5, INK, LILAC, { dur: 0.45, lean: 0.4 });
          this.fx.burst(x, 1, z, 10, [INK, VIOLET], 7);
          this.near(x, z, 3, (f) => {
            f.chainKill = true;
            this.hit(f, 0.9, { knock: 5, credit: 'heart' });
            if (!f.dead) f.chainKill = false;
          });
        });
      }
      if (!this.foes.some((f) => f.plat === e.plat) && !this.cleared[e.plat] && this.world.lay.P[e.plat] && !this.pending(e.plat)) {
        this.cleared[e.plat] = 1;
        if (this.world.lay.P[e.plat].kind !== 'dock') {
          // A quiet court can still have another wave or a puzzle left.
          if (e.plat !== this.bossAt && !(this.time - this.ebbT < 5)) this.ui.toast('The light here is out');
          p.flasks = Math.min(3, p.flasks + 1);
        }
      }
    }
    // what a death does to those standing near it
    mourn(e, over) {
      // Doves borrow Wisp movement. One casualty should sever its own
      // strand, without a Wisp chain reaction or random fear in the flock.
      if (e.leader?.who === 'doves') return;
      const x = e.x,
        z = e.z;
      if (e.kind === 'wisp' && !e.spent) {
        // a popped wisp sets off its neighbours, one after another
        this.after(0.07, () => {
          this.near(x, z, 1.4, (f) => {
            if (f.kind === 'wisp') this.hit(f, 0.3, { dot: 1, floor: Math.ceil(e.max * 0.55) });
          });
        });
      } else if (!e.fell && over > 0.3 && !e.shard) {
        // porcelain killed much harder than it needed becomes shrapnel
        this.fx.shards(x, 1, z, 10, [0xffffff, 0xffe9d8], 11);
        this.after(0.06, () =>
          this.near(x, z, 2.5, (f) => {
            f.shard = true;
            this.hit(f, Math.min(0.9, 0.3 + over * 0.4), { knock: 3, src: 'shard', crit: false });
            if (!f.dead) f.shard = false;
          }),
        );
      }
      const lead = e.elite && e.pack !== 'boss';
      for (const f of this.foes) {
        if (f.dead || f.pack !== e.pack || f.kind === 'boss' || f.st === 'idle') continue;
        if (e.kind === 'candle' && f.emp > 0) {
          f.emp = f.shield = 0;
          f.stun = Math.max(f.stun, f.elite ? 0.4 : 0.9);
          this.cancel(f);
          this.num(f, 'Snuffed', 'dot');
        }
        if (Math.hypot(f.x - x, f.z - z) > (lead ? (f.horde ? 8 : 14) : 6)) continue;
        if (lead) {
          f.fear = rand(1.1, 1.7);
          this.cancel(f);
        } else if (f.st === 'chase' && !e.weak && !f.elite && Math.random() < 0.4) f.fear = Math.max(f.fear, rand(0.25, 0.5));
        else continue;
        f.sqv = (f.sqv || 0) - 4;
      }
    }
    xp(v) {
      if (this.practice?.fixedLevel) return;
      const s = this.s;
      if (this.report?.spoils) this.report.spoils.xp += v;
      if (s.lvl >= D.LEVEL_CAP) return;
      s.xp += v;
      while (s.xp >= D.xpFor(s.lvl) && s.lvl < D.LEVEL_CAP) {
        s.xp -= D.xpFor(s.lvl);
        s.lvl++;
        if (s.lvl === D.LEVEL_CAP) s.xp = 0;
        s.pts++;
        this.stats();
        if (!this.p.dead) this.p.hp = this.st.life;
        sfx('level');
        this.fx.levelUp(this.p);
        const k = D.ORDER.find((q) => D.SKILLS[q].lvl === s.lvl);
        this.ui.level(s.lvl, k);
      }
    }
    // For boss attacks that resolve their own collision.
    bossHit(dmg, src, move) {
      return this.hurt(dmg, src, 'boss', move);
    }
    hurt(d, src, telegraph, move) {
      const p = this.p;
      // A blow already in flight cannot hit while the Tide hides controls.
      if (p.dead || this.mode !== 'play' || this.cine?.tide) return false;
      // In invulnerable practice, rolling through a blow should give
      // the same timing feedback as rolling just clear of its mark.
      if (p.inv > 0) {
        if (p.act?.id === 'dodge' && p.act.t < 0.26) this.perfect();
        return false;
      }
      const safe = this.practice?.safe;
      if (!safe && this.slip()) return false;
      const s = this.st;
      const boss = telegraph === 'boss' && this.boss;
      const power = boss && boss.dmg > 0 ? d / boss.dmg : 0;
      const lethal = boss && D.lethalMove(boss.who, move);
      const guard = p.arena && d > 0 && !lethal && !src?.self && !src?.omen ? arenaGuard(this) : 1;
      if (safe) return false;
      // Scale once after identifying the move's native force. A fragment
      // paid in the hero's own life already scales with their equipment.
      const field = this.labScale ?? 1;
      if (!src?.self && !lethal) d *= field;
      d *= D.telegraphScale(telegraph, this.s.first);
      const raw = lethal ? Math.max(s.life, d) : boss ? D.bossImpact(d, s.life, power) : d;
      if (lethal) d = raw;
      else {
        d *= 1 - s.armour / (s.armour + D.armourAt(this.threat) * field);
        if (boss) d = D.bossImpact(d, s.life, power);
        if (p.act?.id === 'whirl' && s.stormeye) d *= 0.8;
        if (s.eclipse && lowLife(s, p)) d *= 0.8;
        if (leaping(p)) d *= 0.5;
        d = this.taken(d * guard);
      }
      // A ward can absorb a whole blow. The minimum one life applies
      // only to damage that gets through. Contact still triggers thorns.
      if (d > 0) d = Math.max(1, Math.round(d));
      this.report?.starLog?.wound(s, p, src, d, lethal);
      this.report?.wound(this.s, src, telegraph, raw, d, p.hp, s.life, move);
      // Give a struck hero time to leave a beam or overlapping volleys.
      p.inv = Math.max(p.inv, telegraph === 'boss' ? 0.44 : 0.28);
      if (!d) {
        this.num({ x: p.x, z: p.z }, 'Warded', 'ward');
        this.onHurt(0);
        return true;
      }
      p.hp -= d;
      this.num({ x: p.x, z: p.z }, '-' + d, 'hurt');
      this.hero.mat.userData.u.uFlashC.value.set(DANGER);
      this.hero.mat.userData.u.uFlash.value = 0.6;
      if (src && src.x !== undefined) {
        const dx = p.x - src.x,
          dz = p.z - src.z,
          l = Math.hypot(dx, dz) || 1,
          k = Math.min(1.6, d / (s.life * 0.12));
        this.hero.flinch?.(dx / l, dz / l);
        this.camKick(dx / l, dz / l, 0.2 * k);
        if (!s.immovable && (!p.act || p.act.id === 'attack')) {
          p.vx += (dx / l) * 3.2 * k;
          p.vz += (dz / l) * 3.2 * k;
        }
      }
      this.shake(0.5);
      this.freeze = Math.max(this.freeze, 0.04);
      this.post.kick = Math.max(this.post.kick, 0.6);
      this.buzz(25);
      sfx('hurt', d / s.life);
      this.ui.hurt();
      this.onHurt(d);
      if (p.hp <= 0 && !this.cheat()) this.die();
      return true;
    }
    // Resolves a blow: inside(x, z) says whether a spot is under it. Slipping out just in time counts for something.
    blow(e, inside, dmg, telegraph = e?.kind === 'boss' ? 'boss' : e?.horde ? 'tide' : 'enemy', move) {
      const p = this.p,
        a = p.act;
      if (e?.emp > 0) dmg *= 1.2;
      if (e?.prey?.on && !e.hitAltar && Math.hypot(e.prey.x - e.x, e.prey.z - e.z) < 2.9) {
        // A rush checks contact repeatedly, sometimes several times per frame.
        // It can scar the altar once, until the next wind-up.
        if (e.st === 'charge') e.hitAltar = true;
        this.scar(e.prey, dmg);
      }
      if (inside(p.x, p.z)) return this.hurt(dmg, e, telegraph, move);
      if (a?.id === 'dodge' && a.t < 0.26 && inside(a.x0, a.z0)) this.perfect();
      return false;
    }
    perfect() {
      const p = this.p;
      if (p.act.clean || p.cleanT > 0) return;
      if (this.report?.result === 'live') supportLog(this.report).perfects++;
      p.act.clean = true;
      if (p.arena) arenaPerfect(this);
      p.cleanT = 0.9;
      p.inv = Math.max(p.inv, 0.5);
      sureSwing(p);
      const rolls = p.dodges, roar = p.roar;
      const saved = perfectStars(this.st, p, this.s.mods.leap === 'twice' && this.cdOf('leap'));
      const log = this.report?.starLog;
      if (log && this.st.thread) log.refund(p.dodges - rolls, saved);
      if (log && p.roar > roar) log.row('wK').extended += p.roar - roar;
      if (this.boss) this.boss.riposte = 3;
      p.um = Math.min(100, p.um + 18);
      this.focus = 0.75;
      this.num(p, 'Perfect', 'crit');
      this.fx.ring(p.x, p.z, 4.2, LILAC, 0.45);
      this.fx.sparks(p.x, 1, p.z, 16, [LILAC, 0xffffff], 13);
      this.fx.burst(p.x, 0.9, p.z, 12, [INK, VIOLET, 0xffffff], 6);
      this.post.wave(p.x, 0.8, p.z, 0.9, this.cam);
      this.post.kick = Math.max(this.post.kick, 0.8);
      this.punch(0.5);
      this.buzz(16);
      sfx('ready');
      sfx('finish');
      if (this.boss) this.tip('riposte', this.quiver ? 'Perfect dodge. Shoot the boss within 3 seconds to riposte.' : 'Perfect dodge. Swing at the boss within 3 seconds to riposte.');
      else this.tip('perfect', this.quiver ? 'Perfect dodge. Shoot within 3 seconds for a critical hit' : 'Perfect dodge. Swing within 3 seconds for a critical hit');
    }
    die() {
      this.quiver?.clear();
      this.bell?.clear();
      clearActions(this.p);
      this.report?.stop('death', this.s);
      const p = this.p;
      p.arena = p.standard = null;
      p.hp = 0;
      p.dead = 1;
      if (trophyTarget(this.s) && !this.s.trophyLost) {
        this.s.trophyLost = true;
        this.save();
      }
      p.act = null;
      this.hero.stop();
      this.hero.lift = this.hero.tumble = 0;
      this.slow = 0.25;
      sfx('death');
      if (!this.boss) setMood(0, { tide: -1 });
      this.fx.burst(p.x, 1, p.z, 40, [INK, VIOLET, LILAC], 7, { vy: 4, l: 1.4 });
      this.after(0.55, () => this.over());
    }
    over() {
      if (!this.p.dead || this.mode !== 'play') return;
      this.slow = 1;
      this.mode = 'dead';
      this.ui.died();
    }
    revive() {
      const p = this.p,
        L = this.world.lay;
      this.bell?.begin();
      this.bolts = [];
      clearActions(p);
      if (this.cine) {
        this.cine = null;
        this.ui.cine(false);
      }
      if (this.boss) {
        const b = this.boss;
        this.boss = null;
        this.openRing();
        b.dead = true;
        this.bossHush(b);
        this.cancel(b);
        b.m.free();
        this.fx.clear();
        this.tasks = [];
        this.foes = this.foes.filter((f) => (f !== b && f.pack !== 'boss') || (f.m.free(), false));
        this.seen[this.bossAt] = 0;
        setMood(0);
        // another body for the next try, compiled now rather than in the middle of the entrance
        this.summon();
        this.prime();
      }
      p.x = this.check.x;
      p.z = this.check.z;
      p.hp = this.st.life;
      p.um = 50;
      p.dead = 0;
      this.syncArena();
      p.inv = 2;
      p.flasks = 3;
      p.act = null;
      p.mx = p.mz = p.vx = p.vz = 0;
      this.focus = this.closeT = 0;
      this.eventReset();
      // Rise starts a fresh attempt. Charge pools are cooldowns too.
      p.cds = {};
      p.dodges = this.st.motion ? 2 : 1;
      p.leaps = 2;
      p.dodgeT = p.leapT = p.cleanT = 0;
      p.roar = p.drink = p.sureT = 0;
      p.sure = false;
      p.combo = p.comboT = p.streak = p.streakT = 0;
      p.denyT = null;
      this.hero.spin = 0;
      for (const f of this.foes) {
        this.cancel(f);
        if (f.kind === 'runner') f.called = false;
        f.fear = f.broke = 0;
        if (f.st === 'march') continue;
        f.x = f.hx;
        f.z = f.hz;
        f.st = 'idle';
        f.enter = null;
        f.y = f.vy = f.born = 0;
        f.prey = null;
        f.hp = Math.max(f.hp, f.max * 0.5);
      }
      this.hero.root.visible = true;
      this.mode = 'play';
      this.slow = 1;
      this.fx.beam(p.x, p.z, 1.3, VIOLET, 0.8);
    }

    /* ---------- player ---------- */
    can(id) {
      id = actionSlot(this, id);
      const p = this.p,
        k = D.SKILLS[id];
      if (this.boss?.sealed === id) return 'cd';
      if (this.s.lvl < k.lvl) return 'lvl';
      if (this.quiver && id === 'fissure' && !this.quiver.callable) return this.quiver.count ? 'cage' : 'arrows';
      if (this.quiver && id === 'leap' && this.s.mods.leap === 'grapnel' && !this.quiver.chains.hook) return 'grapnel';
      if (id === 'leap' && this.s.mods.leap === 'twice' ? p.leaps < 1 : p.cds[id] > 0) return 'cd';
      const need = this.bell?.need(id);
      if (need) return need;
      if (!this.canPay(id)) return this.st.blood ? 'hp' : 'um';
      return '';
    }
    press(id) {
      id = actionSlot(this, id);
      const p = this.p;
      if (this.mode !== 'play' || !p || p.dead || this.cine?.lock || this.paused || this.leaving) return;
      if (id === 'dodge' && !canBufferRoll(p, this.dodgeRate())) {
        this.ui.deny('dodge', 'cd');
        return;
      }
      queueAction(p, id);
    }
    flask() {
      const p = this.p;
      if (p && this.st.myth.oath) return this.drinkOath();
      if (!p || p.dead || p.flasks < 1 || p.drink > 0 || p.hp >= this.st.life) return sfx('deny');
      p.flasks--;
      const upfront = startDrink(p, this.flaskMul(), this.st.bottled);
      if (upfront) this.heal(this.st.life * 0.5 * upfront, 1);
      this.onDrink();
      sfx('drink');
      this.num(p, 'Duskwater', 'heal');
    }
    startDodge() {
      const p = this.p,
        max = this.st.motion ? 2 : 1;
      p.dodges = Math.min(p.dodges, max);
      if (p.dodges < 1 || leaping(p)) return false;
      // A late execution holds the opening for its own wind-up. On a
      // successful cancel, remove only that extension on the world clock.
      const interrupted = p.act;
      if (interrupted?.guardFx) this.fx.kill(interrupted.guardFx);
      if (interrupted?.id === 'execute' && !interrupted.fired && interrupted.extension > 0 && !interrupted.tgt.dead)
        interrupted.tgt.broke = Math.max(0, interrupted.tgt.broke - interrupted.extension);
      if (this.report?.result === 'live') supportLog(this.report).dodges++;
      if (this.st.motion) this.report?.starLog?.roll(p.dodges);
      p.dodges--;
      consumeRoll(p);
      const i = this.in,
        m = Math.hypot(i.mx, i.my) > 0.2,
        a = m ? Math.atan2(i.mx, i.my) : this.hero.face;
      p.act = { id: 'dodge', t: 0, dur: 0.44, a, x0: p.x, z0: p.z };
      if (!p.arena) this.syncArena();
      if (p.arena) prepareArena(this, p.act);
      p.inv = Math.max(p.inv, 0.38);
      this.hero.face = a;
      this.hero.spin = 0;
      this.hero.play('roll', 0.44);
      sfx('dodge');
      if (this.st.motion) sureSwing(p, 'motion');
      this.onDodge();
      this.fx.dashAway(p.x, p.z, a);
      if (this.st.myth.wing) {
        const x = p.x,
          z = p.z;
        this.fx.pool(x, z, 1.6, 0.6);
        this.fx.scatter(FEATHER, x, 1, z, 9, [INK, 0x4b2580, LILAC], 4, { g: 1.2, s0: 0.45, s1: 0.85 });
        this.after(0.5, () => {
          this.fx.scatter(FEATHER, x, 0.6, z, 14, [INK, 0x4b2580, LILAC], 9, { g: 1.4, s0: 0.45, s1: 0.9 });
          this.fx.gust(x, z, 0, 3.6, TAU, VIOLET, 0xe2ccff);
          this.boom(x, z, 3, 1.6, { credit: 'wing' });
        });
      }
      return true;
    }
    boom(x, z, r, mult, o = {}) {
      if (o.src === 'leap') this.fx.leapLand(x, z, r);
      else if (o.src !== 'night') this.fx.boom(x, z, r, clamp(mult / 4, 0, 0.6), o.c);
      strikeScenery(this, x, z, r);
      this.near(x, z, r, (e) => this.hit(e, mult, { knock: 9, lift: mult > 2 ? 6.5 : 0, ...o }));
      this.post.wave(x, 0.5, z, Math.min(1.4, r * 0.26), this.cam);
      this.punch(-0.5);
      this.shake(0.45);
      sfx('boom', 1, this.pan(x));
    }
    start(id) {
      id = actionSlot(this, id);
      const p = this.p,
        h = this.hero,
        s = this.st,
        sp = (1 + s.aspd) * (p.roar > 0 ? 1.2 : 1),
        k = D.SKILLS[id];
      if (!p.arena) this.syncArena();
      if (id === 'attack') {
        if (this.quiver) return this.quiver.start(id, sp, false);
        const candidates = swingTargets(this),
          assisted = this.aim(candidates),
          t = this.reach(assisted, candidates),
          steer = t && (this.in.touch || !this.in.ground) && (t.broke > 0 || p.tgt?.broke > 0),
          t0 = steer ? Math.atan2(t.x - p.x, t.z - p.z) : assisted;
        if (steer) p.tgt = t;
        h.face = t0;
        h.tumble = 0; // out of a roll before it has gone all the way round
        if (t?.broke > 0) return this.execute(t);
        const n = p.comboT > 0 ? p.combo : 0,
          dur = (n === 2 ? 0.66 : 0.5) / sp;
        p.act = { id, n, t: 0, dur, at: n === 2 ? 0.53 : 0.4, fired: false, tgt: t, face: t0 };
        if (p.arena) prepareArena(this, p.act);
        h.play('swing' + n, dur);
        p.combo = (n + 1) % 3;
        p.comboT = dur + 0.6 + (s.combo || 0);
        // with nobody to step to, the swing still carries you forward
        if (!t) {
          const v = n === 2 ? 5.5 : 3.6;
          p.vx += Math.sin(h.face) * v;
          p.vz += Math.cos(h.face) * v;
        }
        return;
      }
      const why = this.can(id);
      if (why) {
        if (p.denyT !== id + why) {
          p.denyT = id + why;
          sfx('deny');
          this.ui.deny(id, why);
          this.after(0.5, () => {
            p.denyT = null;
          });
        }
        p.buf = null;
        return;
      }
      // A Debt Remembered belongs to this cast, including delayed
      // impacts. A later cast must neither cancel it nor borrow it.
      if (p.act?.guardFx) this.fx.kill(p.act.guardFx);
      if (this.bell) return this.bell.start(id, sp);
      const debt = s.myth.debt && p.um >= 99;
      if (this.quiver) return this.quiver.start(id, sp, debt);
      if (id !== 'whirl') {
        this.pay(id);
        if (id === 'leap' && this.s.mods.leap === 'twice') {
          p.leaps--;
        } else p.cds[id] = this.cdOf(id);
      }
      h.spin = h.tumble = 0;
      if (id !== 'roar') h.face = this.aim();
      if (id === 'fissure') {
        p.act = { id, t: 0, dur: 0.56 / sp, at: 0.52 };
        h.play('slam', 0.56 / sp);
      }
      if (id === 'whirl') {
        p.act = { id, t: 0, dur: 1e9, tick: 0, n: 0, spun: 0 };
        h.play('spin', 1e9);
      }
      if (id === 'leap') {
        let tx, tz;
        const R = s.narrowGate ? 5 : 9,
          i = this.in,
          t = this.target(R + 1);
        if (!i.touch && i.ground) {
          tx = i.ground.x;
          tz = i.ground.z;
        } else if (t) {
          tx = t.x - Math.sin(h.face) * 0.8;
          tz = t.z - Math.cos(h.face) * 0.8;
        } else {
          tx = p.x + Math.sin(h.face) * 7;
          tz = p.z + Math.cos(h.face) * 7;
        }
        const d = Math.hypot(tx - p.x, tz - p.z),
          q = Math.min(1, R / (d || 1)),
          to = { x: p.x + (tx - p.x) * q, z: p.z + (tz - p.z) * q },
          g = this.world.clampPos(this.paths ? this.paths.reach(p.x, p.z, to.x, to.z) : to); // over heads, but not over walls
        p.act = { id, t: 0, dur: 0.72, x0: p.x, z0: p.z, x1: g.x, z1: g.z };
        h.play('leap', 0.78);
        p.inv = Math.max(p.inv, 0.55);
        sfx('leap');
        this.fx.eclipse(p, g.x, g.z, 3.5 * (1 + s.area), 0.56);
      }
      if (id === 'chain') {
        p.act = { id, t: 0, dur: CHAIN_CAST, at: CHAIN_RELEASE };
        h.play('throw', CHAIN_CAST);
      }
      if (id === 'roar') {
        p.act = { id, t: 0, dur: 0.62, at: 0.42, restores: roarGain(s) };
        h.play('roar', 0.62);
      }
      if (id === 'night') {
        p.act = { id, t: 0, dur: 0.7, at: 0.5 };
        h.play('night', 0.7);
        sfx('night');
        p.inv = Math.max(p.inv, 0.5);
      }
      if (debt) p.act.debt = true;
      if (p.arena) {
        prepareArena(this, p.act);
        armTechnique(this, p.act);
      }
      armFragment(this.s, p.act);
      this.onSkill(id);
    }
    // who a swing at this angle is meant for, if they are near enough to step to
    reach(f, candidates = swingTargets(this)) {
      const p = this.p, i = this.in,
        far = i.touch ? 5.6 : 4.2, pointer = !i.touch && i.ground,
        stick = !pointer && Math.hypot(i.mx, i.my) > 0.25,
        facing = pointer ? f : stick ? Math.atan2(i.mx, i.my) : this.hero.face;
      let assisted = null, score = far, hasBreak = false;
      let open, best = Infinity, directed, miss = Infinity, torso, closest = Infinity;
      for (const e of candidates) {
        if (e.dead || e.born > 0) continue;
        const d = Math.hypot(e.x - p.x, e.z - p.z) - e.r;
        if (d > far) continue;
        const bearing = Math.atan2(e.x - p.x, e.z - p.z),
          a = Math.abs(angDiff(f, bearing)),
          offset = Math.abs(angDiff(facing, bearing)),
          directScore = offset * 12 + d;
        // A nearer body can win both auto aim and the previous target's
        // bonus. Keep a Broken champion directly in front within reach.
        if (e.broke > 0) hasBreak = true;
        if (e.broke > 0 && offset <= 0.25 && directScore < best) {
          open = e;
          best = directScore;
        }
        // A deliberate click on another foe, or steering straight at one
        // away from the opening, still asks for that ordinary swing.
        if (pointer && a <= 0.75) {
          const gap = Math.hypot(pointer.x - e.x, pointer.z - e.z);
          if (gap <= e.r && gap < miss) { directed = e; miss = gap; }
          // UI.pointer intersects the ray at one unit above the court.
          // A click on a giant's chest can land well past that footprint.
          // Check the same ray at torso height, behind any direct click.
          if (e.broke > 0 && i.seen && gap > e.r) {
            const c = this.cam.position;
            const y = rel(e.x, e.z) + (e.y || 0) + e.m.h * e.size * 0.45;
            const k = (y - 1) / (c.y - 1);
            const dx = pointer.x + (c.x - pointer.x) * k - e.x;
            const dz = pointer.z + (c.z - pointer.z) * k - e.z;
            const gapAtChest = Math.hypot(dx, dz);
            if (gapAtChest < e.r * 0.75 && gapAtChest < closest) {
              torso = e;
              closest = gapAtChest;
            }
          }
        } else if (stick && offset <= 0.18 && directScore < miss) {
          directed = e;
          miss = directScore;
        }
        if (a > 0.75) continue;
        const s = d + a * 1.5 - (e === p.tgt ? 1.5 : 0) - (e.broke > 0 ? 3 : 0);
        if (s < score) {
          score = s;
          assisted = e;
        }
      }
      if (hasBreak && directed && (pointer || !open)) return directed;
      return torso || open || assisted;
    }
    // keeps a swing honest: turns with the target and closes the gap so the blade lands where it was meant to
    stalk(a, dt) {
      const p = this.p,
        h = this.hero,
        e = a.tgt;
      if (!e || e.dead || a.fired) return;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = Math.hypot(dx, dz),
        want = e.r + (a.id === 'execute' ? 1.3 : a.n === 2 ? 1.75 : 1.45),
        left = Math.max(0.02, a.at * a.dur - a.t);
      h.face += angDiff(h.face, Math.atan2(dx, dz)) * (1 - Math.exp(-16 * dt));
      const gap = d - want;
      if (gap <= 0) return;
      const v = Math.min(gap / Math.max(dt, left * 0.55), a.id === 'execute' ? 26 : 17);
      p.x += (dx / d) * v * dt;
      p.z += (dz / d) * v * dt;
    }
    execute(e) {
      const p = this.p,
        h = this.hero;
      const extension = Math.max(0, 1.2 - e.broke);
      p.act = { id: 'execute', t: 0, dur: 0.72, at: 0.53, fired: false, tgt: e, extension };
      if (p.arena) prepareArena(this, p.act);
      p.inv = Math.max(p.inv, 0.95);
      p.combo = 0;
      e.broke += extension;
      if (this.quiver) h.drawBow(p.act);
      else h.play('swing2', 0.72);
      this.closeT = 0.6;
      this.fx.ring(e.x, e.z, 2.6, LILAC, 0.4);
    }
    fire(a) {
      if (a.bow) return this.quiver.fire(a);
      if (a.bell) return this.bell.fire(a);
      const p = this.p,
        h = this.hero,
        s = this.st,
        f = h.face,
        ar = 1 + s.area,
        md = a.mod === undefined ? this.s.mods[a.id] : a.mod,
        sx = Math.sin(f),
        sz = Math.cos(f);
      if (a.guardFx) this.fx.kill(a.guardFx);
      if (a.id === 'execute') {
        const e = a.tgt,
          x = p.x + sx * 1.7,
          z = p.z + sz * 1.7;
        this.fx.crack(x, z, 3);
        this.fx.ring(x, z, 4.5, VIOLET, 0.5);
        for (let i = 0; i < 10; i++) this.fx.spike(x + rand(-1.6, 1.6), z + rand(-1.6, 1.6), 0.8, i * 0.012);
        this.fx.dust(x, z, 14, 2.4);
        this.post.wave(x, 0.4, z, 1.3, this.cam);
        this.shake(0.7);
        this.punch(1.2);
        this.buzz(35);
        sfx('execution', 1, this.pan(x));
        if (e && !e.dead) {
          // Life scales fractionally, so round the promised minimum up.
          this.hit(e, 5, { crit: true, src: 'execute', arena: a.school && a, knock: 16, lift: 5, floor: Math.ceil(e.max * 0.4) });
          e.broke = 0;
        }
        this.near(x, z, 3, (f) => f !== e && this.hit(f, 1.6, { src: 'execute', knock: 11, lift: 5 }));
        if (a.school) arenaSwing(this, a, x, z);
        p.um = Math.min(100, p.um + 25);
        return;
      }
      if (a.id === 'attack') {
        let n = 0;
        const crit = p.sure || a.gleam;
        const motion = p.sure && p.sureFrom === 'motion' && !a.gleam;
        p.sure = false;
        const rg = 3.5 * Math.sqrt(ar);
        if (a.n < 2) {
          if (!this.bell) this.fx.swing(this.s.gear.sword?.base, p.x + sx * 0.2, p.z + sz * 0.2, f, rg, a.n ? 1 : -1);
          strikeScenery(this, p.x, p.z, rg - 0.3, f);
          this.near(p.x, p.z, rg - 0.3, (e) => {
            if (Math.abs(angDiff(f, Math.atan2(e.x - p.x, e.z - p.z))) < 1.45 || Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.7) {
              this.hit(e, 1, { crit, motion, sw: 1, side: a.n ? -1 : 1, knock: 4.2, bellSwing: this.bell && a, arena: a.school && a });
              n++;
            }
          });
          this.bell?.finishSwing(a, p.x, p.z, rg - .3);
          if (a.school) arenaSwing(this, a, p.x + sx * 1.6, p.z + sz * 1.6);
        } else {
          if (this.report?.result === 'live') {
            this.report.slams++;
            if (a.gleam) this.report.gleams++;
          }
          const pw = a.pw || 0, // 0 for a quick slam, 1 for one held to the top
            x = p.x + sx * 2.1,
            z = p.z + sz * 2.1,
            r = (2.35 + pw * 1.05) * Math.sqrt(ar);
          if (!this.bell) sfx('thunder', pw);
          strikeScenery(this, x, z, r);
          if (!this.bell) {
            this.fx.slam(p.x, p.z, f, r, h.edge);
            this.fx.signature(this.s.gear.sword?.base, p.x, p.z, f, r, h.edge);
          }
          this.shake(0.42 + pw * 0.2);
          if (pw > 0.5) this.punch(a.gleam ? 0.9 : 0.5);
          this.post.wave(x, 0.3, z, 0.55 + pw * 0.45, this.cam);
          this.camKick(sx, sz, 0.3);
          this.near(x, z, r, (e) => {
            this.hit(e, 1.75 + pw * 1.25, { crit, motion, charged: pw === 1, knock: 13 + pw * 5, lift: 4.6 + pw * 1.2, sw: 1.75, bellSwing: this.bell && a, arena: a.school && a });
            n++;
          });
          if (s.myth.daybreak && !this.bell) this.fissure(f, 0.5, p.x, p.z, undefined, 'daybreak');
          this.bell?.finishSwing(a, x, z, r);
          if (a.school) arenaSwing(this, a, x, z);
        }
        if (n) p.um = Math.min(100, p.um + (9 + Math.min(4, n - 1) * 2.5) * (1 + s.gain));
      }
      if (a.id === 'fissure' && !(a.school && arenaLine(this, a, f, strikeScenery))) {
        for (const d of md === 'fork' ? [-0.42, 0, 0.42] : [0])
          this.fissure(f + d, md === 'fork' ? FORK_SCALE : 1, p.x, p.z, a.gem, undefined, a.debt, a);
        echo(this, a, f, p.x, p.z);
        if (md === 'after') {
          const x = p.x,
            z = p.z;
          this.after(0.6, () => this.fissure(f, 0.7, x, z, undefined, undefined, a.debt));
        }
      }
      if (a.id === 'chain') this.chain(f, md, a);
      if (a.id === 'roar') {
        sfx('roar');
        p.roar = roarTime(s);
        p.roarMod = md;
        if (md === 'standard') standard(this);
        else p.standard = null;
        p.um = Math.min(100, p.um + (a.restores ?? roarGain(s)));
        this.shake(0.6);
        this.fx.roar(p.x, p.z, 8);
        this.near(p.x, p.z, 8, (e) => {
          this.alert(e);
          if (e.kind !== 'boss') {
            e.stun = Math.max(e.stun, 0.45);
            this.cancel(e);
          }
          if (md === 'dread') {
            // The Roar weakens a boss without faking a scripted opening
            // (which can also disable its shield or stop its movement).
            e.dreadUntil = this.time + 8;
            this.num(e, 'Dread', 'dot');
          }
        });
      }
      if (a.id === 'roar' && a.school) warChoir(this, a);
      if (a.id === 'night') {
        const i = this.in,
          t = this.target(12);
        let x, z;
        if (!i.touch && i.ground) {
          const d = Math.hypot(i.ground.x - p.x, i.ground.z - p.z),
            q = Math.min(1, 11 / (d || 1));
          x = p.x + (i.ground.x - p.x) * q;
          z = p.z + (i.ground.z - p.z) * q;
        } else if (t) {
          x = t.x;
          z = t.z;
        } else {
          x = p.x + sx * 5;
          z = p.z + sz * 5;
        }
        a.impact = { x, z };
        if (md === 'crossroads') crossroads(this, a);
        else if (md === 'retinue') retinue(this, a);
        else if (md === 'rain') {
          const rain = this.labHits?.rain ?? rand;
          const L = this.foes.filter((e) => !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 13).sort(() => rain() - 0.5);
          for (let k = 0; k < 7; k++)
            this.after(k * 0.13, () => {
              const e = L[k % (L.length || 1)],
                q = e && !e.dead ? e : { x: x + rain(-4, 4), z: z + rain(-4, 4) };
              this.skySword(q.x + rain(-0.5, 0.5), q.z + rain(-0.5, 0.5), 2.4, 3 * ar ** 0.5, nightPower('rain'), 0.32, a);
            });
        } else if (md === 'hole') {
          this.fx.pool(x, z, 6.4 * ar, 1.7);
          let l = 1.05;
          this.tasks.push((dt) => {
            l -= dt;
            this.near(x, z, 9 * ar, (e) => {
              if (e.kind === 'boss' || e.labDummy) return;
              const dx = x - e.x,
                dz = z - e.z,
                d = Math.hypot(dx, dz) || 1,
                v = Math.min(d, 9 * dt * (e.elite ? 0.5 : 1));
              e.x += (dx / d) * v;
              e.z += (dz / d) * v;
              e.stun = Math.max(e.stun, 0.1);
              this.alert(e);
            });
            return l > 0;
          });
          this.after(0.75, () => this.skySword(x, z, 6, 5.6 * ar, nightPower('hole'), 0.5, a));
        } else {
          this.skySword(x, z, 6, 5.4 * ar, nightPower(md), 0.6, a);
        }
      }
      this.onFire(a);
    }
    skySword(x, z, size, r, mult, fall, { debt, credit, mod, school, judgement, proc } = {}) {
      if (school && school.attempt !== this.p.arena?.attempt) return;
      const g = new T.Group();
      for (const c of this.hero.sword.children) {
        const m = new T.Mesh(c.geometry, c.material.type === 'MeshBasicMaterial' ? glowMat(1.15) : pbr({}, 'metal'));
        g.add(m);
      }
      g.rotation.set(Math.PI, rand(TAU), 0.12);
      g.scale.setScalar(size);
      const stay = size > 4 && mod === 'stand' ? 5.6 : 0,
        dur = fall + 0.75 + stay,
        big = size > 4;
      this.fx.nightfall(x, z, r, fall, big);
      if (big) this.post.dark = 1;
      let done = false;
      this.fx.add(g, dur, (t) => {
        const s = t * dur,
          k = clamp(s / fall, 0, 1);
        // it waits behind the sky until the tear is open, then comes all at once
        const j = clamp((s / fall - 0.55) / 0.45, 0, 1),
          e = j * j,
          sunk = stay ? clamp((s - fall - 0.3) * 2, 0, 1) * size * 0.75 : 0;
        g.visible = j > 0;
        g.scale.setScalar(size * lerp(0.35, 1, e));
        g.position.set(x, lerp(12 + size * 1.2, size * 1.7, e) - sunk - Math.max(0, s - fall - 0.45 - stay) * size * 5, z - (1 - e) * 2.6);
        for (const m of g.children) m.material.color.setScalar(s < fall + 0.06 ? 0.02 : m.material.type === 'MeshBasicMaterial' ? 1.15 : 1);
        if (k >= 1 && !done) {
          done = true;
          if (school && school.attempt !== this.p.arena?.attempt) return;
          this.fx.nightLand(x, z, r, big);
          this.boom(x, z, r, mult, { src: 'night', debt, credit, judgement, proc, knock: big ? 12 : 5, stun: big ? 1 : 0.3 });
          if (big) {
            this.onNight(x, z, r, mult, debt, mod);
            this.shake(1.1);
            this.freeze = 0.13;
            this.post.kick = 1;
            this.post.wash = 0.14;
            this.post.wave(x, 0, z, 2, this.cam);
            sfx('big');
          }
        }
      });
    }
    fissure(f, mult, x = this.p.x, z = this.p.z, gem, credit, debt, arena) {
      const sx = Math.sin(f),
        sz = Math.cos(f),
        L = 10 * (1 + this.st.area),
        hit = new Set();
      let d = 0.8,
        n = 0;
      sfx('fissure');
      this.shake(0.38);
      this.fx.fissure(x, z, f, L);
      this.tasks.push((dt) => {
        d += 30 * dt;
        while (n < d) {
          const X = x + sx * n,
            Z = z + sz * n;
          if (n > 0.8) {
            this.fx.fissureStep(X, Z, f, n / L);
          }
          n += 0.48;
        }
        strikeScenery(this, x + sx * d, z + sz * d, 1.35 * (1 + this.st.area));
        this.near(x + sx * d, z + sz * d, 1.35 * (1 + this.st.area), (e) => {
          if (!hit.has(e)) {
            hit.add(e);
            this.hit(e, D.SKILLS.fissure.mult * mult, { src: 'fissure', knock: 7.5, lift: 5.4, gem, credit, debt, arena });
          }
        });
        return d < L;
      });
    }
    chainTargets(f, md, single) {
      if (single === undefined && md === 'round' && this.st.lastHook) f = this.aim(undefined, false);
      return hookTargets(this, f, md, single);
    }
    chain(f, md, cast) {
      sfx('chain');
      const { gem, debt, single } = cast;
      const p = this.p, targets = this.chainTargets(f, md, single);
      if (md === 'irontree') return ironTree(this, cast, targets);
      const { round, R, got } = targets;
      if (round) this.fx.chainSweep(p.x, p.z, f, R);
      if (!got.length && !round) this.fx.chainTo(p, p.x + Math.sin(f) * R, p.z + Math.cos(f) * R);
      got.forEach((e, i) => {
        this.fx.chainTo(p, e.x, e.z, e, got.length);
        this.after(CHAIN_TRAVEL, () => {
          if (e.dead || p.dead || this.p !== p || p.arena?.attempt !== cast.school?.attempt) return;
          if (!this.hit(e, D.SKILLS.chain.mult * (single ? 3 : 1),
            { src: 'chain', arena: cast, knock: 0, stun: 0.8, gem, debt })) return;
          if (single && !e.dead) this.bleed(e);
          else if (md === 'barbed' && !e.dead) e.bleed = 4;
          this.onCaught(e, md);
          if (e.kind === 'boss' || e.labDummy || e.dead) return;
          const a = round ? Math.atan2(e.x - p.x, e.z - p.z) : f + (i - (got.length - 1) / 2) * 0.22;
          let l = 0.2;
          this.tasks.push((dt) => {
            l -= dt;
            const q = 1 - Math.exp(-16 * dt),
              tx = p.x + Math.sin(a) * (1.5 + e.r),
              tz = p.z + Math.cos(a) * (1.5 + e.r);
            e.x += (tx - e.x) * q;
            e.z += (tz - e.z) * q;
            return l > 0 && !e.dead;
          });
        });
      });
    }
    updatePlayer(dt) {
      if (this.cine?.lock) {
        this.lk ??= { mx: 0, my: 0, attack: false, whirl: false, touch: this.in.touch };
        this.focus = 0;
        clearActions(this.p);
        this.p.inv = Math.max(this.p.inv, 0.3);
      }
      const p = this.p,
        h = this.hero,
        i = this.cine?.lock ? this.lk : this.in,
        s = this.st,
        w = this.world;
      const ml = Math.min(1, Math.hypot(i.mx, i.my));
      recoverSkills(p, dt, this.cdOf('leap'), s.motion ? 2 : 1, this.dodgeRate());
      p.inv = Math.max(0, p.inv - dt);
      p.roar = Math.max(0, p.roar - dt);
      if (p.standard && (!p.roar || p.standard.until <= this.time)) p.standard = null;
      p.comboT -= dt;
      if (p.streakT > 0 && (p.streakT -= dt) <= 0 && p.streak >= 8) {
        this.num(p, p.streak + ' in one breath', 'crit');
        p.um = Math.min(100, p.um + Math.min(30, p.streak));
      }
      p.cleanT = (p.cleanT || 0) - dt;
      if (p.sure && (p.sureT -= dt) <= 0) p.sure = false;
      if (this.boss?.riposte > 0) this.boss.riposte -= dt;
      if (p.sure && Math.random() < dt * 22) this.fx.mote(h.t.x, h.t.y, h.t.z, { vy: 0.8, c: 0xffd9e2, s: 0.34, l: 0.4 });
      if (p.drink > 0) {
        this.heal(s.life * 0.5 * drinkPortion(p, dt) * (p.drinkScale ?? this.flaskMul()), 1);
        if (Math.random() < 0.4) this.fx.mote(p.x + rand(-0.5, 0.5), rand(0.2, 1.5), p.z + rand(-0.5, 0.5), { vy: 2, c: VIOLET, s: 0.3 });
      }
      p.um = Math.min(100, p.um + dt * 2.5);
      if (!p.dead && !s.eclipse && !this.crownLive && !this.fighting() && !altarPaused(this)) p.hp = Math.min(s.life, p.hp + dt * s.life * 0.02);
      if (p.roar > 0 && Math.random() < 0.35)
        this.fx.mote(p.x + rand(-0.6, 0.6), rand(0, 1), p.z + rand(-0.6, 0.6), {
          vy: rand(1.5, 3),
          c: VIOLET,
          s: rand(0.3, 0.55),
          l: 0.45,
          k: FLAME,
        });
      h.mat.userData.u.uFlash.value = Math.max(0, h.mat.userData.u.uFlash.value - dt * 5);
      h.mat.userData.u.uRim.value.set(p.roar > 0 ? 0xff5a6e : RIM).multiplyScalar(p.roar > 0 ? 0.95 : RIM_K * (this.world.pal?.edge ?? 1));
      // where no moon draws his outline, his cloak gives back more of what light there is
      for (const cloth of [h.cape, h.waist]) cloth?.m?.material.userData.u?.uRim.value.set(RIM).multiplyScalar(0.07 * (this.world.pal?.edge ?? 1) ** 2);
      // a sword worth naming smokes, black, with a thread of its own fire in it
      if (h.smoke && this.quality && Math.random() < dt * (p.act ? 30 : 15)) {
        const k = rand(0.35, 1),
          q = Math.random() < 0.18;
        this.fx.mote(lerp(h.b.x, h.t.x, k), lerp(h.b.y, h.t.y, k), lerp(h.b.z, h.t.z, k), {
          vy: rand(0.3, 0.9),
          c: q ? h.edge : INK,
          s: q ? 0.13 : rand(0.35, 0.7),
          l: q ? 0.4 : rand(0.5, 1),
          al: q ? 0.8 : 0.42,
          k: q ? SPARK : PUFF,
          drag: 1.5,
        });
      }
      if (p.dead) {
        h.pose.cr = damp(h.pose.cr, 0.6, 5, dt);
        h.update(dt * 0.2, this.time, 0);
        return;
      }
      let a = p.act,
        spd = 6.1 * (1 + s.ms) * (w.wax?.wade ? WADE : 1),
        mv = 1;
      // a dodge cuts through anything; skills cut through a swing that has already landed
      if (p.rollBuffer > 0 && a?.id !== 'dodge' && a?.id !== 'arrive' && this.startDodge()) a = p.act;
      if (a) {
        const charging = a.id === 'attack' && a.n === 2 && this.charge(a, i, dt);
        if (!charging) a.t += dt;
        if (a.bow) this.quiver.aim(a);
        const pass = this.quiver ? -1 : swordPass(a);
        if (pass >= 0) sfx(this.bell ? 'bellchain' : 'greatsword', pass);
        const f = a.t / a.dur;
        if ((a.id === 'attack' && !a.bow) || a.id === 'execute') this.stalk(a, charging ? 0 : dt);
        if (a.id === 'arrive') {
          mv = 0;
          clearActions(p);
          const k = clamp((a.t - 0.62) / 0.78, 0, 1);
          if (k > 0 && !a.j) {
            a.j = 1;
            h.play('leap', 0.98);
            sfx('heavy');
          }
          p.x = lerp(a.x0, a.x1, k);
          p.z = lerp(a.z0, a.z1, k);
          h.lift = k < 1 ? lerp(1.95, 0, k) + Math.sin(Math.PI * k) * 3.4 : 0;
          if (k >= 1 && !a.fired) {
            a.fired = true;
            this.boom(p.x, p.z, 3.4, 0.4, {});
            this.fx.dust(p.x, p.z, 18, 3.6);
            sfx('land');
            this.shake(0.95);
            this.post.wave(p.x, 0, p.z, 1.8, this.cam);
            this.buzz(40);
            this.after(0.5, () => this.enter(0));
          }
        }
        if (a.at && !a.fired && f >= a.at) {
          a.fired = true;
          this.fire(a);
        }
        if (a.bow) mv = this.quiver.move(a, f);
        else if (a.bell) mv = this.bell.move(a);
        else if (a.id === 'dodge') {
          mv = 0;
          const travel = dodgeTravel(a, dt);
          p.x += Math.sin(a.a) * travel;
          p.z += Math.cos(a.a) * travel;
          h.tumble = lerp(f, f * f * (3 - 2 * f), 0.7) * TAU; // tucks in, and unfolds again
          if (Math.random() < 0.6) this.fx.mote(p.x, rand(0.2, 1), p.z, { c: INK, s: 0.8, l: 0.35, k: PUFF });
        } else if (a.id === 'leap') {
          mv = 0;
          const k = clamp(a.t / 0.56, 0, 1);
          p.x = lerp(a.x0, a.x1, k);
          p.z = lerp(a.z0, a.z1, k);
          h.lift = Math.sin(Math.PI * k) * 3.3;
          if (a.trace && !a.fired) passage(this, a);
          if (k >= 1 && !a.fired) {
            a.fired = true;
            h.lift = 0;
            const r = 3.5 * (1 + s.area);
            a.leapPower = a.trace ? arenaPreview(a.mod).mult : D.SKILLS.leap.mult;
            this.boom(p.x, p.z, r, a.leapPower, { src: 'leap', arena: a, credit: a.trace ? a.mod : undefined,
              stun: 1.1, knock: 11, gem: a.gem, debt: a.debt });
            echo(this, a, h.face, p.x, p.z);
            if (a.gate) gateSwords(this, a);
            this.onLand();
            this.freeze = 0.05;
            this.shake(0.6);
            if (a.mod === 'crater') {
              const x = p.x,
                z = p.z;
              this.fx.pool(x, z, r, 4);
              this.tasks.push(pulses(8, 0.5, () => {
                this.near(x, z, r, (e) => this.hit(e, 0.55, { dot: 1, credit: 'leap', debt: a.debt }));
              }, 0));
            }
          }
        } else if (a.id === 'whirl') {
          mv = this.worn('storm', 2) ? 1 : 0.82;
          if (a.flywheel) mv *= .5;
          const spin = whirlTime(a, dt, i.whirl);
          this.pay('whirl', spin);
          h.spin += spin * 17 * (1 + s.aspd);
          const wheel = a.mod === 'wheel', centre = wheel ? wheelCentre(this) : p,
            grow = s.myth.grasp ? 1 + Math.min(0.6, a.t * 0.16) : 1,
            r = (wheel ? 2.15 : 3.15) * (1 + s.area) * grow;
          if (a.mod === 'pull')
            this.near(p.x, p.z, r + 4, (e) => {
              if (e.kind === 'boss' || e.labDummy || (e.kind === 'hart' && e.st === 'charge')) return;
              const dx = p.x - e.x,
                dz = p.z - e.z,
                d = Math.hypot(dx, dz) || 1;
              if (d > 1.7) {
                e.x += (dx / d) * 4.6 * spin;
                e.z += (dz / d) * 4.6 * spin;
              }
            });
          this.fx.whirl(centre.x, centre.z, r, h.face + h.spin, wheel ? 0xffa7c7 : h.edge);
          if (whirlStrike(a, spin, whirlInterval(s, p.roar > 0))) {
            a.n++;
            if (a.flywheel && a.n === 4) {
              this.fx.ring(centre.x, centre.z, r, 0xffd478, .34);
              this.num(p, 'Release', 'ward');
            }
            sfx('greatspin', a.n);
            if (wheel && a.n % 2) this.fx.chainTo(p, centre.x, centre.z);
            strikeScenery(this, centre.x, centre.z, r);
            const power = wheel ? arenaPreview(a.mod).mult : D.SKILLS.whirl.mult;
            this.near(centre.x, centre.z, r, e => this.hit(e, power, { src: 'whirl', arena: a,
              credit: wheel ? a.mod : undefined, knock: a.mod === 'pull' ? 0 : 1.6, gem: a.gem, debt: a.debt }));
            if (a.mod === 'blades' && a.n % 2 === 0) {
              const f0 = (this.labHits?.blades ?? rand)(TAU);
              for (let k = 0; k < 3; k++) this.blade(f0 + (k * TAU) / 3, a);
            }
          }
          if ((!i.whirl && a.t >= WHIRL_TAP - 1e-9) || this.spent()) {
            if (a.flywheel && a.n >= 4) flywheel(this, a, wheel ? centre : wheelCentre(this));
            a.dur = 0;
            h.stop();
            h.face += h.spin;
            h.spin = 0;
          }
        } else mv = a.id === 'attack' ? (a.tgt && !a.fired ? 0.22 : 0.5) : a.id === 'chain' ? 0.5 : a.id === 'execute' ? 0 : 0.15;
        if (a.t >= a.dur - 1e-9) {
          p.act = a = null;
          h.tumble = 0;
          h.lift = 0;
          // A roll queued near the end of a leap or another roll can start
          // on the landing frame, before its input window is aged out.
          if (p.rollBuffer > 0 && this.startDodge()) a = p.act;
        }
      }
      // cancel windows: how far through each act the next one may start
      const q = a ? a.t / a.dur : 1,
        late =
          a &&
          (a.id === 'dodge'
            ? q > 0.66
            : a.fired && !(a.bell && a.id === 'night') && q > ({ attack: a.n === 2 ? 0.7 : 0.6, fissure: 0.7, chain: 0.62, roar: 0.6, night: 0.68 }[a.id] ?? 1)),
        busy = a && !late;
      let want = p.buf;
      const waiting = p.rollBuffer > 0 || (p.buf && want !== 'attack' && this.boss?.sealed !== want &&
        coolingSoon(p, want, this.s.mods.leap === 'twice', want === 'leap' ? this.cdOf('leap') : 0));
      if (!want && i.whirl && (!a || a.id !== 'whirl') && !this.can('whirl')) want = 'whirl';
      if (!want && i.attack) want = 'attack';
      if (
        want &&
        !waiting &&
        (!busy ||
          (a.id === 'attack' && want !== 'attack' && (a.fired || q < 0.2 || a.hold > 0)) ||
          (a.id === 'whirl' && !a.bow && !a.bell && want !== 'whirl' && want !== 'attack'))
      ) {
        if (a?.id === 'whirl') {
          h.face += h.spin;
          h.spin = 0;
        }
        if (want === 'whirl' && !i.whirl && p.buf !== 'whirl') want = null;
        if (want) {
          this.start(want);
          if (p.buf === want) p.buf = null;
        }
      } else if (late && !want && ml > 0.4 && q > 0.8 && a.id !== 'dodge') {
        // the stick takes you out of the tail of a swing
        p.act = null;
        h.stop();
      }
      ageActions(p, dt);
      // weight without mush: quick to start, quicker to stop, quickest to turn round
      {
        const vx = i.mx * spd * mv,
          vz = i.my * spd * mv,
          k = 1 - Math.exp(-(p.mx * vx + p.mz * vz < 0 ? 26 : ml * mv > 0.05 ? 17 : 21) * dt);
        p.mx += (vx - p.mx) * k;
        p.mz += (vz - p.mz) * k;
        // come out of a roll already running
        if (p.act?.id === 'dodge') {
          p.mx = Math.sin(p.act.a) * spd * ml;
          p.mz = Math.cos(p.act.a) * spd * ml;
        } else if (leaping(p) || p.act?.id === 'arrive') p.mx = p.mz = 0;
      }
      const roll = p.act?.id === 'dodge' ? 0 : 1;
      p.vx = damp(p.vx, 0, 9, dt);
      p.vz = damp(p.vz, 0, 9, dt);
      p.x += (p.mx * roll + p.vx) * dt;
      p.z += (p.mz * roll + p.vz) * dt;
      if (!leaping(p) && p.act?.id !== 'arrive') {
        const x = p.x,
          z = p.z;
        w.clampPos(p, 0.5);
        if (!p.act && ml > 0.3) this.skirt(p.x - x, p.z - z, dt);
      }
      // Small steps used to snag an execution on the first intervening
      // body. Slip past it until contact, keeping walls and the target solid.
      const crossing = p.act?.id === 'execute' && !p.act.fired && p.act.tgt?.broke > 0 && !p.act.tgt.dead;
      if (!leaping(p) && p.act?.id !== 'dodge')
        for (const e of this.foes) {
          if (e.dead || e.horde || e.kind === 'wisp' || e.hanging || e.airborne || e.y > 0.8 || e.enter) continue;
          if (crossing && e !== p.act.tgt) continue;
          const dx = p.x - e.x,
            dz = p.z - e.z,
            d = Math.hypot(dx, dz),
            m = e.r * 0.8 + 0.35;
          if (d < m && d > 0.01) {
            p.x = e.x + (dx / d) * m;
            p.z = e.z + (dz / d) * m;
            w.clampPos(p, 0.5);
          }
        }
      const run = ml * mv;
      if (run > 0.1 && !p.act) h.face += angDiff(h.face, Math.atan2(i.mx, i.my)) * (1 - Math.exp(-14 * dt));
      p.moving = damp(p.moving, p.act?.id === 'dodge' || leaping(p) || p.act?.id === 'arrive' ? 0 : ml * Math.min(1, mv * 1.2), 12, dt);
      const la = Math.atan2(i.mx, i.my) - h.face - h.spin;
      // Cloak and waistcloth simulate in world space. Put them on a
      // raised walk before the animation samples the bones.
      const floor = this.paths ? 0 : w.lay?.ground?.(p.x, p.z) ?? 0;
      h.root.position.set(p.x, floor, p.z);
      if (h.bowAction && h.bowAction !== p.act) h.bowAction = null;
      h.update(dt, this.time, p.moving, { x: ml ? Math.sin(la) : 0, z: ml ? Math.cos(la) : 1 });
      const foot = h.feet.landed;
      if (foot >= 0 && p.moving > 0.3 && h.go > 0.5 && h.lift < 0.02 && !p.act) {
        const surface = footing(w, h.feet.f[foot], this.objective?.pools);
        step(surface, p.moving, foot ? 0.065 : -0.065);
      }
      const c = h.cname,
        f = h.clip ? h.ct / h.cd : 0;
      this.trail.update(dt, !this.quiver && !this.bell && !!h.clip && (c === 'spin' || (/^s(wing|lam)|leap/.test(c) && f > 0.22 && f < 0.75)), h.b, h.t, h.root.position);
      if (p.moving > 0.5 && Math.random() < dt * 9)
        this.fx.mote(p.x + rand(-0.2, 0.2), floor + 0.1, p.z + rand(-0.2, 0.2), { vy: 0.6, c: 0xffffff, s: 0.35, l: 0.4 });
      w.setting?.watch?.(this, dt); // what a stage does when he comes near
      if (this.exploring) return;
      const B = w.lay.P[this.bossAt],
        on = w.platformAt(p.x, p.z);
      if (a?.id !== 'arrive' && !(p.act?.id === 'arrive'))
        // the words over the gate are for the bridge: once inside, there is no time to read
        this.enter(on < 0 && Math.hypot(p.x - B.x, p.z - B.z) < B.r + 8 ? this.bossAt : on || (this.seen[0] ? 0 : -1));
      if (!this.boss && !this.bossDead && !this.objective && Math.hypot(p.x - B.x, p.z - B.z) < B.r - 3) this.arriveAtCourt(B);
      if (
        this.chest &&
        !this.chest.open &&
        Math.hypot(p.x - this.chest.x, p.z - this.chest.z) < 2.2 &&
        !this.guarded(this.chest)
      )
        this.openChest();
      this.atShip = this.bossDead && Math.hypot(p.x - w.shipAt[0], p.z - w.shipAt[2]) < 7.5;
    }
    // Walked straight into a pillar or a tree: go round it, not nowhere. (x, z): how far it pushed you back out
    skirt(x, z, dt) {
      const p = this.p,
        l = Math.hypot(x, z),
        v = Math.hypot(p.mx, p.mz),
        near = l > 1e-5 && !this.world.lock && this.world.rocksBy(p.x, p.z, 0.5);
      p.skirtT = (p.skirtT || 0) - dt;
      const rock = near && near.find((s) => Math.hypot(s.x - p.x, s.z - p.z) < s.r + 0.45);
      if (!rock) return (p.wedge = 0);
      // held between it and the edge of the island: no way through on this side, so back out and round by the other
      const gone = Math.hypot(p.x - (p.skX ?? 1e9), p.z - (p.skZ ?? 1e9));
      p.skX = p.x;
      p.skZ = p.z;
      if (!(p.wedge < 0)) p.wedge = gone < v * dt * 0.15 ? (p.wedge || 0) + dt : 0;
      if (p.wedge > 0.12) {
        const c = this.world.lay.P[this.world.platformAt(p.x, p.z)] || rock,
          a = rock.z - p.z,
          b = p.x - rock.x;
        // of the two ways round, the one that leads inland
        p.side = a * (c.x - p.x) + b * (c.z - p.z) < 0 ? -1 : 1;
        p.wedge = -1;
      }
      if (p.wedge < 0) {
        const d = Math.hypot(rock.x - p.x, rock.z - p.z) || 1,
          k = (v * dt * 1.5 * p.side) / d;
        [p.x, p.z] = [p.x + (rock.z - p.z) * k, p.z + (p.x - rock.x) * k];
        this.world.clampPos(p, 0.5);
        return;
      }
      const nx = x / l,
        nz = z / l,
        into = -(p.mx * nx + p.mz * nz) / (v || 1),
        along = (p.mx * nz - p.mz * nx) / (v || 1);
      if (into < 0.5) return;
      // the side you lean to; dead centre, any side will do, as long as it stays the same one
      if (Math.abs(along) > 0.4 || p.skirtT <= 0) p.side = along < 0 ? -1 : 1;
      p.skirtT = 0.4;
      const k = v * dt * Math.max(0, 0.8 - Math.abs(along)) * p.side;
      p.x += nz * k;
      p.z -= nx * k;
      this.world.clampPos(p, 0.5);
    }
    // The third blow waits overhead while the button is held. Let go on the gleam, or it falls by itself.
    charge(a, i, dt) {
      const p = this.p,
        h = this.hero,
        f = a.t / a.dur;
      if (a.fired || f < 0.34 || a.up) return false;
      a.hold = (a.hold || 0) + dt;
      if (releaseBlow(a, i.attack)) {
        if (a.gleam) {
          this.fx.star(h.t.x, h.t.y, h.t.z, 3, 0xffe28a);
          sfx('ready');
        }
        return false;
      }
      if (!a.bow) h.ct -= dt; // the pose holds with it
      if (Math.random() < dt * 60)
        this.fx.mote(h.t.x + rand(-0.9, 0.9), h.t.y + rand(-0.7, 0.7), h.t.z + rand(-0.9, 0.9), { c: pick([VIOLET, LILAC]), s: 0.3, l: 0.25 });
      if (a.hold >= FULL_CHARGE && !a.lit) {
        a.lit = true;
        this.fx.star(h.t.x, h.t.y, h.t.z, 2.4, 0xffd9e2);
        this.fx.ring(p.x, p.z, 2.2, LILAC, 0.3);
        this.buzz(10);
        sfx('ready');
        this.tip('gleam', a.bow ? 'Hold the third shot. Release when the diamond turns gold.' : 'Hold the third blow. Release when the diamond turns gold.');
      }
      return true;
    }
    blade(f, cast) {
      const p = this.p,
        hit = new Set();
      let x = p.x + Math.sin(f) * 1.5,
        z = p.z + Math.cos(f) * 1.5;
      this.fx.add(null, 0.75, (t) => {
        if (p.dead || this.p !== p || p.arena?.attempt !== cast.school?.attempt) return;
        const d = t * 11;
        const X = x + Math.sin(f) * d,
          Z = z + Math.cos(f) * d;
        this.fx.moonBlade(X, Z, f, t, this.hero.edge);
        this.near(X, Z, 0.7, (e) => {
          if (!hit.has(e)) {
            hit.add(e);
            this.hit(e, 0.7, { src: 'whirl', knock: 2, arena: cast, gem: cast.gem, debt: cast.debt });
          }
        });
      });
    }
    // whoever has to fall before a chest opens: everybody on its island
    guarded(c) {
      return this.foes.some((e) => e.plat === c.v && !e.dead);
    }
    openChest() {
      const c = this.chest;
      c.open = true;
      sfx('loot', 2);
      this.fx.beam(c.x, c.z, 0.8, 0xffd24a, 1.1);
      this.fx.burst(c.x, 1, c.z, 30, [0xffd24a, 0xffffff], 7, { vy: 6 });
      let l = 0;
      this.tasks.push((dt) => {
        l += dt;
        c.g.userData.lid.rotation.x = -Math.min(1, l * 4) * 1.9;
        return l < 0.4;
      });
      for (let k = 0; k < 4; k++)
        this.after(0.15 + k * 0.12, () =>
          this.toss(this.make(k === 0 ? (Math.random() < 0.25 ? 3 : 2) : Math.max(1, D.rollRarity(2)), k === 1 ? 'sword' : null), c.x, c.z),
        );
      this.coins(c.x, c.z, 10);
    }
  };
