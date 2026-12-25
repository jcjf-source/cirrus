// The gladiator (inverse-kinematic limbs driven by the sword) and the creatures of light.
import { T, Geo, TAU, clamp, lerp, damp, charMat, glowMat, outlineMat, part, sph, ico, cyl, cone, box, tor } from './gfx.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), DOWN = V(0, -1, 0);

/* ---------- greatsword: blade along +Y, edge along X ---------- */
const EDGE = [0xa98bff, 0x6cc4ff, 0xffd566, 0x3ff5c0];
const swords = {};
export function swordGeo(base, rarity) {
  const key = base + '_' + rarity; if (swords[key]) return swords[key];
  const S = new Geo(), G = new Geo(), s = new T.Shape(), L = 2.15, e = EDGE[rarity];
  let pts;
  if (base === 0) pts = [[-.15, 0], [-.2, .25], [-.17, .4], [-.2, .55], [-.23, 1.75], [.06, L], [.23, 1.8], [.2, .55], [.17, .4], [.2, .25], [.15, 0]];
  else if (base === 1) pts = [[-.13, 0], [-.16, .5], [-.1, 1.1], [.06, 1.7], [.36, L + .05], [.3, 1.6], [.27, 1.1], [.3, .8], [.22, .5], [.24, .3], [.13, 0]];
  else { pts = [[-.13, 0]]; for (let i = 1; i <= 7; i++) { const y = i * .27; pts.push([-.16, y - .09], [-.29, y + .04], [-.16, y + .05]); } pts.push([0, L + .05]); for (let i = 7; i >= 1; i--) { const y = i * .27 - .1; pts.push([.16, y + .05], [.29, y + .04], [.16, y - .09]); } pts.push([.13, 0]); }
  pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath();
  const ex = (k, d, b) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: .02, bevelSegments: 1 }); g.translate(0, 0, -d / 2); g.scale(k, 1, 1); return g; };
  S.add(ex(1, .05, .012), [0x2c2350, 0x5d4f94]); G.add(ex(1.13, .012, .02), [e, 0xffffff], { p: [0, .02, 0] });
  S.add(box(.07, 1.45, .12), [0x120b28, 0x3b2a6e], { p: [base === 1 ? .03 : 0, .85, 0] });
  for (let i = 0; i < 4; i++) G.add(ico(.045, 0), e, { p: [base === 1 ? .03 : 0, .4 + i * .32, 0], s: [1, 1.5, 1.7] });
  S.add(box(.62, .11, .16), [0xb98a42, 0xffe0a0], { p: [0, -.02, 0] }); for (const q of [-1, 1]) S.add(cone(.09, .3, 6), 0xf3cd84, { p: [q * .36, .05, 0], r: [0, 0, -q * .9] });
  G.add(ico(.09, 0), e, { p: [0, 0, .06], s: [1, 1, .8] });
  S.add(cyl(.038, .038, .62, 8), [0x7b2f55, 0xb8527c], { p: [0, -.36, 0] }).add(ico(.09, 0), 0xf3cd84, { p: [0, -.72, 0] });
  const r = swords[key] = { s: S.build(), g: G.build() }; r.s.userData.keep = r.g.userData.keep = 1; return r;
}

/* ---------- pose: a yaw, p pitch, r roll of blade, tw twist, ln lean, cr crouch, lh left hand on hilt, rc reach ---------- */
const PK = ['a', 'p', 'r', 'tw', 'ln', 'cr', 'lh', 'rc'];
const REST = { a: -2.62, p: .62, r: 1.3, tw: -.12, ln: .04, cr: 0, lh: 0, rc: .24 };
const RUN = { a: -2.5, p: .3, r: 1.2, tw: -.25, ln: .3, cr: .06, lh: 0, rc: .3 };
const K = (t, a, p, r, tw, ln, cr, rc = .48, lh = 1) => ({ t, a, p, r, tw, ln, cr, rc, lh });
export const CLIPS = { // times are fractions of the action
  swing0: [K(.28, -2.5, .35, 0, -.7, .1, .1, .42), K(.52, 1.5, -.12, 0, .6, .28, .16, .56), K(.72, 2.1, .0, 0, .8, .22, .14)],
  swing1: [K(.26, 2.5, .3, 0, .8, .1, .1, .42), K(.5, -1.5, -.15, 0, -.6, .28, .16, .56), K(.72, -2.1, .05, 0, -.75, .2, .12)],
  swing2: [K(.38, 0, 2.35, 1.57, 0, -.2, -.02, .5), K(.55, 0, -.42, 1.57, 0, .6, .3, .56), K(.8, 0, -.45, 1.57, 0, .55, .3, .54)],
  slam: [K(.4, -.2, 2.5, 1.57, -.1, -.25, -.06, .5), K(.54, 0, -.5, 1.57, 0, .7, .38, .55), K(.85, 0, -.52, 1.57, 0, .66, .36, .52)],
  leap: [K(.18, -.4, 1.2, 1.57, -.2, .1, .25, .45), K(.55, -.1, 2.7, 1.57, 0, -.35, -.05, .5), K(.8, 0, -.5, 1.57, 0, .75, .42, .55), K(1, 0, -.5, 1.57, 0, .7, .4, .55)],
  throw: [K(.3, -2.3, .4, 1.2, -.8, 0, .1, .3, 0), K(.5, -2.5, .3, 1.2, .7, .3, .15, .3, 0), K(.85, -2.5, .4, 1.2, -.4, -.1, .1, .3, 0)],
  roar: [K(.25, -.5, -.6, 1.5, -.3, .4, .3, .4), K(.5, -.7, 1.45, 1.5, .1, -.28, -.05, .62, 0), K(.85, -.7, 1.45, 1.5, .1, -.25, -.05, .62, 0)],
  night: [K(.3, 0, -.8, 1.57, 0, .35, .25, .35), K(.55, 0, 1.5, 1.57, 0, -.2, -.05, .75), K(.9, 0, 1.5, 1.57, 0, -.18, -.05, .75)],
  spin: [K(.2, -1.45, .0, 0, -.35, .18, .2, .58), K(1, -1.45, 0, 0, -.35, .18, .2, .58)],
  roll: [K(.2, -2.4, .1, 1.3, 0, .9, .45, .25, 0), K(.7, -2.4, .1, 1.3, 0, .8, .45, .25, 0), K(1, -2.6, .5, 1.3, 0, .2, .1, .24, 0)],
};

