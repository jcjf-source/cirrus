// Ceremonial masks and shoulder guards for the six complete hunts. All
// fittings live on the head or shoulder joints of the ordinary harness.
import { bone, contour, ink, rim } from './chasing.js';
import { regalia } from './regalia.js';

const sides = [-1, 1];
const mirror = sign => (x, y, z) => [sign*x, y, z];
const facet = { flat: true };
const ivory = 0xfff4df, ice = 0xe3f8ff;

// The shadow under the hood keeps the individual visors closed at the
// temples, including when the hunter turns to look along a drawn arrow.
function cowl(g, { dark, light }, height, tail) {
  g.shape(contour([[-.15,.175,.16,-.019],[-.025,.181,.171,-.02],
    [.082,.173,.172,-.025],[height-.077,.145,.147,-.031],
    [height-.029,.105,.115,-.044],[height-.009,.069,.086,tail*.41],
    [height,.032,.044,tail*.69],[height+.003,.003,.003,tail]],16), [dark,light]);
  g.shape(contour([[-.116,.08,.064,.068],[-.049,.137,.087,.079],
    [.042,.144,.104,.067],[.12,.122,.082,.061],[.164,.065,.052,.05]],12), ink, facet);
}

function stone(g, [x,y,z], w, h, c, depth = .014) {
  g.shape(contour([[y-h,.001,.001,z,x],[y,w,depth,z,x],[y+h,.001,.001,z,x]],4), c, facet, .17);
}

function slit(g, p, c, z = .211, lift = .05) {
  g.plume(p(.012,.018,z),p(.14,lift+.008,z-.043),.027,.013,ink);
  g.plume(p(.024,.021,z+.011),p(.124,lift,z-.02),.011,.008,c);
}

// The Turnkey's Oath. The bow of the key bridges a high pointed hood.
// Its stem guards the nose and its wards sit over the mouth.
function turnkey(g, s) {
  const { dark, light, trim, vein } = s;
  cowl(g,s,.296,-.268);
  const arch = [[-.157,-.099,.104],[-.166,.049,.126],[-.117,.154,.137],
    [0,.261,.123],[.117,.154,.137],[.166,.049,.126],[.157,-.099,.104]];
  g.seam(arch,.027,[dark,light],.22);
  g.seam(arch.map(([x,y,z])=>[x,y,z+.025]),.008,trim,.78);
  g.shape(contour([[-.113,.047,.028,.158],[-.06,.111,.046,.15],
    [.012,.143,.052,.138],[.069,.125,.046,.124]],8),[ink,0x225855],facet,.55);
  for (const sign of sides) {
    const p = mirror(sign);
    g.seam([p(.069,-.114,-.169),p(.073,.061,-.18),p(.056,.219,-.17),
      p(.04,.265,-.15),p(.023,.289,-.095),p(.019,.285,-.018)],.007,trim,.71);
    g.plume(p(.006,.068,.201),p(.162,.119,.138),.046,.027,[0x906034,trim],.65);
    g.plume(p(.137,.082,.131),p(.068,-.093,.189),.039,.019,[trim,light],.6);
    g.plume(p(.145,.003,.144),p(.095,-.115,.139),.03,.018,trim,.84);
    slit(g,p,vein);
  }
  g.tube([0,.144,.181],.056,.014,trim,undefined,.74,14);
  stone(g,[0,.144,.189],.02,.032,vein);
  g.stick([0,.093,.19],[0,-.095,.216],.019,trim,.012,.72,6);
  for (const [y,w] of [[-.043,.054],[-.084,.038]]) {
    g.plate([w*.5,y,.213],[w,.019,.021],rim,undefined,.65);
  }
}

