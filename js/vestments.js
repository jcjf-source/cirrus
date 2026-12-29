// The bell keeper's vestments are cut in the bind frames of the common
// skeleton. Each half of the long skirt follows its own thigh. A narrow
// stole bridges the slit and the cloth solver carries the train.
import { REGALIA, regalia } from './regalia.js';
import { contour, harness, ink, leather, rim } from './chasing.js';
import { habitFor, headdress, gorget, mantlePiece, orphrey, tabard } from './penitent_regalia.js';

const shadow = 0x23101f, wine = 0x651627, bronze = 0x8d592f, ivory = 0xfff4d9;
const fabrics = [
  { dark: 0x340b19, light: 0xa62a34, trim: 0xd19a47, vein: 0xf87742 },
  { dark: 0x250e20, light: 0xc3253e, trim: 0xedbe6a, vein: 0xff9950 },
  { dark: 0x140d23, light: 0x632959, trim: 0xf0c681, vein: 0xf69d83 },
  ...Object.values(REGALIA).map(({ cape, trim, vein }) => ({ ...cape, trim, vein })),
];
const sides = [-1, 1];
const pleat = (n, w) => (p, a) => {
  const fold = 1 + w * Math.cos(n * a);
  p[0] *= fold;
  p[2] *= fold;
};
const clasp = (g, p, r, gem) => {
  g.tube(p, r, r * .22, rim, undefined, 1, 10);
  g.ball(p, [r * .88, r * .97, r * .55], gem, undefined, .4, 7);
};

function veil(g, tier) {
  const { trim, vein } = fabrics[tier], high = tier ? .043 : 0;
  // An arch cut away from the pleats leaves a recess for the black veil.
  const folds = pleat(14, .073);
  g.shape(contour([[-.226,.241,.189,-.052],[-.124,.201,.174,-.045],[.019,.167,.179,-.028],
    [.16,.164,.163,-.031],[.272,.133,.116,-.04],[.342+high,.088,.076,-.048],
    [.385+high,.007,.011,-.056]], 56, (p, a, j) => {
    folds(p, a);
    if (j <= 3) p[2] -= Math.max(0, Math.cos(a) - .53) * (j < 3 ? .39 : .1);
  }), [0xbca78e, ivory]);
  g.shape(contour([[-.167,.087,.056,.069],[-.096,.126,.06,.091],[.031,.122,.064,.091],
    [.114,.081,.059,.096],[.158,.014,.018,.123]], 14), [0x0b0710,0x1a0d18]);
  for (const s of sides) {
    const hem = [[s*.197,-.204,.092],[s*.152,-.074,.12],[s*.121,.052,.145],[s*.068,.126,.157],[0,.16,.157]];
    g.seam(hem,.014,ivory,.08);
    g.seam(hem.map(([x,y,z]) => [x+s*.013,y+.007,z+.006]),.005,trim);
    g.seam([[0,.153,.157],[s*.093,.178,.114],[s*.155,.145,.021],[s*.158,.101,-.059]],.009,trim);
    g.plume([s*.125,.134,.07],[s*.08,.286+high,.058],.018,.009,trim,1);
    g.ball([s*.04,.012,.155],[.019,.005,.004],0xf9be78,[0,0,s*.19],.45,6);
    clasp(g,[s*.173,-.035,.052],.024,vein);
    g.stick([s*.173,-.054,.052],[s*.179,-.137,.063],.004,trim);
    g.plume([s*.179,-.118,.067],[s*.187,-.183,.083],.014,.009,trim,1);
    if (tier) g.plume([s*.14,.14,.057],[s*.187,.287,.018],.026,.012,trim,1);
  }
  // A reliquary down the centre seam. The raised points read in profile.
  g.plume([0,.121,.172],[0,.371+high,.001],.028,.013,trim,1);
  clasp(g,[0,.181,.157],.021,vein);
  if (tier >= 2) g.tube([0,.152,-.124],.238,.012,trim);
}

