// Local carving tools. The same transform places the sculpture, its lamps,
// and its footprint. Thin brass edges and the faces of leaded glass share
// the game's occlusion cut when the player walks behind them.
import { T, TAU, box, cyl, pbr, rng } from '../gfx.js';
import { Kit, place, seeThrough } from '../props.js';
import { between, put } from '../terrace_parts.js';

const { sin, cos, hypot, PI } = Math;

export const BOTH = [-1, 1];
export const INK = [0x1b1c2b, 0x373749],
  SLATE = [0x353449, 0x696579],
  PALE = [0x736e7d, 0xbeb4af];
export const GOLD = [0x775134, 0xeabe75],
  BRASS = [0x43302b, 0xae8150],
  LEAD = [0x181b28, 0x433d44];
export const PEARL = [0xbaabb3, 0xf4e0b9],
  LAPIS = [0x222141, 0x3d5280],
  WOOD = [0x331f22, 0x80503c];

export function stone(k, x, y, z, width, height, depth, colour = SLATE, yaw = 0, band = 'worn') {
  k.add(box(width, height, depth), colour, { p: [x, y, z], r: [0, yaw, 0], tex: [band, Math.max(1, width / 4)] });
}
export function rod(k, a, b, r, colour = GOLD, tip = r, n = 6) {
  between(k, cyl(tip, r, hypot(...a.map((v, i) => v - b[i])), n, true), colour, a, b);
}
export function lintel(k, a, b, width, depth, colour = SLATE) {
  between(k, box(width, hypot(...a.map((v, i) => v - b[i])), depth), colour, a, b, { tex: ['worn'] });
}
// Follow a line with a strip of facets. No caps at bends, and both edges
// of a joint always meet at the same vertex, even in a very tight ogee.
export function rib(k, path, r, colour = GOLD, depth = r, n = 6) {
  const pts = [],
    normals = [],
    uv = [],
    ix = [];
  for (let i = 0; i < path.length; i++) {
    const [x, y, z] = path[i],
      prev = path[i - 1] || path[i],
      next = path[i + 1] || path[i];
    const dx = next[0] - prev[0],
      dy = next[1] - prev[1],
      length = hypot(dx, dy);
    const nx = -dy / length,
      ny = dx / length;
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n,
        side = cos(a),
        front = sin(a);
      pts.push(x + nx * r * side, y + ny * r * side, z + depth * front);
      normals.push(nx * side, ny * side, front);
      uv.push(i / (path.length - 1), j / n);
      if (!i) continue;
      const u = (i - 1) * n + j,
        v = (i - 1) * n + ((j + 1) % n);
      ix.push(u, v, u + n, v, v + n, u + n);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  k.add(geo, colour, { tex: ['worn'] });
}
// A pointed arch struck from two centres on the spring line.
export function arch(k, x, y, z, half, rise, r, colour = PALE, depth = r, count = 10) {
  const radius = (half * half + rise * rise) / (2 * half);
  const top = Math.acos(1 - half / radius);
  for (const s of BOTH) {
    const path = [];
    for (let i = 0; i <= count; i++) {
      // A wide nave uses a depressed pointed vault. The two-centre
      // construction alone would turn down before meeting its keystone.
      if (rise < half) {
        const a = (PI * 0.5 * i) / count;
        path.push([x + s * half * cos(a), y + rise * sin(a) * (1 - 0.3 * cos(a)), z]);
      } else {
        const a = (top * i) / count;
        path.push([x + s * (half - radius * (1 - cos(a))), y + radius * sin(a), z]);
      }
    }
    rib(k, path, r, colour, depth);
  }
}

export function frame(x, y, z, yaw = 0, scale = 1) {
  const u = cos(yaw) * scale,
    v = sin(yaw) * scale;
  return (a, b, c) => [x + u * a + v * c, y + b * scale, z + u * c - v * a];
}

let panes;
export function glass() {
  if (panes) return panes;
  panes = pbr({ side: T.DoubleSide, roughness: 0.36 }, 'soft');
  panes.onBeforeCompile = s => {
    seeThrough(s);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float fired = 1.;
      #ifdef USE_FOG
        vec3 p = vFP * 9.;
        vec3 w = sin(p.yzx + sin(2.1 * p.zxy + sin(p.xyz * 3.9)));
        fired += dot(w,vec3(.105)) + sin(dot(p, vec3(13.2, 8.1, 11.2))) * .053;
      #endif
      outgoingLight = diffuseColor.rgb * (2.14*fired) + outgoingLight * .3;
      #include <opaque_fragment>`
    );
  };
  panes.customProgramCacheKey = () => 'choir-leaded-glass';
  return panes;
}

