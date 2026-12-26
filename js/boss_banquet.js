// The Guest Beneath the Table, after concept-art/bosses/roster/02_painted_orchards/turnarounds/turnaround_08_the_guest_beneath_the_table.jpg: a table laid
// for a feast, and what lives under it: a mouth in a picture frame, four wings and eight marble arms to go about on. Sculpted by tools/banquet.mjs.
// A fight tells it what to act through M.court (js/shelfcues.js). Whatever bites has its jaws shut at HIT:
//   enter    a table with its cloth down to the floor, that gets up
//   row      it rears up on its hind arms and bites down before it. column: the same, thrown over its shoulder
//   choke    its jaws are wedged open, and it cannot get them loose until 0.8 of the way through
//   crumbs   its chin to the floor: one bite at HIT and then one for each mouth that follows it, 0.52 s apart (three in all, or five when phase is 2)
//   crawl    it draws back, and from HIT runs with its mouth open. gnash: it rears, and snaps at what is before it
//   feast    the second course. From then on, with M.court.phase 2, it stands higher and burns brighter. death: its arms give, and a table is all that is left
//   M.glass  the one wineglass, a mesh of its own that is seen through: hide it, and it is gone from the table
//   M.jaws   how far its mouth is open now, 0 shut to 1 as it is painted. M.mouth: an Object3D between its teeth
import { T, CASTER, GLOW, clamp, glowMat, lerp, pbr } from './gfx.js';
import { laid } from './gear.js';
import { glide, smooth, spring } from './limbs.js';
import { dress } from './locals.js';
import { rigOf } from './localrig.js';
import { Feel, V } from './orchardbody.js';
import { sheet } from './painted.js';
import { Channels, HIT, Player, pitched, rest as still } from './shelfcues.js';

const { sin, cos, max, min, abs, PI, hypot } = Math, SKIN = 'art/boss/banquet.webp', s0 = (x = 0) => ({ x, v: 0 });
export const painted = () => sheet(SKIN);

