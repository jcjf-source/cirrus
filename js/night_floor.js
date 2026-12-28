// Stone, brass and the light cast across them live in one opaque surface.
// Local metres, with north at the top. Keep orange and red for the fight.
import { T, rng, TAU, pbr, relief } from './gfx.js';
import { hero } from './props.js';

const { sin, cos, PI } = Math;
const spoke = (x, n, draw, start = 0) => {
  x.save();
  x.rotate(start);
  for (let i = 0; i < n; i++) {
    x.save();
    draw(i);
    x.restore();
    x.rotate(TAU / n);
  }
  x.restore();
};
const arc = (x, r, w, c, a = 0, b = TAU) => {
  x.beginPath();
  x.arc(0, 0, r, a, b);
  x.strokeStyle = c;
  x.lineWidth = w;
  x.stroke();
};
const cut = (x, path, width, brass, shadow) => {
  x.strokeStyle = shadow;
  x.lineWidth = width * 2.2;
  x.stroke(path);
  x.strokeStyle = brass;
  x.lineWidth = width;
  x.stroke(path);
};
const diamond = (x, y, w, h, c) => {
  x.beginPath();
  x.moveTo(0, y + h);
  x.lineTo(w, y);
  x.lineTo(0, y - h);
  x.lineTo(-w, y);
  x.closePath();
  x.fillStyle = c;
  x.fill();
};

// Each workshop leaves its plan in darker flags, with no gilding and no wax
// on them: whatever is bright on this floor is about to hurt somebody.
function tallow(x, id, R) {
  const worn = 'rgba(24,18,20,.17)', joint = 'rgba(18,13,14,.24)';
  const wedge = (r0, r1, half) => {
    x.beginPath();
    x.arc(0, 0, r1, -PI / 2 - half, -PI / 2 + half);
    x.arc(0, 0, r0, -PI / 2 + half, -PI / 2 - half, true);
    x.closePath();
    x.fillStyle = worn;
    x.fill();
    x.strokeStyle = joint;
    x.lineWidth = 0.05;
    x.stroke();
  };
  if (id === 'wick') spoke(x, 5, () => {
    const strand = new Path2D();
    strand.moveTo(0, -13);
    strand.bezierCurveTo(-4.4, -10, 3.5, -6.3, 0, -3.4);
    x.strokeStyle = worn;
    x.lineWidth = 0.7;
    x.stroke(strand);
  });
  else if (id === 'bailiff') spoke(x, 4, () => {
    x.fillStyle = worn;
    x.fillRect(-9.35, -9.35, 18.7, 0.76);
  });
  else if (id === 'snuffer') spoke(x, 8, () => {
    x.translate(0, -8.93);
    arc(x, 2.85, 0.8, worn, PI * 0.12, PI * 1.51);
  }, PI / 8);
  else if (id === 'uncounted') spoke(x, 3, () => {
    for (let i = 0; i < 5; i += 2) {
      x.save();
      x.rotate(i * PI / 13);
      wedge(3.6, 13, PI / 40);
      x.restore();
    }
  });
  // The lamplighter's own court is bare flags from step to step.
  if (id !== 'lamp' && id !== 'lamps') arc(x, 13.62, 0.6, worn);
  // Soot has gathered under the steps, where nobody sweeps.
  for (let i = 0; i < 26; i++) {
    const a = R(0, TAU), r = R(15.3, 17.6), k = R(0.7, 1.9);
    const smoke = x.createRadialGradient(r * cos(a), r * sin(a), 0, r * cos(a), r * sin(a), k);
    smoke.addColorStop(0, 'rgba(20,14,15,.34)');
    smoke.addColorStop(1, 'rgba(20,14,15,0)');
    x.fillStyle = smoke;
    x.fillRect(r * cos(a) - k, r * sin(a) - k, 2 * k, 2 * k);
  }
}

// Brass courses pick out a central aisle. Thin lead lines separate the panes
// in an offset, foreshortened reflection, broken where the stone is rough.
function choir(x, id, R) {
  for (const sign of [-1, 1]) {
    x.save();
    x.scale(sign, 1);
    for (const a of [4.36, 4.51, 5.53]) {
      x.fillStyle = lead;
      x.fillRect(a - 0.07, -16.5, 0.14, 33);
      x.fillStyle = brass;
      x.fillRect(a - 0.03, -16.5, 0.06, 33);
    }
    for (let i = -29; i <= 29; i++) {
      const rest = [0, 3].includes(((i % 7) + 7) % 7), y = i * 0.5;
      x.fillStyle = 'rgba(17,17,38,.52)';
      x.fillRect(4.56, y + 0.018, 0.91, 0.465);
      x.fillStyle = rest ? 'rgba(93,94,129,.51)' : brass;
      x.fillRect(4.63, y + 0.075, rest ? 0.7 : 0.32, 0.075);
    }
    x.translate(5.05, 0);
    for (const y of [-12, -6, 0, 6, 12]) {
      diamond(x, y, 0.58, 0.81, lead);
      diamond(x, y, 0.49, 0.71, brass);
      diamond(x, y, 0.37, 0.52, '#373955');
      diamond(x, y, 0.12, 0.22, '#a39075');
    }
    x.restore();
  }

  x.save();
  if (id === 'precentor') beatScale(x);
  else if (id === 'clapper') emptyBell(x);
  else if (id === 'soloist') soloPane(x);
  else if (id === 'rest') windingKey(x);
  else roseWindow(x);
  x.restore();
  // A border of alternating narrow and broad teeth cut into the dark stone.
  arc(x, 14.91, 0.79, lead);
  for (const r of [14.47, 15.34]) arc(x, r, 0.058, brass);
  spoke(x, 140, i => {
    const width = i % 7 === 0 ? 0.32 : 0.1;
    x.fillStyle = i % 7 === 0 ? brass : 'rgba(131,136,168,.54)';
    x.fillRect(-width / 2, -15.22, width, R(0.43, 0.63));
  });
}

