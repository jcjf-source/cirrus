// The kit of parts every place is built from: a mesh builder, one painted atlas, one material, and the props themselves.
import { T, pbr, relief, TAU, lerp, clamp, rng, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { unpack } from './mesh.js';
import M from './mesh/places.js';
import CITADEL from './mesh/citadel.js';
import { standHere } from './stands.js';
import { TREES } from './mesh/placetrees.js';

/* ---------- painted atlas ---------- */
// Bands across a 1024 x 2640 sheet. Each repeats sideways, so a beam of any length can wear one. [top, bottom] in pixels.
const SHEET = 2640;
const BAND = {
  plain: [4, 36],
  worn: [48, 172],
  block: [184, 340],
  tile: [352, 508],
  dan: [520, 600],
  raft: [612, 656],
  lat: [668, 764],
  plank: [776, 850],
  lac: [862, 938],
  text: [950, 1020],
  leaf: [1036, 1268],
  vein: [1280, 1444],
  ashlar: [1456, 1684],
  bough: [1696, 1928],
  aged: [1940, 2104],
  blocks: [2116, 2628],
};
let atlas = null;
function paint() {
  if (atlas) return atlas;
  const S = 1024,
    c = document.createElement('canvas'),
    x = c.getContext('2d', { willReadFrequently: true }),
    R = rng(77);
  c.width = S;
  c.height = SHEET;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, S, SHEET);
  const band = (k, f) => {
      const [a, b] = BAND[k];
      x.save();
      x.beginPath();
      x.rect(0, a - 5, S, b - a + 10);
      x.clip();
      x.translate(0, a);
      f(b - a);
      x.restore();
    },
    fill = (col, X, Y, w, h) => {
      x.fillStyle = col;
      x.fillRect(X, Y, w, h);
    },
    disc = (col, X, Y, r) => {
      x.fillStyle = col;
      x.beginPath();
      x.arc(X, Y, r, 0, TAU);
      x.fill();
    },
    wrap = (X, w, f) => {
      f(X);
      if (X + w > S) f(X - S);
    };
  const stains = (n, H, dark) => {
    for (let i = 0; i < n; i++) {
      const w = R(6, 40),
        h = R(8, H * 0.8),
        y = R(-10, H),
        l = R(0.02, 0.09);
      wrap(R(S), w, (X) => fill(R() < dark ? `rgba(96,80,150,${l})` : `rgba(255,255,255,${l * 2})`, X, y, w, h));
    }
  };
  band('worn', (H) => {
    fill('#efecf6', 0, -5, S, H + 10);
    stains(220, H, 0.7);
    x.strokeStyle = 'rgba(80,60,130,.35)';
    for (let i = 0; i < 9; i++) {
      let X = R(40, S - 40),
        Y = R(-5, H * 0.4);
      x.lineWidth = R(1, 2.6);
      x.beginPath();
      x.moveTo(X, Y);
      for (let k = 0; k < 6; k++) x.lineTo((X += R(-14, 14)), (Y += R(6, 20)));
      x.stroke();
    }
  });
  band('block', (H) => {
    fill('#8a80ae', 0, -5, S, H + 10);
    for (let j = 0; j < 3; j++) {
      const h = H / 3,
        n = 8;
      for (let i = 0; i < n; i++) {
        const w = S / n,
          v = 214 + R(40);
        wrap((i + (j % 2) * 0.5) * w, w, (X) => {
          fill(`rgb(${v - 8},${v - 13},${v})`, X + 3, j * h + 3, w - 6, h - 5);
          fill('rgba(255,255,255,.55)', X + 3, j * h + 3, w - 6, 5);
        });
      }
    }
    stains(120, H, 0.6);
  });
  band('tile', (H) => {
    // courses of round tiles; ridge light on the west side of each
    fill('#8d86a6', 0, -5, S, H + 10);
    const n = 16,
      w = S / n;
    for (let i = 0; i < n; i++) {
      const g = x.createLinearGradient(i * w, 0, (i + 1) * w, 0);
      g.addColorStop(0, '#55506e');
      g.addColorStop(0.22, '#e9e6f6');
      g.addColorStop(0.42, '#ffffff');
      g.addColorStop(0.66, '#a39cbe');
      g.addColorStop(0.72, '#58526f');
      g.addColorStop(1, '#77708f');
      fill(g, i * w, -5, w + 1, H + 10);
    }
    for (let j = 0; j < 7; j++) {
      const y = (j / 7) * H;
      fill('rgba(40,30,80,.5)', 0, y, S, 4);
      fill('rgba(255,255,255,.35)', 0, y + 5, S, 3);
    }
  });
  band('dan', (H) => {
    // dancheong: lotus ends, striped collars and a running cloud between them
    fill('#1f8f86', 0, -5, S, H + 10);
    fill('#0f5f6d', 0, H * 0.72, S, H);
    for (let i = 0; i < 4; i++) {
      const X = i * 256;
      [
        ['#d8475c', 0, 30],
        ['#fff4df', 30, 8],
        ['#f2b23e', 38, 14],
        ['#2b4fae', 52, 18],
        ['#fff4df', 70, 5],
      ].forEach(([col, a, w]) => {
        fill(col, X + a, -5, w, H + 10);
        fill(col, X + 256 - a - w, -5, w, H + 10);
      });
      for (let k = 0; k < 8; k++)
        disc(k % 2 ? '#f7a6b8' : '#e2506a', X + 128 + Math.cos((k / 8) * TAU) * 19, H / 2 + Math.sin((k / 8) * TAU) * 19, 13);
      disc('#fff4df', X + 128, H / 2, 13);
      disc('#f2b23e', X + 128, H / 2, 8);
      for (const s of [-1, 1]) {
        disc('#7fd6bd', X + 128 + s * 43, H * 0.5, 9);
        disc('#1f8f86', X + 128 + s * 43, H * 0.5, 4);
      }
    }
    fill('rgba(255,240,205,.9)', 0, -5, S, 9);
  });
  band('raft', (H) => {
    fill('#7e2c48', 0, -5, S, H + 10);
    for (let i = 0; i < 16; i++) {
      const X = i * 64 + 32;
      disc('#17736f', X, H / 2, 21);
      disc('#fff4df', X, H / 2, 16);
      disc('#d8475c', X, H / 2, 12);
      disc('#f2b23e', X, H / 2, 5);
    }
  });
  band('lat', (H) => {
    fill('#ffe9b4', 0, -5, S, H + 10);
    x.strokeStyle = '#6d2e4a';
    x.lineWidth = 7;
    for (let i = -4; i < 36; i++) {
      x.beginPath();
      x.moveTo(i * 32, -5);
      x.lineTo(i * 32 + H + 10, H + 5);
      x.moveTo(i * 32 + H + 10, -5);
      x.lineTo(i * 32, H + 5);
      x.stroke();
    }
    for (let i = 0; i < 4; i++) fill('#8f3352', i * 256 - 8, -5, 16, H + 10);
    fill('#8f3352', 0, -5, S, 13);
    fill('#8f3352', 0, H - 8, S, 14);
  });
  band('plank', (H) => {
    for (let j = 0; j < 4; j++) {
      const v = R(196, 240);
      fill(`rgb(${v},${v - 6},${v - 2})`, 0, (j * H) / 4, S, H / 4 + 6);
      for (let k = 0; k < 40; k++)
        wrap(R(S), 120, (X) => fill(`rgba(70,40,90,${(k % 7) * 0.02 + 0.03})`, X, (j * H) / 4 + (k % 9) * 2 + 1, 60 + (k % 5) * 15, 1.6));
      fill('#5a4774', 0, (j * H) / 4 - 1, S, 3);
      for (let i = 0; i < 3; i++) fill('#5a4774', ((i / 3 + j * 0.13) % 1) * S, (j * H) / 4, 3, H / 4);
    }
  });
  band('lac', (H) => {
    // black lacquer, with a tide of gold wire laid into it
    fill('#3b2b8c', 0, -5, S, H + 10);
    fill('#2a1d6a', 0, H * 0.6, S, H);
    x.strokeStyle = '#ffd98a';
    for (let i = 0; i < 16; i++)
      for (let k = 0; k < 3; k++) {
        x.lineWidth = 4 - k * 0.7;
        x.strokeStyle = `rgba(255,${206 + k * 12},${110 + k * 20},1)`;
        x.beginPath();
        x.arc(i * 64 + 32, H + 4, 34 - k * 10, Math.PI, TAU);
        x.stroke();
      }
    for (let i = 0; i < 8; i++) {
      const X = i * 128 + 64;
      x.lineWidth = 3.5;
      x.strokeStyle = '#ffd98a';
      x.beginPath();
      x.arc(X - 12, 20, 10, 0.4, TAU * 0.86);
      x.arc(X + 10, 16, 13, Math.PI, TAU * 1.1);
      x.stroke();
    }
    fill('#ffd98a', 0, -5, S, 8);
  });
  band('text', (H) => {
    // ten thousand names, all in the same hand
    fill('#f1edf9', 0, -5, S, H + 10);
    x.strokeStyle = '#6c5b9c';
    x.lineWidth = 2.4;
    for (let i = 0; i < 64; i++)
      for (let j = 0; j < 4; j++) {
        const X = i * 16 + 3,
          Y = j * (H / 4) + 3,
          k = j % 2;
        x.beginPath();
        // one syllable, then the other, for ever
        x.moveTo(X, Y + 1);
        if (k) {
          x.lineTo(X + 4, Y + 1);
          x.lineTo(X, Y + 8);
          x.moveTo(X + 3, Y + 4);
          x.lineTo(X + 6, Y + 8);
        } else {
          x.lineTo(X + 5, Y + 1);
          x.lineTo(X + 5, Y + 7);
        }
        x.moveTo(X + 8.5, Y);
        x.lineTo(X + 8.5, Y + 9);
        x.moveTo(X + 8.5, Y + 4);
        x.lineTo(X + 11, Y + 4);
        if (!k) x.rect(X + 2, Y + 10, 6, 3);
        x.stroke();
      }
  });
  // the same petals over a violet shade and over a plain one
  const petals = (ground, tone) => (H) => {
    // thousands of petals, dark ones first, so a round puff reads as a branch in flower
    fill(ground, 0, -5, S, H + 10);
    for (let i = 0; i < 1500; i++) {
      const k = Math.min(4, (i / 300) | 0),
        q = R(9, 17) * (k > 3 ? 0.75 : 1),
        a = R(TAU),
        y = R(-6, H + 6);
      wrap(R(S), q, (X) => {
        x.fillStyle = tone[k];
        x.beginPath();
        x.ellipse(X, y, q, q * 0.55, a, 0, TAU);
        x.fill();
      });
    }
  };
  band('leaf', petals('#b9a6c8', ['#a58fc0', '#c3aed0', '#e4d4e4', '#ffffff', '#ffffff']));
  band('bough', petals('#cfc0bf', ['#c2b1b0', '#d8cac8', '#eae0dd', '#ffffff', '#fffaf4']));
  band('vein', (H) => {
    // ivory marble: clouds, grey veins, and the breaks mended with gold
    fill('#f3ece0', 0, -5, S, H + 10);
    for (let i = 0; i < 90; i++) {
      const q = R(20, 70),
        y = R(-10, H + 10),
        l = R(0.03, 0.09),
        a = R(3);
      wrap(R(S), q, (X) => {
        x.fillStyle = i % 3 ? `rgba(150,138,120,${l})` : `rgba(255,253,246,${l * 3})`;
        x.beginPath();
        x.ellipse(X, y, q, q * 0.35, a, 0, TAU);
        x.fill();
      });
    }
    const wander = (n, step, w, col, X0, Y0, dir) => {
      let X = X0,
        Y = Y0;
      x.strokeStyle = col;
      x.lineWidth = w;
      x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(X, Y);
      const seedled = [];
      for (let k = 0; k < n; k++) {
        dir += R(-0.75, 0.75);
        x.lineTo((X += Math.cos(dir) * step), (Y += Math.sin(dir) * step));
        seedled.push([X, Y, dir]);
      }
      x.stroke();
      return seedled;
    };
    for (let i = 0; i < 26; i++) wander(9, 13, R(0.7, 1.8), 'rgba(120,110,104,.3)', R(S), R(H), R(TAU));
    for (let i = 0; i < 7; i++) {
      const X = 70 + i * 140 + R(-30, 30),
        Y = R(H * 0.1, H * 0.6),
        d = R(0.4, 2.6),
        n = 7;
      // the same walk twice: a brown bed, then the gold in it
      const pts = [[X, Y]];
      let a = d;
      for (let k = 0; k < n; k++) {
        a += R(-0.8, 0.8);
        const p = pts[pts.length - 1];
        pts.push([p[0] + Math.cos(a) * 17, p[1] + Math.sin(a) * 14]);
      }
      for (const [w, col] of [
        [11, 'rgba(84,64,40,.08)'],
        [6.5, 'rgba(84,62,36,.16)'],
        [2.8, '#c89a42'],
        [1.3, '#ebc678'],
      ]) {
        x.strokeStyle = col;
        x.lineWidth = w;
        x.beginPath();
        pts.forEach((p, k) => (k ? x.lineTo(...p) : x.moveTo(...p)));
        x.stroke();
      }
    }
  });
  band('ashlar', (H) => {
    // dressed blocks, each cut a little differently, weather running down them
    fill('#94897a', 0, -5, S, H + 10);
    const n = 8;
    for (let j = 0; j < 4; j++) {
      const h = H / 4;
      for (let i = 0; i < n; i++) {
        const w = S / n,
          v = 205 + R(38);
        wrap((i + (j % 2) * 0.5) * w, w, (X) => {
          fill(`rgb(${v},${v - 7},${v - 20})`, X + 2, j * h + 2, w - 4, h - 4);
          fill('rgba(255,250,236,.22)', X + 2, j * h + 2, w - 4, 3);
          fill('rgba(70,56,40,.14)', X + 2, j * h + h - 8, w - 4, 6);
        });
      }
    }
    for (let i = 0; i < 90; i++) {
      const w = R(5, 26),
        l = R(0.03, 0.12);
      wrap(R(S), w, (X) => fill(i % 3 ? `rgba(74,62,46,${l * 0.6})` : `rgba(255,248,230,${l * 1.6})`, X, R(-10, H * 0.7), w, R(H * 0.15, H * 0.6)));
    }
  });
  band('aged', (H) => {
    // the same marble where nobody came to mend it: grey veins, open cracks, rain and lamp soot
    fill('#efe9de', 0, -5, S, H + 10);
    for (let i = 0; i < 150; i++) {
      const q = R(12, 44),
        y = R(-10, H + 10),
        l = R(0.03, 0.08),
        a = R(3);
      wrap(R(S), q, (X) => {
        x.fillStyle = i % 3 ? `rgba(112,100,86,${l})` : `rgba(255,253,246,${l * 2.4})`;
        x.beginPath();
        x.ellipse(X, y, q, q * 0.75, a, 0, TAU);
        x.fill();
      });
    }
    for (let i = 0; i < 30; i++) {
      const w = R(8, 26),
        l = R(0.02, 0.06);
      wrap(R(S), w, (X) => fill(`rgba(64,52,40,${l})`, X, R(-10, H * 0.5), w, R(H * 0.2, H * 0.8)));
    }
    x.lineJoin = 'round';
    for (let i = 0; i < 34; i++) {
      const deep = i > 23;
      let X = R(S),
        Y = R(H),
        a = R(TAU);
      const pts = [[X, Y]];
      for (let k = 0; k < (deep ? 6 : 9); k++) pts.push([(X += Math.cos((a += R(-0.8, 0.8))) * 14), (Y += Math.sin(a) * 13)]);
      for (const [w, col] of deep ? [[5, 'rgba(60,48,38,.14)'], [1.7, 'rgba(44,36,30,.8)']] : [[R(0.7, 1.7), 'rgba(104,96,92,.32)']]) {
        x.strokeStyle = col;
        x.lineWidth = w;
        x.beginPath();
        pts.forEach((p, k) => (k ? x.lineTo(...p) : x.moveTo(...p)));
        x.stroke();
      }
    }
  });
  band('blocks', (H) => {
    // the walls of those places: many courses of small stone, no two the same, some lost, plaster still clinging here and there
    fill('#6f6659', 0, -5, S, H + 10);
    const rows = 11,
      h = H / rows;
    for (let j = 0; j < rows; j++) {
      let X = R(-90, 0);
      const cut = [];
      while (X < S - 40) cut.push((X += R(70, 150)));
      cut.forEach((a, i) => {
        const b = i + 1 < cut.length ? cut[i + 1] : cut[0] + S,
          v = R() < 0.07 ? 150 : 196 + R(48);
        wrap(a, b - a, (Q) => {
          fill(`rgb(${v},${v - 6},${v - 17})`, Q + 1.5, j * h + 1.5, b - a - 3, h - 3);
          fill('rgba(255,250,236,.3)', Q + 1.5, j * h + 1.5, b - a - 3, 2.5);
          fill('rgba(60,48,36,.2)', Q + 1.5, j * h + h - 6, b - a - 3, 4.5);
        });
      });
    }
    for (let i = 0; i < 26; i++) {
      const q = R(26, 110),
        y = R(H),
        f = R() < 0.6;
      wrap(R(S), q, (X) => {
        x.fillStyle = f ? 'rgba(236,229,214,.55)' : 'rgba(92,78,62,.16)';
        x.beginPath();
        for (let k = 0; k < 9; k++) x.lineTo(X + Math.cos(k * 0.7) * q * (0.6 + 0.4 * Math.sin(k * 2.3 + i)), y + Math.sin(k * 0.7) * q * 0.55 * (0.6 + 0.4 * Math.cos(k * 1.7 + i)));
        x.fill();
      });
    }
    // rain has run down from the top, and soot
    for (let i = 0; i < 46; i++) {
      const w = R(4, 22),
        l = R(0.04, 0.13);
      wrap(R(S), w, (X) => fill(`rgba(58,46,36,${l})`, X, R(-10, H * 0.5), w, R(H * 0.1, H * 0.5)));
    }
    x.lineJoin = 'round';
    for (let i = 0; i < 12; i++) {
      let X = R(S),
        Y = R(H),
        a = R(TAU);
      x.strokeStyle = 'rgba(40,32,26,.75)';
      x.lineWidth = R(1.5, 3);
      x.beginPath();
      x.moveTo(X, Y);
      for (let k = 0; k < 8; k++) x.lineTo((X += Math.cos((a += R(-0.8, 0.8))) * 22), (Y += Math.sin(a) * 22));
      x.stroke();
    }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.anisotropy = 4;
  return (atlas = t);
}

/* ---------- the material ---------- */
// One material for everything that stands: painted, stirred by the wind, and dithered away where it would hide the hero.
export const wind = { value: 0 },
  hero = { value: new T.Vector3(0, 0, 99) },
  // how much wider that hole is than usual, how much of it stays filled in, and the height of the floor under him
  hole = { value: new T.Vector3(1, 0.88, 0) },
  // In a level with walls and towers of its own (js/lamp_halls.js) a small opening is not enough: what stands high between the camera and the
  // hero, or right before the camera, goes for metres round. 0 is off, as everywhere else
  thin = { value: 0 };
let mat = null;
export function propMat() {
  if (mat) return mat;
  mat = pbr({ map: paint(), normalMap: relief(atlas.image, 0.9) }, 'metal');
  mat.onBeforeCompile = seeThrough;
  mat.customProgramCacheKey = () => 'prop';
  return mat;
}
// The wind, and the opening where the hero stands behind an obstruction.
// Pass height to the fragment shader before easing it. Interpolating an
// already eased value across a tall pier leaves a screen of stone flecks
// over the walker, even when the camera is far above the pier's foot.
export function seeThrough(s) {
  s.uniforms.w = wind;
  s.uniforms.hp = hero;
  s.uniforms.hole = hole;
  s.uniforms.thin = thin;
  s.vertexShader =
    'attribute float sway; uniform float w; uniform vec3 hp, hole; varying vec3 vHp; varying float vTall;\n' +
    s.vertexShader
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      if(sway>0.){ vec3 o=(modelMatrix*vec4(position,1.)).xyz; float a=o.x*.5+o.z*.35; transformed.x+=(sin(w*1.7+a)+.4*sin(w*4.1+a*3.+o.y*2.))*.28*sway; transformed.z+=cos(w*1.3+a+o.y)*.2*sway; }`,
      )
      .replace(
        '#include <fog_vertex>',
        `#include <fog_vertex>
      vHp=(viewMatrix*vec4(hp.x,hp.y+1.05,hp.z,1.)).xyz; vec4 stands=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        if(hole.x>1.001||abs(hole.z)>.001) stands=instanceMatrix*stands; // in a painted stage: what hangs on a wall goes with the wall. And hole.z is a height in the world
      #endif
      vTall=(modelMatrix*stands).y-hole.z;`,
      );
  s.fragmentShader =
    'varying vec3 vHp; varying float vTall;\n' + cutout +
    s.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      if(hideAt(vHp,-vViewPosition,vTall)>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard;`,
    );
}

// Use the same aperture for the wall, the wax on it and its light.
// With full clearance in a hall, project the obstruction onto the floor
// to tell which side of the player it is on. The usual 90 cm depth guard
// would leave a close curtain or the rail directly in front of their legs.
const cutout = `uniform vec3 hole; uniform float thin;
float hideAt(vec3 H,vec3 p,float h) {
  bool full=thin>0. && hole.y>=1.;
  float dz=p.z-H.z;
  if(p.z>-.01 || h<=(full?.16:.55) || dz<(full?-1.:.9)) return 0.;
  float f=p.z/H.z; vec2 away=(H.xy/H.z-p.xy/p.z)*H.z; float off=length(away);
  float wide=hole.x*(1.+2.2*(hole.x-1.)*(1.-f));
  float strength=smoothstep(.55,1.15,h);
  if(full) {
    float along=dz-(h-1.05)*viewMatrix[1].z;
    strength=smoothstep(.16,.41,h)*max(smoothstep(.01,.17,along),smoothstep(.24,.86,dz));
  }
  float k=strength*hole.y*(1.-smoothstep(1.3*wide,2.2*wide,off));
  if(thin>0.) {
    // higher than wide: where a pier is gone, the arch that sprang from it is gone as well
    float sides=(1.-smoothstep(6.7,6.8,length(away*vec2(.74,.3))))*(1.-smoothstep(.905,.915,f));
    k=max(k,max(1.-smoothstep(.56,.57,f),sides)*smoothstep(4.05,4.15,h)*thin);
    #ifdef WHOLE_BEYOND
    // what stands beyond the hero is nearer than the hero to a steep camera only because it is tall: it hides nothing, and stays whole
    vec3 up=viewMatrix[1].xyz; k*=smoothstep(-.7,-.2,dz-dot(p-H,up)*up.z);
    #endif
    k=smoothstep(.485,.515,k); // gone or whole: as little as can be stands as a screen of dots between the two
  }
  return k;
}\n`;

// What is left of a flame where its supporting stone has faded.
export const OPENING = cutout + `uniform vec3 hp;
float opening(vec3 at) {
  vec3 H=(viewMatrix*vec4(hp.x,hp.y+1.05,hp.z,1.)).xyz;
  return 1.-hideAt(H,(viewMatrix*vec4(at,1.)).xyz,at.y-hole.z);
}\n`;
/* ---------- the builder ---------- */
// Sculptures carry the lavender they were first painted with. While a tone is set, (colour) => void repaints whatever is put.
let tone = null,
  bough = 'leaf',
  vein = 'vein'; // which of the two marbles is called for by that name
export const toned = (f, C2, work) => {
  const was = { ...C };
  tone = f;
  bough = C2.bough || 'leaf';
  vein = C2.vein || 'vein';
  Object.assign(C, C2);
  try {
    return work();
  } finally {
    tone = null;
    bough = 'leaf';
    vein = 'vein';
    for (const key of Object.keys(C2)) if (!(key in was)) delete C[key];
    Object.assign(C, was);
  }
};
const m4 = new T.Matrix4(),
  n3 = new T.Matrix3(),
  v3 = new T.Vector3(),
  v5 = new T.Vector3(),
  q4 = new T.Quaternion(),
  e3 = new T.Euler(),
  s3 = new T.Vector3(),
  p3 = new T.Vector3(),
  c0 = new T.Color(),
  c1 = new T.Color();
const mtx = (p, r, s, out = m4) =>
  out.compose(p3.set(...p), q4.setFromEuler(e3.set(r[0], r[1], r[2])), Array.isArray(s) ? s3.set(...s) : s3.set(s, s, s));
export const place = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => mtx([x, y, z], [rx, ry, rz], s, new T.Matrix4());

// Where a corner lies on the sheet: u repeats along the band, v runs across it from its lower edge (0) to its upper one (1)
export const onBand = (name, u, v) => {
  const [b0, b1] = BAND[name === 'vein' ? vein : name === 'ashlar' && vein === 'aged' ? 'blocks' : name];
  return [u, 1 - lerp(b1, b0, clamp(v, 0, 1)) / SHEET];
};

// Gathers shapes into one indexed mesh. Bigger brother of Geo: keeps UVs, sway, and shares corners, so islands build fast and stay small.
export class Kit {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.uv = [];
    this.sw = [];
    this.idx = [];
    this.stands = []; // [kind, matrix]: what has a painting of its own and cannot be part of this mesh
  }
  // a statue that was sculpted to its painting (js/stands.js), or `was`, the plain one that stood there before it, if it could not be fetched
  stand(k, m, was = k) {
    if (standHere(k)) this.stands.push([k, m.clone()]);
    else this.put(model(was), m);
    return this;
  }
  get n() {
    return this.pos.length / 3;
  }
  // color: hex or [bottom, top]. tex: [band, repeats along u]. two: visible from both sides. sway: number, or (y01) => number
  add(g, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, flat = false, tex, sway = 0, two = false } = {}) {
    if (flat) {
      g = g.index ? g.toNonIndexed() : g;
      g.computeVertexNormals();
    }
    const P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv,
      [b0, b1] = BAND[tex ? (tex[0] === 'vein' ? vein : tex[0] === 'ashlar' && vein === 'aged' ? 'blocks' : tex[0]) : 'plain'],
      rep = tex ? (tex[1] ?? 1) : 0;
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i);
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    c0.set(Array.isArray(color) ? color[0] : color);
    c1.set(Array.isArray(color) ? color[1] : color);
    mtx(p, r, s);
    n3.getNormalMatrix(m4);
    const flip = m4.determinant() < 0;
    for (let side = 0; side < (two ? 2 : 1); side++) {
      const base = this.n,
        sg = side ? -1 : 1;
      for (let i = 0; i < P.count; i++) {
        const t = hi - lo > 1e-6 ? (P.getY(i) - lo) / (hi - lo) : 0;
        v3.fromBufferAttribute(P, i).applyMatrix4(m4);
        this.pos.push(v3.x, v3.y, v3.z);
        v3.fromBufferAttribute(N, i).applyMatrix3(n3).normalize();
        this.nor.push(v3.x * sg, v3.y * sg, v3.z * sg);
        this.col.push(lerp(c0.r, c1.r, t), lerp(c0.g, c1.g, t), lerp(c0.b, c1.b, t));
        this.uv.push(U && tex ? U.getX(i) * rep : 0.5, 1 - (tex && U ? lerp(b1, b0, clamp(U.getY(i), 0, 1)) : (b0 + b1) / 2) / SHEET);
        this.sw.push(typeof sway === 'function' ? sway(t) : sway);
      }
      const I = g.index,
        c = I ? I.count : P.count;
      for (let i = 0; i < c; i += 3) {
        const a = base + (I ? I.getX(i) : i),
          b = base + (I ? I.getX(i + 1) : i + 1),
          d = base + (I ? I.getX(i + 2) : i + 2);
        if (flip !== !!side) this.idx.push(a, d, b);
        else this.idx.push(a, b, d);
      }
    }
    g.dispose();
    return this;
  }
  // append a sculpture or another kit through a matrix; tint multiplies its colours, or gives (normal, y, out) => void full control
  put(o, m, tint, sway = 0, leafy = 0) {
    const kit = o instanceof Kit,
      P = kit ? o.pos : o.attributes.position.array,
      N = kit ? o.nor : o.attributes.normal.array,
      C = kit ? o.col : o.attributes.color.array,
      I = kit ? o.idx : o.index.array,
      n = P.length / 3,
      base = this.n,
      f = typeof tint === 'function' ? tint : null,
      hue = c0.set(f || !tint ? 0xffffff : tint),
      r = hue.r,
      g = hue.g,
      b = hue.b,
      white = 1 - (BAND.plain[0] + BAND.plain[1]) / 2 / SHEET;
    n3.getNormalMatrix(m);
    if (kit) for (const [k, q] of o.stands) this.stands.push([k, q.clone().premultiply(m)]);
    for (let i = 0; i < n; i++) {
      const j = i * 3,
        y = P[j + 1];
      v3.set(P[j], y, P[j + 2]).applyMatrix4(m);
      this.pos.push(v3.x, v3.y, v3.z);
      if (leafy) v5.set(v3.x - m.elements[12], v3.y - m.elements[13], v3.z - m.elements[14]).divideScalar(leafy);
      v3.set(N[j], N[j + 1], N[j + 2])
        .applyMatrix3(n3)
        .normalize();
      this.nor.push(v3.x, v3.y, v3.z);
      if (f) {
        c1.setRGB(C[j], C[j + 1], C[j + 2]);
        f(v3, y, c1);
        this.col.push(c1.r, c1.g, c1.b);
      } else if (tone && !kit && !leafy) {
        tone(c1.setRGB(C[j] * r, C[j + 1] * g, C[j + 2] * b));
        this.col.push(c1.r, c1.g, c1.b);
      } else this.col.push(C[j] * r, C[j + 1] * g, C[j + 2] * b);
      if (kit) this.uv.push(o.uv[i * 2], o.uv[i * 2 + 1]);
      else if (leafy) {
        // painted straight down the line of sight, since the camera only ever looks from the south
        this.uv.push(
          v5.x * 0.094 + m.elements[12] * 0.37,
          1 - lerp(BAND[bough][1], BAND[bough][0], clamp((v5.y * 0.62 - v5.z * 0.78) * 0.42 + 0.5, 0, 1)) / SHEET,
        );
      } else this.uv.push(0.5, white);
      this.sw.push(sway || (kit ? o.sw[i] : 0));
    }
    const flip = m.determinant() < 0;
    for (let i = 0; i < I.length; i += 3) this.idx.push(base + I[i], base + I[i + (flip ? 2 : 1)], base + I[i + (flip ? 1 : 2)]);
    return this;
  }
  build() {
    const g = new T.BufferGeometry(),
      n = this.n;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.pos), 3));
    const N = new Int8Array(n * 4),
      C = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++)
      for (let a = 0; a < 3; a++) {
        N[i * 4 + a] = Math.round(this.nor[i * 3 + a] * 127);
        C[i * 4 + a] = Math.min(65535, this.col[i * 3 + a] * 65535);
      }
    g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N, 4), 3, 0, true));
    g.setAttribute('color', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(C, 4), 3, 0, true));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('sway', new T.BufferAttribute(new Uint8Array(this.sw.map((v) => clamp(v, 0, 1) * 255)), 1, true));
    g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    return g;
  }
}
export const model = (k) => unpack(M[k] || CITADEL[k]);