// sl: how far it has sunk into the floor (LOW, and its cloth lies on it); up: how high its body is held; hz: thrown forward; ln, tw, rl: its nose down, turned, tipped to its left
// ta: the table tilted back off its jaws. jw: its mouth, 0 as painted, -1 shut, over 0 wider still. lm: the candelabrum in its throat, 1 out on its tongue. ht: the light in there
// ar: its arms, 1 out on the floor, 0 drawn in under it; sp: put down further out; gr: the front pair raised to seize something. wg: its wings raised; fl: beating
// tk: its jaws drawn in under the cloth. ap: a cloth let down before them. fd: its wings laid flat under the cloth. sk: its cloth thrown out; qk: how it shakes; tp: its candles knocked over; gone: how much of its light has left
const LOW = 1.6,
  // the game looks down on it from high up: what it does with its mouth is seen only when it throws that up
  REST = { sl: 0, up: 0.04, hz: 0, ln: -0.09, tw: 0, rl: 0, ta: 0.07, jw: -0.1, lm: 1, ht: 1, ar: 1, sp: 0, gr: 0, wg: 0, fl: 0.15, tk: 0, ap: 0, fd: 0, sk: 0, qk: 0, tp: 0, gone: 0 },
  P = (o, from = REST) => ({ ...from, ...o }),
  LAID = P({ up: 0, ln: 0, ta: 0, sl: LOW, jw: -1, tk: 1, ap: 1, fd: 1, lm: 0, ht: 0.1, ar: 0, wg: -0.75, fl: 0 }),
  REAR = P({ up: 0.62, ln: -0.5, ta: 0.17, jw: 0.3, gr: 1, wg: 1, hz: -0.22, ht: 2.2, sk: 0.25, qk: 0.35, fl: 0.6 }),
  BIT = P({ up: -0.34, ln: 0.17, hz: 0.42, jw: -1, lm: 0.1, wg: -0.15, ht: 0.8, sk: 0.35, sp: 0.35 }),
  STUCK = P({ up: -0.42, ln: 0.12, jw: -0.34, lm: 0.35, sp: 0.8, wg: -0.3, ht: 1.7, qk: 0.5, hz: 0.1 }),
  FED = P({ up: -0.5, ln: 0.3, hz: 0.22, jw: -1, lm: 0, sp: 0.6, wg: 0.25, ht: 1.2 }),
  RUN = P({ up: 0.02, ln: -0.2, hz: 0.3, ta: 0.16, jw: 0.34, wg: -0.25, ht: 2, fl: 0.9, sk: 0.4, qk: 0.2 }),
  DOWN = P({ up: 0, ln: 0, ta: 0, sl: LOW, jw: -1, tk: 1, ap: 1, fd: 1, lm: 0, ht: 0, ar: 0, wg: -0.75, fl: 0, tp: 1, gone: 1 }),
  CUES = {
    enter: { snap: 1, w: 20, keys: [[0, LAID], [0.16, LAID], [0.22, P({ qk: 1, rl: 0.03 }, LAID)], [0.28, P({ rl: -0.02 }, LAID)], [0.36, P({ sl: LOW - 0.2, tk: 0.8, qk: 1, ht: 1, jw: -0.75, ta: 0.05 }, LAID)], [0.44, P({ sl: 1.05, tk: 0, ap: 0, fd: 0.25, ar: 0.7, jw: -0.6, ht: 1.6, wg: -0.4 }, LAID)],
      [HIT, P({ up: 0.6, ta: 0.22, ln: -0.45, jw: 0.35, wg: 1.1, ht: 2.8, gr: 0.6, sk: 0.4, fl: 1 }), 'land'], [0.84, P({ up: 0.56, ta: 0.2, ln: -0.41, jw: 0.34, wg: 1, ht: 2.4, gr: 0.5, qk: 0.9, fl: 1, sk: 0.2 })], [1, REST]] },
    row: { bite: 1, w: 36, keys: [[0.12, P({ up: -0.18, ln: 0.06, jw: -0.5, hz: -0.08 })], [0.34, REAR], [0.55, P({ up: 0.7, ln: -0.58, ta: 0.22, jw: 0.4, ht: 2.8, qk: 0.7 }, REAR)], [HIT, BIT, 'fall'], [0.74, P({ up: -0.3, jw: -0.94 }, BIT)], [1, REST]] },
    column: { bite: 1, w: 36, keys: [[0.12, P({ up: -0.18, tw: -0.12, jw: -0.5 })], [0.34, P({ tw: 0.42, rl: -0.16 }, REAR)], [0.55, P({ up: 0.68, tw: 0.52, rl: -0.2, ln: -0.52, ta: 0.21, jw: 0.36, ht: 2.8, qk: 0.7 }, REAR)], [HIT, P({ tw: -0.34, rl: 0.1 }, BIT), 'fall'], [0.74, P({ up: -0.3, jw: -0.94, tw: -0.3 }, BIT)], [1, REST]] },
    choke: { w: 24, busy: 1, keys: [[0.05, P({ jw: -0.2, qk: 1.2, ln: -0.08, up: 0.05 }, STUCK), 'land'], [0.12, STUCK], [0.74, STUCK], [0.8, P({ ln: 0.26, jw: -0.45, up: -0.5 }, STUCK)], [0.86, P({ up: 0.2, ln: -0.2, jw: 0.35, ht: 2.4, wg: 0.7, sp: 0.2 }), 'land'], [1, REST]], live: (v, t, u) => {
      // it heaves, and shakes its head, and wrenches at it
      const k = smooth(0.06, 0.14, u) * smooth(0.8, 0.74, u), q = max(0, sin(t * 5.2)) ** 2;
      v.tw += k * 0.2 * sin(t * 8.3) * (1 - q); v.rl += k * 0.09 * sin(t * 6.1); v.ln -= k * 0.22 * q; v.up += k * 0.22 * q; v.jw += k * (0.12 * q - 0.05 * abs(sin(t * 17))); v.fl += k * 0.6; v.ta += k * 0.08 * q;
    } },
    crumbs: { bite: 1, w: 34, keys: [[0.2, P({ up: 0.12, ln: -0.12, jw: 0.1, ht: 1.6, wg: 0.5 })], [0.42, P({ up: -0.4, ln: 0.22, hz: 0.16, jw: -0.2, sp: 0.6, ht: 2, wg: 0.4 })], [0.54, P({ up: -0.42, ln: 0.23, jw: -0.16, hz: 0.18, sp: 0.6, ht: 2.2, wg: 0.4, qk: 0.4 })], [HIT, FED, 'fall'], [0.95, FED], [1, REST]], live: (v, t, u, phase) => {
      const n = phase === 2 ? 5 : 3, q = ((u - HIT) / (1 - HIT)) * ((n - 1) * 0.52 + 0.49) / 0.52;
      if (q > 0 && q < n - 1) { const k = sin(clamp(((q % 1) - 0.22) / 0.6, 0, 1) * PI) ** 1.4; // shut for a moment on either side of each bite
        v.jw += 0.92 * k; v.up += 0.16 * k; v.ln -= 0.1 * k; v.tw += 0.13 * sin((Math.floor(q) + (q % 1)) * PI) * (Math.floor(q) % 2 ? 1 : -1); v.ht += k; }
    } },
    crawl: { w: 26, keys: [[0.3, P({ up: -0.42, hz: -0.42, jw: -0.55, sp: 0.35, wg: 0.5, lm: 0.6 })], [0.54, P({ up: -0.52, hz: -0.6, ln: -0.06, jw: -0.4, sp: 0.4, wg: 0.9, qk: 0.6, ht: 2 })], [HIT, P({ hz: 0.1 }, RUN), 'fall'], [0.68, RUN], [0.86, RUN], [1, P({ up: -0.1, jw: 0 })]] },
    gnash: { bite: 1, w: 36, keys: [[0.34, P({ hz: -0.3, up: 0.5, gr: 0.75 }, REAR)], [0.54, P({ hz: -0.36, up: 0.55, ln: -0.52, gr: 0.85, qk: 0.6 }, REAR)], [HIT, P({ hz: 0.66, up: -0.2, ln: 0.12 }, BIT), 'fall'], [0.73, P({ hz: 0.64, up: -0.2 }, BIT)], [0.79, P({ hz: 0.6, up: -0.2, jw: -0.5, tw: 0.16 }, BIT)], [0.85, P({ hz: 0.5, up: -0.18, tw: -0.14 }, BIT), 'fall'], [1, REST]] },
    feast: { w: 22, keys: [[0.24, P({ up: -0.46, jw: -1, lm: 0, ht: 0.5, sp: 0.5, wg: -0.4, ln: 0.12 })], [0.4, P({ up: -0.5, jw: -1, lm: 0, ht: 0.6, sp: 0.5, wg: -0.4, ln: 0.14, qk: 1 })], [HIT, P({ up: 0.78, ta: 0.28, ln: -0.56, jw: 0.42, wg: 1.3, ht: 3.6, gr: 1, sk: 0.6, fl: 1 }), 'land'], [0.84, P({ up: 0.72, ta: 0.25, ln: -0.52, jw: 0.4, wg: 1.2, ht: 3.2, gr: 0.9, qk: 1, fl: 1, sk: 0.3 })], [1, REST]] },
    death: { w: 20, keys: [[0.08, P({ up: 0.55, ta: 0.24, ln: -0.46, jw: 0.36, ht: 3, wg: 1.1, qk: 1.3, fl: 1, gr: 0.5 }), 'land'], [0.2, P({ up: 0.5, ta: 0.2, ln: -0.4, rl: 0.16, jw: 0.3, ht: 2.6, wg: 0.9, qk: 1.6, fl: 1, gr: 0.6, sp: 0.3 })], [0.32, P({ up: 0.05, rl: -0.2, ln: 0.04, jw: 0.2, ht: 2, wg: 0.4, qk: 1.4, sp: 0.8, gone: 0.1 })],
      [0.46, P({ up: -0.62, ln: 0.16, rl: 0.06, jw: -0.2, ht: 1, sp: 1.2, wg: -0.2, qk: 0.4, gone: 0.35, sk: 0.7, tp: 0.35 }), 'fall'], [0.56, P({ up: -0.5, ln: 0.08, rl: 0.04, jw: -0.5, ht: 0.6, sp: 1.2, wg: -0.4, gone: 0.5, tp: 0.8, lm: 0.4 })],
      [0.76, P({ sl: LOW + 0.05, ln: -0.03, rl: 0.05, sk: 0.3 }, DOWN), 'fall'], [0.84, P({ sl: LOW - 0.04, rl: -0.015 }, DOWN)], [1, P({ rl: 0.012 }, DOWN)]] },
  };

