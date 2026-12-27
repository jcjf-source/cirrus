// Preview the real campaign gates without touching the crew. A secret court
// keeps the name the player can see now, even in a preview of its unlock.
import { gate, inCampaign, nextNode, NODES, DESCENT } from './atlas.js';
import { BOSSES } from './bosses.js';
import { hiddenCourt, localNodes } from './loot_pin.js';

export function chartName(c, node) {
  if (hiddenCourt(c, node)) return 'Hidden court';
  return node.boss ? BOSSES[node.boss].name.split(', ')[0] : node.name;
}

export function opensAfter(c, node) {
  // Practice has its own unlocked chart. A copy mustn't turn it into a
  // two-realm campaign, or advertise unlocks in the crew's real charter.
  if (inCampaign(c, DESCENT) || c.records[node.id] || gate(c, node)) return [];
  const after = { ...c, records: { ...c.records, [node.id]: 1 } };
  return localNodes.filter(n => gate(c, n) && !gate(after, n));
}

// Follow the branch just chosen, even if the other duel has opened the
// gate. Rulers, forks and replays keep the campaign's normal priority.
export function suggestedCourse(c, hero, report) {
  const from = NODES[hero.node];
  if (hero.finished && report?.result === 'clear' && report.firstClear && report.node === hero.node &&
      from && !from.boss && from.realm === hero.realm && c.records[from.id]) {
    const [next, other] = localNodes.filter(n => n.prev.length === 1 && n.prev[0] === from.id);
    if (next && !other && !c.records[next.id] && !gate(c, next)) return next;
  }
  return nextNode(c, hero.realm);
}

// Navigate by the actual coordinates after the chart has reflowed. Prefer a
// nearby site in the indicated direction to one almost perpendicular to it.
export function neighbour(points, index, key) {
  const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key] || [];
  const from = points[index];
  if (!from || dx === undefined) return -1;
  let best = Infinity, choice = -1;
  points.forEach((to, i) => {
    const x = to.left - from.left, y = to.top - from.top;
    const ahead = x * dx + y * dy;
    if (ahead <= 0) return;
    const side = Math.abs(y * dx - x * dy);
    const score = Math.hypot(x, y) * (1 + side / ahead);
    if (score < best) { best = score; choice = i; }
  });
  return choice;
}
