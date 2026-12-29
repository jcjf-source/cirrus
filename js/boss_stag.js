// Florimond, the Well Fed. The first Dawnhart, as large as a house, with an orchard for antlers.
// He looks as he is painted in concept-art/bosses: in blossom (florimond_option_a) and, from the middle of the fight, bare-handed
// (turnaround_florimond_bare_hands). First his body: one skeleton that walks, gallops, rears and bows. Then the fight. Shapes come
// from tools/boss_stag.mjs.
import { T, TAU, GLOW, clamp, lerp, damp, angDiff, rand, pick, pbr } from './gfx.js';
import { unpack } from './mesh.js';
import { standIn } from './standin.js';
import { leaping } from './combat_timing.js';
import { sheet } from './painted.js';
import { DANGER, FLAME, PETAL as LEAFLET } from './fx.js';
import { land, shed as shedding, sweep, wake, boltOf } from './ruler_fx.js';
import { sfx, setMood } from './audio.js';
import { stagHit, stagLane } from './attack_shapes.js';
import SHAPES, { RIG } from './mesh/boss_stag.js';

const { sin, cos, atan2, acos, hypot, max, min, abs, PI } = Math;
const SIZE = 2.55; // how many times the size of a common hart
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const ease = (k) => k * k * (3 - 2 * k);

/* ---------- shapes ---------- */
// The sculpture keeps only his left half of whatever is the same on both sides. These put him together, once.
const ATTR = [
  ['position', 3],
  ['normal', 3],
  ['color', 3],
  ['skinIndex', 4],
  ['skinWeight', 4],
  ['mark', 3],
  ['paint', 4],
];
function join(list) {
  const g = new T.BufferGeometry(),
    idx = [];
  for (const [n, k] of ATTR) {
    if (!list[0][0].attributes[n]) continue;
    const A = new Float32Array(list.reduce((a, [q]) => a + q.attributes.position.count, 0) * k);
    let o = 0;
    for (const [q, flip] of list) {
      const s = q.attributes[n];
      for (let i = 0; i < s.count; i++)
        for (let c = 0; c < k; c++) {
          let v = s.array[i * k + c];
          if (s.normalized) v /= n === 'paint' ? 65535 : 255;
          if (flip && c === 0 && (n === 'position' || n === 'normal')) v = -v;
          if (flip && n === 'skinIndex') v = RIG.twin[v];
          A[o++] = v;
        }
    }
    g.setAttribute(n, new T.BufferAttribute(n === 'skinIndex' ? Uint16Array.from(A) : A, k));
  }
  let b = 0;
  for (const [q, flip] of list) {
    const I = q.index.array;
    for (let i = 0; i < I.length; i += 3) idx.push(b + I[i], b + I[i + (flip ? 2 : 1)], b + I[i + (flip ? 1 : 2)]);
    b += q.attributes.position.count;
  }
  g.setIndex(idx);
  g.userData.keep = 1;
  return g;
}
// five petals each, dark at the heart
function flowers() {
  const P = [],
    N = [],
    C = [],
    J = [],
    I = [],
    [o, n, u, v, q, m] = Array.from({ length: 6 }, () => new T.Vector3()),
    heart = new T.Color(0xd8566c),
    [tip, side] = [new T.Color(), new T.Color()];
  const put = (a, r, h, s, c) => {
    q.copy(o)
      .addScaledVector(u, cos(a) * r * s)
      .addScaledVector(v, sin(a) * r * s)
      .addScaledVector(n, h * s);
    m.copy(n)
      .addScaledVector(u, cos(a) * r * 0.4)
      .addScaledVector(v, sin(a) * r * 0.4)
      .normalize();
    P.push(q.x, q.y, q.z);
    N.push(m.x, m.y, m.z);
    C.push(c.r, c.g, c.b);
    J.push(RIG.at.antl, 0, 0, 0);
    return P.length / 3 - 1;
  };
  for (const [x, y, z, a, b, c, s, turn, c0, c1] of RIG.flowers) {
    o.set(x, y, z);
    n.set(a, b, c);
    u.set(abs(b) > 0.9 ? 1 : 0, abs(b) > 0.9 ? 0 : 1, 0.2)
      .cross(n)
      .normalize();
    v.crossVectors(n, u);
    tip.set(c0);
    side.set(c1);
    const h = put(0, 0, 0.1, s, heart);
    for (let i = 0; i < 5; i++) {
      // broad, with the notch at the tip that makes it cherry
      const e = turn + (i / 5) * TAU,
        [l, r] = [-0.56, 0.56].map((q) => put(e + q, 0.62, 0.16, s, side)),
        [tl, tr] = [-0.27, 0.27].map((q) => put(e + q, 1.04, 0.32, s, tip)),
        t = put(e, 0.9, 0.24, s, tip);
      I.push(h, l, t, h, t, r, l, tl, t, t, tr, r);
    }
  }
  const g = new T.BufferGeometry(),
    W = new Float32Array(J.length);
  for (let i = 0; i < W.length; i += 4) W[i] = 1;
  for (const [k, l, w] of [
    ['position', P, 3],
    ['normal', N, 3],
    ['color', C, 3],
    ['skinIndex', J, 4],
  ])
    g.setAttribute(k, k === 'skinIndex' ? new T.BufferAttribute(new Uint16Array(l), w) : new T.Float32BufferAttribute(l, w));
  g.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
  g.setIndex(I);
  return g;
}
let shapes;
function parts() {
  if (shapes) return shapes;
  const [skin, ant, bloom, glow, fire] = ['skin', 'ant', 'bloom', 'glow', 'fire'].map((k) => unpack(SHAPES[k])),
    fl = flowers(),
    both = (q) => [[q], [q, 1]];
  return (shapes = {
    skin: join([[skin], ...both(ant)]),
    bloom: join([...both(bloom), ...both(fl)]),
    glow: join(both(glow)),
    fire: join(both(fire)),
  });
}

/* ---------- materials ---------- */
// He is big enough to stand between you and the camera, so whatever of him is in the way of the player goes thin.
const SEE = { value: new T.Vector4(0, -99, 0, 0) },
  HOLE = `if(uSee.w>.01){ vec3 hd=uSee.xyz-cameraPosition, ha=vFP-cameraPosition; float hs=dot(ha,hd)/dot(hd,hd);
    if(hs<.955){ float hr=length(ha-hd*hs); if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<uSee.w*.8*smoothstep(2.7,1.5,hr)) discard; } }`;
function patch(m, key, u, { vert = '', frag = '', head = '' } = {}) {
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    base?.(s, r);
    Object.assign(s.uniforms, u, { uSee: SEE });
    s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position;' + vert);
    if (!s.vertexShader.includes('vB=position;'))
      s.vertexShader = s.vertexShader.replace('#include <skinbase_vertex>', 'vB=position;\n#include <skinbase_vertex>');
    s.fragmentShader =
      `varying vec3 vB; uniform vec4 uSee; ${head}\n` +
      s.fragmentShader.replace('#include <opaque_fragment>', `${HOLE}\n${frag}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'stag' + key;
  return m;
}
const NOISE = `uniform float uBurn,uCrack;
  float ash(vec3 p){ return (sin(p.x*9.+sin(p.y*7.)*1.7)+sin(p.y*11.+sin(p.z*8.)*1.9)+sin(p.z*10.+sin(p.x*6.)*1.5))/6.+.5; }`;

// the turnaround he is made from (tools/florimond.py). It has to be here before he is
const SKIN = 'art/boss/florimond.webp';
export const painted = () => sheet(SKIN);
const { K: PX, FLOOR, MID, VIEW, SHEET, size: SHEETS } = RIG.art,
  f4 = (v) => v.toFixed(6),
  // a line of GLSL: where a point of one view of him lies on the sheet
  spot = (view, x, y) => {
    const [l, t, a, b] = VIEW[view];
    return `vec2((${x}-${f4(l)})*${f4(1.36 / SHEETS[0])}+${f4(a / SHEETS[0])},(${y}-${f4(t)})*${f4(1.36 / SHEETS[1])}+${f4(b / SHEETS[1])})`;
  },
  // a patch that repeats; q runs from 0 to 1 across it
  again = (k) => {
    const [x, y, w, h] = SHEET[k];
    return `textureGrad(uArt,(fract(q)*vec2(${f4(w - 2)},${f4(h - 2)})+vec2(${f4(x + 1)},${f4(y + 1)}))/vec2(${f4(SHEETS[0])},${f4(SHEETS[1])}),dFdx(q)*${f4(w / SHEETS[0])},dFdy(q)*${f4(h / SHEETS[1])}).rgb`;
  };
// Lays the painting over him. \`paint\`: a place on the sheet, how much of it shows, and how it lies (LAY in tools/boss_stag.mjs).
// uBurn: 0 in blossom, 1 bare. Until then his mane is white and his eyes are shut. uCrack: how hard the gold in his cracks burns
function dress(mat) {
  const u = mat.userData.u,
    base = mat.onBeforeCompile;
  Object.assign(u, { uArt: { value: sheet.now(SKIN) }, uBurn: { value: 0 }, uCrack: { value: 0 }, uLamp: { value: 1 }, uSee: SEE });
  mat.onBeforeCompile = (s, r) => {
    base(s, r);
    s.vertexShader = 'attribute vec4 paint; varying vec4 vPaint; varying vec3 vB; varying vec3 vBn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position; vBn=normal; vPaint=paint;');
    s.fragmentShader =
      `varying vec4 vPaint; varying vec3 vB; varying vec3 vBn; uniform sampler2D uArt; uniform float uBurn,uCrack,uLamp; uniform vec4 uSee;
      vec3 mossAt(vec2 q){ return ${again('moss')}; }
      vec3 leafAt(vec2 q){ return ${again('leaf')}; }\n` +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float hot=0., gilt=0., soft=0., lit=0., sheer=0.; vec3 skin=diffuseColor.rgb;
          { vec3 bn=normalize(vBn), a=abs(bn), w=a*a*a; int lay=int(vPaint.w*4.+.5); vec3 tint=vColor.rgb;
            if(lay==4){ // the turnaround, from three sides at once, each where he faces it
              float py=${f4(FLOOR)}-vB.y*${f4(1 / PX)}, nose=smoothstep(.98,1.16,vB.z); w.y*=.08; w.z*=1.+1.6*step(0.,bn.z)*smoothstep(.72,.9,vB.z); w/=w.x+w.y+w.z; // of his face, the front counts for more
              vec3 sd=texture2D(uArt,${spot('side', `(${f4(MID.side)}+vB.z*${f4(1 / PX)})`, 'py')}).rgb,
                fr=texture2D(uArt,bn.z>0.||vB.z>.86?${spot('front', `(${f4(MID.front)}+vB.x*${f4(1 / PX)})`, 'mix(py,py<458.?py+8.:476.+(py-458.)*.45,nose)')}:${spot('back', `(${f4(MID.back)}-vB.x*${f4(1 / PX)})`, 'py')}).rgb;
              vec3 art=(sd*w.x+fr*w.z)/max(w.x+w.z,.001); float sure=smoothstep(.01,.08,w.x+w.z);
              float high=dot(art,vec3(.3,.59,.11)), warm=(art.r-art.b)/max(art.r,.001);
              skin=mix(tint,art,sure); gilt=smoothstep(.5,.72,warm)*smoothstep(.05,.16,high)*sure;
              hot=gilt*step(vB.y,1.72+step(.62,vB.z)); sheer=1.-gilt;
              // under the mane, where only a bent neck shows it, the moss goes on
              float nape=smoothstep(1.86,1.96,vB.y)*step(vB.y,2.3)*step(.1,vB.z)*step(vB.z,.78); if(nape>0.){ vec3 q=vB*1.7; skin=mix(skin,(mossAt(q.zy)*w.x+mossAt(q.xz)*(1.-w.x))*vec3(.8,.95,.45)*2.2,nape); soft=nape; gilt*=1.-nape; hot*=1.-nape; sheer*=1.-nape; }
              // his eyes are shut while all is well
              vec3 e=(vec3(abs(vB.x),vB.yz)-vec3(${RIG.eye.map(f4).join(',')}))/vec3(.08,.045,.068); float lid=smoothstep(1.,.62,length(e))*(1.-uBurn)*smoothstep(-.05,.12,e.y);
              skin=mix(skin,vec3(.62,.58,.54)*(.8+.35*e.y),lid); lit=smoothstep(.75,.35,length(e))*smoothstep(.5,.85,high)*(1.-lid);
              // the gold on his forehead goes with the blossom
              vec2 bz=vec2(.5-vB.x*7.6,(py-347.)/92.); if(vB.z>.86&&bz.x>0.&&bz.x<1.&&bz.y>0.&&bz.y<1.&&uBurn<1.){
                vec3 g=texture2D(uArt,(vec2(${f4(SHEET.blaze[0])},${f4(SHEET.blaze[1])})+bz*vec2(${f4(SHEET.blaze[2])},${f4(SHEET.blaze[3])}))/vec2(${f4(SHEETS[0])},${f4(SHEETS[1])})).rgb;
                float on=smoothstep(.3,.5,(g.r-g.b)/max(g.r,.001))*(1.-smoothstep(.2,.6,uBurn)); skin=mix(skin,g*1.1,on); gilt=max(gilt,on); } }
            else if(lay==1){ w/=w.x+w.y+w.z; vec3 q=vB*2.6; skin=(leafAt(q.zy)*w.x+leafAt(q.xz)*w.y+leafAt(q.xy)*w.z)*(.4+1.1*dot(tint,vec3(.4,.5,.1)))*1.5; gilt=1.; }
            else if(lay==2){ w/=w.x+w.y+w.z; vec3 q=vB*1.7; skin=(mossAt(q.zy)*w.x+mossAt(q.xz)*w.y+mossAt(q.xy)*w.z)*tint*2.4; soft=1.; }
            else if(lay==3){ skin=texture2D(uArt,vPaint.xy).rgb; float l=dot(skin,vec3(.3,.59,.11)); vec3 white=vec3(1.04,.92,.75)*(.2+1.35*l);
              skin=mix(white,skin*vec3(1.3,1.1,.84),smoothstep(.25,.75,uBurn*1.5-.5*fract(vB.y*1.3)))*tint; soft=.72; }
            else if(vPaint.z>.5){ skin=texture2D(uArt,vPaint.xy).rgb; float warm=(skin.r-skin.b)/max(skin.r,.001);
              if(vPaint.x<${f4((SHEET.lamp[0] + SHEET.lamp[2] + 1) / SHEETS[0])}){ float v=(vPaint.y*${f4(SHEETS[1])}-${f4(SHEET.lamp[1])})/${f4(SHEET.lamp[3])}; lit=smoothstep(.3,.31,v)*smoothstep(.665,.655,v)*smoothstep(.09,.3,skin.r); }
              gilt=1.-lit; skin*=mix(1.05,1.25,lit); }
            else soft=smoothstep(.02,.08,max(abs(tint.r-tint.g),abs(tint.g-tint.b)))*.9; // moss, rope, bark and petals, but not his hands
          }
          diffuseColor.rgb=skin;
          #include <roughnessmap_fragment>`,
        )
        // the painter has already said how it shines
        .replace(
          '#include <lights_physical_fragment>',
          `float sm=max(soft,lit); diffuseColor.rgb=skin*mix(1.12,1.5,gilt); metalnessFactor=mix(mix(.0,.72,gilt),0.,sm); roughnessFactor=mix(mix(.4,.34,gilt),.86,sm)+.1*gP;
          #include <lights_physical_fragment>`,
        )
        .replace(
          '#include <opaque_fragment>',
          `${HOLE}
          outgoingLight+=skin*skin*.22*sheer;
          outgoingLight=mix(outgoingLight,(skin*vec3(1.5,1.1,.85)+skin*skin*vec3(1.1,.75,.4))*uLamp,lit);
          { float h=hot*uCrack; outgoingLight=mix(outgoingLight,vec3(1.9,.72,.12)*(.35+1.6*dot(skin,vec3(.5))),clamp(h,0.,1.)*.9); }
          #include <opaque_fragment>`,
        );
  };
  mat.customProgramCacheKey = () => 'stag';
  return u;
}