/* ---------- colours ---------- */
export const C = {
  marble: [0xb9aedd, 0xfbf7ff],
  pale: [0xe6dcf4, 0xffffff],
  stone: [0x8f86b8, 0xd3cbe8],
  gold: [0xc48f42, 0xffe3a0],
  red: [0x9c2f50, 0xd9506c],
  teal: [0x1b7f82, 0x4fc0b4],
  roof: [0x4a3c94, 0x7e6cd2],
  night: [0x2a2058, 0x4b3c92],
  wood: [0x5a3f6e, 0x9a78a6],
  trim: [0x7a5a8c, 0xb794bc],
  glass: [0xe8506f, 0xe89a30, 0x4a8fe0, 0x8a5ce0],
  banner: [0xc23a5c, 0xf08a96],
  names: 'text', // the paint on a plinth
  deep: 0x8a6cc4, // what the shaded side of a leaf leans towards
};
const RIBBON = [0xe2506a, 0xf2b23e, 0xfff4df, 0x3fae9a, 0x4a6fd0];

/* ---------- parts of buildings ---------- */
// a surface from (u, v) in 0..1, with u repeated for the paint
export function sheet(nu, nv, f) {
  const g = new T.PlaneGeometry(1, 1, nu, nv),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const q = f(P.getX(i) + 0.5, P.getY(i) + 0.5);
    P.setXYZ(i, q[0], q[1], q[2]);
  }
  g.computeVertexNormals();
  return g;
}
// a square-sectioned rail through a list of points
export function rail(pts, w, h) {
  const g = new T.BufferGeometry(),
    P = [],
    I = [],
    n = pts.length,
    d = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    s = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    a.set(...pts[Math.max(0, i - 1)]);
    b.set(...pts[Math.min(n - 1, i + 1)]);
    d.subVectors(b, a).normalize();
    s.crossVectors(up, d).normalize();
    const [x, y, z] = pts[i];
    for (const [q, t] of [
      [-1, 0],
      [-0.55, 1],
      [0.55, 1],
      [1, 0],
    ])
      P.push(x + (s.x * q * w) / 2, y + t * h, z + (s.z * q * w) / 2);
  }
  for (let i = 0; i < n - 1; i++)
    for (let k = 0; k < 3; k++) {
      const q = i * 4 + k;
      I.push(q, q + 5, q + 1, q, q + 4, q + 5);
    }
  I.push(0, 1, 2, 0, 2, 3, n * 4 - 4, n * 4 - 2, n * 4 - 3, n * 4 - 4, n * 4 - 1, n * 4 - 2);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const f = g.toNonIndexed();
  f.computeVertexNormals();
  return f;
}
// a tiled roof with swept eaves. gable > 0 makes the hipped-and-gabled palace roof; the soffit shows painted rafters
export function roof(
  K,
  w,
  d,
  y,
  { rise = d * 0.42, lift = 0.32, gable = 0.45, ridge = w - d * 0.95, col = C.roof, trim = [0xd8cdea, 0xffffff], ends = true, nu = 8, nv = 4 } = {},
) {
  const hx = w / 2,
    hz = d / 2,
    vg = 1 - gable,
    top = (v) => rise * (0.62 * v + 0.38 * v * v),
    half = (v) => lerp(hx, ridge / 2, Math.min(1, v / vg)),
    corner = (u, v) => lift * Math.abs(u) ** 3 * (1 - v) ** 1.6,
    F = (u, v) => [
      half(v) * u * (1 + 0.03 * Math.abs(u) * (1 - v)),
      y + top(v) + corner(u, v) + (v >= 1 ? Math.abs(u) ** 3 * lift * 0.35 : 0),
      hz * (1 - v) * (1 + 0.05 * u * u * (1 - v)),
    ];
  for (const s of [1, -1]) {
    K.add(
      sheet(nu, nv, (u, v) => {
        const q = F((u * 2 - 1) * s, v);
        return [q[0], q[1], q[2] * s];
      }),
      col,
      { tex: ['tile', w / 3.4] },
    );
    K.add(
      sheet(4, 2, (u, v) => {
        const k = v * vg,
          a = F(1, k),
          t = u * 2 - 1;
        return [s * lerp(half(k), a[0], t * t), y + top(k) + corner(t, k), -s * t * a[2]];
      }),
      col,
      { tex: ['tile', d / 3.4] },
    );
    if (gable > 0) {
      const a = F(1, vg),
        b = F(1, 1);
      K.add(
        sheet(1, 1, (u, v) => [s * (a[0] - 0.02), v ? b[1] - 0.03 : a[1], v ? 0 : -s * (u * 2 - 1) * a[2]]),
        [0xb8405c, 0xffd98a],
        {},
      );
    }
    // the thick painted lip, and the rafters under it
    const lip = (u) => F(u * 2 - 1, 0);
    K.add(
      sheet(nu, 1, (u, v) => {
        const q = lip(s > 0 ? u : 1 - u);
        return [q[0], q[1] - (1 - v) * 0.15, s * q[2]];
      }),
      0xffffff,
      { tex: ['raft', w / 2.2] },
    );
    K.add(
      sheet(nu, 1, (u, v) => {
        const q = lip(s > 0 ? 1 - u : u);
        return [q[0], v ? y + 0.12 : q[1] - 0.15, v ? 0 : s * q[2]];
      }),
      [0xffffff, 0xb0a0c8],
      { tex: ['raft', w / 1.6] },
    );
    K.add(
      sheet(4, 1, (u, v) => {
        const t = u * 2 - 1,
          a = F(1, 0);
        return [s * lerp(hx, a[0], t * t), y + corner(t, 0) - (1 - v) * 0.15, -s * t * a[2]];
      }),
      0xffffff,
      { tex: ['raft', d / 2.2] },
    );
    // ridges down the hips, pale mortar on dark tile
    for (const q of [1, -1])
      K.add(
        rail(
          [0, 0.22, 0.5, 1].map((t) => {
            const a = F(q, t * vg);
            return [a[0], a[1] - 0.02, a[2] * s];
          }),
          0.2,
          0.15,
        ),
        trim,
      );
    if (gable > 0)
      for (const q of [1, -1])
        K.add(
          rail(
            [vg, (1 + vg) / 2, 1].map((t) => {
              const a = F(q, t);
              return [a[0], a[1] - 0.02, a[2] * s];
            }),
            0.18,
            0.13,
          ),
          trim,
        );
  }
  K.add(
    rail(
      [-1, -0.6, 0, 0.6, 1].map((u) => {
        const a = F(u, 1);
        return [a[0] * 1.03, a[1] - 0.04, 0];
      }),
      0.26,
      0.24,
    ),
    trim,
  );
  if (ends) {
    const a = F(1, 1),
      k = 0.5 + d * 0.13;
    for (const s of [-1, 1]) K.put(model('chimi'), new T.Matrix4().makeScale(-s * k, k, k).setPosition(s * (a[0] - 0.12), a[1] + 0.1, 0));
  }
  return y + rise;
}
// a painted beam lying along x
export const beam = (K, w, h, d, x, y, z, ry = 0) =>
  K.add(box(w, h, d), 0xffffff, { p: [x, y, z], r: [0, ry, 0], tex: ['dan', Math.max(0.5, Math.round(w * 1.4) / 4)] });
