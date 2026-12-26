// The Gleaner, after concept-art/bosses/roster/02_painted_orchards/turnarounds/turnaround_07_the_gleaner.jpg: a tall figure of cracked porcelain
// with a basket for a head, a fire of fruit in it, another basket on his back, and a scythe. What he stands like is from the painting, 07_the_gleaner.jpg.
// The fight says what he does through M.court (js/shelfcues.js): enter, scatter, gather, thorn, honey, frost, miss, empty, reap, return, furrow, spill,
// death. What strikes in one of them does so at progress HIT. Anything else, and he stands or walks as he is moved.
//   M.heap     how full the basket on his back is, 0 to 1. Left alone he keeps count himself: scatter, spill and empty turn it out, each of the three
//              releases puts a third back, and it fills by itself while he is not gathering
//   M.fruit    'thorn', 'honey' or 'frost': what he picks up at the end of a gather, if the fight knows it by then. The releases know their own
//   M.at       places on him to throw things from, Object3Ds: heap (over the basket on his back), lamp (the middle of his head), palm (in his left
//              hand), tip (the point of the scythe). Read them with getWorldPosition
//   M.floor    how high the floor is
import { REST, hostModel } from './host.js';
import { V, glide, smooth, spring } from './limbs.js';
import { T, GLOW, angDiff, clamp, damp } from './gfx.js';
import { Channels, HIT, Loose, Player, pitched, rest as still, toward } from './shelfcues.js';
import { shapeOf } from './locals.js';
import { rigOf } from './localrig.js';
import { sheet } from './painted.js';

const { sin, cos, max, min, abs } = Math;
const SKIN = 'art/boss/gleaner.webp';
export const painted = () => sheet(SKIN);

// Lays his turnaround on: paint and paint2 say where each point lies in it, seen from the front, the side and the back (tools/locals.mjs).
// What is gold there is gold to the light, but not wicker, rope and leather, which are only brown; cloth is torn where the sheet is empty.
// The fruit in his head is a picture of itself, and burns by uHeat
function dress(mat, glow) {
  const art = { value: sheet.now(SKIN) }, heat = { value: 1 }, tint = { value: new T.Vector4(1, 1, 1, 0) }, gone = { value: 0 }, base = mat.onBeforeCompile;
  mat.userData.u.uRim.value.multiplyScalar(0.3);
  mat.onBeforeCompile = (s) => {
    base(s);
    Object.assign(s.uniforms, { uArt: art, uGone: gone });
    s.vertexShader = 'attribute vec4 paint, paint2; varying vec4 vArt, vArt2; varying vec3 vFace;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt=paint; vArt2=paint2; vFace=normal;');
    s.fragmentShader =
      'varying vec4 vArt, vArt2; varying vec3 vFace; uniform sampler2D uArt; uniform float uGone;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float gilt=0., dull=0., deep=0.; bool matte=false; vec3 skin;
          { vec3 n=normalize(vFace), w=abs(n); w*=w*w; w+=1e-4; float k=w.x/(w.x+w.z);
            vec4 F=texture2D(uArt,n.z>0.?vArt.xy:vArt2.xy), S=texture2D(uArt,vArt.zw); bool torn=vArt2.z<.85; if(torn){ float a=S.a*w.x, b=F.a*w.z; k=a/(a+b+1e-5); float sd=w.x/(w.x+w.z); if(max(F.a*step(k,.75),S.a*step(.25,k))<.5||(sd>.8&&S.a<.5)||(sd<.2&&F.a<.5)) discard; }
            skin=mix(F,S,k).rgb; deep=dot(skin,vec3(.3,.59,.11));
            gilt=max(smoothstep(.5,.74,(skin.r-skin.b)/max(skin.r,.001))*smoothstep(.04,.14,deep)*smoothstep(.36,.48,skin.g/max(skin.r,.001)),vArt2.w); dull=torn?1.:1.-smoothstep(.02,.12,deep);
            matte=vArt2.w>.05&&vArt2.w<.15; bool raw=vArt2.w>.15&&vArt2.w<.25; if(torn||matte||raw) gilt=0.; if(gilt>.5) skin*=vec3(.95,1.03,1.12); skin=mix(vec3(deep),skin,torn?1.:matte?.74:raw?1.:mix(.82,1.,gilt)); if(torn) skin*=vec3(1.06,1.18,1.38); skin*=1.-uGone*.55; diffuseColor.rgb=skin; }
          #include <roughnessmap_fragment>`,
        )
        // the painter's own cracks and folds, felt by the light
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          { vec2 d=vec2(dFdx(deep),dFdy(deep)); vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1);
            vec3 g=sign(det)*(d.x*r1+d.y*r2)*.022*(1.-.7*gilt); normal=normalize(max(abs(det),1e-9)*normal-g/max(1.,length(g)/(abs(det)*.7+1e-9))); }`,
        )
        .replace(
          '#include <lights_physical_fragment>',
          `diffuseColor.rgb=skin*mix(1.14,1.55,gilt); metalnessFactor=mix(.04,.66,gilt)*(1.-dull); roughnessFactor=mix(mix(.52,.36,gilt),.88,dull)+.1*gP;
          #include <lights_physical_fragment>`,
        )
        .replace('#include <opaque_fragment>', 'outgoingLight+=matte?skin*.1:skin*skin*.2*(1.-gilt);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'gleaner';
  glow.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uArt: art, uHeat: heat, uTint: tint });
    s.vertexShader = 'attribute vec4 paint; varying vec2 vArt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt=paint.xy;');
    s.fragmentShader = 'varying vec2 vArt; uniform sampler2D uArt; uniform float uHeat; uniform vec4 uTint;\n' + s.fragmentShader.replace('#include <color_fragment>', '{ vec3 c=texture2D(uArt,vArt).rgb; c=mix(c,uTint.rgb*(.25+1.1*dot(c,vec3(.3,.59,.11))),uTint.a); diffuseColor.rgb=c*(.12+uHeat*(.4+.6*dot(c,vec3(.4,.5,.1)))); }');
  };
  glow.customProgramCacheKey = () => 'gleaner-fire';
  return { heat, gone, tint };
}