// The Falling Gate. An iron helm with actual gaps between its teeth.
function portcullis(g, s) {
  const { dark, light, trim, vein } = s;
  const steel = 0x8497b0;
  g.shape(contour([[-.128,.165,.148,-.024],[.013,.175,.178,-.014],
    [.142,.189,.189,-.002],[.21,.173,.167],[.235,.113,.121]],10),[dark,light],facet,.64);
  g.shape(contour([[-.11,.062,.028,.138],[-.046,.15,.044,.139],
    [.075,.163,.047,.137],[.113,.135,.046,.128]],10),ink,facet);
  g.wrap(.174,.05,.191,.191,steel,.72);
  g.wrap(.197,.012,.192,.192,trim,.76);
  g.wrap(-.091,.015,.173,.162,trim,.79,-.021);
  // A grated vent in the crown reads from the overhead battle camera.
  g.wrap(.237,.01,.093,.093,trim,.73);
  g.wrap(.244,.01,.082,.082,dark,.34);
  for (const i of [-1,0,1]) {
    g.plate([i*.039,.251,0],[.016,.009,i ? .083 : .13],i ? steel : vein,undefined,.35);
  }
  for (let i=3; i<=7; i++) {
    const a = Math.PI*i/5, x = Math.sin(a), z = Math.cos(a);
    g.stick([x*.17,-.095,z*.157-.021],[x*.189,.158,z*.189],.007,steel,.012,.75,6);
    g.ball([x*.18,-.061,z*.171-.019],[.012,.012,.012],trim,undefined,.78,5);
  }
  for (let i=0; i<8; i++) {
    const a = Math.PI*i/4, x = Math.sin(a), z = Math.cos(a);
    g.plate([x*.164,.238,z*.164],[.083,.092,.057],light,[0,a,0],.63);
    g.plate([x*.164,.282,z*.164],[.086,.014,.063],steel,[0,a,0],.7);
  }
  for (const sign of sides) {
    const p = mirror(sign);
    g.plume(p(.004,.117,.192),p(.191,.059,.11),.066,.032,[dark,steel],.69);
    g.stick(p(0,.152,.223),p(.178,.092,.15),.012,trim,.009,.8,5);
    g.plume(p(.16,.088,.113),p(.137,-.118,.117),.044,.032,steel,.68);
    g.plume(p(.013,.036,.198),p(.151,.043,.176),.021,.012,vein);
  }
  for (const i of [-2,-1,0,1,2]) {
    const x = i*.055, z = .21-i*i*.008, y = -.117+Math.abs(i)*.022;
    g.plate([x,.008,z],[.023,.132,.021],i ? steel : trim,undefined,.71);
    g.plume([x,-.033,z],[x,y,z+.003],.026,.016,i ? steel : trim,.68);
  }
  g.plate([0,-.012,.209],[.257,.015,.018],steel,undefined,.77);
  g.plume([0,.269,.195],[0,.102,.222],.031,.016,[trim,steel],.74);
  stone(g,[0,.12,.23],.023,.042,vein);
}

// Glass of the Meridian. Leave daylight between the graduated dial and
// the hood. The right eye sights through a separate little brass lens.
function noonglass(g, s) {
  const { dark, light, trim, vein } = s;
  cowl(g,s,.218,-.195);
  const pivot = [0,.054,-.091];
  g.tube(pivot,.248,.013,trim,undefined,.69,28);
  g.tube(pivot,.22,.005,rim,undefined,.68,24);
  for (let i=0;i<12;i++) {
    const a = Math.PI*i/6, point = r => [Math.sin(a)*r,.054+Math.cos(a)*r,-.091];
    if (!(i%3)) {
      g.plume(point(.146),point(.328),.036,.017,trim,.7);
      g.plume(point(.21),point(.319),.013,.022,vein);
    } else g.stick(point(.21),point(.26),.007,trim,.005,.8,5);
  }
  g.shape(contour([[-.124,.013,.016,.191],[-.06,.108,.043,.147],
    [.009,.134,.049,.141],[.034,.115,.037,.132]],8),[dark,light],facet,.55);
  for (const sign of sides) {
    const p = mirror(sign);
    g.plume(p(0,.073,.19),p(.171,.1,.116),.032,.02,trim,.76);
    g.plume(p(.142,.038,.136),p(.007,-.103,.208),.024,.014,trim,.72);
    if (sign>0) slit(g,p,vein,.191,.042);
  }
  g.plume([0,.056,.205],[0,.198,.157],.038,.018,trim,.76);
  stone(g,[0,.122,.204],.014,.031,vein);
  const lens = [-.072,.031,.199];
  g.ball(lens,[.061,.061,.031],[0x26155b,0x599bdb],undefined,.49,8);
  g.tube(lens,.063,.011,trim,undefined,.73,14);
  stone(g,[-.072,.031,.231],.018,.047,vein);
  g.stick([-.111,.031,.231],[-.033,.031,.231],.005,vein,.005,.16,5);
}