function bodice(g, tier, cloth) {
  const { dark, light, trim, vein } = cloth;
  g.shape(contour([[-.107,.205,.151],[-.014,.178,.134],[.132,.139,.112],
    [.248,.171,.129],[.369,.217,.166,.019],[.454,.229,.155,.007],
    [.526,.242,.127],[.59,.106,.102]], 24, pleat(12,.026)), [dark,light]);
  g.wrap(.565,.093,.206,.17,ink,.08,0,-.31);
  g.wrap(.542,.023,.205,.165,trim);
  g.wrap(.097,.157,.162,.13,leather,.28,0,-.068);
  for (const y of [.028,.069,.14,.17]) g.wrap(y,.012,.17-y*.067,.138-y*.05,trim);
  if (cloth.crest) return gorget(g, cloth);
  for (const s of sides) {
    g.seam([[s*.146,.537,.109],[s*.137,.446,.135],[s*.111,.38,.174],
      [s*.084,.29,.14],[s*.056,.168,.125],[s*.102,.008,.12]],.009,trim);
    g.seam([[s*.192,.482,.108],[s*.116,.382,.177],[0,.328,.185]],.006,rim);
    g.plume([s*.076,.18,.116],[s*.174,.35,.113],.027,.009,trim,1);
    g.plume([s*.051,.183,.123],[s*.026,.272,.145],.02,.008,trim,1);
    for (let i = 0; i < 3; i++) g.stick([s*.056,.131-i*.035,.128],[-s*.056,.096-i*.035,.131],.004,bronze);
    if (tier) g.seam([[s*.19,.5,-.067],[s*.138,.29,-.096],[s*.046,.156,-.122]],.011,trim);
  }
  clasp(g,[0,.337,.19],.034,vein);
  g.plume([0,.317,.185],[0,.217,.146],.024,.009,rim,1);
  g.plate([0,.083,.145],[.086,.086,.025],trim,[0,0,.785]);
  clasp(g,[0,.083,.159],.026,wine);
}

function sleeve(joint, side, mantle, gloves) {
  const s = side === 'R' ? -1 : 1;
  const shoulder = joint('sh'+side, 'chest'), upper = joint('ua'+side,'chest');
  const arm = joint('la'+side), hand = joint('ha'+side);
  const full = !!mantle.crest;
  const { dark, light, trim, vein } = full ? mantle : fabrics[gloves];
  const knuckle = full ? dark : bronze;
  shoulder.ball([s*.026,.006,0],[.146,.119,.154],mantle.dark,undefined,.22);
  if (full) mantlePiece(shoulder, s, mantle);
  else {
    for (let i = 0; i < 3; i++) {
      shoulder.plume([0,.09-i*.042,.093],[s*(.16-i*.016),-.064-i*.045,.071],.058,.037,i ? mantle.light : mantle.trim,i ? .28 : .82);
      shoulder.plume([0,.097-i*.048,-.053],[s*.143,-.052-i*.047,-.09],.066,.031,mantle.trim,.78);
    }
    clasp(shoulder,[s*.067,.029,.132],.027,mantle.vein);
  }
  upper.shape(contour([[-.36,.072,.078],[-.256,.102,.102],[-.136,.116,.108],[-.048,.119,.122],[.034,.085,.101]],20,pleat(10,.071)),[mantle.dark,mantle.light]);
  for (const y of [-.258,-.223]) upper.wrap(y,.014,.114,.108,mantle.trim,full ? .58 : 1);
  arm.shape(contour([[-.329,.061,.063],[-.243,.064,.066],[-.089,.093,.087],[.026,.083,.08]],12),[ink,dark],{},.55);
  arm.plume([0,-.276,.064],[0,.06,.092],.074,.033,full || gloves ? light : bronze,full ? .56 : .8);
  for (let i = 0; i < 4; i++) arm.wrap(-.282+i*.071,.024,.072+i*.011,.073+i*.009,trim,full ? .59 : .94,0,.045);
  if (gloves) clasp(arm,[0,-.102,.109],.023,vein);
  hand.ball([0,0,-.019],[.062,.077,.066],ink,undefined,.32,8);
  for (let i = 0; i < 4; i++) {
    const y = .048-i*.031;
    hand.ball([s*.012,y,.027],[.054,.018,.042],i%2 ? knuckle : trim,[0,.08*s,0],full ? .62 : .81,6);
    hand.plate([s*.051,y,.002],[.019,.024,.064],trim,[0,-s*.23,0]);
  }
  hand.ball([-s*.039,.042,.015],[.029,.05,.034],knuckle,[.6,.46*s,0],full ? .59 : .85,6);
}