// A small, soft contact shadow. Lifted rooms need their own floor height.
function shade(w, x, y, z, r, strength, depth = r, yaw = 0) {
  const local = frame(x, y + 0.024, z, yaw);
  const colour = w.pal.shade;
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12,
      b = (TAU * (i + 1)) / 12;
    w.aoP.push(x, y + 0.024, z, ...local(r * sin(a), 0, depth * cos(a)), ...local(r * sin(b), 0, depth * cos(b)));
    w.aoC.push(...colour, strength, ...colour, 0, ...colour, 0);
  }
}

// Cool light reflected up by the cloud sea catches the downward facets.
// Bake it once into the carved stone. Fade to the ordinary material at
// the coping so the playable floor keeps its original lighting.
function cloudLight({ pos, nor, col }, height) {
  for (let i = 0; i < pos.length; i += 3) {
    const depth = height - pos[i + 1];
    if (depth < 0.45) continue;
    const side = 0.94 - nor[i + 1] * 0.67 + nor[i] * 0.28 - nor[i + 2] * 0.13;
    const light = Math.min(1, (depth - 0.45) / 5) * side;
    col[i] *= 1 + light * 1.11;
    col[i + 1] *= 1 + light * 1.42;
    col[i + 2] *= 1 + light * 1.76;
  }
}

export function workshop(w, relief) {
  const k = new Kit(),
    glow = new Kit(),
    R = rng(w.lay.seed * 317);
  const solid = (x, y, z, r) => {
    w.solids.push({ x, z, r });
    shade(w, x, y, z, r * 1.62, 0.62);
  };
  function mount(x, y, z, yaw, size, draw) {
    const body = new Kit(),
      lights = new Kit();
    draw(body, lights, frame(x, y, z, yaw, size));
    const m = place(x, y, z, yaw, size);
    if (body.n) k.put(body, m);
    if (lights.n) glow.put(lights, m);
  }
  function prop(name, x, y, z, yaw = 0, size = 1, width = size) {
    // A lancet's two openings remain walkable. The clustered jambs
    // and the slender mullion have separate feet, at the window's width.
    if (name === 'Lancet') {
      const at = frame(x, y, z, yaw);
      for (const u of [-1.86, 0, 1.86]) {
        const [a, , b] = at(u * width, 0, 0);
        w.solids.push({ x: a, z: b, r: u ? 0.31 * size : 0.13 * size });
      }
    }
    return w.night.place('stair' + name, x, z, yaw, size, y, width);
  }
  // Narrow furniture gets a row of circles following its long side.
  function furniture(name, x, y, z, yaw = 0, size = 1) {
    prop(name, x, y, z, yaw, size);
    const [wide, , deep] = w.night.records['stair' + name].size;
    const at = frame(x, y, z, yaw, size),
      r = Math.max(0.32, deep * 0.47);
    const n = Math.max(1, Math.ceil((wide - r * 2) / (r * 1.5)));
    for (let j = 0; j <= n; j++) {
      const [a, , b] = at((j / n - 0.5) * Math.max(0, wide - r * 2), 0, 0);
      w.solids.push({ x: a, z: b, r: r * size });
    }
    shade(w, x, y, z, wide * size * 0.8, 0.63, size * (deep * 0.74 + 0.45), yaw);
  }
  // Keep the temporary vertex arrays bounded as the builder goes up
  // the stair. Only packed GPU buffers survive to the next landing.
  function finish(height) {
    if (height != null) cloudLight(k, height);
    if (k.n) relief.track(put(w, k));
    if (glow.n) put(w, glow, 0, 0, 0, 0, false, glass());
    Object.assign(k, new Kit());
    Object.assign(glow, new Kit());
  }
  return {
    w,
    lay: w.lay,
    k,
    glow,
    R,
    mount,
    solid,
    furniture,
    put: prop,
    finish,
    shade: (x, y, z, r, strength = 0.52, depth, yaw) => shade(w, x, y, z, r, strength, depth, yaw),
  };
}
