// Brass, tin and dark enamel let into the original flagstones. Each floor
// carries the construction of its instrument, even with the skyline cropped.
import { T, TAU, rng } from '../gfx.js';
import { thresholds } from './edges.js';
import { paint, stone, medallion, release } from '../terrace_parts.js';

const { PI, sin, cos, abs } = Math;
const black = '#191725',
  gold = '#c09560',
  edge = '#f2d9a9',
  bronze = '#835b40';
const pewter = '#9a9bac',
  pearl = '#d9d6cd',
  green = '#58716f',
  enamel = '#282539';

function engrave(q) {
  // The trough is wider than its brass. A lip on the sunward side
  // catches the light and a dull facet on the other side shows depth.
  function cut(width, colour = gold, fill) {
    if (fill) {
      q.fillStyle = fill;
      q.fill();
    }
    q.strokeStyle = black;
    q.lineWidth = width + 4;
    q.stroke();
    q.strokeStyle = colour;
    q.lineWidth = width;
    q.stroke();
    if (width >= 5) {
      q.save();
      q.translate(-0.8, -1.33);
      q.strokeStyle = 'rgba(255,233,191,.32)';
      q.lineWidth = 1.4;
      q.stroke();
      q.restore();
    }
  }
  function arc(r, width, tint = gold, from = 0, to = TAU) {
    q.beginPath();
    q.arc(0, 0, r, from, to);
    cut(width, tint);
  }
  function spin(a, draw) {
    q.save();
    q.rotate(a);
    draw();
    q.restore();
  }
  function around(n, draw) {
    for (let i = 0; i < n; i++) spin((TAU * i) / n, () => draw(i));
  }
  function poly(points, width, tint, fill, closed = true) {
    q.beginPath();
    q.moveTo(...points[0]);
    for (const p of points.slice(1)) q.lineTo(...p);
    if (closed) q.closePath();
    cut(width, tint, fill);
  }
  const diamond = (x, y, w, h, colour = gold, fill) =>
    poly(
      [
        [x, y - h],
        [x + w, y],
        [x, y + h],
        [x - w, y],
      ],
      3,
      colour,
      fill
    );
  function petal(inner, outer, width, tint, fill) {
    const length = outer - inner;
    q.beginPath();
    q.moveTo(0, -outer);
    for (const s of [-1, 1]) {
      const a = s < 0 ? inner : outer,
        b = s < 0 ? outer : inner,
        h = width * s;
      q.bezierCurveTo(h, -b - length * 0.26 * s, h, -a + length * 0.26 * s, 0, -a);
    }
    cut(4, tint, fill);
  }
  function boss(r, n) {
    arc(r, 8, bronze);
    arc(r - 6, 2, edge);
    around(n, i => diamond(0, -r * 0.56, 0.092 * r, 0.27 * r, i % 2 ? gold : edge, enamel));
    arc(r * 0.19, 6, gold);
  }

  // The paired paths divide at this small wind rose. Two gilded
  // lines pass around the chest, pointing to opposite stairs.
  function breath() {
    arc(487, 18, enamel);
    arc(495, 5, gold);
    arc(476, 3, edge);
    arc(438, 8, bronze);
    around(8, i => {
      petal(139, i % 2 ? 353 : 433, i % 2 ? 88 : 102, gold, '#26283d99');
      diamond(0, -262, i % 2 ? 31 : 46, i % 2 ? 52 : 93, edge, i % 2 ? bronze : '#41435c');
      spin(PI / 8, () => diamond(0, -403, 15, 31, bronze, green));
    });
    around(64, i => diamond(0, -458, i % 8 ? 3 : 13, i % 8 ? 6 : 14, i % 8 ? bronze : edge));
    boss(134, 8);
  }

  function folio() {
    const cover = (a, b, cut) => [
      [a - cut, b],
      [cut - a, b],
      [-a, b - cut],
      [-a, cut - b],
      [cut - a, -b],
      [a - cut, -b],
      [a, cut - b],
      [a, b - cut],
    ];
    poly(cover(473, 421, 117), 19, black);
    poly(cover(482, 430, 122), 5, gold);
    poly(cover(461, 409, 111), 5, edge);
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        const pos = (u, v) => [u * s, v * t];
        poly([pos(417, 211), pos(417, 285), pos(335, 367), pos(248, 367)], 7, bronze, null, false);
        diamond(...pos(370, 316), 29, 34, gold, bronze);
        for (const j of [0, 1, 2]) poly([pos(192, 142 + j * 39), pos(284, 94 + j * 32), pos(411, 108 + j * 25)], 3, gold, null, false);
      }
      diamond(0, 375 * s, 58, 22, edge, enamel);
    }
    arc(338, 26, enamel);
    arc(352, 4, gold);
    arc(326, 4, gold);
    around(16, i => diamond(0, -339, i % 4 ? 6 : 19, 9, i % 4 ? bronze : edge));
  }

  // A conductor's half fan. Leave a large quiet space under the baton.
  function beat() {
    const a = -PI + 0.22,
      b = -0.22;
    for (const r of [241, 284, 327, 370, 413]) arc(r, 3, bronze, a, b);
    for (let i = -10; i <= 10; i++) {
      const t = (i * (PI - 0.51)) / 20;
      spin(t, () => {
        const h = 453 - abs(i) * 3 - (i % 2 ? 21 : 0);
        poly(
          [
            [0, -124],
            [-7, -218],
            [-4, -h + 42],
            [-12, -h + 33],
            [0, -h],
            [12, -h + 33],
            [4, -h + 42],
            [7, -218],
          ],
          2,
          i % 2 ? bronze : gold,
          i % 2 ? black : '#a18054'
        );
      });
    }
    arc(489, 5, gold, a - 0.088, b + 0.088);
    arc(476, 3, bronze, a - 0.088, b + 0.088);
    for (const r of [175, 191]) arc(r, 4, bronze, 0.23, PI - 0.23);
    for (const s of [-1, 1]) {
      spin(s * 0.27, () => diamond(0, 360, 14, 97, bronze, enamel));
      arc(469, 3, bronze, PI / 2 + 0.47 * s - 0.13, PI / 2 + 0.47 * s + 0.13);
      spin(s * 0.47, () => diamond(0, 469, 13, 17, gold, black));
    }
    boss(109, 7);
  }

  // The cracked bell is viewed from below. The empty throat, the sound
  // bow and a sliver of the broken lip survive in alternating alloys.
  function bell() {
    const fissure = [
      [86, 2.39],
      [134, 2.29],
      [204, 2.46],
      [279, 2.33],
      [374, 2.41],
      [495, 2.24],
    ];
    const at = (r, a) => [r * cos(a), r * sin(a)];
    for (const [r, width, tint] of [
      [477, 19, enamel],
      [489, 3, pearl],
      [468, 5, green],
      [446, 7, bronze],
      [391, 18, green],
      [401, 3, edge],
      [379, 3, bronze],
      [258, 4, pewter],
      [213, 4, bronze],
      [157, 7, gold],
    ]) {
      const j = fissure.findIndex(([radius]) => radius >= r);
      const [p, a] = fissure[j - 1],
        [u, b] = fissure[j],
        angle = a + ((b - a) * (r - p)) / (u - p);
      arc(r, width, tint, angle + 0.046, angle + TAU - 0.046);
    }
    for (const s of [-1, 1])
      poly(
        fissure.map(([r, a]) => at(r, a + s * 0.031)),
        3,
        bronze,
        null,
        false
      );
    around(12, i => {
      if (i === 4 || i === 5) return;
      for (const r of [384, 401]) arc(r, 4, gold, -PI / 2 - 0.092, -PI / 2 + 0.092);
      diamond(0, -387, 21, 31, bronze, i % 2 ? enamel : '#40575d');
      diamond(0, -387, 6, 12, edge);
    });
    arc(72, 13, enamel);
    arc(64, 3, gold);
  }

  function rose() {
    // Align the absent pair of leaves with the gap in the actual wheel.
    around(12, i => {
      if (i === 1 || i === 2) return;
      for (const [r, w, t] of [
        [466, 39, enamel],
        [489, 4, gold],
        [446, 3, edge],
        [409, 5, bronze],
      ])
        arc(r, w, t, -PI / 2 - 0.257, -PI / 2 + 0.257);
      petal(176, 391, 86, gold, i % 3 ? '#27273c4d' : '#37233966');
      petal(236, 368, 52, bronze);
      diamond(0, -309, 12, 32, pewter, i % 3 ? '#3c466d' : '#652741');
      for (const s of [-1, 1]) spin((s * PI) / 12, () => petal(340, 426, 29, bronze));
      diamond(0, -466, 28, 13, bronze, i % 2 ? '#54263b' : '#38335a');
      for (const s of [-1, 1]) diamond(s * 64, -461, 6, 6, gold);
    });
    arc(155, 12, enamel);
    arc(167, 4, gold);
    around(6, () => petal(39, 143, 54, gold, '#282b43'));
    arc(37, 6, bronze);
  }

  // Deliberately straight cuts and cold lead here. A thin web once
  // connected to the missing pinion on the right side of the balcony.
  function glass() {
    for (const s of [-1, 1]) {
      const at = (v, h) => [s * v, h];
      for (let i = 0; i < 9; i++) {
        const theta = (i - 4) * 0.308,
          v = cos(theta),
          h = sin(theta),
          reach = s > 0 && i % 3 !== 1 ? 229 : 459;
        const tip = at(reach * v, reach * h);
        const lead = [at(78 + v * 44, 63 * h), at(251 * v + 22 * h, 251 * h - 22 * v), tip, at(207 * v - 29 * h, 207 * h + 29 * v)];
        if (reach < 300) {
          poly([lead[0], at(169 * v + 18 * h, 169 * h - 18 * v), tip], 3, pewter, null, false);
          continue;
        }
        poly(lead, 4, pewter, i % 2 ? '#232532ad' : '#282d44a1');
        poly([lead[1], at(300 * v, 300 * h), lead[3]], 3, bronze, null, false);
        poly([lead[0], tip], 2, bronze, null, false);
      }
    }
    diamond(0, 0, 94, 197, gold, '#23243788');
    diamond(0, 0, 47, 133, pearl);
  }

  function rest() {
    // The music box has lost almost all its ornament, including the hub.
    for (const s of [-1, 1])
      spin((s * PI) / 2, () => {
        arc(488, 3, pewter, -2.91, -0.23);
        arc(460, 4, bronze, -2.91, -0.23);
        for (let i = -12; i <= 12; i++)
          spin(i * 0.093, () => {
            const d = 425 - abs(i % 7) * 8;
            poly(
              [
                [-6, -456],
                [-6, -d],
                [6, -d],
                [6, -456],
              ],
              2,
              bronze,
              i % 2 ? '#575060' : '#9b8361'
            );
          });
        arc(389, 2, bronze, -1.94, -1.19);
      });
    arc(89, 3, bronze);
    arc(74, 3, pewter);
  }
  // At a junction, read the silhouette before the enamel colour. The
  // long point is always on the outward side, even on a descending spur.
  function seal(tint, emblem) {
    for (const s of [-1, 1]) {
      diamond(s * 367, 0, 108, 46, bronze, enamel);
      diamond(s * 344, 0, 51, 21, edge, gold);
    }
    poly(
      [
        [-143, -281],
        [0, -479],
        [143, -281],
        [0, -202],
      ],
      13,
      gold,
      enamel
    );
    diamond(0, -375, 26, 66, edge, gold);
    diamond(0, 310, 77, 121, bronze, enamel);
    q.beginPath();
    q.arc(0, 0, 316, 0, TAU);
    cut(14, gold, tint);
    arc(298, 4, edge);
    arc(269, 8, bronze);
    around(8, () => diamond(0, -285, 11, 15, edge, gold));
    emblem();
  }
  const pipes = () =>
    seal('#213b42', () => {
      for (let i = -2; i <= 2; i++) {
        const x = i * 66,
          h = -203 + abs(i) * 45;
        poly(
          [
            [x - 18, 106],
            [x - 18, h],
            [x + 18, h],
            [x + 18, 106],
            [x, 143],
          ],
          8,
          pearl,
          pewter
        );
        poly(
          [
            [x - 19, 56],
            [x + 19, 56],
          ],
          15,
          gold,
          null,
          false
        );
      }
      poly(
        [
          [-103, 159],
          [103, 159],
        ],
        13,
        edge,
        null,
        false
      );
    });
  const peal = () =>
    seal('#5a2e26', () =>
      spin(0.21, () => {
        q.save();
        q.translate(0, -156);
        arc(41, 18, gold, -PI, 0);
        q.restore();
        diamond(0, 133, 47, 59, edge, bronze);
        q.beginPath();
        q.moveTo(-179, 96);
        q.bezierCurveTo(-48, 24, -184, -163, 0, -163);
        q.bezierCurveTo(184, -163, 48, 24, 179, 96);
        q.closePath();
        cut(16, edge, gold);
        poly(
          [
            [-116, 58],
            [116, 58],
          ],
          13,
          bronze,
          null,
          false
        );
        poly(
          [
            [-174, 116],
            [174, 116],
          ],
          9,
          gold,
          null,
          false
        );
      })
    );
  const flower = () =>
    seal('#422038', () => {
      around(8, () => petal(47, 226, 81, edge, '#c74a58'));
      arc(46, 21, gold);
      diamond(0, 0, 25, 32, pearl, pearl);
    });
  const wing = () =>
    seal('#283153', () => {
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const h = 69 * i;
          poly(
            [
              [s * 58, h - 54],
              [s * (183 - i * 9), h - 130],
              [s * 147, h - 55],
              [s * 63, h - 3],
            ],
            9,
            edge,
            i === 1 ? pearl : '#b492b1'
          );
        }
      diamond(0, 0, 54, 192, edge, pearl);
      diamond(0, 0, 22, 119, pewter, '#677996');
    });
  const manual = () =>
    seal('#28263b', () => {
      for (let i = -3; i <= 3; i++) {
        const x = i * 51;
        poly(
          [
            [x - 19, -118],
            [x + 19, -118],
            [x + 19, 123],
            [x - 19, 123],
          ],
          4,
          pearl,
          pearl
        );
      }
      for (const i of [-2.5, -1.5, 0.5, 1.5, 2.5]) {
        const x = i * 51;
        poly(
          [
            [x - 14, -123],
            [x + 14, -123],
            [x + 14, 9],
            [x - 14, 9],
          ],
          6,
          bronze,
          black
        );
      }
    });
  const comb = () =>
    seal(black, () => {
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const x = s * (55 + i * 58),
            y = -189 + i * 49;
          poly(
            [
              [x - 13, 45],
              [x - 13, y],
              [x + 13, y],
              [x + 13, 45],
            ],
            8,
            pearl,
            pewter
          );
        }
      poly(
        [
          [-176, 114],
          [176, 114],
        ],
        55,
        gold,
        null,
        false
      );
      poly(
        [
          [-157, 101],
          [157, 101],
        ],
        7,
        edge,
        null,
        false
      );
    });
  return { breath, folio, beat, bell, rose, glass, rest, pipes, peal, flower, wing, manual, comb };
}

