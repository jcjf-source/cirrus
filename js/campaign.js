// The voyage through the realms, and the player's star chart.
import { layout } from './world.js';
import { sfx } from './audio.js';
import { BOSSES } from './bosses.js';
import * as D from './data.js';

export const Campaign = (Base) =>
  class extends Base {
    /* ---------- realms ---------- */
    get realmIndex() {
      const s = this.s;
      return (s.realm ??= D.realmAt(s.tier));
    }
    realm() {
      return D.REALMS[this.realmIndex];
    }
    // what the target asks for and how far along it is
    goal() {
      const R = this.realm(),
        n = Math.min(R.goal.n, R.goal.kind === 'tier' ? this.s.best || 0 : this.s.goal || 0);
      return { realm: R, text: R.goal.text, n, need: R.goal.n, done: this.realmDone(this.realmIndex) };
    }
    realmDone(i) {
      return !!this.s.done?.includes(D.REALMS[i].id);
    }
    progress(kind, n) {
      const s = this.s,
        R = this.realm(),
        g = R.goal;
      if (this.realmDone(this.realmIndex)) return;
      if (kind === 'tier') s.best = Math.max(s.best || 0, n);
      if (kind !== g.kind) return;
      if (kind !== 'tier') s.goal = (s.goal || 0) + n;
      if ((kind === 'tier' ? s.best : s.goal) < g.n) return;
      s.done = [...(s.done || []), R.id];
      const mid = kind === 'chests' || kind === 'elites';
      this.after(mid ? 1.4 : 2.2, () => {
        const p = this.p;
        sfx('level');
        this.fx.beam(p.x, p.z, 1.4, 0x6b2468, 1.2, 22);
        this.toss(this.make(3), p.x, p.z);
        this.coins(p.x, p.z, 16);
      });
      this.after(mid ? 1.6 : 7.4, () => this.ui.banner(R.name, R.end));
      this.save();
    }
    // called once an island is dark
    onClear() {
      const s = this.s;
      this.progress('clears', 1);
      this.progress('omens', s.omens.length);
      this.progress('tier', s.tier + 1);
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
      void this.realmIndex;
      super.begin();
    }

    /* ---------- where the airship can go ---------- */
    voyages() {
      const s = this.s,
        now = this.realmIndex,
        over = this.realmDone(D.REALMS.length - 1),
        next = Math.min(now + 1, D.REALMS.length - 1),
        t = s.tier + 1,
        out = [],
        // someone you have not met comes first, then whoever you met longest ago
        bosses = Object.keys(BOSSES).sort((a, b) => s.faced.indexOf(a) - s.faced.indexOf(b));
      for (let i = 0; i < 3; i++) {
        // a finished realm opens the next one; an unfinished one keeps you until its target is met
        let r = now,
          tier = t + (i === 2 ? 1 : 0);
        if (over) r = (s.clears + i * 2) % D.REALMS.length;
        else if (tier > D.REALMS[now].to) {
          if (this.realmDone(now)) r = next;
          else tier = Math.max(s.tier, D.REALMS[now].to);
        }
        const R = D.REALMS[r],
          n = Math.min(3, i === 0 ? 1 : (i === 1 ? (t > 2 ? 2 : 1) : 2) + (t > 9 ? 1 : 0)),
          own = [...R.omens].sort(() => Math.random() - 0.5),
          rest = D.OMENS.map((o) => o.id)
            .filter((o) => !own.includes(o))
            .sort(() => Math.random() - 0.5),
          pals = R.pals.filter((p) => D.PALETTES[p]);
        let seed, name;
        // no two islands of one name on the same chart
        do {
          seed = (1 + Math.random() * 1e9) | 0;
          name = layout(seed, false).name;
        } while (out.some((v) => v.name === name));
        // the first two omens belong to the realm, a third can be anything
        const omens = [];
        for (const o of [own[i % own.length], own[(i + 1) % own.length], rest[i]].slice(0, n)) if (!omens.includes(o)) omens.push(o);
        out.push({
          seed,
          tier,
          omens,
          realm: r,
          realmName: R.name,
          story: r !== now || over ? R.story : '',
          pal: pals[(s.clears + i) % pals.length] || 'dawn',
          name,
          boss: bosses[i % bosses.length],
        });
      }
      return out;
    }
    sail(v) {
      const s = this.s;
      if (v.realm !== undefined && v.realm !== s.realm) {
        s.realm = v.realm;
        s.goal = 0;
      }
      s.boss = v.boss;
      super.sail(v);
    }

    /* ---------- the star chart ---------- */
    canChart(k) {
      const t = this.s.talents;
      return !t[k] && this.s.pts > 0 && D.starNear(k).some((q) => t[q]);
    }
    chart(k) {
      if (!this.canChart(k)) return false;
      this.s.talents[k] = 1;
      this.s.pts--;
      this.stats();
      sfx('loot', D.TALENTS[k].key ? 3 : 2);
      this.save();
      return true;
    }
    resetStars() {
      this.s.pts += Object.keys(this.s.talents).filter((k) => k !== 'root').length;
      this.s.talents = { root: 1 };
      this.stats();
      this.save();
    }
  };
