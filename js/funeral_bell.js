// The fist leads. The chain lags on the backswing, pulls taut across the
// target and falls back to vertical. Everything is in torso space except
// the choir, which stays upright even during a tumble.
import { T, clamp, glowMat, lerp, TAU } from './gfx.js';
import { Chasing, bone, contour, finishGeometry, gilt, ink, rim } from './chasing.js';

const axis = new T.Vector3(), pole = new T.Vector3(), hand = new T.Vector3();
const end = new T.Vector3(), dir = new T.Vector3(), down = new T.Vector3(0,-1,0);
const cast = new Set(['rites','bearer','witness','tithe','absolve','vespers']);
const bronze = 0x87512a;
const metals = [0xe1a348,0xdbd6c5,0x8ebe93,0xd58341,0x918198,0xb0d9fb,0xf1a851];
const fires = [0xff922f,0xffd377,0xff7652,0xff9a42,0xe88abc,0x72dbfa,0xff5026];
const keeps = new Map();

export function bellClips(K) {
  const lean = (t, twist, forward, low) => K(t,-2.8,.5,1,twist,forward,low,.48,0,{ hz: forward*.33 });
  return {
    rites: [lean(.28,-.36,-.17,-.02),lean(.51,.38,.28,.18),lean(.8,.22,.21,.12)],
    bearer: [lean(.19,.31,.07,.09),lean(.44,-.41,.19,.15),lean(.75,-.28,.12,.12)],
    absolve: [lean(.18,-.13,.28,.23),lean(.49,.08,-.23,-.025),lean(.82,.2,-.12,0)],
    witness: [lean(.21,.32,-.1,.043),lean(.43,-.49,.17,.16),lean(.72,-.34,.14,.11)],
    tithe: [lean(.27,-.29,.04,.045),lean(.57,.08,.34,.31),lean(.83,.08,.18,.2)],
    vespers: [lean(.14,-.12,-.17,0),lean(.45,-.06,-.03,.07),lean(1,.12,-.1,.034)],
  };
}

// Bone masks have two carved faces so a player looking down the path can
// see the same eyes as a player facing back towards the camera.
const faces = [];
export function maskGeometry(i) {
  if (faces[i]) return faces[i];
  const g = new Chasing(), width = [.105,.124,.113,.12][i];
  g.shape(contour([[-.153,.018,.026],[-.103,.067,.047],[-.039,width*.88,.061],
    [.039,width,.076],[.106,width*.87,.063],[.143,.052,.044],[.149,.005,.011]],14),[0xbe8551,0xfff8e4]);
  for (const z of [-1,1]) {
    for (const s of [-1,1]) {
      const x = s*width;
      g.ball([x*.454,.006,z*.066],[.043,.017,.011],ink,[0,0,s*(i===1 ? -.22 : .31)],0,7);
      g.stick([x*.68,.059,z*.048],[x*.92,-.027,z*.03],.007,gilt);
      if (i !== 1) g.stick([x*.51,-.022,z*.054],[x*.34,-.097,z*.042],.005,bronze);
      if (i === 2) g.stick([x*.66,.076,z*.046],[x*.98,.153,0],.014,gilt,.003);
    }
    g.plume([0,.039,z*.073],[0,-.05,z*.084],.015,.011,bone);
    g.plate([0,.085,z*.068],[.036,.036,.008],i===3?0xfe8939:bronze,[0,0,.785]);
    g.ball([0,-.084,z*.054],[.021,i===1?.033:.009,.008],ink,undefined,0,6);
  }
  if (i === 1 || i === 3) g.tube([0,.065,0],.134,.008,gilt);
  if (i === 0) g.plume([0,.115,0],[0,.21,0],.028,.017,rim);
  const face = faces[i] = g.build();
  // Bake a little shading into the porcelain so its cheekbones survive
  // both the white courtyards and the unlit parts of the night islands.
  const { normal, color } = face.attributes;
  for (let v = 0; v < color.count; v++) {
    const k = .52 + .42*Math.abs(normal.getZ(v)) + .19*normal.getY(v) - .09*normal.getX(v);
    color.setXYZ(v,color.getX(v)*k,color.getY(v)*k,color.getZ(v)*k);
  }
  face.userData.keep = true;
  return face;
}

