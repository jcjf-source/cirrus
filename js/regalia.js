// Each armour slot fits the Gladiator's existing skeleton. Numbers are mesh
// suffixes, in the order Pit Gladiator, Duskborn Champion, Eclipse Sovereign, The Condemned, Regalia of the Storm, Vigil of the Long Night, The Butcher’s Due.
// Only set pieces override the slot. Finishing a set also dyes the cloth,
// including sets finished by a piece of jewellery.
export const ARMOUR = ['Pit Gladiator', 'Duskborn Champion', 'Eclipse Sovereign', 'The Condemned', 'Regalia of the Storm', 'Vigil of the Long Night', 'The Butcher’s Due'];
export const REGALIA = {
  condemned: {
    pieces: { helm: 3, chest: 3, boots: 3 },
    trim: 0xd8914a, vein: 0xffa855,
    cape: { dark: 0x491f12, light: 0xd07729, trim: 0xf2bf6d },
  },
  storm: {
    pieces: { gloves: 4, boots: 4 },
    trim: 0xa5d6dc, vein: 0x76e5fd,
    cape: { dark: 0x0c3448, light: 0x37afbf, trim: 0xdaf3e6 },
  },
  vigil: {
    pieces: { helm: 5, chest: 5 },
    trim: 0xc8abeb, vein: 0xbd87ff,
    cape: { dark: 0x211635, light: 0x7456bd, trim: 0xd8bef9 },
  },
  butcher: {
    pieces: { gloves: 6, boots: 6 },
    trim: 0xcd8160, vein: 0xff543f,
    cape: { dark: 0x350f1b, light: 0xae2639, trim: 0xe3b18f },
  },
};
