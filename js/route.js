// The central rooms of a fork are alternatives. Once the paths rejoin,
// the unchosen fight stays available as an optional detour for more loot.
export function preferredArm({ P, fork }, p) {
  const [a, b] = fork.arms;
  const distance = i => (p.x - P[i].x) ** 2 + (p.z - P[i].z) ** 2;
  return distance(b) < distance(a) ? b : a;
}

export function nextEncounter(lay, p, here, seen, cleared, occupied) {
  const { P, fork } = lay;
  const arm = fork && preferredArm(lay, p);
  for (let i = 1; i < P.length; i++) {
    if (P[i].boss) return i;
    if (P[i].kind === 'vault' || cleared[i]) continue;
    if (fork?.arms.includes(i)) {
      if (fork.arms.includes(here)) {
        if (i !== here) continue;
      } else if (seen[fork.end] || fork.arms.some(j => cleared[j]) || i !== arm) continue;
    }
    if (occupied(i)) return i;
  }
  return -1;
}

// Find the next threshold. When the routes are equally short, follow
// the side the player is already moving towards.
export function nextRoom(lay, p, here, goal) {
  const { B, fork } = lay;
  if (here === fork?.start && goal >= fork.end) return preferredArm(lay, p);
  const queue = [goal], seen = new Set(queue);
  for (const to of queue) for (const b of B) {
    const from = b.a === to ? b.b : b.b === to ? b.a : -1;
    if (from === here) return to;
    if (from < 0 || seen.has(from)) continue;
    seen.add(from);
    queue.push(from);
  }
  return goal;
}

export function checkpoint(lay, p, i, boss) {
  const { P, B, fork } = lay;
  const from = i === fork?.end ? preferredArm(lay, p) : B.find(b => b.b === i).a;
  const a = P[from], b = P[i], d = Math.hypot(a.x - b.x, a.z - b.z);
  // A boss retry starts inside the entrance but before the trigger at r - 3.
  const r = b.boss && boss ? b.r - 1.5 : b.r + 1;
  return { x: b.x + (a.x - b.x) * r / d, z: b.z + (a.z - b.z) * r / d };
}
