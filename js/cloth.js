// Cloth that is really cloth: the gladiator's torn mantle and waistcloth, and the cape of the one he duels. Points on threads that
// stretch very little, stepped about 110 times a second.
import { T } from './gfx.js';
import { DIES } from './set_crests.js';
import { SIZE } from './herorig.js';
import { V, smooth } from './limbs.js';

// His old wool: heavy enough to trail down his back at a run, and thrown out behind him by the gust of a blow
const WOOL = { heavy: 27, lift: 0.25, back: 1.6, gale: 30, rise: 17 },
  breeze = (t) => 2 + 1.7 * Math.sin(t * 0.62) + 0.8 * Math.sin(t * 1.7 + 1);
// what computeVertexNormals does, without the hundreds of small objects a frame it leaves behind
function shade(g) {
  const p = g.attributes.position.array,
    I = g.index.array,
    A = g.attributes.normal,
    n = A.array;
  n.fill(0);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3,
      b = I[i + 1] * 3,
      c = I[i + 2] * 3,
      ux = p[c] - p[b],
      uy = p[c + 1] - p[b + 1],
      uz = p[c + 2] - p[b + 2],
      vx = p[a] - p[b],
      vy = p[a + 1] - p[b + 1],
      vz = p[a + 2] - p[b + 2],
      x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    n[a] += x;
    n[a + 1] += y;
    n[a + 2] += z;
    n[b] += x;
    n[b + 1] += y;
    n[b + 2] += z;
    n[c] += x;
    n[c + 1] += y;
    n[c + 2] += z;
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  A.needsUpdate = true;
}