export class Hero {
  constructor(scene) {
    this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); scene.add(this.root);
    const mat = this.mat = charMat(0xb9a2ff, .55), ol = outlineMat(0x0d0820, .02), sil = this.sil = new T.MeshBasicMaterial({ color: 0x6a45e0, depthFunc: T.GreaterDepth, depthWrite: false }), _ = sil.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'if(vFP.y<.55) discard;'); }, mk = g => this.front(part(g.build(), mat, ol));
    const skin = [0xe9b79c, 0xffdcc4], iron = [0x1f1840, 0x4b3f86], cloth = [0x3a1840, 0x7a2f66], gold = [0xb98a42, 0xffe0a0], hair = [0xb9b3e6, 0xffffff];
    // hips and skirt plates
    const H = new Geo(); H.add(cyl(.17, .2, .2, 10), 0x2a1f4a, { p: [0, 0, 0] }).add(tor(.185, .035, 16), gold, { p: [0, .08, 0], r: [Math.PI / 2, 0, 0] }).add(ico(.075, 0), 0xb98cff, { p: [0, .07, .19] });
    for (let i = 0; i < 7; i++) { const a = -2.4 + i * .8; if (i === 3) H.add(box(.17, .52, .025), cloth, { p: [0, -.28, .2], r: [-.1, 0, 0] }); else H.add(box(.18, .32, .035), iron, { p: [Math.sin(a) * .23, -.17, Math.cos(a) * .21], r: [-Math.cos(a) * .2, a, Math.sin(a) * .25] }); }
    this.hips = new T.Group(); this.hips.add(mk(H)); this.body.add(this.hips);
    // chest, bare on the sword side with a harness across it
    const C = new Geo(); C.add(cyl(.2, .155, .3, 12), skin, { p: [0, .17, 0], s: [1, 1, .75] }).add(sph(.26, 14), skin, { p: [0, .42, 0], s: [1, .8, .68] }).add(sph(.2, 12), iron, { p: [.1, .42, .05], s: [1, .98, .8] }).add(box(.1, .62, .37), 0x3a2450, { p: [.0, .32, 0], r: [0, 0, .62] }).add(ico(.06, 0), gold, { p: [0, .36, .2] }).add(cyl(.065, .08, .14, 8), skin, { p: [0, .63, 0] }).add(tor(.13, .045, 14), 0x4a1c48, { p: [0, .6, 0], r: [1.45, 0, 0] });
    // the pauldron: three swept plates
    for (let i = 0; i < 3; i++) C.add(sph(.2 - i * .02, 10), i ? iron : [0x2c2350, 0x7a66c4], { p: [.33 + i * .05, .56 - i * .085, 0], s: [1.05, .7, 1.1], r: [0, 0, -.35 - i * .2] }); C.add(cone(.07, .42, 6), gold, { p: [.46, .75, 0], r: [0, 0, -.55] }).add(cone(.05, .28, 6), gold, { p: [.5, .62, .12], r: [.5, 0, -.9] }).add(tor(.19, .02, 14), gold, { p: [.36, .53, 0], r: [1.4, .5, 0] });
    this.torso = new T.Group(); this.torso.position.y = .08; this.hips.add(this.torso); this.torso.add(mk(C));
    // head
    const F = new Geo(); F.add(sph(.145, 14), skin, { p: [0, .1, .015], s: [.92, 1.08, .98] }).add(cone(.08, .1, 6), skin, { p: [0, -.025, .06], r: [Math.PI, 0, 0] });
    F.add(sph(.17, 12), hair, { p: [0, .16, -.035], s: [1, .95, 1.02] }); for (const [x, y, z, rx, rz, l] of [[-.08, .2, .12, .5, .5, .2], [.03, .22, .13, .6, -.2, .2], [.11, .18, .1, .4, -.7, .2], [-.15, .08, .06, .1, .15, .3], [.15, .08, .06, .1, -.15, .3], [0, .3, -.02, -.6, 0, .18], [.09, .28, -.06, -.8, -.5, .2], [-.09, .28, -.06, -.8, .5, .2]]) F.add(cone(.05, l, 5), hair, { p: [x, y, z], r: [Math.PI + rx, 0, rz] });
    F.add(tor(.155, .018, 20), gold, { p: [0, .19, 0], r: [1.45, 0, 0] }); for (const s of [-1, 1]) F.add(cone(.03, .24, 6), [0x2c2350, 0x8d74e6], { p: [s * .15, .29, .02], r: [-.3, 0, -s * .45] }).add(sph(.022, 6), 0x7a3cff, { p: [s * .052, .1, .15] });
    this.head = new T.Group(); this.head.position.y = .7; this.torso.add(this.head); this.head.add(mk(F));
    // ponytail and cape are short chains that lag behind
    this.tail = this.chain(this.head, [0, .2, -.16], 7, .125, i => new Geo().add(sph(.082 - i * .008, 8), hair, { p: [0, -.09, 0], s: [1, 1.7, 1] }), mk);
    this.cape = new Cape(scene, charMat(0xb9a2ff, .35)); this.root.scale.setScalar(1.16);
    // limbs
    const limb = (a, b) => { const x = mk(a), y = mk(b); return [x, y]; };
    const arm = armored => limb(new Geo().add(cyl(.075, .06, .3, 8), armored ? iron : skin, { p: [0, -.15, 0] }).add(sph(.085, 8), armored ? iron : skin), new Geo().add(cyl(.058, .05, .3, 8), skin, { p: [0, -.14, 0] }).add(cyl(.078, .062, .19, 8), armored ? iron : 0x7b2f55, { p: [0, -.17, 0] }).add(tor(.072, .014, 10), gold, { p: [0, -.09, 0], r: [1.57, 0, 0] }).add(sph(.062, 8), armored ? 0x2c2350 : skin, { p: [0, -.32, 0] }));
    const leg = () => limb(new Geo().add(cyl(.105, .08, .46, 9), [0x2a1c44, 0x4b3566], { p: [0, -.23, 0] }), new Geo().add(cyl(.08, .06, .42, 9), iron, { p: [0, -.22, 0] }).add(cyl(.095, .072, .3, 8), [0x2c2350, 0x7a66c4], { p: [0, -.19, .012] }).add(cone(.05, .16, 5), gold, { p: [0, .02, .08], r: [.35, 0, 0] }).add(box(.13, .1, .27), 0x1f1840, { p: [0, -.46, .06] }).add(cone(.065, .12, 5), 0x4b3f86, { p: [0, -.46, .23], r: [1.57, 0, 0] }));
    this.armR = arm(false); this.armL = arm(true); this.legR = leg(); this.legL = leg();
    this.torso.add(...this.armR, ...this.armL); this.body.add(...this.legR, ...this.legL);
    this.sword = new T.Group(); this.torso.add(this.sword); this.setSword(0, 0);
    this.pose = { ...REST }; this.from = null; this.clip = null; this.ph = 0; this.face = 0; this.spin = 0; this.lift = 0; this.tumble = 0; this.b = V(); this.t = V(); this.wide = 0;
    this.eyes = null; this.ghost = 0;
  }
  front(m) { // drawn after the world, with a flat silhouette wherever something hides it
    m.renderOrder = 2; m.children.forEach(c => { c.renderOrder = 2; }); const s = new T.Mesh(m.geometry, this.sil); s.userData.sil = 1; s.renderOrder = 1; m.add(s); return m;
  }
  chain(parent, p, n, len, f, mk) { const out = []; let cur = parent; for (let i = 0; i < n; i++) { const g = new T.Group(); g.position.set(...(i ? [0, -len, 0] : p)); g.add(mk(f(i))); cur.add(g); out.push(g); cur = g; } return out; }
  setSword(base, rarity) { const g = swordGeo(base, rarity); this.sword.clear(); this.sword.add(this.front(part(g.s, this.mat, null))); const e = new T.Mesh(g.g, glowMat()); e.renderOrder = 2; this.sword.add(e); this.edge = EDGE[rarity]; }
  play(name, dur) { this.clip = CLIPS[name]; this.cname = name; this.ct = 0; this.cd = dur; this.from = { ...this.pose, t: 0 }; }
  stop() { this.clip = null; }
  static aim(A, B, a, b, S, H, pole) { // two-bone reach from S to H
    const d = H.clone().sub(S), L = clamp(d.length(), .05, a + b - .002); d.normalize(); const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), q = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), E = S.clone().addScaledVector(d, x).addScaledVector(q, h), W = S.clone().addScaledVector(d, L);
    A.position.copy(S); A.quaternion.setFromUnitVectors(DOWN, E.clone().sub(S).normalize()); B.position.copy(E); B.quaternion.setFromUnitVectors(DOWN, W.sub(E).normalize());
  }
  update(dt, t, spd, run) { // spd 0..1; run = local move direction {x,z}
    const P = this.pose; let tgt;
    if (this.clip) {
      this.ct += dt; const f = clamp(this.ct / this.cd, 0, 1); let A = this.from, B = this.clip[this.clip.length - 1]; for (const k of this.clip) { if (f <= k.t) { B = k; break; } A = k; }
      const u = B.t > A.t ? clamp((f - A.t) / (B.t - A.t), 0, 1) : 1, e = A === this.from ? 1 - (1 - u) ** 2.4 : B === this.clip[1] && this.clip.length > 2 ? u * u * u * .6 + u * u * .4 : 1 - (1 - u) ** 3; for (const k of PK) P[k] = lerp(A[k], B[k], e);
      if (this.ct > this.cd) this.clip = null;
    } else for (const k of PK) { tgt = lerp(REST[k], RUN[k], spd); P[k] = damp(P[k], tgt, 9, dt); }
    this.root.rotation.y = this.face + this.spin; this.ph += dt * (6 + spd * 7.2) * (spd > .05 ? 1 : .0);
    const idle = 1 - spd, br = Math.sin(t * 2.1) * .012 * idle, act = this.clip ? 1 : 0; this.wide = damp(this.wide, act, 12, dt);
    const hy = .98 - P.cr - spd * .04 + Math.abs(Math.sin(this.ph)) * .07 * spd + br - this.wide * .05; this.hips.position.y = hy; this.body.position.y = this.lift;
    this.body.rotation.x = this.tumble; this.body.position.y += .62 - .62 * Math.cos(this.tumble); this.body.position.z = -.62 * Math.sin(this.tumble);
    this.hips.rotation.y = Math.sin(this.ph) * .16 * spd + P.tw * .3; this.torso.rotation.set(P.ln, P.tw * .7 - Math.sin(this.ph) * .22 * spd, 0, 'YXZ'); this.head.rotation.set(-P.ln * .6, -P.tw * .75, 0);
    // blade frame
    const ca = Math.cos(P.a), sa = Math.sin(P.a), cp = Math.cos(P.p), sp = Math.sin(P.p), Y = V(sa * cp, sp, ca * cp), ty = V(ca, 0, -sa), tp = V(-sa * sp, cp, -ca * sp), X = ty.multiplyScalar(Math.cos(P.r)).addScaledVector(tp, Math.sin(P.r)).normalize(), Z = X.clone().cross(Y), m = new T.Matrix4().makeBasis(X, Y, Z);
    this.sword.quaternion.setFromRotationMatrix(m); const rest = clamp(-P.a - 2, 0, .7) / .7 * (P.lh < .5 ? 1 : .4);
    this.sword.position.set(sa * P.rc * cp - rest * .2, .36 + sp * P.rc * .8 - rest * .24, ca * P.rc * cp + .1 + rest * .4);
    const hR = this.sword.position.clone().addScaledVector(Y, -.12), hL2 = this.sword.position.clone().addScaledVector(Y, -.5), sw = Math.sin(this.ph) * .38 * spd, hL = V(.36, .08 + Math.abs(sw) * .25, .1 + sw).lerp(hL2, P.lh);
    Hero.aim(...this.armR, .3, .33, V(-.27, .5, 0), hR, V(-.8, -.6, -.4)); Hero.aim(...this.armL, .3, .33, V(.29, .5, 0), hL, V(.8, -.6, -.4));
    // feet: each swing steps through onto the other leg
    const lead = !this.clip ? 1 : { swing1: -1, swing2: 1.7, slam: 1.7, throw: -1.2, night: .4 }[this.cname] ?? 1; this.st = this.st ?? 1; const was = this.st; this.st = damp(this.st, lead, 15, dt); this.sv = damp(this.sv || 0, dt > 1e-4 ? Math.min(1, Math.abs(this.st - was) / dt / 12) : 0, 25, dt);
    const rx = run?.x || 0, rz = run?.z ?? 1; for (const [L, s] of [[this.legL, 1], [this.legR, -1]]) {
      const ph = this.ph + (s > 0 ? 0 : Math.PI), st = Math.sin(ph) * .5 * spd, up = Math.max(0, Math.cos(ph)) * .3 * spd, w = .12 + this.wide * .1 * (1 - spd * .5), air = clamp(this.lift, 0, 1);
      const foot = V(s * w + rx * st, .5 - .0 + up + .0, rz * st + s * (.07 + this.wide * .2) * this.st * (1 - spd)); foot.y = .06 + up + (s * lead > 0 ? this.sv * .2 : 0) + air * .25 * (s > 0 ? 1.5 : .4); Hero.aim(...L, .46, .47, V(s * .1, hy - .05, 0), foot, V(s * .15, 0, 1));
    }
    
    this.tail.forEach((g, i) => { g.rotation.x = damp(g.rotation.x, i ? spd * .12 + Math.sin(t * 6 - i) * .06 * (1 + spd) : .35 + spd * .9 - P.ln * .4, 8, dt); g.rotation.z = Math.sin(t * 3.2 - i * .8) * .08; });
    this.root.updateMatrixWorld(true); this.cape.update(dt, this.torso, this.root, spd * 5); this.b.set(0, .45, 0).applyMatrix4(this.sword.matrixWorld); this.t.set(0, 2.2, 0).applyMatrix4(this.sword.matrixWorld);
  }
}