function roseWindow(x) {
  const rays = 12;
  x.translate(0, -4.1);
  x.scale(1, 1.24);
  x.rotate(PI / rays);
  const glass = ['#515091', '#654671', '#465b9a', '#796097', '#304d76', '#97688c'];
  const pane = (r1, r2, w) => {
    const p = new Path2D();
    p.moveTo(0, -r1);
    p.bezierCurveTo(w, -r1 - 0.52, w, -r2 + 1.2, 0, -r2);
    p.bezierCurveTo(-w, -r2 + 1.2, -w, -r1 - 0.52, 0, -r1);
    return p;
  };
  const tracery = pane(1.75, 8.45, 13 / rays), nave = pane(3, 7.53, 7.7 / rays);
  x.globalCompositeOperation = 'screen';
  x.globalAlpha = 0.3;
  spoke(x, rays, i => {
    x.fillStyle = glass[i % 6];
    x.fill(tracery);
    x.fillStyle = glass[(i + 2) % 6];
    x.fill(nave);
    x.strokeStyle = '#c4abd2';
    x.lineWidth = 0.075;
    x.stroke(tracery);
    x.stroke(nave);
    x.save();
    x.clip(nave);
    for (let k = 0; k < 7; k++) {
      const y = -3.25 - k * 0.62;
      x.fillStyle = glass[(i + k + 3) % 6];
      x.fillRect(-2, y - 0.51, 4, 0.46);
      diamond(x, y, 0.45, 0.28, '#aba2c5');
    }
    x.restore();
    x.rotate(PI / rays);
    for (let j = 0; j < 3; j++) {
      x.fillStyle = glass[(i + j) % 6];
      diamond(x, -6.8 - 0.86 * j, 1.95 / rays, 0.4, x.fillStyle);
    }
  });
  for (const r of [1.46, 1.65, 8.64, 8.94]) arc(x, r, 0.085, '#b99fce');
}

// Ivory, lead and cloudy glass. The coloured panes stay well below the
// brightness of the encounter's moving lights and telegraphs.
const lead = '#141629d4', brass = '#c4ad78bb';
function inlay(x, d, color, metal = brass, thickness = .14) {
  const shape = new Path2D(d);
  if (color) { x.fillStyle = color; x.fill(shape); }
  cut(x, shape, thickness, metal, lead);
}

function beatScale(x) {
  x.translate(0, 6);
  const end = 1.036;
  for (let j = -6; j <= 6; j++) {
    x.save(); x.rotate(j * end / 6.54);
    inlay(x, 'M0-1.4L-1.24-15.7L0-17.05L1.24-15.7Z', j % 2 ? '#532e605c' : '#35396296', '#c1a1cb94', .083);
    diamond(x, -14.7, .51, 1.22, j % 2 ? '#837498ac' : brass);
    x.restore();
  }
  for (const r of [11.4, 11.86, 17.62]) arc(x, r, .132, brass, -PI / 2 - end, -PI / 2 + end);
  x.rotate(.318);
  inlay(x, 'M0-17.3L.67-1.7L0 3.9L-.67-1.7Z', '#cdc4aeb0');
  arc(x, .97, 1.94, lead); arc(x, 1.89, .15, brass); arc(x, .79, .38, brass);
}

function emptyBell(x) {
  x.translate(0, -.36);
  arc(x, 11.4, .091, brass); arc(x, 11.93, .13, brass);
  x.save(); x.translate(0, -9); arc(x, 1.45, .54, lead); arc(x, 1.45, .25, brass); x.restore();
  inlay(x, 'M-8 5C-3 1-7-8.5 0-8.5S3 1 8 5Z', '#93634969');
  for (const y of [-5, -4.55, 1.43, 2.26]) {
    x.save(); x.translate(0, y); x.scale(y < 0 ? .85 : 1, 1);
    inlay(x, 'M-5 0Q0-1.8 5 0', null);
    x.restore();
  }
  inlay(x, 'M.7-3.1L-.9.1L1.3-.35L-.49 5.7', null, '#242037', .29);
  x.beginPath(); x.ellipse(0, 5.17, 8.1, 2.32, 0, 0, TAU);
  x.fillStyle = lead; x.fill(); x.strokeStyle = brass; x.lineWidth = .27; x.stroke();
}

