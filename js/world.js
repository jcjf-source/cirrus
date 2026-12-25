// The sky, the floating islands, their props, and where feet may go.
import { T, glowMat, Geo, rng, noise, clamp, lerp, TAU, toon, sph, ico, cyl, cone, box, tor, at, disposeTree } from './gfx.js';
import { PALETTES, ISLES } from './data.js';

/* ---------- layout ---------- */
export function layout(seed, first) {
  const R = rng(seed), P = [{ x: 0, z: 0, r: 8.5, kind: 'dock', a: 0 }], B = [];
  const n = first ? 3 : 3 + (R() * 2 | 0), kinds = first ? ['meadow', 'ruins', 'grove'] : [];
  let ang = R(-.35, .35);
  const place = (from, r, a, kind) => {
    const f = P[from], d = f.r + r + R(5, 7.5);
    P.push({ x: f.x + Math.sin(a) * d, z: f.z - Math.cos(a) * d, r, kind, a }); B.push({ a: from, b: P.length - 1, w: 1.9 }); return P.length - 1;
  };
  let last = 0;
  for (let i = 0; i < n; i++) { last = place(last, R(12, 14), ang, kinds[i] || R.pick(['meadow', 'ruins', 'grove'])); ang = clamp(ang + R(.35, .8) * (ang > 0 ? -1 : 1), -.8, .8); }
  place(last, 16.5, ang * .4, 'sanctum'); P[P.length - 1].boss = true;
  // a side island with a guarded chest, on whichever side has the most room
  let best = null;
  for (let i = 1; i <= n; i++) for (const s of [-1, 1]) {
    const f = P[i], a = f.a + s * 1.45, r = 8, d = f.r + r + 6, x = f.x + Math.sin(a) * d, z = f.z - Math.cos(a) * d;
    const gap = Math.min(...P.map((q, j) => j === i ? 99 : Math.hypot(q.x - x, q.z - z) - q.r - r));
    if (!best || gap > best.gap) best = { gap, i, x, z, r, a };
  }
  if (best.gap > 2.5) { P.push({ x: best.x, z: best.z, r: best.r, kind: 'vault', a: best.a }); B.push({ a: best.i, b: P.length - 1, w: 1.5 }); }
  return { P, B, seed, name: first ? 'Halcyon Steps' : R.pick(ISLES.a) + ' ' + R.pick(ISLES.b) };
}

export class World {
  constructor(scene, lay, palName, rich = true) {
    this.rich = rich;
    this.scene = scene; this.lay = lay; this.pal = PALETTES[palName]; this.g = new T.Group(); scene.add(this.g);
    this.solids = []; this.anim = []; this.R = rng(lay.seed + 7); this.lock = null;
    this.mat = toon(); this.flat = toon({ side: T.DoubleSide }); this.glow = glowMat(1.55); this.ground = this.groundMat(); this.aoP = []; this.aoC = [];
    this.sky(); this.clouds();
    lay.P.forEach((p, i) => this.island(p, i)); lay.B.forEach(b => this.bridge(b)); this.distant();
    this.foliage(); this.contact(); this.air();
    this.ship = airship(this.mat, this.glow); this.g.add(this.ship); this.dockShip();
  }
  dispose() { disposeTree(this.g); }
  dockShip() { const p = this.lay.P[0]; this.shipAt = [p.x + p.r + 5.2, 1.2, p.z + 1.5, 0]; this.ship.position.set(...this.shipAt); }
  callShip() { const p = this.lay.P.find(q => q.boss); this.shipAt = [p.x + p.r + 5, 1.2, p.z + 1, 0]; this.ship.position.set(p.x + 40, 14, p.z + 40); }

