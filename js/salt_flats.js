import { TAU, rng, noise, lerp } from './gfx.js';
import { floor, paint, stone } from './terrace_parts.js';

const { abs, min, max, hypot, sin, cos, PI } = Math;

// Warped Voronoi cells with a darker seam and raised salt on either
// side. Both the sites and the wash repeat at the edges of the canvas.
export function salt() {
  const N = 512, ctx = paint(N), pixels = ctx.createImageData(N, N);
  const R = rng(2903);
  const count = 8, sites = Array.from({ length: count * count }, () => [R(.04, .96), R(.04, .96), R(-12, 12)]);
  const waves = [3, 7, 17, 36, 80].map(n => {
    const line = Array.from({ length: n * n }, () => R(-1, 1));
    const at = (i, j) => line[(i % n) + (j % n) * n];
    return (x, y) => {
      const u = x * n, v = y * n, i = Math.floor(u), j = Math.floor(v);
      return lerp(lerp(at(i, j), at(i + 1, j), u - i), lerp(at(i, j + 1), at(i + 1, j + 1), u - i), v - j);
    };
  });
  for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N;
    const a = waves[0](u, v), b = waves[1](u, v), c = waves[2](u, v), d = waves[3](u, v), f = waves[4](u, v);
    const x = count * (1 + u) + .28 * a + .11 * c + .03 * f;
    const z = count * (1 + v) + .29 * b + .042 * d + .016 * f;
    let best = 9, next = 9, tint = 0;
    for (let j = Math.floor(z) - 1; j <= Math.floor(z) + 1; j++)
      for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
        const p = sites[(i % count) + (j % count) * count];
        const dist = (x - i - p[0]) ** 2 + (z - j - p[1]) ** 2;
        if (dist < best) { next = best; best = dist; tint = p[2]; }
        else next = min(next, dist);
      }
    const h = next - best, dry = a * .46 + b * .27 + c * .18 + d * .12 + f * .15;
    const ridge = max(0, 1 - h / .135) * 23 - max(0, 1 - h / .037) * 78;
    const light = 192 + tint + 38 * dry + ridge * min(1, .76 + dry) + R(-9, 9) + f * 10;
    const clay = max(0, -dry - 0.1) * 48;
    pixels.data[o++] = light + 11 - clay * .39;
    pixels.data[o++] = light + 5 - clay * .24;
    pixels.data[o++] = light - 8 + clay * .22;
    pixels.data[o++] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return stone(ctx, 1.05);
}

export function strand(w, p, mat, water) {
  const points = [];
  for (const { A, B, way, i } of p.out.E) {
    const distance = hypot(A.x - B.x, A.z - B.z), count = Math.ceil(distance / .51);
    const previous = p.out.E.at(i - 1);
    for (let j = 0; j < count; j++) {
      const x = lerp(A.x, B.x, j / count), z = lerp(A.z, B.z, j / count);
      const d = hypot(x, z), u = x + p.x, v = z + p.z;
      const f = noise(u * .36, v * .36), coarse = noise(u * .17, v * .17);
      const wave = noise(u * 1.25, v * 1.25);
      const lip = (way || (!j && previous.way)) ? 0 : (0.73 * coarse + .32 * wave + .49 * f);
      points.push({ x, z, d, f, coarse, wave, lip });
    }
  }
  const band = (offset, y, colour) => points.map(({ x, z, d, f, coarse, wave, lip }) => {
    const r = 1 + offset(lip, f, coarse, wave) / d;
    return [x * r, z * r, y(wave, lip), colour(f, coarse, wave, lip)];
  });
  const base = (f, g, h) => [1.05 + g * .17, 1.07 + h * .15, 1.05 + f * .17];
  const flat = () => 0;
  const rings = [
    band(() => -5, flat, base),
    band((l, f, g) => -1.42 - g * 1.81, flat, (f, g) => [1 + g * .24, 1 + f * .2, 1.02 + f * .11]),
    band((l, f, g) => -0.12 - f * 1.25, flat, (f, g, h) => [0.51 + g * .42, 0.53 + g * .43, 0.55 + h * .35]),
    band(l => l * .42, (v, l) => l ? (v - .6) * .15 : 0, (f, g, h, l) => l ? [.43 + h * .44, .39 + h * .45, .35 + h * .49] : [.96, .94, .9]),
    band(l => l * 1.12, v => -0.28 - .06 * v, (f, g, h) => [.22 + f * .5, .23 + f * .51, .23 + f * .53]),
    band(l => l * 1.35 + .35, () => -1.12, () => [.11, .13, .14]),
  ];
  floor(w, p, mat, rings, 9.83);
  water.shore(p, rings[4]);
}

