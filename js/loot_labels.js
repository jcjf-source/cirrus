// Label centres and obstacles share screen pixels. Reserve the actual
// nameplate width from the first frame, then try successive rows above the
// drop with a smaller allowance below it. A crowded find can stay unlabelled.
export function placeLoot(x, y, width, bounds, blocked) {
  const left = bounds.left + width / 2, right = bounds.right - width / 2;
  if (left > right) return;
  const cx = Math.min(right, Math.max(left, x));
  for (const offset of [0, -21, 21, -42, -63, 42, -84, -105, -126]) {
    const cy = y + offset;
    if (cy < bounds.top + 10 || cy > bounds.bottom - 10) continue;
    // Let the name slide horizontally as long as the drop remains under
    // the label. Prefer a clear row directly above to a large sideways jump.
    let lo = cx, hi = cx;
    for (const [bx, by, w, h] of blocked) {
      if (Math.abs(cy - by) >= 10 + h / 2) continue;
      const pad = (width + w) / 2 + 1;
      if (Math.abs(cx - bx) < pad) {
        lo = Math.min(lo, bx - pad);
        hi = Math.max(hi, bx + pad);
      }
    }
    if (lo === cx) return [cx, cy, width, 20];
    const range = Math.min(width * 0.45, 52);
    const order = cx - lo < hi - cx ? [lo, hi] : [hi, lo];
    for (const side of order) {
      if (side < left || side > right || Math.abs(side - x) > range) continue;
      if (!blocked.some(([bx, by, w, h]) => Math.abs(cy - by) < 10 + h / 2 && Math.abs(side - bx) < (width + w) / 2))
        return [side, cy, width, 20];
    }
  }
}
