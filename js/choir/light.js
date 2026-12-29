// A window is a source in space. Project its tracery onto the actual paving
// (including all the steps), then scatter a little light in the air between.
import { T, TAU } from '../gfx.js';
import { paint } from '../terrace_parts.js';
import { seeThrough } from '../props.js';

const { cos, sin, hypot } = Math;
let image;
function wheel() {
  if (image) return image;
  const q = paint(512);
  q.translate(256, 256);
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
  image = new T.CanvasTexture(q.canvas);
  image.colorSpace = T.SRGBColorSpace;
  return image;
}

// Project along the line from each pane to the centre of its pool. The
// normal map and the flagstone colour break the light along chips and joints.
export function projected(m, sources) {
  const count = sources.length;
  m.onBeforeCompile = s => {
    seeThrough(s);
    if (!count) return;
    Object.assign(s.uniforms, {
      windowMask: { value: wheel() },
      paneRay: { value: sources.map(p => p.ray) },
      panePool: { value: sources.map(p => p.pool) },
      paneTint: { value: sources.map(p => p.tint) },
    });
    s.fragmentShader =
      `
      uniform sampler2D windowMask;
      uniform vec4 paneRay[${count}], panePool[${count}];
      uniform vec3 paneTint[${count}];\n` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      #ifdef USE_FOG
        for (int i=0; i<${count}; ++i) {
          vec3 at = vFP - panePool[i].xyz;
          vec2 dir = paneRay[i].xy;
          vec2 offset = at.xz - at.y * dir;
          vec2 u = vec2(dot(offset,vec2(dir.y,-dir.x)),dot(offset,dir)*paneRay[i].z) * paneRay[i].w;
          vec3 pool = texture2D(windowMask,.5 + .5*u + normal.xy*.008,1.6).rgb;
          outgoingLight += paneTint[i] * mix(pool, pool.bgr, panePool[i].w) *
            min(vec3(1.), diffuseColor.rgb * 4.7) * (1.-smoothstep(.78,1.,length(u)));
        }
      #endif
      #include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'choir-flags-' + count;
  return m;
}

export function light(c) {
  const sources = [],
    positions = [],
    colours = [],
    coords = [],
    indices = [];
  function window(from, to, radius, strength = 0.8, tint = 0xffffff, cool = false) {
    const [dx, height, dz] = from.map((v, i) => v - to[i]);
    const length = hypot(dx, dz);
    const colour = new T.Color(tint).multiplyScalar(strength);
    sources.push({
      pool: new T.Vector4(...to, +cool),
      ray: new T.Vector4(dx / height, dz / height, 1 / Math.sqrt(1 + (length / height) ** 2), height / length / radius),
      tint: colour,
    });
    // Different strips of light are picked out by the main and side panes.
    const side = new T.Vector3(dz / length, 0, -dx / length);
    const source = new T.Vector3(...from),
      target = new T.Vector3(...to);
    for (let i = -5; i <= 5; i++) {
      const u = i * 0.165,
        arc = Math.sqrt(1 - u * u),
        reach = radius * c.R(0.075, 0.32);
      const t = colour.clone().multiply(new T.Color(i % 3 ? (cool ? 0x759efb : 0xff657d) : 0xffbb72));
      const head = source.clone().addScaledVector(side, u * radius * 0.72);
      head.y += c.R(-0.5, 0.61) * radius * arc;
      const foot = target.clone().addScaledVector(side, u * radius);
      foot.x -= ((head.y - source.y) * dx) / height;
      foot.z -= ((head.y - source.y) * dz) / height;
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
  return { sources, window, finish, dispose: () => material?.dispose() };
}