function carve(base, rare) {
  const key = base + (rare ? 10 : 0);
  if (keeps.has(key)) return keeps.get(key);
  const g = new Chasing(), glow = new Chasing(), trim = metals[base], fire = fires[base];
  const width = [.205,.169,.211,.239,.251,.198,.228][base], ribs = [8,6,9,10,6,8,12][base];
  // A leather grip, pommel and alternating heavy brass links.
  g.wrap(.016,.182,.024,.024,0x3a1720,.24);
  for (const y of [-.073,.104]) g.wrap(y,.025,.039,.039,trim);
  g.tube([0,.139,0],.037,.012,trim);
  for (let i = 0; i < 7; i++) g.tube([0,-.098-i*.057,0],.036,.0095,i%2?bronze:trim,[0,i%2*Math.PI*.5,0],1,10);
  g.wrap(-.482,.042,.069,.069,trim);
  g.shape(contour([[-.61,width*.692,width*.692],[-.575,width*.66,width*.66],
    [-.512,width*.398,width*.398],[-.49,.049,.049]],ribs*2),[bronze,trim],{},.93);
  for (const [y,r,w] of [[-.6,.708,.016],[-.779,.84,.012],[-.877,1.044,.024],[-.914,1.115,.014]])
    g.tube([0,y,0],width*r,w,trim,[Math.PI*.5,0,0],.96,ribs*3);
  g.shape(contour([[-.915,width*1.12,width*1.12],[-.872,width*1.048,width*1.048],
    [-.821,width*.902,width*.902]],ribs*2),[trim,bronze],{},.84);
  for (let i = 0; i < ribs; i++) {
    const a = i*TAU/ribs, s = Math.sin(a), c = Math.cos(a);
    const at = (r,y) => [s*r*width,y,c*r*width];
    g.seam([at(.348,-.507),at(.697,-.598),at(.702,-.703),at(.818,-.779),at(1.06,-.87)],.014,trim,.89,9);
    const p = a+Math.PI/ribs;
    g.seam([at(.84,-.778),[Math.sin(p)*width*.72,-.628,Math.cos(p)*width*.72],
      [Math.sin(a+TAU/ribs)*width*.84,-.778,Math.cos(a+TAU/ribs)*width*.84]],.008,rim,.8,7);
    if (base === 2 || base === 6 || rare) g.stick(at(.85,-.79),at(1.13,-.677),.018,trim,.001);
    if (rare || base === 4) glow.ball(at(1.064,-.866),[.019,.021,.019],fire,undefined,0,6);
  }
  if (base === 5) for (const s of [-1,1])
    g.seam([[s*.145,-.59,0],[s*.262,-.562,0],[s*.198,-.441,0]],.013,trim);
  if (base === 3) g.tube([0,-.62,0],.25,.011,trim);
  glow.ball([0,-.721,0],[width*.47,.15,width*.47],[0xffe8a7,fire]);
  glow.ball([0,-.927,0],[.069,.095,.069],[fire,0xffecaa]);
  const solid = finishGeometry(g.build(),g.finish), lamp = glow.build();
  solid.userData.keep = lamp.userData.keep = true;
  const kit = { solid, lamp, fire, trim, width };
  keeps.set(key,kit);
  return kit;
}

export function equipBell(h, base, rarity) {
  const key = base+'_'+rarity;
  if (h.held === key) {
    h.voice.visible = !!h.fourth;
    return;
  }
  h.held = key;
  const { solid, lamp, fire, trim, width } = carve(base,rarity === 3);
  const bell = new T.Mesh(solid,h.chrome ?? h.bladeMat);
  const far = new T.Mesh(solid,h.bladeSil);
  far.userData.sil = 1;
  far.renderOrder = 1;
  bell.add(far);
  bell.castShadow = true;
  const ember = new T.Mesh(lamp,h.emberMat ??= glowMat(1.65));
  bell.renderOrder = ember.renderOrder = 2;
  h.bladeMat.userData.u.uVein.value.set(fire);
  h.bladeMat.userData.u.uTrim.value.set(trim);
  if (!h.masks) {
    h.choir = new T.Group();
    h.root.add(h.choir);
    h.masks = [0,1,2].map(i => {
      const face = new T.Mesh(maskGeometry(i), glowMat(1.4));
      face.renderOrder = 2;
      h.choir.add(face);
      return face;
    });
    h.voice = new T.Mesh(maskGeometry(3),glowMat(1.8));
    h.voice.material.color.set(0xffcc69).multiplyScalar(1.75);
    h.voice.scale.setScalar(.76);
    h.voice.renderOrder = 2;
  }
  h.voice.position.set(0,-.689,.026+width*.766);
  h.voice.visible = !!h.fourth;
  h.sword.clear();
  h.sword.add(bell,ember,h.voice);
  h.smoke = false;
  h.edge = fire;
  h.hung = [];
}