/* ---------- creatures of light: porcelain, gold leaf, something burning inside ---------- */
const PORC = [0xe9ddf2, 0xffffff], GOLD = [0xc98f2e, 0xffe08a], HOT = 0xffb43a, ROBE = [0xf6b9a8, 0xfff3e2], cache = {};
const memo = (k, f) => cache[k] || (cache[k] = (() => { const r = f(); for (const q of Object.values(r)) { const g = q.build(); g.userData.keep = 1; r[Object.keys(r).find(n => r[n] === q)] = g; } return r; })());
const feather = (g, s, n, len, col = PORC) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); g.add(sph(.5, 8), i % 3 === 2 ? [0xffd9a0, 0xfff4da] : col, { p: [s * (.1 + u * len * .55), .12 + u * len * .28 - (1 - u) * .05, -.04 - i * .012], s: [len * .16, len * (.55 + Math.sin(u * 2.6) * .4), .05], r: [0, 0, -s * (.35 + u * 1.15)] }); } return g; };
const face = (g, y, z, s, gold = 1) => { g.add(sph(.2 * s, 14), PORC, { p: [0, y, z], s: [.88, 1.12, .8] }); for (const q of [-1, 1]) { g.add(box(.075 * s, .014 * s, .03 * s), 0x5a2a20, { p: [q * .075 * s, y + .01 * s, z + .15 * s], r: [0, q * .35, q * -.15] }); if (gold) g.add(box(.012 * s, .12 * s, .02 * s), 0xe9a93a, { p: [q * .085 * s, y - .06 * s, z + .148 * s], r: [0, q * .4, 0] }); } g.add(box(.05 * s, .014 * s, .03 * s), 0xd8576a, { p: [0, y - .115 * s, z + .15 * s] }); return g; };

