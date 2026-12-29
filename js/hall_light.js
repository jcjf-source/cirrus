// What glows of itself in the halls of the lamps: molten wax, wicks that burn along their length, the light of a projector and the cloth it falls on.
import { T, TAU } from './gfx.js';
import { NOISE } from './fxkit.js';

const world = 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);';
// u: along it in metres, v: across it from -1 to 1. p: where it is on the floor
const shade = (time, fragment, more = {}) => new T.ShaderMaterial({
  uniforms: { t: time, N: NOISE }, side: T.DoubleSide, ...more,
  vertexShader: `varying vec2 u; varying vec3 p; void main(){ u=uv; p=(modelMatrix*vec4(position,1.)).xyz; ${world} }`,
  fragmentShader: `varying vec2 u; varying vec3 p; uniform float t; uniform sampler2D N; ${fragment.replace(/}\s*$/, '#include <colorspace_fragment>\n}')}`,
});
const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };

export function lights(time) {
  // slow currents under a skin that has begun to cool
  const melt = shade(time, `void main(){ vec2 q=p.xz*.16+p.y*.3; float a=texture2D(N,q+vec2(t*.008,-t*.011)).r, b=texture2D(N,q*2.1+a*.42-vec2(t*.013,0.)).r, c=texture2D(N,q*5.3+b*.3+t*.01).r;
    float h=smoothstep(.22,.82,a*.35+b*.45+c*.25), vein=pow(1.-abs(b-.5)*2.,7.);
    vec3 o=mix(vec3(.36,.125,.024),vec3(1.02,.5,.12),h); o+=vec3(.7,.48,.2)*vein*h;
    gl_FragColor=vec4(o,1.);
  }`);
  // it falls in a rope, brightest where it leaves the lip
  const pour = shade(time, `void main(){ float n=texture2D(N,vec2(u.x*.35,u.y*.55+t*.55)).r; gl_FragColor=vec4(mix(vec3(1.5,.62,.12),vec3(2.1,1.35,.6),smoothstep(.35,.7,n))*(1.-.25*u.y),1.);
  }`);
  // a dark cord with fire creeping along it
  const cord = shade(time, `void main(){ float n=texture2D(N,vec2(u.x*.06-t*.012,.3)).r, m=texture2D(N,vec2(u.x*.7,u.y*.4+t*.05)).r, lit=smoothstep(.45,.68,n), strand=.5+.5*sin((u.x*9.+u.y*2.)*6.2832);
    gl_FragColor=vec4(vec3(.05,.036,.03)*(.5+strand)+lit*mix(vec3(.6,.03,.01),vec3(2.2,.42,.08),smoothstep(.35,.75,m))*(.55+.45*strand),1.);
  }`);
  const ray = shade(time, `void main(){ float n=texture2D(N,vec2(u.x*2.+t*.006,u.y*.7-t*.02)).r; float a=(1.-u.y)*(1.-u.y)*.8+.12; gl_FragColor=vec4(vec3(1.,.66,.3)*a*(.55+.75*n)*.12,1.);
  }`, add);
  // a hall full of candles, seen through tracery: brightest low down, lost in the vault
  const haze = shade(time, `void main(){ float n=texture2D(N,vec2(u.x*.5+t*.004,u.y*.35-t*.006)).r; float a=smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x)*pow(1.-u.y,1.7); gl_FragColor=vec4(vec3(.85,.5,.2)*a*(.5+.7*n),1.);
  }`, add);
  const own = [melt, pour, cord, ray, haze];
  const mesh = (g, m, order = 0) => { const o = new T.Mesh(g, m); o.renderOrder = order; o.name = 'glow'; return o; };
  return {
    own,
    disc: (x, y, z, r) => mesh(new T.CircleGeometry(r, 40).rotateX(-Math.PI / 2).translate(x, y, z), melt),
    sheet: (x, y, z, w, d) => mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), melt),
    // facing along x
    pane: (x, y, z, w, h) => mesh(new T.PlaneGeometry(w, h).rotateY(Math.PI / 2).translate(x, y + h / 2, z), haze, 7.2),
    fall(a, b, r = 0.12) {
      const P = Array.from({ length: 9 }, (_, i) => { const k = i / 8; return new T.Vector3(a[0] + (b[0] - a[0]) * Math.sqrt(k), a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * Math.sqrt(k)); });
      const g = new T.TubeGeometry(new T.CatmullRomCurve3(P), 14, r, 8), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); // down it, for the shader
      return mesh(g, pour);
    },
    rope(points, r = 0.09) {
      const c = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = c.getLength(), g = new T.TubeGeometry(c, Math.max(8, Math.round(L * 1.6)), r, 6), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L);
      return mesh(g, cord);
    },
    // from a lens to what it lights: a cone, open at both ends
    beam(a, b, r0, r1) {
      const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, 28, 1, true).translate(0, L / 2, 0), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, g.attributes.position.getY(i) / L);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a);
      return mesh(g, ray, 7.4);
    },
  };
}