  /* ---------- movement ---------- */
  clampPos(o, pad = .5, solids = true) {
    const L = this.lay;
    if (this.lock) { const dx = o.x - this.lock.x, dz = o.z - this.lock.z, d = Math.hypot(dx, dz), m = this.lock.r - pad; if (d > m) { o.x = this.lock.x + dx / d * m; o.z = this.lock.z + dz / d * m; } }
    else {
      let bd = Infinity, bx = o.x, bz = o.z, ok = false;
      for (const p of L.P) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), m = p.r - pad; if (d <= m) { ok = true; break; } if (d - m < bd) { bd = d - m; bx = p.x + dx / d * m; bz = p.z + dz / d * m; } }
      if (!ok) for (const b of L.B) {
        const A = L.P[b.a], C = L.P[b.b], ex = C.x - A.x, ez = C.z - A.z, t = clamp(((o.x - A.x) * ex + (o.z - A.z) * ez) / (ex * ex + ez * ez), 0, 1);
        const qx = A.x + ex * t, qz = A.z + ez * t, dx = o.x - qx, dz = o.z - qz, d = Math.hypot(dx, dz), m = b.w - pad * .8;
        if (d <= m) { ok = true; break; } if (d - m < bd) { bd = d - m; bx = qx + dx / d * m; bz = qz + dz / d * m; }
      }
      if (!ok) { o.x = bx; o.z = bz; }
    }
    if (solids) for (const s of this.solids) { const dx = o.x - s.x, dz = o.z - s.z, m = s.r + pad * .8, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2); o.x = s.x + dx / d * m; o.z = s.z + dz / d * m; } }
    return o;
  }
  platformAt(x, z) { return this.lay.P.findIndex(p => Math.hypot(x - p.x, z - p.z) < p.r); }

  /* ---------- sky ---------- */
  sky() {
    const p = this.pal, u = { a: { value: new T.Color(p.sky[0]) }, b: { value: new T.Color(p.sky[1]) }, s: { value: new T.Color(p.sun) }, d: { value: new T.Color(p.sea) } };
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u,
      vertexShader: 'varying vec3 v; void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v; uniform vec3 a,b,s,d; void main(){vec3 n=normalize(v);float h=n.y;
        vec3 c=mix(b,a,smoothstep(0.,.55,h)); c=mix(c,d,smoothstep(0.,-.3,h));
        float q=max(dot(n,normalize(vec3(-.5,.3,-.8))),0.); c=mix(c,s*3.,smoothstep(.9962,.9975,q)); c+=s*pow(q,24.)*.2; c+=s*pow(q,320.)*.6;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` });
    this.dome = new T.Mesh(new T.SphereGeometry(260, 24, 16), m); this.dome.renderOrder = -10; this.g.add(this.dome);
    this.scene.fog = new T.Fog(p.fog, 48, 175);
  }
  clouds() {
    const R = this.R, B = this.lay.P.reduce((a, p) => ({ x0: Math.min(a.x0, p.x), x1: Math.max(a.x1, p.x), z0: Math.min(a.z0, p.z), z1: Math.max(a.z1, p.z) }), { x0: 0, x1: 0, z0: 0, z1: 0 });
    this.bounds = B;
    // painted cloud sheets drifting at two depths, for parallax beneath the islands
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    for (let i = 0; i < 46; i++) {
      const cx = R(512), cy = R(512), w = R(26, 70);
      for (let k = 0; k < 7; k++) {
        const px = cx + R(-w, w), py = cy + R(-w * .35, w * .35), r = R(w * .3, w * .72);
        for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2); }
      }
    }
    for (const [y, rep, op, v] of [[-34, 5, .8, .0016], [-19, 7, .5, .0032]]) {
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.offset.set(R(), R());
      const m = new T.Mesh(new T.PlaneGeometry(420, 420), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false }));
      m.rotation.x = -Math.PI / 2; m.position.set((B.x0 + B.x1) / 2, y, (B.z0 + B.z1) / 2); m.renderOrder = -5; this.g.add(m);
      this.anim.push(time => { t.offset.x = time * v; });
    }
    const n = 150, im = new T.InstancedMesh(ico(1, this.rich ? 2 : 1), new T.MeshToonMaterial({ color: 0xffffff, emissive: this.pal.sky[1], emissiveIntensity: .22, gradientMap: this.mat.gradientMap }), n), M = new T.Matrix4();
    let i = 0; const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
    while (i < n) {
      const a = R(TAU), d = R(35, 125), X = cx + Math.sin(a) * d, Z = cz + Math.cos(a) * d * 1.25, y = R(-24, -9), s = R(3, 7);
      if (this.lay.P.some(p => Math.hypot(p.x - X, p.z - Z) < p.r + 13)) continue;
      for (let k = 0; k < 5 && i < n; k++) { const q = s * R(.45, 1); M.compose(new T.Vector3(X + R(-s, s) * 1.5, y + R(-.2, .5) * s * .4, Z + R(-s, s) * .7), new T.Quaternion(), new T.Vector3(q * 1.25, q * .72, q)); im.setMatrixAt(i++, M); }
    }
    this.g.add(im); this.anim.push(t => { im.position.x = Math.sin(t * .03) * 5; });
  }

  /* ---------- islands ---------- */
  island(p, idx) {
    const R = this.R, pal = this.pal, L = this.lay, seg = 72, rings = p.boss ? 26 : 16, ns = idx * 17.3;
    const edge = a => p.r + .55 + noise(Math.cos(a) * 2 + ns, Math.sin(a) * 2 + ns) * 1.5;
    const roads = L.B.filter(b => b.a === idx || b.b === idx).map(b => { const o = L.P[b.a === idx ? b.b : b.a]; const d = Math.hypot(o.x - p.x, o.z - p.z); return [(o.x - p.x) / d, (o.z - p.z) / d]; });
    const pos = [], col = [], gm = [], ind = [], c = new T.Color(), g0 = new T.Color(pal.grass[0]), g1 = new T.Color(pal.grass[1]), road = new T.Color(pal.path), m0 = new T.Color(0xb7aede), m1 = new T.Color(0xd9d2f0) , wh = new T.Color(0xffffff);
    const marble = p.boss || p.kind === 'ruins' || p.kind === 'dock';
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU, f = j / rings, r = edge(a) * f, x = Math.sin(a) * r, z = Math.cos(a) * r, wx = x + p.x, wz = z + p.z;
      pos.push(x, j === rings ? -.28 : 0, z);
      const n = noise(wx * .35, wz * .35) * .65 + noise(wx * 1.3, wz * 1.3) * .35; c.copy(g0).lerp(g1, clamp((n - .25) * 1.7, 0, 1));
      let w = 0; for (const d of roads) { const t = Math.max(0, x * d[0] + z * d[1]), q = Math.hypot(x - d[0] * t, z - d[1] * t); w = Math.max(w, 1 - clamp((q - 1.1 - n * 1.1) / .8, 0, 1)); }
      if (roads.length) c.lerp(road, w * .85); gm.push(1 - w);
      if (marble && r < p.r * .5) c.lerp(m1, .6);
      if (j >= rings - 1) c.lerp(wh, .22); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('gm', new T.Float32BufferAttribute(gm, 1)); g.setIndex(ind); g.computeVertexNormals();
    const top = new T.Mesh(g, this.ground); top.position.set(p.x, 0, p.z); top.receiveShadow = true; this.g.add(top);
    if (marble) this.floor(p, R);
    // the hanging rock below
    const up = [], uc = [], ui = [], s2 = 30, prof = [[1, -.25], [1.015, -.9], [.9, -2.1], [.72, -3.9], [.5, -6.2], [.27, -8.8], [.03, -11.5]], r0 = new T.Color(pal.rock[0]), r1 = new T.Color(pal.rock[1]), dp = .75 + p.r / 30;
    prof.forEach(([k, y], j) => { for (let i = 0; i < s2; i++) { const a = i / s2 * TAU, q = j > 1 ? .8 + noise(i * .9 + ns, j * 1.7) * .42 : 1; up.push(Math.sin(a) * edge(a) * k * q, y * (j > 1 ? dp * (.85 + noise(i + ns, j) * .3) : 1), Math.cos(a) * edge(a) * k * q); c.copy(j < 2 ? g0 : r1).lerp(r0, j < 2 ? .1 : (j - 2) / 4); uc.push(c.r, c.g, c.b); } });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < s2; i++) { const a = j * s2 + i, b = j * s2 + (i + 1) % s2, d = a + s2, e = b + s2; ui.push(a, d, b, b, d, e); }
    let ug = new T.BufferGeometry(); ug.setAttribute('position', new T.Float32BufferAttribute(up, 3)); ug.setAttribute('color', new T.Float32BufferAttribute(uc, 3)); ug.setIndex(ui); ug = ug.toNonIndexed(); ug.computeVertexNormals();
    const um = new T.Mesh(ug, this.flat); um.position.set(p.x, 0, p.z); this.g.add(um);
    this.dress(p, idx, edge, roads);
  }
  floor(p, R) { // inlaid stone, painted once per plaza
    const S = 1024, c = document.createElement('canvas'), x = c.getContext('2d'), H = S / 2, boss = p.boss, rad = boss ? p.r * .97 : p.kind === 'dock' ? p.r * .66 : p.r * .74, bands = boss ? 9 : 5; c.width = c.height = S; x.translate(H, H);
    const tones = ['#b9aede', '#c8bee8', '#ab9ed6', '#d3caee'];
    for (let b = bands - 1; b >= 0; b--) { const r0 = b / bands * H, r1 = (b + 1) / bands * H, n = b ? 6 + b * 6 : 1; for (let i = 0; i < n; i++) { if (!boss && b >= bands - 2 && R() < (b === bands - 1 ? .5 : .16)) continue; const a0 = (i + (b % 2) * .5) / n * TAU, a1 = a0 + TAU / n; x.beginPath(); x.arc(0, 0, r1 - 2, a0 + 2.5 / r1, a1 - 2.5 / r1); x.arc(0, 0, r0 + 2, a1 - 2.5 / (r0 + 6), a0 + 2.5 / (r0 + 6), true); x.closePath(); x.fillStyle = '#8579b8'; x.fill(); x.fillStyle = R.pick(tones); x.save(); x.translate(0, -2); x.fill(); x.restore(); } }
    const ring = (r, w, col) => { x.beginPath(); x.arc(0, 0, r * H, 0, TAU); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
    if (boss) { ring(.965, 26, '#e3b45e'); ring(.965, 10, '#ffe9b0'); ring(.56, 16, '#e3b45e'); ring(.56, 5, '#ffe9b0'); for (let i = 0; i < 24; i++) { x.save(); x.rotate(i / 24 * TAU); x.beginPath(); const L = i % 2 ? .44 : .53; x.moveTo(-15, -H * .17); x.lineTo(0, -H * L); x.lineTo(15, -H * .17); x.closePath(); x.fillStyle = i % 2 ? '#f2b8c6' : '#e9c06c'; x.fill(); x.restore(); } }
    else for (let i = 0; i < 8; i++) { x.save(); x.rotate(i / 8 * TAU); x.beginPath(); x.moveTo(-14, -H * .08); x.lineTo(0, -H * (i % 2 ? .27 : .37)); x.lineTo(14, -H * .08); x.closePath(); x.fillStyle = i % 2 ? '#a99be0' : '#8f7fd0'; x.fill(); x.restore(); }
    x.beginPath(); x.arc(0, 0, H * (boss ? .18 : .09), 0, TAU); x.fillStyle = boss ? '#ffe9b0' : '#f2ecff'; x.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.CircleGeometry(rad, 64).rotateX(-Math.PI / 2), new T.MeshToonMaterial({ map: t, transparent: true, gradientMap: this.mat.gradientMap, depthWrite: false })); m.position.set(p.x, .025, p.z); m.receiveShadow = true; m.renderOrder = -1; this.g.add(m);
  }
  onRoad(roads, x, z, w) { return roads.some(d => { const t = x * d[0] + z * d[1]; return t > -1 && Math.hypot(x - d[0] * t, z - d[1] * t) < w; }); }
  dress(p, idx, edge, roads) {
    const R = this.R, S = new Geo(), G = new Geo(), pal = this.pal, solid = (x, z, r) => { this.solids.push({ x: p.x + x, z: p.z + z, r }); this.ao(p.x + x, p.z + z, r * 1.5 + .5); };
    const spots = []; const free = (rmin, rmax, gap, rw = 3) => { for (let k = 0; k < 40; k++) { const a = R(TAU), d = R(rmin, rmax), x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.onRoad(roads, x, z, rw) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < gap)) continue; spots.push([x, z]); return [x, z]; } return null; };
    // a roofed gate where each bridge leaves the island
    this.lay.B.filter(b => b.a === idx).forEach(b => { const o = this.lay.P[b.b], a = Math.atan2(o.x - p.x, o.z - p.z), d = p.r - .9, x = Math.sin(a) * d, z = Math.cos(a) * d; gate(S, G, at(x, 0, z, a, 1), o.boss); for (const s of [-1, 1]) solid(x + Math.cos(a) * 2.35 * s, z - Math.sin(a) * 2.35 * s, .35); });
    if (p.kind === 'dock') {
      for (let i = 0; i < 6; i++) S.add(box(.62, .14, 2.4), [0x5a4478, 0x7c62a0], { p: [p.r + .2 + i * .7, .05, 1.5] });
      for (const z of [.4, 2.6]) for (const x of [.2, 3.6]) { S.add(cyl(.09, .11, 1.3, 8), 0x3b2a5c, { p: [p.r + x, .5, z] }); G.add(sph(.17, 8), 0xffe9a8, { p: [p.r + x, 1.25, z] }); }
      for (let i = 0; i < 3; i++) { const q = free(5.2, p.r - 1, 3.4); if (q) { S.add(box(.9, .8, .9), [0x4b3868, 0x6d5490], { p: [q[0], .4, q[1]], r: [0, R(3), 0] }); S.add(box(.55, .5, .55), 0x8a6fae, { p: [q[0] + .15, 1.05, q[1]], r: [0, R(3), 0] }); solid(q[0], q[1], .65); } }
      const q = free(5.5, p.r - .8, 3); if (q) { blossom(S, R, q[0], q[1], pal.leaf, 1); solid(q[0], q[1], .45); }
    }
    if (p.kind === 'meadow' || p.kind === 'grove') {
      const n = p.kind === 'grove' ? 9 : 4;
      for (let i = 0; i < n; i++) { const q = free(p.r * .5, p.r - .7, 4); if (!q) continue; blossom(S, R, q[0], q[1], pal.leaf, R(.9, 1.35)); solid(q[0], q[1], .45); }
      for (let i = 0; i < 3; i++) { const q = free(4, p.r - 1, 3); if (!q) continue; const s = R(.5, 1); S.add(ico(1, 0), [pal.rock[0], 0xffffff], { p: [q[0], s * .3, q[1]], s: [s, s * .8, s], r: [R(3), R(3), 0], flat: true }); solid(q[0], q[1], s * .8); }
    }
    if (p.kind === 'ruins') for (let i = 0; i < 9; i++) { const q = free(p.r * .42, p.r - 1.2, 3.6); if (!q) continue; pillar(S, G, q[0], q[1], R(1.2, 4.6), R() < .45); solid(q[0], q[1], .62); }
    if (p.kind === 'ruins') { const q = free(p.r * .6, p.r - 1.5, 4); if (q) { saint(S, G, q[0], q[1], Math.atan2(-q[0], -q[1])); solid(q[0], q[1], .95); } }
    if (p.kind === 'vault') for (let i = 0; i < 6; i++) { const a = p.a + Math.PI + 1 + i * .86, x = Math.sin(a) * -(p.r - 1), z = Math.cos(a) * (p.r - 1); if (this.onRoad(roads, x, z, 2.6)) continue; pillar(S, G, x, z, 3.4, false); solid(x, z, .62); }
    if (p.boss) {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26, x = Math.sin(a) * (p.r - .3), z = Math.cos(a) * (p.r - .3); if (this.onRoad(roads, x, z, 3)) continue; pillar(S, G, x, z, 5.4, false); }
      const a = Math.atan2(-roads[0][0], -roads[0][1]), x = Math.sin(a) * (p.r + .2), z = Math.cos(a) * (p.r + .2); // rose window behind the throne
      const m = at(x, 0, z, a + Math.PI), W = new Geo(), W2 = new Geo();
      W.add(tor(3.4, .28, 40), [0xe0b55c, 0xfff0c0], { p: [0, 4.4, 0] }).add(tor(1.7, .16, 30), 0xf2cf80, { p: [0, 4.4, 0] }).add(box(5, 1.2, 1.4), [0xb7aede, 0xf5f0ff], { p: [0, .6, 0] });
      for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; W.add(box(.13, 1.7, .13), 0xf2cf80, { p: [Math.sin(b) * 2.5, 4.4 + Math.cos(b) * 2.5, 0], r: [0, 0, -b] }); W2.add(sph(.36, 10), i % 2 ? 0xffb7cf : 0xbfe6ff, { p: [Math.sin(b + .26) * 2.5, 4.4 + Math.cos(b + .26) * 2.5, 0], s: [1, 1, .3] }); }
      W2.add(sph(1.1, 16), 0xfff6d6, { p: [0, 4.4, 0], s: [1, 1, .25] }); S.merge(W, m); G.merge(W2, m);
    }
    // lanterns along the rim
    for (let i = 0; i < (p.boss ? 0 : 5); i++) { const q = free(p.r - .9, p.r - .3, 4, 2.6); if (q) { lantern(S, G, q[0], q[1]); } }
    // bushes on the edge break up the outline
    for (let i = 0; i < (p.kind === 'dock' ? 8 : p.boss ? 0 : 16); i++) { const a = R(TAU), d = edge(a) - .25, x = Math.sin(a) * d, z = Math.cos(a) * d; if (this.onRoad(roads, x, z, 2.6) || (p.kind === 'dock' && x > 5)) continue; const s = R(.35, .8); S.add(ico(1, 1), [pal.grass[0], R() < .3 ? pal.leaf[1] : pal.grass[1]], { p: [x, s * .3, z], s: [s * 1.2, s * .8, s] }); }
    const m = new T.Mesh(S.build(), this.mat); m.position.set(p.x, 0, p.z); m.castShadow = m.receiveShadow = true; this.g.add(m);
    if (G.pos.length) { const n = new T.Mesh(G.build(), this.glow); n.position.copy(m.position); this.g.add(n); }
    if (!p.boss && p.kind !== 'vault') this.waterfall(p, edge, roads);
  }
  /* ---------- ground detail, contact shade and air ---------- */
  groundMat() { // painted blades in one channel, pebbles in the other, laid over the vertex colours by world position
    if (!World.detail) {
      const S = 512, R = rng(5), draw = f => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); f((q, X, Y) => { for (const a of [0, -S]) for (const b of [0, -S]) { x.save(); x.translate(X + a, Y + b); q(x); x.restore(); } }); return x.getImageData(0, 0, S, S); };
      const a = draw(put => { for (let i = 0; i < 1500; i++) { const v = i < 700 ? R(70, 120) : R(125, 215), l = R(12, 34), b = R(-9, 9), w = R(2, 5); put(x => { x.beginPath(); x.moveTo(-w / 2, 0); x.quadraticCurveTo(b * .3, -l * .6, b, -l); x.quadraticCurveTo(b * .3 + w, -l * .5, w / 2, 0); x.fillStyle = `rgba(${v},${v},${v},.6)`; x.fill(); }, R(S), R(S)); } });
      const b = draw(put => { for (let i = 0; i < 900; i++) { const v = R(95, 175), r = i < 620 ? R(2, 5) : R(8, 19); put(x => { x.beginPath(); x.ellipse(0, 0, r, r * R(.6, .95), R(3), 0, TAU); x.fillStyle = `rgba(${v},${v},${v},${r > 6 ? .3 : .75})`; x.fill(); }, R(S), R(S)); } });
      for (let i = 0; i < a.data.length; i += 4) a.data[i + 1] = b.data[i]; const t = World.detail = new T.DataTexture(new Uint8Array(a.data.buffer), S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    }
    const m = toon(); m.onBeforeCompile = s => { s.uniforms.dt = { value: World.detail }; s.vertexShader = 'attribute float gm; varying float vM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vM=gm;'); s.fragmentShader = 'varying float vM; uniform sampler2D dt;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec4 d1=texture2D(dt,vFP.xz*vec2(.15,-.15)), d2=texture2D(dt,vFP.zx*.043+.3); float dk=mix(d1.g,d1.r,vM); diffuseColor.rgb*=.72+.56*dk; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.05,.82),smoothstep(.46,.62,d2.r)*vM*.55); diffuseColor.rgb*=mix(1.,smoothstep(.0,.45,abs(vM-.5))*.16+.84,1.);`); };
    m.customProgramCacheKey = () => 'ground'; return m;
  }
  ao(x, z, r, a = .5) { const n = 14, P = this.aoP, C = this.aoC; for (let i = 0; i < n; i++) { const b = i / n * TAU, c = (i + 1) / n * TAU; P.push(x, .034, z, x + Math.sin(b) * r, .034, z + Math.cos(b) * r, x + Math.sin(c) * r, .034, z + Math.cos(c) * r); C.push(.09, .03, .22, a, .09, .03, .22, 0, .09, .03, .22, 0); } }
  contact() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.aoP, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.aoC, 4)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); this.g.add(m); }
  air() {
    const R = this.R, pal = this.pal, N = this.rich ? 150 : 70, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(.17, .11); g.index = q.index; g.setAttribute('position', q.attributes.position); const sd = new Float32Array(N * 4); for (let i = 0; i < sd.length; i++) sd[i] = R(); g.setAttribute('sd', new T.InstancedBufferAttribute(sd, 4)); g.instanceCount = N;
    const u = this.petal = { t: { value: 0 }, c: { value: new T.Vector3() }, a: { value: new T.Color(pal.leaf[0]) }, b: { value: new T.Color(pal.leaf[1]) } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec4 sd; uniform float t; uniform vec3 c; varying float k; void main(){ vec3 B=vec3(40.,15.,36.); vec3 s=sd.xyz*B+vec3(t*(1.6+sd.w),-t*(.55+sd.w*.5),t*(.5+sd.w*.4)); s.x+=sin(t*.9+sd.w*40.)*.8; vec3 w=mod(s-c,B)-B*.5+c; w.y=mod(s.y,B.y)-1.5; float a=t*(1.5+sd.w*2.)+sd.x*30.; vec3 p=position; p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz; p.xy=mat2(cos(a*.7),-sin(a*.7),sin(a*.7),cos(a*.7))*p.xy; k=sd.w; vec3 e=smoothstep(B*.5,B*.42,abs(w-c)); gl_Position=projectionMatrix*viewMatrix*vec4(w+p*min(e.x,e.z)*(1.+sd.z*.7)*smoothstep(3.,9.,distance(w,cameraPosition)),1.);}`,
      fragmentShader: 'varying float k; uniform vec3 a,b; void main(){gl_FragColor=vec4(mix(a,b,k)*1.1,1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; this.g.add(m); this.anim.push(t => { u.t.value = t; });
    // slanted shafts of sun
    const P = [], C = [], c = new T.Color(pal.sun); this.lay.P.forEach(p => { for (let i = 0; i < (p.boss ? 5 : 3); i++) { const a = R(TAU), d = R(.35, .85) * p.r, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, w = R(.8, 2), h = 15, sx = -h * .53, sz = h * .28, al = R(.1, .2); P.push(x - w, 0, z, x + w, 0, z, x + w * .7 + sx, h, z + sz, x - w, 0, z, x + w * .7 + sx, h, z + sz, x - w * .7 + sx, h, z + sz); for (const [q, e] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) C.push(q, e, al); } });
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setAttribute('q', new T.Float32BufferAttribute(C, 3)); const sm = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: c } }, vertexShader: 'attribute vec3 q; varying vec3 k; void main(){k=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 k; uniform vec3 c; void main(){float s=sin(k.x*3.1416); gl_FragColor=vec4(c,s*s*(.75+.25*sin(k.x*17.))*smoothstep(0.,.12,k.y)*(1.-k.y)*k.z);}' })); sm.renderOrder = 7; this.g.add(sm);
  }
  waterfall(p, edge, roads) {
    const R = this.R; let a; for (let k = 0; k < 20; k++) { a = R(-1.2, 1.2); if (!this.onRoad(roads, Math.sin(a) * p.r, Math.cos(a) * p.r, 4)) break; }
    const m = new T.Mesh(new T.PlaneGeometry(1.9, 17, 1, 10), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){u=uv; vec3 p=position; p.x*=1.+(1.-uv.y)*.7; p.z+=(1.-uv.y)*1.6; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 u; uniform float t; void main(){float s=sin(u.x*23.+sin(u.y*9.+t*3.)*.8)*.5+.5; float f=fract(u.y*2.5+t*.9+s*.3); float w=smoothstep(.55,.95,s*.6+f*.5);
        gl_FragColor=vec4(mix(vec3(.17,.57,.89),vec3(1.25),w),(.75-.2*w)*smoothstep(0.,.55,u.y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x));}` }));
    const d = edge(a) + .05; m.position.set(p.x + Math.sin(a) * d, -8.6, p.z + Math.cos(a) * d); m.rotation.y = a; this.g.add(m); this.anim.push(t => { m.material.uniforms.t.value = t; });
  }
  bridge(b) {
    const A = this.lay.P[b.a], C = this.lay.P[b.b], a = Math.atan2(C.x - A.x, C.z - A.z), D = Math.hypot(C.x - A.x, C.z - A.z), s0 = A.r - .4, s1 = D - C.r + .4, S = new Geo(), G = new Geo(), n = Math.round((s1 - s0) / .62), w = b.w + .25;
    for (let i = 0; i < n; i++) { const z = s0 + (i + .5) * (s1 - s0) / n; S.add(box(w * 2, .16, .56), i % 2 ? 0xe9def2 : 0xd6c8ea, { p: [0, -.055, z] }); }
    for (const s of [-1, 1]) {
      S.add(box(.2, .28, s1 - s0), [0xb79ad0, 0xf7eefc], { p: [s * w, .1, (s0 + s1) / 2] });
      const k = Math.max(2, Math.round((s1 - s0) / 2.4)); for (let i = 0; i <= k; i++) { const z = lerp(s0 + .3, s1 - .3, i / k); S.add(cyl(.1, .13, .75, 8), [0xc6b0dc, 0xffffff], { p: [s * w, .4, z] }); G.add(sph(.13, 8), 0xffdf90, { p: [s * w, .86, z] }); }
    }
    const m = new T.Mesh(S.build(), this.mat), q = new T.Mesh(G.build(), this.glow); for (const o of [m, q]) { o.position.set(A.x, 0, A.z); o.rotation.y = a; this.g.add(o); } m.receiveShadow = m.castShadow = true;
  }
  distant() { // scenery islands far out in the haze
    const R = this.R, S = new Geo(), B = this.bounds, pal = this.pal;
    for (let i = 0; i < 13; i++) {
      const a = R(TAU), d = R(48, 105), x = (B.x0 + B.x1) / 2 + Math.sin(a) * d, z = (B.z0 + B.z1) / 2 + Math.cos(a) * d * 1.3, y = R(-18, 9), s = R(2.4, 6.5);
      if (this.lay.P.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 17)) continue;
      S.add(cyl(1, .92, .25, 14), pal.grass, { p: [x, y, z], s: [s, s, s] }); S.add(cone(.92, 1.7, 9), [pal.rock[0], pal.rock[1]], { p: [x, y - s * .96, z], r: [Math.PI, R(3), 0], s, flat: true });
      for (let k = 0; k < 4; k++) S.add(ico(1, 1), pal.leaf, { p: [x + R(-.55, .55) * s, y + s * .3, z + R(-.55, .55) * s], s: s * R(.14, .28) });
      if (i % 3 === 0) { const q = new Geo(), dummy = new Geo(); pagoda(q, dummy); S.merge(q, at(x, y + s * .1, z, R(3), s * .28)); }
    }
    this.g.add(new T.Mesh(S.build(), this.flat));
  }
  foliage() {
    const R = this.R, N = this.rich ? 6400 : 3400, M = new T.Matrix4(), blade = new Geo();
    for (let i = 0; i < 3; i++) blade.add(cone(.05, .42, 3), [0x9a9a9a, 0xffffff], { p: [Math.sin(i * 2.1) * .09, .2, Math.cos(i * 2.1) * .09], r: [Math.cos(i * 2.1) * .35, 0, -Math.sin(i * 2.1) * .35] });
    const petal = new Geo(); for (let i = 0; i < 5; i++) petal.add(sph(.075, 6), 0xffffff, { p: [Math.sin(i / 5 * TAU) * .09, .34, Math.cos(i / 5 * TAU) * .09], s: [1, .45, 1] }); petal.add(sph(.05, 6), 0xffc44a, { p: [0, .37, 0] }).add(cyl(.014, .014, .34, 4), 0x3d9c80, { p: [0, .17, 0] });
    const wind = { value: 0 }, push = this.push = { value: new T.Vector3(0, 0, 99) }, mk = () => { const m = toon(); m.onBeforeCompile = s => { s.uniforms.w = wind; s.uniforms.pu = push; s.vertexShader = 'uniform float w; uniform vec3 pu;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n float ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4; transformed.x+=sin(w*1.8+ph)*.22*position.y; transformed.z+=cos(w*1.3+ph)*.1*position.y; vec2 dp=instanceMatrix[3].xz-pu.xz; float dl=length(dp), f=smoothstep(1.7,.2,dl); vec3 bd=vec3(dp.x,0.,dp.y)/max(dl,.05)*f*position.y*1.5; transformed+=vec3(dot(bd,instanceMatrix[0].xyz),-f*position.y*.55,dot(bd,instanceMatrix[2].xyz));`); }; return m; };
    const grass = new T.InstancedMesh(blade.build(), mk(), N), fl = new T.InstancedMesh(petal.build(), mk(), 520), c0 = new T.Color(this.pal.grass[0]), c1 = new T.Color(this.pal.grass[1]), c = new T.Color();
    const P = this.lay.P.map((p, i) => ({ p, i })).filter(q => !q.p.boss), roads = P.map(({ p, i }) => this.lay.B.filter(b => b.a === i || b.b === i).map(b => { const o = this.lay.P[b.a === i ? b.b : b.a], d = Math.hypot(o.x - p.x, o.z - p.z); return [(o.x - p.x) / d, (o.z - p.z) / d]; }));
    const fill = (im, n, clump, hue) => { let k = 0, cx, cz, q, guard = 0; while (k < n && guard++ < n * 20) { if (!q || guard % clump === 0) { const i = R(P.length) | 0; q = { p: P[i].p, r: roads[i] }; const a = R(TAU), d = Math.sqrt(R()) * q.p.r; cx = Math.sin(a) * d; cz = Math.cos(a) * d; } const x = cx + R(-1.6, 1.6), z = cz + R(-1.6, 1.6), l = Math.hypot(x, z); if (l > q.p.r + .1 || this.onRoad(q.r, x, z, 2) || ((q.p.kind === 'ruins' || q.p.kind === 'dock') && l < q.p.r * .66)) continue; const s = R(.7, 1.5); M.compose(new T.Vector3(q.p.x + x, 0, q.p.z + z), new T.Quaternion().setFromEuler(new T.Euler(0, R(TAU), 0)), new T.Vector3(s, s, s)); im.setMatrixAt(k, M); im.setColorAt(k, hue()); k++; } im.count = k; im.frustumCulled = false; this.g.add(im); };
    fill(grass, N, 14, () => c.copy(c0).lerp(c1, R(.3, 1.1))); const f = [this.pal.leaf[1], 0xffffff, this.pal.leaf[0], 0xffe08a].map(h => new T.Color(h)); let fc = f[0]; fill(fl, 520, 9, () => (R() < .2 && (fc = R.pick(f)), fc));
    this.anim.push(t => { wind.value = t; });
  }
  update(t, dt, cam) {
    for (const f of this.anim) f(t); this.dome.position.copy(cam.position); this.scene.fog.near = t % 1000;
    const s = this.ship, a = this.shipAt; if (a) { const k = 1 - Math.exp(-1.1 * dt); s.position.x += (a[0] - s.position.x) * k; s.position.z += (a[2] - s.position.z) * k; s.position.y += (a[1] + Math.sin(t * .8) * .22 - s.position.y) * k; } s.rotation.z = Math.sin(t * .6) * .018;
    s.userData.prop.rotation.z = t * 5;
  }
}

/* ---------- props ---------- */
function eave(S, w, d, y, col = [0x3c2d74, 0x6a55b8]) { // swept roof: four corners lift, as on a Korean gate
  const g = new T.PlaneGeometry(w, d, 14, 8), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) / (w / 2), v = P.getY(i) / (d / 2); P.setXYZ(i, P.getX(i) * (1 + Math.abs(v * u) * .06), (1 - Math.abs(v)) * d * .42 - Math.sin(Math.PI * Math.abs(v)) * d * .05 + Math.pow(Math.abs(u), 3) * .34 * Math.abs(v) + Math.pow(Math.abs(u), 4) * .18, -P.getY(i)); }
  g.computeVertexNormals(); S.add(g, col, { p: [0, y, 0] });
  const u = g.clone(); S.add(box(w * .96, .1, .16), 0xf0c878, { p: [0, y + d * .42 + .1, 0] }); u.dispose();
}
function gate(S, G, m, grand) {
  const g = new Geo(), l = new Geo();
  for (const s of [-1, 1]) { g.add(cyl(.17, .22, 3.5, 10), [0xb0405f, 0xe2718a], { p: [s * 2.35, 1.75, 0] }); g.add(cyl(.32, .36, .35, 10), 0xf5eefc, { p: [s * 2.35, .17, 0] }); g.add(sph(.24, 8), 0x4a378a, { p: [s * 1.6, 2.75, 0], s: [1, 1.25, 1] }); l.add(cyl(.17, .17, .3, 8), grand ? 0xffd27a : 0xffc9dc, { p: [s * 1.6, 2.75, 0], s: 1.12 }); }
  g.add(box(5.6, .24, .3), 0xc84f70, { p: [0, 3.3, 0] }).add(box(5.1, .16, .22), [0x3f8fa8, 0x67c4c4], { p: [0, 2.98, 0] }); eave(g, 6.6, 2, 3.45);
  S.merge(g, m); G.merge(l, m);
}
function pagoda(S, G) { S.add(cyl(2.6, 2.8, .5, 8), 0xf0e8fa, { p: [0, .25, 0] }); for (let i = 0; i < 3; i++) { const k = 1 - i * .22; S.add(cyl(1.4 * k, 1.4 * k, 1.6, 8), [0xb0405f, 0xf2a0ae], { p: [0, 1.2 + i * 2.1, 0] }); eave(S, 5.4 * k, 4.4 * k, 1.9 + i * 2.1); } }
function pillar(S, G, x, z, h, broken) {
  S.add(cyl(.62, .7, .35, 12), [0xb0a4d6, 0xffffff], { p: [x, .17, z] }).add(cyl(.42, .48, h, 12), [0xc4b8e4, 0xffffff], { p: [x, h / 2 + .3, z], flat: true });
  if (broken) S.add(ico(.44, 0), 0xf4eeff, { p: [x + .1, h + .25, z], s: [1, .5, 1], flat: true }); else { S.add(tor(.44, .07, 14), 0xf0c878, { p: [x, h + .1, z], r: [Math.PI / 2, 0, 0] }).add(cyl(.68, .48, .4, 12), [0xe9e0f8, 0xffffff], { p: [x, h + .45, z] }); G.add(sph(.2, 8), 0xffe9a8, { p: [x, h + .95, z] }); }
}
function saint(S, G, x, z, a) { const g = new Geo(), l = new Geo(); g.add(box(1.6, .7, 1.6), [0xb0a4d6, 0xf5f0ff], { p: [0, .35, 0] }).add(cone(.72, 2.4, 10), [0xc9bde8, 0xffffff], { p: [0, 1.85, 0] }).add(sph(.32, 12), 0xffffff, { p: [0, 3.05, .04] }); for (const s of [-1, 1]) { g.add(cyl(.1, .14, 1, 8), 0xf1eafc, { p: [s * .32, 2.35, .28], r: [-.9, 0, s * .35] }); for (let i = 0; i < 4; i++) g.add(sph(.5, 8), 0xf7f2ff, { p: [s * (.55 + i * .22), 2.5 + i * .3, -.3], s: [.34, 1, .1], r: [0, 0, -s * (.8 + i * .12)] }); } l.add(tor(.44, .045, 24), 0xffdc85, { p: [0, 3.2, -.22] }); const m = at(x, 0, z, a); S.merge(g, m); G.merge(l, m); }
function lantern(S, G, x, z) { S.add(cyl(.05, .08, 1.5, 6), [0x4a3870, 0x8a74b8], { p: [x, .75, z] }).add(cone(.32, .22, 6), 0x5a46a0, { p: [x, 1.86, z] }).add(cyl(.2, .14, .08, 6), 0x5a46a0, { p: [x, 1.5, z] }); G.add(cyl(.16, .14, .28, 6), 0xffe3a0, { p: [x, 1.65, z] }); }
function blossom(S, R, x, z, leaf, s) {
  const lean = R(-.2, .2), h = 2.1 * s; S.add(cyl(.13 * s, .28 * s, h, 7), [0x5b3f63, 0x8f6684], { p: [x, h / 2, z], r: [lean, 0, lean] });
  const n = 7; for (let i = 0; i < n; i++) { const a = i / (n - 1) * TAU, d = i ? R(.6, .95) * s : 0, q = (i ? R(.6, .85) : 1.05) * s; S.add(ico(1, 1), leaf, { p: [x + Math.sin(a) * d - lean, h + (i ? R(-.05, .45) : .55) * s, z + Math.cos(a) * d + lean], s: [q, q * .8, q], jitter: .07 }); }
}

