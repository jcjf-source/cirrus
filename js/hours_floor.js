// Ivory flags and engraved dials. The open centre of a skeleton clock
// is an actual recess, with working brass wheels just under the surface.
import { TAU, rng, noise } from './gfx.js';
import { paint, stone, floor, medallion } from './terrace_parts.js';

const { sin, cos, abs, hypot, PI, max } = Math;

export function marble() {
  const N = 768, x = paint(N), R = rng(72311), n = 6, t = N / n;
  const image = x.createImageData(N, N);
  const flags = Array.from({ length: n * n }, () => R(-13, 12));
  for (let i = 0, o = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const u = j / N, v = i / N, a = sin(TAU * u), b = sin(TAU * v), c = cos(TAU * u), d = cos(TAU * v);
    const lo = noise(6 * a + d, 5 * b - c), mid = noise(12 * a + 6 * b, 11 * d - 5 * c);
    const marble = abs(sin(4 * (a + d) + 8 * (b - c) + 3 * lo + 1.5 * mid));
    const seam = Math.min(j % t, i % t, t - i % t, t - j % t);
    const wear = (lo * 2 - 1) * 14 + (mid * 2 - 1) * 6 + R(-6, 6);
    const score = max(0, (0.12 - marble) * 125) * lo;
    const bevel = seam < 1.8 ? -54 : seam < 3.45 ? 14 : seam < 6 ? -9 : 0;
    const l = 195 + wear + flags[Math.floor(i / t) * n + Math.floor(j / t)] + bevel - score;
    image.data[o++] = l + 21;
    image.data[o++] = l + 9;
    image.data[o++] = l - 12 + mid * 5;
    image.data[o++] = 255;
  }
  x.putImageData(image, 0, 0);
  // Short, branching fractures, most starting at an edge or a corner.
  for (let i = 0; i < 71; i++) {
    const u = Math.floor(R(n)) * t, v = Math.floor(R(n)) * t;
    x.beginPath();
    let a = R(TAU), px = u, py = v;
    x.moveTo(px, py);
    for (let k = 0; k < 9; k++) {
      a += R(-.69, .69);
      x.lineTo(px += cos(a) * R(3, 15), py += sin(a) * R(3, 16));
    }
    x.strokeStyle = 'rgba(70,57,47,.38)';
    x.lineWidth = R(.55, 1.62);
    x.stroke();
  }
  return stone(x, .82);
}

const numbers = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const shadows = '#473529', rim = '#846039', gold = '#cca15a', glint = '#f5d68e', ink = '#3e4248';