/* ---------- the mantle, and the duellist's cape ---------- */
// Old wool: the hem is torn into tongues, longest in the middle and at the corners, the sides are frayed, there are rents in it, and
// the mud never came out.
// weave: x across the cloth and y down it, z how far in from its left side, w how wide it is; x, z and w in widths of the mantle.
// slung: how much it sags between two shoulders at the top.
// Bake the same goldwork used in the set book to a small texture once.
// Sampling in weave coordinates makes the badge fold, tear, and darken
// with the actual fabric, without an extra mesh or a separate draw.
const badges = new Map();
function embroidery(id, trim) {
  if (!DIES[id] || typeof Path2D === 'undefined') return null;
  if (badges.has(id)) return badges.get(id);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d', { willReadFrequently:true });
  if (!ctx) return null;
  ctx.scale(2.56,2.56);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const [die, cut] = DIES[id].map(d=>new Path2D(d));
  const gold='#'+trim.toString(16).padStart(6,'0');
  ctx.strokeStyle='#150f1b';
  ctx.lineWidth=6;
  ctx.stroke(die);
  ctx.fillStyle=gold;
  ctx.fill(die,'evenodd');
  ctx.lineWidth=1.4;
  ctx.strokeStyle='#fff9d6';
  ctx.stroke(die);
  ctx.fillStyle='#26131a';
  ctx.fill(cut,'evenodd');
  ctx.beginPath();
  ctx.arc(50,50,47,0,2*Math.PI);
  ctx.setLineDash([2,2]);
  ctx.strokeStyle=gold;
  ctx.stroke();
  const map = new T.CanvasTexture(canvas);
  map.flipY = false;
  map.colorSpace = T.SRGBColorSpace;
  badges.set(id,map);
  return map;
}
function badge(mat,crest,trim) {
  const u = mat.userData?.u;
  if (!u?.uBadge) return;
  u.uBadge.value = crest ? embroidery(crest,trim) : null;
  u.uBadgeOn.value = u.uBadge.value ? 1 : 0;
}
export function rags(m, slung = 1) {
  const was = m.onBeforeCompile;
  m.userData.u.uBadge = { value:null };
  m.userData.u.uBadgeOn = { value:0 };
  m.userData.u.uWet = { value: 0 }; // soaked black, from js/stain.js: matt, and only shining where it is heavy with it
  m.onBeforeCompile = (s) => {
    was(s);
    s.uniforms.uSlung = { value: slung };
    s.vertexShader = 'attribute vec4 weave; varying vec4 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=weave;');
    s.fragmentShader =
      `varying vec4 vW; uniform float uSlung, uWet, uBadgeOn; uniform sampler2D uBadge;
      float hs(float n){ return fract(sin(n*91.7)*4375.5); }
      float tear(float u){ float i=floor(u), f=fract(u), h=hs(i); return abs(f-(.25+.5*h))*(1.+h); }\n` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `{ float u=vW.x, v=vW.y, w=u+.012*sin(v*31.)+.006*sin(v*83.);
          float c=abs(vW.z/vW.w-.5)*2., hem=1.-.2*smoothstep(.0,.45,c)+.17*smoothstep(.55,1.,c)-.17*tear(w*6.)-.075*tear(w*17.+4.)-.03*tear(w*41.);
          if(v>hem) discard;
          if(min(vW.z,vW.w-vW.z)<.02*v*(tear(v*17.+u*2.)*1.4+.1)) discard;
          vec2 g=vec2(u*8.,v*6.5), k=floor(g), p=fract(g)-.5; float h=hs(k.x*7.+k.y*13.);
          if(k.y>3.&&h>.7&&length(p*vec2(3.4,1.05)+.13*sin(p.yx*11.))<.2+.16*(h-.7)*3.) discard; }
        #include <color_fragment>
        if(uBadgeOn>.5 && vW.x<2.){
          // The tabard is narrower than the mantle. Centre the device on
          // its front panel and let it wrap around the simulated folds.
          vec2 pos=uSlung>.5 ? (vW.xy-vec2(.5,.395))*vec2(1.42,1.86)+.5 :
            (vec2(vW.z/max(vW.w,.001),vW.y)-vec2(.5,.475))*vec2(1.04,2.56)+.5;
          if(all(greaterThan(pos,vec2(0.))) && all(lessThan(pos,vec2(1.)))){
            vec4 thread=texture2D(uBadge,pos);
            diffuseColor.rgb=mix(diffuseColor.rgb,thread.rgb*1.21,thread.a*.97);
          }
        }
        { float t=sin(vW.x*420.)*sin(vW.y*520.); diffuseColor.rgb*=.94+.1*t*smoothstep(1.2,.3,fwidth(vW.x)*420.);
          diffuseColor.rgb*=.86+.2*sin(vW.x*9.+vW.y*5.)*sin(vW.y*13.+2.);
          float x=vW.x-.5, swag=uSlung*smoothstep(.42,.05,vW.y);
          diffuseColor.rgb*=.7+.5*mix(pow(.5+.5*sin(vW.x*37.+1.6*sin(vW.x*11.)+.7*sin(vW.y*3.)),1.5),.5+.5*sin((vW.y+x*x*1.5)*42.+sin(x*7.)),swag*.8);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.118,.08)*(.95+.1*t),.62*smoothstep(.55,1.02,vW.y+.13*sin(vW.x*13.)*sin(vW.y*17.+vW.x*5.))); }`,
      )
      // near-black wool must not be taken for near-black steel
      .replace('#include <metalnessmap_fragment>', `vec3 wool=diffuseColor.rgb;\n#include <metalnessmap_fragment>\ndiffuseColor.rgb=wool; metalnessFactor=0.; roughnessFactor=max(roughnessFactor,.92);
        if(uWet>0.){ float l=dot(wool,vec3(.3,.59,.11)), au=smoothstep(.5,.75,(vColor.r-vColor.b)/max(vColor.r,.001))*smoothstep(.35,.7,vColor.r)*(1.-smoothstep(.7,.95,vW.y));
          float sod=smoothstep(.45,1.,vW.y+.16*sin(vW.x*23.+sin(vW.y*9.))); // from the hem up
          diffuseColor.rgb=mix(wool,vec3(.0035,.003,.004)+l*vec3(.075,.07,.085),uWet*(1.-au)); roughnessFactor=mix(roughnessFactor,.34,uWet*sod*(1.-au)); }`)
      // nor may a white sky turn it grey: only its folds and a blow may show
      .replace('#include <opaque_fragment>', 'outgoingLight*=1.-.66*uWet*(1.-uFlash);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'rags';
  return m;
}
const o3 = V();
export class Cape {
  constructor(scene, mat, { len = 1.36, wide = 0.52, flare = 0.52, torn = 0 } = {}) {
    // columns and rows crowd towards the border, so the gold trim stays narrow
    const U = (this.U = [0, 0.055, 0.2, 0.35, 0.5, 0.65, 0.8, 0.945, 1]),
      R = (this.R = [0, 0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.87, 0.965, 1]),
      W = (this.W = U.length),
      H = (this.H = R.length),
      n = W * H;
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.o = new Float32Array(n * 3);
    this.t = 0;
    const g = (this.g = new T.BufferGeometry()),
      col = [],
      ix = [],
      weave = [];
    this.wide = wide;
    this.flare = flare;
    this.back = torn ? -0.182 : -0.2; // his top edge is tucked in under the collar
    this.off = torn ? 0 : 0.03;
    this.top = torn ? 0.578 : 0.575;
    this.heavy = torn ? WOOL.heavy : 18;
    this.lift = torn ? WOOL.lift : 1;
    this.torn = torn;
    this.lie = 0.17;
    this.spread = torn ? 10 : 0; // how hard it is drawn out towards its corners
    this.sag = torn ? -0.24 : 0.2; // his is slung between the shoulder plates and dips in the middle
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        col.push(0, 0, 0);
        weave.push(U[i], R[j], U[i], 1);
        if (i < W - 1 && j < H - 1) {
          const k = j * W + i;
          ix.push(k, k + W, k + 1, k + 1, k + W, k + W + 1);
        }
      }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    if (torn) g.setAttribute('weave', new T.Float32BufferAttribute(weave, 4));
    g.setIndex(ix);
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.m = new T.Mesh(g, mat);
    this.m.castShadow = true;
    this.m.frustumCulled = false;
    this.m.renderOrder = 2;
    scene.add(this.m);
    this.a = V();
    this.len = len;
    this.pin = new Float32Array(W * 3);
    this.dye({ dark: 0x2c1470, light: 0x7b3fe0, trim: 0xffd98a });
  }
  dye({ dark, light, trim, crest }) {
    badge(this.m.material,crest,trim);
    const { U, R, W, H } = this,
      C = this.g.attributes.color,
      c = new T.Color(),
      a = new T.Color(dark),
      b = new T.Color(light),
      au = new T.Color(trim);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        c.copy(a).lerp(b, R[j] ** 1.4 * (1 - 0.25 * Math.abs(Math.sin(U[i] * 12.6))));
        if (i === 0 || i === W - 1 || j === H - 1) c.copy(au);
        C.setXYZ(j * W + i, c.r, c.g, c.b);
      }
    C.needsUpdate = true;
  }
  // how it hangs from this suit: how long it is, how high and how far back its top edge is pinned, how much its corners rise, and how
  // far behind him it lies
  hang({ len = 0.98, top = 0.578, back = -0.182, sag = -0.24, lie = 0.17 } = {}) {
    Object.assign(this, { len, top, back, sag, lie });
  }
  update(dt, torso, root, wind, gale = 0) {
    const { W, H, U, R, p, v, o, a, pin } = this,
      s = root.scale.x,
      full = this.len * s;
    for (let i = 0; i < W; i++) {
      const u = U[i] - 0.5;
      // gathered in soft pleats across the shoulders
      a.set(this.off + u * this.wide, this.top - u * u * this.sag, this.back + u * u * 0.22 - 0.012 * Math.cos(U[i] * 25)).applyMatrix4(torso.matrixWorld);
      pin[i * 3] = a.x;
      pin[i * 3 + 1] = a.y;
      pin[i * 3 + 2] = a.z;
    }
    if (!this.on || Math.hypot(pin[0] - p[0], pin[2] - p[2]) > 1.6) {
      this.on = true;
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = (j * W + i) * 3;
          p[k] = pin[i * 3];
          p[k + 1] = pin[i * 3 + 1] - R[j] * full;
          p[k + 2] = pin[i * 3 + 2];
          v[k] = v[k + 1] = v[k + 2] = 0;
        }
    }
    // the same number of equal steps to every frame of a kind, or it trembles
    const N = Math.max(1, Math.round(Math.min(0.05, dt) * 110)),
      h = Math.max(1e-4, Math.min(0.05, dt) / N),
      drag = 0.976 ** (h * 100),
      f = root.rotation.y,
      bx = -Math.sin(f),
      bz = -Math.cos(f),
      X = root.position.x,
      Z = root.position.z,
      y0 = root.position.y,
      // the cloth lies along his back, however far he leans
      top = o3.set(0, this.top, 0).applyMatrix4(torso.matrixWorld),
      low = 0.8 * s,
      push = 1.6 + wind * 0.8 * this.lift + gale * WOOL.gale,
      down = this.heavy - wind * this.lift - gale * WOOL.rise,
      tall = Math.max(0.3 * s, top.y - y0 - low),
      lx = top.x - X,
      lz = top.z - Z,
      thick = Math.min(1.6, Math.hypot(1, lx / tall, lz / tall));
    for (let n = dt > 1e-4 ? N : 0; n--; ) {
      this.t += h;
      o.set(p);
      const t = this.t,
        air = this.torn ? breeze(t) : 1.2;
      for (let k = W * 3, i = W; k < p.length; k += 3, i++) {
        const j = (i / W) | 0,
          w = Math.sin(t * 3.1 + i * 0.7) * 0.5 + Math.sin(t * 7.3 + j) * 0.5;
        const out = (this.spread * (1 - 0.5 * R[j]) + gale * 26) * (U[i % W] - 0.5) * 2; // a gust opens it like a sail
        v[k] += (bx * push + w * 2.2 + air - bz * out) * h;
        v[k + 1] += (w - down) * h;
        v[k + 2] += (bz * push + w * 1.4 + bx * out) * h;
        v[k] *= drag;
        v[k + 1] *= drag;
        v[k + 2] *= drag;
        p[k] += v[k] * h;
        p[k + 1] += v[k + 1] * h;
        p[k + 2] += v[k + 2] * h;
      }
      for (let q = 0; q < 5; q++) {
        p.set(pin);
        const tie = (A, B, L, sA) => {
          const dx = p[B] - p[A],
            dy = p[B + 1] - p[A + 1],
            dz = p[B + 2] - p[A + 2],
            d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4,
            e = (d - L) / d;
          const wa = sA ? 0 : 0.5,
            wb = sA ? 1 : 0.5;
          p[A] += dx * e * wa;
          p[A + 1] += dy * e * wa;
          p[A + 2] += dz * e * wa;
          p[B] -= dx * e * wb;
          p[B + 1] -= dy * e * wb;
          p[B + 2] -= dz * e * wb;
        };
        for (let j = 0; j < H; j++) {
          const wd = (this.wide + R[j] * this.flare) * s,
            len = j ? (R[j] - R[j - 1]) * full : 0;
          for (let i = 0; i < W; i++) {
            const k = (j * W + i) * 3;
            if (j) tie(k - W * 3, k, len, j === 1);
            if (j && i) tie(k - 3, k, wd * (U[i] - U[i - 1]));
          }
        }
        for (let k = W * 3; k < p.length; k += 3) {
          const y = p[k + 1] - y0,
            up = Math.min(1, Math.max(0, (y - low) / tall)),
            ax = X + lx * up,
            az = Z + lz * up,
            dx = p[k] - ax,
            dz = p[k + 2] - az,
            d = Math.hypot(dx, dz),
            r = (y > 1.62 * s ? 0.12 : y > 1.1 * s ? 0.2 : y > 0.62 * s ? 0.27 : 0.19) * s;
          if (d < r && y < 1.75 * s) {
            const l = d || 1;
            p[k] = ax + (dx / l) * r;
            p[k + 2] = az + (dz / l) * r;
          }
          if (p[k + 1] < 0.05) p[k + 1] = 0.05;
          // it may billow, but never folds up over his head
          const roof = pin[1] + 0.3 * s * R[(k / 3 / W) | 0];
          if (p[k + 1] > roof) p[k + 1] = roof;
          const fw = -(dx * bx + dz * bz) + (y > 1.1 * s ? this.lie : 0.14) * s * (1 + (thick - 1) * (up > 0 ? 1 : 0));
          if (fw > 0) {
            p[k] += bx * fw * 0.6;
            p[k + 2] += bz * fw * 0.6;
          }
        }
      }
      for (let k = 0; k < p.length; k++) {
        v[k] = (p[k] - o[k]) / h;
        if (v[k] > 26) v[k] = 26;
        else if (v[k] < -26) v[k] = -26;
      }
    }
    p.set(pin);
    this.g.attributes.position.needsUpdate = true;
    shade(this.g);
  }
}