// Clear glass: next to nothing where it is looked at straight, dark where it turns away (or it would be lost on a white cloth), and bright where it is
// broken and where it shines.
// It leaves nothing in the depth buffer and is drawn once, both its sides together. u: what the rest of the Guest is lit and struck by
function glassMat(u) {
  const m = pbr({ side: T.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true, roughness: 0.08 }, 'figure');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFlash: u.uFlash, uFlashC: u.uFlashC, uGone: u.uGone });
    s.fragmentShader = 'uniform float uFlash, uGone; uniform vec3 uFlashC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{
        float edge=smoothstep(.3,.95,vColor.r), away=1.-abs(dot(normal,normalize(vViewPosition))), turn=away*away*away;
        vec3 shine=reflectedLight.directSpecular+reflectedLight.indirectSpecular*1.6, lit=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(vColor.r,.05);
        // a tall window somewhere to the left, on whichever side of it is nearest
        float pane=gl_FrontFacing?exp(-pow((normal.x+.52)/.1,2.))*smoothstep(-.45,-.1,normal.y)*(1.-edge):0.;
        float a=clamp(.15+.74*turn+.75*edge+.6*pane,0.,.95);
        vec3 c=lit*mix(vec3(.2,.235,.26),vec3(1.05),clamp(edge+pane,0.,1.))*a+shine; // what it adds; the shine is there however clear it is
        a=clamp(max(a,dot(shine,vec3(.3,.59,.11))),0.,.95);
        c*=1.-.45*uGone;
        a=mix(a,max(a,.7),uFlash); outgoingLight=mix(c/a,uFlashC,uFlash); diffuseColor.a=a; }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'banquetglass';
  return m;
}