export function dial(kind) {
  const x = paint(1024), R = rng(8032);
  x.translate(512, 512);
  const open = kind === 'clock' || kind === 'meridian';
  const sun = kind === 'sundial';
  const reverse = kind === 'borrower' || kind === 'yesterday';
  const inner = open ? 266 : 220;
  const ring = (r, colour, width, u = 0, v = 0) => {
    x.beginPath(); x.arc(u, v, r, 0, TAU);
    x.strokeStyle = colour; x.lineWidth = width; x.stroke();
  };
  const ray = (colour, ...points) => {
    x.fillStyle = colour;
    x.beginPath();
    for (const [u, v] of points) x.lineTo(u, v);
    x.closePath(); x.fill();
  };
  const around = (n, draw, bias = 0) => {
    x.save();
    x.rotate(bias);
    for (let i = 0; i < n; i++) { draw(i); x.rotate(TAU / n); }
    x.restore();
  };
  const brass = r => {
    ring(r, shadows, 15);
    ring(r, gold, 9);
    ring(r + 2, glint, 2);
  };
  // Pairs of perimeter rings separated by enameled minute markers.
  brass(493);
  ring(470, ink, 28);
  brass(448);
  around(180, i => {
    const major = i % 15 === 0, minor = i % 3 === 0;
    x.fillStyle = major ? glint : gold;
    x.fillRect(major ? -3.6 : -1.4, -481, major ? 7.2 : 2.8, major ? 21 : minor ? 15 : 7);
    if (major) {
      ring(7.1, shadows, 4, 0, -493);
      ring(6.2, glint, 6, 0, -493);
    }
  });
  if (open || kind === 'borrower' || kind === 'twins' || kind === 'yesterday') {
    // Keep the figures upright at noon. Text, ticks and their shadows are
    // cut into one texture to stay legible in the travelling camera.
    const midnight = kind === 'yesterday';
    ring(370, midnight ? '#323342d9' : 'rgba(241,218,174,.41)', 130);
    ring(430, rim, 3);
    ring(314, rim, 3);
    brass(296);
    around(12, i => {
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = 'bold 82px "Times New Roman", Georgia, serif';
      x.fillStyle = midnight ? shadows : glint;
      const numeral = numbers[reverse ? (12 - i) % 12 : i];
      x.fillText(numeral, 1.5, -363, 149);
      x.fillStyle = midnight ? glint : shadows;
      x.fillText(numeral, 0, -366, 149);
      x.fillStyle = rim;
      x.fillRect(-2, -432, 4, 27);
    });
    around(12, () => {
      x.fillStyle = gold;
      x.fillRect(-1.7, -431, 3.4, 115);
      ray(rim, [0, -405], [7, -374], [0, -336], [-7, -374]);
    }, PI / 12);
    ring(280, ink, 18);
    around(96, i => {
      x.fillStyle = gold;
      x.fillRect(-2, -287, 4, i % 4 ? 6.7 : 14);
    });
  } else {
    const n = sun ? 24 : 12;
    ring(340, sun ? 'rgba(50,51,57,.72)' : 'rgba(77,65,51,.16)', 182);
    around(n, i => {
      const a = PI / n;
      if (i % 2 === 1 && sun) {
        x.beginPath();
        x.arc(0, 0, 431, -PI / 2 - a, -PI / 2 + a);
        x.arc(0, 0, 249, -PI / 2 + a, -PI / 2 - a, true);
        x.fillStyle = '#eee1c6';
        x.fill();
      }
      x.fillStyle = gold;
      x.fillRect(-2, -434, 4, 176);
      ray(glint, [0, -412], [13, -379], [0, -307], [-13, -379]);
      ray(rim, [0, -412], [-13, -379], [0, -307]);
      if (i % 2 === 0) {
        ring(25, shadows, 9, 0, -283);
        ring(26, gold, 6, 0, -283);
        ring(15, rim, 2, 0, -283);
      }
    });
    brass(243);
    ring(433, rim, 4);
  }
  brass(inner);
  if (kind === 'borrower') {
    ring(108, '#282532b8', 210);
    around(2, () => {
      x.fillStyle = gold;
      x.fillRect(-116, -149, 232, 14);
      x.fillRect(-102, -135, 7, 135);
      x.fillRect(95, -135, 7, 135);
      x.beginPath(); x.moveTo(-79, -124);
      x.bezierCurveTo(-74, -26, -9, -39, -7, 0); x.lineTo(7, 0);
      x.bezierCurveTo(9, -39, 74, -26, 79, -124); x.closePath();
      x.lineWidth = 5; x.strokeStyle = glint; x.stroke();
      ring(8, gold, 5, 0, -180);
    });
    ray(gold, [-45, -72], [45, -72], [0, -21]);
    ray(gold, [-62, 116], [62, 116], [0, 75]);
    x.fillRect(-2, -33, 4, 127);
  } else if (kind === 'yesterday') {
    // Phases mark the missing night. Only one face is completely dark.
    ring(103, '#26304ac2', 214);
    around(8, i => {
      ring(31, gold, 4, 0, -161);
      if (i === 0) return;
      x.save(); x.translate(0, -161); x.rotate(-i * TAU / 8);
      const right = i <= 4, edge = cos(PI * i / 4);
      x.beginPath();
      x.arc(0, 0, 28, -PI / 2, PI / 2, !right);
      x.ellipse(0, 0, abs(28 * edge), 28, 0, PI / 2, -PI / 2, right === (edge > 0));
      x.closePath(); x.fillStyle = glint; x.fill();
      x.restore();
    });
    ring(83, gold, 5);
    around(12, () => ray(glint, [0, -79], [6, -43], [0, -31], [-6, -43]));
    ring(19, gold, 26);
  } else if (kind === 'twins') {
    ring(108, 'rgba(82,59,32,.45)', 209);
    for (const s of [-1, 1]) {
      const u = 97 * s;
      ring(41, s < 0 ? ink : glint, 81, u, 0);
      ring(85, gold, 7, u, 0); ring(73, s < 0 ? glint : ink, 3, u, 0);
      x.save(); x.translate(u, 0);
      around(12, () => {
        x.fillStyle = s < 0 ? glint : ink;
        x.fillRect(-2, -74, 4, 13);
      });
      ray(s < 0 ? glint : ink, [-5, 14], [0, -57], [6, 14]);
      x.rotate(.866 * s);
      ray(s < 0 ? glint : ink, [-8, 11], [0, -43], [7, 11]);
      x.restore();
    }
    around(2, () => {
      ring(17, gold, 7, 0, -176);
      for (const s of [-1, 1]) ray(ink, [0, -153], [s * 96, -89], [s * 77, -96]);
    });
  } else if (!open) {
    ring(127, 'rgba(82,59,32,.45)', 156);
    around(kind === 'courier' ? 4 : 8, () => {
      ring(64, gold, 4, 0, -126);
      ring(53, glint, 2, 0, -126);
      ray(shadows, [0, -214], [22, -118], [0, -58], [-22, -118]);
      ray(gold, [0, -214], [16, -118], [0, -58]);
    });
    brass(57);
    ring(41, ink, 19); ring(27, glint, 6); ring(14, gold, 24);
  }
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = 'rgba(0,0,0,.3)';
  for (let i = 0; i < 9600; i++) x.fillRect(R(-506, 506), R(-506, 506), R(1, 6), R(1, 5));
  return stone(x, .67, true);
}

export function plaza(w, p, mat, face, radius, open) {
  const { V } = p.out;
  const rings = [];
  const well = radius * 0.52;
  if (open) {
    for (const [r, y, k] of [[well, -.52, .083], [well, 0, .45]]) {
      rings.push(V.map(({ x, z }) => {
        const t = r / hypot(x, z);
        return [t * x, t * z, y, [k, k * .82, k * .55]];
      }));
    }
  }
  for (const [inset, k] of [[1.43, 1], [.92, .91], [.86, .42], [.52, .48], [.44, .92], [0, .77]])
    rings.push(V.map(({ x, z }) => {
      const t = 1 - inset / hypot(x, z);
      return [t * x, t * z, 0, [k, k, k]];
    }));
  floor(w, p, mat, rings, 9.6, open ? -.52 : 0);
  if (face) medallion(w, p, face, radius);
}