// The cloth of the shadow play: a warm sun behind it, and in front of that the crooked trees and arches of wherever the uncounted went.
export function silk(w, h, random) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d', { willReadFrequently: true }), g = x.createRadialGradient(520, 270, 20, 520, 270, 620);
  for (const [k, col] of [[0, '#fff3c9'], [0.2, '#ffe2a0'], [0.45, '#e2b870'], [0.75, '#9d7a4c'], [1, '#5d4a35']]) g.addColorStop(k, col);
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const limb = (X, Y, a, L, r) => { if (r < 1.2) return; const u = X + Math.sin(a) * L, v = Y - Math.cos(a) * L; x.lineWidth = r; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.sin(a + 0.4) * L * 0.5, Y - Math.cos(a + 0.4) * L * 0.5, u, v); x.stroke(); for (let i = 0; i < 2 + (random() < 0.4); i++) limb(u, v, a + random(-0.95, 0.95), L * random(0.6, 0.86), r * 0.64); };
  x.lineCap = 'round';
  for (const [blur, col, trees] of [[7, 'rgba(92,62,34,.5)', [[250, 0.1, 150, 26], [815, -0.12, 155, 27], [60, 0.2, 130, 22], [968, -0.2, 138, 23]]], [2.5, 'rgba(62,40,24,.6)', [[150, 0.12, 136, 23], [905, -0.16, 140, 24]]]]) {
    x.filter = `blur(${blur}px)`; x.strokeStyle = x.fillStyle = col;
    for (const [X, a, L, r] of trees) limb(X, 540, a, L, r);
    // an arch, and one who stands under it
    for (const X of blur > 5 ? [365, 700] : [735]) { x.lineWidth = 13; x.beginPath(); x.moveTo(X - 42, 520); x.lineTo(X - 42, 380); x.arc(X, 380, 42, Math.PI, 0); x.lineTo(X + 42, 520); x.stroke(); x.beginPath(); x.ellipse(X, 470, 13, 52, 0, 0, TAU); x.arc(X, 407, 11, 0, TAU); x.fill(); }
  }
  x.filter = 'none'; x.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 14; i++) { const X = random(0, 1024), q = x.createLinearGradient(X - 26, 0, X + 26, 0); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#efe6d8'); q.addColorStop(1, '#fff'); x.fillStyle = q; x.fillRect(X - 26, 0, 52, 512); }
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const G = new T.PlaneGeometry(w, h, 24, 10), P = G.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w * 2, v = P.getY(i) / h * 2; P.setXYZ(i, P.getX(i) * (1 - 0.05 * (1 - v * v)), P.getY(i) - (1 - u * u) * 0.34 * (v > 0 ? v : -v * 0.6), Math.cos(u * 1.4) * 0.34 + Math.sin(u * 19) * 0.045 * (1 - Math.abs(v) * 0.4)); }
  G.computeVertexNormals();
  const m = new T.Mesh(G, new T.MeshBasicMaterial({ map, side: T.DoubleSide, fog: false })); m.material.color.setScalar(1.25); m.name = 'silk';
  return m;
}