/* ---------- movement ---------- */
const { bones: BONES, at: AT } = RIG,
  at = (k) => BONES[AT[k]];
// legs are solved in the side plane. angle of a bone pointing from a to b, measured from straight down
const lean = (y, z) => atan2(-z, -y);
const seg = (a, b) => {
  const y = at(b)[2] - at(a)[2],
    z = at(b)[3] - at(a)[3];
  return [hypot(y, z), lean(y, z)];
};
const FORE = [seg('fl0', 'fl1'), seg('fl1', 'fl2')],
  HIND = [seg('hl0', 'hl1'), seg('hl1', 'hl2')],
  CANNON = [at('hl3')[2] - at('hl2')[2], at('hl3')[3] - at('hl2')[3]];
const bent = [0, 0];
function reachFor(y, z, L) {
  const [[l1, r1], [l2, r2]] = L,
    d = clamp(hypot(y, z), 0.24, (l1 + l2) * 0.998),
    up = lean(y, z) - acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
    k = d / (hypot(y, z) || 1);
  bent[0] = up - r1;
  bent[1] = lean(y * k + l1 * cos(up), z * k + l1 * sin(up)) - r2;
}
const step = { z: 0, y: 0, fold: 0, push: 0 };
function stride(p, duty, reach, lift) {
  p -= Math.floor(p);
  if (p < duty) {
    const s = p / duty;
    step.z = reach * (1 - 2 * s);
    step.y = step.fold = 0;
    step.push = s;
  } else {
    const s = (p - duty) / (1 - duty);
    step.z = reach * (2 * ease(s) - 1);
    step.y = lift * sin(PI * s);
    step.fold = sin(PI * s ** 0.7);
    step.push = 1 - s;
  }
  return p;
}
const WALK = [0.25, 0.75, 0.5, 0], // left fore, right fore, left hind, right hind
  RUN = [0.5, 0.63, 0, 0.12];

/* ---------- poses: numbers laid over the walk. Angles in radians, lengths in hart sizes ---------- */
const REST = {
  neck: 0, // down and forward from how he is painted
  head: 0, // the face on top of that; negative looks up
  yaw: 0, // neck to his left
  roll: 0,
  body: 0, // the whole trunk turns to his left
  rear: 0, // up on his hind legs
  low: 0, // the front goes down
  drop: 0, // all of him goes down
  back: 0, // weight on his haunches
  tuck: 0, // forelegs folded in the air
  jaw: 0,
  spread: 0, // antlers part
  curl: 0.35, // how far the hands are closed
  shake: 0, // like a wet dog
  paw: 0, // scraping the floor
  ear: 0, // ears back
  k: 5,
};
const POSES = {
  rest: {},
  bow: { neck: 1.15, head: 0.25, low: 0.3, back: 0.12, ear: 0.3, k: 3 },
  // the reap: antlers laid along the floor to one side, then carried across
  cock: { neck: 2.0, head: 0.5, yaw: 0.85, body: 0.28, roll: -0.35, low: 0.42, back: 0.14, ear: 1, k: 7 },
  reap: { neck: 2.05, head: 0.55, yaw: -0.95, body: -0.34, roll: 0.4, low: 0.5, back: -0.12, ear: 1, k: 17 },
  // head down and one hoof raking
  paw: { neck: 1.6, head: 0.45, back: 0.22, low: 0.2, paw: 1, ear: 1, k: 7 },
  charge: { neck: 1.45, head: 0.5, ear: 1, k: 12 },
  skid: { neck: -0.15, head: -0.25, back: 0.2, low: -0.12, ear: 0.6, k: 9 },
  rear: { neck: -0.1, head: 0.3, rear: 0.95, tuck: 1, spread: 0.15, ear: 1, jaw: 0.25, k: 5.5 },
  slam: { neck: 1.1, head: 0.2, low: 0.34, back: -0.14, spread: 0.25, k: 20 },
  bellow: { neck: -0.42, head: -0.55, back: 0.1, jaw: 0.5, spread: 0.2, ear: 1, k: 6 },
  shake: { neck: 0.35, head: 0.1, shake: 1, spread: 0.1, ear: 0.4, k: 8 },
  // antlers driven into the ground
  lift: { neck: -0.3, head: -0.2, rear: 0.22, tuck: 0.3, spread: 0.1, k: 7 },
  plant: { neck: 2.3, head: 0.85, low: 0.72, back: 0.18, spread: 0.3, ear: 1, k: 16 },
  tug: { neck: 2.2, head: 0.75, low: 0.64, back: 0.34, spread: 0.24, ear: 1, shake: 0.25, k: 6 },
  spent: { neck: 1.3, head: 0.15, low: 0.28, drop: 0.1, jaw: 0.22, ear: 0.7, curl: 0.15, k: 4 },
  // the blossom goes
  burn: { neck: 0.25, head: -0.35, shake: 0.32, back: 0.16, jaw: 0.4, spread: 0.3, ear: 1, curl: 1.25, k: 6 },
  reveal: { neck: 0.12, head: 0.3, spread: 0.42, curl: -0.12, ear: 0.2, k: 2.6 },
  beckon: { neck: 0.3, head: 0.25, spread: 0.36, curl: 1.0, rear: 0.12, k: 6 },
  kneel: { neck: 0.85, head: 0.3, low: 0.5, drop: 0.5, tuck: 0.55, jaw: 0.12, spread: 0.1, ear: 0.8, curl: -0.2, k: 2.4 },
  done: { neck: 1.55, head: 0.3, low: 0.62, drop: 0.66, tuck: 0.7, ear: 1, curl: -0.3, k: 1.8 },
};
const KEYS = Object.keys(REST).filter((k) => k !== 'k'),
  MIRROR = KEYS.map((k) => (/yaw|roll|body/.test(k) ? -1 : 1)),
  K = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const POSE = Object.fromEntries(
  Object.entries(POSES).map(([n, o]) => {
    const q = { ...REST, ...o },
      v = KEYS.map((k) => q[k]);
    return [
      n,
      [
        { v: Float32Array.from(v), k: q.k },
        { v: Float32Array.from(v, (x, i) => x * MIRROR[i]), k: q.k },
      ],
    ];
  }),
);

const qa = new T.Quaternion(),
  qb = new T.Quaternion(),
  va = new T.Vector3(),
  ea = new T.Euler();

