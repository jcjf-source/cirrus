// A window is a source in space. Project its tracery onto the actual paving
// (including all the steps), then scatter a little light in the air between.
import { T, TAU, rng } from '../gfx.js';
import { paint } from '../terrace_parts.js';
import { seeThrough } from '../props.js';
import { air } from './air.js';
import { projection, paneCoordinates } from './projection.js';

const { cos, sin, hypot } = Math;
function wheel(q) {
  const bed = q.createRadialGradient(0, 0, 0, 0, 0, 248);
  bed.addColorStop(0, '#e0b790');
  bed.addColorStop(0.44, '#6e2d44');
  bed.addColorStop(0.88, '#5e364c');
  bed.addColorStop(1, '#000');
  q.fillStyle = bed;
  q.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < 12; i++) {
    q.rotate(TAU / 12);
    q.fillStyle = ['#e9987b', '#e44972', '#ad3863'][i % 3];
    q.beginPath();
    q.moveTo(0, -38);
    q.bezierCurveTo(-9, -86, -52, -115, 0, -148);
    q.bezierCurveTo(52, -115, 9, -86, 0, -38);
    q.fill();
    if (i === 1 || i === 2) continue;
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3;
      q.beginPath();
      q.arc(15 * sin(a), -183 + 15 * cos(a), 11, 0, TAU);
      q.fillStyle = j === 0 ? '#ffb368' : '#fb5363';
      q.fill();
    }
  }
  for (const [r, tint] of [
    [38, '#471733'],
    [28, '#ffe4af'],
  ]) {
    q.beginPath();
    q.arc(0, 0, r, 0, TAU);
    q.fillStyle = tint;
    q.fill();
  }
}

// Read the panes cut by the modeller, including the vanes missing from
// the wing. Nothing needs a second hand-painted version of the lead lines.
function trace(q, { g, x, y, width, height, end }) {
  const tint = new T.Color();
  const point = i => [(464 * (g.pos[3 * i] - x)) / width, (464 * (y - g.pos[3 * i + 1])) / height];
  const glow = q.createRadialGradient(0, 0, 3, 0, 0, 246);
  glow.addColorStop(0, '#73324e');
  glow.addColorStop(1, '#000');
  q.fillStyle = glow;
  q.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < end; i += 3) {
    const a = g.idx[i],
      b = g.idx[i + 1],
      c = g.idx[i + 2];
    q.beginPath();
    q.moveTo(...point(a));
    q.lineTo(...point(b));
    q.lineTo(...point(c));
    q.closePath();
    // Every facet picks up its own pigment from the original glass.
    tint.fromArray(g.col, 3 * a).multiplyScalar(1.66);
    q.fillStyle = tint.getStyle();
    q.fill();
  }
}

// The atlas belongs to this visit. The GPU carries one sampler regardless
// of the number of windows, and no long-lived copies of the carving kits.
function faces(sources, rich) {
  const cells = Math.ceil(Math.sqrt(sources.length)),
    size = rich ? 512 : 256;
  const q = paint(size * cells);
  q.fillStyle = '#000';
  q.fillRect(0, 0, size * cells, size * cells);
  for (const [i, source] of sources.entries()) {
    q.save();
    q.translate(size * ((i % cells) + 0.5), size * (Math.floor(i / cells) + 0.5));
    q.scale(size / 512, size / 512);
    q.beginPath();
    q.rect(-256, -256, 512, 512);
    q.clip();
    if (source.panes) trace(q, source.panes);
    else wheel(q);
    source.panes = null;
    q.restore();
  }
  const atlas = new T.CanvasTexture(q.canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.flipY = false;
  return { atlas, cells };
}

// Only the normal map perturbs the rays, breaking them along chips and
// joints. Keep a gutter around each plate at the coarse mip levels.
function projected(m, { atlas, cells }) {
  m.onBeforeCompile = s => {
    seeThrough(s);
    s.uniforms.windowMask = { value: atlas };
    s.vertexShader =
      'attribute vec4 pane; varying vec4 vPane;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPane = pane;');
    s.fragmentShader =
      'uniform sampler2D windowMask; varying vec4 vPane;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if (vPane.w > .0) {
        vec2 u = vPane.xy + normal.xy*.016;
        float edge = max(abs(u.x), abs(u.y));
        float i = floor(vPane.z + .5);
        const float n = ${cells}.;
        vec2 centre = vec2(mod(i,n), floor(i/n)) + .5;
        vec3 tint = texture2D(windowMask,(centre + clamp(u,-.97,.97)*.5)/n,1.35).rgb;
        outgoingLight += tint * min(vec3(1.), diffuseColor.rgb * 4.7) *
          vPane.w * (1.-smoothstep(.79,1.,edge));
      }
      #include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'choir-flags-' + cells;
  return m;
}

