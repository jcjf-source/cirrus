// The report records what fell. The hero and the island decide where it is
// now. Keep no equipment, inventory or world references in the report.
// A drop can bounce twice, fly back to the ship or survive a checkpoint.
const seen = new WeakMap();

// A review may follow a find between stores. Never widen it to include
// unrelated gear, even if older items have the same persistent number.
export function storedFinds(rows) {
  return new Set(rows.filter(({ place, item }) => item && (place === 'bag' || place === 'hold')).map(r => r.item));
}

export class VoyageSpoils {
  xp = 0;
  shards = 0;
  items = new Map();

  note(it, how = 'drop') {
    if (it.coin || it.id == null) return;
    let row = seen.get(it);
    if (!row) {
      const { slot, base, name, il, rarity, myth, signature, set, trophy, champion } = it;
      row = { slot, base, name, il, rarity, myth, signature, set, trophy, champion };
      seen.set(it, row);
      // Older crews can have duplicate ids. Preserve the ordinary lookup
      // for unique ids and keep every additional drop in the same order.
      this.items.set(this.items.has(it.id) ? Symbol() : it.id, row);
    }
    if (how === 'reward') row.reward = true;
    if (how === 'taken') row.taken = true;
    return row;
  }

  collect(it, value) {
    this.shards += value;
    const row = this.note(it);
    if (row) row.scrap = value;
  }

  // Resolve on opening each page, so changing gear, claiming a parcel or
  // melting a sword never leaves a button pointing at the wrong piece.
  rows(hero, loot, current) {
    const at = new Map();
    const add = (item, place) => {
      const drop = seen.get(item);
      if (drop) at.set(drop, { item, place });
    };
    for (const { it } of loot) if (!it.coin) add(it, 'island');
    for (const it of hero.parcel) add(it, 'hold');
    for (const it of hero.bag) add(it, 'bag');
    for (const it of Object.values(hero.gear)) if (it) add(it, 'worn');
    return [...this.items.values()].map(drop => {
      const now = at.get(drop);
      if (now) return { drop, ...now };
      const place = drop.scrap ? 'scrap' : drop.taken || drop.reward ? 'gone' : current ? 'island' : 'left';
      return { drop, place };
    });
  }
}