// The Fox's Wedding. A lacquered porcelain mask, with vermilion cuts
// under the eyes and a black nose at the tip of a short tapered muzzle.
function foxfire(g, s) {
  const { trim, vein } = s;
  const cinnabar = 0xca270a;
  cowl(g,s,.203,-.197);
  g.shape(contour([[-.109,.026,.018,.217],[-.062,.077,.035,.194],
    [-.013,.144,.048,.158],[.069,.163,.05,.145],
    [.141,.132,.044,.127],[.187,.034,.015,.122]],12),[0xf2bc86,ivory],facet,.12);
  for (const sign of sides) {
    const p = mirror(sign);
    g.shape(contour([[.056,.054,.064,.014,sign*.118],[.137,.08,.078,.022,sign*.13],
      [.213,.059,.054,.023,sign*.16],[.337,.002,.003,.026,sign*.208]],6),[0xf69547,ivory],facet,.12);
    g.plume(p(.129,.129,.108),p(.204,.317,.042),.049,.016,[cinnabar,0x771425],.14);
    // The mask is tied behind the ears in a red wedding knot.
    g.seam([p(.14,.136,-.056),p(.117,.095,-.147),p(.071,.062,-.184),p(0,.058,-.201)],.007,trim,.54);
    g.plume(p(0,.056,-.2),p(.097,.114,-.167),.032,.017,[0x8b0c1e,cinnabar],.11);
    g.plume(p(.009,.055,-.202),p(.052,-.074,-.18),.021,.012,[0x8b0c1e,cinnabar],.13);
    g.plume(p(.084,-.055,.176),p(.205,.018,.103),.047,.025,ivory,.16);
    g.plume(p(.038,.079,.198),p(.161,.128,.14),.016,.01,cinnabar);
    slit(g,p,vein,.217,.067);
    for (const i of [0,1]) {
      g.plume(p(.117+i*.035,-.032+i*.04,.199-i*.008),
        p(.051,-.07+i*.029,.225),.011,.007,cinnabar);
    }
  }
  stone(g,[0,.107,.199],.022,.059,cinnabar);
  stone(g,[0,.115,.21],.008,.025,trim);
  stone(g,[0,.058,-.206],.019,.029,trim);
  g.shape(contour([[-.104,.002,.003,.253],[-.074,.031,.017,.237],
    [-.063,.025,.014,.233]],6),ink,facet,.21);
}

// The High Eyrie. The visor sweeps back into three white primaries.
// Its hooked beak is one continuous tapered surface in profile.
function eyrie(g, s) {
  const { dark, light, trim, vein } = s;
  cowl(g,s,.237,-.271);
  for (const sign of sides) {
    const p = mirror(sign);
    for (let i=0; i<3; i++) {
      g.plume(p(.08,.063-i*.042,.129),p(.253-i*.01,.23-i*.069,-.167+i*.029),
        .047,.027,[light,ice],.21,sign*.35);
    }
    g.plume(p(.006,.063,.205),p(.191,.143,.086),.062,.037,ice,.19);
    g.plume(p(.03,.021,.175),p(.143,-.112,.108),.051,.03,[ice,light],.21);
    g.plume(p(.11,.047,.171),p(.065,-.102,.172),.031,.018,dark,.25);
    slit(g,p,vein,.216,.067);
  }
  g.shape(contour([[-.113,.001,.002,.213],[-.059,.023,.018,.235],
    [.005,.057,.046,.223],[.068,.044,.041,.187],[.108,.01,.011,.154]],8),[0xc19246,trim],facet,.52);
  g.shape(contour([[.061,.022,.021,.179],[.122,.037,.054,.124],
    [.19,.048,.077,.062],[.24,.034,.093,-.021],
    [.269,.024,.087,-.081],[.301,.002,.009,-.202]],6),[light,ice],facet,.24);
  g.seam([[0,.091,.191],[0,.189,.143],[0,.24,.074],
    [0,.274,-.012],[0,.302,-.204]],.006,trim,.57);
}

