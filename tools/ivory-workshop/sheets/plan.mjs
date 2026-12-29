import assert from 'node:assert/strict';

// Local drawing convention. Rotate the game plan so the incoming
// crossing is on the lower edge. The compass still points to the throne end.
const routes = {
  entry: ['doors', 'sentries'],
  sentries: ['entry', 'nave'],
  seat: ['nave', 'parade', 'blades'],
  parade: ['seat', 'chapel'],
  chapel: ['parade', 'fan'],
  fan: ['chapel', 'doors'],
  blades: ['seat', 'lists'],
  lists: ['blades', 'gauge'],
  gauge: ['lists', 'doors'],
  doors: ['fan', 'seal'],
  seal: ['doors', 'jury'],
  jury: ['board', 'seal'],
  witnesses: ['seat', 'harness'],
  harness: ['witnesses', 'loft', 'review'],
};

const round = n => Math.round(n * 100) / 100;
const seq = points => points.map(p => p.map(round).join(',')).join(' ');

function fitting(card, name) {
  if (card.id === 'A') return name === 'A · guard plinth';
  if (card.id === 'B') return name.startsWith('B · ');
  if (card.id === 'C') return name === 'C · balance frame';
  if (card.id === '09') return name.endsWith('ern rail') || name === 'A · guard plinth';
  return name.startsWith(card.id + ' · ') || (card.id === '08' && name.includes(' leaf'));
}

function arrow([x, z], ab, sgn, sc) {
  const angle = round((Math.atan2(ab[1] * sgn, ab[0] * sgn) * 180) / Math.PI);
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    z +
    ') rotate(' +
    angle +
    ') scale(' +
    1 / sc +
    ')"><path d="M-8 0H7M1 -5L7 0L1 5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" fill="none"/></g>'
  );
}

export function floor(card, room, manifest, survey) {
  const lanes = manifest.paths
    .filter(p => p.a === room.i || p.b === room.i)
    .map(p => {
      const isStart = p.a === room.i,
        run = isStart ? p.s0 : p.s1;
      const at = [p.A[0] + run * p.d[0] - room.x, p.A[1] + run * p.d[1] - room.z];
      const out = p.d.map(v => (isStart ? v : -v));
      const role = manifest.rooms[isStart ? p.b : p.a].role;
      const tag = routes[room.role].indexOf(role);
      return { at, out, tag, w: p.w };
    });
  const incoming = lanes.find(l => l.tag === 0);
  assert(incoming && lanes.some(l => l.tag > 0), room.role);
  const angle = Math.atan2(...incoming.out);
  const turn = round((angle * 180) / Math.PI);
  const tall = !!incoming.out[1];
  const rw = tall ? room.width : room.depth,
    rh = tall ? room.depth : room.width;
  const sc = Math.min(250 / (rw + 9), 206 / (rh + 9));
  const ways = lanes.map(({ at, out, tag, w }) => {
    const line = [at[0] + out[0] * 6, at[1] + out[1] * 6];
    const color = tag === 0 ? '#e6b463' : '#8ab6c9';
    return (
      '<g color="' +
      color +
      '"><line x1="' +
      at[0] +
      '" y1="' +
      at[1] +
      '" x2="' +
      line[0] +
      '" y2="' +
      line[1] +
      '" stroke="' +
      (tag < 0 ? '#615b62' : color) +
      '" stroke-opacity=".33" stroke-width="' +
      w * 2 +
      '"/>' +
      (tag < 0 ? '' : arrow([at[0] + out[0] * 1.3, at[1] + out[1] * 1.3], out, tag === 0 ? -1 : 1, sc)) +
      '</g>'
    );
  });
  const requested = survey.placements.filter(p => p.zone === 'r' + room.i && p.hull.length);
  const hot = requested.filter(p => fitting(card, p.piece));
  assert(hot.length, card.id + ' has no installed plan');
  function outline(p, bright) {
    const points = p.hull.map(([x, z]) => [x - room.x, z - room.z]);
    return (
      '<polygon points="' +
      seq(points) +
      '" fill="' +
      (bright ? '#d1aa68' : '#4d4951') +
      '" stroke="' +
      (bright ? '#ffe3ab' : '#77717a') +
      '" stroke-width="' +
      0.8 / sc +
      '"/>'
    );
  }
  const surround = requested.filter(p => !hot.includes(p)).map(p => outline(p, false));
  let guards = '';
  if (card.id === 'A') {
    for (const p of survey.placements.filter(
      p => p.zone === 'r' + room.i && ['Ivory guard', 'Sworn guard'].includes(p.piece)
    )) {
      const x = p.xyz[0] - room.x,
        z = p.xyz[2] - room.z;
      guards +=
        '<path transform="translate(' +
        x +
        ' ' +
        z +
        ') rotate(' +
        -p.yaw +
        ')" d="M-1 -.8L0 -1.2L1 -.8L.85 .52L0 1.52L-.85 .52Z" fill="#671b2a" stroke="#e4ccb1" stroke-width=".13"/>';
    }
  }
  const glow = hot.map(p => outline(p, true));
  const ring = room.main
    ? '<circle r="16.5" fill="#202029" stroke="#d4c5ab" stroke-width=".28" stroke-dasharray="1.45 1.15"/><circle r="1" fill="#d4c5ab"/>'
    : '<path d="M-3.1 -12V12H3.1V-12Z" fill="#681d2b" stroke="#a4514f" stroke-width=".12"/>';
  return (
    '<svg viewBox="0 0 326 236" class="plan"><g transform="translate(163 118) rotate(' +
    turn +
    ') scale(' +
    sc +
    ')">' +
    ways.join('') +
    '<polygon points="' +
    seq(room.rim) +
    '" stroke="#928576" stroke-width="' +
    1 / sc +
    '" fill="#2d2b33"/>' +
    '<path d="M-4.3 0H4.3M0 4.3V-4.3" stroke="#9d9380" stroke-width=".2"/>' +
    ring +
    surround.join('') +
    glow.join('') +
    guards +
    '</g><g transform="translate(303 27)"><text x="0" y="-13" text-anchor="middle" fill="#d4c5ab" font-size="10">N</text><g transform="rotate(' +
    turn +
    ')"><path d="M0 -11L4 7L0 4L-4 7Z" fill="#e8c28a"/><path d="M0 3L0 -8L2 5Z" fill="#805c37"/></g></g></svg>'
  );
}