function soloPane(x) {
  const glass = ['#47829d99', '#446885ad', '#66878e96', '#807eb083', '#254166a8'];
  for (const s of [-1, 1]) {
    x.save(); x.scale(s, 1);
    for (let i = 0; i < 5; i++) {
      const y = i * 3.3 - 8.2;
      x.save(); x.translate(0, y);
      x.scale(1 - Math.abs(2 - i) * .099, 1);
      inlay(x, 'M2.2 2.3L13.1-3.6L9 .86L4.9 2.23Z', glass[(i + s + 5) % 5], '#a1ced8bb', .12);
      inlay(x, 'M3.3 2.08L8.4-.44L13.1-3.6', null, '#cadde4bc', .075);
      x.restore();
    }
    x.restore();
  }
  inlay(x, 'M0-12L3.25-3L2.61 2L0 8.4L-2.61 2L-3.25-3Z', glass[4], '#b0c6dcce');
  inlay(x, 'M0-12L-1.64-1.8L0 8.4L1.61-1.8Z', glass[2], '#99c8d9b8');
}

function windingKey(x) {
  arc(x, 10.47, 1.31, lead); arc(x, 9.79, .115, brass); arc(x, 11.1, .125, brass);
  spoke(x, 42, i => diamond(x, -10.44, .31, .61, i % 3 ? '#86758e' : brass));
  x.rotate(.66);
  for (const s of [-1, 1]) {
    x.save(); x.translate(s * 3.17, -3.87);
    arc(x, 3.14, 1.09, lead); arc(x, 3.14, .71, '#ab97afba');
    for (const r of [2.67, 3.6]) arc(x, r, .1, brass);
    x.restore();
  }
  inlay(x, 'M-1-3H1V3.6H4.2V4.9H2.7V6.1H4.2V7.75H-1Z', '#846b8e93');
  for (const z of [-1.87, 1.46]) {
    x.fillStyle = brass; x.fillRect(-1.7, z, 3.4, .33);
  }
}

export function nightFloor(w, plan, tile) {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = w.rich ? 2048 : 1024;
  const x = canvas.getContext('2d', { willReadFrequently: true });
  const width = plan.radius * 2.14, lamps = plan.realm === 'lamps';
  x.translate(size / 2, size / 2);
  x.scale(size / width, size / width);
  x.save();
  if (!lamps) x.rotate(PI / 2);
  x.scale(6 / tile.image.width, 6 / tile.image.height);
  x.fillStyle = x.createPattern(tile.image, 'repeat');
  x.fillRect(-3 * tile.image.width, -3 * tile.image.height, 6 * tile.image.width, 6 * tile.image.height);
  x.restore();

  if (lamps) {
    // Cool the umber towards slate, and take the edge off each separate flag.
    x.fillStyle = 'rgba(74,66,68,.30)';
    x.fillRect(-18, -18, 36, 36);
  }
  const R = rng(278 + plan.id.charCodeAt(0));
  (lamps ? tallow : choir)(x, plan.id, R);
  const light = x.createRadialGradient(0, -1, 1, 0, -1, plan.radius + 1);
  light.addColorStop(0, lamps ? '#d9c8b41f' : '#c9cfed29');
  light.addColorStop(0.72, lamps ? '#d9b48a08' : '#c2caf80d');
  light.addColorStop(1, lamps ? '#1c121466' : '#140c255c');
  x.fillStyle = light;
  x.fillRect(-18, -18, 36, 36);

  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const normalMap = relief(canvas, 0.73, size / 2, size / 2, true);
  const material = pbr({ map, normalMap, vertexColors: false, roughness: lamps ? 0.93 : 0.55 }, 'inlay');
  // Ignace can put out almost the entire sun. Keep a little reflected
  // lamplight under the hero without lifting the darkness of the sky.
  if (plan.id === 'lamp') {
    const centre = w.lay.P.find(p => p.boss);
    material.onBeforeCompile = s => {
      s.uniforms.wickWalker = hero;
      s.uniforms.wickCourt = { value: new T.Vector2(centre.x, centre.z) };
      s.fragmentShader = 'uniform vec3 wickWalker; uniform vec2 wickCourt;\n' +
        s.fragmentShader.replace('#include <opaque_fragment>', `
          vec2 stepToHero = vGp.xz + wickCourt - wickWalker.xz;
          float reflectedWick = .16 + .41 * exp(-.064 * dot(stepToHero, stepToHero));
          outgoingLight = max(outgoingLight, diffuseColor.rgb * vec3(.94, .81, .82) * reflectedWick);
          #include <opaque_fragment>
        `);
    };
  }
  // Each arena owns its own embossing. Earlier courts share theirs.
  material.addEventListener('dispose', () => normalMap.dispose());
  w.courtSurface = material;
  return material;
}
