// The diagram belongs to both the playable palace and the camera book.
// Outlines and crossings are surveyed. The smaller marks are conventional
// plan symbols, kept legible at the scale of the map in the phone menu.
const gold = '#c79b5c',
  brass = '#997447',
  dark = '#1a151b';
const n = x => +x.toFixed(2);
const side = f => f(-1) + f(1);
const repeat = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('');
const line = (d, color = gold, width = 0.85) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const ring = (x, z, r, color = brass) =>
  `<circle cx="${x}" cy="${z}" r="${r}" fill="none" stroke="${color}" stroke-width=".82"/>`;
const box = (x, z, w, h, fill = brass, degrees = 0) =>
  `<rect x="${x - w / 2}" y="${z - h / 2}" width="${w}" height="${h}" fill="${fill}" stroke="none"${degrees ? ' transform="rotate(' + degrees + ' ' + x + ' ' + z + ')"' : ''}/>`;
const rug = (x, z, w, h) =>
  box(x, z, w, h, '#913039') +
  line(`M${x - w / 2 + 0.65} ${z - h / 2}v${h}M${x + w / 2 - 0.65} ${z - h / 2}v${h}`, gold, 0.44);
const seal = r =>
  ring(0, 0, r) +
  ring(0, 0, r - 2.7) +
  repeat(
    16,
    i =>
      `<path d="M0 ${r - 3}l1 1.55L0 ${r}l-1 -1.45Z" transform="rotate(${i * 22.5})" fill="${brass}" stroke="none"/>`
  );
function marks(role) {
  switch (role) {
    case 'entry':
    case 'nave':
    case 'sentries':
      return (
        rug(0, 0, 6, 28) +
        side(d =>
          [-8.34, 8.34, ...(role === 'sentries' ? [] : [-2.78, 2.78])]
            .map(
              z => box(8.45 * d, z, 8, 4.4, dark) + side(i => box(8.45 * d + 2 * i, z, 2.5, 2.8, '#d4bd8d'))
            )
            .join('')
        )
      );
    case 'seat':
      return (
        rug(0, 6, 6, 50) +
        side(d => box(d * 8.25, -24, 3.5, 10, gold)) +
        repeat(6, i => box(0, -20 + i * 0.95, 10 - i * 0.9, 0.61, '#e7c780')) +
        line('M-6 -28L-3.5 -23L0 -28L3.5 -23L6 -28M-4 -22H4', '#efd693', 1.65)
      );
    case 'parade':
      return (
        rug(0, 0, 4, 48) +
        side(d => side(i => box(22.5 * d, 12 * i, 5, 10))) +
        box(-22.5, 0, 5, 10) +
        line('M-18 -17V17M18 -17V17')
      );
    case 'chapel':
      return (
        rug(10, -8, 3.6, 38) +
        line('M-17 16L-10 21H10L17 16M-14 14L-9 18H9L14 14', gold, 1.4) +
        side(d => box(10 * d, 16, 4, 3))
      );
    case 'fan':
      return seal(14.5) + side(d => line(`M${d * 9} 13l${d * 8} 9M${d * 10} 22l${d * 7} -9`, gold, 1.6));
    case 'blades':
      return (
        box(-22, 8, 4, 14, gold) +
        box(22, -12, 4, 14, gold) +
        box(-6, 22, 14, 4, gold) +
        line('M-18 1V15M18 -19V-5M-13 18H1')
      );
    case 'lists':
      return side(d => line(`M${d * 11} -19V19M${d * 14} -19V19`) + box(16 * d, 0, 6, 12));
    case 'gauge':
      return seal(15.5) + line('M-14 20H14M0 17V25M-9 20L-12 24H-6ZM9 20L6 24H12Z', gold, 1.15);
    case 'doors':
      return (
        rug(0, -4, 6, 54) +
        side(
          d =>
            box(11 * d, 24, 8, 8, '#b9854a') +
            line(`M${d * 7} 21.5L${d * 1} 18 M${d * 7} 14.5A7 7 0 0 ${d > 0 ? 0 : 1} 0 21.5`, gold, 1.3)
        )
      );
    case 'seal':
      return (
        seal(15.5) +
        side(
          d =>
            box(13.5 * d, -20, 16, 5, dark, d * 34) +
            repeat(4, i =>
              box(
                n(d * (13.5 + (2 * i - 3) * 1.65)),
                n(-20 + (2 * i - 3) * 1.12),
                2.7,
                3,
                d === 1 && i === 1 ? '#653634' : '#d8bf90',
                d * 34
              )
            )
        )
      );
    case 'board':
      return `<rect x="-8" y="-8" width="16" height="16" stroke="${gold}" stroke-width=".5" fill="url(#iv-board)"/>`;
    case 'jury':
      return repeat(3, i => line(`M-20 ${5 + i * 3}q20 20 40 0`)) + box(0, 18, 6, 6, '#b43d43');
    case 'witnesses':
      return (
        ring(0, 0, 15) +
        line('M-13 9L0 -14L13 9Z') +
        ring(0, -14, 2.1, gold) +
        side(d => ring(d * 13, 9, 2.1, gold))
      );
    case 'harness':
      return line('M-18 -17Q-27 0 -18 17M-15 -16Q-22 0 -15 16', gold, 1.4) + side(d => box(-18, d * 6, 4, 5));
    default:
      return '';
  }
}