function engraving(kind, size) {
  const R = rng(86),
    q = paint(size);
  q.translate(size / 2, size / 2);
  q.scale(size / 1024, size / 1024);
  q.lineJoin = 'round';
  engrave(q)[kind]();
  q.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 3500; i++) {
    q.fillStyle = 'rgba(0,0,0,.54)';
    q.fillRect(R(-511, 511), R(-511, 511), R(1, 13), R(0.8, 3));
  }
  return stone(q, 0.42, true);
}

// One atlas and one draw for all the junctions. The empty outer rim
// around each motif prevents the next crest bleeding into its mipmaps.
function waymarks(w) {
  const tiles = thresholds(w.lay);
  const seals = [...new Set(tiles.map(t => t.mark))];
  const n = Math.ceil(Math.sqrt(seals.length));
  const size = w.rich ? 256 : 128;
  const q = paint(n * size),
    draw = engrave(q);
  q.lineJoin = 'round';
  for (const [i, id] of seals.entries()) {
    q.save();
    q.translate(((i % n) + 0.5) * size, (Math.floor(i / n) + 0.5) * size);
    q.scale(size / 1024, size / 1024);
    draw[id]();
    q.restore();
  }
  const pos = [],
    uv = [],
    idx = [];
  for (const {
    mark,
    x,
    y,
    z,
    d: [u, v],
    r,
  } of tiles) {
    const i = seals.indexOf(mark),
      j = pos.length / 3;
    for (const side of [-1, 1])
      for (const f of [1, -1]) {
        pos.push(x + r * (u * f - v * side), y + 0.014, z + r * (v * f + u * side));
        uv.push(((i % n) + (1 + side) / 2) / n, 1 - (Math.floor(i / n) + (1 - f) / 2) / n);
      }
    idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new T.Mesh(g, stone(q, 0.53, true));
  m.receiveShadow = true;
  m.name = 'Choir thresholds';
  w.g.add(m);
  return m.material;
}

export function engraver(w) {
  const mats = [waymarks(w)];
  return {
    medallion(p, r, kind) {
      const m = engraving(kind, w.rich ? 1024 : 512);
      mats.push(m);
      const tile = medallion(w, p, m, r, p.y + 0.013);
      if (kind === 'glass') tile.rotation.set(-PI / 2, PI / 2, 0, 'YXZ');
    },
    dispose: () => release(...mats),
  };
}