/* ---------- the waistcloth ---------- */
// The same wool, hung from the belt: a strip in front, and two halves that overlap behind. Down to the lowest plate of the tassets it goes
// where they go; below that it is as free as the mantle, and only his legs are in its way.
// [bearing from straight ahead, height of the hem above the ground] of every column
const HEM = [[0.6, 0.42], [0.9, 0.35], [1.2, 0.3], [1.52, 0.29], [1.86, 0.3], [2.2, 0.31], [2.54, 0.3], [2.88, 0.28], [3.22, 0.27]],
  PANELS = [[[-0.54, 0.36], [-0.33, 0.31], [-0.11, 0.27], [0.11, 0.28], [0.33, 0.32], [0.54, 0.38]], HEM, HEM.map(([a, y]) => [-a, y + 0.02])],
  MANTLE = 0.86, // how wide the mantle is at its hem
  ROWS = 8,
  FIXED = 2, // rows that are sewn to him
  LEASH = [0, 0, 0.045, 0.15], // how far the next ones may stray from where the plates over them go
  TOP = [1.1, 0.985, 0.885];
const LEG = [
  ['thR', 'snR', 0.135, 0.112],
  ['snR', 'ftR', 0.112, 0.088],
  ['thL', 'snL', 0.135, 0.112],
  ['snL', 'ftL', 0.112, 0.088],
];
export class Waistcloth {
  constructor(mat, bones, at) {
    const weave = [],
      ix = [],
      ties = [],
      P = [];
    this.pins = []; // [vertex, [bone, weight, its place in that bone's frame] ...]
    this.out = []; // which way is outwards, for every column
    let n = 0;
    PANELS.forEach((cols, q) => {
      const x0 = q * 3.7,
        first = weave.length;
      let along = 0;
      cols.forEach(([a, hem], i) => {
        const side = a < 0 ? 'skR' : 'skL',
          b = q ? 0.55 * smooth(2.1, 3, Math.abs(a)) : 1,
          own = n;
        for (let j = 0; j < ROWS; j++, n++) {
          const y = j < 3 ? TOP[j] : TOP[2] + ((hem - TOP[2]) * (j - 2)) / (ROWS - 3),
            d = TOP[0] - y,
            r = (q ? 0.18 + (0.16 + 0.1 * Math.max(0, 1 - (Math.abs(a) - 1.45) ** 2)) * d ** 0.85 - (q > 1) * 0.012 : 0.168 + 0.13 * d) + (i % 2 ? 1 : -1) * 0.016 * Math.min(1, d * 3);
          P.push([Math.sin(a) * r, y, Math.cos(a) * r * 0.84]);
          if (j < LEASH.length) {
            const w = smooth(0, 0.13, SIZE.hip - y),
              to = [];
            for (const [name, k] of q ? [['hips', 1 - w], [side, w * (1 - b)], ['back', w * b]] : [['hips', 1 - w], ['front', w]]) if (k > 0.001) to.push([bones[name], k, P[n].map((v, e) => v - at[name][e])]);
            this.pins.push([n, LEASH[j], to]);
          }
        }
        if (i) along += Math.hypot(P[n - 1][0] - P[own - 1][0], P[n - 1][2] - P[own - 1][2]) / MANTLE;
        for (let j = 0; j < ROWS; j++) weave.push(x0 + along, (TOP[0] - P[own + j][1]) / (TOP[0] - hem), along, 1);
        this.out.push(Math.sin(a), Math.cos(a));
        for (let j = 0; j < ROWS; j++) {
          const k = own + j;
          if (j >= FIXED) ties.push([k - 1, k]);
          if (i && j >= FIXED) ties.push([k - ROWS, k]);
          if (i && j) ix.push(k - ROWS - 1, k - ROWS, k - 1, k - 1, k - ROWS, k);
        }
      });
      for (let k = first + 3; k < weave.length; k += 4) weave[k] = along;
    });
    this.n = n;
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.o = new Float32Array(n * 3);
    this.goal = new Float32Array(this.pins.length * 3);
    // from the belt down, so that a pull reaches the hem in one pass
    ties.sort((a, b) => (a[1] % ROWS) - (b[1] % ROWS));
    this.A = Uint16Array.from(ties, (t) => t[0] * 3);
    this.B = Uint16Array.from(ties, (t) => t[1] * 3);
    this.L = Float32Array.from(ties, ([a, b]) => Math.hypot(...P[a].map((v, e) => v - P[b][e])));
    this.held = Uint8Array.from(ties, ([a]) => +(a % ROWS < FIXED));
    this.legs = LEG.map(([a, b, r, q]) => [bones[a].matrixWorld.elements, bones[b].matrixWorld.elements, r, q]);
    this.hips = bones.hips.matrixWorld.elements;
    this.legAt = new Float32Array(LEG.length * 8);
    this.t = 0;
    const g = (this.g = new T.BufferGeometry());
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('weave', new T.Float32BufferAttribute(weave, 4));
    g.setIndex(ix);
    this.m = new T.Mesh(g, rags(mat, 0));
    this.m.castShadow = true;
    this.m.frustumCulled = false;
    this.m.renderOrder = 2;
  }
  // how much of him it covers: 'all' round, only the 'front', or 'none'
  cover(how) {
    if (how === this.covers) return;
    this.covers = how;
    const quads = PANELS.map((cols) => (cols.length - 1) * (ROWS - 1) * 6);
    this.g.setDrawRange(0, { all: Infinity, front: quads[0], none: 0 }[how]);
  }
  fitThighs(padding) {
    if (padding === this.padding) return;
    this.padding = padding;
    for (let i = 0; i < LEG.length; i++) {
      const [from, , r, q] = LEG[i];
      if (!from.startsWith('th')) continue;
      this.legs[i][2] = r + padding;
      this.legs[i][3] = q + padding;
    }
    this.refit = true;
  }
  // the mantle's own colours, so that the two are always one cloth
  dye({ dark, light, trim, crest }) {
    badge(this.m.material,crest,trim);
    const a = new T.Color(dark),
      b = new T.Color(light),
      c = new T.Color(),
      C = this.g.attributes.color,
      { array } = this.g.attributes.weave;
    for (let i = 0; i < this.n; i++) {
      c.copy(a).lerp(b, array[i * 4 + 1] ** 1.4 * 0.6);
      C.setXYZ(i, c.r, c.g, c.b);
    }
    C.needsUpdate = true;
  }
  update(dt, root, wind, gale) {
    // Inspect draws a static pose. Give the cloth one step to clear new plates.
    if (this.refit && !dt) dt = 0.05;
    this.refit = false;
    const { p, v, o, A, B, L, held, goal, pins, legs, legAt, out, n } = this,
      s = root.scale.x;
    // where the belt and the plates have gone
    for (let i = 0; i < pins.length; i++) {
      let x = 0,
        y = 0,
        z = 0;
      for (const [b, k, q] of pins[i][2]) {
        const e = b.matrixWorld.elements;
        x += k * (e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12]);
        y += k * (e[1] * q[0] + e[5] * q[1] + e[9] * q[2] + e[13]);
        z += k * (e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14]);
      }
      goal[i * 3] = x;
      goal[i * 3 + 1] = y;
      goal[i * 3 + 2] = z;
    }
    if (!this.on || Math.hypot(goal[0] - p[0], goal[2] - p[2]) > 1.6) {
      this.on = true;
      v.fill(0);
      for (let k = 0; k < n; k++) {
        const j = k % ROWS,
          from = (((k / ROWS) | 0) * LEASH.length + Math.min(j, LEASH.length - 1)) * 3;
        p[k * 3] = goal[from];
        p[k * 3 + 1] = goal[from + 1] - Math.max(0, j - LEASH.length + 1) * 0.1 * s;
        p[k * 3 + 2] = goal[from + 2];
      }
    }
    for (let i = 0; i < legs.length; i++) {
      const [a, b, r, q] = legs[i],
        k = i * 8;
      legAt[k] = a[12];
      legAt[k + 1] = a[13];
      legAt[k + 2] = a[14];
      legAt[k + 3] = b[12] - a[12];
      legAt[k + 4] = b[13] - a[13];
      legAt[k + 5] = b[14] - a[14];
      legAt[k + 6] = r * s;
      legAt[k + 7] = q * s;
    }
    const N = Math.max(1, Math.round(Math.min(0.05, dt) * 110)),
      h = Math.max(1e-4, Math.min(0.05, dt) / N),
      drag = 0.976 ** (h * 100),
      f = root.rotation.y,
      sf = Math.sin(f),
      cf = Math.cos(f),
      floor = root.position.y + 0.03,
      hx = this.hips[12],
      hz = this.hips[14],
      push = WOOL.back + wind * 0.8 * WOOL.lift,
      down = WOOL.heavy - wind * WOOL.lift;
    for (let m = dt > 1e-4 ? N : 0; m--; ) {
      this.t += h;
      o.set(p);
      const t = this.t,
        air = breeze(t);
      for (let k = 0; k < n; k++) {
        const j = k % ROWS;
        if (j < FIXED) continue;
        const i = k * 3,
          c = (k / ROWS) | 0,
          ox = out[c * 2] * cf + out[c * 2 + 1] * sf,
          oz = out[c * 2 + 1] * cf - out[c * 2] * sf,
          w = Math.sin(t * 3.1 + c * 0.9) * 0.5 + Math.sin(t * 7.3 + j + c * 0.3) * 0.5,
          g = k < PANELS[0].length * ROWS ? gale * 0.35 : gale, // his thighs shelter the strip in front
          back = push + g * WOOL.gale,
          open = 9 + g * 7;
        v[i] = (v[i] + (ox * open - sf * back + w * 2 + air) * h) * drag;
        v[i + 1] = (v[i + 1] + (w - down + g * WOOL.rise) * h) * drag;
        v[i + 2] = (v[i + 2] + (oz * open - cf * back + w * 1.4 - air * 0.4) * h) * drag;
        p[i] += v[i] * h;
        p[i + 1] += v[i + 1] * h;
        p[i + 2] += v[i + 2] * h;
      }
      for (let q = 0; q < 4; q++) {
        for (let i = 0; i < pins.length; i++) {
          const k = pins[i][0] * 3,
            g = i * 3,
            most = pins[i][1] * s;
          if (!most) {
            p[k] = goal[g];
            p[k + 1] = goal[g + 1];
            p[k + 2] = goal[g + 2];
            continue;
          }
          const dx = p[k] - goal[g],
            dy = p[k + 1] - goal[g + 1],
            dz = p[k + 2] - goal[g + 2],
            d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d > most) {
            const e = most / d;
            p[k] = goal[g] + dx * e;
            p[k + 1] = goal[g + 1] + dy * e;
            p[k + 2] = goal[g + 2] + dz * e;
          }
        }
        for (let i = 0; i < A.length; i++) {
          const a = A[i],
            b = B[i],
            dx = p[b] - p[a],
            dy = p[b + 1] - p[a + 1],
            dz = p[b + 2] - p[a + 2],
            d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4,
            e = (d - L[i] * s) / d,
            wa = held[i] ? 0 : 0.5 * e,
            wb = held[i] ? e : 0.5 * e;
          p[a] += dx * wa;
          p[a + 1] += dy * wa;
          p[a + 2] += dz * wa;
          p[b] -= dx * wb;
          p[b + 1] -= dy * wb;
          p[b + 2] -= dz * wb;
        }
        if (q & 1)
          for (let k = 0; k < n; k++) {
            if (k % ROWS < FIXED) continue;
            const i = k * 3,
              c = (k / ROWS) | 0,
              ox = out[c * 2] * cf + out[c * 2 + 1] * sf,
              oz = out[c * 2 + 1] * cf - out[c * 2] * sf;
            for (let l = 0; l < legAt.length; l += 8) {
              const ax = p[i] - legAt[l],
                ay = p[i + 1] - legAt[l + 1],
                az = p[i + 2] - legAt[l + 2],
                bx = legAt[l + 3],
                by = legAt[l + 4],
                bz = legAt[l + 5],
                u = Math.max(0, Math.min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz))),
                dx = ax - bx * u,
                dy = ay - by * u,
                dz = az - bz * u,
                r = legAt[l + 6] + (legAt[l + 7] - legAt[l + 6]) * u,
                d = dx * dx + dy * dy + dz * dz;
              if (d >= r * r) continue;
              // out of the leg by the nearest way, but rather to its own side of him
              let x = dx + ox * 0.03,
                z = dz + oz * 0.03;
              const e = (r - Math.sqrt(d)) / (Math.sqrt(x * x + dy * dy + z * z) || 1);
              p[i] += x * e;
              p[i + 1] += dy * e;
              p[i + 2] += z * e;
            }
            // never through him to the other side
            const in_ = 0.05 * s - ((p[i] - hx) * ox + (p[i + 2] - hz) * oz);
            if (in_ > 0) {
              p[i] += ox * in_;
              p[i + 2] += oz * in_;
            }
            if (p[i + 1] < floor) p[i + 1] = floor;
          }
      }
      for (let k = 0; k < v.length; k++) v[k] = Math.max(-26, Math.min(26, (p[k] - o[k]) / h));
    }
    this.g.attributes.position.needsUpdate = true;
    shade(this.g);
  }
}
