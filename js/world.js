// The sky, the floating islands, and where feet may go.
import { T, glowMat, toon, Geo, rng, noise, TAU, clamp, at, ico, cyl, cone, disposeTree } from './gfx.js';
import { PALETTES, ISLES } from './data.js';
import { Scenery, airship, chestMesh, pagoda } from './scenery.js';

/* ---------- layout ---------- */
export function layout(seed, first) {
  const R = rng(seed),
    P = [{ x: 0, z: 0, r: 8.5, kind: 'dock', a: 0 }],
    B = [];
  const n = first ? 3 : 3 + ((R() * 2) | 0),
    kinds = first ? ['meadow', 'ruins', 'grove'] : [];
  let ang = R(-0.35, 0.35);
  const place = (from, r, a, kind) => {
    const f = P[from],
      d = f.r + r + R(5, 7.5);
    P.push({ x: f.x + Math.sin(a) * d, z: f.z - Math.cos(a) * d, r, kind, a });
    B.push({ a: from, b: P.length - 1, w: 1.9 });
    return P.length - 1;
  };
  let last = 0;
  for (let i = 0; i < n; i++) {
    last = place(last, R(12, 14), ang, kinds[i] || R.pick(['meadow', 'ruins', 'grove']));
    ang = clamp(ang + R(0.35, 0.8) * (ang > 0 ? -1 : 1), -0.8, 0.8);
  }
  place(last, 16.5, ang * 0.4, 'sanctum');
  P[P.length - 1].boss = true;
  // a side island with a guarded chest, on whichever side has the most room
  let best = null;
  for (let i = 1; i <= n; i++)
    for (const s of [-1, 1]) {
      const f = P[i],
        a = f.a + s * 1.45,
        r = 8,
        d = f.r + r + 6,
        x = f.x + Math.sin(a) * d,
        z = f.z - Math.cos(a) * d;
      const gap = Math.min(...P.map((q, j) => (j === i ? 99 : Math.hypot(q.x - x, q.z - z) - q.r - r)));
      if (!best || gap > best.gap) best = { gap, i, x, z, r, a };
    }
  if (best.gap > 2.5) {
    P.push({ x: best.x, z: best.z, r: best.r, kind: 'vault', a: best.a });
    B.push({ a: best.i, b: P.length - 1, w: 1.5 });
  }
  return { P, B, seed, name: first ? 'Halcyon Steps' : R.pick(ISLES.a) + ' ' + R.pick(ISLES.b) };
}

class Ground {
  constructor(scene, lay, palName, rich = true) {
    this.rich = rich;
    this.scene = scene;
    this.lay = lay;
    this.pal = PALETTES[palName];
    this.g = new T.Group();
    scene.add(this.g);
    this.solids = [];
    this.anim = [];
    this.R = rng(lay.seed + 7);
    this.lock = null;
    this.mat = toon();
    this.flat = toon({ side: T.DoubleSide });
    this.glow = glowMat(1.55);
    this.ground = this.groundMat();
    this.aoP = [];
    this.aoC = [];
    this.sky();
    this.clouds();
    lay.P.forEach((p, i) => this.island(p, i));
    lay.B.forEach((b) => this.bridge(b));
    this.distant();
    this.foliage();
    this.contact();
    this.air();
    this.ship = airship(this.mat, this.glow);
    this.g.add(this.ship);
    this.dockShip();
  }
  dispose() {
    disposeTree(this.g);
  }
  dockShip() {
    const p = this.lay.P[0];
    this.shipAt = [p.x + p.r + 5.2, 1.2, p.z + 1.5, 0];
    this.ship.position.set(...this.shipAt);
  }
  callShip() {
    const p = this.lay.P.find((q) => q.boss);
    this.shipAt = [p.x + p.r + 5, 1.2, p.z + 1, 0];
    this.ship.position.set(p.x + 40, 14, p.z + 40);
  }