export function light(c) {
  const sources = [],
    positions = [],
    colours = [],
    coords = [],
    indices = [];
  const R = rng(4893),
    dust = air(c.w);
  let chart;
  function paving(m, g, ends) {
    chart = faces(sources, c.w.rich);
    const data = paneCoordinates(g.attributes.position.array, ends, sources);
    g.setAttribute('pane', new T.BufferAttribute(data, 4));
    return projected(m, chart);
  }
  function window(from, to, radius, strength, glass) {
    const [dx, height, dz] = from.map((v, i) => v - to[i]);
    const length = hypot(dx, dz);
    const colour = new T.Color(0xffffff).multiplyScalar(strength);
    sources.push({
      low: to[1],
      high: from[1],
      strength,
      project: projection(from, to, radius),
      panes: glass && { ...glass, end: glass.g.idx.length },
    });
    // Different strips of light are picked out by the main and side panes.
    const side = new T.Vector3(dz / length, 0, -dx / length);
    const source = new T.Vector3(...from),
      target = new T.Vector3(...to);
    for (let i = -5; i <= 5; i++) {
      const u = i * 0.165,
        arc = Math.sqrt(1 - u * u),
        reach = radius * R(0.075, 0.32);
      const t = colour.clone().multiply(new T.Color(i % 3 ? 0xff657d : 0xffbb72));
      const head = source.clone().addScaledVector(side, u * radius * 0.72);
      head.y += R(-0.5, 0.61) * radius * arc;
      const foot = target.clone().addScaledVector(side, u * radius);
      foot.x -= ((head.y - source.y) * dx) / height;
      foot.z -= ((head.y - source.y) * dz) / height;
      dust.ray(head, foot, reach);
      const base = positions.length / 3;
      for (const a of [0, 1])
        for (const s of [-1, 1]) {
          const p = (a ? foot : head).clone().addScaledVector(side, s * reach * (a ? 1.5 : 0.62));
          positions.push(...p.toArray());
          coords.push(s, a);
          colours.push(...t.toArray());
        }
      indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
    }
  }

  let material;
  function finish() {
    dust.finish();
    if (!indices.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(coords, 2));
    g.setIndex(indices);
    material = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexColors: true,
      vertexShader: `
        varying vec2 st;
        varying vec3 tint;
        varying float fade;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.);
          st = uv;
          tint = color;
          fade = smoothstep(1., 9., -p.z) * (1. - smoothstep(48., 120., -p.z));
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `
        varying vec2 st;
        varying vec3 tint;
        varying float fade;
        void main() {
          float v = (1.-smoothstep(.0, 1., abs(st.x))) * smoothstep(.0, .14, st.y) * (1.-smoothstep(.05,1.,st.y));
          gl_FragColor = vec4(tint, .084 * v * fade);
        }`,
    });
    material.forceSinglePass = true;
    const mesh = new T.Mesh(g, material);
    mesh.name = 'Light through the nave';
    mesh.renderOrder = 2;
    c.w.g.add(mesh);
  }
  return {
    paving,
    window,
    finish,
    dispose() {
      material?.dispose();
      chart?.atlas.dispose();
      dust.dispose();
    },
  };
}