/* ---------- how he stands ----------
   What a pose may say besides what a host's does (REST in js/host.js): tip, roll, up, out: the whole of him tipped forward, tipped to his left, raised,
   moved forward. leg: 1, and his feet go where l* and r* say (across, over the floor, forward, pitch). turn, cock: his head, to his left and over his
   shoulder. quake: how he shakes. slip: how far down the shaft of the scythe his hands are. lid: his lid lifted. fire: how much brighter, or less, he
   burns. toss: the basket on his back thrown up, and its fruit with it */
const MORE = { tip: 0, roll: 0, up: 0, out: 0, quake: 0, leg: 0, lx: 0.22, ly: 0, lz: 0, lp: 0, rx: -0.22, ry: 0, rz: 0, rp: 0, turn: 0, cock: 0, slip: 0, lid: 0, fire: 0, toss: 0 };
const pose = (o, from = { ...REST, ...MORE }) => ({ ...from, ...o });
const HUES = { thorn: [1, 0.36, 0.5], honey: [1, 0.72, 0.2], frost: [0.36, 0.8, 1] };

const [K1, K2] = (() => {
  const { PI } = Math, DOWN = PI / 2, // which way the long blade looks, when the shaft is level
    // across him, the blade low before his right foot
    rest = pose({ px: -0.46, py: -0.02, pz: 0.52, a: -1.05, p: 0.3, r: DOWN, lh: 1, lo: -0.72, fx: 0.4, fy: -0.2, fz: 0.3, tw: -0.12, ln: 0.26, cr: 0.09, st: 0.2, hd: -0.02 }),
    walk = pose({ ln: 0.42, cr: 0.12, py: 0.02, p: 0.36, tw: -0.06 }, rest),
    P = (o) => pose(o, rest),
    // the staff of it on the floor, and he behind it
    lean = P({ px: -0.24, py: 0.2, pz: 0.62, a: 0, p: 1.52, r: 0.5, lo: -0.4, tw: 0 }),
    // his left hand free, the scythe trailing from his right
    trail = { lh: 0, px: -0.62, py: -0.04, pz: 0.02, a: -2.5, p: 0.12, r: DOWN, slip: 0.2 },
    knees = { cr: 0.6, leg: 1, lx: 0.22, lz: 0.26, rx: -0.22, ry: 0.05, rz: -0.52, rp: 1.1, st: 0.34 },
    /* the fruit goes in under his lid, and then he burns with it: held up, let fall in, and shut */
    fed = P({ ...trail, fx: 0.3, fy: 1.02, fz: 0.34, ln: -0.02, tw: 0.16, cr: 0.03, hd: 0.1, lid: 0.95, fire: -0.35, turn: 0.1 }),
    fedFrom = [[0.17, P({ ...trail, fx: 0.42, fy: 0.72, fz: 0.42, ln: 0.12, cr: 0.08, hd: 0.06, lid: 0.7, fire: -0.35 })], [0.27, fed], [0.33, pose({ lid: 0, fire: 1.6, fy: 0.86, fz: 0.4, hd: -0.05 }, fed), 'fall']],
    gather = { busy: 0, w: 15, keys: [
      [0.14, P({ ...trail, ln: 0.56, cr: 0.12, fx: 0.4, fy: 0.06, fz: 0.56, hd: -0.12, tw: 0.24 }), 'land'],
      [0.62, P({ ...trail, ln: 0.6, cr: 0.1, fx: 0.4, fy: -0.06, fz: 0.62, hd: -0.14, tw: 0.3 })],
      // down, and up with it in one
      [0.9, P({ ...trail, ln: 0.98, cr: 0.42, hz: -0.08, st: 0.42, fx: 0.32, fy: -0.42, fz: 0.62, hd: 0.3, tw: 0.42 })], [1, P({ ...trail, ln: 0.8, cr: 0.36, st: 0.4, fx: 0.34, fy: -0.16, fz: 0.62, hd: 0.2, tw: 0.36 })],
    ] },
    /* the reaping: both hands far down the shaft, so that the blade is a long way off */
    long = { slip: -0.62, lo: -0.46, st: 0.42 },
    reapBack = P({ ...long, px: -0.52, py: 0.14, pz: -0.02, a: -2.35, p: 0.1, r: PI, tw: -0.85, ln: 0.12, sd: -0.08, cr: 0.2, hz: -0.14, hd: 0.02 }),
    backBack = P({ ...long, px: 0.12, py: 0.14, pz: 0.44, a: 2.25, p: 0.08, r: 0, lo: 0.4, slip: -0.62, tw: 0.85, ln: 0.14, sd: 0.08, cr: 0.2, hz: -0.12, hd: 0.02 }),
    hoist = P({ px: -0.14, py: 0.84, pz: 0.2, a: 0, p: 2.1, r: DOWN, lo: -0.34, slip: -0.3, tw: -0.1, ln: -0.26, cr: -0.01, hz: -0.14, st: 0.3, hd: 0.06, fire: 0.5 }),
    drive = P({ px: -0.08, py: -0.16, pz: 0.72, a: 0, p: -0.12, r: DOWN, lo: -0.42, slip: -0.3, tw: 0.05, ln: 0.72, cr: 0.36, hz: 0.2, st: 0.46, hd: -0.2, fire: 1.4 }),
    // on both knees, his hands empty, his head in what is left of his shoulders
    sunk = P({ ...knees, ln: 0.62, hd: 0.5, lh: 0, fx: 0.36, fy: -0.42, fz: 0.42, px: -0.36, py: -0.42, pz: 0.42, a: 0, p: 0.2, tw: 0, fire: -0.8 }),
    cues = {
      // he has been waiting, bent over the staff of it, and the light comes on in him
      enter: { snap: 1, w: 22, keys: [
        [0, pose({ ln: 0.66, cr: 0.3, hd: 0.55, fire: -0.95, turn: 0.2, st: 0.24 }, lean)], [0.24, pose({ ln: 0.64, cr: 0.29, hd: 0.52, fire: -0.8, turn: 0.2, st: 0.24 }, lean)],
        [0.46, pose({ ln: 0.02, cr: -0.02, hd: -0.3, py: 0.4, fire: 1.2, lid: 0.18, st: 0.2 }, lean)], [0.6, pose({ ln: 0.2, cr: 0.12, hd: -0.05, py: 0.12, fire: 1.8, quake: 0.8 }, lean), 'fall'], [0.76, pose({ ln: 0.16, cr: 0.06, hd: -0.08, fire: 0.6 }, lean)], [1, rest],
      ] },
      // he squats under the basket, and throws himself forward: everything in it goes over his head
      scatter: { w: 32, keys: [
        [0.36, P({ ...knees, leg: 0, cr: 0.4, ln: -0.34, hz: 0.06, st: 0.36, hd: -0.22, px: -0.5, py: 0.1, pz: 0.36, a: -0.5, p: 0.95, tw: -0.2, toss: -0.5 })], [0.48, P({ cr: 0.46, ln: -0.4, hz: 0.04, st: 0.36, hd: -0.26, px: -0.5, py: 0.1, pz: 0.36, a: -0.5, p: 0.95, tw: -0.24, toss: -0.7, quake: 0.6 })],
        [0.6, P({ cr: -0.02, ln: 1.02, hz: -0.1, st: 0.4, hd: -0.3, px: -0.5, py: -0.1, pz: 0.5, a: -0.9, p: 0.25, toss: 1, fire: 0.5 }), 'fall'], [0.72, P({ cr: 0.1, ln: 1.1, hz: -0.12, st: 0.4, hd: -0.34, py: -0.06, toss: 0.6 })], [1, rest],
      ] },
      gather,
      // arms wide, and it goes off all round him
      thorn: { w: 32, keys: [...fedFrom,
        [0.5, P({ px: -0.24, py: 0.1, pz: 0.5, a: 0.3, p: 1.2, r: 0.4, lh: 0, slip: 0.1, fx: 0.16, fy: 0.12, fz: 0.52, ln: 0.5, cr: 0.36, hd: 0.36, fire: 1.4, quake: 1, st: 0.3 })],
        [0.6, P({ px: -0.86, py: 0.42, pz: 0, a: -1.7, p: 0.8, r: 0.4, lh: 0, slip: 0.1, fx: 0.86, fy: 0.42, fz: 0, ln: -0.3, cr: 0, hd: -0.42, lid: 0.8, fire: 3.2, st: 0.34 }), 'land'],
        [0.8, P({ px: -0.84, py: 0.32, pz: 0.04, a: -1.7, p: 0.7, r: 0.4, lh: 0, slip: 0.1, fx: 0.84, fy: 0.32, fz: 0.04, ln: -0.22, cr: 0.04, hd: -0.36, lid: 0.3, fire: 1.6, quake: 0.8, st: 0.34 })], [1, rest],
      ] },
      // his head is a pot, and he pours it out
      honey: { w: 30, keys: [...fedFrom,
        [0.5, P({ ...trail, lh: 0, px: -0.66, py: 0.2, pz: 0.1, a: -1.9, p: 0.6, fx: 0.5, fy: 0.62, fz: 0.4, ln: -0.24, cr: 0.1, hd: -0.5, tw: -0.14, fire: 2, st: 0.32 })],
        [0.6, P({ ...trail, px: -0.7, py: 0.2, pz: -0.1, a: -2.2, p: 0.5, fx: 0.36, fy: 0.3, fz: 0.72, ln: 0.86, cr: 0.24, hz: -0.06, hd: 0.72, lid: 1.15, fire: 2.6, tw: 0.1, st: 0.42 }), 'fall'],
        [0.84, P({ ...trail, px: -0.7, py: 0.16, pz: -0.1, a: -2.2, p: 0.46, fx: 0.4, fy: 0.2, fz: 0.7, ln: 0.92, cr: 0.28, hz: -0.06, hd: 0.8, lid: 1.2, fire: 1.2, quake: 0.5, tw: 0.1, st: 0.42 })], [1, rest],
      ] },
      // the butt of it into the floor, and the cold goes out from there both ways
      frost: { w: 34, keys: [...fedFrom,
        [0.48, P({ px: -0.1, py: 0.78, pz: 0.44, a: 0, p: 1.5, r: 0, lo: -0.36, tw: 0, ln: -0.16, cr: -0.03, hd: -0.2, fire: 1.8, st: 0.26 })], [0.6, P({ px: -0.1, py: -0.02, pz: 0.6, a: 0, p: 1.52, r: 0, lo: -0.36, tw: 0, ln: 0.42, cr: 0.36, hd: 0.16, fire: 3, quake: 1.2, st: 0.4 }), 'fall'],
        [0.8, P({ px: -0.1, py: -0.02, pz: 0.6, a: 0, p: 1.52, r: 0, lo: -0.36, tw: 0, ln: 0.4, cr: 0.35, hd: 0.1, fire: 1.2, quake: 0.4, st: 0.4 })], [1, rest],
      ] },
      // there was fruit here
      miss: { w: 20, keys: [
        [0.24, P({ ...trail, px: -0.8, py: 0.1, pz: 0.16, a: -1.6, p: 0.1, fx: 0.7, fy: 0.06, fz: 0.4, ln: 0.02, cr: 0.02, hd: 0.5, tw: 0, fire: -0.5 }), 'land'], [0.44, P({ ...trail, px: -0.8, py: 0.06, pz: 0.16, a: -1.6, p: 0.1, fx: 0.7, fy: 0.02, fz: 0.42, ln: 0.06, cr: 0.04, hd: 0.2, turn: 0.75, cock: -0.15, tw: 0.1, fire: -0.5 })],
        [0.64, P({ ...trail, px: -0.8, py: 0.06, pz: 0.16, a: -1.6, p: 0.1, fx: 0.66, fy: 0.02, fz: 0.44, ln: 0.08, cr: 0.05, hd: 0.2, turn: -0.75, cock: 0.15, tw: -0.1, fire: -0.4 })], [1, P({ cr: 0.12, ln: 0.34, fire: 0.6, quake: 0.8 })],
      ] },
      // nothing: he looks over his shoulder for it, and the scythe slides out of his hand
      empty: { w: 20, keys: [
        [0.1, P({ ...trail, ln: 0.1, cr: 0.02, hd: 0.1, turn: 1.1, tw: 0.5, fx: 0.34, fy: 0.3, fz: 0.05, fire: -0.4 })], [0.2, P({ ...trail, ln: 0.02, cr: 0.08, hd: -0.12, turn: 1.35, cock: 0.2, tw: 0.62, fx: 0.4, fy: 0.42, fz: -0.06, fire: -0.6 })],
        [0.34, sunk, 'fall'], [0.5, pose({ ln: 0.7, hd: 0.6 }, sunk)], [0.78, pose({ ln: 0.66, hd: 0.55, fire: -0.7 }, sunk)],
        [0.9, P({ ...knees, cr: 0.52, ln: 0.5, hd: 0.1, lh: 0, fx: 0.4, fy: -0.2, fz: 0.5, px: -0.5, py: -0.62, pz: 0.5, a: -1.05, p: 0.1, fire: 0.4 })], [1, rest],
      ], live: (v, t, u) => {
        const k = smooth(0.34, 0.44, u) * (1 - smooth(0.76, 0.86, u));
        v.hd += 0.09 * k * sin(t * 6.4);
        v.ln += 0.03 * k * sin(t * 3.2);
        v.fire += 0.12 * k * sin(t * 13) * sin(t * 5);
      } },
      reap: { w: 40, keys: [[0.34, reapBack], [0.5, pose({ tw: -1, a: -2.55, cr: 0.24 }, reapBack)],
        [0.6, P({ ...long, px: -0.12, py: -0.02, pz: 0.66, a: -0.1, p: -0.04, r: PI, tw: 0.2, ln: 0.36, cr: 0.27, hz: 0.12, fire: 1 }), 'fall'], [0.72, P({ ...long, px: 0.3, py: 0.06, pz: 0.44, a: 1.75, p: 0.02, r: PI, tw: 0.9, ln: 0.3, cr: 0.24, hz: 0.14, hx: 0.06, fire: 0.4 }), 'land'], [0.84, P({ ...long, px: 0.3, py: 0.08, pz: 0.42, a: 1.85, p: 0.05, r: PI, tw: 0.95, ln: 0.28, cr: 0.22, hz: 0.12, hx: 0.06 })], [1, rest]] },
      return: { w: 40, keys: [[0.34, backBack], [0.5, pose({ tw: 1, a: 2.4, cr: 0.24 }, backBack)],
        [0.6, P({ ...long, lo: 0.4, px: -0.02, py: -0.02, pz: 0.56, a: 0.1, p: -0.04, r: 0, tw: -0.1, ln: 0.36, cr: 0.27, hz: 0.12, fire: 1 }), 'fall'], [0.72, P({ ...long, lo: 0.3, px: -0.56, py: 0.06, pz: 0.34, a: -1.65, p: 0.02, r: 0, tw: -0.8, ln: 0.28, cr: 0.24, hz: 0.12, hx: -0.06, fire: 0.4 }), 'land'], [0.84, P({ ...long, lo: 0.3, px: -0.56, py: 0.08, pz: 0.3, a: -1.75, p: 0.05, r: 0, tw: -0.84, ln: 0.26, cr: 0.22, hz: 0.1, hx: -0.06 })], [1, rest]] },
      furrow: { w: 38, keys: [[0.4, hoist], [0.5, pose({ p: 2.25, ln: -0.32, quake: 0.5 }, hoist)], [0.6, drive, 'fall'],
        // and he drags it home
        [0.74, pose({ quake: 0.8 }, drive)], [0.88, pose({ px: -0.2, py: -0.06, pz: 0.44, p: 0, ln: 0.3, cr: 0.26, hz: -0.12, fire: 0.3 }, drive)], [1, rest]] },
      // it is more than he can hold
      spill: { w: 26, keys: [
        [0.2, P({ cr: 0.36, ln: 0.6, hd: 0.5, lh: 0, px: -0.5, py: -0.2, pz: 0.5, a: -0.6, p: 0.9, fx: 0.5, fy: -0.1, fz: 0.42, fire: -0.6, quake: 1.6, toss: -0.6 })], [0.42, P({ cr: 0.42, ln: 0.66, hd: 0.55, lh: 0, px: -0.5, py: -0.2, pz: 0.5, a: -0.6, p: 0.9, fx: 0.46, fy: -0.1, fz: 0.46, fire: 0.2, quake: 3, toss: -0.8 })],
        [0.6, P({ cr: -0.03, ln: -0.4, hd: -0.5, lh: 0, px: -0.86, py: 0.36, pz: 0, a: -1.6, p: 0.7, r: 0.6, fx: 0.88, fy: 0.4, fz: 0, lid: 1.2, fire: 3.4, toss: 1.2, st: 0.34 }), 'land'], [0.8, P({ cr: 0.02, ln: -0.32, hd: -0.44, lh: 0, px: -0.86, py: 0.3, pz: 0.04, a: -1.6, p: 0.64, r: 0.6, fx: 0.86, fy: 0.32, fz: 0.06, lid: 0.8, fire: 2.2, quake: 1.4, toss: 0.4, st: 0.34 })], [1, rest],
      ] },
      // the light goes down in him, he looks for the staff, and there is nobody holding it
      death: { w: 24, keys: [
        [0.16, P({ ln: -0.2, hd: -0.4, cr: 0.02, px: -0.66, py: 0.2, pz: 0.2, a: -1.2, p: 1, lh: 0, fx: 0.7, fy: 0.24, fz: 0.2, fire: 1.6, lid: 0.5, quake: 1.6 }), 'land'],
        [0.36, P({ ...knees, cr: 0.5, ln: 0.3, hd: 0.3, lh: 0, px: -0.3, py: -0.1, pz: 0.6, a: 0, p: 1.5, r: 0.4, slip: 0.3, fx: 0.3, fy: -0.2, fz: 0.5, fire: -0.3, quake: 0.8 })], [0.52, P({ ...knees, cr: 0.6, ln: 0.5, hd: 0.55, lh: 0, px: -0.3, py: -0.1, pz: 0.6, a: 0, p: 1.44, r: 0.4, slip: 0.3, fx: 0.32, fy: -0.42, fz: 0.42, fire: -0.7, roll: 0.05 })],
        [0.8, P({ tip: 1.42, up: 0.3, out: -0.75, cr: 0.1, ln: 0.06, hd: -0.12, turn: 0.35, lh: 0, px: -0.8, py: 0.34, pz: 0.16, a: -1.2, p: 0.5, fx: 0.72, fy: 0.5, fz: 0.18, leg: 1, lx: 0.24, ly: 0.05, lz: -0.1, lp: 0.9, rx: -0.2, ry: 0.02, rz: -0.02, rp: 0.9, fire: -0.95 }), 'fall'],
        [1, P({ tip: 1.42, up: 0.28, out: -0.75, cr: 0.1, ln: 0.04, hd: -0.1, turn: 0.35, lh: 0, px: -0.8, py: 0.32, pz: 0.14, a: -1.2, p: 0.5, fx: 0.72, fy: 0.48, fz: 0.16, leg: 1, lx: 0.24, ly: 0.05, lz: -0.1, lp: 0.9, rx: -0.2, ry: 0.02, rz: -0.02, rp: 0.9, fire: -1 })],
      ] },
    };
  const K = {
      size: 1, h: 2.8, odd: 0.25, slow: 1, rest, walk, cues,
      // for whoever has no court to tell him anything
      moves: { blow: { wind: reapBack, hit: cues.reap.keys[3][1], t: 0.17, hold: 0.55 }, slam: { wind: hoist, hit: drive, t: 0.15, hold: 0.65 }, charge: { wind: gather.keys[0][1], hit: gather.keys[1][1], t: 0.12, hold: 0.7 } },
    },
    // from the second phase on he is lower, and wilder, and the blade is off the floor
    rest2 = pose({ px: -0.4, py: 0.06, pz: 0.54, a: -0.75, p: 0.5, ln: 0.36, cr: 0.15, st: 0.26, tw: -0.24, hd: -0.1, fire: 0.45 }, rest);
  return [K, { ...K, rest: rest2, walk: pose({ ln: 0.5, cr: 0.16, tw: -0.14 }, rest2), cues: Object.fromEntries(Object.entries(cues).map(([n, c]) => [n, { ...c, keys: c.keys.map(([u, p, e]) => [u, p === rest ? rest2 : p, e]) }])) }];
})();

