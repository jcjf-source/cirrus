// The sky, the floating islands, and where feet may go.
import { T, glowMat, pbr, Geo, rng, noise, TAU, clamp, at, ico, disposeTree } from './gfx.js';
import { PALETTES } from './data.js';
import { reflection } from './polish.js';
import { clampToLand, floorAt, reachAt, rim } from './footprint.js';
import { exitDirection } from './promenade.js';
import { thrift, sceneryDetail } from './thrift.js';
import { parcels, lots, fix } from './parcel.js';
import { propMat, hero, seeThrough, thin } from './props.js';
import { hallOf } from './plan_stages.js';
import { Land, TURF, PLAIN, GLOW, cliff, hangings, paving, landMat, plantMat, tuftGeo, flowerGeo, wind, smooth } from './land.js';
import { skyDome, cloudSea, collar, cumulus, storm, shafts, SEA, GAIN } from './sky.js';
import { Scenery, chestMesh, pagoda } from './scenery.js';
import { Halcyon, folly } from './halcyon.js';
import { galleon } from './galleon.js';
import { pools } from './firelight.js';
import { sceneryBundle } from './scenery_load.js';
import { sheet } from './painted.js';

export { layout } from './realm_layout.js';

// The larger sets have their own floor, crossings and horizon. Fetch their
// builders only when visiting, including a direct visit from Practice.
const builders = {
  salt: ['sea', () => import('./silent_sea.js')],
  meridian: ['hours', () => import('./court_of_hours.js')],
  ivory: ['ivory', () => import('./ivory_throne.js'), 'runner-ivory'],
  foundry: ['foundry', () => import('./foundry.js')],
  archive: ['archive', () => import('./archive.js'), 'scroll-archive'],
  winter: ['winter', () => import('./winter.js'), 'glass-winter'],
  garden: ['garden', () => import('./garden.js')],
  unsetting: ['unsetting', () => import('./unsetting.js')],
  hall: ['lamps', () => import('./lamp_halls.js')],
};
const settings = new Map();
export function loadSetting(style) {
  if (!Object.hasOwn(builders, style)) return null;
  const [id, source, ...optional] = builders[style];
  const tiles = ['floor-' + id, ...optional].map(name => sheet('art/prop/' + name + '.jpg', true).catch(() => null));
  return sceneryBundle([source(), ...tiles], ([{ build }, ...textures]) => {
    settings.set(style, w => build(w, ...textures.map(t => t?.image)));
  });
}