export function stagModel({ M, body, add, lit }) {
  const G = parts(),
    u = dress(M.mat);
  // borrow the glow material foes.js made, so it can dispose of it
  const spark = lit(new T.BufferGeometry()),
    glow = spark.material;
  spark.removeFromParent();
  patch(glow, 'glow', {});
  const petal = patch(
      pbr({ side: T.DoubleSide }, 'soft'),
      'bloom',
      { uBurn: u.uBurn, uFlash: u.uFlash, uFlashC: u.uFlashC },
      {
        head: NOISE + ' uniform float uFlash; uniform vec3 uFlashC;',
        frag: `{ float n=ash(vB*2.3)*.75+.25*fract(sin(dot(floor(vB*22.),vec3(12.9,78.2,37.7)))*43758.5), e=n-uBurn*1.12; if(e<0.) discard;
        outgoingLight+=diffuseColor.rgb*vec3(.34,.27,.24); // the light comes through them
        outgoingLight=mix(outgoingLight,vec3(.16,.03,.05),smoothstep(.22,.08,e)*step(.001,uBurn)); outgoingLight=mix(outgoingLight,vec3(2.6,.9,.16),smoothstep(.09,.02,e)*step(.001,uBurn));
        outgoingLight=mix(outgoingLight,uFlashC,uFlash*.6); }`,
      },
    );

  body.scale.setScalar(SIZE);
  const bones = BONES.map(() => new T.Bone());
  BONES.forEach(([p, x, y, z], i) => {
    const q = p < 0 ? [0, 0, 0, 0] : BONES[p];
    bones[i].position.set(x - q[1], y - q[2], z - q[3]);
    bones[i].rotation.order = 'YXZ';
    (p < 0 ? body : bones[p]).add(bones[i]);
  });
  const skel = new T.Skeleton(
      bones,
      BONES.map(([, x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z)),
    ),
    here = new T.Matrix4(),
    mesh = (g, m) => {
      const s = new T.SkinnedMesh(g, m);
      s.bind(skel, here);
      s.frustumCulled = false;
      body.add(s);
      return s;
    },
    skin = mesh(G.skin, M.mat),
    bloom = mesh(G.bloom, petal),
    lamps = mesh(G.glow, glow),
    fire = mesh(G.fire, glow);
  standIn(skin);
  standIn(bloom, 16);
  fire.visible = false;

  const b = (k) => bones[AT[k]],
    [pel, mid, chest, n1, n2, n3, head, jaw, tail, mane] = ['pel', 'mid', 'chest', 'n1', 'n2', 'n3', 'head', 'jaw', 'tail', 'mane'].map(b),
    ant = [b('antl'), b('antr')],
    ears = [b('earl'), b('earr')],
    eyes = [b('eyel'), b('eyer')],
    fringe = [b('frl'), b('frr')],
    legs = ['fl', 'fr', 'hl', 'hr'].map((n) => [0, 1, 2, 3].map((i) => b(n + i))),
    hands = RIG.hands.map(([i, w]) => [bones[i], new T.Vector3(...w)]),
    [palms, horns, clings] = [RIG.palms, RIG.horns, RIG.clings].map((L) => L.map((i) => bones[i])),
    hung = RIG.lamps.map((i) => bones[i]),
    was = [0, 0, 0, 0],
    cur = POSE.rest[0].v.slice();
  let want = POSE.rest[0],
    ph = 0,
    v = 0,
    g = 0,
    acc = 0,
    burn = 0,
    crack = 0,
    swing = 0,
    swingV = 0,
    side = 0,
    sideV = 0,
    pn = 0,
    py = 0,
    grow = 0,
    px,
    pz,
    pf;
  M.h = 5;
  M.look = 0; // where his head turns, against his body
  M.crack = 0;
  M.burn = 0; // 0 in blossom, 1 bare
  M.hot = 0; // extra fire in whatever burns
  M.eyes = 0.7; // how far they are open
  M.now = () => cur;
  M.pose = (n, flip = 0, snap) => {
    want = POSE[n][flip ? 1 : 0];
    if (snap) cur.set(want.v);
  };
  M.drop = () => {
    skel.dispose();
    petal.dispose();
  };

  M.update = (t, dt, mv) => {
    const e = 1 - Math.exp(-want.k * dt),
      root = M.root,
      S = SIZE * (root.scale.x || 1);
    for (let i = 0; i < cur.length; i++) cur[i] += (want.v[i] - cur[i]) * e;
    const P = (k) => cur[K[k]];

    // he paces his legs by the ground he covers, so hooves do not skate; turning on the spot shuffles them
    let now = 0,
      turn = 0;
    if (dt > 0 && px !== undefined) {
      const X = root.position.x - px,
        Z = root.position.z - pz;
      if (X * X + Z * Z < 9) now = (X * sin(root.rotation.y) + Z * cos(root.rotation.y)) / dt / S;
      turn = clamp(angDiff(pf, root.rotation.y) / dt, -5, 5);
    }
    px = root.position.x;
    pz = root.position.z;
    pf = root.rotation.y;
    const v0 = v;
    v = damp(v, clamp(now, -4, 16), 14, dt);
    if (dt > 0) acc = damp(acc, clamp((v - v0) / dt, -60, 60), 9, dt);
    g = damp(g, smooth(3.2, 7, v), 9, dt);
    const shuffle = min(1, abs(turn) * 0.5) * (1 - g) * (1 - smooth(0.3, 1.2, abs(v))),
      go = max(smooth(0.1, 0.9, abs(v)), shuffle),
      breath = sin(t * 1.5);
    ph = (ph + (v / lerp(1.5, 4.9, g) + shuffle * 0.9) * dt) % 1;
    if (ph < 0) ph++;

    // trunk
    const a = ph * TAU,
      gather = cos(a - 5.8) * g,
      rear = P('rear'),
      low = P('low'),
      wag = P('shake') * sin(t * 26),
      pitch = -sin(a + 0.1) * 0.13 * g - clamp(acc * 0.007, -0.24, 0.24) + sin(a * 2) * 0.012 * go * (1 - g) + low * 0.55,
      rp = pitch - gather * 0.24 - rear,
      rm = gather * 0.22 + breath * 0.01 - rear * 0.12,
      rc = gather * 0.2 - rear * 0.1 + low * 0.1;
    pel.position.set(
      0,
      1.44 +
        g * (0.05 + 0.09 * cos(2 * a - 5.3)) +
        sin(a * 2 + 0.6) * 0.022 * go * (1 - g) +
        breath * 0.006 -
        P('drop') -
        low * 0.1 -
        P('back') * 0.12 -
        rear * 0.12,
      -0.56 - P('back') - rear * 0.12,
    );
    pel.rotation.set(rp, P('body') * 0.35, sin(a) * 0.04 * go * (1 - g) + wag * 0.05);
    mid.rotation.set(rm, P('body') * 0.3, wag * 0.05);
    chest.rotation.set(rc, P('body') * 0.35, -pel.rotation.z * 1.4 + wag * 0.06);
    tail.rotation.set(-0.2 - g * 0.6 - rear * 0.4 + sin(a * 2 - 1) * 0.2 * go + max(0, sin(t * 2.3)) ** 12 * sin(t * 30) * 0.4, wag * 0.5, 0);

    // where the chest has ended up, for the forelegs
    const m = rp + rm,
      cz = m + rc,
      cy0 = pel.position.y - 0.44 * sin(rp) + 0.02 * cos(rp) - 0.44 * sin(m),
      cz0 = pel.position.z + 0.44 * cos(rp) + 0.44 * cos(m);
    const duty = lerp(0.64, 0.25, g),
      reach = lerp(0.36, 0.76, g) * smooth(0.1, 0.9, abs(v));
    for (let i = 0; i < 2; i++) {
      const p = stride(ph + 1 - lerp(WALK[i], RUN[i], g), duty, reach, lerp(0.17, 0.42, g) * go),
        L = legs[i];
      if (p < was[i] - 0.3 && go > 0.5) M.step?.(i ? -0.175 : 0.175, 0.48 + step.z, g);
      was[i] = p;
      let fz = at('fl2')[3] + step.z + 0.2 * g,
        fy = at('fl2')[2] + step.y,
        fold = step.fold * go;
      if (i) {
        // the scrape: lift, reach, rake
        const q = (t * 1.5) % 1,
          on = P('paw'),
          up = q < 0.45;
        fz += on * lerp(-0.42, 0.34, ease(up ? q / 0.45 : 1 - (q - 0.45) / 0.55));
        fy += on * (up ? sin((q / 0.45) * PI) * 0.36 : 0);
        fold += on * (up ? sin((q / 0.45) * PI) : 0.25);
      }
      const sy = cy0 - 0.2 * cos(cz) - 0.12 * sin(cz),
        sz = cz0 - 0.2 * sin(cz) + 0.12 * cos(cz),
        tk = P('tuck') * (i ? 1 : 0.86),
        // folded: the hoof hangs under the elbow
        ty = -0.42,
        tz = 0.12 + i * 0.1;
      reachFor(lerp(fy - sy, ty * cos(cz) - tz * sin(cz), tk), lerp(fz - sz, ty * sin(cz) + tz * cos(cz), tk), FORE);
      L[0].rotation.x = bent[0] - cz;
      L[1].rotation.x = bent[1] - bent[0];
      L[2].rotation.x = fold * 1.1 - bent[1] * 0.8 * (1 - tk) + tk * 0.8;
    }
    for (let i = 0; i < 2; i++) {
      const p = stride(ph + 1 - lerp(WALK[i + 2], RUN[i + 2], g), duty, reach * 1.05, lerp(0.15, 0.34, g) * go),
        L = legs[i + 2];
      if (p < was[i + 2] - 0.3 && go > 0.5) M.step?.(i ? -0.195 : 0.195, -0.88 + step.z, g);
      was[i + 2] = p;
      const tilt = (lerp(-0.22, 0.5, step.push) + step.fold * 0.55) * go * lerp(0.7, 1.1, g) + P('back') * 0.6 + P('drop') * 0.7 + rear * 0.25,
        c = cos(tilt),
        s = sin(tilt),
        hy = at('hl3')[2] + step.y - (CANNON[0] * c - CANNON[1] * s),
        hz = at('hl3')[3] + step.z + 0.16 * g - (CANNON[0] * s + CANNON[1] * c),
        sy = pel.position.y - 0.12 * cos(rp) + 0.05 * sin(rp),
        sz = pel.position.z - 0.12 * sin(rp) - 0.05 * cos(rp);
      reachFor(hy - sy, hz - sz, HIND);
      L[0].rotation.x = bent[0] - rp;
      L[1].rotation.x = bent[1] - bent[0];
      L[2].rotation.x = tilt - bent[1];
      L[3].rotation.x = step.fold * go * 0.9 - tilt;
    }

    // neck and head. He levels the orchard against whatever his body does
    const nk =
        P('neck') -
        cz * 0.75 +
        g * 0.55 * (1 - smooth(0.5, 1, P('neck'))) +
        sin(a * 2 + 1) * 0.035 * go * (1 - g) +
        sin(a - 0.6) * 0.07 * g +
        breath * 0.012,
      calm = 1 - smooth(0.2, 0.8, abs(P('neck'))),
      ly = clamp(M.look, -0.9, 0.9) * calm,
      yw = P('yaw') + wag * 0.22;
    n1.rotation.set(nk * 0.36, yw * 0.55 + ly * 0.3, wag * 0.1);
    n2.rotation.set(nk * 0.34, yw * 0.3 + ly * 0.3, wag * 0.12);
    n3.rotation.set(nk * 0.3, yw * 0.15 + ly * 0.2, wag * 0.14);
    head.rotation.set(P('head') + breath * 0.015 - sin(a * 2 + 1) * 0.03 * go * (1 - g), ly * 0.35, P('roll') + wag * 0.2 + sin(t * 0.7) * 0.02);
    jaw.rotation.x = P('jaw') + max(0, sin(t * 1.5 - 0.6)) * 0.03 + calm * max(0, sin(t * 0.31)) ** 6 * (0.5 + 0.5 * sin(t * 7)) * 0.16; // he is usually chewing something
    mane.rotation.set(-cz * 0.4 - nk * 0.35 - v * 0.02 + sin(t * 1.5 - 0.8) * 0.02 + sin(a * 2) * 0.08 * go, 0, -wag * 0.4);

    // what hangs in him keeps swinging after he stops
    const d = min(dt, 0.04),
      dn = dt > 0 ? clamp((nk - pn) / dt, -9, 9) : 0,
      dy = dt > 0 ? clamp((yw - py) / dt, -9, 9) + turn : 0;
    pn = nk;
    py = yw;
    swingV += (-34 * swing - 2.6 * swingV + dn * 5 - acc * 0.22 + sin(a * 2) * go * 5) * d;
    swing = clamp(swing + swingV * d, -1.1, 1.1);
    sideV += (-34 * side - 2.6 * sideV - dy * 6 + sin(a) * go * 4) * d;
    side = clamp(side + sideV * d, -1.1, 1.1);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1;
      ant[i].rotation.set(breath * 0.008 - swingV * 0.006, s * P('spread') * 0.25, -s * (P('spread') * 0.5 + breath * 0.01) + sideV * 0.004);
      ears[i].rotation.set(P('ear') * 0.5, s * (P('ear') * 0.9 + (sin(t * 0.8 + i * 2) > 0.93 ? sin(t * 34) * 0.25 : 0)), -s * P('ear') * 0.35);
      eyes[i].scale.set(1, max(0.06, (sin(t * 0.7 + 1) > 0.985 ? 0.1 : 1) * M.eyes), 1);
      fringe[i].rotation.set(-v * 0.02, 0, s * (0.03 + g * 0.12 + sin(t * 1.7 + i) * 0.03) + side * 0.2);
    }
    for (const q of [pel, mid, chest, n1, n2, n3, head]) q.updateMatrix(); // rotations are enough for what follows
    qa.copy(pel.quaternion)
      .multiply(mid.quaternion)
      .multiply(chest.quaternion)
      .multiply(n1.quaternion)
      .multiply(n2.quaternion)
      .multiply(n3.quaternion);
    qa.multiply(head.quaternion);
    hung.forEach((h, i) => {
      qb.copy(qa)
        .multiply(ant[i < hung.length / 2 ? 0 : 1].quaternion)
        .invert();
      h.quaternion.setFromEuler(ea.set(swing * (1 + 0.15 * i) + sin(t * 1.1 + i) * 0.04, 0, side + sin(t * 1.3 + i * 2) * 0.05)).premultiply(qb);
    });
    // the hands are never all still at once
    grow = dt ? damp(grow, burn > 0.6 ? 1 : 0, 2.5, dt) : M.burn > 0.6 ? 1 : 0;
    hands.forEach(([h, w], i) => {
      const c = (P('curl') - 0.35) * 0.8 + 0.09 * sin(t * 1.4 + i * 2.1) + wag * 0.1;
      h.quaternion.setFromAxisAngle(va.copy(w), c);
    });
    // where every horn was, a hand opens
    for (const [L, k] of [
      [palms, grow],
      [horns, 1 - grow],
      [clings, 1 - grow],
    ])
      L.forEach((q, i) => q.scale.setScalar(max(0.001, smooth(0, 1, clamp(k * 1.5 - ((i * 0.37) % 1) * 0.5, 0, 1)))));

    burn = dt ? damp(burn, M.burn, 30, dt) : M.burn;
    crack = damp(crack, M.crack, 3, dt);
    u.uBurn.value = burn;
    u.uCrack.value = crack;
    bloom.visible = burn < 0.99;
    fire.visible = grow > 0.02;
    glow.color.setScalar(GLOW * (0.8 + 0.08 * breath + M.hot * 0.6 + grow * 0.12 * sin(t * 11)));
  };
  // the shape that shatters: he has knelt down, and the branches are bare
  M.bake = () => {
    M.burn = 1;
    M.crack = 1;
    M.pose('done', 0, 1);
    M.update(0, 0, 0);
    M.root.updateMatrixWorld(true);
    skel.update();
    lamps.visible = fire.visible = false;
    const o = skin.geometry.clone(),
      A = o.attributes.position,
      C = o.attributes.color,
      p = new T.Vector3();
    for (let i = 0; i < A.count; i++) {
      skin.applyBoneTransform(i, p.fromBufferAttribute(A, i));
      A.setXYZ(i, p.x, p.y, p.z);
      // the pieces have no painting on them, so what it said goes into their colours: gold leaf, moss, hair
      const c = [, [1.1, 0.8, 0.4], [0.5, 0.62, 0.2], [0.8, 0.45, 0.12]][Math.round(o.attributes.paint.getW(i) * 4)];
      if (c) C.setXYZ(i, C.getX(i) * c[0], C.getY(i) * c[1], C.getZ(i) * c[2]);
    }
    const q = o.toNonIndexed();
    q.computeVertexNormals();
    return new Map([[skin, q]]);
  };
  M.update(0, 0, 0);
}

