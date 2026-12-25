// The greatswords.
import { T, Geo, ico, cyl, cone, box } from './gfx.js';

/* ---------- greatsword: blade along +Y, edge along X ---------- */
export const EDGE = [0xa98bff, 0x6cc4ff, 0xffd566, 0x3ff5c0];
const swords = {};
export function swordGeo(base, rarity) {
  const key = base + '_' + rarity;
  if (swords[key]) return swords[key];
  const S = new Geo(),
    G = new Geo(),
    s = new T.Shape(),
    L = 2.15,
    e = EDGE[rarity];
  let pts;
  if (base === 0)
    pts = [
      [-0.15, 0],
      [-0.2, 0.25],
      [-0.17, 0.4],
      [-0.2, 0.55],
      [-0.23, 1.75],
      [0.06, L],
      [0.23, 1.8],
      [0.2, 0.55],
      [0.17, 0.4],
      [0.2, 0.25],
      [0.15, 0],
    ];
  else if (base === 1)
    pts = [
      [-0.13, 0],
      [-0.16, 0.5],
      [-0.1, 1.1],
      [0.06, 1.7],
      [0.36, L + 0.05],
      [0.3, 1.6],
      [0.27, 1.1],
      [0.3, 0.8],
      [0.22, 0.5],
      [0.24, 0.3],
      [0.13, 0],
    ];
  else {
    pts = [[-0.13, 0]];
    for (let i = 1; i <= 7; i++) {
      const y = i * 0.27;
      pts.push([-0.16, y - 0.09], [-0.29, y + 0.04], [-0.16, y + 0.05]);
    }
    pts.push([0, L + 0.05]);
    for (let i = 7; i >= 1; i--) {
      const y = i * 0.27 - 0.1;
      pts.push([0.16, y + 0.05], [0.29, y + 0.04], [0.16, y - 0.09]);
    }
    pts.push([0.13, 0]);
  }
  pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p)));
  s.closePath();
  const ex = (k, d, b) => {
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: 0.02, bevelSegments: 1 });
    g.translate(0, 0, -d / 2);
    g.scale(k, 1, 1);
    return g;
  };
  S.add(ex(1, 0.05, 0.012), [0x2c2350, 0x5d4f94]);
  G.add(ex(1.13, 0.012, 0.02), [e, 0xffffff], { p: [0, 0.02, 0] });
  S.add(box(0.07, 1.45, 0.12), [0x120b28, 0x3b2a6e], { p: [base === 1 ? 0.03 : 0, 0.85, 0] });
  for (let i = 0; i < 4; i++) G.add(ico(0.045, 0), e, { p: [base === 1 ? 0.03 : 0, 0.4 + i * 0.32, 0], s: [1, 1.5, 1.7] });
  S.add(box(0.62, 0.11, 0.16), [0xb98a42, 0xffe0a0], { p: [0, -0.02, 0] });
  for (const q of [-1, 1]) S.add(cone(0.09, 0.3, 6), 0xf3cd84, { p: [q * 0.36, 0.05, 0], r: [0, 0, -q * 0.9] });
  G.add(ico(0.09, 0), e, { p: [0, 0, 0.06], s: [1, 1, 0.8] });
  S.add(cyl(0.038, 0.038, 0.62, 8), [0x7b2f55, 0xb8527c], { p: [0, -0.36, 0] }).add(ico(0.09, 0), 0xf3cd84, { p: [0, -0.72, 0] });
  const r = (swords[key] = { s: S.build(), g: G.build() });
  r.s.userData.keep = r.g.userData.keep = 1;
  return r;
}