// Vesper's sailing chart has been cut into the salt and filled with
// tarnished brass. Keep the inner field quiet for a future encounter.
export function compass(court) {
  const N = 1024, ctx = paint(N), R = rng(5831);
  ctx.translate(N / 2, N / 2);
  const iron = '#51433b', patina = '#2f6666', brass = '#c69950', edge = '#f0cd8b';
  const path = (...points) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  };
  const circle = (r, colour, width, x = 0, y = 0) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
  };
  const around = (n, draw) => {
    ctx.save();
    for (let i = 0; i < n; i++) { draw(i); ctx.rotate(TAU / n); }
    ctx.restore();
  };
  circle(481, iron, 16);
  circle(481, brass, 8);
  circle(483, edge, 2);
  circle(443, patina, 3);
  circle(426, iron, 1.7);
  ctx.fillStyle = iron;
  around(120, i => ctx.fillRect(-1.8, -469, 3.6, i % 5 ? 9 : 20));
  around(16, i => {
    ctx.fillStyle = patina;
    path([0, -503], [-9, -481], [0, -461], [9, -481]);
    ctx.fillStyle = edge;
    path([0, -494], [-4, -481], [0, -473], [4, -481]);
  });
  ctx.globalAlpha = .7;
  if (court === 'anchorite') {
    around(28, i => {
      ctx.beginPath();
      ctx.ellipse(0, -321, 48, i % 2 ? 8 : 22, 0, 0, TAU);
      ctx.strokeStyle = iron; ctx.lineWidth = 9; ctx.stroke();
    });
    circle(53, patina, 18, 0, -165);
    ctx.fillStyle = patina;
    ctx.fillRect(-15, -118, 30, 308);
    ctx.fillRect(-107, -82, 214, 26);
    ctx.beginPath(); ctx.arc(0, 7, 183, .35, PI - .35);
    ctx.lineWidth = 26; ctx.stroke();
    for (const s of [-1, 1]) path([s * 209, 104], [s * 198, 25], [s * 135, 64]);
  } else if (court === 'pearls') {
    around(12, () => {
      circle(56, patina, 8, 0, -315);
      circle(37, brass, 4, 0, -315);
      circle(21, edge, 9, 0, -315);
      ctx.beginPath(); ctx.ellipse(0, -137, 29, 121, 0, 0, TAU);
      ctx.strokeStyle = patina; ctx.lineWidth = 3; ctx.stroke();
    });
  } else if (court === 'undertow') {
    around(9, () => {
      ctx.beginPath(); ctx.moveTo(0, -406);
      ctx.bezierCurveTo(265, -314, -214, -236, 11, -57);
      ctx.lineWidth = 18; ctx.strokeStyle = patina; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = edge; ctx.stroke();
    });
  } else if (court === 'lighthouse') {
    // A section through the lantern. The two prisms in the floor face
    // the same way as the double beam high above the sea.
    ctx.save();
    ctx.rotate(PI / 2);
    around(2, () => {
      ctx.fillStyle = '#2060649e';
      path([0, -62], [-162, -382], [162, -382]);
      for (const k of [-1, 1]) {
        ctx.fillStyle = brass;
        path([17 * k, -90], [175 * k, -379], [161 * k, -382]);
        ctx.fillStyle = edge;
        path([7 * k, -82], [97 * k, -373], [81 * k, -373]);
      }
      for (let j = 0; j < 8; j++) {
        const r = 145 + 33 * j;
        ctx.beginPath();
        ctx.arc(0, 0, r, -2.017, -1.125);
        ctx.lineWidth = 15;
        ctx.strokeStyle = patina; ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = edge; ctx.stroke();
      }
      ctx.save();
      ctx.rotate(PI / 2);
      for (const k of [-1, 1]) {
        ctx.fillStyle = iron;
        path([k * 42, -99], [k * 137, -298], [k * 94, -335], [k * 25, -119]);
      }
      for (const r of [105, 119, 303, 334]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, -2.09, -1.052);
        ctx.strokeStyle = patina; ctx.lineWidth = 16; ctx.stroke();
        ctx.strokeStyle = brass; ctx.lineWidth = 5; ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();
    circle(111, iron, 25);
    circle(111, brass, 13);
    circle(93, patina, 7);
  } else {
    circle(320, patina, 5);
    circle(298, brass, 2);
    circle(196, patina, 4);
    around(16, i => {
      const r = i % 2 ? 195 : i % 4 ? 295 : 402;
      ctx.fillStyle = i % 2 ? iron : patina;
      path([0, -r], [-34, -85], [0, -58]);
      ctx.fillStyle = brass;
      path([0, -r], [34, -85], [0, -58]);
      ctx.fillStyle = edge;
      path([0, -r], [5, -82], [0, -84]);
    });
  }
  circle(72, iron, 12); circle(69, brass, 6);
  circle(54, patina, 3); circle(26, brass, 8);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  for (let i = 0; i < 16000; i++) ctx.fillRect(R(-512, 512), R(-512, 512), R(1, 6), R(1, 4));
  return stone(ctx, .55, true);
}