/* ---------- things drawn many at a time, each blended between two poses ---------- */
class Twos extends T.InstancedMesh {
  // a, b: the two poses. o.glow: burns instead of taking light
  constructor(a, b, n, o = {}) {
    const g = unpack(SHAPES[a]).clone(),
      h = unpack(SHAPES[b]);
    g.setAttribute('p2', h.attributes.position);
    g.setAttribute('n2', h.attributes.normal);
    const mixAt = new T.InstancedBufferAttribute(new Float32Array(n), 1);
    g.setAttribute('ik', mixAt);
    const m = o.glow ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }) : pbr({ side: T.DoubleSide }, 'soft');
    if (o.glow) m.color.setScalar(o.glow);
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'attribute vec3 p2,n2; attribute float ik;\n' +
        s.vertexShader
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal=mix(objectNormal,n2,ik);')
          .replace('#include <begin_vertex>', 'vec3 transformed=mix(position,p2,ik);');
    };
    m.customProgramCacheKey = () => (o.glow ? 'twosglow' : 'twos');
    super(g, m, n);
    this.k = mixAt;
    this.frustumCulled = false;
  }
  set(i, x, y, z, yaw, tilt, s, k, sy = s) {
    O.position.set(x, y, z);
    O.rotation.set(tilt, yaw, 0, 'YXZ');
    O.scale.set(s, sy, s);
    O.updateMatrix();
    this.setMatrixAt(i, O.matrix);
    this.k.array[i] = k;
  }
  sent() {
    this.instanceMatrix.needsUpdate = this.k.needsUpdate = true;
  }
}
const O = new T.Object3D(),
  PETAL = (() => {
    const s = new T.Shape();
    s.moveTo(0, -0.36);
    for (const [x, y] of [[0.17, -0.12], [0.24, 0.12], [0.13, 0.36], [0, 0.24], [-0.13, 0.36], [-0.24, 0.12], [-0.17, -0.12]]) s.lineTo(x, y); // prettier-ignore
    return new T.ShapeGeometry(s).rotateX(-PI / 2);
  })(),
  FRUIT = fruit();
PETAL.userData.keep = FRUIT.userData.keep = 1;
// a peach: a cleft down one side, a dimple where the stem goes in, two leaves. One geometry, so every one of them is one draw
function fruit() {
  const body = new T.IcosahedronGeometry(0.66, 3),
    parts = [],
    [deep, ripe, pale, bark, leaf, tip] = [0xb5482c, 0xe88a3a, 0xf6cf78, 0x3a2416, 0x3f5a24, 0x8aa04a].map((c) => new T.Color(c)),
    c = new T.Color();
  const push = (g, shade) => {
    g = g.index ? g.toNonIndexed() : g;
    const P = g.attributes.position,
      C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      shade(P.getX(i), P.getY(i), P.getZ(i));
      C.set([c.r, c.g, c.b], i * 3);
    }
    parts.push([P.array, g.attributes.normal.array, g.attributes.uv.array, C]);
  };
  const P = body.attributes.position,
    N = body.attributes.normal,
    cleft = (x, y, z) => (z > 0 ? Math.exp(-((x / 0.13) ** 2)) * Math.min(1, z * 3) : 0);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      k = 1 - 0.13 * cleft(x, y, z) - 0.2 * Math.exp(-(x * x + z * z) / 0.03) * (y > 0 ? 1 : 0.3);
    N.setXYZ(i, x / 0.66 + (x > 0 ? -0.9 : 0.9) * cleft(x, y, z), y / 0.66, z / 0.66);
    P.setXYZ(i, x * k, y * k * 0.93, z * k);
  }
  push(body, (x, y, z) => {
    const blush = clamp(0.5 + x * 0.55 + y * 0.5 + sin(x * 9 + z * 7) * 0.12, 0, 1);
    c.copy(pale).lerp(ripe, Math.min(1, blush * 1.7)).lerp(deep, clamp(blush * 1.5 - 0.65, 0, 0.85));
    c.lerp(deep, 0.6 * cleft(x, y, z));
  });
  push(new T.CylinderGeometry(0.035, 0.055, 0.34, 5).rotateZ(-0.25).translate(0.03, 0.62, 0), () => c.copy(bark));
  for (const s of [-1, 1]) {
    const g = new T.PlaneGeometry(0.62, 0.3, 4, 2).rotateX(-PI / 2),
      Q = g.attributes.position;
    for (let i = 0; i < Q.count; i++) {
      const u = Q.getX(i) / 0.62 + 0.5;
      Q.setXYZ(i, u * 0.62, sin(u * PI) * 0.12 - Math.abs(Q.getZ(i)) * -0.25, Q.getZ(i) * Math.max(0.01, sin(u * PI)) ** 0.8);
    }
    push(g.rotateY(s * 1.1 + (s > 0 ? 0 : PI * 0.2)).translate(0.02, 0.66, 0), (x, y, z) => c.copy(leaf).lerp(tip, clamp(Math.hypot(x, z) * 1.6, 0, 1)));
  }
  const g = new T.BufferGeometry();
  ['position', 'normal', 'uv', 'color'].forEach((name, k) => {
    const L = parts.map((p) => p[k]),
      all = new Float32Array(L.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of L) all.set(a, at), (at += a.length);
    g.setAttribute(name, new T.BufferAttribute(all, name === 'uv' ? 2 : 3));
  });
  return g;
}
const PINK = [0xffffff, 0xffc4d8, 0xf58fb0],
  GOLDS = [0xffd36a, 0xffffff, 0xb8741c];

/* ---------- the fight. g is the game ---------- */
const front = (e, d) => [e.x + sin(e.face) * d, e.z + cos(e.face) * d];
const FIRST = {
  cage: 'Do stay. Everybody stays.',
  stampede: 'Family! Come and say hello.',
  fruit: 'Please. Have something. I insist.',
  grasp: 'They only want to help.',
};
const SEQ = [
  ['reap', 'cross', 'fruit', 'cage', 'stamp', 'lap', 'stampede', 'shed'],
  ['cross', 'grasp', 'reap', 'stampede', 'cage', 'stamp', 'lap', 'fruit'],
];

export function stagStart(g, B) {
  const e = g.bossEnter(B, 5.2, B.x, B.z - 12.6),
    M = e.m,
    port = g.cam.aspect < 1;
  e.desc = 4.7;
  e.fix = true;
  e.seen = {};
  M.pose('rest', 0, 1);
  M.step = (x, z, hard) => tread(g, e, x, z, hard);
  const q = port ? 1.5 : 1;
  // from the floor, looking up at him coming
  g.film(
    5,
    (k) => {
      const u = ease(clamp(k / 0.62, 0, 1)),
        w = ease(clamp((k - 0.5) / 0.4, 0, 1));
      return [
        B.x + lerp(-4.6, 5.2, u) * q,
        lerp(0.7, 4.4, u) + w * 0.8,
        B.z + lerp(3.2, 7.6, u) + w * 1.2 + (port ? 4 : 0),
        e.x,
        lerp(5.6, 4.6, w),
        e.z + 1.4,
      ];
    },
    0.5,
    0.8,
  );
  g.cine.lock = true;
  sfx('choir');
  const on = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  on(2.5, () => {
    M.pose('bow');
    g.ui.say('Oh, a guest. How kind. And what have you brought me?');
  });
  on(4.1, () => M.pose('rest'));
  on(4.8, () => (e.immune = false));
}
// a hoof comes down
function tread(g, e, x, z, hard) {
  if (g.boss !== e) return;
  const X = e.x + (cos(e.face) * x + sin(e.face) * z) * SIZE,
    Z = e.z + (-sin(e.face) * x + cos(e.face) * z) * SIZE;
  g.fx.dust(X, Z, hard > 0.5 ? 5 : 2, hard > 0.5 ? 1 : 0.6, 0xf2e4ea);
  g.shake(hard > 0.5 ? 0.3 : 0.2);
  sfx('hoof', hard > 0.5 ? 0.6 : 0.35, g.pan(e.x));
  if (hard > 0.5 && e.phase > 1) g.fx.burst(X, 0.3, Z, 3, [0xff8a2a, 0xffd070], 4);
}
// he sheds a little all the time: petals first, embers later
function drift(g, e, dt) {
  if (Math.random() > dt * 14) return;
  const h = e.m.now(),
    low = clamp(h[K.neck] / 2, 0, 1),
    [x, z] = front(e, 2.6 + low * 3),
    a = rand(-3.4, 3.4);
  g.fx.mote(x + cos(e.face) * a, 8.2 - low * 5.4 + rand(-1, 1), z - sin(e.face) * a, {
    c: e.phase > 1 ? pick([0xff8a2a, 0xffc45a]) : pick(PINK),
    vx: rand(-1, 1),
    vz: rand(-1, 1),
    vy: e.phase > 1 ? rand(0.4, 1.6) : -1.1,
    s: rand(0.16, 0.34),
    l: rand(1.2, 2.2),
    drag: 0.5,
    k: e.phase > 1 ? 0 : 1,
  });
}

