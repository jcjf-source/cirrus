// What stands on the islands: plazas, gates, trees, bridges, the airship.
import { T, toon, Geo, TAU, lerp, at, sph, ico, cyl, cone, box, tor } from './gfx.js';

/* ---------- on the islands ---------- */
export const Scenery = (Base) =>
  class extends Base {
    floor(p, R) {
      // inlaid stone, painted once per plaza
      const S = 1024,
        c = document.createElement('canvas'),
        x = c.getContext('2d'),
        H = S / 2,
        boss = p.boss,
        rad = boss ? p.r * 0.97 : p.kind === 'dock' ? p.r * 0.66 : p.r * 0.74,
        bands = boss ? 9 : 5;
      c.width = c.height = S;
      x.translate(H, H);
      const tones = ['#b9aede', '#c8bee8', '#ab9ed6', '#d3caee'];
      for (let b = bands - 1; b >= 0; b--) {
        const r0 = (b / bands) * H,
          r1 = ((b + 1) / bands) * H,
          n = b ? 6 + b * 6 : 1;
        for (let i = 0; i < n; i++) {
          if (!boss && b >= bands - 2 && R() < (b === bands - 1 ? 0.5 : 0.16)) continue;
          const a0 = ((i + (b % 2) * 0.5) / n) * TAU,
            a1 = a0 + TAU / n;
          x.beginPath();
          x.arc(0, 0, r1 - 2, a0 + 2.5 / r1, a1 - 2.5 / r1);
          x.arc(0, 0, r0 + 2, a1 - 2.5 / (r0 + 6), a0 + 2.5 / (r0 + 6), true);
          x.closePath();
          x.fillStyle = '#8579b8';
          x.fill();
          x.fillStyle = R.pick(tones);
          x.save();
          x.translate(0, -2);
          x.fill();
          x.restore();
        }
      }
      const ring = (r, w, col) => {
        x.beginPath();
        x.arc(0, 0, r * H, 0, TAU);
        x.lineWidth = w;
        x.strokeStyle = col;
        x.stroke();
      };
      if (boss) {
        ring(0.965, 26, '#e3b45e');
        ring(0.965, 10, '#ffe9b0');
        ring(0.56, 16, '#e3b45e');
        ring(0.56, 5, '#ffe9b0');
        for (let i = 0; i < 24; i++) {
          x.save();
          x.rotate((i / 24) * TAU);
          x.beginPath();
          const L = i % 2 ? 0.44 : 0.53;
          x.moveTo(-15, -H * 0.17);
          x.lineTo(0, -H * L);
          x.lineTo(15, -H * 0.17);
          x.closePath();
          x.fillStyle = i % 2 ? '#f2b8c6' : '#e9c06c';
          x.fill();
          x.restore();
        }
      } else
        for (let i = 0; i < 8; i++) {
          x.save();
          x.rotate((i / 8) * TAU);
          x.beginPath();
          x.moveTo(-14, -H * 0.08);
          x.lineTo(0, -H * (i % 2 ? 0.27 : 0.37));
          x.lineTo(14, -H * 0.08);
          x.closePath();
          x.fillStyle = i % 2 ? '#a99be0' : '#8f7fd0';
          x.fill();
          x.restore();
        }
      x.beginPath();
      x.arc(0, 0, H * (boss ? 0.18 : 0.09), 0, TAU);
      x.fillStyle = boss ? '#ffe9b0' : '#f2ecff';
      x.fill();
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      const m = new T.Mesh(
        new T.CircleGeometry(rad, 64).rotateX(-Math.PI / 2),
        new T.MeshToonMaterial({ map: t, transparent: true, gradientMap: this.mat.gradientMap, depthWrite: false }),
      );
      m.position.set(p.x, 0.025, p.z);
      m.receiveShadow = true;
      m.renderOrder = -1;
      this.g.add(m);
    }
    onRoad(roads, x, z, w) {
      return roads.some((d) => {
        const t = x * d[0] + z * d[1];
        return t > -1 && Math.hypot(x - d[0] * t, z - d[1] * t) < w;
      });
    }
    dress(p, idx, edge, roads) {
      const R = this.R,
        S = new Geo(),
        G = new Geo(),
        pal = this.pal,
        solid = (x, z, r) => {
          this.solids.push({ x: p.x + x, z: p.z + z, r });
          this.ao(p.x + x, p.z + z, r * 1.5 + 0.5);
        };
      const spots = [];
      const free = (rmin, rmax, gap, rw = 3) => {
        for (let k = 0; k < 40; k++) {
          const a = R(TAU),
            d = R(rmin, rmax),
            x = Math.sin(a) * d,
            z = Math.cos(a) * d;
          if (this.onRoad(roads, x, z, rw) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < gap)) continue;
          spots.push([x, z]);
          return [x, z];
        }
        return null;
      };
      // a roofed gate where each bridge leaves the island
      this.lay.B.filter((b) => b.a === idx).forEach((b) => {
        const o = this.lay.P[b.b],
          a = Math.atan2(o.x - p.x, o.z - p.z),
          d = p.r - 0.9,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d;
        gate(S, G, at(x, 0, z, a, 1), o.boss);
        for (const s of [-1, 1]) solid(x + Math.cos(a) * 2.35 * s, z - Math.sin(a) * 2.35 * s, 0.35);
      });
      if (p.kind === 'dock') {
        for (let i = 0; i < 6; i++) S.add(box(0.62, 0.14, 2.4), [0x5a4478, 0x7c62a0], { p: [p.r + 0.2 + i * 0.7, 0.05, 1.5] });
        for (const z of [0.4, 2.6])
          for (const x of [0.2, 3.6]) {
            S.add(cyl(0.09, 0.11, 1.3, 8), 0x3b2a5c, { p: [p.r + x, 0.5, z] });
            G.add(sph(0.17, 8), 0xffe9a8, { p: [p.r + x, 1.25, z] });
          }
        for (let i = 0; i < 3; i++) {
          const q = free(5.2, p.r - 1, 3.4);
          if (q) {
            S.add(box(0.9, 0.8, 0.9), [0x4b3868, 0x6d5490], { p: [q[0], 0.4, q[1]], r: [0, R(3), 0] });
            S.add(box(0.55, 0.5, 0.55), 0x8a6fae, { p: [q[0] + 0.15, 1.05, q[1]], r: [0, R(3), 0] });
            solid(q[0], q[1], 0.65);
          }
        }
        const q = free(5.5, p.r - 0.8, 3);
        if (q) {
          blossom(S, R, q[0], q[1], pal.leaf, 1);
          solid(q[0], q[1], 0.45);
        }
      }
      if (p.kind === 'meadow' || p.kind === 'grove') {
        const n = p.kind === 'grove' ? 9 : 4;
        for (let i = 0; i < n; i++) {
          const q = free(p.r * 0.5, p.r - 0.7, 4);
          if (!q) continue;
          blossom(S, R, q[0], q[1], pal.leaf, R(0.9, 1.35));
          solid(q[0], q[1], 0.45);
        }
        for (let i = 0; i < 3; i++) {
          const q = free(4, p.r - 1, 3);
          if (!q) continue;
          const s = R(0.5, 1);
          S.add(ico(1, 0), [pal.rock[0], 0xffffff], { p: [q[0], s * 0.3, q[1]], s: [s, s * 0.8, s], r: [R(3), R(3), 0], flat: true });
          solid(q[0], q[1], s * 0.8);
        }
      }
      if (p.kind === 'ruins')
        for (let i = 0; i < 9; i++) {
          const q = free(p.r * 0.42, p.r - 1.2, 3.6);
          if (!q) continue;
          pillar(S, G, q[0], q[1], R(1.2, 4.6), R() < 0.45);
          solid(q[0], q[1], 0.62);
        }
      if (p.kind === 'ruins') {
        const q = free(p.r * 0.6, p.r - 1.5, 4);
        if (q) {
          saint(S, G, q[0], q[1], Math.atan2(-q[0], -q[1]));
          solid(q[0], q[1], 0.95);
        }
      }
      if (p.kind === 'vault')
        for (let i = 0; i < 6; i++) {
          const a = p.a + Math.PI + 1 + i * 0.86,
            x = Math.sin(a) * -(p.r - 1),
            z = Math.cos(a) * (p.r - 1);
          if (this.onRoad(roads, x, z, 2.6)) continue;
          pillar(S, G, x, z, 3.4, false);
          solid(x, z, 0.62);
        }
      if (p.boss) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU + 0.26,
            x = Math.sin(a) * (p.r - 0.3),
            z = Math.cos(a) * (p.r - 0.3);
          if (this.onRoad(roads, x, z, 3)) continue;
          pillar(S, G, x, z, 5.4, false);
        }
        const a = Math.atan2(-roads[0][0], -roads[0][1]),
          x = Math.sin(a) * (p.r + 0.2),
          z = Math.cos(a) * (p.r + 0.2); // rose window behind the throne
        const m = at(x, 0, z, a + Math.PI),
          W = new Geo(),
          W2 = new Geo();
        W.add(tor(3.4, 0.28, 40), [0xe0b55c, 0xfff0c0], { p: [0, 4.4, 0] })
          .add(tor(1.7, 0.16, 30), 0xf2cf80, { p: [0, 4.4, 0] })
          .add(box(5, 1.2, 1.4), [0xb7aede, 0xf5f0ff], { p: [0, 0.6, 0] });
        for (let i = 0; i < 12; i++) {
          const b = (i / 12) * TAU;
          W.add(box(0.13, 1.7, 0.13), 0xf2cf80, { p: [Math.sin(b) * 2.5, 4.4 + Math.cos(b) * 2.5, 0], r: [0, 0, -b] });
          W2.add(sph(0.36, 10), i % 2 ? 0xffb7cf : 0xbfe6ff, { p: [Math.sin(b + 0.26) * 2.5, 4.4 + Math.cos(b + 0.26) * 2.5, 0], s: [1, 1, 0.3] });
        }
        W2.add(sph(1.1, 16), 0xfff6d6, { p: [0, 4.4, 0], s: [1, 1, 0.25] });
        S.merge(W, m);
        G.merge(W2, m);
      }
      // lanterns along the rim
      for (let i = 0; i < (p.boss ? 0 : 5); i++) {
        const q = free(p.r - 0.9, p.r - 0.3, 4, 2.6);
        if (q) {
          lantern(S, G, q[0], q[1]);
        }
      }
      // bushes on the edge break up the outline
      for (let i = 0; i < (p.kind === 'dock' ? 8 : p.boss ? 0 : 16); i++) {
        const a = R(TAU),
          d = edge(a) - 0.25,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d;
        if (this.onRoad(roads, x, z, 2.6) || (p.kind === 'dock' && x > 5)) continue;
        const s = R(0.35, 0.8);
        S.add(ico(1, 1), [pal.grass[0], R() < 0.3 ? pal.leaf[1] : pal.grass[1]], { p: [x, s * 0.3, z], s: [s * 1.2, s * 0.8, s] });
      }
      const m = new T.Mesh(S.build(), this.mat);
      m.position.set(p.x, 0, p.z);
      m.castShadow = m.receiveShadow = true;
      this.g.add(m);
      if (G.pos.length) {
        const n = new T.Mesh(G.build(), this.glow);
        n.position.copy(m.position);
        this.g.add(n);
      }
      if (!p.boss && p.kind !== 'vault') this.waterfall(p, edge, roads);
    }
    waterfall(p, edge, roads) {
      const R = this.R;
      let a;
      for (let k = 0; k < 20; k++) {
        a = R(-1.2, 1.2);
        if (!this.onRoad(roads, Math.sin(a) * p.r, Math.cos(a) * p.r, 4)) break;
      }
      const m = new T.Mesh(
        new T.PlaneGeometry(1.9, 17, 1, 10),
        new T.ShaderMaterial({
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
          uniforms: { t: { value: 0 } },
          vertexShader:
            'varying vec2 u; void main(){u=uv; vec3 p=position; p.x*=1.+(1.-uv.y)*.7; p.z+=(1.-uv.y)*1.6; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
          fragmentShader: `varying vec2 u; uniform float t; void main(){float s=sin(u.x*23.+sin(u.y*9.+t*3.)*.8)*.5+.5; float f=fract(u.y*2.5+t*.9+s*.3); float w=smoothstep(.55,.95,s*.6+f*.5);
        gl_FragColor=vec4(mix(vec3(.17,.57,.89),vec3(1.25),w),(.75-.2*w)*smoothstep(0.,.55,u.y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x));}`,
        }),
      );
      const d = edge(a) + 0.05;
      m.position.set(p.x + Math.sin(a) * d, -8.6, p.z + Math.cos(a) * d);
      m.rotation.y = a;
      this.g.add(m);
      this.anim.push((t) => {
        m.material.uniforms.t.value = t;
      });
    }
    bridge(b) {
      const A = this.lay.P[b.a],
        C = this.lay.P[b.b],
        a = Math.atan2(C.x - A.x, C.z - A.z),
        D = Math.hypot(C.x - A.x, C.z - A.z),
        s0 = A.r - 0.4,
        s1 = D - C.r + 0.4,
        S = new Geo(),
        G = new Geo(),
        n = Math.round((s1 - s0) / 0.62),
        w = b.w + 0.25;
      for (let i = 0; i < n; i++) {
        const z = s0 + ((i + 0.5) * (s1 - s0)) / n;
        S.add(box(w * 2, 0.16, 0.56), i % 2 ? 0xe9def2 : 0xd6c8ea, { p: [0, -0.055, z] });
      }
      for (const s of [-1, 1]) {
        S.add(box(0.2, 0.28, s1 - s0), [0xb79ad0, 0xf7eefc], { p: [s * w, 0.1, (s0 + s1) / 2] });
        const k = Math.max(2, Math.round((s1 - s0) / 2.4));
        for (let i = 0; i <= k; i++) {
          const z = lerp(s0 + 0.3, s1 - 0.3, i / k);
          S.add(cyl(0.1, 0.13, 0.75, 8), [0xc6b0dc, 0xffffff], { p: [s * w, 0.4, z] });
          G.add(sph(0.13, 8), 0xffdf90, { p: [s * w, 0.86, z] });
        }
      }
      const m = new T.Mesh(S.build(), this.mat),
        q = new T.Mesh(G.build(), this.glow);
      for (const o of [m, q]) {
        o.position.set(A.x, 0, A.z);
        o.rotation.y = a;
        this.g.add(o);
      }
      m.receiveShadow = m.castShadow = true;
    }
    foliage() {
      const R = this.R,
        N = this.rich ? 6400 : 3400,
        M = new T.Matrix4(),
        blade = new Geo();
      for (let i = 0; i < 3; i++)
        blade.add(cone(0.05, 0.42, 3), [0x9a9a9a, 0xffffff], {
          p: [Math.sin(i * 2.1) * 0.09, 0.2, Math.cos(i * 2.1) * 0.09],
          r: [Math.cos(i * 2.1) * 0.35, 0, -Math.sin(i * 2.1) * 0.35],
        });
      const petal = new Geo();
      for (let i = 0; i < 5; i++)
        petal.add(sph(0.075, 6), 0xffffff, { p: [Math.sin((i / 5) * TAU) * 0.09, 0.34, Math.cos((i / 5) * TAU) * 0.09], s: [1, 0.45, 1] });
      petal.add(sph(0.05, 6), 0xffc44a, { p: [0, 0.37, 0] }).add(cyl(0.014, 0.014, 0.34, 4), 0x3d9c80, { p: [0, 0.17, 0] });
      const wind = { value: 0 },
        push = (this.push = { value: new T.Vector3(0, 0, 99) }),
        mk = () => {
          const m = toon();
          m.onBeforeCompile = (s) => {
            s.uniforms.w = wind;
            s.uniforms.pu = push;
            s.vertexShader =
              'uniform float w; uniform vec3 pu;\n' +
              s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>\n float ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4; transformed.x+=sin(w*1.8+ph)*.22*position.y; transformed.z+=cos(w*1.3+ph)*.1*position.y; vec2 dp=instanceMatrix[3].xz-pu.xz; float dl=length(dp), f=smoothstep(1.7,.2,dl); vec3 bd=vec3(dp.x,0.,dp.y)/max(dl,.05)*f*position.y*1.5; transformed+=vec3(dot(bd,instanceMatrix[0].xyz),-f*position.y*.55,dot(bd,instanceMatrix[2].xyz));`,
              );
          };
          return m;
        };
      const grass = new T.InstancedMesh(blade.build(), mk(), N),
        fl = new T.InstancedMesh(petal.build(), mk(), 520),
        c0 = new T.Color(this.pal.grass[0]),
        c1 = new T.Color(this.pal.grass[1]),
        c = new T.Color();
      const P = this.lay.P.map((p, i) => ({ p, i })).filter((q) => !q.p.boss),
        roads = P.map(({ p, i }) =>
          this.lay.B.filter((b) => b.a === i || b.b === i).map((b) => {
            const o = this.lay.P[b.a === i ? b.b : b.a],
              d = Math.hypot(o.x - p.x, o.z - p.z);
            return [(o.x - p.x) / d, (o.z - p.z) / d];
          }),
        );
      const fill = (im, n, clump, hue) => {
        let k = 0,
          cx,
          cz,
          q,
          guard = 0;
        while (k < n && guard++ < n * 20) {
          if (!q || guard % clump === 0) {
            const i = R(P.length) | 0;
            q = { p: P[i].p, r: roads[i] };
            const a = R(TAU),
              d = Math.sqrt(R()) * q.p.r;
            cx = Math.sin(a) * d;
            cz = Math.cos(a) * d;
          }
          const x = cx + R(-1.6, 1.6),
            z = cz + R(-1.6, 1.6),
            l = Math.hypot(x, z);
          if (l > q.p.r + 0.1 || this.onRoad(q.r, x, z, 2) || ((q.p.kind === 'ruins' || q.p.kind === 'dock') && l < q.p.r * 0.66)) continue;
          const s = R(0.7, 1.5);
          M.compose(new T.Vector3(q.p.x + x, 0, q.p.z + z), new T.Quaternion().setFromEuler(new T.Euler(0, R(TAU), 0)), new T.Vector3(s, s, s));
          im.setMatrixAt(k, M);
          im.setColorAt(k, hue());
          k++;
        }
        im.count = k;
        im.frustumCulled = false;
        this.g.add(im);
      };
      fill(grass, N, 14, () => c.copy(c0).lerp(c1, R(0.3, 1.1)));
      const f = [this.pal.leaf[1], 0xffffff, this.pal.leaf[0], 0xffe08a].map((h) => new T.Color(h));
      let fc = f[0];
      fill(fl, 520, 9, () => (R() < 0.2 && (fc = R.pick(f)), fc));
      this.anim.push((t) => {
        wind.value = t;
      });
    }
  };

/* ---------- props ---------- */
function eave(S, w, d, y, col = [0x3c2d74, 0x6a55b8]) {
  // swept roof: four corners lift, as on a Korean gate
  const g = new T.PlaneGeometry(w, d, 14, 8),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) / (w / 2),
      v = P.getY(i) / (d / 2);
    P.setXYZ(
      i,
      P.getX(i) * (1 + Math.abs(v * u) * 0.06),
      (1 - Math.abs(v)) * d * 0.42 -
        Math.sin(Math.PI * Math.abs(v)) * d * 0.05 +
        Math.pow(Math.abs(u), 3) * 0.34 * Math.abs(v) +
        Math.pow(Math.abs(u), 4) * 0.18,
      -P.getY(i),
    );
  }
  g.computeVertexNormals();
  S.add(g, col, { p: [0, y, 0] });
  const u = g.clone();
  S.add(box(w * 0.96, 0.1, 0.16), 0xf0c878, { p: [0, y + d * 0.42 + 0.1, 0] });
  u.dispose();
}
function gate(S, G, m, grand) {
  const g = new Geo(),
    l = new Geo();
  for (const s of [-1, 1]) {
    g.add(cyl(0.17, 0.22, 3.5, 10), [0xb0405f, 0xe2718a], { p: [s * 2.35, 1.75, 0] });
    g.add(cyl(0.32, 0.36, 0.35, 10), 0xf5eefc, { p: [s * 2.35, 0.17, 0] });
    g.add(sph(0.24, 8), 0x4a378a, { p: [s * 1.6, 2.75, 0], s: [1, 1.25, 1] });
    l.add(cyl(0.17, 0.17, 0.3, 8), grand ? 0xffd27a : 0xffc9dc, { p: [s * 1.6, 2.75, 0], s: 1.12 });
  }
  g.add(box(5.6, 0.24, 0.3), 0xc84f70, { p: [0, 3.3, 0] }).add(box(5.1, 0.16, 0.22), [0x3f8fa8, 0x67c4c4], { p: [0, 2.98, 0] });
  eave(g, 6.6, 2, 3.45);
  S.merge(g, m);
  G.merge(l, m);
}
export function pagoda(S, G) {
  S.add(cyl(2.6, 2.8, 0.5, 8), 0xf0e8fa, { p: [0, 0.25, 0] });
  for (let i = 0; i < 3; i++) {
    const k = 1 - i * 0.22;
    S.add(cyl(1.4 * k, 1.4 * k, 1.6, 8), [0xb0405f, 0xf2a0ae], { p: [0, 1.2 + i * 2.1, 0] });
    eave(S, 5.4 * k, 4.4 * k, 1.9 + i * 2.1);
  }
}
function pillar(S, G, x, z, h, broken) {
  S.add(cyl(0.62, 0.7, 0.35, 12), [0xb0a4d6, 0xffffff], { p: [x, 0.17, z] }).add(cyl(0.42, 0.48, h, 12), [0xc4b8e4, 0xffffff], {
    p: [x, h / 2 + 0.3, z],
    flat: true,
  });
  if (broken) S.add(ico(0.44, 0), 0xf4eeff, { p: [x + 0.1, h + 0.25, z], s: [1, 0.5, 1], flat: true });
  else {
    S.add(tor(0.44, 0.07, 14), 0xf0c878, { p: [x, h + 0.1, z], r: [Math.PI / 2, 0, 0] }).add(cyl(0.68, 0.48, 0.4, 12), [0xe9e0f8, 0xffffff], {
      p: [x, h + 0.45, z],
    });
    G.add(sph(0.2, 8), 0xffe9a8, { p: [x, h + 0.95, z] });
  }
}
function saint(S, G, x, z, a) {
  const g = new Geo(),
    l = new Geo();
  g.add(box(1.6, 0.7, 1.6), [0xb0a4d6, 0xf5f0ff], { p: [0, 0.35, 0] })
    .add(cone(0.72, 2.4, 10), [0xc9bde8, 0xffffff], { p: [0, 1.85, 0] })
    .add(sph(0.32, 12), 0xffffff, { p: [0, 3.05, 0.04] });
  for (const s of [-1, 1]) {
    g.add(cyl(0.1, 0.14, 1, 8), 0xf1eafc, { p: [s * 0.32, 2.35, 0.28], r: [-0.9, 0, s * 0.35] });
    for (let i = 0; i < 4; i++)
      g.add(sph(0.5, 8), 0xf7f2ff, { p: [s * (0.55 + i * 0.22), 2.5 + i * 0.3, -0.3], s: [0.34, 1, 0.1], r: [0, 0, -s * (0.8 + i * 0.12)] });
  }
  l.add(tor(0.44, 0.045, 24), 0xffdc85, { p: [0, 3.2, -0.22] });
  const m = at(x, 0, z, a);
  S.merge(g, m);
  G.merge(l, m);
}
function lantern(S, G, x, z) {
  S.add(cyl(0.05, 0.08, 1.5, 6), [0x4a3870, 0x8a74b8], { p: [x, 0.75, z] })
    .add(cone(0.32, 0.22, 6), 0x5a46a0, { p: [x, 1.86, z] })
    .add(cyl(0.2, 0.14, 0.08, 6), 0x5a46a0, { p: [x, 1.5, z] });
  G.add(cyl(0.16, 0.14, 0.28, 6), 0xffe3a0, { p: [x, 1.65, z] });
}
function blossom(S, R, x, z, leaf, s) {
  const lean = R(-0.2, 0.2),
    h = 2.1 * s;
  S.add(cyl(0.13 * s, 0.28 * s, h, 7), [0x5b3f63, 0x8f6684], { p: [x, h / 2, z], r: [lean, 0, lean] });
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1)) * TAU,
      d = i ? R(0.6, 0.95) * s : 0,
      q = (i ? R(0.6, 0.85) : 1.05) * s;
    S.add(ico(1, 1), leaf, {
      p: [x + Math.sin(a) * d - lean, h + (i ? R(-0.05, 0.45) : 0.55) * s, z + Math.cos(a) * d + lean],
      s: [q, q * 0.8, q],
      jitter: 0.07,
    });
  }
}

export function airship(mat, glow) {
  const S = new Geo(),
    G = new Geo(),
    dark = [0x2a1f55, 0x51409a],
    gold = [0xc99a4a, 0xffe6a4];
  // hull, bow toward -Z
  const hull = new T.SphereGeometry(1, 20, 12),
    P = hull.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i);
    const k = 1 - Math.pow(Math.abs(z), 3) * 0.3;
    P.setXYZ(i, x * 1.75 * k, Math.min(y, 0.12) * 1.7 + z * z * 0.75, z * 5.2);
  }
  hull.computeVertexNormals();
  S.add(hull, dark, { p: [0, 0.5, 0] });
  S.add(box(2.7, 0.12, 6.4), [0x9a7ab0, 0xc9a9cf], { p: [0, 0.78, 0] });
  for (const s of [-1, 1]) {
    S.add(box(0.12, 0.5, 6.6), gold, { p: [s * 1.55, 1.05, 0] });
    for (const z of [-2.4, 2.4]) S.add(cyl(0.06, 0.06, 4.4, 6), 0xe7c9ff, { p: [s * 1.45, 3, z], r: [0, 0, s * 0.1] });
    for (let i = 0; i < 4; i++) G.add(sph(0.15, 8), 0xffe3a0, { p: [s * 1.62, 1.42, -2.7 + i * 1.8] });
    const f = new T.PlaneGeometry(3.4, 2.2, 5, 1),
      q = f.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const u = (q.getX(i) + 1.7) / 3.4;
      q.setXYZ(i, s * (u * 3.4), q.getY(i) * (1 - u * 0.65) + Math.sin(u * 2.4) * 0.35, u * 1.5);
    }
    f.computeVertexNormals();
    S.add(f, [0x8c6fe0, 0xd9c6ff], { p: [s * 1.7, 0.9, 1.2], r: [1.25, 0, 0] });
    S.add(cyl(0.05, 0.05, 3.8, 6), gold, { p: [s * 3.3, 1.2, 1], r: [0, 0.35 * -s, Math.PI / 2] });
  }
  // envelope
  const bal = new T.SphereGeometry(1, 24, 16);
  S.add(bal, [0x35276b, 0x8d74e6], { p: [0, 6.3, 0], s: [2.35, 2.05, 6.1] });
  for (const z of [-3.6, -1.3, 1.3, 3.6]) {
    const k = Math.sqrt(1 - (z / 6.1) ** 2);
    S.add(tor(1, 0.035, 30), gold, { p: [0, 6.3, z], s: [2.38 * k, 2.08 * k, 2] });
  }
  S.add(cone(0.3, 1.6, 8), gold, { p: [0, 6.3, -6.7], r: [-Math.PI / 2, 0, 0] });
  for (const a of [0, Math.PI / 2, -Math.PI / 2])
    S.add(box(0.1, 2.5, 2.2), [0x6b54c4, 0xc4b0ff], { p: [Math.sin(a) * 2.1, 6.3 + Math.cos(a) * 2, 5.1], r: [0.5 * Math.cos(a), 0, -a] });
  const moon = new T.Shape();
  moon.absarc(0, 0, 0.85, 0.75, TAU - 0.75, false);
  moon.absarc(0.42, 0, 0.62, TAU - 1.18, 1.18, true);
  for (const q of [-1, 1]) {
    const mg = new T.ExtrudeGeometry(moon, { depth: 0.06, bevelEnabled: false, curveSegments: 20 });
    G.add(mg, 0xffecff, { p: [q * 2.36, 6.4, -0.2], r: [0, (q * Math.PI) / 2, 0] });
  }
  const g = new T.Group(),
    m = new T.Mesh(S.build(), new T.MeshToonMaterial({ vertexColors: true, gradientMap: mat.gradientMap, side: T.DoubleSide }));
  m.castShadow = true;
  g.add(m, new T.Mesh(G.build(), glow));
  const pr = new Geo();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    pr.add(box(0.28, 1.2, 0.06), gold, { p: [Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0], r: [0.4, 0, -a] });
  }
  const prop = new T.Mesh(pr.build(), mat);
  prop.position.set(0, 1.4, 5.5);
  g.add(prop);
  g.userData.prop = prop;
  return g;
}
export function chestMesh(mat) {
  const S = new Geo(),
    L = new Geo(),
    g = new T.Group();
  S.add(box(1.5, 0.7, 0.95), [0x4a3380, 0x7a5fc0], { p: [0, 0.35, 0] });
  for (const x of [-0.62, 0, 0.62]) S.add(box(0.14, 0.74, 1), 0xf0c878, { p: [x, 0.36, 0] });
  L.add(new T.CylinderGeometry(0.48, 0.48, 1.5, 12, 1, false, 0, Math.PI), [0x5a42a0, 0x9a80e0], { r: [0, 0, Math.PI / 2], p: [0, 0, 0.475] }).add(
    box(0.26, 0.3, 0.1),
    0xffe6a4,
    { p: [0, 0, 0.98] },
  );
  const a = new T.Mesh(S.build(), mat),
    b = new T.Mesh(L.build(), new T.MeshToonMaterial({ vertexColors: true, gradientMap: mat.gradientMap, side: T.DoubleSide }));
  b.position.set(0, 0.7, -0.475);
  a.castShadow = b.castShadow = true;
  g.add(a, b);
  g.userData.lid = b;
  return g;
}