// stacked bracket arms that carry an eave
export function bracket(K, x, y, z, s = 1) {
  K.add(box(0.24 * s, 0.1 * s, 0.34 * s), 0xf2b23e, { p: [x, y + 0.05 * s, z] })
    .add(box(0.5 * s, 0.09 * s, 0.14 * s), C.teal, { p: [x, y + 0.15 * s, z] })
    .add(box(0.16 * s, 0.1 * s, 0.7 * s), 0xe2506a, { p: [x, y + 0.24 * s, z] })
    .add(box(0.7 * s, 0.09 * s, 0.14 * s), C.teal, { p: [x, y + 0.33 * s, z] });
}
// a lacquered post on a cushion of stone
export function post(K, x, z, h, r = 0.18, col = C.red) {
  K.add(cyl(r * 1.5, r * 1.9, 0.26, 8), C.pale, { p: [x, 0.13, z] }).add(cyl(r * 0.9, r * 1.08, h - 0.24, 10, true), col, {
    p: [x, h / 2 + 0.12, z],
  });
  K.add(cyl(r * 1.02, r * 1.02, 0.34, 10, true), 0xffffff, { p: [x, h - 0.17, z], tex: ['dan', 1] });
}
const LANTERN = [
  [0, -0.36],
  [0.13, -0.34],
  [0.2, -0.2],
  [0.23, 0],
  [0.2, 0.2],
  [0.13, 0.32],
];
export const lathe = (pts, n = 8) =>
  new T.LatheGeometry(
    pts.map((q) => new T.Vector2(...q)),
    n,
  );