function ground(p) {
  const rim = p.rim ?? p.hull.map(s => [s.nx * s.d + s.nz * s.lo, s.nz * s.d - s.nx * s.lo]);
  return 'M' + rim.map(([x, z]) => n(x) + ',' + n(z)).join('L') + 'Z';
}
function span(b) {
  const at = d => [n(b.A[0] + d * b.d[0]), n(b.A[1] + d * b.d[1])].join(',');
  const d = 'M' + at(b.s0 - 1) + 'L' + at(b.s1 + 1);
  return (
    line(d, brass, b.w * 2 + 0.6) +
    line(d, '#5a4337', b.w * 2 - 1.2) +
    (b.carpet ? line(d, '#882f37', b.carpet) : '')
  );
}
// Gold leaf over a ruled field. The same coordinates are used for
// outlines, the active route and the traveller's heading.
const frame = `<defs>
  <style>
    .iv-map .iv-bridges,.iv-map .iv-north{pointer-events:none}
    .iv-map .room{cursor:pointer;outline:none}
    .iv-map .iv-stone{fill:url(#iv-stone);stroke:#cda465;stroke-width:.88}
    .iv-map .walk-active .iv-stone{fill:url(#iv-rose);stroke:#ffdeb0;stroke-width:1.22}
    .iv-map .room:is(.marked,:hover,:focus-visible,[aria-current]) .iv-stone{fill:#976337;stroke:#ffebb5;stroke-width:1.6}
    .iv-map .iv-badge{stroke:#c19556;stroke-width:.68;fill:#191520}
    .iv-map text.iv-number,.iv-map text.iv-key{fill:#fff2cf;text-anchor:middle;font:700 11.7px var(--serif, var(--display, Georgia));stroke:none;dominant-baseline:middle;pointer-events:none}
    .iv-map text.iv-key{font-size:11px;fill:#ebc88a}
    .iv-map .walk-active .iv-badge{stroke:#ffe4b2;fill:#571523}
    .iv-map .room:is(.marked,:hover,:focus-visible,[aria-current]) .iv-badge{stroke:#fff2cf;fill:#f6d298}
    .iv-map .room:is(.marked,:hover,:focus-visible,[aria-current]) text{fill:#1c1620}
  </style>
  <pattern id="iv-board" patternUnits="userSpaceOnUse" width="4" height="4"><path fill="#cfc1a6" stroke="none" d="M0 0h2v2H0ZM2 2h2v2H2Z"/></pattern>
  <pattern id="iv-grid" patternUnits="userSpaceOnUse" width="20" height="20"><path fill="none" d="M0 20V0H20M1.2 0H0V1.2" stroke="#ccaa70" stroke-opacity=".18" stroke-width=".52"/></pattern>
  <linearGradient id="iv-stone" x2=".42" y2="1"><stop stop-color="#57464a"/><stop offset="1" stop-color="#302b36"/></linearGradient>
  <linearGradient id="iv-rose" x2=".27" y2="1"><stop stop-color="#9e4557"/><stop offset="1" stop-color="#661e36"/></linearGradient>
</defs>
<rect x="-136" y="-225" width="272" height="450" fill="url(#iv-grid)" stroke="#b98b50" stroke-width=".6"/>
${side(d => side(t => line(`M${140 * d} ${202 * t}v${27 * t}h${-28 * d}m${21 * d} ${-12 * t}l${-6 * d} ${6 * t}h${6 * d}z`, gold, 1.1)))}
<g class="iv-north" transform="translate(88 -169)" color="${gold}">
 <text class="iv-key" y="-29">N</text>
 ${ring(0, 0, 19.5)}${ring(0, 0, 15.5)}
 <path d="M0 -26L4 -4L23 0L4 4L0 23L-4 4L-23 0L-4 -4Z" fill="none" stroke="currentColor" stroke-width="1"/>
 <path d="M0 -26L4 -4L0 0L-4 -4ZM4 4L23 0H0L0 23L-4 4ZM-23 0L-4 -4L0 0Z" fill="currentColor" stroke="none"/>
</g>
${line('M-123 207h40M-123 203v8M-103 205v4M-83 203v8', gold, 1.14)}
<text class="iv-key" x="-103" y="199">40 m</text>`;