export function stagThink(g, e, dt, d, ang, go) {
  const p = g.p,
    M = e.m,
    B = e.B;
  // go thin where he hides you, but never in a film
  const see = SEE.value;
  see.set(p.x, 1.1 + g.hero.lift, p.z, damp(see.w, g.cine ? 0 : 1, 6, dt));
  drift(g, e, dt);
  if (e.desc > 0) {
    // the walk in
    e.desc -= dt;
    const left = B.z - 4.2 - e.z;
    if (left > 0) e.z += min(left, 4 * dt * clamp(left / 0.8, 0.12, 1));
    M.look = damp(M.look, 0, 3, dt);
    return;
  }
  e.next -= dt;
  const f = e.hp / e.max,
    off = angDiff(e.face, ang);
  M.look = damp(M.look, e.show ? 0.35 : p.dead ? 0 : clamp(off, -0.85, 0.85), 3.5, dt); // in his film he plays to the camera
  M.crack = e.phase === 1 ? (1 - f) * 0.3 : 0.45 + (0.5 - f) * 0.9;
  M.eyes = damp(M.eyes, e.phase > 1 ? 1.25 : 0.7, 3, dt);
  if (p.dead) return;
  if (e.phase === 1 && f < 0.5) return burnAway(g, e);
  if (!e.busy) {
    // between moves he comes round to you, all of him, and walks
    e.face += clamp(off * 3, -1.7, 1.7) * dt;
    if (d > 6 && abs(off) < 0.9) go(e.face, e.d.spd * e.sp * (e.phase > 1 ? 1.3 : 1));
  }
  if (e.next > 0) return;
  const c = moves(g, e),
    seq = SEQ[e.phase - 1],
    k = e.force ?? seq[e.i++ % seq.length];
  e.force = null;
  if (FIRST[k] && !e.seen[k]) {
    e.seen[k] = 1;
    g.ui.say(FIRST[k]);
  }
  MOVES[k](g, e, c);
}

// the shared tools for writing a move, and a few that only something this size needs
function moves(g, e) {
  const c = g.bossTurn(e),
    { at, live, p, B, q } = c;
  e.busy = true;
  const end = c.end;
  c.end = (t, open = 0) => {
    end(t, open);
    at(t + open, () => {
      e.busy = false;
      e.fix = true;
    });
  };
  c.aim = () => atan2(p.x - e.x, p.z - e.z);
  c.turn = (f, t) => {
    const f0 = e.face,
      df = angDiff(f0, f);
    let k = 0;
    g.tasks.push((s) => {
      if (!live()) return false;
      k = min(1, k + s / (t * q));
      e.face = f0 + df * ease(k);
      return k < 1;
    });
  };
  // how far he can go that way before the edge
  c.room = (f) => {
    const x = e.x - B.x,
      z = e.z - B.z,
      R = B.r - 2.6,
      b = x * sin(f) + z * cos(f);
    return max(4, -b + Math.sqrt(max(0, b * b - x * x - z * z + R * R)));
  };
  // straight ahead, through anything
  c.dash = (f, len, v, dmg, done) => {
    let l = len,
      hit = false;
    e.face = f;
    sfx('heavy');
    sfx('hoof');
    g.tasks.push((s) => {
      if (!live()) return false;
      wake(g, e, f, s, 1.5);
      const w = min(l, v * e.sp * s * clamp(l / 2.2, 0.3, 1));
      l -= w;
      e.x += sin(f) * w;
      e.z += cos(f) * w;
      if (!hit && g.hero.lift < 2.4 && g.blow(e, (x, z) => stagHit(e, x, z), dmg, 'boss', 'cross')) {
        hit = true;
        const s = sin(f) * (p.z - e.z) - cos(f) * (p.x - e.x) > 0 ? -1 : 1;
        p.vx += sin(f) * 9 + cos(f) * s * 9;
        p.vz += cos(f) * 9 - sin(f) * s * 9;
      }
      if (l > 0.05) return true;
      g.fx.dust(...front(e, 2.5), 12, 3, 0xd8c2ae);
      g.fx.claws(...front(e, 0.6), f, 5, 2.6, 0x3a2418, e.phase > 1 ? 0xff8a3a : 0xffc8a8);
      g.shake(0.45);
      done?.();
      return false;
    });
  };
  // to a place, at a walk or a trot. t: how long he may take
  c.walk = (x, z, t, back) => {
    const x0 = e.x,
      z0 = e.z;
    let k = 0;
    if (!back && hypot(x - x0, z - z0) > 1.5) c.turn(atan2(x - x0, z - z0), min(0.5, t * 0.3));
    g.tasks.push((s) => {
      if (!live()) return false;
      k = min(1, k + s / (t * q));
      e.x = lerp(x0, x, ease(k));
      e.z = lerp(z0, z, ease(k));
      return k < 1;
    });
  };
  return c;
}
// Something in the fight that can be struck like a creature: branches of the cage, fruit on the floor.
// It has no life of its own: `draw` moves it, `snap` is what happens when it breaks (also when the fight ends).
function thing(g, x, z, r, hp, name, snap) {
  const root = new T.Group();
  const e = {
    kind: 'thing',
    d: { spd: 1, r, xp: 0, name },
    m: {
      root,
      body: root,
      mat: { userData: { u: { uFlash: { value: 0 }, uFlashC: { value: new T.Color(0xffffff) }, uRim: { value: new T.Color(0) } } } },
      atk: 0,
      h: 2,
      update: () => {
        e.x = x; // rooted: nothing pulls it, throws it or lifts it
        e.z = z;
        e.vx = e.vz = e.y = e.vy = e.stun = e.kb = 0;
      },
      free: () => root.removeFromParent(),
    },
    x, z, hx: x, hz: z, vx: 0, vz: 0, y: 0, hp, max: hp, r, face: 0, st: 'chase', t: 0, cd: 9, stun: 0, vuln: 0, bleed: 0, shield: 0, flash: 0, mv: 0,
    plat: g.bossAt, pack: 'boss', elite: null, name, dmg: 0, ph: 0, sp: 1, size: 1, kb: 0, pz: 0, guard: 0, broke: 0, fear: 0, emp: 0,
    snap: () => {
      if (e.gone) return;
      e.gone = e.dead = true;
      g.foes = g.foes.filter((f) => f !== e);
      root.removeFromParent();
      if (g.boss) snap(e);
    },
  }; // prettier-ignore
  root.position.set(x, 0, z);
  g.scene.add(root);
  g.foes.push(e);
  return e;
}
const clear = (L) => {
  for (const f of L)
    if (!f.gone) {
      f.gone = f.dead = true;
      f.m.free();
    }
};

// the outside of the floor is his. It fills towards the middle until he sets off
function band(g, B, r0, lead, dur) {
  const R = B.r - 0.25;
  return g.fx.add(null, dur, (k) => {
    const t = k * dur;
    g.fx.warnings.add(false, B.x, B.z, 0, 0.07, R, 0, 9, min(1, t / lead), DANGER, min(1, t * 6, (dur - t) * 4), 1, r0);
  });
}
// a ring of force along the floor: jump it, roll through it, or be far enough away
function shock(g, x, z, R, v, dmg) {
  const from = { x, z }, edge = 0.5,
    seed = rand(1);
  let done = false,
    n = 0;
  return g.fx.add(null, (R - 1) / v, (k) => {
    const r = 1 + (R - 1) * k,
      fade = min(1, (1 - k) * 5);
    // dust and broken paving, low enough to jump, with the red line under it that says so
    g.fx.wall(x, z, 0, TAU, r, 1.15 * fade, k * 0.5, 0x8d7466, 0xf0dccb, fade, seed, 2);
    g.fx.wall(x, z, 0, TAU, r + 0.05, 0.4 * fade, k * 0.5, DANGER, 0xffb09a, fade, seed + 0.4);
    if (k * 26 > n) {
      n++;
      for (let i = 0; i < 3; i++) {
        const a = rand(TAU);
        g.fx.mote(x + sin(a) * r, 0.2, z + cos(a) * r, { c: pick([0xffe0c0, 0xffffff]), vy: 2.4, s: 0.5, l: 0.35 });
      }
    }
    if (!done && fade > 0.4) {
      g.fx.warnings.add(false, x, z, 0, 0.075, r + edge, 0, PI, 1, DANGER, fade, 0, r - edge);
      const inside = (a, b) => abs(hypot(a - x, b - z) - r) < edge;
      if (g.hero.lift < 0.7) done = g.blow(from, inside, dmg, 'boss', 'shock');
    }
  });
}

