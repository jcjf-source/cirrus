// Sculpts the gladiator, standing with his arms out, on the bones in js/herorig.js. Four things he can change (helm, chest, gloves,
// boots), each in three looks: 0 the pit gladiator, 1 the Duskborn champion, 2 the eclipse sovereign. js/hero.js puts them together.
//   node tools/hero.mjs                 everything, on as many threads as the machine can spare
//   node tools/hero.mjs helm1 chest1    only these; the rest stays as it is in js/mesh/hero.js
import { ell, tor, cyl, field, place } from './sculpt.mjs';
import { SIDES, WOOL, Y, cut, domeD, gauntlets, greaves, grow, headPart, metal, mix, only, plate, step, strand, tri, visorHelm } from './armour.mjs';
import { many } from './many.mjs';
const { max, abs, hypot, sin, cos, atan2, PI } = Math;

// 0 what the pit hands out: plain, rusty, a thin line of bronze. 1 the Duskborn champion's, engraved. 2 the eclipse sovereign's.
const PIT = { n: 0, iron: metal([0x1e1c1f, 0x413e41], 0.7), iron2: metal([0x262427, 0x4d4a4c], 0.7), trim: metal([0x57472d, 0x8f7348], 0.3), cloth: WOOL };
const DUSK = { n: 1, iron: metal([0x1a191e, 0x3b3a41], 0.3), iron2: metal([0x232228, 0x4a4850], 0.3), trim: metal([0x6b5534, 0xa3845a], 0), cloth: WOOL };
const NIGHT = {
  n: 2,
  iron: metal([0x15141b, 0x33313d], 0),
  iron2: metal([0x1f1e27, 0x454350], 0),
  trim: metal([0x7a5c2e, 0xc79f57], 0),
  cloth: { color: [0x100d17, 0x2d2638] },
};

const row = (n, l) => Array.from({ length: n }, (_, i) => [mix(-0.22, 1.72, i / (n - 1)), l * (1 - 0.42 * (i / (n - 1)) ** 1.5 - 0.22 * (i ? 0 : 1))]);
const helm0 = () => ({ main: visorHelm(PIT, { tall: 0.25, crown: row(5, 0.088) }) });
const helm1 = () => ({
  main: visorHelm(DUSK, {
    crown: row(7, 0.125),
    sides: [
      [
        [0.075, 0.265, -0.0],
        [0.115, 0.355, -0.03],
      ],
      [
        [0.112, 0.215, -0.02],
        [0.182, 0.272, -0.055],
      ],
    ],
  }),
});
function helm2() {
  const S = NIGHT;
  const tine = (a, h, r = 0.02) => {
    const x = sin(a) * 0.128,
      z = cos(a) * 0.15 - 0.022;
    return strand(
      [
        [x, 0.2, z],
        [x * 1.18, 0.2 + h * 0.6, z * 1.1 + 0.004],
        [x * 1.06, 0.2 + h, z * 1.02 - 0.03],
      ],
      (t) => mix(r, 0.002, t ** 0.9),
      S.iron2,
    );
  };
  const main = [
    ...visorHelm(S, { tall: 0.8, crown: row(5, 0.13).slice(1) }),
    headPart([cut(grow(domeD, 0.012), (x, y, z) => max(abs(y - 0.212 - z * 0.05) - 0.015, z - 0.05), S.trim, [0.18, 0.24])], 130, 0.0075, { wear: 0.4 }),
    // the crown: the brow's spire in the middle, and tines round the rest of the head
    headPart(
      SIDES.flatMap((s) => [tine(s * 0.62, 0.17), tine(s * 1.05, 0.23, 0.023), tine(s * 1.55, 0.16), tine(s * 2.1, 0.2), tine(s * 2.7, 0.14)]),
      330,
      0.0065,
      { wear: 0.3 },
    ),
    // the eclipse he carries behind him
    headPart([cyl(0.2, 0.2, 0.013, 0.003, { p: [0, 0.25, -0.232], r: [PI / 2, 0, 0], color: 0x020103 })], 60, 0.01, { line: false, ao: 0, span: 0.5 }),
  ];
  const flare = (x, y, z) => {
    const X = x,
      Y = y - 0.25,
      a = atan2(X, Y),
      q = hypot(X, Y),
      out = 0.012 + 0.014 * sin(a * 3 + 1) ** 2 + 0.085 * max(0, 1 - abs(tri(a / (PI / 2)) * (PI / 4) * q) / 0.012) * step(0.29, 0.21, q);
    return max(abs(z + 0.239) - 0.0045, 0.197 - q, q - 0.2 - out);
  };
  return { main, glow: [headPart([field(flare, [0.0, 0.5], { color: [0xff9a2c, 0xffd98a] })], 300, 0.007, { ao: 0, span: 0.55 })] };
}

const chest0 = () => ({ main: plate(PIT, 0.72) }),
  chest1 = () => ({ main: plate(DUSK, 1) });
function chest2() {
  const S = NIGHT,
    main = plate(S, 1.22),
    F = { o: [0, Y + 0.375, 0.184], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  main.push(
    { cell: 0.006, tris: 90, span: 0.12, center: F.o, skin: only('torso'), line: false, prims: place(F, [tor(0.043, 0.0095, { r: [PI / 2, 0, 0], ...S.trim })]) },
    { cell: 0.007, tris: 60, span: 0.12, center: F.o, skin: only('torso'), line: false, ao: 0, prims: place(F, [ell(0.036, 0.036, 0.02, { color: 0x040306, metal: 1 })]) },
  );
  const ray = (x, y, z) => {
    const a = atan2(x, y),
      q = hypot(x, y);
    return max(abs(z + 0.004) - 0.006, 0.05 - q, q - 0.056 - 0.04 * max(0, 1 - (tri(a / (PI / 4)) * (PI / 8) * q) / 0.009));
  };
  return { main, glow: [{ cell: 0.0055, tris: 130, span: 0.14, center: F.o, ao: 0, skin: only('torso'), prims: place(F, [field(ray, [-0.1, 0.1], { color: 0xffb13c })]) }] };
}

const gloves0 = () => ({ main: gauntlets(PIT) }),
  gloves1 = () => ({ main: gauntlets(DUSK) }),
  gloves2 = () => ({ main: gauntlets(NIGHT, 1) });

const boots0 = () => ({ main: greaves(PIT) }),
  boots1 = () => ({ main: greaves(DUSK) }),
  boots2 = () => ({ main: greaves(NIGHT, 1) });

await many(import.meta.url, 'hero', { helm0, helm1, helm2, chest0, chest1, chest2, gloves0, gloves1, gloves2, boots0, boots1, boots2 }, { helm: 130, chest: 420, gloves: 130, boots: 230 });