export function airship(mat, glow) {
  const S = new Geo(), G = new Geo(), dark = [0x2a1f55, 0x51409a], gold = [0xc99a4a, 0xffe6a4];
  // hull, bow toward -Z
  const hull = new T.SphereGeometry(1, 20, 12), P = hull.attributes.position;
  for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = 1 - Math.pow(Math.abs(z), 3) * .3; P.setXYZ(i, x * 1.75 * k, Math.min(y, .12) * 1.7 + z * z * .75, z * 5.2); }
  hull.computeVertexNormals(); S.add(hull, dark, { p: [0, .5, 0] });
  S.add(box(2.7, .12, 6.4), [0x9a7ab0, 0xc9a9cf], { p: [0, .78, 0] });
  for (const s of [-1, 1]) { S.add(box(.12, .5, 6.6), gold, { p: [s * 1.55, 1.05, 0] }); for (const z of [-2.4, 2.4]) S.add(cyl(.06, .06, 4.4, 6), 0xe7c9ff, { p: [s * 1.45, 3, z], r: [0, 0, s * .1] }); for (let i = 0; i < 4; i++) G.add(sph(.15, 8), 0xffe3a0, { p: [s * 1.62, 1.42, -2.7 + i * 1.8] }); const f = new T.PlaneGeometry(3.4, 2.2, 5, 1), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const u = (q.getX(i) + 1.7) / 3.4; q.setXYZ(i, s * (u * 3.4), q.getY(i) * (1 - u * .65) + Math.sin(u * 2.4) * .35, u * 1.5); } f.computeVertexNormals(); S.add(f, [0x8c6fe0, 0xd9c6ff], { p: [s * 1.7, .9, 1.2], r: [1.25, 0, 0] }); S.add(cyl(.05, .05, 3.8, 6), gold, { p: [s * 3.3, 1.2, 1], r: [0, .35 * -s, Math.PI / 2] }); }
  // envelope
  const bal = new T.SphereGeometry(1, 24, 16); S.add(bal, [0x35276b, 0x8d74e6], { p: [0, 6.3, 0], s: [2.35, 2.05, 6.1] });
  for (const z of [-3.6, -1.3, 1.3, 3.6]) { const k = Math.sqrt(1 - (z / 6.1) ** 2); S.add(tor(1, .035, 30), gold, { p: [0, 6.3, z], s: [2.38 * k, 2.08 * k, 2] }); }
  S.add(cone(.3, 1.6, 8), gold, { p: [0, 6.3, -6.7], r: [-Math.PI / 2, 0, 0] });
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) S.add(box(.1, 2.5, 2.2), [0x6b54c4, 0xc4b0ff], { p: [Math.sin(a) * 2.1, 6.3 + Math.cos(a) * 2, 5.1], r: [.5 * Math.cos(a), 0, -a] });
  const moon = new T.Shape(); moon.absarc(0, 0, .85, .75, TAU - .75, false); moon.absarc(.42, 0, .62, TAU - 1.18, 1.18, true);
  for (const q of [-1, 1]) { const mg = new T.ExtrudeGeometry(moon, { depth: .06, bevelEnabled: false, curveSegments: 20 }); G.add(mg, 0xffecff, { p: [q * 2.36, 6.4, -.2], r: [0, q * Math.PI / 2, 0] }); }
  const g = new T.Group(), m = new T.Mesh(S.build(), new T.MeshToonMaterial({ vertexColors: true, gradientMap: mat.gradientMap, side: T.DoubleSide })); m.castShadow = true; g.add(m, new T.Mesh(G.build(), glow));
  const pr = new Geo(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; pr.add(box(.28, 1.2, .06), gold, { p: [Math.sin(a) * .6, Math.cos(a) * .6, 0], r: [.4, 0, -a] }); } const prop = new T.Mesh(pr.build(), mat); prop.position.set(0, 1.4, 5.5); g.add(prop); g.userData.prop = prop;
  return g;
}
export function chestMesh(mat) { const S = new Geo(), L = new Geo(), g = new T.Group(); S.add(box(1.5, .7, .95), [0x4a3380, 0x7a5fc0], { p: [0, .35, 0] }); for (const x of [-.62, 0, .62]) S.add(box(.14, .74, 1), 0xf0c878, { p: [x, .36, 0] }); L.add(new T.CylinderGeometry(.48, .48, 1.5, 12, 1, false, 0, Math.PI), [0x5a42a0, 0x9a80e0], { r: [0, 0, Math.PI / 2], p: [0, 0, .475] }).add(box(.26, .3, .1), 0xffe6a4, { p: [0, 0, .98] }); const a = new T.Mesh(S.build(), mat), b = new T.Mesh(L.build(), new T.MeshToonMaterial({ vertexColors: true, gradientMap: mat.gradientMap, side: T.DoubleSide })); b.position.set(0, .7, -.475); a.castShadow = b.castShadow = true; g.add(a, b); g.userData.lid = b; return g; }