/* ---------- and what he does with it ---------- */
const AT = V(), DIR = V(), LOW = V(), FREE = V(), POLE = V(), WHERE = V(), SIZE = V(), QB = new T.Quaternion(), QI = new T.Quaternion(), QW = new T.Quaternion(), E = new T.Euler(),
  TUCK = { R: V(-0.35, -0.8, -0.6), L: V(0.3, -0.6, -1) }, OUT = { R: V(-0.8, -0.62, -0.35), L: V(0.8, -0.62, -0.35) },
  // the scythe, from where his right hand is: its foot, its top, its point, the middle of the blade
  ENDS = [V(-0.02, -1.66, 0), V(0.1, 0.93, 0), V(-0.74, 0.47, 0), V(-0.6, 0.78, 0)],
  FILLS = { thorn: 1, honey: 1, frost: 1 }, KEEPS = { gather: 1, miss: 1, empty: 1, death: 1, thorn: 1, honey: 1, frost: 1 };

function act(M, { heat, gone, tint }) {
  const h = M.host, { j: J, f } = h, more = (k) => Object.fromEntries(Object.keys(MORE).map((c) => [c, k.rest[c]])),
    ch = new Channels(more(K1)), x = (h.x = ch.x), play = (h.play = new Player(M)), want = {}, now = {}, { aim } = h, { update } = M,
    dropped = new Loose(J.gear), lost = new Loose(J.lid), out = new Loose(J.heap), home = J.heap.position.clone(), lidHome = J.lid.position.clone(),
    // the one he has just picked up
    prize = new T.Mesh(new T.IcosahedronGeometry(0.075, 1), new T.MeshBasicMaterial());
  prize.visible = false;
  J.haL.add(prize);
  prize.position.set(0, 0, 0.09);
  Object.assign(f, { pack: { x: 0, v: 0 }, side: { x: 0, v: 0 }, rope: { x: 0, v: 0 }, drift: { x: 0, v: 0 }, cap: { x: 0, v: 0 } });
  const s = { full: 1, seen: 1, held: 0, hue: 'honey', took: 0 };
  M.at = {};
  for (const [n, bone, p] of [['heap', J.heap, [0, 0.15, 0]], ['lamp', J.head, [0, 0.27, 0.12]], ['palm', J.haL, [0, 0, 0.09]], ['tip', J.gear, [-0.74, 0.47, 0]]]) bone.add((M.at[n] = new T.Object3D().translateX(p[0]).translateY(p[1]).translateZ(p[2])));
  const drop = M.drop;
  M.drop = () => (drop?.(), prize.geometry.dispose(), prize.material.dispose());

  h.aim = function () {
    if (!play.cue) return aim.call(this);
    for (const c in REST) this.p[c] = want[c];
    return play.cue.w ?? 28;
  };
  // nothing he holds goes through the floor: his hands go up with it
  const clear = (busy) => {
    const g = J.gear, { p } = h;
    QB.copy(h.hips.quaternion).multiply(h.torso.quaternion);
    if (abs(x.tip) < 0.25) {
      let low = 9;
      for (const e of ENDS) low = min(low, AT.copy(e).setY(e.y - x.slip).applyQuaternion(g.quaternion).add(g.position).applyQuaternion(h.torso.quaternion).add(h.torso.position).applyQuaternion(h.hips.quaternion).add(h.hips.position).y);
      if (low < 0.02) {
        g.position.add(LOW.set(0, min(0.6, 0.02 - low), 0).applyQuaternion(QI.copy(QB).invert()));
        DIR.set(0, 1, 0).applyQuaternion(g.quaternion);
        h.arm('R', g.position, g.position, 1, POLE.lerpVectors(TUCK.R, OUT.R, busy), DIR);
        if (p.lh > 0.01) h.arm('L', AT.copy(g.position).addScaledVector(DIR, p.lo), FREE.set(p.fx, p.fy, p.fz), clamp(p.lh, 0, 1), POLE.lerpVectors(TUCK.L, OUT.L, max(busy, p.lh)), DIR);
      }
    }
    if (x.slip) g.translateY(-x.slip);
  };
  K1.extra = K2.extra = (h, t, dt, a, busy) => h.also(t, dt, busy);
  K1.last = K2.last = (h, t, dt) => h.after(t, dt);
  h.also = (t, dt, busy) => clear(busy);
  h.after = (t, dt) => {
    const { p } = h, name = play.name, u = play.u, floor = (M.floor ?? 0) + 0.02;
    M.body.rotation.set(still(x.tip, pitched(M.root)), 0, x.roll);
    M.body.position.set(0.011 * x.quake * sin(t * 61), x.up, x.out + 0.008 * x.quake * sin(t * 47));
    h.head.rotation.y += x.turn + 0.03 * x.quake * sin(t * 53);
    h.head.rotation.z += x.cock;
    if (x.leg > 0.004)
      for (const [n, side, i, q] of [['L', 1, 0, 'l'], ['R', -1, 1, 'r']]) {
        const F = h.feet.f[i], e = x.leg;
        AT.set(F.lx + (x[q + 'x'] - F.lx) * e, h.size.ankle + F.y + (x[q + 'y'] - F.y) * e, F.lz + (x[q + 'z'] - F.lz) * e);
        h.leg(n, side, AT, F.pitch + (x[q + 'p'] - F.pitch) * e, 0);
      }

    /* the basket on his back hangs from its straps: it is late, and swings out when he bows */
    const step = sin(h.ph * 12.566) * h.go;
    spring(f.pack, clamp(-h.s.ln.v * 0.05 - 0.03 * step - 0.1 * p.ln - 0.16 * x.toss, -0.3, 0.3), 85, 8, dt);
    spring(f.side, clamp(-h.s.tw.v * 0.025 - 0.4 * f.sway.x + 0.03 * sin(h.ph * 6.283) * h.go, -0.25, 0.25), 70, 7, dt);
    J.pack.rotation.set(f.pack.x, 0.5 * f.side.x, f.side.x);
    // the ends of the rope hang straight down, whatever it is tied to
    const lean = h.hips.rotation.x + h.torso.rotation.x + f.pack.x + x.tip;
    spring(f.rope, clamp(-lean + 0.5 * f.train.x, -1.2, 0.35), 50, 4.5, dt);
    J.tie.rotation.set(f.rope.x + 0.03 * sin(t * 2.1), 0, clamp(-p.sd - f.side.x * 2, -0.5, 0.5) + 0.03 * sin(t * 1.6));
    J.rag.rotation.set(clamp(-0.6 * p.ln - f.train.x * 0.5, -0.8, 0.1) + 0.04 * sin(t * 1.9), 0, -0.7 * f.sway.x + 0.03 * sin(t * 1.3));

    /* how much there is in it */
    if (play.fresh && FILLS[name]) s.took = 0;
    if ((name === 'scatter' || name === 'spill') && play.past(HIT)) s.full = 0;
    if (name === 'empty') s.full = 0;
    if (FILLS[name] && !s.took && u > 0.33) ((s.took = 1), (s.full = min(1, s.full + 0.34)));
    if (!KEEPS[name] && !((name === 'scatter' || name === 'spill') && u >= HIT)) s.full = min(1, s.full + dt * 0.16);
    const full = M.heap ?? s.full;
    s.seen = damp(s.seen, full, full < s.seen ? 22 : 5, dt || 1);
    if (!out.on) {
      const k = 0.34 + 0.66 * s.seen, fly = 0.22 * max(0, x.toss) * s.seen;
      J.heap.position.copy(home).y += -0.2 * (1 - s.seen) + fly + 0.012 * abs(step);
      J.heap.scale.set(0.86 * (k + 0.16), k, 0.86 * (k + 0.16)).multiplyScalar(s.seen < 0.02 ? 1e-3 : 1);
      J.heap.rotation.set(0.05 * sin(t * 0.7) * (1 - s.seen), 1.9 * s.took * (1 - s.seen), 0);
    }

    /* his lid, and the fire under it */
    if (!lost.on) {
      const lid = max(0, spring(f.cap, x.lid + 0.02 * max(0, step), 190, 13, dt));
      J.lid.position.copy(lidHome).add(AT.set(0, 0.1 * lid, -0.1 * lid));
      J.lid.rotation.set(-0.85 * lid, 0, 0.04 * x.quake * sin(t * 37));
    }
    const feeding = FILLS[name] ? 1 : 0;
    if (feeding) s.hue = name;
    else if (M.fruit) s.hue = M.fruit;
    glide(f.drift, feeding && u > 0.3 ? 0.9 * (1 - smooth(0.86, 1, u)) : 0, 9, dt || 1);
    tint.value.set(...(HUES[s.hue] ?? HUES.honey), clamp(f.drift.x, 0, 1));
    heat.value = max(0, (1 + 0.07 * sin(t * 2.7) + 0.05 * sin(t * 11.3) * sin(t * 4.1)) * (1 + x.fire) * (1 - 0.62 * tint.value.w) + 0.6 * M.atk * !play.cue);
    gone.value = name === 'death' ? smooth(0.35, 0.8, u) * 0.55 : 0;
    s.held = (name === 'gather' && u > 0.93 && M.fruit !== null) || (feeding && u < 0.3) ? 1 : 0;
    prize.visible = !!s.held;
    if (s.held) {
      prize.material.color.setRGB(...(name === 'gather' && !M.fruit ? [1, 0.8, 0.4] : (HUES[s.hue] ?? HUES.honey))).multiplyScalar(GLOW * 0.55);
      prize.scale.setScalar(name === 'gather' ? smooth(0.93, 0.97, u) : 1 - 0.6 * smooth(0.27, 0.3, u));
    }

    /* what he lets go of */
    M.root.updateWorldMatrix(true, false);
    if (name === 'empty') {
      if (!dropped.on && u > 0.17 && u < 0.8) dropped.drop({ v: [0, 0.2, 0], spin: [0, 0.6, 0], floor, flat: [0, 0, 1], thick: 0.04, life: 1e9, bounce: 0.12 });
    } else if (name === 'death') {
      if (!dropped.on && u > 0.5) dropped.drop({ v: [0, 0, 0], spin: [0.9 * cos(M.root.rotation.y), 0, -0.9 * sin(M.root.rotation.y)], floor, flat: [0, 0, 1], thick: 0.05, life: 1e9, bounce: 0.15 });
      if (!lost.on && u > 0.76) lost.drop({ v: fore(M, 0.3, 0.7, 0.9), spin: [2, 1, 3], floor, flat: [0, 1, 0], thick: 0.03, life: 1e9 });
      if (!out.on && u > 0.72 && s.seen > 0.05) out.drop({ v: fore(M, 0, 0.4, 1.7), spin: [1.6 * cos(M.root.rotation.y), 0, -1.6 * sin(M.root.rotation.y)], floor, thick: 0.1, life: 1e9, bounce: 0.2, heavy: 0.8 });
    } else for (const l of [dropped, lost, out]) if (l.on) l.back();
    if (dropped.on) {
      // it comes back to his hand of itself
      const k = name === 'empty' ? smooth(0.8, 0.93, u) : 0;
      if (k >= 1) dropped.back();
      else if (k > 0) {
        AT.copy(J.gear.position);
        QW.copy(J.gear.quaternion);
        toward(J.gear, dropped.p, dropped.q, dropped.s.y, 1 - k);
      } else dropped.update(dt);
    }
    if (lost.on) lost.update(dt);
    if (out.on) out.update(dt);
  };
  M.update = (t, dt, mv) => {
    const k = (h.k = (M.court?.phase ?? 1) > 1 ? K2 : K1);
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
const fore = (M, x, y, z) => { const a = M.root.rotation.y; return [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)]; };

// mesh: js/mesh/boss_gleaner.js
export const gleaner = (mesh) => {
  let shape;
  return {
    model({ M, lit }) {
      const rig = rigOf('gleaner'), glow = lit(new T.BufferGeometry()).material;
      M.body.clear();
      // counted out once: whoever comes again is the same shape
      if (!shape) for (const g of Object.values((shape = shapeOf(mesh)))) if (g.userData) g.userData.keep = true;
      const u = dress(M.mat, glow);
      hostModel(M, M.mat, glow, 'gleaner', { k: K1, shape, bones: rig.BONES, frames: rig.FRAMES, size: rig.SIZE, hang: rig.hang });
      act(M, u);
      M.update(0, 0, 0);
    },
  };
};