function badge(p, index, player, holes, goal) {
  const small = p.width < 21 || p.depth < 18;
  const board = p.role === 'board';
  const r = small ? 7.6 : p.main ? 9.25 : 8.1;
  const near = player && Math.abs(p.x - player.x) < r + 3 && Math.abs(p.z - player.z) < r + 4;
  const delta = near ? (player.z >= p.z ? -1 : 1) * (small ? 10 : 12) : board ? -9.5 : 0;
  if (holes) holes.push(`<circle cx="${p.x}" cy="${p.z + delta}" r="${r + 0.5}" fill="black"/>`);
  const pin = goal
    ? `<circle cy="${delta}" r="${r + 1.4}" fill="none" stroke="#88efff" stroke-width="1.7"/>`
    : '';
  return `${pin}<circle class="iv-badge" cy="${delta}" r="${r}"/><text class="iv-number" y="${delta + 0.6}">${index + 1}</text>`;
}

export function palaceMap(rooms, paths, { player, yaw = 0, hall, lineTo = [], target, book = false } = {}) {
  // Keep the dotted line out of the numbers even on the central axis.
  const holes = lineTo.length ? [] : null;
  const roomsSvg = rooms
    .map((p, i) => {
      const label = i + 1 + ' · ' + p.stop;
      const tags = book
        ? `tabindex="0" role="button" aria-label="${label}"`
        : `data-step="${i}" data-route="${p.stage}"`;
      const shape = ground(p);
      return `<g class="room${hall === p.stage ? ' walk-active' : ''}" ${tags} transform="translate(${p.x} ${p.z})">
      <title>${label}</title>
      <path class="iv-stone" d="${shape}"/>
      ${p.main ? `<path d="${shape}" fill="none" stroke="${brass}" stroke-width=".57" transform="scale(.906)"/>` : ''}
      ${marks(p.role)}
      ${badge(p, i, player, holes, target === i)}
    </g>`;
    })
    .join('');
  const trace = lineTo.length
    ? `<mask id="iv-trace" maskUnits="userSpaceOnUse" x="-142" y="-232" width="284" height="464">
        <rect x="-142" y="-232" width="284" height="464" stroke="none" fill="white"/>${holes.join('')}
      </mask><path mask="url(#iv-trace)" d="M${[player, ...lineTo].map(p => n(p.x) + ',' + n(p.z)).join('L')}" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="#7bedff" stroke-width="2.2" stroke-dasharray="2.8 3.9"/><circle mask="url(#iv-trace)" cx="${lineTo.at(-1).x}" cy="${lineTo.at(-1).z}" r="3.5" stroke="#91f6ff" stroke-width="1.8" fill="#1f414f"/>`
    : '';
  const you = player
    ? `<g class="walk-you" transform="translate(${n(player.x)} ${n(player.z)}) rotate(${n((-yaw * 180) / Math.PI)})">
    <circle r="5"/><path d="M0 -4L3.6 2.9L0 1.3L-3.6 2.9Z"/></g>`
    : '';
  const attributes = book ? 'role="group" aria-label="Map of the 27 landings"' : 'aria-hidden="true"';
  return `<svg class="iv-map${book ? '' : ' walk-map'}" ${attributes} viewBox="-142 -232 284 464">
    ${frame}
    <g class="iv-bridges">${paths.map(span).join('')}</g>
    ${roomsSvg}
    <g class="iv-bridges">${trace}</g>
    ${you}
  </svg>`;
}