  /* ---------- movement ---------- */
  clampPos(o, pad = 0.5, solids = true) {
    const L = this.lay;
    if (this.lock) {
      const dx = o.x - this.lock.x,
        dz = o.z - this.lock.z,
        d = Math.hypot(dx, dz),
        m = this.lock.r - pad;
      if (d > m) {
        o.x = this.lock.x + (dx / d) * m;
        o.z = this.lock.z + (dz / d) * m;
      }
    } else {
      let bd = Infinity,
        bx = o.x,
        bz = o.z,
        ok = false;
      for (const p of L.P) {
        const dx = o.x - p.x,
          dz = o.z - p.z,
          d = Math.hypot(dx, dz),
          m = p.r - pad;
        if (d <= m) {
          ok = true;
          break;
        }
        if (d - m < bd) {
          bd = d - m;
          bx = p.x + (dx / d) * m;
          bz = p.z + (dz / d) * m;
        }
      }
      if (!ok)
        for (const b of L.B) {
          const A = L.P[b.a],
            C = L.P[b.b],
            ex = C.x - A.x,
            ez = C.z - A.z,
            t = clamp(((o.x - A.x) * ex + (o.z - A.z) * ez) / (ex * ex + ez * ez), 0, 1);
          const qx = A.x + ex * t,
            qz = A.z + ez * t,
            dx = o.x - qx,
            dz = o.z - qz,
            d = Math.hypot(dx, dz),
            m = b.w - pad * 0.8;
          if (d <= m) {
            ok = true;
            break;
          }
          if (d - m < bd) {
            bd = d - m;
            bx = qx + (dx / d) * m;
            bz = qz + (dz / d) * m;
          }
        }
      if (!ok) {
        o.x = bx;
        o.z = bz;
      }
    }
    if (solids)
      for (const s of this.solids) {
        const dx = o.x - s.x,
          dz = o.z - s.z,
          m = s.r + pad * 0.8,
          d2 = dx * dx + dz * dz;
        if (d2 < m * m && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          o.x = s.x + (dx / d) * m;
          o.z = s.z + (dz / d) * m;
        }
      }
    return o;
  }
  platformAt(x, z) {
    return this.lay.P.findIndex((p) => Math.hypot(x - p.x, z - p.z) < p.r);
  }