// The Royal Mews. The points of a crown alternate with long pinions,
// while the ivory feathers beneath the diadem frame a narrow violet veil.
function mews(g, s) {
  const { dark, light, trim, vein } = s;
  cowl(g,s,.21,-.163);
  g.shape(contour([[-.131,.028,.016,.177],[-.062,.102,.041,.157],
    [.006,.127,.045,.146],[.039,.118,.039,.133]],8),[dark,light],facet,.42);
  g.wrap(.127,.062,.189,.174,trim,.72);
  g.wrap(.126,.026,.193,.177,dark,.4);
  for (let i=0;i<8;i++) {
    const a = Math.PI*i/4, p = (r,y) => [Math.sin(a)*r,y,Math.cos(a)*r];
    g.plume(p(.156,.12),p(.237,i%2 ? .243 : .304),.066,.024,[trim,bone],.78,a);
    g.plume(p(.176,.126),p(.241,i%2 ? .224 : .283),.034,.014,[light,dark],.23,a);
  }
  for (const sign of sides) {
    const p = mirror(sign);
    g.plume(p(.005,.063,.203),p(.18,.127,.116),.04,.019,trim,.78);
    for (const i of [0,1,2]) g.plume(p(.143-i*.036,.043-i*.018,.147+i*.026),
      p(.158-i*.052,-.057-i*.036,.091+i*.059),.037,.019,[0xbc9969,ivory],.16);
    slit(g,p,vein);
  }
  stone(g,[0,.177,.218],.058,.174,trim,.03);
  stone(g,[0,.176,.247],.031,.067,vein,.018);
  g.plume([0,.046,.212],[0,-.098,.219],.022,.016,trim,.7);
}

// The bow shoulder stays close to the body. The shooting shoulder has
// room for the heavy guard, which moves as the drawing elbow rises.
function pad(g, s, left) {
  g.ball([0,-.023,0],[.127,.122,.132],[s.dark,s.light],undefined,.24,8);
  g.wrap(-.078,.033,.13,.137,s.trim,.75);
  g.wrap(-.082,.016,.133,.14,s.hide,.24);
  return mirror(left ? 1 : -1);
}

function shackle(g, s, left) {
  const p = pad(g,s,left);
  if (left) return;
  g.shape(contour([[-.124,.13,.143,0,-.03],[-.07,.164,.168,0,-.026],
    [.036,.155,.156,0,-.023],[.111,.073,.085,0,-.038]],10),[s.dark,s.light],facet,.59);
  g.shape(contour([[-.085,.162,.166,0,-.028],[-.069,.167,.171,0,-.026]],10),s.trim,facet,.77);
  g.shape(contour([[.026,.16,.161,0,-.024],[.041,.155,.155,0,-.024]],10),s.trim,facet,.77);
  const at = p(.098,.026,.112);
  g.tube(at,.104,.023,s.trim,[-.2,-.47,0],.76,14);
  g.plate(p(.113,-.063,.132),[.18,.099,.06],s.trim,[-.2,-.47,0],.75);
  g.plate(p(.127,-.058,.158),[.141,.073,.008],s.dark,[-.2,-.47,0],.36);
  g.plate(p(.13,-.057,.162),[.13,.061,.009],s.trim,[-.2,-.47,0],.65);
  g.ball(p(.134,-.05,.164),[.024,.024,.015],ink,undefined,.2,6);
  g.plume(p(.134,-.047,.165),p(.134,-.11,.163),.014,.009,ink);
  for (const i of [0,1,2]) {
    g.tube(p(.185+i*.006,-.12-i*.048,.038),.035,.009,s.trim,[0,i%2 ? 1.3 : -.35,0],.8,8);
  }
}

function battlement(g, s, left) {
  const p = pad(g,s,left);
  for (const i of [0,1,2]) {
    const y = -.122+i*.068, x = .17-i*.017, dx = (left ? 1 : -1)*(.053-i*.011);
    g.shape(contour([[y,x,.15,0,dx],[y+.018,x,.151,0,dx],
      [y+.095,x*.72,.114,0,dx]],8),[s.dark,s.light],facet,.64);
    g.shape(contour([[y,x+.005,.155,0,dx],[y+.013,x+.005,.155,0,dx]],8),i===2 ? s.trim : 0x96abc1,facet,.78);
  }
  for (let j=0; j<5; j++) {
    const a = (j-2)*.69, x = Math.cos(a), z = Math.sin(a)*.87;
    g.plume(p(.05+x*.119,.066,z*.163),p(.08+x*.15,-.193,z*.177),.035,.02,0x93a1af,.68,a);
    g.plume(p(.065+x*.127,.044,z*.167),p(.091+x*.165,-.144,z*.183),.012,.012,s.vein,.14,a);
  }
}