export function foeModel(kind) {
  const mat = charMat(0xffe2a8, .45), ol = outlineMat(0x7a3d22, kind === 'boss' ? .022 : .026), glow = glowMat(), root = new T.Group(), body = new T.Group(); root.add(body);
  const add = (g, parent = body, o = ol) => { const m = part(g, mat, o); parent.add(m); return m; }, lit = (g, parent = body) => { const m = new T.Mesh(g, glow); parent.add(m); return m; };
  root.rotation.order = 'YXZ'; const M = { root, body, mat, kind, atk: 0, h: 1.6 };
  if (kind === 'wisp') {
    const g = memo(kind, () => { const b = new Geo(), l = new Geo(), r = new Geo(); l.add(sph(.2, 12), [HOT, 0xfff3c4]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.add(sph(.3, 8), [0xffd3b0, 0xffffff], { p: [Math.sin(a) * .22, -.08, Math.cos(a) * .22], s: [.55, 1, .22], r: [Math.cos(a) * .7, a, -Math.sin(a) * .0] }); } l.add(sph(.07, 8), 0x7a1f1f, { p: [0, .03, .17], s: [.6, 1.3, .6] }); r.add(tor(.42, .03, 24), GOLD, { r: [1.57, 0, 0] }); return { b, l, r }; });
    add(g.b); lit(g.l); const r = add(g.r, body, null); M.h = 1.3; M.update = (t, dt) => { body.position.y = .85 + Math.sin(t * 4) * .12; r.rotation.set(Math.sin(t * 2) * .5, t * 2, .3); body.scale.setScalar(1 + M.atk * .7); };
  } else if (kind === 'choir') {
    const g = memo(kind, () => { const b = new Geo(), w = new Geo(), w2 = new Geo(), l = new Geo(); face(b, .62, .06, 1.25); b.add(sph(.25, 12), [0xffcf6a, 0xfff0b8], { p: [0, .7, -.05], s: [1, .95, .95] }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; b.add(sph(.1, 7), 0xffe08a, { p: [Math.sin(a) * .21, .76 + Math.cos(a * 2) * .04, Math.cos(a) * .2 - .08] }); } b.add(cone(.3, .75, 10), ROBE, { p: [0, .08, 0] }).add(tor(.2, .03, 16), GOLD, { p: [0, .32, 0], r: [1.57, 0, 0] }); for (const s of [-1, 1]) b.add(sph(.08, 8), PORC, { p: [s * .17, .18, .24] }).add(cyl(.05, .07, .3, 6), ROBE, { p: [s * .21, .24, .12], r: [-1, 0, s * .3] }); b.add(box(.36, .26, .05), [0xffffff, 0xfff3d0], { p: [0, .15, .34], r: [-.6, 0, 0] }); feather(w, 1, 5, .85); feather(w2, -1, 5, .85); l.add(tor(.24, .03, 24), 0xffc53d, { p: [0, 1.06, -.05], r: [1.4, 0, 0] }); return { b, w, w2, l }; });
    add(g.b); lit(g.l); const a = add(g.w), b = add(g.w2); a.position.set(.1, .3, -.18); b.position.set(-.1, .3, -.18); M.h = 2.1; M.update = t => { body.position.y = .75 + Math.sin(t * 2.6) * .1; const f = Math.sin(t * 13) * .5; a.rotation.y = f; b.rotation.y = -f; body.rotation.x = -M.atk * .35; };
  } else if (kind === 'votary') {
    const g = memo(kind, () => { const b = new Geo(), arm = new Geo(), l = new Geo(); b.add(cone(.62, 1.35, 12), ROBE, { p: [0, .72, 0] }).add(cyl(.3, .24, .5, 12), GOLD, { p: [0, 1.38, 0], s: [1, 1, .8] }).add(sph(.3, 12), PORC, { p: [0, 1.55, 0], s: [1.15, .7, .85] }).add(box(.26, 1.15, .05), [0xe05a5a, 0xf7a08a], { p: [0, .75, .43], r: [-.36, 0, 0] }); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.add(sph(.24 - i * .03, 10), i ? PORC : GOLD, { p: [s * (.42 + i * .04), 1.62 - i * .1, 0], s: [1, .62, 1.05], r: [0, 0, -s * .4] }); face(b, 1.95, .03, 1.1); b.add(sph(.235, 12), GOLD, { p: [0, 2, -.05], s: [1, 1.08, 1] }); for (let i = -3; i < 4; i++) b.add(cone(.035, .42, 5), GOLD, { p: [Math.sin(i * .38) * .32, 2.05 + Math.cos(i * .38) * .33, -.1], r: [0, 0, -i * .38] }); arm.add(cyl(.085, .07, .62, 8), PORC, { p: [.0, -.05, .3], r: [1.4, 0, 0] }).add(cyl(.035, .035, 2.5, 6), GOLD, { p: [0, -.05, .85], r: [1.57, 0, 0] }).add(cone(.17, .62, 4), [0xffd98a, 0xffffff], { p: [0, -.05, 2.3], r: [1.57, 0, 0], s: [1, 1, .4] }).add(tor(.2, .035, 16), GOLD, { p: [0, -.05, 1.95] }); l.add(ico(.09, 0), HOT, { p: [0, 1.5, .27] }); return { b, arm, l }; });
    add(g.b); lit(g.l); const a = add(g.arm); a.position.set(-.45, 1.5, 0); M.h = 2.6; M.update = (t, dt, mv) => { body.position.y = .08 + Math.sin(t * 2) * .04; body.rotation.x = mv * .13; const w = M.atk; a.rotation.y = w < 1 ? -w * 1.5 : 1.5; a.rotation.x = w < 1 ? -.25 * w : .1; body.rotation.y = w < 1 ? -w * .5 : .5; };
  } else if (kind === 'hart') {
    const g = memo(kind, () => { const b = new Geo(), leg = new Geo(), l = new Geo(), h = new Geo(); b.add(sph(.45, 14), PORC, { p: [0, 1.2, 0], s: [.82, .88, 1.75] }).add(sph(.42, 12), [0xffe9d2, 0xffffff], { p: [0, 1.32, .55], s: [.85, 1.05, .9] }).add(sph(.2, 8), 0xffffff, { p: [0, 1.4, -.8], s: [.7, 1.2, .9] }); for (let i = 0; i < 4; i++) b.add(tor(.4, .02, 20), GOLD, { p: [0, 1.22, -.42 + i * .25], s: [.86, .95, 1] }); b.add(cyl(.17, .3, .85, 10), PORC, { p: [0, 1.75, .85], r: [.55, 0, 0] }); h.add(sph(.2, 12), PORC, { p: [0, 0, .06], s: [.8, .9, 1.25] }).add(cyl(.08, .13, .32, 8), PORC, { p: [0, -.06, .32], r: [1.4, 0, 0] }); for (const s of [-1, 1]) { h.add(cone(.06, .26, 5), PORC, { p: [s * .22, .1, -.05], r: [0, 0, -s * 1.2] }).add(sph(.035, 6), 0xd8313e, { p: [s * .145, .04, .17] }); const an = (x0, y0, x1, y1, z0, z1, r) => { const A = V(x0 * s, y0, z0), B = V(x1 * s, y1, z1), d = B.clone().sub(A), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())), c = A.add(B).multiplyScalar(.5); h.add(cyl(r * .6, r, d.length() * 1.06, 6), GOLD, { p: [c.x, c.y, c.z], r: [e.x, e.y, e.z] }); }; an(.08, .12, .3, .5, 0, -.12, .04); an(.3, .5, .42, .95, -.12, -.05, .035); an(.42, .95, .3, 1.25, -.05, .1, .028); an(.3, .5, .12, .82, -.12, .05, .026); an(.38, .75, .68, 1.02, -.08, -.02, .026); an(.41, .92, .66, 1.3, -.05, -.1, .022); l.add(sph(.05, 6), 0xffd35c, { p: [s * .3, 1.27, .1] }).add(sph(.045, 6), 0xffd35c, { p: [s * .68, 1.04, -.02] }).add(sph(.045, 6), 0xffd35c, { p: [s * .66, 1.32, -.1] }); } l.add(tor(.55, .025, 28), 0xffc53d, { p: [0, .75, -.25], r: [.25, 0, 0] }); leg.add(cyl(.09, .055, .85, 7), PORC, { p: [0, -.42, 0] }).add(cyl(.05, .07, .16, 7), GOLD, { p: [0, -.88, 0] }); return { b, leg, h, l }; });
    add(g.b); const h = new T.Group(); h.position.set(0, 2.12, 1.08); body.add(h); add(g.h, h); lit(g.l, h); const L = [[-.22, .55], [.22, .55], [-.22, -.55], [.22, -.55]].map(([x, z]) => { const q = add(g.leg); q.position.set(x, .97, z); return q; }); M.h = 3; let ph = 0; M.update = (t, dt, mv) => { ph += dt * (4 + mv * 8); L.forEach((q, i) => { q.rotation.x = Math.sin(ph + (i % 3 ? Math.PI : 0)) * .55 * mv; }); body.position.y = Math.abs(Math.sin(ph)) * .12 * mv; h.rotation.x = .1 + M.atk * .95 + Math.sin(t * 1.4) * .06; body.rotation.x = M.atk * .1; };
  } else if (kind === 'candle') {
    const g = memo(kind, () => { const b = new Geo(), l = new Geo(); b.add(cone(.66, 1.9, 14), [0xf0a7b4, 0xfff0ea], { p: [0, .98, 0] }).add(sph(.3, 12), [0xf7d3cf, 0xffffff], { p: [0, 1.85, 0], s: [1.1, .75, .85] }); face(b, 2.22, .06, 1.15); b.add(cone(.36, .95, 12, true), [0xffffff, 0xffe3dc], { p: [0, 2.28, -.1] }); for (let i = -2; i < 3; i++) { const x = i * .24, y = 2.86 - Math.abs(i) * .1; b.add(cyl(.05, .06, .26, 8), [0xffe9d8, 0xffffff], { p: [x, y, -.05] }).add(cyl(.085, .05, .06, 8), GOLD, { p: [x, y - .15, -.05] }); l.add(cone(.05, .19, 6), 0xff9b2e, { p: [x, y + .23, -.05] }).add(sph(.045, 6), 0xfff0b0, { p: [x, y + .16, -.05] }); } b.add(tor(.5, .03, 20, Math.PI), GOLD, { p: [0, 2.72, -.05], r: [0, 0, Math.PI] , s: [1, .5, 1] }); for (const s of [-1, 1]) b.add(cyl(.07, .12, .7, 8), [0xf7c5c5, 0xffffff], { p: [s * .36, 1.62, .25], r: [-1.1, 0, -s * .35] }); b.add(sph(.13, 10), GOLD, { p: [0, 1.5, .56] }); l.add(sph(.14, 10), 0xffc24a, { p: [0, 1.64, .58] }); return { b, l }; });
    add(g.b); const f = lit(g.l); M.h = 3.2; M.update = (t, dt, mv) => { body.position.y = .1 + Math.sin(t * 1.7) * .05; body.rotation.x = mv * .1 - M.atk * .2; f.scale.y = 1 + Math.sin(t * 17) * .012; };
  } else {
    // Aurelienne: six wings, a bell of robes, a mask that will not survive the fight
    const b = new Geo(), l = new Geo(), mk = new Geo(), mk2 = new Geo(), eye = new Geo(), H1 = new Geo(), H2 = new Geo(), arm = s => { const g = new Geo(); g.add(cyl(.1, .15, .9, 9), PORC, { p: [s * .25, -.35, .15], r: [-.5, 0, s * .5] }).add(cyl(.09, .1, .8, 9), PORC, { p: [s * .42, -.6, .65], r: [-1.35, 0, -s * .1] }).add(tor(.13, .035, 14), GOLD, { p: [s * .42, -.6, .5] }); for (let i = 0; i < 4; i++) g.add(cone(.035, .3, 5), PORC, { p: [s * (.34 + i * .05), -.58, 1.16], r: [1.57, 0, 0] }); return g; };
    const prof = [[.02, 0], [1.55, .0], [1.4, .35], [1.05, 1], [.7, 1.8], [.42, 2.55], [.5, 3], [.44, 3.3], [.14, 3.5], [.12, 3.75]].map(p => new T.Vector2(...p)); b.add(new T.LatheGeometry(prof, 28), [0xf2a594, 0xffffff]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.add(cone(.3, .9, 5), i % 2 ? [0xffd9a0, 0xfff4da] : [0xf08e86, 0xffd9c8], { p: [Math.sin(a) * 1.32, .1, Math.cos(a) * 1.32], r: [Math.PI, a, 0], s: [1, 1, .35] }); } b.add(tor(.5, .06, 24), GOLD, { p: [0, 2.6, 0], r: [1.57, 0, 0] }).add(tor(.95, .04, 30), GOLD, { p: [0, 1.25, 0], r: [1.57, 0, 0] }).add(box(.34, 2.1, .06), GOLD, { p: [0, 1.55, .82], r: [-.36, 0, 0] });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; b.add(cyl(.04, .1, 1.5, 6), [0xffc95c, 0xfff0b8], { p: [Math.sin(a) * .25, 3.6, Math.cos(a) * .15 - .2], r: [Math.cos(a) * -.3 + .12, 0, -Math.sin(a) * .35] }); } b.add(sph(.36, 14), [0xffc95c, 0xfff0b8], { p: [0, 4.12, -.1] });
    l.add(ico(.2, 1), HOT, { p: [0, 2.95, .4] });
    const half = (g, s) => { const h = new T.SphereGeometry(.34, 14, 14, s > 0 ? -Math.PI / 2 + Math.PI / 2 : Math.PI / 2 + Math.PI / 2, Math.PI / 2); g.add(new T.SphereGeometry(.34, 12, 14, s > 0 ? Math.PI / 2 : 0, Math.PI / 2), PORC, { s: [.86, 1.16, .9] }); h.dispose(); g.add(box(.13, .022, .04), 0x5a2a20, { p: [s * .13, .03, .28], r: [0, s * .4, -s * .15] }).add(box(.02, .22, .03), 0xe9a93a, { p: [s * .15, -.12, .26], r: [0, s * .4, 0] }).add(box(.045, .022, .04), 0xd8576a, { p: [s * .022, -.2, .285] }); }; half(mk, 1); half(mk2, -1);
    eye.add(sph(.3, 16), [0xff7a1f, 0xffe38a]).add(sph(.13, 12), 0x3a0712, { p: [0, 0, .24], s: [.45, 1.5, .5] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; eye.add(cone(.06, i % 2 ? .35 : .55, 4), 0xffd35c, { p: [Math.sin(a) * .42, Math.cos(a) * .42, -.02], r: [0, 0, -a] }); }
    H1.add(tor(1.05, .05, 40), 0xffc53d); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; H1.add(cone(.05, i % 2 ? .35 : .6, 4), 0xffdd7a, { p: [Math.sin(a) * 1.28, Math.cos(a) * 1.28, 0], r: [0, 0, -a] }); } H2.add(tor(.72, .035, 36), 0xfff0b0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; H2.add(ico(.08, 0), 0xffffff, { p: [Math.sin(a) * .72, Math.cos(a) * .72, 0] }); }
    add(b.build()); lit(l.build()); const mR = add(mk.build()), mL = add(mk2.build()), E = lit(eye.build()), h1 = lit(H1.build()), h2 = lit(H2.build()); for (const q of [mR, mL, E]) q.position.set(0, 4.08, .1); E.visible = false; E.scale.setScalar(.9); h1.position.set(0, 4.3, -.55); h2.position.set(0, 4.3, -.5);
    const aL = add(arm(1).build()), aR = add(arm(-1).build()); aL.position.set(.42, 3.2, .1); aR.position.set(-.42, 3.2, .1);
    const W = []; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const g = feather(new Geo(), s, 9, [2.7, 3.5, 2.5][i]), q = add(g.build()); q.position.set(s * .2, [2.2, 2.75, 3.1][i], -.4 - i * .06); q.userData = { s, i }; W.push(q); }
    M.h = 6; M.eye = E; M.broken = 0; M.arms = 0; M.update = (t, dt, mv) => { body.position.y = .35 + Math.sin(t * 1.3) * .15; h1.rotation.z = t * .35; h2.rotation.z = -t * .6; body.rotation.x = mv * .06; const k = M.atk; for (const q of W) { const { s, i } = q.userData; q.rotation.z = s * ([-.75, -.1, .62][i] + Math.sin(t * 1.6 + i) * .07 + k * .22); q.rotation.y = -s * (.25 + Math.sin(t * 1.6 - i * .5) * .14 - k * .35); } aL.rotation.x = aR.rotation.x = -k * 1.5; aL.rotation.z = k * .5; aR.rotation.z = -k * .5; if (M.broken) { M.broken = Math.min(1, M.broken + dt * 1.6); const u = M.broken; mR.position.x = u * 1.6; mL.position.x = -u * 1.6; mR.position.y = mL.position.y = 4.08 + u * .7 - u * u * 5; mR.rotation.z = -u * 3; mL.rotation.z = u * 3; if (u >= 1) mR.visible = mL.visible = false; E.visible = true; E.scale.setScalar(.95 + Math.sin(t * 6) * .07); } };
  }
  M.free = () => { root.removeFromParent(); mat.dispose(); ol.dispose(); glow.dispose(); if (kind === 'boss') root.traverse(m => m.geometry && m.geometry.dispose()); };
  return M;
}

