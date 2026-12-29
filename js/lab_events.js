// Detailed events are local to Sandbox. Ordinary reports keep their small
// aggregate tables. Never retain an enemy, its controller or the world.
const books = new WeakMap();
export const EVENT_LIMIT = 2048;

function reserve(report) {
  let book = books.get(report);
  if (!book) {
    book = { rows:[], total:0, nextTarget:1, targets:new WeakMap() };
    books.set(report,book);
  }
  return book;
}

function append(book,r,entry) {
  const sequence = book.total++;
  book.rows[sequence % EVENT_LIMIT] = { number:sequence+1, at:r.seconds, ...entry };
}

export function logStrike(r, foe, id, amount, crit) {
  const book = reserve(r);
  // Number targets on first contact. Two enemies of the same kind must
  // stay distinguishable through a death, a new wave, or an add phase.
  const kind = foe.labDummy ? 'dummy' : foe.kind;
  let target = book.targets.get(foe);
  if (!target && kind !== 'boss') {
    target = book.nextTarget++;
    book.targets.set(foe,target);
  }
  const trait = foe.elite?.id ?? foe.champion;
  append(book,r,{ type:'hit',id,amount,crit:!!crit,kind,target,
    trait:typeof trait === 'string' ? trait : '' });
}

export function logWound(r, hit, amount) {
  append(reserve(r),r,{ type:'wound',id:hit.id,move:hit.move,
    amount,raw:hit.raw,prevented:Math.max(0,hit.raw-hit.damage) });
}

export function logSet(r, type, id, amount) {
  append(reserve(r),r,{type,id,amount});
}

export function labEvents(r) {
  const book = books.get(r);
  if (!book) return { skipped:0, rows:[] };
  const {rows,total} = book, skipped = total - rows.length;
  const start = skipped ? total % EVENT_LIMIT : 0;
  return {skipped, rows:rows.slice(start).concat(rows.slice(0,start))};
}