function panels(joint, side, tier, cloth) {
  const s = side === 'R' ? -1 : 1, panel = joint('sk'+side,'chest');
  const { dark, light, trim } = cloth;
  // The inside edge falls back, leaving air for a step. Gores widen at
  // the sides and trail behind, clear of the boots and the ground.
  const hem = [[-.846,.241,.304,-.093,s*.112],[-.737,.218,.273,-.064,s*.094],
    [-.39,.17,.197,-.023,s*.04],[-.139,.145,.177,0,s*.012],[.09,.118,.143]];
  const cut = (p,a,j) => {
    const fold = 1+.057*Math.cos(10*a);
    p[0] = (p[0]-(hem[j][4] || 0))*fold + (hem[j][4] || 0);
    p[2] *= fold;
    if (!j) p[1] += .136 * Math.max(0,Math.cos(a)) + .023*Math.cos(10*a);
  };
  panel.shape(contour(hem,40,cut),[light,dark]);
  for (let i=0; i<2; i++) {
    const edge = [];
    for (let k=0; k<=36; k++) {
      const a = k*Math.PI/18;
      const p = [s*.112+Math.sin(a)*.246,-.814+i*.043,-.093+Math.cos(a)*.312];
      cut(p,a,0);
      edge.push(p);
    }
    panel.seam(edge,i ? .004 : .01,trim,cloth.crest ? .32 : .77,44);
  }
  if (cloth.crest) return orphrey(panel, s, cloth, hem, cut);
  for (let i = 0; i < 2; i++) {
    const x = s * (i ? .144 : -.052);
    panel.seam([[x*.4,.02,.139],[x*.73,-.204,.177],[x,-.431,.181],[x+.078*s,-.706,.202]],i ? .005 : .009,trim,.72);
  }
  for (const z of [-.07,.028]) panel.plume([s*.342,-.785,z],[s*.253,-.527,z+.036],.03,.009,trim,.88,Math.PI*.5);
  if (tier) panel.plume([s*.09,-.7,.23],[s*.061,-.415,.187],.033,.015,trim,.9);
}

function boot(joint, side, tier, cloth) {
  const thigh = joint('th'+side), shin = joint('sn'+side), foot = joint('ft'+side);
  const { dark, trim } = cloth.crest ? cloth : fabrics[tier];
  thigh.wrap(-.21,.556,.101,.098,ink,.02);
  shin.shape(contour([[-.501,.056,.061],[-.303,.074,.073],[-.134,.085,.086],[0,.084,.092]],12),[ink,dark],{},.5);
  shin.plume([0,-.426,.058],[0,.022,.098],.057,.024,bronze,.81);
  for (const y of [-.411,-.32,-.129]) shin.wrap(y,.023,.098+y*.06,.1+y*.058,trim);
  foot.shape(contour([[-.079,.083,.15,.071],[-.042,.086,.154,.061],
    [.023,.073,.096,.016],[.069,.058,.063]],12),[ink,leather],{},.36);
  foot.wrap(-.061,.012,.09,.157,trim,.8,.064);
  if (tier) foot.ball([0,-.029,.158],[.078,.042,.077],trim,undefined,cloth.crest ? .62 : .91);
}

export function fitVestments(h, look) {
  const { helm = 0, chest = 0, gloves = 0, boots = 0 } = look;
  const dye = regalia(look.set), cloth = habitFor(look.set) || fabrics[chest];
  harness(h, look, joint => {
    if (cloth.crest) headdress(joint('head'),cloth);
    else veil(joint('head'),helm);
    bodice(joint('torso'),chest,cloth);
    joint('hips').ball([0,-.014,0],[.228,.161,.162],cloth.dark);
    const stole = joint('front','chest');
    if (cloth.crest) tabard(stole,cloth);
    else {
      stole.shape(contour([[-.621,.008,.011,.09],[-.539,.084,.021,.085],[-.26,.085,.035,.043],[.078,.093,.023,0]],8),[shadow,cloth.dark]);
      for (const s of sides) stole.seam([[s*.079,.059,.021],[s*.078,-.221,.073],[s*.07,-.513,.105],[0,-.622,.103]],.009,cloth.trim);
      stole.plume([0,-.194,.078],[0,-.521,.12],.034,.011,cloth.trim,1);
    }
    for (const side of ['R','L']) {
      sleeve(joint, side, cloth, gloves);
      panels(joint, side, chest, cloth);
      boot(joint, side, boots, cloth);
    }
  });
  const u = h.mat.userData.u;
  u.uTrim.value.set(dye?.trim ?? cloth.trim);
  u.uVein.value.set(dye?.vein ?? cloth.vein);
  h.waist.cover('none');
  h.cape.m.visible = true;
  h.cape.hang({ len: 1.19, top: .54, back: -.174, sag: -.19, lie: .175 });
  h.cape.dye(dye?.cape ?? cloth);
}