/* ---------- shattering: the same model, cut into pieces that remember where they belonged ---------- */
const broken = {};
export function shatterGeo(kind) {
  if (broken[kind]) return broken[kind];
  const m = foeModel(kind); m.update(0, 0, 0); m.root.updateMatrixWorld(true); const P = [], N = [], C = [], v = V(), n3 = new T.Matrix3();
  m.root.traverse(o => { if (!o.isMesh || o.material.side === T.BackSide || !o.visible) return; const g = o.geometry.attributes, k = o.material.isMeshBasicMaterial ? 2 : 1; n3.getNormalMatrix(o.matrixWorld); for (let i = 0; i < g.position.count; i++) { v.fromBufferAttribute(g.position, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(g.normal, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); C.push(g.color.getX(i) * k, g.color.getY(i) * k, g.color.getZ(i) * k); } });
  const tri = P.length / 9, cen = i => [0, 1, 2].map(a => (P[i * 9 + a] + P[i * 9 + 3 + a] + P[i * 9 + 6 + a]) / 3), n = { wisp: 7, boss: 60 }[kind] || 22, S = []; for (let i = 0; i < n; i++) S.push(cen(Math.random() * tri | 0));
  const own = [], sum = S.map(() => [0, 0, 0, 0]); for (let i = 0; i < tri; i++) { const c = cen(i); let b = 0, bd = 1e9; S.forEach((s, j) => { const d = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2; if (d < bd) { bd = d; b = j; } }); own.push(b); const q = sum[b]; q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; q[3]++; }
  const R = S.map(() => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]), ctr = [], rnd = []; for (let i = 0; i < tri; i++) { const q = sum[own[i]]; for (let k = 0; k < 3; k++) { ctr.push(q[0] / q[3], q[1] / q[3], q[2] / q[3]); rnd.push(...R[own[i]]); } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['ctr', ctr, 3], ['rnd', rnd, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); g.userData.keep = 1; m.free(); return broken[kind] = g;
}

/* ---------- a cape that is actually cloth ---------- */
export class Cape {
  constructor(scene, mat) {
    const W = this.W = 7, H = this.H = 9, n = W * H; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.acc = 0; this.t = 0;
    const g = this.g = new T.BufferGeometry(), col = [], ix = [], c = new T.Color(), a = new T.Color(0x2c1470), b = new T.Color(0x7b3fe0), au = new T.Color(0xffd98a); g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { c.copy(a).lerp(b, (j / (H - 1)) ** 1.5); if (i === 0 || i === W - 1 || j === H - 1) c.copy(au); col.push(c.r, c.g, c.b); if (i < W - 1 && j < H - 1) { const k = j * W + i; ix.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); this.m = new T.Mesh(g, mat); this.m.castShadow = true; this.m.frustumCulled = false; this.m.renderOrder = 2; scene.add(this.m); this.a = V(); this.len = 1.32;
  }
  update(dt, torso, root, wind) {
    const { W, H, p, v, o, a } = this, s = root.scale.x, len = this.len * s / (H - 1), pin = []; for (let i = 0; i < W; i++) { const u = i / (W - 1) - .5; a.set(.05 + u * .5, .57 - Math.abs(u) * .06, -.15 - (1 - Math.abs(u) * 2) * .05).applyMatrix4(torso.matrixWorld); pin.push(a.x, a.y, a.z); }
    if (!this.on || Math.hypot(pin[0] - p[0], pin[2] - p[2]) > 1.6) { this.on = true; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; p[k] = pin[i * 3]; p[k + 1] = pin[i * 3 + 1] - j * len; p[k + 2] = pin[i * 3 + 2]; v[k] = v[k + 1] = v[k + 2] = 0; } }
    this.acc = Math.min(.05, this.acc + dt); const h = 1 / 100, f = root.rotation.y, bx = -Math.sin(f), bz = -Math.cos(f), X = root.position.x, Z = root.position.z, y0 = root.position.y;
    while (this.acc >= h) {
      this.acc -= h; this.t += h; o.set(p); const t = this.t;
      for (let k = W * 3, i = W; k < p.length; k += 3, i++) { const j = i / W | 0, w = Math.sin(t * 3.1 + i * .7) * .5 + Math.sin(t * 7.3 + j) * .5; v[k] += (bx * (1.6 + wind) + w * 2.2 + 1.2) * h; v[k + 1] += (-13 + w) * h; v[k + 2] += (bz * (1.6 + wind) + w * 1.4) * h; const d = .982; v[k] *= d; v[k + 1] *= d; v[k + 2] *= d; p[k] += v[k] * h; p[k + 1] += v[k + 1] * h; p[k + 2] += v[k + 2] * h; }
      for (let q = 0; q < 5; q++) {
        for (let i = 0; i < W * 3; i++) p[i] = pin[i];
        const tie = (A, B, L, sA) => { const dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, e = (d - L) / d; const wa = sA ? 0 : .5, wb = sA ? 1 : .5; p[A] += dx * e * wa; p[A + 1] += dy * e * wa; p[A + 2] += dz * e * wa; p[B] -= dx * e * wb; p[B + 1] -= dy * e * wb; p[B + 2] -= dz * e * wb; };
        for (let j = 0; j < H; j++) { const wd = (.5 + j * .058) * s / (W - 1); for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; if (j) tie(k - W * 3, k, len, j === 1); if (j && i) tie(k - 3, k, wd); } }
        for (let k = W * 3; k < p.length; k += 3) { const dx = p[k] - X, dz = p[k + 2] - Z, d = Math.hypot(dx, dz), y = p[k + 1] - y0, r = (y > 1.5 ? .12 : y > .5 ? .25 : .19) * s; if (d < r && y < 1.75 * s) { const l = d || 1; p[k] = X + dx / l * r; p[k + 2] = Z + dz / l * r; } if (p[k + 1] < .05) p[k + 1] = .05; const fw = -(dx * bx + dz * bz) + .12 * s; if (fw > 0) { p[k] += bx * fw * .3; p[k + 2] += bz * fw * .3; } }
      }
      for (let k = 0; k < p.length; k++) { v[k] = (p[k] - o[k]) / h; if (v[k] > 26) v[k] = 26; else if (v[k] < -26) v[k] = -26; }
    }
    for (let i = 0; i < W * 3; i++) p[i] = pin[i]; this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
}