// a silk lantern on a cord, tassel and all
export function silkLantern(K, G, x, y, z, s = 1, col = 0xffb9cc) {
  K.add(cyl(0.012 * s, 0.012 * s, 0.4 * s, 3, true), 0x3a2c6c, { p: [x, y + 0.55 * s, z] })
    .add(cyl(0.15 * s, 0.17 * s, 0.09 * s, 8), C.night, { p: [x, y + 0.35 * s, z] })
    .add(cyl(0.14 * s, 0.11 * s, 0.07 * s, 8), C.gold, { p: [x, y - 0.35 * s, z] })
    .add(cone(0.05 * s, 0.34 * s, 5), [0xf2b23e, 0xe2506a], { p: [x, y - 0.54 * s, z], sway: 0.15 });
  G.add(lathe(LANTERN), [col, 0xfff0d0], { p: [x, y, z], s });
}
// the stone lantern that lines every path
export function lantern(K, G, x, z, ry = 0, s = 1) {
  const L = new Kit(),
    g = new Kit();
  L.add(cyl(0.24, 0.32, 0.16, 6), C.stone, { p: [0, 0.08, 0] })
    .add(cyl(0.085, 0.12, 0.72, 6, true), C.marble, { p: [0, 0.5, 0] })
    .add(cyl(0.27, 0.14, 0.16, 6), C.marble, { p: [0, 0.92, 0] })
    .add(cone(0.44, 0.26, 6), C.roof, { p: [0, 1.46, 0] })
    .add(cyl(0.45, 0.4, 0.05, 6), C.pale, { p: [0, 1.32, 0] })
    .add(sph(0.08, 6), C.gold, { p: [0, 1.62, 0] });
  for (let i = 0; i < 3; i++) L.add(box(0.05, 0.32, 0.05), C.pale, { p: [Math.sin((i / 3) * TAU) * 0.19, 1.15, Math.cos((i / 3) * TAU) * 0.19] });
  g.add(cyl(0.16, 0.14, 0.3, 6, true), [0xffc97a, 0xffefc0], { p: [0, 1.15, 0] });
  const m = place(x, 0, z, ry, s);
  K.put(L, m);
  G.put(g, m);
}
// a column: fluted, swelling at the middle. h is its height; broken ones end in a torn drum
export function column(K, x, z, h, { broken = false, s = 1, ry = 0, glow = null, base = 0.4 } = {}) {
  const L = new Kit(),
    n = 20;
  L.add(box(1.15, base, 1.15), C.stone, { p: [0, base / 2 - 0.12, 0], tex: ['block', 0.5] });
  L.add(
    lathe(
      [
        [0.56, 0],
        [0.6, 0.08],
        [0.5, 0.2],
        [0.46, 0.24],
      ],
      12,
    ),
    C.pale,
    { p: [0, base - 0.12, 0] },
  );
  const H = h - (broken ? 1.0 : 0.55),
    g = new T.CylinderGeometry(1, 1, H, n, broken ? 1 : 2, true),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const t = (P.getY(i) + H / 2) / H,
      r = lerp(0.46, 0.4, t) + Math.sin(t * Math.PI) * 0.025 - ((i % (n + 1)) % 2 ? 0.045 : 0);
    P.setXYZ(i, P.getX(i) * r, P.getY(i), P.getZ(i) * r);
  }
  g.computeVertexNormals();
  if (H > 0.1) L.add(g, C.marble, { p: [0, H / 2 + base, 0], tex: ['worn', 1] });
  if (broken) L.put(model('drum'), place(0, Math.max(0, H) + base + 0.5, 0, h * 7, [0.95, 0.95, 0.95]));
  else L.add(cyl(0.45, 0.45, 0.09, 12, true), C.gold, { p: [0, H + base - 0.02, 0] }).put(model('capital'), place(0, H + base, 0));
  K.put(L, place(x, 0, z, ry, s));
  if (glow && !broken) {
    // an offering bowl of light on top
    K.add(cyl(0.34 * s, 0.16 * s, 0.24 * s, 8), C.gold, { p: [x, (H + base + 0.8) * s, z] });
    glow.add(cone(0.24 * s, 0.6 * s, 6), [0xfff0c0, 0xffb060], { p: [x, (H + base + 1.15) * s, z] });
  }
  return (H + base + 0.66) * s;
}
// a drum that rolled away
export const fallen = (K, x, z, ry, s = 1) => K.put(model('drum'), place(x, 0.36 * s, z, ry, s, Math.PI / 2 - 0.12, 0.3));
export const rock = (K, x, y, z, s, ry, tint) => K.put(model(ry % 2 > 1 ? 'rock1' : 'rock2'), place(x, y, z, ry, s), tint);
// a low wall with a tiled cap, bent along the rim from angle a0 to a1
export function rimWall(K, r, a0, a1, h = 0.95, y = 0) {
  const n = Math.max(1, Math.round((Math.abs(a1 - a0) * r) / 1.3)),
    at = (u, q, Y) => {
      const a = lerp(a0, a1, u);
      return [Math.sin(a) * q, Y, Math.cos(a) * q];
    },
    rep = (Math.abs(a1 - a0) * r) / 4;
  K.add(
    sheet(n, 1, (u, v) => at(u, r + 0.16, y + v * h - 0.3 * (1 - v))),
    C.pale,
    { tex: ['block', rep] },
  )
    .add(
      sheet(n, 1, (u, v) => at(1 - u, r - 0.16, y + v * h)),
      C.pale,
      { tex: ['block', rep] },
    )
    .add(
      sheet(n, 1, (u, v) => at(u, r + 0.4 * (1 - v), y + h - 0.02 + v * 0.26)),
      C.roof,
      { tex: ['tile', rep * 1.6] },
    )
    .add(
      sheet(n, 1, (u, v) => at(1 - u, r - 0.4 * (1 - v), y + h - 0.02 + v * 0.26)),
      C.roof,
      { tex: ['tile', rep * 1.6] },
    )
    .add(
      rail(
        Array.from({ length: n + 1 }, (_, i) => at(i / n, r, y + h + 0.2)),
        0.17,
        0.12,
      ),
      [0xd8cdea, 0xffffff],
    );
  for (const a of [a0, a1])
    K.add(box(0.5, h + 0.42, 0.5), C.marble, { p: [Math.sin(a) * r, y + h / 2, Math.cos(a) * r], r: [0, a, 0], tex: ['worn', 0.3] }).add(
      cone(0.42, 0.24, 4),
      C.roof,
      { p: [Math.sin(a) * r, y + h + 0.32, Math.cos(a) * r], r: [0, a + Math.PI / 4, 0] },
    );
}
// ribbons tied along a cord that sags between two points
export function ribbons(K, a, b, n, R, { sag = 0.5, len = 0.7, cord = 0xb88a4a } = {}) {
  const f = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * sag, lerp(a[2], b[2], t)],
    dir = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;
  if (cord)
    K.add(
      rail(
        Array.from({ length: 7 }, (_, i) => f(i / 6)),
        0.05,
        0.05,
      ),
      cord,
    );
  for (let i = 0; i < n; i++) ribbon(K, ...f((i + 0.5) / n), dir + R(-0.5, 0.5), len * R(0.7, 1.25), RIBBON[(R(5) | 0) % 5]);
}
export function ribbon(K, x, y, z, ry, len, col, w = 0.13) {
  const g = sheet(1, 3, (u, v) => [(u - 0.5) * w + Math.sin((1 - v) * 5) * 0.05, -(1 - v) * len, Math.sin((1 - v) * 4) * 0.07]);
  K.add(g, [col, col], { p: [x, y, z], r: [0, ry, 0], two: true, sway: (t) => (1 - t) * 0.75 });
}
export function bowl(K, G, x, y, z, s = 1, lit = false) {
  K.add(
    lathe(
      [
        [0.12, 0],
        [0.1, 0.05],
        [0.2, 0.1],
        [0.27, 0.22],
        [0.22, 0.2],
        [0, 0.17],
      ],
      10,
    ),
    C.gold,
    { p: [x, y, z], s },
  );
  if (lit) G.add(cone(0.1 * s, 0.32 * s, 5), [0xffc070, 0xfff4c8], { p: [x, y + 0.34 * s, z] });
  else
    for (let i = 0; i < 3; i++)
      K.add(ico(0.085 * s, 1), i ? 0xe2506a : 0xf2b23e, { p: [x + Math.sin(i * 2.1) * 0.08 * s, y + 0.24 * s, z + Math.cos(i * 2.1) * 0.08 * s] });
}
export function candles(K, G, x, z, n, R, y = 0) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i) * 0.17,
      h = R(0.14, 0.5),
      X = x + Math.sin(a) * d,
      Z = z + Math.cos(a) * d;
    K.add(cyl(0.05, 0.065, h, 6), [0xe9d3c4, 0xfffaf0], { p: [X, y + h / 2, Z] });
    G.add(cone(0.035, 0.14, 4), [0xffb050, 0xfff4c8], { p: [X, y + h + 0.07, Z] });
  }
}
export function bench(K, x, z, ry) {
  const L = new Kit();
  L.add(box(1.7, 0.12, 0.5), C.pale, { p: [0, 0.46, 0], tex: ['worn', 0.5] });
  for (const s of [-1, 1])
    L.add(box(0.24, 0.42, 0.42), C.stone, { p: [s * 0.6, 0.2, 0] }).add(cyl(0.09, 0.09, 0.52, 6), C.gold, {
      p: [s * 0.86, 0.46, 0],
      r: [Math.PI / 2, 0, 0],
    });
  K.put(L, place(x, 0, z, ry));
}
// nobody has drawn from it lately, and yet the rope is wet
export function well(K, G, x, z, ry) {
  const L = new Kit(),
    g = new Kit();
  L.add(cyl(0.95, 1.05, 0.2, 8), C.stone, { p: [0, 0.06, 0] })
    .add(cyl(0.72, 0.82, 0.72, 8, true), C.pale, { p: [0, 0.45, 0], tex: ['block', 1.5] })
    .add(new T.RingGeometry(0.5, 0.74, 8).rotateX(-Math.PI / 2), 0xffffff, { p: [0, 0.81, 0], r: [0, 0, 0] })
    .add(cyl(0.5, 0.5, 0.5, 8, true), [0x1a1440, 0x7a6cae], { p: [0, 0.56, 0], s: [-1, 1, 1] });
  g.add(new T.CircleGeometry(0.5, 8).rotateX(-Math.PI / 2), 0x5fd0d8, { p: [0, 0.42, 0] });
  for (const s of [-1, 1]) L.add(cyl(0.07, 0.09, 2, 6, true), C.red, { p: [s * 0.8, 1.1, 0] });
  L.add(cyl(0.07, 0.07, 1.75, 6), C.wood, { p: [0, 1.75, 0], r: [0, 0, Math.PI / 2] }).add(cyl(0.02, 0.02, 0.7, 3, true), 0xe8d3a8, {
    p: [0.12, 1.4, 0],
  });
  L.add(cyl(0.17, 0.13, 0.26, 8), C.wood, { p: [0.12, 0.98, 0] });
  roof(L, 2.5, 1.5, 2.05, { lift: 0.18, gable: 0, ridge: 1.2, ends: false, nu: 4, nv: 2 });
  const m = place(x, 0, z, ry);
  K.put(L, m);
  G.put(g, m);
}