// Over a storm the air is full of things that burned: gold dust hanging in the light, flakes of ash with an ember still in them, and now and then a petal
// one petal, cupped, broad at one end and nicked there
const petalGeo = () => {
  const g = new T.BufferGeometry(),
    P = [[-0.1, 0, 0.012], [-0.03, 0.05, 0.03], [-0.03, -0.05, 0.03], [0.07, 0.056, 0.03], [0.07, -0.056, 0.03], [0.055, 0, 0], [-0.02, 0, 0]];
  g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3));
  g.setIndex([0, 6, 1, 0, 2, 6, 6, 3, 1, 6, 5, 3, 6, 2, 4, 6, 4, 5]);
  return g;
};
const ashMat = (uniforms) =>
  new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 sd; uniform float t,drift; uniform vec3 c; varying vec2 u; varying float kind,glow,s0;
    void main(){ u=uv*2.-1.; kind=sd.w<.52?0.:sd.w<.88?1.:2.; s0=sd.x*30.; float q=fract(sd.w*37.);
      vec3 B=vec3(40.,14.,36.), go=kind<.5?vec3(.35,.1,.12):kind<1.5?vec3(.9,.28,.3):vec3(1.,-.5,.35); vec3 s=sd.xyz*B+go*t*(.6+q); s.x+=sin(t*.5+sd.z*40.)*.9; s.y+=sin(t*.37+sd.x*50.)*.5;
      s.xz+=vec2(1.,.22)*drift*(.35+.65*q);
      float height=mod(s.y,B.y)-1.;
      vec3 w=mod(s-c,B)-B*.5+c; w.y=height+c.y-5.;
      vec3 e=1.-smoothstep(B*.4,B*.5,abs(w-c));
      float in_=e.x*e.z*smoothstep(-1.,.6,height)*(1.-smoothstep(9.,13.,height))*smoothstep(4.,10.,distance(w,cameraPosition));
      float a=t*(.7+q)+s0; vec3 p; vec4 v;
      if(kind<.5){ v=viewMatrix*vec4(w,1.); v.xy+=position.xy*(.03+.045*q)*in_; glow=(.45+.55*sin(t*(.8+q)+s0))*in_; }
      else { p=position*(kind<1.5?vec3(.07+.07*q,.05+.04*q,0.):vec3(.085,.06,0.))*in_; p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz; p.xy=mat2(cos(a*.7),-sin(a*.7),sin(a*.7),cos(a*.7))*p.xy; v=viewMatrix*vec4(w+p,1.); glow=smoothstep(.55,1.,sin(t*(.9+q*1.4)+s0*3.)); }
      gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 u; varying float kind,glow,s0; uniform vec3 a,b; void main(){ float r=length(u); vec4 o;
      if(kind<.5){ float k=smoothstep(1.,.1,r); o=vec4(vec3(1.7,1.02,.38)*k,k*glow*.85); }
      else if(kind<1.5){ float edge=.62+.3*sin(atan(u.y,u.x)*3.+s0); if(r>edge) discard; o=vec4(mix(vec3(.02,.018,.02),vec3(2.2,.62,.1),glow*smoothstep(edge,.0,r)),.92); }
      else { if(r>1.) discard; o=vec4(mix(a,b,fract(s0)),.95); }
      gl_FragColor=o;
      #include <colorspace_fragment>
    }`,
  });

// Built at once, or, with slowly, by whoever walks through `work` a piece at a time. show() puts it into the scene.
class Ground {
  constructor(scene, lay, palName, rich = true, slowly = false, progress) {
    this.rich = rich;
    this.scene = scene;
    this.lay = lay;
    this.pal = lay.view?.lightFor?.(PALETTES[palName]) ?? PALETTES[palName];
    if (lay.visit) this.reflection = reflection;
    this.g = new T.Group();
    this.solids = [];
    this.anim = [];
    this.R = rng(lay.seed + 7);
    this.lock = null;
    this.mat = pbr({}, 'metal');
    this.glow = glowMat(1.55);
    this.ground = landMat(this.pal);
    this.tone = [new T.Color(this.pal.grass[0]), new T.Color(this.pal.grass[1])];
    this.time = { value: 0 };
    this.breeze = { value: 0 };
    this.lamps = []; // whatever burns: [x, y, z, strength, height of the floor]
    this.glints = []; // the same, for those too small to be given a real lamp: only a pool on the floor
    this.halos = []; // [x, y, z, size, colour]: soft light round a flame
    this.smokes = [];
    this.aoP = [];
    this.aoC = [];
    this.work = this.raise(progress);
    if (!slowly) while (!this.work.next().done);
  }
  *raise(progress) {
    const { P, B } = this.lay;
    // Count finished construction stages, independent of the number of frame breaks.
    let done = 0;
    const stage = (next) => progress?.(done++, P.length + 7, next);
    stage('Painting the sky');
    this.sky();
    // A plan with its own built setting replaces the scenery generator
    // only for this Explore visit. The campaign keeps the original set.
    const set = this.setting = this.lay.planned && this.lay.visit
      ? hallOf(this.lay).setting(this, seeThrough, thin)
      : settings.get(this.pal.style)?.(this);
    if (!set?.ocean && !this.lay.visit) this.clouds();
    yield;
    for (let i = 0; i < P.length; i++) {
      stage('Raising island ' + (i + 1) + ' of ' + P.length);
      if (set) {
        set.island(P[i], i);
        yield;
      } else yield* this.island(P[i], i);
    }
    stage('Building bridges');
    for (const b of B) if (!b.joined) {
      if (set) set.bridge(b);
      else this.bridge(b);
    }
    this.night?.flush();
    yield;
    if (!set?.ocean && !this.lay.visit) this.g.add(collar(this.pal, this.time, rng(this.lay.seed + 31), P, this.rich));
    stage('Drawing the horizon');
    if (set) set.horizon();
    else this.distant();
    yield;
    stage(set ? 'Setting the landmarks' : 'Growing the gardens');
    if (set) {
      this.falls = [];
      this.lawns = [];
      // Read the walker's current view position even on the first frame
      // after jumping between two stages.
      this.push = hero;
      yield;
    } else yield* this.foliage();
    stage('Lighting the lamps');
    this.contact();
    this.air();
    this.fires?.();
    this.haze?.();
    const lit = [...this.lamps, ...this.glints];
    // in broad daylight a fire lights very little
    if (this.pal.bright) for (const l of this.lamps) (l[3] *= 0.3), (l[4] ??= 0), (l[5] ??= 0xffdcae);
    if (lit.length) this.g.add(pools(lit, this.time));
    yield;
    stage('Assembling the scenery');
    yield* thrift(this.g, set?.shadowBudget?.least, set?.shadowBudget?.cell);
    yield* parcels(this.g, [propMat(), this.ground]);
    if (!set) this.detail = sceneryDetail(this.g);
    stage('Bringing the ship to dock');
    this.ship = galleon(this.glow);
    yield* thrift(this.ship);
    this.g.add(this.ship);
    this.dockShip();
    stage();
  }
  show() {
    this.scene.fog = this.fog;
    this.scene.add(this.g);
  }
  dispose() {
    this.setting?.dispose();
    this.night?.dispose();
    this.courtSurface?.map.dispose();
    this.courtSurface?.dispose();
    this.dome.free();
    disposeTree(this.g);
  }
  dockShip() {
    const p = this.lay.P[0];
    this.shipAt = this.lay.view?.berth ?? [p.x + p.r + 5.2, 1.2, p.z + 1.5, 0];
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
      L.keep?.(o, pad); // a hall leaves things standing inside the ring
    } else if (L.keep) L.keep(o, pad); // the floor of a drawn plan
    else clampToLand(L, o, pad);
    const x = o.x, z = o.z, near = solids && this.rocksBy(x, z, pad);
    if (near)
      for (let i = 0; i < near.length; i++) {
        const s = near[i],
          dx = o.x - s.x,
          dz = o.z - s.z,
          m = s.r + pad * 0.8,
          d2 = dx * dx + dz * dz;
        if (d2 < m * m && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          o.x = s.x + (dx / d) * m;
          o.z = s.z + (dz / d) * m;
        }
      }
    // A pillar beside a railing may push the body out over the edge.
    // Reapply the floor limit only after actual contact.
    if (o.x !== x || o.z !== z) return this.clampPos(o, pad, false);
    return o;
  }
  // the solids that could touch a body of this size here; undefined when there are none. Sorted into squares of six,
  // and sorted again when one is added or taken away
  rocksBy(x, z, pad) {
    const L = this.solids;
    if (pad > 2) return L;
    if (this.rockN !== L.length || this.rockL !== L[L.length - 1]) {
      this.rockN = L.length;
      this.rockL = L[L.length - 1];
      this.rocks = new Map();
      for (const s of L) {
        const m = s.r + 2; // widest body, and a little for being pushed by its neighbour
        for (let i = Math.floor((s.x - m) / 6); i <= Math.floor((s.x + m) / 6); i++)
          for (let j = Math.floor((s.z - m) / 6); j <= Math.floor((s.z + m) / 6); j++) {
            const k = i * 1000 + j,
              c = this.rocks.get(k);
            if (c) c.push(s);
            else this.rocks.set(k, [s]);
          }
      }
    }
    return this.rocks.get(Math.floor(x / 6) * 1000 + Math.floor(z / 6));
  }
  platformAt(x, z) {
    return this.lay.room ? this.lay.room(x, z) : floorAt(this.lay.P, x, z);
  }

  /* ---------- sky ---------- */
  sky() {
    this.fog = new T.Fog(this.pal.fog, this.pal.mist ?? 48, this.pal.bright ? 215.9 : this.pal.lofty ? (this.pal.drowned ? 215.886 : 215.88) : this.pal.style ? (this.pal.still ? 215.84 : this.pal.thin ? 215.8 : this.pal.violet ? 215.75 : this.pal.clear ? 215.6 : 215.5) : 215); // the fraction: see cloudShade and the fog in gfx.js
    if (this.pal.bright) this.fog.color.multiplyScalar(GAIN);
    this.g.add((this.dome = skyDome(this.pal, this.time, this.rich)));
  }
  clouds() {
    const B = (this.bounds = { x0: 0, x1: 0, z0: 0, z1: 0 });
    for (const p of this.lay.P) {
      B.x0 = Math.min(B.x0, p.x);
      B.x1 = Math.max(B.x1, p.x);
      B.z0 = Math.min(B.z0, p.z);
      B.z1 = Math.max(B.z1, p.z);
    }
    this.g.add(cloudSea(this.pal, this.time, this.lay.P, this.rich));
    if (this.pal.style && !this.pal.bright) return void this.g.add(...storm(this.pal, this.time, this.R, this.lay.P, this.rich, this.lay.view?.outerClouds));
    this.g.add(cumulus(this.pal, this.time, this.R, B, this.lay.P, this.rich));
  }

  /* ---------- islands ---------- */
  // the colour of the turf anywhere in the world, shared by the ground and what grows on it
  turf(c, x, z) {
    const n = noise(x * 0.3, z * 0.3) * 0.7 + noise(x * 1.1, z * 1.1) * 0.3;
    return c.copy(this.tone[0]).lerp(this.tone[1], clamp((n - 0.24) * 1.9, 0, 1));
  }
  roadsOf(idx) {
    const L = this.lay,
      p = L.P[idx];
    return L.B.filter((b) => b.a === idx || b.b === idx).map((b) => {
      const { x, z } = exitDirection(L.P, b, idx);
      return [x, z, b.w + 0.28, rim(p)];
    });
  }
  // 1 on a path, fading to 0 beside it
  path(roads, x, z, wob = 0) {
    let w = 1 - smooth(2, 2.9, Math.hypot(x, z) + wob);
    for (const d of roads) {
      const t = Math.max(0, x * d[0] + z * d[1]);
      w = Math.max(w, 1 - smooth(1.15, 2.05, Math.hypot(x - d[0] * t, z - d[1] * t) + wob));
    }
    return w;
  }
  *island(p, idx) {
    const R = this.R,
      pal = this.pal,
      seg = 72,
      rings = p.boss ? 20 : 15,
      ns = idx * 17.3;
    const edge = (a) => (p.hull ? reachAt(p, Math.sin(a), Math.cos(a)) : p.r) + 0.55 + noise(Math.cos(a) * 2 + ns, Math.sin(a) * 2 + ns) * 1.5;
    const roads = this.roadsOf(idx),
      marble = p.boss || p.kind === 'ruins' || p.kind === 'dock',
      plaza = !marble ? 0 : p.r * (p.boss ? 0.95 : p.kind === 'dock' ? 0.63 : 0.71),
      L = new Land(),
      pos = [],
      col = [],
      k = [],
      ind = [],
      c = new T.Color(),
      earth = new T.Color(pal.path).lerp(this.tone[0], 0.62),
      stone = new T.Color(pal.rock[1]).lerp(this.tone[0], 0.25);
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= seg; i++) {
        const a = ((i % seg) / seg) * TAU,
          f = 1 - (1 - j / rings) ** 1.25,
          r = edge(a) * f,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        pos.push(x, j === rings ? -0.26 : 0, z);
        this.turf(c, x + p.x, z + p.z);
        const w = this.path(roads, x, z, (noise(x + ns, z) - 0.5) * 0.7);
        c.lerp(earth, w);
        if (r < plaza) c.copy(stone);
        // the rim catches the sun
        if (j >= rings - 1) c.lerp(this.tone[1], 0.35);
        col.push(c.r, c.g, c.b);
        k.push(r < plaza ? 1 : w, TURF, 0);
      }
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < seg; i++) {
        const a = j * (seg + 1) + i,
          b = a + seg + 1;
        ind.push(a, b, a + 1, a + 1, b, b + 1);
      }
    L.grid(pos, col, k, ind);
    for (let i = 0; i < L.nor.length; i++) L.nor[i] = i % 3 === 1 ? 1 : 0;
    const slab = new T.Color(pal.path),
      worn = new T.Color(pal.rock[1]);
    if (!p.boss)
      p.flags = paving(
        L,
        R,
        p.r + 0.4,
        (x, z) => {
          const l = Math.hypot(x, z);
          return l < plaza + 0.35 || l > p.r - 0.1 ? 0 : this.path(roads, x, z, (noise(x * 0.8 + ns, z * 0.8) - 0.5) * 0.9);
        },
        (q, x, z, w) => {
          q.copy(slab).lerp(worn, noise(x * 0.7, z * 0.7 + ns) * 0.7);
          q.lerp(this.turf(c, x + p.x, z + p.z), 0.12 + (1 - w) * 0.4);
        },
      );
    const top = new T.Color(pal.rock[1]),
      low = new T.Color(pal.rock[0]),
      moss = this.tone[0].clone().lerp(this.tone[1], 0.5),
      { on, shelves } = cliff(L, { edge, ns, depth: 0.75 + p.r / 30, seg, grass: moss, r0: low, r1: top });
    hangings(L, R, edge, on, pal, p.r / 13);
    p.shelves = shelves;
    for (let i = 0; i < 9; i++) {
      const a = R() < 0.6 ? R(-1.5, 1.5) : R(TAU),
        d = edge(a) * R(0.75, 1.2),
        y = d > p.r ? R(-9, -4) : R(-14, -10);
      L.boulder(Math.sin(a) * d, y, Math.cos(a) * d, R(0.35, 1.2), R, top, low, moss);
    }
    const m = new T.Mesh(L.build(), this.ground);
    m.position.set(p.x, 0, p.z);
    m.receiveShadow = true;
    m.renderOrder = 3; // after all that stands on it, so ground nobody can see is never painted
    this.g.add(m);
    yield;
    if (marble) this.floor(p, R);
    this.dress(p, idx, edge, roads);
    yield;
  }
  /* ---------- contact shade and air ---------- */
  ao(x, z, r, a = 0.5) {
    const n = 14,
      P = this.aoP,
      C = this.aoC,
      S = this.pal.shade || [0.09, 0.03, 0.22];
    for (let i = 0; i < n; i++) {
      const b = (i / n) * TAU,
        c = ((i + 1) / n) * TAU;
      P.push(x, 0.034, z, x + Math.sin(b) * r, 0.034, z + Math.cos(b) * r, x + Math.sin(c) * r, 0.034, z + Math.cos(c) * r);
      C.push(...S, a, ...S, 0, ...S, 0);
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
      embers = pal.style && !pal.bright && !pal.mote,
      N = pal.still ? 0 : this.setting ? (this.rich ? 48 : 27) : this.rich ? (embers ? 260 : 150) : embers ? 120 : 70,
      g = new T.InstancedBufferGeometry(),
      q = embers || pal.mote ? new T.PlaneGeometry(1, 1) : petalGeo();
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    const sd = new Float32Array(N * 4);
    for (let i = 0; i < sd.length; i++) sd[i] = R();
    g.setAttribute('sd', new T.InstancedBufferAttribute(sd, 4));
    g.instanceCount = N;
    const u = (this.petal = {
      t: { value: 0 },
      drift: { value: 0 },
      c: { value: new T.Vector3() },
      a: { value: new T.Color(pal.leaf[0]) },
      b: { value: new T.Color(pal.leaf[1]) },
    });
    const m = new T.Mesh(
      g,
      embers
        ? ashMat(u)
        : new T.ShaderMaterial({
            uniforms: u,
            side: T.DoubleSide,
            // by night they are fireflies: a soft light with a small bright heart, going out and coming on again
            ...(pal.mote && { defines: { MOTE: 1 }, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
            vertexShader: `attribute vec4 sd; uniform float t,drift; uniform vec3 c; varying float k,l; varying vec2 q; void main(){ vec3 B=vec3(40.,15.,36.); k=sd.w;
              #ifdef MOTE
                vec3 s=sd.xyz*B+vec3(t*.35,-t*.1,t*.2)*(.5+sd.w); s.x+=sin(t*.6+sd.w*40.)*1.3; s.y+=sin(t*.43+sd.x*50.)*.8; s.z+=cos(t*.5+sd.y*30.)*1.1;
              #else
                vec3 s=sd.xyz*B+vec3(t*(1.6+sd.w),-t*(.55+sd.w*.5),t*(.5+sd.w*.4)); s.x+=sin(t*.9+sd.w*40.)*.8;
              #endif
              s.xz+=vec2(1.,.22)*drift*(.4+sd.w*.6);
              vec3 w=mod(s-c,B)-B*.5+c; w.y=mod(s.y,B.y)-1.5; vec3 e=smoothstep(B*.5,B*.42,abs(w-c)); float near=smoothstep(4.,11.,distance(w,cameraPosition)), in_=min(e.x,e.z)*near;
              #ifdef MOTE
                q=position.xy*2.; l=in_*smoothstep(-.3,.7,sin(t*(.7+sd.x)+sd.z*40.))*smoothstep(-1.4,0.,w.y); vec4 v=viewMatrix*vec4(w,1.); v.xy+=position.xy*(.34+.3*sd.z); gl_Position=projectionMatrix*v;
              #else
                float a=t*(1.5+sd.w*2.)+sd.x*30.; vec3 p=position, n=vec3(0.,0.,1.); mat2 A=mat2(cos(a),-sin(a),sin(a),cos(a)), C=mat2(cos(a*.7),-sin(a*.7),sin(a*.7),cos(a*.7)); p.yz=A*p.yz; p.xy=C*p.xy; n.yz=A*n.yz; n.xy=C*n.xy;
                // full light when it lies flat to the sky, and some of it comes through when it does not
                l=.8+.32*abs(n.y); q=vec2(0.); gl_Position=projectionMatrix*viewMatrix*vec4(w+p*in_*(1.+sd.z*.7),1.);
              #endif
            }`,
            fragmentShader: `varying float k,l; varying vec2 q; uniform vec3 a,b; void main(){
              #ifdef MOTE
                float r=max(0.,1.-dot(q,q)); gl_FragColor=vec4(mix(a,b,k)*l*(r*r*.3+smoothstep(.9,.97,r)*1.1),1.);
              #else
                gl_FragColor=vec4(mix(a,b,k)*l,1.);
              #endif
              #include <colorspace_fragment>
            }`,
          }),
    );
    m.frustumCulled = false;
    this.g.add(m);
    if (pal.mote) {
      u.a.value.set(pal.mote[0]).multiplyScalar(2);
      u.b.value.set(pal.mote[1]).multiplyScalar(2);
    }
    this.anim.push((t) => {
      u.t.value = t;
    });
    // slanted shafts of sun, and the far islands' waterfalls
    const L = [],
      D = pal.light.dir,
      h = 15;
    for (const p of this.lay.P)
      for (let i = 0; i < (p.boss ? 5 : 3); i++) {
        const a = R(TAU),
          d = R(0.35, 0.85) * p.r,
          x = p.x + Math.sin(a) * d,
          z = p.z + Math.cos(a) * d,
          w = R(0.9, 2.1);
        if (pal.milky || pal.still) continue; // the moon is too weak for them, and no sun gets through a storm
        const y = this.lay.ground ? p.y : 0;
        L.push([x, y, z, w, x + (pal.style ? D[0] / D[1] : -0.53) * h, y + h, z + (pal.style ? D[2] / D[1] : 0.28) * h, R(0.13, 0.25) * (pal.orb.moon ? 0.7 : pal.stars ? 0.4 : pal.bright ? 1.25 : 1)]);
      }
    for (const [x, y, z, w] of this.falls) L.push([x, SEA, z + w * 0.8, w / 2, x, y, z, -1]);
    // a phone draws every other shaft: they are wide, and each is paid for by the pixel
    if (L.length) this.g.add(shafts(this.rich ? L : L.filter((q, i) => q[7] < 0 || i % 2), new T.Color(pal.bright ? 0xffdca6 : pal.sun), this.time, this.push));
  }
  distant() {
    // islands nobody has a bridge to, out in the haze: some higher, some half sunk in the cloud
    const R = this.R,
      L = new Land(),
      S = new Geo(),
      B = this.bounds,
      pal = this.pal,
      r0 = new T.Color(pal.rock[0]),
      r1 = new T.Color(pal.rock[1]),
      g = this.tone[0].clone().lerp(this.tone[1], 0.6),
      moss = g.clone().lerp(r1, 0.7),
      lamp = new T.Color(0xffd890).multiplyScalar(1.6),
      ahead = this.lay.P[0],
      put = [];
    // two placed by eye for the opening view, the rest wherever there is room
    const spots = [
      [ahead.x + 14, 4, ahead.z - 92, 9],
      [ahead.x + 52, 13, ahead.z - 104, 6],
    ];
    for (let i = 0; i < 16; i++) {
      const a = R(TAU),
        d = R(38, 110);
      // ruins close by, a little below the terraces, where the camera can find them
      if (pal.style && i < 12) {
        const p = this.lay.P[i % this.lay.P.length],
          s = R(2.8, 4.6),
          b = R(-2.3, 2.3) + Math.PI,
          e = (p.bound ?? p.r) + s + R(6.5, 13);
        spots.push([p.x + Math.sin(b) * e, R(-11, -4), p.z + Math.cos(b) * e, s]);
      }
      spots.push([(B.x0 + B.x1) / 2 + Math.sin(a) * d, R(-19, 7), (B.z0 + B.z1) / 2 + Math.cos(a) * d * 1.3, R(3.5, 8)]);
    }
    this.falls = [];
    for (const [x, y, z, s] of spots) {
      if (put.length > (pal.style ? 17 : 10)) break;
      const near = pal.style && s < 4.7 && y < -3;
      if (near && this.lay.P.some((p) => (p.boss || p === ahead) && x > p.x && Math.abs(z - p.z) < 17)) continue; // the ship's own water
      // The tower of candles and its two long arms have the sky behind the court to themselves.
      // None hangs beside the walk either, where the arcades stand against the clouds.
      if (this.lay.realm === 'lamps' && y > -9) continue;
      if (this.lay.realm === 'lamps' && this.lay.P.some(p => p.boss && Math.abs(x - p.x) < 44 && z < p.z && z > p.z - 80)) continue;
      // nothing drifts between the opening view and the dock
      if (y > -10 && z > ahead.z - 6 && z < ahead.z + 60 && Math.abs(x - ahead.x) < 45) continue;
      if (this.lay.P.some((p) => Math.hypot(p.x - x, p.z - z) < (p.bound ?? p.r) + s + (near ? 6 : 11)) || put.some((q) => Math.hypot(q[0] - x, q[1] - z) < (near ? 11 : 20))) continue;
      const i = put.push([x, z]),
        ns = i * 9.1,
        edge = (a) => 11 * (0.8 + noise(Math.cos(a) * 1.6 + ns, Math.sin(a) * 1.6) * 0.45),
        k = s / 11,
        n = pal.style ? 30 : 22,
        pos = [x, y + 0.5 * k, z],
        col = [g.r * 1.1, g.g * 1.1, g.b * 1.1],
        kk = [0, TURF, 0],
        ind = [];
      for (let q = 0; q < n; q++) {
        const a = (q / n) * TAU;
        pos.push(x + Math.sin(a) * edge(a) * k, y - 0.26 * k, z + Math.cos(a) * edge(a) * k);
        col.push(g.r, g.g, g.b);
        kk.push(0, TURF, 0);
        ind.push(0, q + 1, ((q + 1) % n) + 1);
      }
      L.grid(pos, col, kk, ind);
      // bare crags with a little moss, and long roots of stone
      cliff(L, { edge, ns, depth: pal.bright ? 1.7 : 1.1, seg: n, skip: pal.style ? 1 : 2, at: [x, y, z], scale: k, grass: pal.style ? moss : g, r0, r1 });
      const tall = pal.style || i === 1 || i % 3 === 0;
      for (let q = 0; q < (pal.style ? 3 : 6); q++) {
        const a = R(TAU),
          d = R(0.45, 0.8) * s,
          h = s * R(0.13, 0.24);
        // a tree this far away is a handful of tufts
        for (let f = 0; f < (pal.style ? 18 : 1); f++) {
          const w = pal.style ? h * R(0.2, 0.38) : h,
            u = pal.style ? h * 0.75 : 0;
          S.add(ico(1, pal.style ? 0 : 1), pal.style ? (pal.tufts ?? (near ? [0x1c2418, 0x4a5236] : [0x57343e, 0x96646e])) : pal.leaf, {
            p: [x + Math.sin(a) * d + (u && R(-u, u)), y + h * 0.7 + (u && R(0, u)), z + Math.cos(a) * d + (u && R(-u, u))],
            s: [w, w * 0.8, w],
          });
        }
      }
      if (tall) {
        const q = new Geo();
        if (pal.style) folly(q, R, pal.ruins);
        else pagoda(q, new Geo());
        S.merge(q, at(x, y + s * 0.03, z, R(3), s * 0.17));
        for (let j = 0; j < (pal.style ? 0 : 3); j++) {
          const h = y + s * (0.24 + j * 0.36),
            o = s * 0.27 * (1 - j * 0.2),
            e = s * 0.035;
          L.tri([x - e, h - e * 2, z + o], [x + e, h - e * 2, z + o], [x, h + e * 2, z + o], lamp, GLOW);
        }
      }
      if (i % 2 && !pal.style) {
        const a = R(-0.7, 0.7);
        this.falls.push([x + Math.sin(a) * edge(a) * k, y - 0.2 * k, z + Math.cos(a) * edge(a) * k + 0.1, s * 0.22]);
      }
    }
    // On a clear night they are shapes in the haze, no brighter than the sky.
    if (pal.milky) for (const list of [L.col, S.col]) for (let i = 0; i < list.length; i += 3)
      [.052, .068, .108].forEach((v, k) => { list[i + k] += (v * .5 - list[i + k]) * .8; });
    // trees and towers join the same mesh as the rock
    const b = L.pos.length / 3;
    for (let i = 0; i < S.pos.length; i++) {
      L.pos.push(S.pos[i]);
      L.nor.push(S.nor[i]);
      L.col.push(S.col[i]);
      if (i % 3 === 0) {
        L.k.push(0, PLAIN, 0);
        L.ind.push(b + i / 3);
      }
    }
    const m = new T.Mesh(L.build(), this.ground);
    m.renderOrder = 3;
    this.g.add(m);
  }
  update(t, dt, cam, ambience, steady = false) {
    this.time.value = wind.value = t;
    this.night?.update(t, cam, steady);
    this.breeze.value = ambience?.breeze ?? 0;
    this.petal.drift.value = ambience?.drift ?? 0;
    for (const f of this.anim) f(t, steady);
    // far lawns grow thinner; nobody can tell
    for (const l of this.lawns) {
      const d = Math.hypot(cam.position.x - l.p.x, cam.position.z - 14 - l.p.z) - (l.p.bound ?? l.p.r);
      l.m.count = Math.round(l.n * clamp(1.15 - d / 32, 0.3, 1));
    }
    this.fog.near = t % 1000;
    const s = this.ship,
      a = this.shipAt;
    if (a) {
      const k = 1 - Math.exp(-1.1 * dt);
      s.position.x += (a[0] - s.position.x) * k;
      s.position.z += (a[2] - s.position.z) * k;
      s.position.y += (a[1] + Math.sin(t * 0.8) * 0.22 - s.position.y) * k;
    }
    s.rotation.z = Math.sin(t * 0.6) * 0.018 - 0.014 * this.breeze.value;
  }
}

export class World extends Halcyon(Scenery(Ground)) {
  // One lawn and one lot of flowers to an island, so those out of view cost nothing.
  *foliage() {
    const R = this.R,
      tuft = tuftGeo(),
      M = new T.Matrix4(),
      v = new T.Vector3(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      S = new T.Vector3(),
      c = new T.Color(),
      push = (this.push = { value: new T.Vector3(0, 0, 99) }),
      grass = plantMat(push, '.55', this.breeze, !!this.pal.style);
    const flowers = flowerGeo(),
      petals = plantMat(push, '.1', this.breeze);
    // a bed belongs to the island it lies on
    const beds = this.lay.P.map(() => []);
    for (const b of this.beds || []) {
      let k = 0,
        best = Infinity;
      this.lay.P.forEach((p, i) => {
        const d = Math.hypot(p.x - b[0], p.z - b[1]) - (p.bound ?? p.r);
        if (d < best) [best, k] = [d, i];
      });
      beds[k].push(b);
    }
    const bloom = (L) => {
      if (!L.length) return;
      const fl = new T.InstancedMesh(flowers, petals, L.length);
      L.forEach(([x, z, h, y], i) => {
        const s = R(0.75, 1.3) * (this.pal.style ? 0.5 : 1);
        M.compose(v.set(x, y, z), q.setFromEuler(e.set(0, R(-0.7, 0.7), 0)), S.set(s, s * R(0.8, 1.1), s));
        fl.setMatrixAt(i, M);
        fl.setColorAt(i, c.set(h).multiplyScalar(R(0.88, 1.05)));
      });
      fl.receiveShadow = true;
      fl.computeBoundingSphere();
      this.g.add(fl);
    };
    this.lawns = [];
    const lawns = this.lay.P.map((p, i) => ({
      p,
      i,
      ns: i * 17.3,
      roads: this.roadsOf(i),
      // laid stone from edge to edge, or a plaza in the middle of the grass
      plaza: p.paved ? 99 : p.kind === 'ruins' ? p.r * 0.76 : p.kind === 'dock' ? p.r * 0.67 : 0,
    })).filter((l) => !l.p.boss);
    const room = ({ p, roads, plaza }, x, z) => {
      const l = Math.hypot(x, z);
      if (l < plaza) return 0;
      return (1 - smooth(0.02, 0.75, this.path(roads, x, z))) * (this.onRoad(roads, x, z, 2.2) && l > p.r - 0.8 ? 0 : 1);
    };
    for (const l of lawns) {
      const { p, ns } = l,
        blooms = beds[l.i],
        area = p.paved ? 0 : Math.PI * (p.r * p.r - l.plaza * l.plaza),
        fine = this.pal.style, // kept short, and off the marble
        mown = fine ? 0.36 : 1,
        low = p.lawns || [],
        n = Math.round(area * (this.rich ? 8.5 : 6.6)),
        ledge = p.shelves,
        m = new T.InstancedMesh(tuft, grass, n + ledge.length + low.length);
      let k = 0;
      for (let g = 0; k < n && g < n * 3; g++) {
        const a = R(TAU),
          rim = p.hull ? reachAt(p, Math.sin(a), Math.cos(a)) - 0.12 :
            p.r + 0.4 + noise(Math.cos(a) * 2 + ns, Math.sin(a) * 2 + ns) * 1.5,
          d = g % 9 === 0 ? rim - R(0.02, 0.4) : Math.sqrt(R()) * rim,
          x = Math.sin(a) * d,
          z = Math.cos(a) * d,
          w = room(l, x, z),
          wx = p.x + x,
          wz = p.z + z,
          deep = noise(wx * 0.23 + 40, wz * 0.23);
        // meadows are patchy: deep drifts, and lawns worn short
        if (w < (fine ? 0.9 : 0.25) || R() > w * (0.35 + deep * 1.1)) continue;
        const s = R(0.75, 1.15) * (0.55 + deep * 0.75) * (0.6 + w * 0.4),
          lean = smooth(1.1, 0, rim - d) * 0.75;
        e.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean);
        q.setFromEuler(e);
        M.makeRotationY(R(TAU));
        M.premultiply(new T.Matrix4().compose(v.set(x, -lean * 0.12, z), q, S.set(s * 1.25, s * mown, s * 1.25)));
        m.setMatrixAt(k, M);
        this.turf(c, wx, wz);
        m.setColorAt(k++, c.multiplyScalar(R(0.96, 1.1)));
      }
      for (const [a, x, y, z] of ledge) {
        const s = R(0.7, 1.25),
          u = 1 - R(0.02, 0.08);
        e.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35);
        M.compose(v.set(x * u, y, z * u), q.setFromEuler(e), S.set(s * 1.4, s, s * 1.4));
        m.setMatrixAt(k, M);
        m.setColorAt(k++, this.turf(c, p.x + x, p.z + z));
      }
      for (const [x, y, z] of low) {
        const s = R(0.6, 1.05);
        M.compose(v.set(x, y, z), q.setFromEuler(e.set(0, R(TAU), 0)), S.set(s * 1.3, s * mown, s * 1.3));
        m.setMatrixAt(k, M);
        m.setColorAt(k++, this.turf(c, p.x + x, p.z + z).multiplyScalar(R(0.96, 1.1)));
      }
      // in quarters or so, since it is seldom all in view. Each keeps the order in which its tufts were sown
      const T4 = m.instanceMatrix.array,
        at = (o) => Float32Array.from({ length: k }, (_, i) => T4[i * 16 + o]);
      for (const ids of lots(k, at(12), at(14), 700, 90, 9)) {
        const q = new T.InstancedMesh(tuft, grass, ids.length);
        q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(ids.length * 3), 3);
        ids.forEach((id, i) => {
          for (let e = 0; e < 16; e++) q.instanceMatrix.array[i * 16 + e] = T4[id * 16 + e];
          for (let e = 0; e < 3; e++) q.instanceColor.array[i * 3 + e] = m.instanceColor.array[id * 3 + e];
        });
        q.position.set(p.x, 0, p.z);
        q.receiveShadow = true;
        q.computeBoundingSphere();
        fix(q);
        this.lawns.push({ p, n: ids.length, m: q });
        this.g.add(q);
      }
      yield;
      // flowers come up in drifts of one colour
      const hues = fine ? [0xffffff, 0xfff0c0, 0xf0c94e, 0xffffff] : [this.pal.leaf[1], 0xffffff, this.pal.leaf[0], 0xffd873];
      for (let i = 0, f = Math.round(area / (fine ? 20 : 14)); i < f; i++) {
        const a = R(TAU),
          d = Math.sqrt(R()) * (p.hull ? reachAt(p, Math.sin(a), Math.cos(a)) : p.r),
          hue = R.pick(hues),
          m = 5 + R(12),
          sp = R(0.5, 1.5) * (fine ? 1.5 : 1);
        for (let j = 0; j < m; j++) {
          const b = R(TAU),
            u = Math.sqrt(R()) * sp,
            x = Math.sin(a) * d + Math.sin(b) * u,
            z = Math.cos(a) * d + Math.cos(b) * u * 0.7;
          if ((p.hull ? reachAt(p, x, z) > 1.01 : Math.hypot(x, z) < p.r + 0.3) && room(l, x, z) > 0.55)
            blooms.push([p.x + x, p.z + z, hue, 0]);
        }
      }
    }
    for (const L of beds) bloom(L);
  }
}
export { chestMesh };