function choir(h,t,speed,raised) {
  const earned = h.souls?.earned ?? 3, red = h.souls?.red ?? 0;
  // The play camera keeps north up. Let the choir float in its own arc
  // through the hero's turns so masks never stack when she faces sideways.
  h.choir.rotation.y = h.fitting ? 0 : -h.root.rotation.y;
  for (let i = 0; i < 3; i++) {
    const m = h.masks[i], s = i-1, phase = t*2.1+i*1.97;
    m.position.set(s*((h.fitting ? .593 : .681)+raised*.12)+.033*Math.sin(phase),
      (s ? 1.933 : 2.547)+Math.cos(phase)*.043+raised*.093+h.lift,
      (s ? -.31 : -.398)-speed*.22+.056*Math.sin(phase));
    m.rotation.set((h.fitting ? -.09 : -.694)+Math.sin(phase)*.12,-s*.26+.23*Math.cos(phase),-s*.2+.066*Math.sin(phase),'YXZ');
    const light = i < earned ? 2 : i < earned + red ? 1 : 0;
    if (m.light !== light) {
      m.light = light;
      m.material.color.set(light === 2 ? 0xfff5df : light ? 0xff3931 : 0x655671).multiplyScalar(light ? 1.46 : .69);
    }
    m.scale.setScalar((h.fitting ? 1 : 1.23)*(light ? 1.04+raised*.175 : .89));
  }
  h.voice.visible = !!h.fourth;
}

const ease = u => { u = clamp(u,0,1); return u*u*(3-2*u); };
export function poseBell(h, dt, t, spd, over, view) {
  const name = h.clip && !view ? h.cname : '', u = name ? clamp(h.ct/h.cd,0,1) : 0;
  const run = Math.sin(h.ph)*spd, breathe = h.breath || 0, bell = h.sword;
  const blend = ease(u/.22)*(1-ease((u-.69)/.31));
  const casting = cast.has(name), reach = casting ? blend : 0;
  hand.set(-.438-spd*.074,.119+breathe+.092*spd,.3-.128*run);
  dir.set(-.124+.04*Math.sin(2.1*t),-1,.108+.083*Math.cos(t*1.86)-spd*.76-run*.21);
  if (view) {
    hand.set(-.513,.228,.351);
    dir.set(-.273,-.89,.25);
  } else if (name === 'swing0' || name === 'swing1') {
    const sign = name === 'swing0' ? 1 : -1;
    const a = sign*lerp(-1.48,1.52,ease((u-.197)/.41));
    // Shoulders already turn with the swing. The wrist leads by a few frames.
    hand.lerp(end.set(-.202+.302*Math.sin(a+sign*.39),.27+.12*Math.cos(a),.315+.248*Math.cos(a)),blend);
    dir.lerp(end.set(Math.sin(a),-.132,.095+Math.cos(a)),blend);
  } else if (name === 'swing2') {
    const a = lerp(2.46,-.98,ease((u-.323)/.273));
    hand.lerp(end.set(-.24,.461+.477*Math.sin(a),.22+.309*Math.cos(a)),blend);
    dir.lerp(end.set(-.129,Math.sin(a),Math.cos(a)),blend);
  } else if (casting) {
    const high = name === 'vespers' || name === 'absolve';
    const toll = name === 'vespers' ? Math.sin(u*Math.PI*(h.peals || 3))**2 : ease((u-.22)/.25);
    const lift = high ? .842-.204*toll : name === 'tithe' ? .357 : .643-.424*toll;
    hand.lerp(end.set(name === 'tithe' ? -.119 : -.477,lift,.368),reach);
    dir.lerp(end.set(-.33,-.818,high ? .145+.61*toll : 1.24*toll-.56),reach);
  } else if (over > .01) {
    hand.set(-.37,.27,.23);
    dir.set(-.71,-.38,-.84);
  }
  dir.normalize();
  // Keep the end of the grip in the gauntlet even when an IK reach is
  // shortened by a turn, hit reaction or the shoulder's range of motion.
  h.arm('R',hand,hand,1,pole.set(-.68,-.46,-.69),axis.copy(dir).negate());
  bell.position.copy(h.j.haR.position);
  bell.quaternion.setFromUnitVectors(down,dir);
  hand.set(.372+.054*spd,-.062+spd*.146+breathe,.161+.17*run);
  if (view) hand.set(.287,.201,.289);
  if (casting) {
    const point = name === 'witness' || name === 'bearer';
    hand.lerp(end.set(point ? .187 : .414,name === 'tithe' ? .287 : point ? .492 : .593,point ? .625 : .352),reach);
  } else hand.z += blend*.149;
  h.arm('L',hand,hand,0,pole.set(.59,-.62,-.46),axis);
  choir(h,t,spd,reach);
}
