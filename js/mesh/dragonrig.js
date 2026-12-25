// The measurements that Haemuri's sculpture (tools/boss_dragon.mjs) and his bones (js/dragonrig.js) have to agree on.
// He is modelled dead straight along z: neck joint at 0, head in front of it, tail far behind.
export const LONG = 76, // metres of him behind the head
  SPINE = 56,
  STEP = LONG / (SPINE - 1);
const sat = (v) => Math.max(0, Math.min(1, v));
// how thick he is, s metres behind the neck. The shader has the same line
export const girth = (s) => {
  const k = sat((s - 1) / 19);
  return (0.84 + 0.44 * k * k * (3 - 2 * k)) * Math.max(0, 1 - Math.max(0, s / LONG) ** 2.4) ** 0.75 + 0.1;
};
export const GIRTH = `float girth(float s){ float k=clamp((s-1.)/19.,0.,1.); return (.84+.44*k*k*(3.-2.*k))*pow(max(0.,1.-pow(max(0.,s/${LONG}.),2.4)),.75)+.1; }`;

// bones after the spine
export const HEAD = SPINE,
  JAW = HEAD + 1,
  HORN = HEAD + 2, // two
  HAIR = HEAD + 4, // six strands of four: two whiskers, four long locks of the mane
  LOCKS = 4,
  LEG = HAIR + 6 * LOCKS, // four legs of four: thigh, shin, hand, claws
  BONES = LEG + 16;
export const JAW_AT = [0, -0.2, 0.75],
  HORN_AT = [0.46, 0.86, 0.5];
// where each strand starts (on the head, his left), and the length of one of its links
export const STRANDS = [
  [0.5, 0.16, 3.2, 0.85],
  [0.62, 0.75, -0.1, 1.3],
  [0.95, 0.1, -0.25, 1.15],
];
export const STRAND_UP = 6; // modelled well clear of the body, so the shader can tell them from it
export const LEG_S = [9, 41], // metres back
  LEG_X = 0.7,
  LEG_Y = -0.35,
  THIGH = 2.5,
  SHIN = 2.6;