function astrolabe(g, s, left) {
  const p = pad(g,s,left);
  if (left) return;
  const pivot = p(.096,-.017,.103), axis = [-.22,-.56,0];
  g.ball(pivot,[.157,.151,.051],[s.dark,s.light],axis,.54,10);
  g.tube(pivot,.151,.015,s.trim,axis,.74,18);
  g.tube(p(.115,-.01,.134),.091,.009,s.trim,axis,.7,14);
  for (let j=0; j<8; j++) {
    // Shorten the inward point so the string can pass in a cross-body draw.
    const a = Math.PI*j/4, r = j%2 ? .114 : j===6 ? .153 : .207;
    const x = .141+.85*r*Math.sin(a), z = .157-.53*r*Math.sin(a);
    g.plume(p(.141,.001,.157),p(x,r*Math.cos(a),z),j%2 ? .019 : .035,.014,
      j%2 ? s.vein : s.trim,.71);
  }
  g.ball(p(.149,.002,.168),[.032,.032,.03],s.vein,undefined,.1,6);
}

function brushes(g, s, left) {
  const p = pad(g,s,left);
  for (let i=-2;i<=2;i++) {
    const a = i*.59, x = Math.cos(a), z = Math.sin(a);
    const end = p(x*(left ? .189 : .266),-.217+.024*i*i,z*.174);
    const at = p(x*.113,.066,z*.114);
    g.plume(at,end,.069,.044,[ivory,0xffc170],.18,a+1.5);
    g.plume(at,p(x*(left ? .18 : .234),-.139+.016*i*i,z*.176),.079,.057,[0xbb1e07,s.light],.2,a+1.5);
    g.plume(p(x*.071,.103,z*.071),p(x*.202,-.039,z*.164),.044,.039,s.trim,.65,a+1.5);
    g.seam([p(x*.103,.086,z*.101),p(x*.162,.026,z*.162),
      p(x*.203,-.077+i*i*.014,z*.199)],.006,s.trim,.72,4);
  }
}

function wings(g, s, left) {
  const p = pad(g,s,left);
  for (let i=0;i<6;i++) {
    const x = (left ? .263 : .334)-i*.027;
    const y = .101-i*.063, z = -.203+i*.058;
    const root = p(.064,.044,.06);
    g.plume(root,p(x,y,z),.057,.028,[s.light,ice],.18);
    g.plume(root,p(x*.82,y*.72,z*.74+.024),.047,.027,[s.dark,s.light],.23);
    g.stick(p(.081,.044,.087),p(x*.84,y*.78,z*.78+.051),.009,0xffdf93,.002,.49,5);
  }
  g.plume(p(.015,.101,.07),p(.158,-.151,.158),.088,.039,ice,.19);
}

function pinions(g, s, left) {
  const p = pad(g,s,left);
  for (let i=-2; i<=2; i++) {
    const a = i*.6, x = Math.cos(a), z = Math.sin(a)*.84;
    g.plume(p(x*.073,.074,z*.073),p(x*.208,-.278+i*i*.025,z*.205),
      .072,.05,[s.dark,s.light],.42,a+1.47);
    g.plume(p(x*.091,.079,z*.091),p(x*.225,-.186+i*i*.021,z*.215),
      .069,.036,s.trim,.76,a+1.47);
    g.plume(p(x*.115,.066,z*.113),p(x*.227,-.134+i*i*.017,z*.224),
      .044,.026,s.dark,.38,a+1.47);
    g.ball(p(x*.176,-.045+i*i*.016,z*.182),[.022,.035,.022],s.vein,undefined,.14,5);
  }
}

function attire(id, mask, guard, hide, flight) {
  const { cape, trim, vein } = regalia(id);
  return { ...cape, trim, vein, mask, guard, hide, flight };
}

const suits = {
  turnkey: attire('turnkey',turnkey,shackle,0x4a2e1e,0xa0edd3),
  portcullis: attire('portcullis',portcullis,battlement,0x292438,0xff8247),
  noonglass: attire('noonglass',noonglass,astrolabe,0x302139,0xffea98),
  foxfire: attire('foxfire',foxfire,brushes,0x481818,ivory),
  eyrie: attire('eyrie',eyrie,wings,0x16283e,ice),
  mews: attire('mews',mews,pinions,0x37162e,0xb481ec),
};
export const huntRegalia = id => Object.hasOwn(suits,id) ? suits[id] : null;