/* ---------- statues ---------- */
export function plinth(K, w, h, d) {
  K.add(box(w * 1.16, h * 0.3, d * 1.16), C.stone, { p: [0, h * 0.15 - 0.03, 0] })
    .add(box(w, h * 0.55, d), C.pale, { p: [0, h * 0.5, 0], tex: [C.names, w / 2.6] })
    .add(box(w * 1.1, h * 0.2, d * 1.1), C.marble, { p: [0, h * 0.88, 0] });
}
export function saint(K, G, x, z, ry, s = 1) {
  const L = new Kit(),
    g = new Kit();
  plinth(L, 1.35, 0.7, 1.35);
  L.stand('saint', place(0, 0.68, 0));
  const plain = !standHere('saint');
  if (plain) g.add(tor(0.42, 0.035, 22), 0xffd884, { p: [0, 2.82, -0.28] });
  for (let i = 0; i < 12 && plain; i++)
    g.add(box(0.03, i % 3 ? 0.14 : 0.3, 0.03), 0xffd884, {
      p: [Math.sin((i / 12) * TAU) * (i % 3 ? 0.55 : 0.62), 2.82 + Math.cos((i / 12) * TAU) * (i % 3 ? 0.55 : 0.62), -0.28],
      r: [0, 0, -(i / 12) * TAU],
    });
  bowl(L, g, 0, 0.02, 1.0, 0.9, true);
  const m = place(x, 0, z, ry, s);
  K.put(L, m);
  G.put(g, m);
}
export function angel(K, G, x, y, z, ry, s = 1) {
  const L = new Kit(),
    g = new Kit();
  L.add(box(1.7, 0.3, 1.7), C.stone, { p: [0, 0.1, 0] })
    .add(cyl(0.66, 0.78, 1.5, 8), C.pale, { p: [0, 1.0, 0], tex: [C.names, 1.5] })
    .add(cyl(0.9, 0.7, 0.24, 8), C.gold, { p: [0, 1.82, 0] })
    .stand('angel', place(0, 1.9, 0));
  if (!standHere('angel')) g.add(tor(0.52, 0.04, 26), 0xffd884, { p: [0, 4.1, -0.4] });
  const m = place(x, y, z, ry, s);
  K.put(L, m);
  G.put(g, m);
}
export const statue = (K, k, m, tint) => (tint ? K.put(model(k), m, tint) : K.stand(k, m));

