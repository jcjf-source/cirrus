// Shared by the game and the repeatable balance audit. Only the hero's
// existing rarity counters and item factory advance on these rolls.
import { pick } from './random.js';
import { REGIONAL, mythicFor } from './spoils.js';
import * as D from './data.js';

export const DropTable = Base =>
  class extends Base {
    il() {
      return D.itemLevel(this.threat, this.s.lvl);
    }
    luck() {
      return (
        this.s.omens.reduce((a, o) => a * (D.OMENS.find((q) => q.id === o)?.loot || 1), 1) * (1 + this.threat * 0.06) * (1 + (this.st?.luck || 0))
      );
    }
    // every mythic power the player owns or has learned
    known() {
      const s = this.s;
      return new Set([...Object.values(s.gear), ...s.bag, ...s.parcel].map((i) => i?.myth).concat(Object.keys(s.codex)));
    }
    // Altars and processions already chose their rarity. Apply the regional
    // preferences there too, without advancing the ordinary dry counters.
    localDrop(il, r, slot) {
      const region = REGIONAL[this.s.realm];
      const myth = r === 3 ? mythicFor(D.MYTHICS, this.known(), slot, region,
        this.s.finished ? this.node?.boss : null) : null;
      return D.makeItem(il, r, slot, myth, null, region);
    }
    // makes one item. No rarity given: luck decides, and luck remembers how long it has been unkind
    make(r, slot, up = 0) {
      const s = this.s,
        dry = s.dry,
        luck = this.luck(),
        il = this.il() + up;
      if (r === undefined) {
        r = D.rollRarity(luck);
        if (r < 2 && dry.r >= 11) r = 2;
      }
      if (r < 3 && (dry.m >= 110 || Math.random() < (dry.m - 60) * 0.004)) r = 3;
      dry.r = r >= 2 ? 0 : dry.r + 1;
      dry.m = r === 3 ? 0 : dry.m + 1;
      if (r === 2 && Math.random() < 0.18) {
        const piece = this.setPiece(slot);
        if (piece) return D.makeItem(il, 2, null, null, piece);
      }
      return this.localDrop(il, r, slot);
    }
    // sets you have begun come up more often than sets you have not
    setPiece(slot) {
      const s = this.s,
        own = [...Object.values(s.gear), ...s.bag, ...s.parcel].filter((i) => i?.set),
        has = (S, p) => own.some((i) => i.set === S.id && i.slot === p.slot),
        all = D.SETS.flatMap((S) => S.pieces.map((p) => ({ S, p }))).filter((q) => !slot || q.p.slot === slot),
        want = all.filter((q) => !has(q.S, q.p) && own.some((i) => i.set === q.S.id));
      return pick(want.length && Math.random() < 0.6 ? want : all)?.p;
    }

    // Signatures and deathless trophies have already been paid. They occupy
    // the unrestricted rare slot, leaving the guaranteed sword roll intact.
    bossDrops(reserved) {
      const lead = this.s.first || Math.random() < 0.25 * Math.sqrt(this.luck()) ? 3 : 2;
      const rarities = reserved ? [lead, 2, 1, 1] : [lead, 2, 2, 1, 1];
      const items = rarities.map((rarity, i) => this.make(rarity, i === 1 ? 'sword' : null, 1));
      if (this.report?.payout) this.report.finishPayout(this.s, items, this.luck());
      return items;
    }
  };
