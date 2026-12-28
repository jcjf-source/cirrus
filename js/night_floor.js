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

// A wick winds in from each workshop station. Only the outermost flags
// are buried in old wax. Lit pools of wax in a fight always sit above this.
function tallow(x, id, R) {
  const rays = ({ wick: 5, bailiff: 4, snuffer: 8, uncounted: 3, lamp: 12 })[id] || 6;
  const brass = 'rgba(175,139,83,.69)', dark = 'rgba(42,29,23,.60)';
  arc(x, 13.62, 0.83, dark);
  arc(x, 13.28, 0.085, brass);
  arc(x, 13.97, 0.078, brass);
  arc(x, 14.2, 0.034, brass);
  spoke(x, 84, i => {
    diamond(x, -13.63, i % 3 ? 0.086 : 0.19, 0.21, i % 3 ? '#927248' : '#bda378');
    if (i % 3 === 0) diamond(x, -13.63, 0.086, 0.11, '#473023');
  });
  spoke(x, rays, i => {
    const path = new Path2D(), slope = 6 / rays;
    path.moveTo(0, -3.45);
    path.bezierCurveTo(-2.2 * slope, -5.6, 3 * slope, -9.4, 0, -13.35);
    path.bezierCurveTo(0.5 * slope, -9.4, -4.6 * slope, -7.5, 0, -3.45);
    x.fillStyle = 'rgba(41,28,21,.16)';
    x.fill(path);
    cut(x, path, 0.046, brass, dark);
    diamond(x, -11.54, 0.15, 0.41, brass);
    if (id === 'wick' || id === 'lamp') {
      const twist = new Path2D();
      twist.moveTo(0, -13.24);
      twist.bezierCurveTo(-3.7 * slope, -10, 2.9 * slope, -6.3, 0, -3.45);
      cut(x, twist, 0.042, brass, dark);
    }
    if (id === 'bailiff') {
      x.rotate(PI / 4);
      for (const d of [7, 7.34, 9.3]) {
        x.fillStyle = brass;
        x.fillRect(-1.2, -d, 2.4, 0.075);
      }
      diamond(x, -8.32, 0.47, 0.78, dark);
      diamond(x, -8.32, 0.33, 0.58, brass);
    }
    if (id === 'snuffer' && i % 2) arc(x, 8.7, 0.35, dark, -1.76, -1.38);
  });
  for (const r of [3.18, 3.42]) arc(x, r, 0.073, brass);
  spoke(x, rays, () => diamond(x, -3.3, 0.16, 0.31, '#a58657'));
  // Cooled tallow sinks into the seams in irregular ribbons.
  for (let i = 0; i < 24; i++) {
    x.save();
    x.rotate(R(0, TAU));
    const length = R(1, 3.4);
    const pool = new Path2D();
    for (let j = 0; j < 28; j++) {
      const u = R(-1, 1), r = R(0.08, 0.53);
      const px = u * length, z = R(-17.7, -15.4 - 1.3 * u * u);
      pool.moveTo(px + r, z);
      pool.arc(px, z, r, 0, TAU);
    }
    x.fillStyle = '#d5b98d4c';
    x.fill(pool);
    x.restore();
  }
}

// Brass courses pick out a central aisle. Thin lead lines separate the panes
// in an offset, foreshortened reflection, broken where the stone is rough.
function choir(x, id, R) {
  const rays = ({ precentor: 6, clapper: 8, soloist: 5, rest: 4, choir: 12 })[id] || 8;
  const brass = 'rgba(171,144,92,.73)', lead = 'rgba(20,21,39,.78)';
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
  x.translate(id === 'soloist' ? -1 : 0, id === 'clapper' ? -2 : -4.1);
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
  x.globalAlpha = 0.24;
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

  const R = rng(278 + plan.id.charCodeAt(0));
  (lamps ? tallow : choir)(x, plan.id, R);
  const light = x.createRadialGradient(0, -1, 1, 0, -1, plan.radius + 1);
  light.addColorStop(0, lamps ? '#f9dcaa3b' : '#c9cfed29');
  light.addColorStop(0.72, lamps ? '#f7cb8c0c' : '#c2caf80d');
  light.addColorStop(1, lamps ? '#25170755' : '#140c255c');
  x.fillStyle = light;
  x.fillRect(-18, -18, 36, 36);

  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const normalMap = relief(canvas, 0.73, size / 2, size / 2, true);
  const material = pbr({ map, normalMap, vertexColors: false, roughness: lamps ? 0.79 : 0.55 }, 'inlay');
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