export const banquet = (mesh) => ({
  model({ M }) {
    const rig = rigOf('banquet'), { K } = rig, J = {}, u = M.mat.userData.u;
    const plain = M.mat.customProgramCacheKey();
    dress(M.mat, 'banquet', SKIN);
    Object.assign(u, { uHeat: { value: 1 }, uGone: { value: 0 } });
    const laidOn = M.mat.onBeforeCompile;
    M.mat.onBeforeCompile = (s) => {
      laidOn(s);
      // a boss is not in armour, and has no plate or mail to take the shine from
      if (!s.fragmentShader.includes('float plate')) s.fragmentShader = s.fragmentShader.replace('plate=0.; mail=0.;', '');
      // on its cloth each view keeps to its own side of the table
      s.fragmentShader = 'uniform float uHeat, uGone;\n' + s.fragmentShader.replace('float a=S.a*w.x, b=F.a*w.z;', 'float a=S.a*w.x*smoothstep(.08,.2,k), b=F.a*w.z*smoothstep(.08,.2,1.-k); if(a+b<1e-4) discard;').replace('#include <opaque_fragment>', 'outgoingLight*=1.-.45*uGone; if(vArt2.z>.86&&vArt2.z<.97) outgoingLight=outgoingLight*.22+skin*vec3(1.2,.92,.74)*(.35+1.3*uHeat)*(1.-.8*uGone);\n#include <opaque_fragment>').replace('#include <normal_fragment_maps>', 'if(!(dot(normal,normal)>.1)) normal=vec3(0.,0.,1.);\n#include <normal_fragment_maps>');
    };
    M.mat.customProgramCacheKey = () => 'banquet' + plain;

    /* its bones, straight as it was sculpted, and its shapes on them */
    const names = Object.keys(rig.BONES), O = (n) => rig.FRAMES[rig.BONES[n]].o, all = names.map((n) => {
      const b = (J[n] = new T.Bone()), up = rig.parent[n], o = O(n), from = up ? O(up) : [0, 0, 0];
      b.rotation.order = 'YXZ';
      b.position.set(o[0] - from[0], o[1] - from[1], o[2] - from[2]);
      b.at = b.position.clone();
      (up ? J[up] : M.body).add(b);
      return b;
    }), clear = glassMat(u), sk = new T.Skeleton(all, names.map((n) => new T.Matrix4().makeTranslation(...O(n).map((v) => -v)))), here = new T.Matrix4(), glow = glowMat(),
      skin = (geo, mat) => {
        const m = new T.SkinnedMesh(geo, mat);
        m.bind(sk, here);
        m.boundingSphere = new T.Sphere(V(0, 1.6, 0), 6);
        M.body.add(m);
        return m;
      };
    skin(laid(mesh.main), M.mat);
    const flames = skin(laid(mesh.glow), glow), low = skin(laid(mesh.low), M.mat);
    M.glass = skin(laid(mesh.glass), clear);
    low.castShadow = true;
    low.layers.set(CASTER);
    const drop = M.drop;
    M.drop = () => (drop?.(), sk.dispose(), glow.dispose(), clear.dispose());
    M.h = 3.9;
    M.jaws = 1;
    M.mouth = new T.Object3D();
    M.mouth.position.set(0, 0.2, 0.3);
    J.jaw.add(M.mouth);

    const feel = new Feel(M), ch = new Channels(REST), play = (M.play = new Player(M)), want = {}, early = {}, X = {},
      f = { jw: s0(), front: s0(), back: s0(), left: s0(), right: s0(), hop: s0(), cdA: s0(), cdB: s0(), cx: s0(), look: s0(), sway: s0(), ph: s0(), wing: s0(), to: 0, wait: 2, step: 0, top: 0, vy: 0, fast: 0 },
      // each hand: where it is put down in the world; t: how far through a step; and how the arm that carries it was sculpted, from its shoulder
      hands = [1, 2, 3, 4].flatMap((i) => [['L', 1], ['R', -1]].map(([n, s]) => {
        const S = V(...O('u' + i + n)), E = V(...O('f' + i + n)), W = V(...O('h' + i + n)), d1 = E.clone().sub(S), d2 = W.clone().sub(E), home = V(...O('h' + i + n)), y = home.y;
        home.y = 0;
        return { i, s, u: J['u' + i + n], f: J['f' + i + n], h: J['h' + i + n], k: J['k' + i + n], S: S.sub(V(...O('hull'))), l1: d1.length(), l2: d2.length(), d1: d1.normalize(), d2: d2.normalize(), pole: E.clone().sub(V(...O('u' + i + n))).add(V(0, 0.12, 0)).normalize(), home, y,
          p: V(), from: V(), to: V(), yaw: 0, y0: 0, t: 1, long: 0.2, set: (i + (s > 0 ? 0 : 1)) % 2, w: V(), ph: ((i + (s > 0 ? 0 : 1)) % 2) * 0.5 + i * 0.06, on: false };
      })),
      A = V(), B = V(), C = V(), D = V(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), QH = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), inv = new T.Matrix4(), UP = V(0, 1, 0);

    M.update = (t, dt) => {
      feel.update(dt);
      const cue = play.read(CUES, ch.x, dt), phase = M.court?.phase ?? 1;
      if (cue) {
        play.at(want);
        cue.live?.(want, play.t, play.u, phase);
        if (play.fresh && cue.snap) ch.set(want);
      } else Object.assign(want, REST);
      const x = Object.assign(X, ch.go(want, cue ? cue.w ?? 24 : 7, dt));
      if (cue?.bite && dt > 0) {
        // harm lands at HIT, so its teeth have met by then: they act what comes a moment later, and follow it closer than the rest of it does
        const now = play.u;
        play.u = min(play.was < HIT ? HIT : 1, now + play.rate * 0.05); // time runs at another rate once it has struck
        play.at(early);
        cue.live?.(early, play.t, play.u, phase);
        play.u = now;
        ch.s.jw.x = x.jw = glide(f.jw, early.jw, 70, dt);
      } else ((f.jw.x = x.jw), (f.jw.v = 0));
      if (!cue && (feel.wind > 0.001 || feel.hit > 0.001)) for (const c in REST) x[c] = lerp(lerp(x[c], REAR[c], feel.wind), BIT[c], feel.hit);
      const k = M.root.scale.y || 1, floor = M.floor ?? 0, busy = cue ? 0.25 : 1, alive = 1 - x.gone, second = spring(f.ph, phase === 2 ? 1 : 0, 30, 10, dt) * alive, speed = hypot(feel.fore, feel.side), go = smooth(0.15, 0.9, speed) * x.ar;
      const br = sin(t * 1.7), chew = max(0, sin(t * 0.83)) ** 6;
      M.body.rotation.set(still(0, pitched(M.root)), 0, 0);

      /* the carcass between its arms */
      if ((f.wait -= dt) < 0) ((f.wait = 1 + Math.random() * 2.2), (f.to = (Math.random() - 0.5) * 0.36));
      f.step += dt * (1.1 + 0.5 * min(4, speed)) * go;
      const a = f.step * 2 * PI, look = spring(f.look, (f.to * busy + clamp(feel.turn * 0.09, -0.25, 0.25)) * alive * x.ar, 34, 9, dt), shake = 0.013 * x.qk, H = J.hull;
      const lift = x.up - x.sl + (0.022 * br * busy + 0.13 * second * busy + 0.045 * go * sin(a * 2)) * x.ar * alive;
      H.position.set(H.at.x + shake * sin(t * 61) + 0.05 * go * sin(a), H.at.y + lift, H.at.z + x.hz + shake * sin(t * 53 + 1));
      H.rotation.set(x.ln + 0.018 * br * busy * x.ar + clamp(feel.fore, -3, 6) * 0.018 + shake * sin(t * 47), x.tw + look * 0.5, x.rl + 0.045 * go * sin(a + 0.6) + 0.02 * sin(t * 0.9) * busy * x.ar + shake * 1.2 * sin(t * 43));
      H.updateMatrix();

      /* the table on its back */
      const Tb = J.table, ta = max(-0.1, x.ta + 0.015 * br * busy + 0.04 * second * (1 + br));
      Tb.rotation.set(-ta, 0, 0.012 * go * sin(a + 1.4) + shake * sin(t * 71));
      Tb.position.set(Tb.at.x, Tb.at.y + 1.15 * sin(max(0, ta)), Tb.at.z);

      /* its mouth: jw -1, and every tooth is home */
      const jw = clamp(x.jw - 0.06 * (1 + br) * busy - 0.45 * chew * busy * alive + (cue ? 0 : 0.12 * second), -1, 0.5), shut = max(0, -jw), wide = max(0, jw);
      M.jaws = 1 - shut;
      J.jaw.position.set(J.jaw.at.x, J.jaw.at.y, J.jaw.at.z - 0.5 * x.tk);
      J.snout.position.set(J.snout.at.x, J.snout.at.y - 0.06 * x.tk, J.snout.at.z - 0.5 * x.tk);
      J.jaw.rotation.set(-1.1 * shut + 0.55 * wide, 0, 0.03 * sin(t * 23) * x.qk);
      J.snout.rotation.set(0.47 * shut - 0.3 * wide, 0, 0);
      // the candles go back down its throat before its teeth meet
      const out = clamp(x.lm, 0, 1) * smooth(0.85, 0.3, shut), L = J.lamp;
      L.position.set(L.at.x, L.at.y + 0.12 * (1 - out), L.at.z - 0.5 * (1 - out));
      L.rotation.set(1.02 * shut * 0.9 - 0.4 * wide + 0.05 * sin(t * 2.1), 0, 0.06 * sin(t * 1.6) + shake * 3 * sin(t * 39));
      L.scale.setScalar(max(0.02, 0.35 + 0.65 * out));

      /* what lies on it jumps when it does, and its cloth is always late */
      const top = lift + 1.15 * sin(max(0, ta)), vy = dt > 0 ? clamp((top - f.top) / dt, -8, 8) : 0, acc = dt > 0 ? clamp((vy - f.vy) / dt, -90, 90) : 0;
      f.top = top;
      f.vy = vy;
      const hop = clamp(spring(f.hop, clamp(-acc * 0.004, 0, 0.3), 190, 9, dt), 0, 0.3);
      J.food.position.y = J.food.at.y + hop;
      J.food.rotation.set(0.12 * hop * sin(t * 31), 0, 0.12 * hop * sin(t * 27 + 1));
      for (const [n, s] of [['cdA', 1], ['cdB', -1]]) {
        const b = J[n], tip = spring(f[n], clamp(-acc * 0.003 * s - feel.turn * 0.03, -0.3, 0.3), 70, 4, dt);
        b.position.y = b.at.y + hop * 0.5 + 0.09 * x.tp;
        b.rotation.set(0.5 * tip - 0.35 * x.tp, 0, tip + 0.03 * sin(t * 1.3 * s) - s * 1.42 * x.tp * x.tp);
      }
      const fling = clamp(-vy * 0.12, -0.12, 0.5) + 0.32 * x.sk, breeze = 0.025 * sin(t * 1.4),
        front = clamp(spring(f.front, fling - feel.fore * 0.07, 60, 6, dt), -0.1, 0.8), back = clamp(spring(f.back, fling + feel.fore * 0.075, 55, 6, dt), -0.1, 0.8), left = clamp(spring(f.left, fling - feel.side * 0.07 + feel.turn * 0.04, 58, 6, dt), -0.1, 0.8), right = clamp(spring(f.right, fling + feel.side * 0.07 - feel.turn * 0.04, 58, 6, dt), -0.1, 0.8);
      J.clF.rotation.x = -front + 0.5 * breeze - ta * 0.35;
      J.apron.rotation.x = J.clF.rotation.x - 1.1 * (1 - x.ap);
      J.apron.scale.setScalar(x.ap > 0.03 ? 1 : 0.001).y = x.ap > 0.03 ? clamp(x.ap, 0, 1) : 0.001;
      J.clB.rotation.x = back + breeze + ta * 0.4;
      J.clL.rotation.set(0.1 * breeze + ta * 0.5, 0, left + breeze);
      J.clR.rotation.set(0.1 * breeze + ta * 0.5, 0, -right + breeze);
      J.belly.rotation.set(clamp(-feel.fore * 0.08, -0.5, 0.5) - x.ln * 0.7 + 0.05 * sin(t * 1.9), 0, spring(f.sway, clamp(-feel.side * 0.1, -0.4, 0.4), 30, 3, dt) + 0.05 * sin(t * 1.3));

      /* wings */
      const flap = sin(t * (3 + 9 * x.fl)) * (0.05 + 0.3 * x.fl) * alive, wg = x.wg + 0.22 * second;
      for (const [n, s] of [['L', 1], ['R', -1]]) {
        const out = 1 - clamp(x.fd, 0, 1), wa = J['wa' + n], ws = J['ws' + n];
        wa.rotation.set(0, s * ((0.1 * wg - 0.35 * min(0, wg)) * out + 0.61 * (1 - out)), s * (0.75 * wg + flap + 0.05 * br) * out);
        wa.position.set(wa.at.x - s * 0.17 * (1 - out), wa.at.y, wa.at.z);
        wa.scale.set(1, 1, 0.7 + 0.3 * out);
        J['wb' + n].rotation.set(0, 0, out * s * (0.45 * wg + 0.8 * sin(t * (3 + 9 * x.fl) - 1) * (0.05 + 0.3 * x.fl) * alive));
        ws.position.set(ws.at.x - s * 0.3 * (1 - out), ws.at.y, ws.at.z);
        ws.rotation.set(0, s * 0.34 * (1 - out), out * s * (0.5 * max(-0.5, wg) + 1.2 * sin(t * (4 + 11 * x.fl) + 1) * (0.04 + 0.22 * x.fl) * alive));
        J['ch' + n].rotation.set(0.06 * sin(t * 0.8 + s) - 0.25 * smooth(0.3, 1, x.ht - 1.2), s * 0.12 * sin(t * 0.6 + s), s * (0.08 * sin(t * 0.7) + 0.1 * x.qk * sin(t * 19)));
      }

      arms(t, dt, x, k, floor, speed);
      const flick = 1 + 0.1 * sin(t * 11) + 0.07 * sin(t * 27 + 1);
      glow.color.setScalar(GLOW * 0.62 * flick * alive ** 2 * (0.75 + 0.25 * min(2, x.ht)));
      flames.visible = x.gone < 0.97;
      u.uHeat.value = 0.55 * max(0, x.ht + 0.5 * second) * flick;
      u.uGone.value = 0.8 * x.gone;
      // nobody lets the flash of the last blow fade once it is dead
      if (u.uFlash && M.court?.move === 'death') u.uFlash.value *= Math.exp(-9 * dt);
    };

    // Eight arms. A hand stays where it was put down until the body has gone on without it; those of one set are up only while the other is down
    function arms(t, dt, x, k, floor, speed) {
      const { root, body } = M, yaw = root.rotation.y, c = cos(yaw), s1 = sin(yaw);
      root.updateWorldMatrix(true, false);
      body.updateMatrix();
      body.updateWorldMatrix(false, false);
      inv.copy(body.matrixWorld).invert();
      Q2.setFromRotationMatrix(inv); // from the world to its body
      QH.copy(J.hull.quaternion).invert();
      const up = [0, 0];
      for (const h of hands) if (h.t < 1) up[h.set]++;
      const fast = (f.fast += (smooth(4.2, 7, speed) - f.fast) * (1 - Math.exp(-14 * dt))), long = clamp(0.3 - 0.045 * speed, 0.1, 0.3), lead = min(0.5, 0.11 * speed) / max(0.2, speed);
      for (const h of hands) {
        const out = 1 + 0.16 * x.sp, hx = h.home.x * out, hz = h.home.z * (1 + 0.1 * x.sp) + (x.hz > 0 ? 0.35 * x.hz : 0), wx = hx + feel.side * lead, wz = hz + feel.fore * lead;
        A.set(root.position.x + (wx * c + wz * s1) * k, floor, root.position.z + (wz * c - wx * s1) * k); // where it should be now
        const far = hypot(A.x - h.p.x, A.z - h.p.z) / k;
        if (!h.on || far > 2.4 || dt <= 0) (h.p.copy(A), (h.t = 1), (h.yaw = yaw), (h.on = true));
        else if (h.t >= 1 && far > (speed > 0.25 ? 0.2 + 0.05 * min(4, speed) : 0.14) && !up[1 - h.set]) (h.from.copy(h.p), (h.t = 0), (h.y0 = h.yaw), up[h.set]++);
        let high = 0;
        if (h.t < 1) {
          h.t = min(1, h.t + dt / (long * (0.85 + 0.1 * h.i)));
          const q = h.t * h.t * (3 - 2 * h.t);
          h.p.lerpVectors(h.from, A, q);
          h.yaw = h.y0 + Math.atan2(sin(yaw - h.y0), cos(yaw - h.y0)) * q;
          high = sin(h.t * PI) * (0.2 + 0.03 * min(4, speed));
        }
        B.copy(h.p);
        if (fast > 0.01) { // too quick to put any one of them down: they run
          const w = (t * 3.4 + h.ph) % 1, on = w < 0.5, sw = on ? 0.5 - 2 * w : cos((w - 0.5) * 2 * PI) * -0.5, r = 0.62 * k, n = speed || 1;
          C.set(root.position.x + ((hx + (feel.side / n) * sw * 0.62) * c + (hz + (feel.fore / n) * sw * 0.62) * s1) * k, floor, root.position.z + ((hz + (feel.fore / n) * sw * 0.62) * c - (hx + (feel.side / n) * sw * 0.62) * s1) * k);
          B.lerp(C, fast);
          h.p.lerp(C, fast);
          high = lerp(high, on ? 0 : 0.3 * sin((w - 0.5) * 2 * PI), fast);
          if (fast > 0.5) (h.t = 1, h.yaw = yaw);
        }
        B.y = floor + (h.y + high) * k;
        B.applyMatrix4(inv);
        E.set(0, h.yaw, 0);
        h.h.quaternion.copy(Q2).multiply(Q.setFromEuler(E));
        let curl = -0.5 * high * 2;
        if (h.i === 1 && x.gr > 0.002) { // it seizes at what is before it
          const g = min(1, x.gr), w = 0.12 * sin(t * 6 + h.s);
          C.set(h.s * (0.95 + 0.12 * g), 1.55 + 0.75 * g + w, 0.98 + 0.5 * g).add(D.set(0, J.hull.position.y - J.hull.at.y, x.hz));
          B.lerp(C, smooth(0, 1, g));
          h.h.quaternion.slerp(Q.setFromEuler(E.set(-1.0 - 0.3 * w, -h.s * 0.25, h.s * 0.2)), g);
          curl = lerp(curl, 0.55 + 0.35 * sin(t * 9 + h.s), g);
        }
        if (x.ar < 0.998) { // drawn in under it
          C.copy(h.S).multiplyScalar(0.8).add(J.hull.position);
          C.y -= 0.75;
          C.x += h.s * 0.25;
          B.lerp(C, 1 - smooth(0, 1, x.ar));
        }
        h.k.rotation.set(h.i === 1 || h.i === 2 ? curl : 0, 0, h.i === 3 ? -h.s * curl : 0);
        /* from its shoulder to its wrist, in the space of the carcass */
        D.copy(B).sub(J.hull.position).applyQuaternion(QH).sub(h.S);
        const reach = (h.l1 + h.l2) * 0.995, l0 = D.length(), l = clamp(l0, abs(h.l1 - h.l2) + 0.05, reach);
        D.divideScalar(l0 || 1);
        const q = (h.l1 * h.l1 - h.l2 * h.l2 + l * l) / (2 * l), e = Math.sqrt(max(0, h.l1 * h.l1 - q * q));
        C.copy(h.pole).addScaledVector(D, -h.pole.dot(D)).normalize();
        A.copy(D).multiplyScalar(q).addScaledVector(C, e); // its elbow
        C.copy(D).multiplyScalar(l).sub(A).normalize();
        h.u.quaternion.setFromUnitVectors(h.d1, A.normalize());
        h.f.quaternion.copy(h.u.quaternion).invert().multiply(Q.setFromUnitVectors(h.d2, C));
        // a hand goes no further than its arm
        if (l !== l0) B.copy(D).multiplyScalar(l).add(h.S).applyQuaternion(J.hull.quaternion).add(J.hull.position);
        h.h.position.copy(B);
      }
    }
    M.rig = { J, hands, ch, feel, sk, K };
    M.update(0, 0, 0);
  },
});