const MOVES = {
  // antlers laid along the floor and carried right across
  reap(g, e, { at, end, pose, mark, aim, turn, p, dm, two }) {
    const n = two ? 3 : 2,
      beat = 1.3;
    for (let k = 0; k < n; k++)
      at(k * beat, () => {
        const f = aim(),
          t = 1,
          s = k % 2,
          r = 9.5, half = 1.08,
          x = e.x,
          z = e.z;
        turn(f, 0.45);
        pose('cock', s);
        mark('cone', x, z, { r, half, yaw: f, dur: t, tell: 'Antler sweep' });
        sfx('warn', t / e.sp);
        at(t - 0.13, () => pose('reap', s));
        at(t, () => {
          sweep(g, e, { x, z }, f, 9.6, 1.12, s ? -1 : 1);
          sfx('heavy');
          g.shake(0.45);
          g.blow(e, (X, Z) => g.hero.lift < 1.6 && hypot(X - x, Z - z) < r && abs(angDiff(f, atan2(X - x, Z - z))) < half, dm * 1.15, 'boss', 'reap');
        });
      });
    end(n * beat + 0.1, 1.2);
  },
  // right across the floor
  cross(g, e, { at, end, pose, mark, aim, turn, room, dash, dm, two, q }) {
    const n = two ? 3 : 2,
      t = 1.05,
      beat = 2.15;
    for (let k = 0; k < n; k++)
      at(k * beat, () => {
        const f = aim();
        turn(f, 0.55);
        pose('paw');
        mark('line', e.x, e.z, { ...stagLane(e, f, room(f)), dur: t, tell: 'Antler charge' });
        sfx('warn', t * q);
        at(t - 0.1, () => pose('charge'));
        at(t, () => dash(f, room(f), 27, dm * 1.3, () => pose('skid')));
      });
    end((n - 1) * beat + t + 0.95 / q, 1.25);
  },
  // up on his hind legs, and down
  stamp(g, e, { at, end, pose, mark, aim, turn, dm, two }) {
    const n = two ? 3 : 2,
      beat = 1.62;
    for (let k = 0; k < n; k++)
      at(k * beat, () => {
        const f = aim(),
          t = 1.12,
          r = 4.5,
          x = e.x + sin(f) * 2,
          z = e.z + cos(f) * 2;
        turn(f, 0.4);
        pose('rear');
        mark('circle', x, z, { r, dur: t, tell: 'Hoof slam' });
        sfx('warn', t / e.sp);
        at(t - 0.14, () => pose('slam'));
        at(t, () => {
          g.shake(0.9);
          land(g, e, x, z, 4.4);
          g.post.wave(x, 0.3, z, 1.2, g.cam);
          sfx('big');
          sfx('hoof');
          g.buzz(30);
          g.blow(e, (X, Z) => hypot(X - x, Z - z) < r, dm * 1.25, 'boss', 'stamp');
          e.marks.push(shock(g, x, z, two ? 17 : 14, 9.5, dm * 0.6));
        });
      });
    end(n * beat + 0.25, 1.3);
  },
  // Fruit. Some of it bursts where it lands; some lies there and ripens, and can be sent back to him
  fruit(g, e, { at, end, pose, mark, live, p, B, dm, two, q }) {
    const n = two ? 9 : 7,
      L = [],
      T0 = 0.65,
      fall = 1.15,
      ripe = 3.6;
    pose('shake');
    at(T0 + 0.5, () => pose('rest'));
    const mat = pbr({ roughness: 0.4 }, 'soft'),
      m = new T.InstancedMesh(FRUIT, mat, n);
    mat.color.setScalar(0.95);
    m.frustumCulled = false;
    m.castShadow = true;
    at(T0, () => {
      sfx('bolt');
      const [cx, cz] = front(e, 2.4);
      for (let i = 0; i < n; i++) {
        const near = i < 3,
          a = rand(TAU),
          r = near ? 1.2 + i * 2.1 : rand(3, B.r - 3),
          o = near ? p : B,
          w = g.world.clampPos({ x: o.x + sin(a) * r, z: o.z + cos(a) * r }, 1.4);
        const f = { x0: cx + rand(-3, 3), z0: cz + rand(-1, 1), x: w.x, z: w.z, keep: i % 2 === 0, t: -i * 0.09, s: 1 };
        L.push(f);
        at(i * 0.09, () => {
          const r = f.keep ? 1.6 : 2.3;
          mark('circle', f.x, f.z, { r, dur: fall, tell: 'Falling fruit' });
          at(fall, () => {
            g.fx.dust(f.x, f.z, 5, 1.2, 0xe4cdb8);
            g.fx.crack(f.x, f.z, 1.5, 1.2);
            sfx('boom', 0.5, g.pan(f.x));
            g.blow(e, (X, Z) => hypot(X - f.x, Z - f.z) < r, dm * (f.keep ? 0.55 : 0.85), 'boss', 'fruit');
            if (!f.keep) return pop(f, 2.2);
            f.low = 1;
            const warn = mark('circle', f.x, f.z, { r: 2.8, dur: ripe, a: 0.65, tell: 'Cut the fruit' });
            f.foe = thing(g, f.x, f.z, 0.75, 1, 'Windfall', () => {
              g.fx.kill(warn);
              serve(f);
            });
          });
        });
      }
      g.tip('fruit', 'Strike the fruit on the ground to send it back');
    });
    const pop = (f, r) => {
      f.s = 0;
      // it was very ripe
      g.fx.splat(f.x, f.z, r * 0.95, 0xd9822b, 0xfff0c0, 0.8);
      g.fx.crest(f.x, f.z, 0.3, r * 0.9, 1.2, 0xc9741e, 0xfff0c0, { dur: 0.4, lean: 0.5, of: 0 });
      g.fx.scatter(6, f.x, 0.6, f.z, 14, [0xe8892a, 0xffb04a, 0xffe8b0], 6, { up: 1.3, g: 14, drag: 0.8, s0: 0.18, s1: 0.42, l0: 0.5, l1: 0.8 });
      g.fx.ring(f.x, f.z, r, 0xffc88a, 0.3);
      sfx('shatter');
      g.shake(0.2);
    };
    // back to where it came from
    const serve = (f) => {
      f.hit = 0;
      f.sx = f.x;
      f.sz = f.z;
      sfx('finish');
      g.freeze = max(g.freeze, 0.05);
      g.p.um = min(100, g.p.um + 8);
    };
    let t = 0;
    const it = g.fx.add(m, (T0 + n * 0.09 + fall + ripe + 1.2) * q, () => {
      m.count = n;
      for (let i = 0; i < n; i++) {
        const f = L[i];
        O.rotation.set(0, i, 0);
        O.scale.setScalar(0);
        if (f) {
          const k = clamp(f.t / fall, 0, 1);
          if (f.hit >= 0) {
            const u = f.hit,
              [hx, hz] = front(e, 1);
            O.position.set(lerp(f.sx, hx, u), lerp(0.6, 3.4, u) + sin(u * PI) * 2.6, lerp(f.sz, hz, u));
            O.rotation.set(t * 14, i, 0);
            O.scale.setScalar(f.s);
          } else if (f.t > 0) {
            O.position.set(lerp(f.x0, f.x, k), f.low ? 0.55 : 7.5 * (1 - k * k) + sin(k * PI) * 2.4 + 0.5 * k, lerp(f.z0, f.z, k));
            const age = f.t - fall,
              beat = f.low ? 1 + 0.12 * max(0, sin(age * age * 2.4)) + age * 0.05 : 1;
            O.scale.set(f.s * beat, f.s * (f.low ? 1 - 0.25 * Math.exp(-age * 6) * cos(age * 22) : 1.1) * beat, f.s * beat);
          }
        }
        O.updateMatrix();
        m.setMatrixAt(i, O.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    });
    e.marks.push(it);
    g.tasks.push((s) => {
      if (it.dead || g.boss !== e) {
        clear(L.filter((f) => f.foe).map((f) => f.foe));
        g.foes = g.foes.filter((f) => !(f.kind === 'thing' && f.gone));
        return false;
      }
      t += s;
      for (const f of L) {
        f.t += s / q;
        if (f.foe && !f.foe.gone && f.t > fall + ripe) {
          // left too long. This runs on after the move is over
          clear([f.foe]);
          g.foes = g.foes.filter((k) => k !== f.foe);
          pop(f, 2.7);
          g.blow(e, (X, Z) => hypot(X - f.x, Z - f.z) < 2.8, dm * 0.95, 'boss', 'burst');
        }
        if (f.hit === undefined || !f.s) continue;
        f.hit += s * 2.6;
        if (f.hit < 1) continue;
        f.s = 0;
        const [hx, hz] = front(e, 1);
        g.fx.burst(hx, 3, hz, 16, [0xff6a4a, 0xffd25e, 0xffffff], 9);
        g.fx.shards(hx, 3, hz, 8, GOLDS, 6);
        sfx('crit', 1.2);
        g.shake(0.35);
        e.vuln = max(e.vuln, 1.6);
        e.kx += sin(e.face) * -2.5;
        g.harm(e, e.max * 0.024);
      }
      return true;
    });
    end(T0 + n * 0.09 + fall + 0.35, two ? 1.1 : 1.5);
  },
  // Antlers into the floor, and up they come round you. Cut a way out before they close
  cage(g, e, { at, end, pose, mark, aim, turn, walk, room, p, dm, two, q }) {
    const N = 12,
      R = 4.1,
      edge = 0.9,
      t0 = 1.15,
      hold = two ? 3.1 : 3.7,
      w = g.world.clampPos({ x: p.x + g.in.mx * 1.2, z: p.z + g.in.my * 1.2 }, 5),
      arms = [],
      a0 = rand(1);
    const f0 = aim();
    turn(f0, 0.45);
    pose('lift');
    // room to put his head down
    const need = clamp(9.6 - hypot(w.x - e.x, w.z - e.z), 0, min(6, room(f0 + PI) - 4 + 1e-3));
    if (need > 0.4) walk(e.x - sin(f0) * need, e.z - cos(f0) * need, 0.6, 1);
    sfx('warn', t0 * q);
    at(0.5, () => pose('plant'));
    at(0.72, () => {
      const [x, z] = front(e, 5.6);
      g.shake(0.7);
      sfx('big');
      land(g, e, x, z, 3.6);
    });
    for (let i = 0; i < N; i++) {
      const a = a0 + (i / N) * TAU,
        x = w.x + sin(a) * R,
        z = w.z + cos(a) * R;
      arms.push({ a, x, z, up: 0, k: 0, lean: 0 });
    }
    // The branches rise as one ring. A gap opens only after a cut.
    mark('circle', w.x, w.z, { r: R + edge, inner: R - edge, dur: t0, a: 0.9, tell: 'Thorn cage' });
    const m = new Twos('bud', 'open', N);
    m.castShadow = true;
    let t = -t0,
      inside = false,
      shut = false,
      free = false,
      it = null;
    at(t0, () => {
      sfx('boom');
      sfx('shatter');
      g.shake(0.6);
      g.blow(e, (X, Z) => abs(hypot(X - w.x, Z - w.z) - R) < edge, dm * 0.5, 'boss', 'cage');
      inside = hypot(p.x - w.x, p.z - w.z) < R;
      if (inside) g.ui.toast('Cut your way out', 2200);
      for (const o of arms) {
        g.fx.dust(o.x, o.z, 4, 0.9);
        o.foe = thing(g, o.x, o.z, 0.72, max(1, e.baseLife * 0.011), 'Bough', () => {
          o.cut = 1;
          g.fx.shards(o.x, 1.4, o.z, 7, GOLDS, 6);
          g.fx.burst(o.x, 1.6, o.z, 6, two ? [0xff8a2a, 0xffd070] : PINK, 6);
          sfx('chain');
        });
      }
      mark('circle', w.x, w.z, { r: R, dur: hold, a: 0.8, tell: 'Cage closing' });
      at(hold - 0.12, () => (shut = true));
      at(hold, () => {
        g.shake(0.8);
        sfx('big');
        g.fx.crest(w.x, w.z, R, 0.4, 2.8, two ? 0x7a2a10 : 0x9c3f63, two ? 0xffc868 : 0xffe9ea, { dur: 0.4, lean: -0.5, of: 5 }); // it shuts
        land(g, e, w.x, w.z, R * 0.8);
        g.blow(e, (X, Z) => hypot(X - w.x, Z - w.z) < R, dm * 1.7, 'boss', 'close');
        inside = false;
      });
      pose('tug');
    });
    it = g.fx.add(m, (t0 + hold + 0.9) * q, () => {
      arms.forEach((o, i) => {
        const s = o.up * (1 - 0.12 * sin(i * 5));
        // they lean in over you, fingers working
        m.set(i, o.x, -3.4 * (1 - o.up), o.z, o.a + PI, 0.08 + o.lean, 0.92 + 0.1 * sin(i * 3), clamp(o.k, 0, 1), max(0.01, s * 1.05));
      });
      m.sent();
    });
    e.marks.push(it);
    g.tasks.push((s) => {
      if (it.dead || g.boss !== e) {
        clear(arms.filter((o) => o.foe).map((o) => o.foe));
        g.foes = g.foes.filter((f) => !(f.kind === 'thing' && f.gone));
        return false;
      }
      t += s / q;
      const over = t > hold + 0.25;
      if (over && !arms.done) {
        arms.done = 1;
        clear(arms.map((o) => o.foe).filter(Boolean));
        g.foes = g.foes.filter((f) => !(f.kind === 'thing' && f.gone));
      }
      arms.forEach((o, i) => {
        o.up = damp(o.up, t > 0 && !o.cut && !over ? 1 : 0, o.cut ? 9 : over ? 6 : 15, s);
        o.k = damp(o.k, shut ? 0 : two ? 0.6 + 0.4 * sin(t * 5 + i * 1.7) : 0.12 + 0.12 * sin(t * 3 + i), 9, s);
        o.lean = damp(o.lean, shut && !over ? 0.62 : 0.05 + 0.1 * clamp(t / hold, 0, 1) + (o.foe?.flash || 0) * 0.12, shut ? 22 : 8, s);
      });
      // a gap only lets you through where something has been cut
      if (inside && !leaping(p)) {
        const X = p.x - w.x,
          Z = p.z - w.z,
          d = hypot(X, Z),
          a = atan2(X, Z),
          gap = arms.some((o) => o.cut && abs(angDiff(o.a, a)) < 0.3);
        if (d > R + 0.5 && (gap || d > R + 2.5)) inside = false;
        else if (d > R - 0.75 && !gap) {
          p.x = w.x + (X / d) * (R - 0.75);
          p.z = w.z + (Z / d) * (R - 0.75);
        }
        if (!inside && !free) {
          // he had put his weight into that
          free = true;
          g.num(p, 'Free', 'heal');
          e.vuln = max(e.vuln, (hold - t + 2.2) * q);
        }
      } else if (inside && hypot(p.x - w.x, p.z - w.z) > R + 0.5) inside = false;
      return true;
    });
    end(t0 + hold + 0.15, 1.35);
  },
  // once round the rim, then through the middle
  lap(g, e, { at, end, pose, mark, aim, walk, turn, room, dash, live, p, B, dm, two, q }) {
    const R = B.r - 3.4,
      a0 = atan2(e.x - B.x, e.z - B.z) || 0,
      out = clamp((R - hypot(e.x - B.x, e.z - B.z)) / 7, 0.35, 1.3),
      dir = angDiff(a0, atan2(p.x - B.x, p.z - B.z)) > 0 ? -1 : 1, // the long way to you first
      v = two ? 23 : 21,
      dur = (TAU * R) / v,
      lead = out + 0.75;
    walk(B.x + sin(a0) * R, B.z + cos(a0) * R, out);
    at(out - 0.1, () => {
      turn(a0 + (dir * PI) / 2, 0.45);
      pose('paw');
    });
    e.marks.push(band(g, B, R - 2.4, lead * q, (lead + dur) * q));
    g.ui.toast('Come in from the edge', 2200);
    sfx('warn', lead * q);
    at(lead, () => {
      pose('charge');
      g.bossHum(e, 'stampede');
      let a = a0,
        k = 0,
        n = 0,
        hit = 0;
      g.tasks.push((s) => {
        if (!live()) return false;
        const w = (v / R) * e.sp * s;
        k += w;
        a += dir * w;
        hit -= s;
        e.x = B.x + sin(a) * R;
        e.z = B.z + cos(a) * R;
        e.face = a + dir * (PI / 2 + 0.06);
        wake(g, e, e.face, s, 1.5);
        if (hit <= 0 && g.hero.lift < 2.4 && g.blow(e, (x, z) => stagHit(e, x, z), dm * 1.2, 'boss', 'lap')) {
          hit = 0.8;
          p.vx -= sin(a) * 14;
          p.vz -= cos(a) * 14;
        }
        // it comes off him as he goes
        if (k > n * (two ? 0.36 : 0.46)) {
          n++;
          g.shoot(B.x + sin(a) * (R - 2), B.z + cos(a) * (R - 2), a + PI + rand(-0.45, 0.45), two ? 6.6 : 5.6, dm * 0.5, 0.34, { l: 3.6, shooter: 'boss', move: 'lapShot', look: boltOf(e) });
          shedding(g, e, 4.5, 4, 4);
        }
        return k < TAU;
      });
    });
    const t1 = lead + dur + 0.02,
      t2 = 1.0;
    at(t1, () => {
      const f = aim();
      pose('paw');
      turn(f, 0.4);
      mark('line', e.x, e.z, { ...stagLane(e, f, room(f)), dur: t2, tell: 'Antler charge' });
      sfx('warn', t2 * q);
      at(t2 - 0.1, () => pose('charge'));
      at(t2, () => dash(f, room(f), 28, dm * 1.3, () => pose('skid')));
    });
    end(t1 + t2 + 1.15 / q, 1.4);
  },
  // he calls the family. They run in lanes; stand where nobody is running
  stampede(g, e, { at, end, pose, mark, walk, turn, p, B, dm, two }) {
    const waves = two ? 3 : 2,
      W = 3.3,
      t = 1.25,
      beat = 1.95,
      run = 1.5,
      T0 = 1.25;
    walk(B.x, B.z - (B.r - 7.6), 0.95);
    at(0.9, () => {
      turn(0, 0.35);
      pose('bellow');
      sfx('choir');
      sfx('alert_hart');
    });
    for (let k = 0; k < waves; k++)
      at(T0 + k * beat, () => {
        const yaw = [0, k % 4 === 1 ? PI / 2 : -PI / 2][k % 2],
          sx = cos(yaw),
          sz = -sin(yaw), // across the lanes
          mine = clamp(Math.round(((p.x - B.x) * sx + (p.z - B.z) * sz) / W), -4, 4),
          open = new Set(),
          dirs = Math.random() < 0.5 ? 1 : -1,
          step = abs(mine + dirs) > 3 ? -dirs : dirs;
        open.add(mine + step);
        open.add(clamp(mine - step * 2, -4, 4));
        open.add(((mine + step * 4 + 13) % 9) - 4);
        open.delete(mine);
        const L = [];
        for (let i = -4; i <= 4; i++)
          if (!open.has(i)) {
            const o = i * W,
              half = Math.sqrt(max(4, B.r * B.r - o * o)),
              x = B.x + sx * o,
              z = B.z + sz * o;
            L.push([x, z, half, rand(-1.2, 1.2)]);
            mark('line', x - sin(yaw) * half, z - cos(yaw) * half, { len: half * 2, w: W - 0.4, yaw, dur: t, tell: 'Stampede' });
          }
        sfx('warn', t / e.sp);
        at(t - 0.25, () => {
          const m = new Twos('reach', 'tuck', L.length, { glow: 1.15 });
          let done = false;
          g.bossHum(e, 'stampede');
          g.shake(0.5);
          e.marks.push(
            g.fx.add(m, run + 0.35, (u) => {
              L.forEach(([x, z, half, o], i) => {
                const s = lerp(-B.r - 9, B.r + 9, u) + o,
                  st = u * 7 + i * 0.37,
                  hop = abs(sin(st * PI)),
                  near = min(1, max(0, (half + 2.4 - abs(s)) / 2.2)), // they arrive at the edge and are gone at the other
                  X = x + sin(yaw) * s,
                  Z = z + cos(yaw) * s;
                m.set(i, X, hop * 0.5, Z, yaw, cos(st * PI * 2) * 0.09, 1.55 * near, 0.5 - 0.5 * cos(st * TAU));
                if (near > 0.5 && Math.random() < 0.3) g.fx.mote(X, 0.4, Z, { c: 0xffd9a0, s: 0.9, l: 0.4, vy: 1 });
                if (done || near < 0.6 || g.hero.lift > 1.6) return;
                const inside = (a, b) =>
                  abs((a - X) * sin(yaw) + (b - Z) * cos(yaw)) < 2 &&
                  abs((a - X) * cos(yaw) - (b - Z) * sin(yaw)) < W / 2 - 0.2;
                const from = { x: X - sin(yaw) * 3, z: Z - cos(yaw) * 3 };
                if (g.blow(from, inside, dm * 1.05, 'boss', 'stampede')) done = true;
              });
              m.sent();
            }),
          );
        });
        at(t + 0.1, () => (sfx('hoof'), g.shake(0.4)));
        at(t + 0.45, () => sfx('hoof', 0.7));
      });
    end(T0 + waves * beat + 0.75, 1.2);
  },
  // Like a dog out of a river. Everything leaves him, hangs there, and comes home again
  shed(g, e, { at, end, pose, mark, home, p, dm }) {
    const t0 = 1.15,
      T1 = 4.4,
      arms = 6,
      rows = 6,
      n = arms * rows,
      dir = Math.random() < 0.5 ? 1 : -1,
      a0 = rand(TAU),
      gone = new Uint8Array(n);
    home(0.9);
    pose('shake');
    at(0.9, () => mark('circle', e.x, e.z, { r: 3.5, dur: 0.8, tell: 'Shedding petals' }));
    sfx('choir');
    at(t0 + 0.55, () => {
      const m = new T.InstancedMesh(PETAL, new T.MeshBasicMaterial({ color: 0xffd3e2, side: T.DoubleSide }), n),
        back = new T.InstancedMesh(PETAL, new T.MeshBasicMaterial({ color: DANGER, side: T.DoubleSide }), n),
        x = e.x,
        z = e.z;
      m.add(back);
      m.frustumCulled = back.frustumCulled = false;
      g.fx.gust(x, z, 0, 4.4, TAU, 0xb5476f, 0xffe9ea, { layers: 3 });
      g.fx.blast(x, z, 4, 0x9c3f63, 0xffe9ea);
      g.shake(0.4);
      sfx('bolt');
      g.blow(e, (X, Z) => hypot(X - x, Z - z) < 3.5, dm * 0.8, 'boss', 'shed');
      e.marks.push(
        g.fx.add(m, T1, (u) => {
          const t = u * T1;
          for (let i = 0; i < n; i++) {
            const arm = i % arms,
              row = (i / arms) | 0,
              // out fast, slow at the end of the string, home again
              k = clamp((t - row * 0.13) / (T1 - 0.9), 0, 1),
              r = 1 + 12.5 * sin(PI * k) ** 0.8,
              a = a0 + (arm / arms) * TAU + dir * (k * 1.9 + row * 0.055),
              X = x + sin(a) * r,
              Z = z + cos(a) * r,
              on = !gone[i] && k > 0 && k < 1;
            O.position.set(X, 0.95 + sin(t * 5 + i) * 0.12, Z);
            O.rotation.set(sin(t * 6 + i) * 0.5, a + t * 3 + i, sin(t * 7 + i * 2) * 0.4, 'YXZ');
            O.scale.setScalar(on ? 1.9 : 0);
            O.updateMatrix();
            m.setMatrixAt(i, O.matrix);
            O.scale.setScalar(on ? 2.5 : 0);
            O.position.y -= 0.06;
            O.updateMatrix();
            back.setMatrixAt(i, O.matrix);
            if (on && hypot(p.x - X, p.z - Z) < 0.72 && !g.avoidBolt()) {
              gone[i] = 1;
              g.hurt(dm * 0.5, { x: X, z: Z, kind: 'boss' }, null, 'return');
              g.fx.burst(X, 1, Z, 6, PINK, 5);
            }
          }
          m.instanceMatrix.needsUpdate = back.instanceMatrix.needsUpdate = true;
        }),
      );
    });
    at(t0 + 1.1, () => pose('bellow'));
    at(t0 + 2.6, () => pose('rest'));
    end(t0 + T1 * 0.62, 1.7);
  },
  // the hands come up for you, one after another
  grasp(g, e, { at, end, pose, mark, turn, aim, p, dm, q }) {
    const n = 11,
      gap = 0.34,
      t = 0.95,
      L = [];
    turn(aim(), 0.5);
    pose('beckon');
    sfx('choir');
    const m = new Twos('open', 'bud', n);
    m.castShadow = true;
    e.marks.push(
      g.fx.add(m, (0.4 + n * gap + t + 1.1) * q, (u) => {
        const T0 = u * (0.4 + n * gap + t + 1.1);
        for (let i = 0; i < n; i++) {
          const o = L[i],
            s = o ? T0 - o.t : -1;
          if (s < -0.1) {
            m.set(i, 0, -9, 0, 0, 0, 0.01, 0);
            continue;
          }
          // up open, shut on whatever is there, and slowly down
          const up = s < 0.16 ? ease(clamp((s + 0.1) / 0.26, 0, 1)) : 1 - ease(clamp((s - 0.6) / 0.45, 0, 1));
          m.set(i, o.x, -4 * (1 - up), o.z, o.yaw, -0.1, 1.35, ease(clamp((s - 0.02) / 0.14, 0, 1)), max(0.01, 1.15 * up));
        }
        m.sent();
      }),
    );
    for (let k = 0; k < n; k++)
      at(0.4 + k * gap, () => {
        const w = g.world.clampPos(
            { x: p.x + g.in.mx * 2.4 + (k % 3 ? rand(-1.3, 1.3) : 0), z: p.z + g.in.my * 2.4 + (k % 3 ? rand(-1.3, 1.3) : 0) },
            1,
          ),
          r = 2.05;
        mark('circle', w.x, w.z, { r, dur: t, tell: 'Grasping hands' });
        if (k % 3 === 0) pose(k % 2 ? 'beckon' : 'reveal');
        L[k] = { x: w.x, z: w.z, yaw: rand(TAU), t: 0.4 + k * gap + t };
        at(t, () => {
          g.fx.dust(w.x, w.z, 4, 1);
          g.fx.blast(w.x, w.z, 1.7, 0x6b2410, 0xffb45a, 0.4);
          g.fx.scatter(FLAME, w.x, 0.5, w.z, 5, [0xff8a2a, 0xffd070], 4, { up: 1.1, g: -1.5, l0: 0.3, l1: 0.6, s0: 0.5, s1: 0.9 });
          sfx('boom', 0.7, g.pan(w.x));
          g.shake(0.22);
          if (g.blow(e, (X, Z) => hypot(X - w.x, Z - w.z) < r, dm * 0.95, 'boss', 'grasp')) p.mx = p.mz = 0;
        });
      });
    end(0.4 + n * gap + t * 0.6, 1.3);
  },
};

/* ---------- the blossom goes ---------- */
function burnAway(g, e) {
  const M = e.m,
    port = g.cam.aspect < 1,
    q = port ? 1.55 : 1.05;
  g.bossDrop(e);
  tidy(g);
  e.phase = 2;
  e.immune = e.fix = e.busy = e.show = true;
  e.next = 5.1;
  e.i = 0;
  e.vuln = 0;
  g.bolts = [];
  const s = (e.face = atan2(g.p.x - e.x, g.p.z - e.z) + 0.85);
  g.film(
    4.7,
    (k) => {
      const u = ease(clamp((k - 0.3) / 0.6, 0, 1)),
        r = lerp(10.5, 9.6, u) * q,
        a = s + 0.6 - u * 0.35;
      return [e.x + sin(a) * r, lerp(7.6, 5.2, u), e.z + cos(a) * r, e.x + sin(s) * 1.8, lerp(6.6, 7.2, u), e.z + cos(s) * 1.8];
    },
    0.35,
    0.8,
  );
  g.cine.lock = true;
  M.pose('burn');
  sfx('shatter');
  g.shake(0.6);
  g.freeze = 0.12;
  const on = (t, f) => g.after(t, () => g.boss === e && !e.dead && f()),
    top = (n, c, v) => {
      for (let i = 0; i < n; i++) {
        const a = rand(-3.8, 3.8),
          [x, z] = front(e, 2.6 + rand(-1, 1.6));
        g.fx.mote(x + cos(e.face) * a, 7.4 + rand(-1.3, 1.4), z - sin(e.face) * a, {
          c: pick(c),
          vy: rand(0.5, 1) * v,
          vx: rand(-1, 1),
          s: rand(0.6, 1.7),
          l: rand(0.5, 1.1),
          k: 2,
          drag: 1,
        });
      }
    };
  let t = 0;
  g.tasks.push((dt) => {
    if (g.boss !== e || e.dead) return false;
    t += dt;
    M.burn = clamp((t - 0.5) / 1.7, 0, 1);
    M.hot = sin(clamp((t - 0.4) / 2.4, 0, 1) * PI) * 1.5;
    if (t > 0.4 && t < 2.2) top(3, [0xff8a2a, 0xffd070, 0xff5a2a], 5);
    return t < 3;
  });
  on(0.45, () => {
    sfx('big');
    g.post.kick = 0.7;
    g.post.wash = 0.2;
  });
  on(1.5, () => {
    setMood(2, { phase: 2 });
    sfx('shatter');
    g.shake(0.9);
    g.post.wave(e.x, 6, e.z, 2.2, g.cam);
    g.fx.ring(e.x, e.z, 13, 0xffb060, 0.9);
    g.fx.crack(e.x, e.z, 4.5, 30);
    land(g, e, e.x, e.z, 6);
    g.fx.crest(e.x, e.z, 1, 9, 3.2, 0x1a0602, 0xff7a1a, { dur: 0.9, lean: 0.25, of: 4 });
    g.fx.scatter(LEAFLET, e.x, 4, e.z, 40, [...PINK, 0x3a2018], 10, { r: 2.5, g: 1.6, l0: 1.2, l1: 2.4 });
  });
  on(2.1, () => {
    M.pose('reveal');
    g.ui.say('I was fed by hand, you see. I kept the hands. It seemed polite.');
    sfx('choir');
  });
  on(4.4, () => {
    e.immune = e.busy = e.show = false;
    M.pose('rest');
  });
}
// whatever is still standing on the floor goes at once
function tidy(g) {
  const L = g.foes.filter((f) => f.kind === 'thing');
  clear(L);
  if (L.length) g.foes = g.foes.filter((f) => f.kind !== 'thing');
}

/* ---------- the end of him, and what was at the bottom of it ---------- */
export function stagDie(g, e) {
  const M = e.m,
    fx = g.fx,
    port = g.cam.aspect < 1;
  tidy(g);
  g.bossFell(e);
  SEE.value.w = 0;
  g.slow = 0.5;
  g.freeze = 0.22;
  g.post.kick = 1;
  g.post.wash = 0.4;
  g.buzz(120);
  const q = port ? 1.5 : 1.05,
    s = (e.face = atan2(g.p.x - e.x, g.p.z - e.z) + 0.85),
    y0 = e.y || 0,
    b0 = M.burn,
    END = 2.5; // on the slowed clock
  const [cx, cz] = front(e, 1.2);
  g.film(
    9.6,
    (k) => {
      const u = ease(min(1, k / 0.5)),
        w = ease(clamp((k - 0.58) / 0.16, 0, 1)), // then right down to the small thing in the wreckage
        r = lerp(lerp(14, 10, u) * q, port ? 4.7 : 4.2, w),
        a = s + 0.75 - u * 0.5 - max(0, k - 0.58) * 0.5;
      return [
        cx + sin(a) * r,
        lerp(lerp(7, 3.4, u), 1.3, w),
        cz + cos(a) * r,
        lerp(e.x + sin(s) * 1.6, cx, w),
        lerp(lerp(4.6, 3, u), 0.95, w),
        lerp(e.z + cos(s) * 1.6, cz, w),
      ];
    },
    0.25,
    0.9,
  );
  g.cine.lock = true;
  sfx('big');
  sfx('shatter');
  setMood(0);
  g.shake(1.1);
  fx.shards(e.x, 4, e.z, 40, [0xffffff, 0xffd98a, 0xffc4d8], 9);
  M.pose('kneel');
  M.step = null;
  M.crack = 1;
  e.kx = e.kz = e.sqv = 0;
  let t = 0;
  g.tasks.push((dt) => {
    if (t >= END) return false;
    t += dt;
    M.look = damp(M.look, 0, 4, dt);
    M.burn = max(b0, clamp(t / 0.8, 0, 1));
    M.eyes = lerp(1.2, 0.05, clamp((t - 1.3) / 0.8, 0, 1));
    M.root.position.set(e.x, y0 * max(0, 1 - t * 2), e.z);
    M.root.rotation.set(0, e.face, 0);
    M.root.scale.setScalar(1);
    const w = clamp((t - END + 0.5) / 0.5, 0, 1);
    M.mat.userData.u.uFlashC.value.set(0xffe2b0).multiplyScalar(1.8);
    M.mat.userData.u.uFlash.value = w ** 5 * 0.6;
    M.update(g.time + e.ph, dt, 0);
    if (Math.random() < 0.5) {
      const a = rand(-3, 3);
      fx.mote(cx + cos(s) * a, rand(1, 6), cz - sin(s) * a, { c: pick([0xffc45a, 0xffeec0]), vy: rand(1, 3), s: rand(0.12, 0.32), l: 0.9, drag: 1 });
    }
    return true;
  });
  g.after(0.55, () => {
    g.ui.say('No more, please. I have been full for such a long time.');
    sfx('choir');
  });
  g.after(0.75, () => {
    sfx('land');
    g.shake(0.7);
    fx.dust(cx, cz, 18, 4, 0xd8c2ae);
    fx.blast(cx, cz, 5, 0x7a4a4e, 0xffe0d4, 0.7);
    // his knees come down, and the crown lets go of everything on it
    fx.crack(cx, cz, 5, 4, 0.5, 0xffa040);
    fx.crest(cx, cz, 1.5, 5.5, 1.8, 0xc7587f, 0xffe9ea, { of: 5, dur: 0.8, lean: 0.7 });
    fx.scatter(LEAFLET, cx, 5, cz, 46, PINK, 9, { r: 2.6, up: 0.7, g: 1.5, l0: 1.4, l1: 2.6 });
  });
  g.after(1.35, () => M.pose('done'));
  for (const [k, v] of [
    [0.35, 0.4],
    [1.1, 0.3],
    [1.6, 0.4],
    [2, 0.5],
    [2.25, 0.7],
  ])
    g.after(k, () => {
      fx.shards(cx, 2.5 + rand(2), cz, 12, [0xffffff, 0xffd98a, 0xffd36a], 6);
      g.shake(v);
      sfx('hit', 0.8);
    });
  g.after(END, () => {
    g.slow = 1;
    g.freeze = 0.1;
    fx.shatter('boss:stag', M.root, 0, 0, 1.7, 0.45);
    fx.sparks(cx, 2.5, cz, 60, [0xffc45a, 0xfff0c0, 0xb0406f], 22);
    fx.crack(cx, cz, 3.4, 9);
    g.post.wave(cx, 2, cz, 2.4, g.cam);
    g.post.wash = 0.5;
    g.post.kick = 1;
    g.shake(1.1);
    g.buzz(120);
    fx.ring(cx, cz, 14, 0x6b2468, 1);
    fx.blast(cx, cz, 8, 0x4a1c4a, 0xffe9ea, 1.1);
    fx.crest(cx, cz, 0.8, 8, 3.4, 0xc7587f, 0xffe9ea, { of: 5, dur: 1.1, lean: 0.5 });
    fx.scatter(LEAFLET, cx, 3.4, cz, 50, PINK, 13, { r: 2, up: 0.9, g: 1.5, l0: 1.4, l1: 2.8 });
    fx.seal(cx, cz, 5, 2, 0xffd98a);
    petalsDown(g, cx, cz);
    fawn(g, cx, cz, s);
    M.root.visible = false;
    g.after(3.2, () => g.bossSpoils(e)); // it gets the stage to itself for a moment
  });
}
// blossom, one last time
function petalsDown(g, x, z) {
  const n = 70,
    m = new T.InstancedMesh(PETAL, new T.MeshBasicMaterial({ color: 0xffd3e2, side: T.DoubleSide }), n),
    L = Array.from({ length: n }, () => [x + rand(-7, 7), rand(4, 11), z + rand(-7, 7), rand(0.8, 1.5), rand(TAU)]);
  m.frustumCulled = false;
  g.fx.add(m, 9, (k) => {
    const t = k * 9;
    L.forEach(([X, Y, Z, v, w], i) => {
      const y = max(0.07, Y - t * v),
        on = y > 0.08 ? 1 : 0;
      O.position.set(X + sin(t * 1.6 + w) * 0.5 * on, y, Z + cos(t * 1.2 + w) * 0.3 * on);
      O.rotation.set(sin(t * 2 + w) * 0.7 * on, w + t * on, 0, 'YXZ');
      O.scale.setScalar(0.62 * min(1, t * 4) * min(1, (1 - k) * 4));
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
}
// It was never very big. It looks at you, thinks about it, and goes
function fawn(g, x, z, s) {
  const m = new Twos('stand', 'bound', 1),
    B = g.world.lay.P[g.bossAt],
    dur = 8,
    f0 = s + 0.95;
  m.castShadow = true;
  // away from the middle, by the shortest way out
  let away = atan2(x - B.x, z - B.z) || s;
  if (abs(angDiff(away, s)) < 0.7) away = s + 1.1;
  g.fx.add(m, dur, (k) => {
    const t = k * dur,
      up = ease(clamp((t - 0.7) / 1.1, 0, 1)), // it has to remember how legs work
      wob = (1 - ease(clamp((t - 1.6) / 1.4, 0, 1))) * sin(t * 9) * 0.06,
      go = max(0, t - 3.2),
      f = f0 + angDiff(f0, away) * ease(clamp((t - 2.6) / 0.6, 0, 1)),
      r = go * 6.5,
      hop = (go * 1.9) % 1,
      air = go > 0 ? sin(hop * PI) : 0,
      gone = clamp((dur - 1.2 - t) / 1.2, 0, 1);
    m.set(
      0,
      x + sin(away) * r,
      lerp(-0.62, 0, up) + air * 0.75,
      z + cos(away) * r,
      f,
      wob - air * 0.05 + (go > 0 ? (0.5 - hop) * -0.3 : 0),
      0.92 * max(0.001, go > 0 ? gone : 1),
      air,
      0.92 * lerp(0.75, 1, up) * max(0.001, go > 0 ? gone : 1),
    );
    m.sent();
    if (go > 0 && Math.random() < 0.4)
      g.fx.mote(x + sin(away) * r, 0.7 + air, z + cos(away) * r, { c: pick([0xffe2b0, 0xffffff]), vy: 0.8, s: 0.28, l: 0.7 });
  });
}

// what turns up in the middle of the fight: the two-shaped flowers, and the fruit
let early;
export function stagWarm() {
  if (!early) {
    const a = new Twos('bud', 'open', 1),
      fruit = new T.InstancedMesh(FRUIT, pbr({}, 'soft'), 1);
    a.castShadow = fruit.castShadow = true;
    early = [a, new Twos('reach', 'tuck', 1, { glow: 1.15 }), fruit];
  }
  return early;
}