  /* ---------- sky ---------- */
  sky() {
    const p = this.pal,
      u = {
        a: { value: new T.Color(p.sky[0]) },
        b: { value: new T.Color(p.sky[1]) },
        s: { value: new T.Color(p.sun) },
        d: { value: new T.Color(p.sea) },
      };
    const m = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: u,
      vertexShader: 'varying vec3 v; void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v; uniform vec3 a,b,s,d; void main(){vec3 n=normalize(v);float h=n.y;
        vec3 c=mix(b,a,smoothstep(0.,.55,h)); c=mix(c,d,smoothstep(0.,-.3,h));
        float q=max(dot(n,normalize(vec3(-.5,.3,-.8))),0.); c=mix(c,s*3.,smoothstep(.9962,.9975,q)); c+=s*pow(q,24.)*.2; c+=s*pow(q,320.)*.6;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    });
    this.dome = new T.Mesh(new T.SphereGeometry(260, 24, 16), m);
    this.dome.renderOrder = -10;
    this.g.add(this.dome);
    this.scene.fog = new T.Fog(p.fog, 48, 175);
  }
  clouds() {
    const R = this.R,
      B = this.lay.P.reduce((a, p) => ({ x0: Math.min(a.x0, p.x), x1: Math.max(a.x1, p.x), z0: Math.min(a.z0, p.z), z1: Math.max(a.z1, p.z) }), {
        x0: 0,
        x1: 0,
        z0: 0,
        z1: 0,
      });
    this.bounds = B;
    // painted cloud sheets drifting at two depths, for parallax beneath the islands
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    for (let i = 0; i < 46; i++) {
      const cx = R(512),
        cy = R(512),
        w = R(26, 70);
      for (let k = 0; k < 7; k++) {
        const px = cx + R(-w, w),
          py = cy + R(-w * 0.35, w * 0.35),
          r = R(w * 0.3, w * 0.72);
        for (const ox of [-512, 0, 512])
          for (const oy of [-512, 0, 512]) {
            const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
            g.addColorStop(0, 'rgba(255,255,255,.55)');
            g.addColorStop(0.6, 'rgba(255,255,255,.28)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
          }
      }
    }
    for (const [y, rep, op, v] of [
      [-34, 5, 0.8, 0.0016],
      [-19, 7, 0.5, 0.0032],
    ]) {
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rep, rep);
      t.offset.set(R(), R());
      const m = new T.Mesh(
        new T.PlaneGeometry(420, 420),
        new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set((B.x0 + B.x1) / 2, y, (B.z0 + B.z1) / 2);
      m.renderOrder = -5;
      this.g.add(m);
      this.anim.push((time) => {
        t.offset.x = time * v;
      });
    }
    const n = 150,
      im = new T.InstancedMesh(
        ico(1, this.rich ? 2 : 1),
        new T.MeshToonMaterial({ color: 0xffffff, emissive: this.pal.sky[1], emissiveIntensity: 0.22, gradientMap: this.mat.gradientMap }),
        n,
      ),
      M = new T.Matrix4();
    let i = 0;
    const cx = (B.x0 + B.x1) / 2,
      cz = (B.z0 + B.z1) / 2;
    while (i < n) {
      const a = R(TAU),
        d = R(35, 125),
        X = cx + Math.sin(a) * d,
        Z = cz + Math.cos(a) * d * 1.25,
        y = R(-24, -9),
        s = R(3, 7);
      if (this.lay.P.some((p) => Math.hypot(p.x - X, p.z - Z) < p.r + 13)) continue;
      for (let k = 0; k < 5 && i < n; k++) {
        const q = s * R(0.45, 1);
        M.compose(
          new T.Vector3(X + R(-s, s) * 1.5, y + R(-0.2, 0.5) * s * 0.4, Z + R(-s, s) * 0.7),
          new T.Quaternion(),
          new T.Vector3(q * 1.25, q * 0.72, q),
        );
        im.setMatrixAt(i++, M);
      }
    }
    this.g.add(im);
    this.anim.push((t) => {
      im.position.x = Math.sin(t * 0.03) * 5;
    });
  }

  /* ---------- islands ---------- */
  island(p, idx) {
    const R = this.R,
      pal = this.pal,
      L = this.lay,
      seg = 72,
      rings = p.boss ? 26 : 16,
      ns = idx * 17.3;
    const edge = (a) => p.r + 0.55 + noise(Math.cos(a) * 2 + ns, Math.sin(a) * 2 + ns) * 1.5;
    const roads = L.B.filter((b) => b.a === idx || b.b === idx).map((b) => {
      const o = L.P[b.a === idx ? b.b : b.a];
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      return [(o.x - p.x) / d, (o.z - p.z) / d];
    });
    const pos = [],
      col = [],
      gm = [],
      ind = [],
      c = new T.Color(),
      g0 = new T.Color(pal.grass[0]),
      g1 = new T.Color(pal.grass[1]),
      road = new T.Color(pal.path),
      m0 = new T.Color(0xb7aede),
      m1 = new T.Color(0xd9d2f0),
      wh = new T.Color(0xffffff);
    const marble = p.boss || p.kind === 'ruins' || p.kind === 'dock';
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * TAU,
          f = j / rings,
          r = edge(a) * f,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          wx = x + p.x,
          wz = z + p.z;
        pos.push(x, j === rings ? -0.28 : 0, z);
        const n = noise(wx * 0.35, wz * 0.35) * 0.65 + noise(wx * 1.3, wz * 1.3) * 0.35;
        c.copy(g0).lerp(g1, clamp((n - 0.25) * 1.7, 0, 1));
        let w = 0;
        for (const d of roads) {
          const t = Math.max(0, x * d[0] + z * d[1]),
            q = Math.hypot(x - d[0] * t, z - d[1] * t);
          w = Math.max(w, 1 - clamp((q - 1.1 - n * 1.1) / 0.8, 0, 1));
        }
        if (roads.length) c.lerp(road, w * 0.85);
        gm.push(1 - w);
        if (marble && r < p.r * 0.5) c.lerp(m1, 0.6);
        if (j >= rings - 1) c.lerp(wh, 0.22);
        col.push(c.r, c.g, c.b);
      }
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < seg; i++) {
        const a = j * (seg + 1) + i,
          b = a + seg + 1;
        ind.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('gm', new T.Float32BufferAttribute(gm, 1));
    g.setIndex(ind);
    g.computeVertexNormals();
    const top = new T.Mesh(g, this.ground);
    top.position.set(p.x, 0, p.z);
    top.receiveShadow = true;
    this.g.add(top);
    if (marble) this.floor(p, R);
    // the hanging rock below
    const up = [],
      uc = [],
      ui = [],
      s2 = 30,
      prof = [
        [1, -0.25],
        [1.015, -0.9],
        [0.9, -2.1],
        [0.72, -3.9],
        [0.5, -6.2],
        [0.27, -8.8],
        [0.03, -11.5],
      ],
      r0 = new T.Color(pal.rock[0]),
      r1 = new T.Color(pal.rock[1]),
      dp = 0.75 + p.r / 30;
    prof.forEach(([k, y], j) => {
      for (let i = 0; i < s2; i++) {
        const a = (i / s2) * TAU,
          q = j > 1 ? 0.8 + noise(i * 0.9 + ns, j * 1.7) * 0.42 : 1;
        up.push(Math.sin(a) * edge(a) * k * q, y * (j > 1 ? dp * (0.85 + noise(i + ns, j) * 0.3) : 1), Math.cos(a) * edge(a) * k * q);
        c.copy(j < 2 ? g0 : r1).lerp(r0, j < 2 ? 0.1 : (j - 2) / 4);
        uc.push(c.r, c.g, c.b);
      }
    });
    for (let j = 0; j < prof.length - 1; j++)
      for (let i = 0; i < s2; i++) {
        const a = j * s2 + i,
          b = j * s2 + ((i + 1) % s2),
          d = a + s2,
          e = b + s2;
        ui.push(a, d, b, b, d, e);
      }
    let ug = new T.BufferGeometry();
    ug.setAttribute('position', new T.Float32BufferAttribute(up, 3));
    ug.setAttribute('color', new T.Float32BufferAttribute(uc, 3));
    ug.setIndex(ui);
    ug = ug.toNonIndexed();
    ug.computeVertexNormals();
    const um = new T.Mesh(ug, this.flat);
    um.position.set(p.x, 0, p.z);
    this.g.add(um);
    this.dress(p, idx, edge, roads);
  }
  /* ---------- ground detail, contact shade and air ---------- */
  groundMat() {
    // painted blades in one channel, pebbles in the other, laid over the vertex colours by world position
    if (!World.detail) {
      const S = 512,
        R = rng(5),
        draw = (f) => {
          const c = document.createElement('canvas');
          c.width = c.height = S;
          const x = c.getContext('2d', { willReadFrequently: true });
          x.fillStyle = '#808080';
          x.fillRect(0, 0, S, S);
          f((q, X, Y) => {
            for (const a of [0, -S])
              for (const b of [0, -S]) {
                x.save();
                x.translate(X + a, Y + b);
                q(x);
                x.restore();
              }
          });
          return x.getImageData(0, 0, S, S);
        };
      const a = draw((put) => {
        for (let i = 0; i < 1500; i++) {
          const v = i < 700 ? R(70, 120) : R(125, 215),
            l = R(12, 34),
            b = R(-9, 9),
            w = R(2, 5);
          put(
            (x) => {
              x.beginPath();
              x.moveTo(-w / 2, 0);
              x.quadraticCurveTo(b * 0.3, -l * 0.6, b, -l);
              x.quadraticCurveTo(b * 0.3 + w, -l * 0.5, w / 2, 0);
              x.fillStyle = `rgba(${v},${v},${v},.6)`;
              x.fill();
            },
            R(S),
            R(S),
          );
        }
      });
      const b = draw((put) => {
        for (let i = 0; i < 900; i++) {
          const v = R(95, 175),
            r = i < 620 ? R(2, 5) : R(8, 19);
          put(
            (x) => {
              x.beginPath();
              x.ellipse(0, 0, r, r * R(0.6, 0.95), R(3), 0, TAU);
              x.fillStyle = `rgba(${v},${v},${v},${r > 6 ? 0.3 : 0.75})`;
              x.fill();
            },
            R(S),
            R(S),
          );
        }
      });
      for (let i = 0; i < a.data.length; i += 4) a.data[i + 1] = b.data[i];
      const t = (World.detail = new T.DataTexture(new Uint8Array(a.data.buffer), S, S));
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.magFilter = T.LinearFilter;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 4;
      t.needsUpdate = true;
    }
    const m = toon();
    m.onBeforeCompile = (s) => {
      s.uniforms.dt = { value: World.detail };
      s.vertexShader =
        'attribute float gm; varying float vM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vM=gm;');
      s.fragmentShader =
        'varying float vM; uniform sampler2D dt;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
      vec4 d1=texture2D(dt,vFP.xz*vec2(.15,-.15)), d2=texture2D(dt,vFP.zx*.043+.3); float dk=mix(d1.g,d1.r,vM); diffuseColor.rgb*=.72+.56*dk; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.05,.82),smoothstep(.46,.62,d2.r)*vM*.55); diffuseColor.rgb*=mix(1.,smoothstep(.0,.45,abs(vM-.5))*.16+.84,1.);`,
        );
    };
    m.customProgramCacheKey = () => 'ground';
    return m;
  }
  ao(x, z, r, a = 0.5) {
    const n = 14,
      P = this.aoP,
      C = this.aoC;
    for (let i = 0; i < n; i++) {
      const b = (i / n) * TAU,
        c = ((i + 1) / n) * TAU;
      P.push(x, 0.034, z, x + Math.sin(b) * r, 0.034, z + Math.cos(b) * r, x + Math.sin(c) * r, 0.034, z + Math.cos(c) * r);
      C.push(0.09, 0.03, 0.22, a, 0.09, 0.03, 0.22, 0, 0.09, 0.03, 0.22, 0);
    }
  }
  contact() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.aoP, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.aoC, 4));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    this.g.add(m);
  }
  air() {
    const R = this.R,
      pal = this.pal,
      N = this.rich ? 150 : 70,
      g = new T.InstancedBufferGeometry(),
      q = new T.PlaneGeometry(0.17, 0.11);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    const sd = new Float32Array(N * 4);
    for (let i = 0; i < sd.length; i++) sd[i] = R();
    g.setAttribute('sd', new T.InstancedBufferAttribute(sd, 4));
    g.instanceCount = N;
    const u = (this.petal = {
      t: { value: 0 },
      c: { value: new T.Vector3() },
      a: { value: new T.Color(pal.leaf[0]) },
      b: { value: new T.Color(pal.leaf[1]) },
    });
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: u,
        side: T.DoubleSide,
        vertexShader: `attribute vec4 sd; uniform float t; uniform vec3 c; varying float k; void main(){ vec3 B=vec3(40.,15.,36.); vec3 s=sd.xyz*B+vec3(t*(1.6+sd.w),-t*(.55+sd.w*.5),t*(.5+sd.w*.4)); s.x+=sin(t*.9+sd.w*40.)*.8; vec3 w=mod(s-c,B)-B*.5+c; w.y=mod(s.y,B.y)-1.5; float a=t*(1.5+sd.w*2.)+sd.x*30.; vec3 p=position; p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz; p.xy=mat2(cos(a*.7),-sin(a*.7),sin(a*.7),cos(a*.7))*p.xy; k=sd.w; vec3 e=smoothstep(B*.5,B*.42,abs(w-c)); gl_Position=projectionMatrix*viewMatrix*vec4(w+p*min(e.x,e.z)*(1.+sd.z*.7)*smoothstep(3.,9.,distance(w,cameraPosition)),1.);}`,
        fragmentShader: 'varying float k; uniform vec3 a,b; void main(){gl_FragColor=vec4(mix(a,b,k)*1.1,1.);\n#include <colorspace_fragment>\n}',
      }),
    );
    m.frustumCulled = false;
    this.g.add(m);
    this.anim.push((t) => {
      u.t.value = t;
    });
    // slanted shafts of sun
    const P = [],
      C = [],
      c = new T.Color(pal.sun);
    this.lay.P.forEach((p) => {
      for (let i = 0; i < (p.boss ? 5 : 3); i++) {
        const a = R(TAU),
          d = R(0.35, 0.85) * p.r,
          x = p.x + Math.sin(a) * d,
          z = p.z + Math.cos(a) * d,
          w = R(0.8, 2),
          h = 15,
          sx = -h * 0.53,
          sz = h * 0.28,
          al = R(0.1, 0.2);
        P.push(x - w, 0, z, x + w, 0, z, x + w * 0.7 + sx, h, z + sz, x - w, 0, z, x + w * 0.7 + sx, h, z + sz, x - w * 0.7 + sx, h, z + sz);
        for (const [q, e] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ])
          C.push(q, e, al);
      }
    });
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    sg.setAttribute('q', new T.Float32BufferAttribute(C, 3));
    const sm = new T.Mesh(
      sg,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: { c: { value: c } },
        vertexShader: 'attribute vec3 q; varying vec3 k; void main(){k=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 k; uniform vec3 c; void main(){float s=sin(k.x*3.1416); gl_FragColor=vec4(c,s*s*(.75+.25*sin(k.x*17.))*smoothstep(0.,.12,k.y)*(1.-k.y)*k.z);}',
      }),
    );
    sm.renderOrder = 7;
    this.g.add(sm);
  }
  distant() {
    // scenery islands far out in the haze
    const R = this.R,
      S = new Geo(),
      B = this.bounds,
      pal = this.pal;
    for (let i = 0; i < 13; i++) {
      const a = R(TAU),
        d = R(48, 105),
        x = (B.x0 + B.x1) / 2 + Math.sin(a) * d,
        z = (B.z0 + B.z1) / 2 + Math.cos(a) * d * 1.3,
        y = R(-18, 9),
        s = R(2.4, 6.5);
      if (this.lay.P.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 17)) continue;
      S.add(cyl(1, 0.92, 0.25, 14), pal.grass, { p: [x, y, z], s: [s, s, s] });
      S.add(cone(0.92, 1.7, 9), [pal.rock[0], pal.rock[1]], { p: [x, y - s * 0.96, z], r: [Math.PI, R(3), 0], s, flat: true });
      for (let k = 0; k < 4; k++)
        S.add(ico(1, 1), pal.leaf, { p: [x + R(-0.55, 0.55) * s, y + s * 0.3, z + R(-0.55, 0.55) * s], s: s * R(0.14, 0.28) });
      if (i % 3 === 0) {
        const q = new Geo(),
          dummy = new Geo();
        pagoda(q, dummy);
        S.merge(q, at(x, y + s * 0.1, z, R(3), s * 0.28));
      }
    }
    this.g.add(new T.Mesh(S.build(), this.flat));
  }
  update(t, dt, cam) {
    for (const f of this.anim) f(t);
    this.dome.position.copy(cam.position);
    this.scene.fog.near = t % 1000;
    const s = this.ship,
      a = this.shipAt;
    if (a) {
      const k = 1 - Math.exp(-1.1 * dt);
      s.position.x += (a[0] - s.position.x) * k;
      s.position.z += (a[2] - s.position.z) * k;
      s.position.y += (a[1] + Math.sin(t * 0.8) * 0.22 - s.position.y) * k;
    }
    s.rotation.z = Math.sin(t * 0.6) * 0.018;
    s.userData.prop.rotation.z = t * 5;
  }
}

export class World extends Scenery(Ground) {}
export { chestMesh };
