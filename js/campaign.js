// The ship, shared conquest and the player's star chart.
import { sfx } from './audio.js';
import { pick } from './random.js';
import { COURTS } from './roster.js';
import { NODES, record, DESCENT, clockTime, setChance, threatLevel, availableBoss, playableVoyage, finalRealm, campaignComplete } from './atlas.js';
import { bombard, omenName } from './fragments.js';
import { announceHunt, huntReward } from './set_hunts.js';
import { labFrame } from './lab_clock.js';
import { chargeLab, finishLabTimer, labElapsed, nameLabReport } from './lab_runtime.js';
import { labTitle } from './lab_model.js';
import { trialName } from './trials.js';
import { practiceKit, packName } from './practice.js';
import { startReport, reportsOf } from './combat_report.js';
import { trophyTarget } from './trophies.js';
import { winSignature } from './spoils.js';
import * as D from './data.js';
import { deliverDrops } from './hold.js';
import { CROWNS, runLive, startCourt, finishCourt, loseRun } from './crown.js';
import { ranks } from './leaderboard.js';

export { PATRONS } from './roster.js';
export const patronFor = (c, id) => id && availableBoss(c, id) ? id : 'stolen';

export const Campaign = (Base) =>
  class extends Base {
    realm() {
      return D.realmById[this.s.realm];
    }
    get node() {
      return NODES[this.s.node];
    }
    get threat() {
      return threatLevel(this.node, this.s.tier);
    }
    get crownLive() {
      return runLive(this.crown);
    }
    get conquest() {
      return this.account.chart;
    }
    enter(i) {
      const fresh = i === 0 && !this.seen[0];
      super.enter(i);
      if (!fresh || this.s.first) return;
      const R = this.realm();
      if (this.s.met === R.id) return;
      this.s.met = R.id;
      this.after(3.9, () => this.ui.banner(R.name, R.story));
    }
    begin() {
      this.run = this.node === DESCENT ? { seconds: 0, stolen: false, bound: false, returned: false } : null;
      if (this.practice) {
        const p = this.practice;
        if (!p.lab) practiceKit(this.s,p.kit,p);
        p.fixedLevel = p.level;
        p.trialName = p.lab ? labTitle(p.lab.build) : trialName(p.kit);
      }
      super.begin();
      if (this.exploring) {
        this.cine = null;
        this.ui.cine(false);
        Object.assign(this.p, { x: 0, z: 2.5, act: null });
        this.hero.lift = 0;
        this.hero.face = Math.PI;
        this.look.set(0, 0, 0);
        return;
      }
      if (this.crown?.state === 'active') {
        this.p.flasks = this.crown.flasks;
        this.p.hp = Math.max(1, Math.round(this.st.life * this.crown.health));
      }
      if (this.practice?.lab) chargeLab(this,true);
      this.beginAttempt(false);
      if (this.practice?.preview === this.node && this.s.length === 0) {
        // Direct links put the camera on the chosen encounter immediately.
        const court = this.world.lay.P[this.bossAt];
        this.cine = null;
        this.ui.cine(false);
        Object.assign(this.p, { x: court.x, z: court.z + 5, act: null });
        this.hero.lift = 0;
        this.look.set(this.p.x, 0, this.p.z);
        if (this.practice.lab) this.hero.face=Math.PI;
      }
    }
    beginAttempt(checkpoint) {
      const drill = this.practice?.drill;
      startReport(this, drill && packName(drill), checkpoint);
      if (this.practice?.lab) nameLabReport(this);
      const run = this.crown;
      if (run?.state === 'active' && this.report) {
        this.report.crown = { route: run.key, court: run.splits.length + 1,
          total: CROWNS[run.key].stops.length, health: run.health, flasks: run.flasks };
      }
    }
    die() {
      loseRun(this.crown);
      super.die();
    }
    // Both a normal drink and The Broken Oath consume a real charge.
    // Failed attempts and the walk back to the ship cost nothing.
    flask() {
      if (!this.crownLive) return super.flask();
      if (this.crown.state !== 'active') return;
      this.p.flasks = this.crown.flasks;
      super.flask();
      this.crown.flasks = this.p.flasks;
    }
    revive() {
      super.revive();
      // If a final hit took the boss too, Rise is just the walk back
      // to the ship. Keep that fight even if its payout is still pending.
      if (!this.bossDead || !this.report?.boss) this.beginAttempt(true);
    }
    step(dt, elapsed = dt) {
      if (this.labClock) {
        dt = labFrame(this, dt);
        if (dt === null) return;
      }
      const r = this.report;
      if (r?.result === 'live' && this.mode === 'play' && !this.paused && !this.cine && !this.bossDead && !this.leaving &&
        !this.objective?.comparing) {
        r.advance(r.sandbox ? labElapsed(r,dt) : elapsed, this.mob?.length || 0, this.boss, this.s, this.labClock?.held ? 0 : elapsed);
        if (r.sandbox) finishLabTimer(this);
        r.kills = this.s.kills - r.startKills;
        if (this.practice?.safe) r.safe = true;
      }
      if (this.practice?.lab && this.mode === 'play' && !this.paused && !this.cine) chargeLab(this);
      super.step(dt, elapsed);
      // No refills from enemies, the Tide or a cleared court during a run.
      if (this.p && this.crownLive) this.p.flasks = this.crown.flasks;
    }
    sail({ drill = null, crown = null, ...v }) {
      if (!playableVoyage(this.conquest, v)) return false;
      if (crown && (drill || (this.crownLive && this.crown !== crown) ||
          !startCourt(this.conquest, this.s, crown, v))) return false;
      this.crown = crown;
      if (crown && !this.dev && !crown.splits.length) ranks.start(crown);
      // Committed by begin() only after the next destination has loaded.
      delete this.s.crownStop;
      if (this.practice) {
        this.practice.drill = drill;
        if (drill) this.practice.preview = NODES[v.node];
      }
      deliverDrops(this.s);
      Object.assign(this.s, v, { first: false, finished: false });
      delete this.s.trophyLost;
      this.docked = false;
      this.begin();
    }
    // A perfect release carries the current patron's miracle. Borrowed fire in the
    // Descent belongs to Ignace again at half health unless the altar was kept.
    miracle() {
      const { p, st, run } = this, s = this.s, a = this.hero.face, x = p.x, z = p.z;
      if (run ? !run.stolen || run.returned : s.sun !== 'carry') return;
      const patron = run ? 'lamp' : patronFor(this.conquest, s.patron);
      this.fx.ring(x, z, 2.1, 0xffdf88);
      switch (patron) {
        case 'stag': return this.boom(x, z, 6, 1, { stun: 2, proc: 1, credit: 'miracle' });
        case 'lamp': {
          const t = this.target(12) || p;
          return bombard(this, t.x, t.z);
        }
        case 'choir':
          for (const t of [0.28, 0.58]) this.after(t, () => this.boom(x, z, 4, 0.95, { proc: 1, credit: 'miracle' }));
          return;
        case 'vesper':
          for (const d of [-1, 1]) this.fissure(a + d * Math.PI / 2, 1, x, z, undefined, 'miracle');
          return;
        case 'meridian':
          for (const id in p.cds) p.cds[id] = Math.max(0, p.cds[id] - 2);
          return;
        case 'duel':
          p.sureFrom = '';
          p.sure = true;
          p.sureT = 4;
          p.dodges = Math.min(st.motion ? 2 : 1, p.dodges + 1);
          return;
        case 'oria': return this.boom(x, z, 5, 1.5, { lift: 8, proc: 1, credit: 'miracle' });
        case 'redactor': p.um = Math.min(100, p.um + 20); return;
        case 'yselle': this.pw.ward = Math.max(this.pw.ward, st.life * 0.12); return;
        case 'gardeners': return this.near(x, z, 6, (e) => { this.bleed(e); e.vuln = 4; });
        case 'dragon':
          for (const d of [3, 6, 9]) bombard(this, x + Math.sin(a) * d, z + Math.cos(a) * d);
          return;
        case 'aurelienne':
          for (const d of [-0.42, 0, 0.42]) this.fissure(a + d, 0.48, x, z, undefined, 'miracle');
          return;
        default: this.fissure(a, 0.75, x, z, undefined, 'miracle');
      }
    }
    // Guaranteed items wait in the ship's hold if there is no room in the bag.
    reward(item) {
      let reward;
      if (this.report?.result === 'live' && reportsOf(this.s)[0] === this.report) {
        this.report.tally(item, true);
        this.report.spoils.note(item, 'reward');
        reward = { name: item.name, slot: item.slot, il: item.il, hold: this.s.bag.length >= D.BAG_SIZE };
        this.report.rewards.push(reward);
      }
      if (this.s.bag.length < D.BAG_SIZE) {
        this.take(item);
        if (reward && this.s.parcel.includes(item)) reward.hold = true;
      } else {
        this.s.parcel.push(item);
        if (item.signature || item.trophy) sfx('medal');
        this.ui.toast('Bag full. Claim your spoils from the Firmament.');
      }
    }
    onClear() {
      if (this.practice?.lab) return;
      if (this.s.finished || !playableVoyage(this.conquest, this.s)) return;
      const trophy = trophyTarget(this.s) && !this.s.trophyLost && !this.p.dead
        ? D.makeTrophy(this.il() + 1, this.s.boss) : null;
      this.s.finished = true;
      const s = this.s, oldEclipses = this.conquest.eclipses.length,
        { node, first, learned, opened, fast, eclipse } = record(this.conquest, s, this.run),
        ruler = node.key === 'ruler';
      const report = reportsOf(s)[0];
      report?.beginPayout(first, s);
      if (report) {
        report.firstClear = first;
        if (learned) report.spoils.learned = learned;
        if (oldEclipses < this.conquest.eclipses.length) report.spoils.eclipse = eclipse || node.eclipse;
      }
      if (ruler && first) {
        s.patron = COURTS[node.realm][4];
        if (report) report.spoils.patron = s.patron;
        this.reward(this.make(3));
      }
      const chance = setChance(node, !first, s.sun === 'relight');
      if (chance === 1 || (chance && Math.random() < chance)) {
        const set = D.SETS.find((q) => q.id === node.set);
        const missing = D.missingSetPieces(s, set);
        this.reward(D.makeItem(this.il(), 2, null, null, pick(missing.length ? missing : set.pieces)));
      }
      // Either sun choice can reserve one of the boss's existing rares.
      // Award it before saving so a full bag, reload or fast departure cannot lose it.
      const reserved = trophy || (winSignature(s, node) ? D.makeSignature(this.il() + 1, node.boss) : null);
      if (reserved) this.reward(reserved);
      if (node.key === 'hunt') {
        s.shards += 100;
        if (report) report.spoils.shards += 100;
      }
      if (node.key === 'beyond' && first) this.reward(this.make(3));
      const tracked = huntReward(s, node);
      if (tracked) {
        this.reward(D.makeItem(this.il(), 2, null, null, tracked));
        announceHunt(this);
      }
      if (this.run) {
        const time = clockTime(Math.ceil(this.run.seconds));
        this.after(1.5, () => this.ui.toast(time + (fast ? ' · Depth cleared' : ' · Time elapsed') +
          (eclipse ? ' · Eclipse unlocked · ' + omenName(eclipse) : ''), 4500));
      } else if (learned) {
        this.after(1.6, () => this.ui.toast(omenName(learned) + ' stolen · Open Skills to equip it', 5000));
      }
      if (opened) {
        this.after(learned ? 6.8 : 1.6, () => this.ui.toast('Tier ' + opened + ' unlocked · Tougher enemies, better gear', 5000));
      }
      if (ruler && first) {
        const last = node.realm === finalRealm && campaignComplete(this.conquest);
        this.after(7.5, () => last
          ? this.ui.banner('Campaign complete', 'Florimond has fallen. Both realms remain open for hunts, secrets and rematches.')
          : this.ui.banner(this.realm().name, this.realm().end));
      }
      report?.stop('clear', s);
      if (this.crownLive) {
        finishCourt(this.crown, s, report, this.p.hp, this.st.life, this.dev);
        if (!this.dev) ranks.finish(this.crown);
      }
      this.save();
      return reserved;
    }

    /* ---------- the star chart ---------- */
    canChart(k) {
      return D.canChartStar(this.s, k);
    }
    refreshStarStats() {
      // Keep the same life fraction through both directions of a respec.
      // Rounding in here would let repeated refunds heal a wounded hero.
      const fraction = this.p ? Math.min(1, this.p.hp / this.st.life) : 1;
      this.stats();
      if (this.p) this.p.hp = fraction * this.st.life;
      D.syncStarEffects(this.p, this.st, this.pw);
    }
    chart(k) {
      if (!this.canChart(k)) return false;
      return this.applyStarPlan(D.starPlan(this.s, 'route', k));
    }
    applyStarPlan(plan, undo = false) {
      if (!plan || !(undo ? plan.undo(this.s) : plan.apply(this.s))) return false;
      this.refreshStarStats();
      sfx((undo ? plan.removed : plan.gained).length ? 'star' : 'refundstars');
      this.save();
      return true;
    }
    resetStars() {
      return this.applyStarPlan(D.starPlan(this.s, 'reset'));
    }
  };
