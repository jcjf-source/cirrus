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

// Each outfit combines hand-picked armour patterns that fit this slot's
// rig. A finished set also dyes the trim, light and actual moving cloth.
function heraldry(id, pieces, dark, light, trim, vein) {
  return { pieces, trim, vein, cape: { dark, light, trim, crest: id } };
}
export const PATH_REGALIA = {
  sunkeep:    heraldry('sunkeep', { helm:3, chest:5 }, 0x381606, 0xd87b1d, 0xffdf85, 0xffb222),
  breach:    heraldry('breach', { chest:3, gloves:4, boots:3 }, 0x13141b, 0xa4341c, 0xdae1e2, 0xff5b1a),
  roseglass: heraldry('roseglass', { helm:5, chest:3, boots:6 }, 0x300822, 0xb41050, 0xfdb390, 0xff356a),
  loom:      heraldry('loom', { gloves:6, boots:3 }, 0x400c27, 0xdeaf93, 0xffe2b3, 0xe14657),
  parallax:  heraldry('parallax', { helm:5, gloves:4 }, 0x14234e, 0x638bd4, 0xccefff, 0x57d5ff),
  wake:      heraldry('wake', { helm:3, chest:5, boots:4 }, 0x072332, 0x237775, 0xc3e9c8, 0x55ffc3),
  turnkey:   heraldry('turnkey', { gloves:6, chest:3, boots:4 }, 0x0c3133, 0x2a8c76, 0xf2bb72, 0xc6ffcb),
  portcullis:heraldry('portcullis', { helm:3, gloves:4 }, 0x0b1c31, 0x435680, 0xe7bf93, 0xff7336),
  noonglass:  heraldry('noonglass', { helm:5, chest:2 }, 0x222051, 0x3b51a5, 0xffd669, 0xfff0ae),
  foxfire:   heraldry('foxfire', { boots:6, gloves:6, helm:3 }, 0x50200c, 0xe35411, 0xffce80, 0xaffff7),
  eyrie:     heraldry('eyrie', { gloves:4, boots:4 }, 0x173767, 0x38adeb, 0xf9e9c6, 0x8bffff),
  mews:      heraldry('mews', { chest:5, helm:2, gloves:4 }, 0x210d3d, 0x7144ad, 0xdcba63, 0x98edff),
  belfry:    heraldry('belfry', { helm:2, chest:5 }, 0x28214d, 0xb07576, 0xffdf92, 0xffd991),
  wayfarer:  heraldry('wayfarer', { chest:3, gloves:4, boots:4 }, 0x091e3e, 0x16707c, 0x98e9e5, 0x89dafb),
  bloodglass:heraldry('bloodglass', { helm:5, gloves:6 }, 0x411428, 0xb71c34, 0xffbbc3, 0xfe3960),
  pyre:      heraldry('pyre', { helm:3, chest:3, boots:6 }, 0x250917, 0xd0420b, 0xffbd62, 0xff590c),
  censure:   heraldry('censure', { helm:5, chest:2, gloves:4 }, 0x18103c, 0x704497, 0xf9d39e, 0xe7c1ff),
  blackmail: heraldry('blackmail', { gloves:6, boots:3 }, 0x100e1d, 0x3c274b, 0xc6b6cf, 0xff3361),
};
export const regalia = id => PATH_REGALIA[id] ?? REGALIA[id];
