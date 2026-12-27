// The bodies of those who wait on the Halcyon Shelf besides the Kindly Light: Pascal, the Nine Doves, Dame Parasol and the Other Guest, after
// their turnarounds in concept-art/bosses/roster/01_halcyon_shelf. What they do is in boss_court.js and court_patterns.js.
import { T, angDiff, charMat, clamp, damp } from './gfx.js';
import { standIn } from './standin.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';
import { REST, hostModel } from './host.js';
import { glide, smooth, spring } from './limbs.js';
import { CODES, K, lay, rigOf, shine } from './shelfrig.js';
import { Channels, Loose, Player, pitched, rest as still, toward } from './shelfcues.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const { sin, cos, max, min, abs } = Math;
const s0 = (x = 0) => ({ x, v: 0 }); // something on a spring
const skinOf = (who) => `art/boss/${who}.webp`;
export const painted = (who) => sheet(skinOf(who));

// Lays a turnaround over whoever was sculpted to it: from the front, the side and the back at once, each where the surface faces it.
// The attribute `paint`: how much each of the three may show, and which pieces of the painting they are (codes in shelfrig.js)
export function dress(mat, who) {
  const rig = rigOf(who),
    codes = CODES(who),
    n = codes.length,
    base = mat.onBeforeCompile,
    four = (side) => codes.map((c) => new T.Vector4(...lay(rig, c, side))),
    u = mat.userData.u;
  Object.assign(u, {
    uArt: { value: sheet.now(skinOf(who)) },
    uLayF: { value: four('front') },
    uLayS: { value: four('side') },
    uLayB: { value: four('back') },
    uShine: { value: codes.map((c) => { const s = shine(rig, c); return new T.Vector4(s.metal, s.rough, s.cut, s.hot); }) },
    uHeat: { value: 1 },
    uWarn: { value: 0 },
    uGone: { value: 0 },
    uFold: { value: 0 },
  });
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader =
      `attribute vec4 paint; uniform vec4 uLayF[${n}], uLayS[${n}], uLayB[${n}], uShine[${n}]; varying vec2 vF, vS, vK; varying vec3 vBn, vSees; varying vec4 vShine;\n` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        { int c=int(paint.w*15.+.5); vF=uLayF[c].xy+position.xy*uLayF[c].zw; vS=uLayS[c].xy+position.zy*uLayS[c].zw; vK=uLayB[c].xy+position.xy*uLayB[c].zw; vShine=uShine[c]; vSees=paint.xyz; vBn=normal; }`,
      );
    s.fragmentShader =
      'varying vec2 vF, vS, vK; varying vec3 vBn, vSees; varying vec4 vShine; uniform sampler2D uArt; uniform float uHeat, uWarn, uGone, uFold;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float gilt=0., dull=0., own=0., laid=0.; vec3 skin;
          { vec3 n=normalize(vBn), w=abs(n); w=w*w; w*=w*abs(n); w*=vec3(vSees.y,0.,n.z>0.?vSees.x:vSees.z); w+=vec3(vSees.y,0.,n.z>0.?vSees.x:vSees.z)*1e-5; float t=w.x+w.z;
            vec4 A=texture2D(uArt,vF), S=texture2D(uArt,vS), B=texture2D(uArt,vK), F=n.z>0.?A:B; if(abs(vShine.z-1.)<.4){ w.x*=S.a+.02; w.z*=F.a+.02; } vec4 art=mix(F,S,w.x/max(w.x+w.z,1e-9));
            // where two paintings meet it is there if it is there in either
            { float k=w.x/max(w.x+w.z,1e-9), a=k<.4?F.a:k>.6?S.a:max(F.a,S.a); if(abs(vShine.z-1.)<.4&&a<.5) discard; }
            laid=vShine.z>2.5?smoothstep(.05,.2,t):vShine.z>1.5?smoothstep(.0002,.01,t):step(1e-7,t); vec3 c=mix(diffuseColor.rgb,art.rgb,laid);
            float high=dot(c,vec3(.3,.59,.11)), warm=(c.r-c.b)/max(c.r,.001);
            gilt=smoothstep(.55,.76,warm)*smoothstep(.05,.16,high);
            // navy wool, mail and leather do not shine
            dull=max(vShine.y,1.-smoothstep(.02,.13,high)); own=vShine.w>0.?vShine.w*high:vShine.w*(.03+1.5*high); if(vShine.w<0.) c*=mix(vec3(1.),vec3(.8,.22,.18),min(1.,uWarn)); c*=1.-uGone*(.62+.3*smoothstep(.1,.6,high));
            diffuseColor.rgb=c; skin=c; }
          #include <roughnessmap_fragment>`,
        )
        // cloth that has fallen in on itself faces whichever way it now lies
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uFold>0.) normal=normalize(mix(normal,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),uFold));')
        // the painter has already said how it shines: pale stone a little, gold more, cloth and leather hardly at all
        .replace(
          '#include <lights_physical_fragment>',
          `diffuseColor.rgb=skin*mix(1.28,1.6,max(gilt,vShine.x)); metalnessFactor=max(mix(.06,.66,gilt)*(1.-dull),vShine.x*mix(1.,.8,gilt)); roughnessFactor=mix(mix(.44,.36,gilt),.86,dull)+.1*gP; if(vShine.x>.01) roughnessFactor=vShine.y+.08*gP;
          #include <lights_physical_fragment>`,
        )
        .replace('#include <opaque_fragment>', `outgoingLight+=skin*skin*.28*(1.-vShine.x); outgoingLight*=1.-.8*uGone; outgoingLight+=own>0.?skin*own*uHeat*3.:vec3(1.,.05,.015)*-own*uWarn;\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'shelf' + n;
  return u;
}

/* ---------- who they are, as js/host.js wants to know it ---------- */
// What a pose may say besides what a host's does (REST in js/host.js):
//   tip, roll, up, out: the whole of him tipped forward, tipped to his left, raised, moved forward. quake: how he shakes
//   leg: 1, and his feet go where l* and r* say (across, over the floor, forward, pitch) and not where they stand
//   turn, cock: his head, to his left and over his shoulder
const BODY = { tip: 0, roll: 0, up: 0, out: 0, quake: 0, leg: 0, lx: 0.2, ly: 0, lz: 0, lp: 0, rx: -0.2, ry: 0, rz: 0, rp: 0, turn: 0, cock: 0 };
const pose = (o, from = { ...REST, ...BODY }) => ({ ...from, ...o });
const yawed = (M, x, y, z) => { const a = M.root.rotation.y; return [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)]; };
const some = (n) => (Math.random() - 0.5) * 2 * n;

const Y0 = V(), Y1 = V(), AT = V(), HAND = V(), POLE = V(), QB = new T.Quaternion(), QR = new T.Quaternion(),
  TUCK = { R: V(-0.35, -0.8, -0.6), L: V(0.3, -0.6, -1) }, OUT = { R: V(-0.8, -0.62, -0.35), L: V(0.8, -0.62, -0.35) };
// from his torso to where he stands
const standing = (h, v) => v.applyQuaternion(h.torso.quaternion).add(h.torso.position).applyQuaternion(h.hips.quaternion).add(h.hips.position);
// Nothing he holds goes through the floor: raises it by the hand, and then by its far end. reach: how long it is. floor: in his own space
function above(h, reach, floor, hand = 0.05) {
  if (abs(h.x.tip) > 0.25) return false;
  const g = h.j.gear;
  QB.copy(h.hips.quaternion).multiply(h.torso.quaternion);
  let moved = false;
  const y = standing(h, AT.copy(g.position)).y;
  if (y < floor + hand) {
    g.position.add(Y1.set(0, floor + hand - y, 0).applyQuaternion(QR.copy(QB).invert()));
    moved = true;
  }
  const from = max(y, floor + hand);
  Y0.set(0, 1, 0).applyQuaternion(g.quaternion).applyQuaternion(QB);
  if (from + Y0.y * reach < floor) {
    const up = clamp((floor - from) / reach, -1, 1), flat = Math.hypot(Y0.x, Y0.z) || 1, k = Math.sqrt(1 - up * up) / flat;
    Y1.set(Y0.x * k, up, Y0.z * k);
    QR.setFromUnitVectors(Y0, Y1);
    // the same turn, as his torso sees it
    g.quaternion.premultiply(QB.clone().invert().multiply(QR).multiply(QB));
    moved = true;
  }
  return moved;
}
// takes hold again of what has moved
function regrip(h, busy) {
  const { p } = h, g = h.j.gear.position;
  Y0.set(0, 1, 0).applyQuaternion(h.j.gear.quaternion);
  h.arm('R', g, g, 1, POLE.lerpVectors(TUCK.R, OUT.R, busy), Y0);
  if (p.lh > 0.01) h.arm('L', AT.copy(g).addScaledVector(Y0, p.lo), HAND.set(p.fx, p.fy, p.fz), clamp(p.lh, 0, 1), POLE.lerpVectors(TUCK.L, OUT.L, max(busy, p.lh)), Y0);
}

// Lets a host act what the fight tells him to (js/shelfcues.js). K2: who he is from the second phase on
function directed(M, K, K2 = K) {
  const h = M.host,
    more = (k) => Object.fromEntries(Object.entries(k.rest).filter(([c]) => !(c in REST))),
    ch = new Channels(more(K)),
    play = new Player(M),
    want = {},
    now = {},
    { aim } = h,
    { update } = M,
    foot = V();
  h.x = ch.x;
  h.play = play;
  h.aim = function () {
    if (!play.cue) return aim.call(this);
    for (const c in REST) this.p[c] = want[c];
    return play.cue.w ?? 28;
  };
  h.carry = (t) => {
    const { x, j: J } = h;
    M.body.rotation.set(still(x.tip, pitched(M.root)), 0, x.roll);
    M.body.position.set(0.011 * x.quake * sin(t * 61), x.up, x.out + 0.008 * x.quake * sin(t * 47));
    J.head.rotation.y += x.turn + 0.03 * x.quake * sin(t * 53);
    J.head.rotation.z += x.cock;
    if (x.leg > 0.004 && !h.free)
      for (const [n, s, i, q] of [['L', 1, 0, 'l'], ['R', -1, 1, 'r']]) {
        const F = h.feet.f[i], e = x.leg;
        foot.set(F.lx + (x[q + 'x'] - F.lx) * e, h.size.ankle + F.y + (x[q + 'y'] - F.y) * e, F.lz + (x[q + 'z'] - F.lz) * e);
        h.leg(n, s, foot, F.pitch + (x[q + 'p'] - F.pitch) * e, 0);
      }
  };
  M.update = (t, dt, mv) => {
    const k = (h.k = (M.court?.phase ?? 1) > 1 ? K2 : K);
    for (const c in REST) now[c] = h.s[c].x;
    const cue = play.read(k.cues, Object.assign(now, ch.x), dt);
    if (cue) {
      play.at(want);
      cue.live?.(want, play.t, play.u);
      if (play.fresh && cue.snap) {
        for (const c in REST) ((h.s[c].x = want[c]), (h.s[c].v = 0));
        Object.assign(h.f.hip, { x: h.size.hip - want.cr, v: 0 });
        ch.set(want);
      }
    } else Object.assign(want, k.rest);
    ch.go(want, cue ? cue.w ?? 28 : 9, dt);
    // a host stands ready while something is being wound up
    const a = M.atk;
    if (cue) M.atk = 0.3 * (cue.busy ?? 1);
    update(t, dt, mv);
    M.atk = a;
  };
}

/* ---------- Pascal: the stair before him, the mace low at his side. Then the stair breaks, and there are two hands for the mace ---------- */
const PASCAL = (() => {
  // sp, sy, sr: his shield turned on his arm. sf: 1, he holds it square to the front. slip: how far up the shaft his right hand is
  const base = pose({ sp: 0, sy: 0, sr: 0, sf: 0, slip: 0 }),
    rest = pose({ px: -0.7, py: -0.2, pz: 0.26, a: -0.6, p: -0.62, fx: 0.72, fy: -0.17, fz: 0.36, tw: -0.1, st: 0.14, cr: 0.03, hd: 0.04 }, base),
    walk = pose({ ln: 0.09, py: -0.12 }, rest),
    wall = { fx: 0.3, fy: 0.08, fz: 0.62 },
    P = (o) => pose(o, rest),
    over = P({ px: -0.42, py: 0.98, pz: 0.05, a: 0, p: 2.3, r: 1.57, tw: -0.3, ln: -0.22, cr: 0, hz: -0.14, st: 0.28, hd: 0.1, ...wall }),
    down = P({ px: -0.26, py: -0.08, pz: 0.72, a: 0, p: -0.3, r: 1.57, tw: 0.16, ln: 0.56, cr: 0.32, hz: 0.2, st: 0.42, fx: 0.6, fy: 0.05, fz: 0.32 }),
    behind = P({ px: -0.62, py: 0.02, pz: -0.18, a: -2.7, p: 0.35, tw: 0.35, ln: 0.26, cr: 0.26, hz: -0.14, st: 0.42, fx: 0.16, fy: 0.06, fz: 0.62, hd: -0.2, sf: 1 }),
    run = P({ px: -0.66, py: 0.05, pz: -0.1, a: -2.6, p: 0.2, tw: 0.5, ln: 0.46, cr: 0.16, hz: 0.14, st: 0.44, fx: 0.1, fy: 0.24, fz: 0.72, hd: -0.36, sf: 1 }),
    heels = P({ ln: -0.16, cr: 0.36, hz: -0.12, px: -0.78, py: 0.3, pz: -0.15, a: -2.1, p: 0.7, tw: 0.2, fx: 0.12, fy: 0.16, fz: 0.68, hd: -0.1, tip: -0.12, sf: 1, leg: 1, lx: 0.24, lz: 0.56, lp: -0.35, rx: -0.26, rz: 0.36, rp: -0.35 }),
    // on his back, as long as a stair is
    flat = P({ tip: -1.5, up: 0.36, out: 1.25, px: -0.86, py: 0.1, pz: -0.2, a: -1.75, p: 0.1, tw: 0, ln: 0.04, cr: 0, st: 0, fx: 0.88, fy: 0, fz: -0.32, hd: 0.1, sf: 1, sp: 0.05, leg: 1, lx: 0.24, ly: 0.32, lz: 0.32, lp: 0.35, rx: -0.26, ry: 0.06, rz: 0.06, rp: 0.3 }),
    kick = (v, t) => {
      const k = max(0, sin(t * 1.3)) ** 0.5;
      v.ly += 0.13 * k * sin(t * 7.4);
      v.lz += 0.1 * k * cos(t * 7.4);
      v.ry += 0.11 * k * sin(t * 7.4 + 2.4);
      v.rz += 0.09 * k * cos(t * 7.4 + 2.4);
      v.roll += 0.07 * k * sin(t * 3.7);
      v.py += 0.1 * k * sin(t * 5.1);
      v.turn += 0.25 * sin(t * 2.3);
    },
    // two hands
    both = { lh: 1, lo: -0.25, slip: 0.17 },
    rest2 = pose({ px: -0.3, py: -0.02, pz: 0.46, a: -0.5, p: 0.95, ...both, tw: -0.16, st: 0.24, cr: 0.08, hd: 0.02, ln: 0.06 }, base),
    P2 = (o) => pose(o, rest2);
  const cues = {
    enter: { snap: 1, keys: [
      [0, P({ cr: 0.6, ln: 0.2, hd: 0.5, leg: 1, lx: 0.22, lz: 0.3, rx: -0.2, ry: 0.05, rz: -0.5, rp: 1.1, fx: 0.14, fy: 0.3, fz: 0.6, sf: 1, px: -0.62, py: 0.1, pz: 0.3, a: 0, p: 1.45, st: 0.34 })], [0.3, P({ cr: 0.6, ln: 0.18, hd: 0.44, leg: 1, lx: 0.22, lz: 0.3, rx: -0.2, ry: 0.05, rz: -0.5, rp: 1.1, fx: 0.14, fy: 0.3, fz: 0.6, sf: 1, px: -0.62, py: 0.1, pz: 0.3, a: 0, p: 1.45, st: 0.34 })],
      [0.52, P({ ln: -0.06, hd: -0.12, fx: 0.2, fy: -0.2, fz: 0.6, sf: 1, px: -0.72, py: 0.42, pz: 0.12, a: -1.7, p: 0.9, tw: -0.3 })],
      // he knocks on it
      [0.62, P({ ln: 0.08, fx: 0.24, fy: -0.16, fz: 0.62, sf: 1, px: -0.55, py: 0.12, pz: 0.5, a: 0.55, p: 0.5, tw: 0.16 }), 'fall'], [0.76, P({ ln: 0.05, fx: 0.24, fy: -0.16, fz: 0.62, sf: 1, px: -0.58, py: 0.14, pz: 0.46, a: 0.3, p: 0.56, tw: 0.1 })], [1, rest],
    ] },
    brace: { keys: [[0.4, behind], [1, pose({ cr: 0.36, ln: 0.34, hz: -0.24, fy: 0.12, tw: 0.45, quake: 0.35 }, behind)]] },
    rush: { busy: 0, w: 18, keys: [[0.15, run, 'land'], [1, run]] },
    skid: { keys: [[0.16, heels, 'land'], [0.72, pose({ cr: 0.42, tip: -0.17, quake: 0.7 }, heels)], [0.86, pose({ tip: 0.09, ln: 0.3, cr: 0.2, fz: 0.44, lz: 0.3, rz: 0.1, lp: 0.1, rp: 0.1, hd: 0.3 }, heels), 'fall'], [1, pose({ tip: -0.05, ln: 0, cr: 0.12, fz: 0.5, lz: 0.3, rz: 0.1, lp: 0, rp: 0 }, heels)]] },
    teeter: { w: 20, keys: [
      [0.16, P({ tip: -0.2, ln: -0.12, px: -0.88, py: 0.45, pz: 0.1, a: -1.5, p: 0.6, fx: 0.86, fy: 0.26, fz: 0.2, leg: 1, lx: 0.24, ly: 0.14, lz: 0.4, lp: -0.4, rx: -0.2, rz: 0.04, hd: 0.3 })],
      [0.4, P({ tip: 0.1, ln: 0.26, cr: 0.1, px: -0.66, py: 0.66, pz: 0.3, a: -0.5, p: 1.35, fx: 0.74, fy: 0.02, fz: 0.42, leg: 1, lx: 0.24, lz: 0.12, rx: -0.2, ry: 0.16, rz: -0.26, rp: 0.6, hd: -0.1 })],
      [0.64, P({ tip: -0.17, ln: -0.14, px: -0.86, py: 0.1, pz: -0.22, a: -2.5, p: 0.5, fx: 0.84, fy: 0.42, fz: 0.02, leg: 1, lx: 0.24, ly: 0.2, lz: 0.44, lp: -0.3, rx: -0.2, rz: 0.06, hd: 0.36 })],
      [0.8, P({ tip: -0.08, ln: 0.2, px: -0.8, py: 0.62, pz: 0.2, a: -1, p: 1.1, fx: 0.82, fy: 0.2, fz: 0.4, leg: 1, lx: 0.24, ly: 0.05, lz: 0.3, rx: -0.2, rz: 0 })],
      [1, P({ tip: -0.34, ln: -0.12, px: -0.82, py: 0.5, pz: 0.25, a: -1.6, p: 1, fx: 0.84, fy: 0.4, fz: 0.2, leg: 1, lx: 0.24, ly: 0.22, lz: 0.46, lp: -0.3, rx: -0.2, ry: 0.03, rz: 0.12, rp: -0.3, hd: 0.4 })],
    ] },
    fall: { w: 34, keys: [[0.6, pose({ tip: -1.5, px: -0.8, py: 0.46, pz: 0.2, a: -1.6, p: 1.1, fx: 0.86, fy: 0.4, fz: 0.1, hd: 0.4, ly: 0.42, lz: 0.55, ry: 0.34, rz: 0.46 }, flat), 'fall'], [0.72, pose({ tip: -1.4, ly: 0.5, ry: 0.4, py: 0.3 }, flat), 'land'], [0.84, flat, 'fall'], [1, flat]] },
    down: { w: 16, keys: [[0.1, flat], [1, flat]], live: kick },
    rise: { w: 22, keys: [
      [0.2, pose({ tip: -1.42, ln: 0.5, hd: 0.3, roll: 0.12, ly: 0.5, lz: 0.4, ry: 0.42, rz: 0.36, fx: 0.7, fz: -0.1, px: -0.6, pz: 0.2, a: -0.9, p: 0.3 }, flat)],
      [0.46, pose({ tip: -0.5, up: 0.05, out: 0.6, cr: 0.52, ln: 0.7, hd: 0.1, lx: 0.26, ly: 0.12, lz: 0.62, lp: 0.45, rx: -0.26, ry: 0.1, rz: 0.4, rp: 0.45, fx: 0.4, fy: 0.05, fz: 0.5, px: -0.6, py: -0.1, pz: 0.3, a: -0.5, p: -0.3 }, flat)],
      [0.68, P({ cr: 0.58, ln: 0.34, hd: -0.1, leg: 1, lx: 0.22, lz: 0.3, rx: -0.2, ry: 0.05, rz: -0.5, rp: 1.1, fx: 0.2, fy: 0.3, fz: 0.62, sf: 1, px: -0.6, py: -0.1, pz: 0.3, a: -0.2, p: -0.5 })], [0.8, P({ cr: 0.4, ln: 0.4, st: 0.4, fx: 0.2, fy: 0.2, fz: 0.62, sf: 1, quake: 0.6 })], [1, rest],
    ] },
    slam: { w: 36, keys: [[0.4, over], [0.5, pose({ p: 2.5, ln: -0.28 }, over)], [0.6, down, 'fall'], [0.78, down], [1, rest]] },
    steps: { w: 36, keys: [
      [0.38, P({ fx: 0.26, fy: 0.72, fz: 0.42, sf: 1, sp: -0.12, ln: -0.2, tw: 0.2, hz: -0.1, st: 0.36, px: -0.78, py: 0.05, pz: -0.1, a: -2.2, p: 0.2, hd: -0.1 })], [0.5, P({ fx: 0.26, fy: 0.78, fz: 0.4, sf: 1, sp: -0.16, ln: -0.24, tw: 0.24, hz: -0.12, st: 0.36, px: -0.8, py: 0.08, pz: -0.12, a: -2.2, p: 0.2, hd: -0.1 })],
      [0.6, P({ fx: 0.16, fy: 0.12, fz: 0.68, sf: 1, sp: 0.04, ln: 0.3, cr: 0.34, tw: -0.05, hz: 0.12, st: 0.42, px: -0.8, py: 0.2, pz: -0.2, a: -2.3, p: 0.3, hd: -0.1 }), 'fall'], [0.8, P({ fx: 0.16, fy: 0.12, fz: 0.68, sf: 1, sp: 0.04, ln: 0.3, cr: 0.34, tw: -0.05, hz: 0.12, st: 0.42, px: -0.8, py: 0.15, pz: -0.2, a: -2.3, p: 0.3, hd: -0.1 })], [1, rest],
    ] },
    break: { keys: [
      [0.12, P({ fx: 0.2, fy: 0.14, fz: 0.6, sf: 1, cr: 0.2, ln: 0.1, quake: 0.8, tw: 0.2 })], [0.4, P({ fx: 0.2, fy: 0.18, fz: 0.52, sf: 1, cr: 0.26, ln: -0.02, quake: 2, tw: 0.2, hd: -0.2 })],
      [0.48, P({ fx: 0.86, fy: 0.42, fz: 0.2, ln: -0.34, tip: -0.06, cr: 0.12, hz: -0.2, tw: 0.4, px: -0.86, py: 0.15, pz: 0, a: -1.7, p: 0.2, hd: -0.2 }), 'land'], [0.62, P({ fx: 0.8, fy: 0.1, fz: 0.3, ln: -0.12, cr: 0.16, hz: -0.1, tw: 0.2, px: -0.7, py: 0, pz: 0.2, a: -1, p: 0.3, hd: 0.3 })],
      [0.8, P2({ px: -0.22, py: 0.5, pz: 0.36, a: -0.2, p: 1.5, ln: -0.12, hd: -0.16, cr: 0.02, quake: 0.7 })], [1, rest2],
    ] },
    death: { w: 24, keys: [
      [0.18, P({ cr: 0.3, ln: 0.3, hd: 0.3, fx: 0.4, fy: 0, fz: 0.5, px: -0.6, py: -0.1, pz: 0.35, a: 0, p: 1.2 })], [0.4, P({ cr: 0.6, ln: 0.2, hd: 0.5, leg: 1, lx: 0.22, lz: 0.3, rx: -0.2, ry: 0.05, rz: -0.5, rp: 1.1, fx: 0.4, fy: 0.05, fz: 0.45, sr: 0.3, px: -0.5, py: 0.1, pz: 0.45, a: 0, p: 1.3 })], [0.55, P({ cr: 0.62, ln: 0.12, hd: -0.2, leg: 1, lx: 0.22, lz: 0.3, rx: -0.2, ry: 0.05, rz: -0.5, rp: 1.1, fx: 0.45, fy: 0, fz: 0.4, sr: 0.4, px: -0.5, py: 0.1, pz: 0.45, a: 0, p: 1.3 })],
      [0.82, P({ tip: 1.42, up: 0.42, out: -1, cr: 0.1, ln: 0, hd: -0.2, turn: 0.5, px: -0.8, py: 0.3, pz: 0.2, a: -1.2, p: 0.5, fx: 0.8, fy: 0.3, fz: 0.2, leg: 1, lx: 0.2, ly: 0.06, lz: -0.1, lp: 0.9, rx: -0.2, ry: 0.02, rz: -0.02, rp: 0.9 }), 'fall'], [1, P({ tip: 1.42, up: 0.42, out: -1, cr: 0.1, ln: 0, hd: -0.2, turn: 0.5, px: -0.8, py: 0.3, pz: 0.2, a: -1.2, p: 0.5, fx: 0.8, fy: 0.3, fz: 0.2, leg: 1, lx: 0.2, ly: 0.06, lz: -0.1, lp: 0.9, rx: -0.2, ry: 0.02, rz: -0.02, rp: 0.9 })],
    ] },
  };
  const back = P2({ px: -0.46, py: 0.42, pz: 0.06, a: -2.4, p: 0.5, tw: -0.9, ln: -0.02, sd: -0.08, cr: 0.14, hz: -0.12, st: 0.4 }),
    swing = { w: 38, keys: [[0.4, back], [0.5, pose({ tw: -1, a: -2.6 }, back)], [0.6, P2({ px: -0.02, py: 0.02, pz: 0.64, a: 0.2, p: -0.12, tw: 0.3, ln: 0.3, cr: 0.24, hz: 0.12, st: 0.42 }), 'fall'], [0.7, P2({ px: 0.3, py: 0.06, pz: 0.44, a: 1.7, p: 0, tw: 0.85, ln: 0.26, cr: 0.22, hz: 0.14, hx: 0.06, st: 0.42 }), 'land'], [0.82, P2({ px: 0.3, py: 0.1, pz: 0.42, a: 1.8, p: 0.08, tw: 0.8, ln: 0.2, cr: 0.18, hz: 0.12, st: 0.4 })], [1, rest2]] };
  cues.swing = swing;
  const over2 = P2({ px: -0.18, py: 0.95, pz: 0.05, a: 0, p: 2.4, r: 1.57, tw: -0.1, ln: -0.28, hz: -0.14, st: 0.3 }),
    down2 = P2({ px: -0.06, py: -0.1, pz: 0.7, a: 0, p: -0.32, r: 1.57, tw: 0.05, ln: 0.6, cr: 0.36, hz: 0.2, st: 0.44 }),
    cues2 = { ...cues, slam: { w: 38, keys: [[0.4, over2], [0.5, over2], [0.6, down2, 'fall'], [0.78, down2], [1, rest2]] } };
  // without the shield he gets up with both hands on the mace, and ends as he now stands
  for (const c of ['enter', 'rise', 'steps']) cues2[c] = { ...cues[c], keys: cues[c].keys.map(([u, p, e]) => (p === rest ? [u, rest2, e] : [u, p, e])) };
  const blow = {
      wind: pose({ px: -0.6, py: 0.55, pz: -0.1, a: -2.4, p: 0.55, tw: -0.8, ln: -0.02, sd: -0.1, cr: 0.12, hz: -0.12, hx: -0.05, st: 0.34, ...wall }),
      hit: pose({ px: -0.05, py: 0.1, pz: 0.66, a: 1.2, p: -0.2, tw: 0.62, ln: 0.34, sd: 0.1, cr: 0.2, hz: 0.18, hx: 0.05, st: 0.4, fx: 0.62, fy: 0.05, fz: 0.2 }),
      t: 0.17, hold: 0.55,
    },
    K = {
      size: 1, h: 2.4, odd: 0.15, rest, walk, cues,
      moves: {
        blow,
        slam: { wind: over, hit: down, t: 0.15, hold: 0.65 },
        // down behind the stair, and then all of him at once
        charge: { wind: pose({ ln: 0.3, cr: 0.24, st: 0.4, fy: 0.02 }, behind), hit: pose({ cr: 0.22, fy: 0.1, fz: 0.74, hd: -0.4 }, run), t: 0.12, hold: 0.75 },
      },
      extra(h, t, dt, a, busy) {
        // the shield hangs from his left hand and faces you, whichever way he is turned
        const J = h.j, s = J.shield, x = h.x, square = max(busy * 0.83, x.sf);
        if (above(h, 1.22 - x.slip, 0.1)) regrip(h, busy);
        s.position.copy(J.haL.position);
        s.rotation.set(-0.05 - h.p.ln * 0.75 + x.sp, 0.42 * (1 - square) - h.p.tw * 0.8 + x.sy, -0.05 * (1 - busy) + x.sr);
        // it stands on the floor, and no lower: then his hand is where it has to be
        if (abs(x.tip) < 0.25 && !h.p.lh) {
          let low = 9;
          for (const z of [0.09, 0.38]) low = min(low, standing(h, AT.set(0, -0.988, z).applyQuaternion(s.quaternion).add(s.position)).y);
          if (low < 0) {
            QB.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert();
            HAND.copy(J.haL.position).add(Y1.set(0, -low, 0).applyQuaternion(QB));
            h.arm('L', HAND, HAND, 0, POLE.lerpVectors(TUCK.L, OUT.L, busy), Y0);
            s.position.copy(HAND);
          }
        }
        // and the mace slides through his right
        if (x.slip) J.gear.translateY(-x.slip);
      },
      last: (h, t, dt) => (h.carry(t), h.stair(dt)),
    };
  return [K, { ...K, rest: rest2, walk: pose({ ln: 0.14, py: 0.04 }, rest2), cues: cues2, moves: { blow: { wind: swing.keys[0][1], hit: swing.keys[3][1], t: 0.16, hold: 0.55 }, slam: { wind: over2, hit: down2, t: 0.15, hold: 0.65 }, charge: { wind: pose({ cr: 0.24, ln: 0.2 }, back), hit: swing.keys[2][1], t: 0.12, hold: 0.7 } } }];
})();
function pascal(M) {
  directed(M, ...PASCAL);
  const h = M.host, { j: J, play } = h,
    at = {},
    bits = ['s0a', 's0b', 's1a', 's1b', 's2a', 's2b', 's3a', 's3b'].map((n) => ((at[n] = J[n].position.clone()), new Loose(J[n])));
  let broken = false;
  h.stair = (dt) => {
    const phase = M.court?.phase ?? 1,
      breaking = play.name === 'break';
    if (breaking && !broken && play.past(0.38)) {
      broken = true;
      for (const b of bits) {
        const o = at[b.bone.name], y = o.y + 0.9;
        b.drop({ v: yawed(M, o.x * 6 + some(0.8), 1 + y * 0.9 + Math.random() * 1.2, 0.9 + Math.random() * 1.3), spin: [some(5), some(4), some(5)], floor: M.floor ?? 0, flat: [0, 0, 1], thick: 0.06, life: 3 + Math.random() });
      }
    } else if (!breaking && phase > 1 && !broken) broken = true; // he came without it
    else if (broken && phase < 2 && (play.name === 'enter' || !M.court)) {
      broken = false;
      for (const b of bits) ((b.back(), b.bone.position.copy(at[b.bone.name]), b.bone.quaternion.identity()));
    }
    // before it goes, it comes apart along the cracks
    const open = broken || !breaking ? 0 : smooth(0.08, 0.38, play.u);
    for (const b of bits) {
      if (b.on) b.update(dt);
      else if (broken) b.bone.scale.setScalar(1e-4);
      else {
        const o = at[b.bone.name];
        b.bone.position.set(o.x * (1 + 0.16 * open), o.y * (1 + 0.03 * open), o.z + 0.02 * open * sin(o.y * 9 + h.play.t * 40));
      }
      if (b.on && b.t > b.life) ((b.on = false), b.bone.scale.setScalar(1e-4));
    }
  };
}

/* ---------- Dame Parasol: the pole over her shoulder, and the black sun behind her head. She shuts it to strike ---------- */
const PARASOL = (() => {
  // op: how far it is open. sp: how fast it turns. tr: how its ribs tremble. ht: the light in it. sk: how the gown stirs. col: how far it has fallen in
  const base = pose({ op: 1, sp: 0.12, tr: 0, ht: 0, sk: 0, col: 0 }),
    rest = pose({ px: -0.34, py: 0.2, pz: 0.25, a: -2.6, p: 0.72, fx: 0.15, fy: -0.04, fz: 0.3, st: 0, cr: 0, hd: 0.05, tw: -0.1 }, base),
    walk = pose({ ln: 0.07, p: 0.8 }, rest),
    P = (o) => pose(o, rest),
    high = P({ px: -0.16, py: 0.52, pz: 0.3, a: 0, p: 1.5, fx: 0.42, fy: -0.02, fz: 0.34, hd: 0.08, tw: 0 }),
    coil = P({ px: -0.56, py: 0.02, pz: -0.02, a: -2.3, p: 0, tw: -0.75, ln: 0.1, cr: 0.16, fx: 0.42, fy: 0.1, fz: 0.42, op: 0, hd: -0.05 }),
    lance = P({ px: -0.44, py: 0.2, pz: -0.1, a: 0.06, p: 0.02, tw: -0.55, ln: -0.06, fx: 0.4, fy: 0.24, fz: 0.44, op: 0 }),
    spun = P({ px: -0.04, py: 0.12, pz: 0.56, a: 0, p: 0.1, lh: 1, lo: -0.16, tw: 0, ln: 0.06, sp: 5, ht: 0.6 }),
    M4 = new T.Matrix4(),
    lean = new T.Matrix4().set(1, 0, 0, 0, 0, 1, -0.285, 0, 0, 0, 1, 0, 0, 0, 0, 1),
    half = new T.Matrix4().makeRotationY(Math.PI),
    curtsey = P({ ln: 0.52, cr: 0.3, hd: 0.34, tw: 0.12, px: -0.66, py: 0.16, pz: 0.04, a: -1.45, p: 0.55, fx: 0.58, fy: -0.2, fz: 0.2, sk: 0.3 });
  const K = {
    size: 1, h: 2.6, odd: 0.5, slow: 1, hem: 0.25, legs: [1.22, 0], rest, walk,
    floats: () => 0,
    cues: {
      enter: { snap: 1, w: 22, keys: [[0, P({ px: -0.16, py: 0.62, pz: 0.2, a: 0, p: 1.5, op: 0, hd: 0.3, fx: 0.46, fy: -0.16, fz: 0.16, sk: 0.7 })], [0.3, P({ px: -0.16, py: 0.66, pz: 0.2, a: 0, p: 1.5, op: 0, hd: 0.26, fx: 0.46, fy: -0.14, fz: 0.16, sk: 0.7 })], [0.38, pose({ py: 0.6, ht: 1, sp: 3, hd: -0.05 }, high), 'land'], [0.72, pose({ hd: 0, sk: 0.2 }, high)], [1, rest]] },
      shade: { w: 14, keys: [[0.25, high], [1, high]] },
      tremble: { keys: [[0.2, pose({ tr: 0.4, ht: 0.5 }, high)], [1, pose({ tr: 1.3, ht: 2, quake: 0.7, py: 0.6, hd: -0.04 }, high)]] },
      snap: { w: 44, keys: [[0.3, pose({ tr: 1.4, ht: 2.4, quake: 0.8, py: 0.62 }, high)], [0.5, pose({ tr: 1.5, ht: 2.8, quake: 1, py: 0.64, ln: -0.06 }, high)], [0.6, pose({ op: 0, py: 0.26, pz: 0.44, ln: 0.14, cr: 0.08, hd: 0.2, ht: 0 }, high), 'fall'], [0.82, pose({ op: 0, py: 0.28, pz: 0.42, ln: 0.1, cr: 0.06, hd: 0.14 }, high)], [1, pose({ op: 0, py: 0.3, pz: 0.4, hd: 0.08 }, high)]] },
      thrust: { w: 40, keys: [[0.38, lance], [0.5, pose({ pz: -0.16, tw: -0.65 }, lance)], [0.6, P({ px: -0.1, py: 0.24, pz: 0.7, a: 0, p: 0.22, tw: 0.42, ln: 0.34, hz: 0.14, fx: 0.48, fy: 0.1, fz: -0.2, op: 0, hd: -0.1 }), 'fall'], [0.78, P({ px: -0.1, py: 0.24, pz: 0.68, a: 0, p: 0.22, tw: 0.4, ln: 0.32, hz: 0.12, fx: 0.46, fy: 0.08, fz: -0.16, op: 0, hd: -0.1 })], [1, rest]] },
      spin: { keys: [[0.25, spun], [0.45, pose({ sp: 17, ht: 1.4 }, spun)], [0.88, pose({ sp: 19, ht: 1.6, quake: 0.3 }, spun)], [1, pose({ sp: 5 }, spun)]] },
      curtsey: { w: 18, keys: [[0.4, curtsey], [0.7, pose({ hd: 0.4, ln: 0.56 }, curtsey)], [1, coil]] },
      sweep: { w: 38, keys: [[0.38, coil], [0.5, pose({ tw: -0.85, a: -2.5 }, coil)], [0.6, P({ px: -0.02, py: 0, pz: 0.6, a: 0.1, p: -0.14, tw: 0.25, ln: 0.26, cr: 0.16, fx: 0.42, fy: 0.02, fz: -0.1, op: 0 }), 'fall'], [0.7, P({ px: 0.26, py: 0.04, pz: 0.4, a: 1.6, p: -0.02, tw: 0.75, ln: 0.2, cr: 0.12, fx: 0.4, fy: 0, fz: -0.25, op: 0 }), 'land'], [0.84, P({ px: 0.26, py: 0.08, pz: 0.38, a: 1.7, p: 0.06, tw: 0.7, ln: 0.14, cr: 0.08, fx: 0.4, fy: 0, fz: -0.2, op: 0 })], [1, rest]] },
      tendrils: { w: 20, keys: [[0.32, P({ fx: 0.5, fy: 0.6, fz: 0.26, sk: 0.6, ht: 0.8, hd: -0.12, tw: -0.2 })], [0.5, P({ fx: 0.48, fy: 0.68, fz: 0.24, sk: 0.8, ht: 1.2, hd: -0.14, tw: -0.24 })], [0.6, P({ fx: 0.4, fy: 0.02, fz: 0.52, ln: 0.18, sk: 1.4, ht: 1.8, hd: 0.14, tw: 0.16 }), 'fall'], [0.9, P({ fx: 0.4, fy: 0.06, fz: 0.5, ln: 0.12, sk: 1.2, ht: 1, hd: 0.1, tw: 0.12 })], [1, rest]] },
      death: { w: 16, keys: [[0.14, pose({ ht: 1, tr: 0.6, quake: 0.4, hd: -0.2 }, high)], [0.34, P({ px: -0.3, py: 0.62, pz: 0.36, fx: 0.3, fy: 0.58, fz: 0.4, hd: -0.4, ln: -0.06, a: 0, p: 1.5 })], [0.5, P({ px: -0.4, py: 0.1, pz: 0.3, fx: 0.4, fy: 0, fz: 0.3, hd: 0.5, ln: 0.1, a: 0, p: 1.5, col: 0.06 })], [0.82, P({ px: -0.42, py: -0.25, pz: 0.2, fx: 0.42, fy: -0.25, fz: 0.2, hd: 0.7, ln: 0.5, a: 0, p: 1.5, col: 1 }), 'fall'], [1, P({ px: -0.42, py: -0.25, pz: 0.2, fx: 0.42, fy: -0.25, fz: 0.2, hd: 0.7, ln: 0.5, a: 0, p: 1.5, col: 1 })]] },
    },
    moves: {
      blow: {
        wind: pose({ px: -0.3, py: 0.52, pz: 0.2, a: -2.6, p: 1.32, fx: 0.52, fy: 0.24, fz: 0.18, ln: -0.12, hd: -0.12, tw: -0.25 }, rest),
        hit: pose({ px: -0.14, py: 0.16, pz: 0.5, a: 0.06, p: -0.1, fx: 0.46, fy: 0.02, fz: -0.12, ln: 0.26, hd: 0.08, tw: 0.34 }, rest),
        t: 0.16, hold: 0.8,
      },
    },
    extra(h, t, dt, a, busy) {
      if (above(h, h.play.cue && h.x.op > 0.5 ? 0.5 : 1.12, 0.08)) regrip(h, busy);
      const J = h.j, f = h.f, x = h.x, told = h.play.cue,
        shut = told ? 0 : h.since < 0.72 ? 1 : 0,
        k = glide((f.open ??= s0(1)), told ? x.op : 1 - shut, told ? 34 : shut ? 30 : 9, dt),
        r = (0.26 + 0.74 * k) * (1 + 0.025 * x.tr * sin(t * 67) * k),
        up = k > 0.16 ? 1 : 1e-4;
      f.turn = (f.turn ?? 0) + dt * (told ? x.sp : 0.12 + 0.9 * a);
      M4.makeRotationY(f.turn);
      for (const [n, q] of [['open', null], ['open2', half]]) {
        const b = J[n];
        b.matrixAutoUpdate = false;
        // folding: narrower, and a little longer
        b.matrix.makeScale(r * up, (1.12 - 0.12 * k + 0.02 * x.tr * sin(t * 83)) * up, r * up).multiply(M4);
        if (q) b.matrix.multiply(q);
        b.matrix.multiply(lean);
      }
      J.pole.position.set(0, 0, 0);
      J.pole.scale.setScalar(up);
      J.under.position.set(0, 0.838, 0);
      J.under.rotation.set(Math.PI / 2, 0, -f.turn);
      J.under.scale.set(r * up, r * up, up);
      J.lid.position.set(0, 0.856, 0);
      J.lid.rotation.set(-Math.PI / 2, 0, f.turn);
      J.lid.scale.set(r * up, r * up, up);
      J.shut.position.set(0, 0, 0);
      J.shut.scale.setScalar(k > 0.16 ? 1e-4 : 1);
      h.M.mat.userData.u.uHeat.value = (0.5 + 0.06 * sin(t * 1.7) + 0.05 * sin(t * 7.3) + (told ? x.ht : 1.5 * a)) * k;
      // seen from above as well: it glows through
      h.M.mat.userData.u.uWarn.value = k * smooth(0.5, 1.5, x.tr) * (0.75 + 0.25 * sin(t * 31));
    },
    last: (h, t, dt) => (h.carry(t), h.gown(t, dt)),
  };
  return K;
})();
function parasol(M) {
  directed(M, PARASOL);
  const h = M.host, { j: J, play } = h,
    sail = new Loose(J.gear),
    // the middle of the canopy, wherever it goes: its place in the world is where the shade falls from
    anchor = (M.shadeAnchor = new T.Object3D());
  anchor.position.set(0, 0.84, 0);
  J.gear.add(anchor);
  M.shadeRadius = 0.68; // of the canopy, in her own metres. Times the size of the root
  const fb = { front: J.front.position.clone(), back: J.back.position.clone() };
  h.gown = (t, dt) => {
    const { x } = h;
    J.back.position.copy(fb.back);
    J.front.position.copy(fb.front);
    // the shadows in it want to be elsewhere
    if (x.sk > 0.002)
      for (const [n, o, s] of [['front', 0, 1], ['back', 1.7, 1], ['skL', 3.1, 1], ['skR', 4.4, -1]]) {
        J[n].rotation.x += 0.09 * x.sk * sin(t * 4.1 + o);
        if (n[0] === 's') J[n].rotation.z += 0.08 * x.sk * sin(t * 3.3 + o * 2) * s;
        else J[n].rotation.z = 0.08 * x.sk * sin(t * 3.3 + o * 2);
      }
    // nobody is in it. The waist drops through the hoops, and then the hoops give way, her left side first
    const k = x.col, y = 1 - 0.5 * smooth(0.3, 1, k), w = 1 + 0.16 * k;
    for (const n of ['hips', 'skL', 'skR']) {
      const b = J[n], e = n === 'skL' ? smooth(0, 0.8, k) : n === 'skR' ? smooth(0.2, 1, k) : k;
      if (k > 0) b.position.y = (b.position.y + (n === 'hips' ? -0.98 : 0.56) * e) * y;
      b.scale.set(w, y, w);
    }
    if (k > 0) {
      J.front.position.y = fb.front.y + 1.5 * k;
      J.back.position.y = fb.back.y + 1.46 * k;
      J.back.position.z = fb.back.z - 0.12 * k;
      J.skL.rotation.z += 0.16 * k;
      J.skR.rotation.z -= 0.08 * k;
      J.front.rotation.z += 0.12 * k;
    }
    // and there was never much of her
    J.torso.scale.setScalar(max(1e-3, 1 - smooth(0.3, 0.9, k)));
    M.mat.userData.u.uFold.value = smooth(0.04, 0.2, k);
    M.mat.userData.u.uGone.value = 0.9 * smooth(0.25, 1, k);
    if (play.name === 'death') {
      if (!sail.on && play.past(0.16)) {
        const away = Math.random() < 0.5 ? -1 : 1;
        sail.drop({
          v: yawed(M, away * 0.3, 0.5, -0.2), life: 7,
          // the wind has it: up, and over, and away
          blow(l, d) {
            const g = 1 + 0.6 * sin(l.t * 3.1), [ax, , az] = yawed(M, away * (0.5 + 1.1 * l.t), 0, -0.5 - 0.5 * l.t);
            l.v.x += ax * g * l.k * d;
            l.v.z += az * g * l.k * d;
            l.v.y += (0.55 + 0.35 * sin(l.t * 2.3)) * l.k * d * 1.6;
            const [wx, , wz] = yawed(M, -0.5 * cos(l.t * 1.9), 0, -away * (0.55 + 0.5 * sin(l.t * 2.6)));
            l.w.set(wx, 1.6, wz);
          },
        });
      }
    } else if (sail.on) sail.back();
    sail.update(dt);
  };
}

/* ---------- The Other Guest: he is somebody's reflection, and so he is left handed ---------- */
const GUEST = (() => {
  // palm: 1, his right hand is open. rim: 1, and it rests on the edge of whatever he stands in. ht: the light in the mirror. melt: how much of him has run out. limp: 1, he lets the sword hang
  const base = pose({ palm: 1, rim: 0, ht: 0, melt: 0, limp: 0 }),
    rest = pose({ px: 0.66, py: -0.04, pz: 0.36, a: 0.5, p: 0.95, fx: -0.62, fy: -0.24, fz: 0.2, st: -0.16, cr: 0.03, hd: 0.05, tw: 0.12, sd: -0.02, rim: 1 }, base),
    walk = pose({ ln: 0.08, p: 0.8, py: -0.08 }, rest),
    both = { lh: 1, lo: -0.25, palm: 0, rim: 0 },
    P = (o) => pose(o, rest),
    far = P({ px: 0.74, py: 0.2, pz: 0.02, a: 2.2, p: 0.12, tw: 0.8, ln: 0.02, sd: 0.06, cr: 0.08 }),
    over = P({ px: 0.2, py: 0.92, pz: 0.05, a: 0, p: 2.2, r: 1.57, ...both, tw: 0.15, ln: -0.24, hz: -0.12, st: -0.3 }),
    down = P({ px: 0.06, py: -0.06, pz: 0.7, a: 0, p: -0.22, r: 1.57, ...both, tw: -0.05, ln: 0.54, cr: 0.24, hz: 0.18, st: -0.42 }),
    raised = P({ fx: -0.56, fy: 0.78, fz: 0.14, rim: 0, tw: -0.5, ln: -0.16, sd: 0.1, px: 0.74, py: 0.08, pz: 0.3, a: 0.9, p: 0.7, hd: -0.05 }),
    slapped = P({ fx: -0.3, fy: -0.26, fz: 0.72, rim: 0, tw: 0.42, ln: 0.56, sd: -0.04, px: 0.76, py: 0.16, pz: 0, a: 1.5, p: 0.6, cr: 0.16, hd: -0.2 }),
    salute = P({ px: 0.27, py: 0.04, pz: 0.46, a: 0.5, p: 1.5, tw: 0, sd: 0, rim: 0, fx: -0.5, fy: -0.12, fz: 0.3, hd: 0, ht: 1.6 }),
    spent = P({ limp: 1, ln: 0.8, cr: 0.14, hd: 0.55, sd: 0.08, tw: 0.06, px: 0.56, py: -0.28, pz: 0.44, a: 0.4, p: -0.7, fx: -0.44, fy: -0.2, fz: 0.52 });
  return {
    size: 1, h: 2.72, odd: 0.7, rest, walk,
    cues: {
      enter: { snap: 1, w: 20, keys: [[0, P({ px: 0.18, py: 0.9, pz: 0.2, a: 0, p: 1.52, r: 0, tw: 0.2, ln: 0.1, hd: 0.5, fx: -0.4, fy: -0.3, fz: 0.3, rim: 0, ht: 2 })], [0.36, P({ px: 0.18, py: 0.96, pz: 0.2, a: 0, p: 1.52, tw: 0.2, ln: 0.1, hd: 0.5, fx: -0.45, fy: 0.3, fz: 0.5, rim: 0, ht: 2 })], [0.6, P({ px: 0.6, py: 0.45, pz: 0.2, a: 0.8, p: 1.2, ln: 0.42, hd: 0.2, tw: 0.2, cr: 0.1, ht: 1.4 })], [0.78, P({ px: 0.72, py: 0.16, pz: 0.2, a: 1, p: 1, ln: -0.16, hd: -0.2, ht: 0.8 })], [1, rest]] },
      // Press down with the open hand, bring one knee over the rim and
      // catch the hilt with both hands on the way into the landing.
      vault: { w: 38, keys: [
        [0.16, P({ ln: 0.48, cr: 0.19, tw: -0.18, hd: 0.24, px: 0.7, py: 0.25, pz: 0.13, a: 1.3, p: 0.8, ht: 1.3 })],
        [0.31, P({ ln: 0.25, cr: 0.08, tw: -0.32, px: 0.52, py: 0.74, pz: 0.04, a: 1, p: 1.84, fx: -0.45, fy: -0.5, fz: 0.42, ht: 2,
          leg: 1, ly: 0.48, lz: 0.44, lp: -0.24, ry: 0.08, rz: -0.22, rp: 0.36 })],
        [0.43, pose({ ln: -0.2, cr: 0.17, tw: 0.31, leg: 1, ly: 0.56, lz: 0.38, lp: -0.32, ry: 0.26, rz: -0.42, rp: 0.62, ht: 2 }, over)],
        [0.52, pose({ leg: 1, ly: 0.17, lz: 0.48, ry: 0.33, rz: -0.32, rp: 0.44, ht: 1.3 }, over)],
        [0.6, pose({ cr: 0.36, quake: 0.78 }, down), 'fall'],
        [0.78, down, 'land'], [1, rest],
      ] },
      sweep: { w: 38, keys: [[0.4, far], [0.5, pose({ a: 2.4, tw: 0.9 }, far)], [0.6, P({ px: 0.2, py: 0.02, pz: 0.68, a: 0, p: -0.08, tw: -0.1, ln: 0.3, cr: 0.14, sd: -0.04 }), 'fall'], [0.7, P({ px: -0.22, py: 0.04, pz: 0.6, a: -1.5, p: 0, tw: -0.7, ln: 0.24, cr: 0.1, sd: -0.06 }), 'land'], [0.82, P({ px: -0.22, py: 0.08, pz: 0.58, a: -1.6, p: 0.08, tw: -0.66, ln: 0.2, cr: 0.08 })], [1, rest]] },
      slam: { w: 38, keys: [[0.4, over], [0.5, pose({ p: 2.4, ln: -0.3 }, over)], [0.6, down, 'fall'], [0.8, down], [1, rest]] },
      slap: { w: 38, keys: [[0.38, raised], [0.5, pose({ fy: 0.84, ln: -0.22, tw: -0.58 }, raised)], [0.6, slapped, 'fall'], [0.78, slapped], [1, rest]] },
      mirror: { w: 18, keys: [[0.28, salute], [0.8, pose({ ht: 2.4 }, salute)], [1, rest]], live: (v, t, u) => { const k = smooth(0.2, 0.4, u) * smooth(1, 0.85, u); v.cock += 0.32 * k * sin(t * 1.5); v.turn += 0.2 * k * sin(t * 1.5 + 1); } },
      slump: { w: 13, keys: [[0.35, spent, 'fall'], [1, spent]], live: (v, t) => { v.ln += 0.04 * sin(t * 2.6); v.hd += 0.05 * sin(t * 2.6 - 0.5); } },
      death: { w: 16, keys: [[0.2, spent, 'fall'], [0.36, P({ limp: 1, ln: 0.1, hd: -0.35, px: 0.62, py: -0.2, pz: 0.3, a: 0.7, p: -0.5, fx: -0.5, fy: 0.1, fz: 0.5, ht: 3, quake: 0.8, melt: 0.1 })], [0.56, P({ limp: 1, ln: 0.3, hd: 0.3, px: 0.5, py: -0.3, pz: 0.3, a: 0.7, p: -0.5, fx: -0.45, fy: -0.3, fz: 0.3, rim: 0, melt: 1 })], [1, P({ limp: 1, ln: 0.5, hd: 0.3, px: 0.5, py: -0.3, pz: 0.3, a: 0.7, p: -0.5, fx: -0.45, fy: -0.3, fz: 0.3, rim: 0, melt: 1 })]] },
    },
    moves: {
      blow: {
        wind: pose({ px: 0.36, py: 0.52, pz: 0.1, a: 2.35, p: 0.75, ...both, tw: 0.85, ln: -0.04, sd: 0.1, cr: 0.12, hz: -0.13, hx: 0.05, st: -0.36 }),
        hit: pose({ px: 0.0, py: 0.0, pz: 0.6, a: -0.95, p: -0.3, ...both, tw: -0.6, ln: 0.36, sd: -0.1, cr: 0.2, hz: 0.19, hx: -0.05, st: -0.42 }),
        t: 0.15, hold: 0.6,
      },
    },
    extra: (h, t, dt, a, busy) => h.lefty(t, busy),
    last: (h, t, dt) => (h.carry(t), h.sink(t, dt)),
  };
})();
const BELT = 1.46; // as high as the quicksilver comes on him when he is sunk in it
function guest(M) {
  directed(M, GUEST);
  const h = M.host, { j: J, play } = h,
    { u } = M.mat.userData,
    Y = V(), G = V(), H = V(), pole = V(),
    tuck = [V(-0.3, -0.6, -1), V(0.35, -0.8, -0.6)], out = [OUT.R, OUT.L],
    soft = Object.keys(rigOf('guest').twin).filter((n) => n !== 'opR').map((n) => J[n]);
  M.rim = 0.95; // how high over the floor the edge of the fountain is, in metres of the world. He finds it with his hand once he is sunk in it
  // js/host.js puts whatever he holds in the right hand. The pose is the same; the hands change places
  h.lefty = (t, busy) => {
    const { p, x } = h, g = J.gear.position,
      deep = -M.root.position.y / M.root.scale.y; // how far down in it he is
    if (x.limp < 0.5) above(h, 1.76, deep > 0.3 ? BELT + 0.04 : 0.02, deep > 0.3 ? 0.14 : 0.05);
    Y.set(0, 1, 0).applyQuaternion(J.gear.quaternion);
    h.arm('L', g, g, 1, pole.lerpVectors(tuck[1], out[1], busy), Y);
    H.set(p.fx, p.fy + h.breath, p.fz);
    if (deep > 0.3 && x.rim > 0.01) {
      const edge = clamp((M.rim - M.root.position.y) / M.root.scale.y - J.hips.position.y - J.torso.position.y + 0.05, -0.55, 0.3);
      H.lerp(G.set(-0.56, edge, 0.42), x.rim * smooth(0.3, 0.7, deep));
    }
    if (deep > 0.3 && x.limp < 0.5) {
      const y = standing(h, AT.copy(H)).y;
      if (y < BELT + 0.05) H.add(Y1.set(0, BELT + 0.05 - y, 0).applyQuaternion(QB.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert()));
    }
    h.arm('R', G.copy(g).addScaledVector(Y, p.lo), H, clamp(p.lh, 0, 1), pole.lerpVectors(tuck[0], out[0], max(busy, p.lh)), Y);
    // an open hand or a fist
    const open = x.palm > 0.5 && p.lh < 0.5;
    J.opR.position.copy(J.haR.position);
    J.opR.quaternion.copy(J.haR.quaternion);
    J.opR.scale.setScalar(open ? 1 : 1e-4);
    J.haR.scale.setScalar(open ? 1e-4 : 1);
    u.uHeat.value = 1 + x.ht * (0.8 + 0.2 * sin(t * 9));
  };
  // what is left of him when he has run out: armour, that floats for a moment and goes down. bone, when it goes, which way
  const plate = [['gear', 0.18, [0.2, 0.6, 0.5], [1.5, 0, -1]], ['head', 0.42, [0.1, 0.9, 0.7], [2.2, 0.4, 0.6]], ['shR', 0.45, [-0.7, 0.4, 0.1], [0, 0.5, 2]], ['shL', 0.5, [0.7, 0.4, 0.1], [0.3, 0, -2]],
      ['uaR', 0.47, [-0.4, 0, 0.1], [1, 0, 1]], ['laR', 0.46, [-0.3, 0, 0.3], [1.6, 0, 0]], ['haR', 0.46, [-0.2, 0, 0.4], [1.6, 0, 0]], ['opR', 0.46, [-0.2, 0, 0.4], [1.6, 0, 0]],
      ['uaL', 0.52, [0.4, 0, 0.1], [1, 0, -1]], ['laL', 0.51, [0.3, 0, 0.3], [1.6, 0, 0]], ['haL', 0.51, [0.2, 0, 0.4], [1.6, 0, 0]],
      ['thR', 0.58, [-0.1, 0, 0], [0.5, 0, 0]], ['snR', 0.58, [-0.1, 0, 0], [0.4, 0, 0]], ['ftR', 0.58, [0, 0, 0], [0, 0, 0]], ['thL', 0.6, [0.1, 0, 0], [0.5, 0, 0]], ['snL', 0.6, [0.1, 0, 0], [0.4, 0, 0]], ['ftL', 0.6, [0, 0, 0], [0, 0, 0]], ['skR', 0.58, [-0.2, 0, 0], [0, 0, 0.5]], ['skL', 0.6, [0.2, 0, 0], [0, 0, -0.5]],
      ['torso', 0.54, [0, 0, 0.1], [0.7, 0.1, 0.1]], ['hips', 0.6, [0, 0, 0], [0.2, 0, 0]]].map(([n, at, v, w]) => ({ at, v, w, l: new Loose(J[n]) })),
    // those that hang from another go first
    last = plate.slice().sort((a, b) => (a.l.bone.parent === J.torso ? 1 : 0) - (b.l.bone.parent === J.torso ? 1 : 0));
  h.sink = (t, dt) => {
    const dying = play.name === 'death', sunk = M.root.position.y < -0.3,
      level = M.level ?? (sunk ? M.root.position.y + BELT * M.root.scale.y : M.floor ?? 0); // where the quicksilver stands
    for (const b of soft) b.scale.setScalar(max(1e-4, 1 - h.x.melt));
    for (const o of last) {
      if (dying && !o.l.on && play.past(o.at) && !o.gone) {
        o.gone = true;
        o.l.drop({ v: yawed(M, ...o.v), spin: yawed(M, ...o.w), floor: level, wet: true, thick: 0, life: 6, heavy: 0.8 });
      } else if (!dying && o.gone) ((o.gone = false), o.l.back());
      o.l.update(dt);
    }
  };
}

function figure(who, mesh, k, act) {
  const rig = rigOf(who);
  return ({ M, lit }) => {
    dress(M.mat, who);
    const glow = lit(new T.BufferGeometry()).material;
    M.body.clear();
    hostModel(M, M.mat, glow, who, { k, bones: rig.BONES, frames: rig.FRAMES, size: rig.SIZE, hang: rig.hang ?? {}, shape: { main: unpack(mesh.main), used: null } });
    act(M);
    M.update(0, 0, 0);
  };
}
/* ---------- those who do not go on two legs ---------- */
// what a body can tell from how it is carried about: how fast it goes, forward and to its side, and when a blow is let go
class Feel {
  constructor(M) {
    Object.assign(this, { M, x: 0, z: 0, yaw: 0, fore: 0, side: 0, turn: 0, since: 9, was: 0, hot: false, on: false });
  }
  update(dt) {
    const { root, atk: a } = this.M,
      yaw = root.rotation.y;
    if (dt > 1e-4) {
      const vx = (root.position.x - this.x) / dt,
        vz = (root.position.z - this.z) / dt,
        ok = this.on && vx * vx + vz * vz < 900;
      this.fore = damp(this.fore, ok ? vx * sin(yaw) + vz * cos(yaw) : 0, 9, dt);
      this.side = damp(this.side, ok ? vx * cos(yaw) - vz * sin(yaw) : 0, 9, dt);
      this.turn = damp(this.turn, ok ? clamp(angDiff(this.yaw, yaw) / dt, -8, 8) : 0, 9, dt);
      this.on = true;
    }
    this.x = root.position.x;
    this.z = root.position.z;
    this.yaw = yaw;
    if (a > 0.9 || (a > 0 && a < this.was && this.was > 0.82)) {
      if (!this.hot) this.since = 0;
      this.hot = true;
    } else this.since += dt;
    if (a < 0.3) this.hot = false;
    this.was = a;
    this.wind = this.since < 0.5 ? 0 : smooth(0, 0.7, a); // drawn back, 0 to 1
    this.hit = this.since < 0.6 ? (1 - smooth(0.25, 0.6, this.since)) * smooth(0, 0.09, this.since) : 0; // let go
  }
}
// her bones from rig.tree, hung from one another, and her shape on them. rest: how each stood when she was painted
function skeleton(M, who, geo) {
  const rig = rigOf(who),
    J = {},
    m4 = new T.Matrix4(),
    all = Object.keys(rig.BONES).map((n, i) => {
      const f = rig.FRAMES[i],
        b = (J[n] = new T.Bone()),
        w = m4.makeBasis(V(...f.x), V(...f.y), V(...f.z)).setPosition(...f.o).clone(),
        up = rig.up[n];
      b.name = n;
      b.inv = w.clone().invert();
      (up ? J[up] : M.body).add(b);
      if (up) w.premultiply(J[up].inv);
      w.decompose(b.position, b.quaternion, b.scale);
      b.rest = b.quaternion.clone();
      b.at = b.position.clone();
      return b;
    }),
    mesh = new T.SkinnedMesh(geo, M.mat),
    sk = new T.Skeleton(all, all.map((b) => b.inv));
  mesh.bind(sk, new T.Matrix4());
  mesh.boundingSphere = new T.Sphere(V(0, 1.2, 0), 14); // her crown may be on somebody else's head
  M.body.add(mesh);
  standIn(mesh);
  M.drop = () => sk.dispose();
  return J;
}
const pack = {}; // one of the eight: shapes they share

// The Nine Doves. Channels of the ninth: y, z, p, o where her body goes, pitched and rolled. np, ny, hp, hy: neck and head. j: her beak open.
// wu, ws, wx, wt: wings up, swept back, twisted, the tips bent up. amp, rate: how they beat. ft: talons back (+) or forward (-).
// tp, ts: her tail down and spread. dr: how ribbons stream. tight: the wire pulled. hl: her halo raised. ht: its light
const NINTH = (() => {
  const rest = { y: 0, z: 0, p: 0, o: 0, np: 0, ny: 0, hp: 0, hy: 0, j: 0, wu: 0, ws: 0, wx: 0, wt: 0, amp: 1, rate: 1, ft: 0, tp: 0, ts: 0, dr: 0, tight: 0, hl: 0, ht: 0 },
    P = (o) => ({ ...rest, ...o }),
    still = { amp: 0.12, rate: 0.7 },
    cocoon = P({ ...still, amp: 0, y: -0.06, p: 0.1, np: 0.5, hp: 0.6, wu: -0.5, ws: -1.15, wt: -0.3, wx: 0.1, ft: 0.5, tp: 0.3 }),
    rear = P({ ...still, y: 0.22, z: -0.14, p: -0.42, np: 0.25, hp: 0.2, wu: 0.55, ws: 0.3, wt: 0.3, ft: -0.2, tp: -0.4, ts: 0.6, ht: 1, hl: 0.05 }),
    scream = P({ ...still, y: 0.02, z: 0.16, p: 0.2, np: -0.3, hp: -0.1, j: 0.8, wu: 0.3, ws: -0.2, wt: 0.25, ft: 0.2, tp: 0.2, ts: 0.8, hl: 0.12, ht: 3 }),
    // on the floor with her wings out
    fallen = P({ y: -0.6, z: 0, p: 0.34, o: 0.1, np: 0.15, hp: 0.35, wu: -0.3, ws: -0.15, wt: -0.12, wx: 0.2, amp: 0.2, rate: 1.4, ft: 1.25, tp: -0.2, ts: 0.3, dr: 0.1 });
  return { rest, cues: {
    enter: { snap: 1, w: 16, keys: [[0, cocoon], [0.36, { ...cocoon, y: 0.04 }], [0.52, { ...rear, wu: 0.7 }], [0.62, scream, 'land'], [0.78, scream], [1, rest]] },
    scatter: { w: 22, keys: [[0.3, { ...rear, wu: 0.2, ws: -0.5, y: -0.05 }], [0.5, P({ ...still, y: 0.16, p: -0.14, np: -0.25, hp: -0.1, j: 0.5, wu: 0.55, ws: 0.35, wt: 0.3, ts: 0.8, ht: 2 }), 'land'], [0.7, P({ ...still, y: 0.12, p: -0.1, np: -0.2, j: 0.3, wu: 0.4, ws: 0.3, wt: 0.2, ts: 0.6, ht: 1.4 })], [1, rest]] },
    dive: { w: 26, keys: [[0.34, rear], [0.46, { ...rear, wu: 0.7, y: 0.28 }], [0.6, P({ ...still, amp: 0.05, y: -0.12, z: 0.2, p: 0.62, np: -0.35, hp: -0.4, wu: 0.05, ws: 1.5, wt: 0, ft: -1.35, tp: 0.1, dr: 0.5, j: 0.25 }), 'fall'], [0.8, P({ ...still, y: -0.1, z: 0.16, p: 0.3, np: -0.2, hp: -0.2, wu: 0.5, ws: 0.2, wt: 0.3, ft: -1.1, tp: 0.5, ts: 0.8, dr: 0.2 })], [1, rest]] },
    regroup: { w: 12, keys: [[0.4, P({ y: 0.08, np: -0.25, hp: -0.25, wu: 0.2, ws: -0.35, rate: 1.3, hl: 0.06, ht: 1.2, j: 0.2 })], [0.8, P({ y: 0.04, np: 0.1, wu: -0.05, ws: -0.6, ht: 1.6 })], [1, rest]] },
    // she bows, and throws it off her head
    pass: { w: 24, keys: [[0.32, P({ np: 0.55, hp: 0.5, wu: -0.2, ws: -0.3, y: -0.06, p: 0.16 })], [0.45, P({ np: -0.45, hp: -0.4, j: 0.3, wu: 0.35, ws: 0.2, y: 0.14, p: -0.2, ht: 2 }), 'fall'], [0.65, P({ np: -0.2, hp: -0.15, wu: 0.2, y: 0.06 })], [1, rest]] },
    wire: { w: 24, keys: [[0.3, P({ np: 0.2, wu: 0.1, ws: -0.5, ft: 0.1, tight: 0.35, ht: 0.8 })], [0.5, P({ y: 0.1, p: -0.18, np: 0.2, hp: 0.1, wu: 0.2, ws: -0.7, ft: 0.2, tight: 0.5, ht: 1.6 })], [0.6, P({ ...still, y: 0.2, p: -0.3, np: -0.3, j: 0.4, wu: 0.4, ws: 0.5, ft: -0.5, tight: 1, ht: 2.6 }), 'fall'], [0.88, P({ ...still, y: 0.18, p: -0.26, np: -0.24, j: 0.2, wu: 0.36, ws: 0.44, ft: -0.45, tight: 0.95, ht: 2 })], [1, rest]] },
    gust: { w: 32, keys: [[0.4, { ...rear, ws: 0.75, wu: 0.5, wt: 0.1 }], [0.5, { ...rear, ws: 0.9, wu: 0.56, wt: 0.1, y: 0.26 }], [0.6, P({ ...still, amp: 0, y: 0.02, z: -0.1, p: 0.05, np: 0.1, hp: -0.1, wu: -0.12, ws: -0.95, wt: -0.2, wx: -0.4, tp: 0.6, ts: 0.9, dr: -0.4 }), 'fall'], [0.72, P({ ...still, y: 0, z: -0.12, wu: -0.24, ws: -1.05, wt: -0.2, wx: -0.4, tp: 0.5, ts: 0.8, dr: -0.4 }), 'land'], [1, rest]] },
    scream: { w: 26, keys: [[0.36, { ...rear, np: 0.55, hp: 0.4 }], [0.5, scream, 'fall'], [0.86, { ...scream, j: 0.74 }], [1, rest]], live: (v, t) => { if (v.j > 0.3) ((v.j += 0.05 * sin(t * 57)), (v.hy += 0.05 * sin(t * 43)), (v.hp += 0.03 * sin(t * 51)), (v.wt += 0.04 * sin(t * 37))); } },
    crash: { w: 26, keys: [[0.2, P({ ...still, y: 0.1, p: -0.5, o: 0.5, np: -0.4, hp: -0.3, j: 0.5, wu: 0.8, ws: -0.2, wt: 0.4, ft: 0.4, dr: 0.4 })], [0.5, P({ ...still, y: -0.3, p: 0.5, o: -0.5, np: 0.1, j: 0.4, wu: 0.95, ws: 0.3, wt: 0.5, ft: 0.7, dr: -0.5 }), 'fall'], [0.6, { ...fallen, y: -0.68, p: 0.42, wu: 0.1, wt: 0.3, np: 0.5, hp: 0.4, j: 0.35 }, 'fall'], [0.72, { ...fallen, y: -0.54, wu: -0.2 }, 'land'], [1, fallen]] },
    grounded: { w: 20, keys: [[0.1, fallen], [1, fallen]], live: (v, t) => {
      // she tries, and gives up, and tries again
      const k = smooth(0.1, 0.5, sin(t * 1.15)) * (0.75 + 0.25 * sin(t * 0.4));
      v.wu += k * (0.28 + 0.42 * sin(t * 15));
      v.wt += k * 0.3 * sin(t * 15 - 0.9);
      v.y += 0.07 * k * max(0, sin(t * 15 - 1.2));
      v.p -= 0.14 * k;
      v.o += 0.16 * k * sin(t * 3.1);
      v.np -= 0.4 * k;
      v.hp -= 0.3 * k;
      v.j += 0.4 * k;
      v.hy += 0.35 * sin(t * 1.9);
    } },
    rise: { w: 20, keys: [[0.25, { ...fallen, wu: 0.5, ws: 0.1, wt: 0.3, np: -0.1, hp: 0 }], [0.4, P({ ...still, y: -0.36, p: 0.05, np: -0.1, wu: -0.55, ws: -0.2, wt: -0.25, ft: 0.7 }), 'fall'], [0.56, P({ ...still, y: -0.14, wu: 0.6, ws: 0.1, wt: 0.35, ft: 0.4 })], [0.7, P({ ...still, y: 0.12, p: -0.1, wu: -0.45, wt: -0.2, ft: 0.2, j: 0.3, ht: 1.6 }), 'fall'], [1, rest]] },
    death: { w: 18, keys: [[0.16, P({ ...still, y: 0.24, p: -0.5, np: -0.6, hp: -0.4, j: 0.6, wu: 0.7, ws: 0.4, wt: 0.3, ht: 3, hl: 0.1 })], [0.42, P({ ...still, amp: 0, y: -0.62, p: 0.3, np: 0.2, wu: 0.5, wt: 0.4, ft: 1.2, j: 0.4 }), 'fall'], [0.7, { ...fallen, amp: 0, y: -0.64, np: 0.7, hp: 0.4, ws: -0.75, wu: -0.3 }], [1, { ...fallen, amp: 0, y: -0.66, np: 0.85, hp: 0.5, ws: -1, wu: -0.34, o: 0.16, ht: -0.8 }]] },
  } };
})();
function doves(mesh) {
  const one = () => (pack.dove ??= ['dove', 'wingL', 'wingR'].map((k) => {
    const g = unpack(mesh[k]);
    g.userData.keep = 1;
    return g;
  }));
  // a follower gets the body of a dove in place of a wisp's; it still pops like one
  const follower = (f, i = 0, M = null) => {
    const m = f.m,
      mat = charMat(0xffe2b8, 0.3),
      u = dress(mat, 'doves'),
      bird = new T.Group(),
      wings = [],
      at = V(0, 0.31, 0.02),
      seed = i * 1.7,
      feel = new Feel(m);
    one().forEach((g, k) => {
      const q = new T.Mesh(g, mat);
      q.castShadow = true;
      const p = k ? V((k === 1 ? 1 : -1) * 0.05, 0.304, 0.02) : V();
      q.position.copy(p).negate();
      const joint = new T.Group();
      joint.position.copy(p);
      joint.add(q);
      bird.add(joint);
      if (k) wings.push(joint);
    });
    bird.scale.setScalar(2.1);
    m.root.add(bird);
    m.swarm = false; // it is not drawn with the wisps
    m.mat = mat;
    let ph = seed, open = s0(1);
    const act = new Channels({ dive: 0, wild: 0, taut: 0, fold: 0 }),
      acts = { dive: { dive: 1 }, scatter: { wild: 1 }, wire: { taut: 1 }, crash: { wild: 1 }, death: { wild: 1 }, enter: { fold: 1 } };
    m.bird = bird;
    m.update = (t, dt, mv) => {
      feel.update(dt);
      // its own orders if it has any, or hers
      const told = m.court ?? M?.court,
        x = act.go({ dive: 0, wild: 0, taut: 0, fold: 0, ...acts[told?.move] }, 10, dt),
        a = m.atk, go = clamp(abs(feel.fore) / 4, 0, 1);
      glide(open, 1 - 0.55 * a, 8, dt);
      ph += dt * (15 + 7 * go + 16 * a + 13 * x.wild) * (1 - 0.8 * x.dive);
      const b = sin(ph), late = sin(ph - 0.7);
      bird.position.y = 0.5 + 0.09 * sin(t * 2.1 + seed) - b * 0.05 + 0.28 * a;
      bird.rotation.set(0.12 + 0.24 * go - 0.5 * a + 0.62 * x.dive - 0.3 * x.taut, 0.14 * sin(t * 0.9 + seed), -clamp(feel.turn * 0.1, -0.4, 0.4) + 0.05 * sin(t * 1.7 + seed) + 0.45 * x.wild * sin(t * 6.3 + seed));
      wings.forEach((w, k) => {
        const s = k ? -1 : 1;
        // painted standing up behind it; they are used lying down
        w.rotation.set(-1.15 + 0.35 * late * (1 - x.dive), s * (0.25 - 0.2 * open.x + 0.85 * x.dive), s * (-0.15 + b * 0.72 * (1 - 0.4 * a) * (1 - 0.7 * x.taut) * (1 - x.dive) + 0.5 * a + 0.35 * x.taut + 0.2 * x.dive), 'YZX');
      });
      u.uHeat.value = 1 + (2.4 * a + 1.6 * x.taut) * (0.7 + 0.3 * sin(t * 30));
    };
    m.free = () => {
      m.root.removeFromParent();
      mat.dispose();
    };
    m.update(0, 0, 0);
  };
  return {
    model({ M, lit }) {
      const u = dress(M.mat, 'doves');
      M.h = 2.02;
      const flock = (M.flock = []); // those who came with her, in the order they were called
      M.follower = (f, i = 0) => {
        flock[i] = f;
        follower(f, i, M);
      };
      const J = skeleton(M, 'doves', unpack(mesh.main)),
        feel = new Feel(M),
        f = { wind: s0(), hit: s0(), look: s0(), tip: s0(), tail: s0(), sway: s0(), drag: s0(), spin: 0, ph: 0, next: 0, glance: 0 },
        two = [['L', 1], ['R', -1]],
        q = new T.Quaternion(), e = new T.Euler(),
        turn = (n, x, y, z) => J[n].quaternion.copy(J[n].rest).multiply(q.setFromEuler(e.set(x, y, z, 'YXZ'))),
        ch = new Channels(NINTH.rest),
        play = new Player(M),
        want = {},
        ring = new Loose(J.halo),
        crown = new Loose(J.crown),
        wears = { by: null, t: 9, p: V(), q: new T.Quaternion(), s: 1 },
        to = { p: V(), q: new T.Quaternion(), s: V() },
        back = { p: V(), q: new T.Quaternion(), s: 1 },
        home = (n) => ((J[n].position.copy(J[n].at)), J[n].scale.setScalar(1));
      M.play = play;
      // whose head the crown is on. crowned: nothing or true, hers. A number or a foe, one of the eight. false: whichever of them says so
      const wearer = () => {
        const c = M.court?.crowned;
        if (c === undefined || c === null || c === true) return null;
        const f = c === false ? flock.find((o) => o?.m.court?.crowned === true) : typeof c === 'number' ? flock[c] : flock.find((o) => o && (o === c || o.m === c || o.id === c));
        return f && !f.dead && f.m.bird?.parent ? f : c === false ? false : null;
      };
      // where on them it sits
      const seat = (f) => {
        if (f) {
          f.m.bird.updateWorldMatrix(true, false);
          f.m.bird.matrixWorld.decompose(to.p, to.q, to.s);
          to.p.set(0, 0.47, 0.085).applyMatrix4(f.m.bird.matrixWorld);
          to.k = to.s.y * 0.44;
        } else {
          J.head.updateWorldMatrix(true, false);
          J.head.matrixWorld.decompose(to.p, to.q, to.s);
          to.p.copy(J.crown.at).applyMatrix4(J.head.matrixWorld);
          to.k = f === false ? 1e-4 : to.s.y;
        }
        return to;
      };
      const crowns = (dt) => {
        const dying = play.name === 'death' && play.u > 0.3;
        if (dying && !crown.on && wears.by === null) crown.drop({ v: yawed(M, some(0.3), 1, 0.9), spin: yawed(M, 3, 0, 1), floor: M.floor ?? 0, flat: null, thick: 0.12, life: 8 });
        if (crown.on) return dying ? crown.update(dt) : crown.back();
        const f = wearer();
        if (f !== wears.by) {
          J.crown.updateWorldMatrix(true, false);
          J.crown.matrixWorld.decompose(wears.p, wears.q, to.s);
          wears.s = to.s.y;
          wears.by = f;
          wears.t = 0;
        }
        home('crown');
        J.crown.quaternion.copy(J.crown.rest);
        wears.t += dt;
        const k = smooth(0, 0.6, wears.t);
        if (f === null && k >= 1) return;
        const { p, q: r, k: s } = seat(f);
        // it is thrown from one to the other
        p.lerpVectors(wears.p, p, k);
        p.y += 1.6 * k * (1 - k) * M.root.scale.y;
        toward(J.crown, p, r.slerp(wears.q, 1 - k), wears.s + (s - wears.s) * k, 1);
      };
      // and her halo, that comes off when she hits the floor, and rolls
      const halo = (dt) => {
        const off = play.name === 'crash' ? play.u > 0.58 : play.name === 'grounded' || (play.name === 'death' && play.u > 0.4);
        if (off && !ring.on) {
          const side = Math.random() < 0.5 ? -1 : 1;
          ring.drop({ v: yawed(M, side * 1.1, 1.2, 0.7), spin: yawed(M, 2, 0, -side * 4), floor: M.floor ?? 0, flat: [0, 1, 0], thick: 0.03, life: 1e9, bounce: 0.45 });
        } else if (!off && ring.on) {
          back.p.copy(ring.p);
          back.q.copy(ring.q);
          back.s = ring.s.y;
          back.t = 0;
          ring.back();
        }
        if (ring.on) return ring.update(dt);
        if (back.t < 1) {
          back.t += dt / 0.8;
          toward(J.halo, back.p, back.q, back.s, 1 - smooth(0, 1, back.t));
        } else J.halo.scale.setScalar(1);
      };
      M.update = (t, dt) => {
        feel.update(dt);
        const cue = play.read(NINTH.cues, ch.x, dt);
        if (cue) {
          play.at(want);
          cue.live?.(want, play.t, play.u);
          if (play.fresh && cue.snap) ch.set(want);
        } else Object.assign(want, NINTH.rest);
        const x = ch.go(want, cue ? cue.w ?? 24 : 8, dt),
          a = cue ? 0 : M.atk,
          go = clamp(abs(feel.fore) / 4, 0, 1) * (cue ? 0.4 : 1),
          wind = glide(f.wind, cue ? 0 : feel.wind, 11, dt),
          hit = glide(f.hit, cue ? 0 : feel.hit, 26, dt),
          calm = cue ? 0 : (1 - go) * (1 - wind) * (1 - hit);
        // slow, heavy wings: down hard, up easily
        f.ph += dt * (3.6 + 1.6 * go) * (1 - 0.75 * wind) * x.rate;
        const beat = (lag) => { const p = f.ph - lag; return sin(p + 0.35 * sin(p)); },
          amp = 0.36 * (1 - 0.8 * wind) * (1 - hit) * x.amp,
          lift = beat(0);
        J.body.position.copy(J.body.at);
        J.body.position.y += 0.1 + 0.035 * sin(t * 1.1) - lift * 0.055 * (1 - wind) * x.amp + 0.2 * wind - 0.24 * hit + x.y;
        J.body.position.z += -0.16 * wind + 0.34 * hit + x.z;
        turn('body', 0.08 + 0.05 * clamp(feel.fore, -1, 5) - 0.3 * wind + 0.5 * hit + still(x.p, pitched(M.root)), 0.05 * sin(t * 0.7) * calm, clamp(-feel.turn * 0.07 - feel.side * 0.04, -0.3, 0.3) + x.o);
        // a bird does not turn its head, it has turned it
        if ((f.next -= dt) < 0) {
          f.next = 0.5 + Math.random() * 1.6;
          f.glance = (Math.random() - 0.5) * 1.5 * calm;
          f.lean = (Math.random() - 0.5) * 0.7 * calm;
        }
        spring(f.look, f.glance * calm, 260, 24, dt);
        spring(f.tip, (f.lean ?? 0) * calm, 260, 24, dt);
        turn('neck', 0.02 + 0.22 * wind - 0.2 * hit - 0.02 * lift + x.np, f.look.x * 0.4 + x.ny, f.tip.x * 0.3);
        turn('head', -0.02 - 0.04 * clamp(feel.fore, -1, 5) + 0.12 * wind - 0.3 * hit + x.hp, f.look.x * 0.6 + x.hy, f.tip.x);
        turn('jaw', max(0, x.j + 0.4 * hit), 0, 0);
        f.spin += dt * (0.35 + 3 * a + 1.5 * max(0, x.ht));
        turn('halo', 0.05 * sin(t * 1.3), f.spin, 0.05 * cos(t * 1.1));
        J.halo.position.copy(J.halo.at);
        J.halo.position.y += 0.012 * sin(t * 1.7) + 0.05 * wind + x.hl;
        for (const [n, s] of two) {
          turn('wi' + n, -0.3 - 0.12 * cos(f.ph) * (1 - wind) * x.amp - 0.22 * wind + x.wx, s * (0.08 + 0.16 * wind - 0.7 * hit + 0.62 * x.ws), s * (0.02 + lift * amp + 0.28 * wind - 0.62 * hit + 0.8 * x.wu));
          turn('wj' + n, 0, s * (0.04 + 0.1 * wind - 0.46 * hit + 0.5 * x.ws), s * (0.35 * x.wu + x.wt + beat(0.75) * amp * 0.7 + 0.12 * wind - 0.2 * hit));
          turn('wk' + n, 0, s * (0.03 + 0.08 * wind - 0.3 * hit + 0.35 * x.ws), s * (0.15 * x.wu + 0.8 * x.wt + beat(1.4) * amp * 0.75 + 0.1 * wind - 0.1 * hit));
          // talons: drawn up, and thrown forward with the blow
          turn('ft' + n, 0.3 - 0.35 * wind - 0.9 * hit + 0.05 * sin(t * 1.4 + s) + x.ft, 0, s * 0.06);
        }
        spring(f.tail, 0.1 * lift * (1 - wind) - 0.34 * wind + 0.45 * hit, 60, 9, dt);
        turn('tail', f.tail.x + x.tp, 0, clamp(feel.turn * 0.06, -0.25, 0.25));
        for (const [n, s] of two) turn('tl' + n, 0, 0.1 * s * wind, s * (0.02 * sin(t * 1.9) + 0.16 * wind + 0.1 * hit + 0.3 * x.ts));
        // ribbons and wire come after, a little later the further down they are
        spring(f.drag, clamp(feel.fore * 0.07, -0.1, 0.4) + 0.12 * wind - 0.4 * hit + x.dr, 34, 6, dt);
        spring(f.sway, clamp(feel.side * 0.07 + feel.turn * 0.08, -0.4, 0.4), 34, 6, dt);
        for (const [n, s] of two)
          for (const [row, k, o] of [[['ra', 'rb', 'rc', 'rd'], 1, 0], [['sa', 'sb', 'sc', 'sd'], 1.1, 2.1], [['va', 'vb', 'vc'], 0.45, 4]])
            row.forEach((b, i) => {
              const w = t * 1.9 - i * 0.85 + o + s,
                // the wire pulls straight, out and up, and hums
                pull = o === 4 ? x.tight : 0,
                hum = pull * 0.025 * sin(t * 71 + i);
              turn(b + n, f.drag.x * k * 0.6 + 0.05 * k * (i + 1) * 0.7 * sin(w) * (1 - pull) + hum - 0.25 * pull, 0.05 * k * sin(w * 0.7 + 1) + s * pull * 0.3, -f.sway.x * k * 0.5 + 0.045 * k * (i + 1) * 0.7 * cos(w * 0.8) + s * pull * 0.42);
            });
        u.uHeat.value = max(0, 0.8 + 0.15 * sin(t * 2.2) + 2.2 * a + x.ht);
        crowns(dt);
        halo(dt);
      };
      M.update(0, 0, 0);
    },
    warm() {
      const m = charMat(0xffe2b8, 0.3);
      dress(m, 'doves');
      const q = new T.Mesh(one()[0], m);
      q.castShadow = true;
      return [q];
    },
  };
}

export const shelf = {
  pascal: (mesh) => ({ model: figure('pascal', mesh, PASCAL[0], pascal) }),
  doves,
  parasol: (mesh) => ({ model: figure('parasol', mesh, PARASOL, parasol) }),
  guest: (mesh) => ({ model: figure('guest', mesh, GUEST, guest) }),
};