/* ---------- trees ---------- */
const up = new T.Vector3(-0.42, 0.86, 0.3).normalize();
// Light falls on the crown as on one round thing: each puff is shaded by where it sits as well as by its own slope.
export function canopy(K, R, crown, m, leaf, { flakes = 14, sway = 0.12 } = {}) {
  const lo = new T.Color(leaf[0]),
    hi = new T.Color(leaf[1]),
    deep = lo.clone().multiply(new T.Color(C.deep)),
    glow = hi.clone().lerp(new T.Color(0xffffff), 0.55),
    mid = [0, 1, 2].map((a) => crown.reduce((s, q) => s + q[a], 0) / crown.length),
    span = Math.max(...crown.map((q) => Math.hypot(q[0] - mid[0], q[1] - mid[1], q[2] - mid[2]) + q[3])),
    mm = new T.Matrix4(),
    o = new T.Vector3(),
    shade = (k, c) =>
      k < 0.34 ? c.copy(deep).lerp(lo, k / 0.34) : k < 0.72 ? c.copy(lo).lerp(hi, (k - 0.34) / 0.38) : c.copy(hi).lerp(glow, (k - 0.72) / 0.28),
    k0 = new T.Color();
  crown.forEach((q, i) => {
    o.set(q[0] - mid[0], q[1] - mid[1], q[2] - mid[2]).divideScalar(span);
    const seat = o.dot(up);
    mm.multiplyMatrices(m, place(q[0], q[1], q[2], i * 1.9, [q[3], q[3] * 0.8, q[3]]));
    const f = (n, y, c) => {
      const ao = c.r;
      shade(clamp((0.5 + n.dot(up) * 0.42 + seat * 0.42) * (0.5 + ao * 0.6), 0, 1), k0);
      c.copy(k0);
    };
    K.put(model(i % 2 ? 'puff1' : 'puff2'), mm, f, sway, q[3] * m.getMaxScaleOnAxis());
    // loose petals break the edge of every puff
    const F = new Kit();
    for (let j = 0; j < flakes; j++) {
      const a = R(TAU),
        h = R(-0.5, 0.95),
        r = Math.sqrt(1 - Math.min(0.9, h * h)) * 1.1,
        g = new T.CircleGeometry(R(0.09, 0.15) / Math.max(1, q[3]), 4).rotateX(R(-1.2, -0.3)).rotateY(a + R(-0.5, 0.5));
      shade(clamp(0.52 + h * 0.4 + seat * 0.2, 0, 1), k0);
      F.add(g, k0.getHex(), { p: [Math.sin(a) * r, h * 0.95, Math.cos(a) * r], sway: sway * 1.5 });
    }
    K.put(F, mm);
  });
}
export function blossom(K, R, x, z, leaf, s) {
  const k = R() < 0.5 ? 'tree1' : 'tree2',
    m = place(x, 0, z, R(TAU), [s, s * R(0.92, 1.08), s]);
  K.put(model(k), m);
  canopy(K, R, TREES[k].crown, m, leaf);
}
// here: its trunk stands there already (js/stands.js), and only the crown is wanted
export function elder(K, G, R, x, z, ry, s, leaf, here = false) {
  const m = place(x, 0, z, ry, s);
  if (!here) K.put(model('elder'), m);
  if (leaf) canopy(K, R, TREES.elder.crown, m, leaf, { flakes: 16, sway: 0.16 });
  if (here) return;
  const g = new Kit(),
    L = new Kit();
  g.add(sph(0.24, 8), 0xffb765, { p: [0.1, 1.05, 0.42], s: [0.8, 1.4, 0.5] });
  // the straw rope that marks it holy
  L.add(tor(0.68, 0.08, 16), [0xc9a56a, 0xf3dca6], { p: [0.02, 1.62, 0], r: [Math.PI / 2 + 0.1, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    ribbon(L, Math.sin(a) * 0.74, 1.6, Math.cos(a) * 0.74, a, 0.62, i % 2 ? 0xffffff : RIBBON[i % 5], 0.17);
  }
  K.put(L, m);
  G.put(g, m);
}
// the south side of a shrub has a dark foot and a lit crown
export function shrub(K, R, x, z, s, a, b) {
  canopy(K, R, [[0, 0.32, 0, 0.85]], place(x, 0, z, R(TAU), [s, s, s]), [a, b], { flakes: 3, sway: 0.05 });
}
