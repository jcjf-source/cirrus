// Shared by the game and the repeatable balance audit. Only the hero's
// existing rarity counters and item factory advance on these rolls.
import { pathSetsFor, setMatches } from './set_catalogue.js';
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
      if (r === 2) {
        // Preserve the realm sets' entire 18% band as well as their
        // duplicate protection. The next 6% is for the active discipline.
        const roll = Math.random();
        if (roll < .24) {
          const piece = roll < .18 ? this.setPiece(slot) : this.pathPiece(slot);
          if (piece) return D.makeItem(il, 2, null, null, piece);
        }
      }
      return this.localDrop(il, r, slot);
    }
    pathPiece(slot) {
      const s = this.s;
      const sets = pathSetsFor(s).filter(set => setMatches(set,s));
      const fits = p => !slot || p.slot === slot;
      const all = sets.flatMap(set => set.pieces).filter(fits);
      const missing = sets.flatMap(set => D.missingSetPieces(s,set)).filter(fits);
      return pick(missing.length && Math.random() < .6 ? missing : all);
    }
    // sets you have begun come up more often than sets you have not
    setPiece(slot) {
      const s = this.s,
        own = [...Object.values(s.gear), ...s.bag, ...s.parcel].filter((i) => i?.set),
        has = (S, p) => own.some((i) => i.set === S.id && i.slot === p.slot),
        all = D.REALM_SETS.flatMap((S) => S.pieces.map((p) => ({ S, p }))).filter((q) => !slot || q.p.slot === slot),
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
