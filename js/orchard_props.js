// Freestanding pieces are shared by local enemies, offerings and the hunt.
// Painted props share their materials. Fallback shapes only share geometry.
import { T, DAY, Geo, sph, tor, cone, cyl, ico, box, pbr } from './gfx.js';
import { BITE, HOOK, REACH } from './orchard.js';
import { propHere, prop } from './realmprops.js';

const { sin, cos, PI } = Math;
export const HONEY = 0xffcf51, BLOOM = 0xff89aa, LEAF = 0x8ee5aa;
const bark = [0x3f1b33, 0x9c4b49], brass = [0xa8621b, 0xffef99], petal = [0xd33771, 0xfff8ed];
const cache = new Map();
export function sculpture(key, build) {
  if (!cache.has(key)) {
    const g = new Geo();
    build(g);
    const geometry = g.build();
    geometry.userData.keep = true;
    cache.set(key, geometry);
  }
  return new T.Mesh(cache.get(key), pbr());
}

const PEARS = { honey: 'pearGold', frost: 'pearFrost', thorn: 'pearThorn' };
export function pear(skin = 'honey') {
  if (propHere(PEARS[skin])) return prop(PEARS[skin]).children[0];
  const colours = { honey: [0xc23423, 0xffe567], thorn: [0x671739, 0xff5887], frost: [0x245884, 0xbcf6ff] };
  return sculpture('pear-' + skin, (g) => {
    g.add(sph(0.51), colours[skin], { p: [0, 0.5, 0], s: [1, 1.02, 1] })
      .add(sph(0.34), colours[skin], { p: [0, 0.9, 0], s: [1, 1.25, 1] })
      .add(cyl(0.046, 0.064, 0.42, 7), bark, { p: [0.04, 1.39, 0], r: [0, 0, -0.37] })
      .add(tor(0.498, 0.032, 16), brass, { p: [0, 0.42, 0], r: [PI / 2, 0, 0] });
    for (const d of [-1, 1]) {
      g.add(ico(0.22), [0x194a4b, 0x9ee180], { p: [d * 0.28, 1.34, 0], s: [1.6, 0.36, 0.74], r: [0.5, 0, -d * 0.36] });
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 2 * PI / 7;
      g.add(ico(0.065, 0), brass, { p: [sin(a) * 0.48, 0.62, cos(a) * 0.48], s: [1, 2, 1] });
    }
  });
}

export function stake() {
  if (propHere('stake')) return prop('stake').children[0];
  return sculpture('stake', (g) => {
    g.add(cyl(0.09, 0.16, 1.65, 8), bark, { p: [0, 0.82, 0] });
    for (const y of [0.25, 1.28]) g.add(cyl(0.21, 0.23, 0.18, 9), brass, { p: [0, y, 0] });
    g.add(tor(0.37, 0.059), brass, { p: [0, 1.72, 0] })
      .add(ico(0.25, 0), [0xff9862, 0xffffb7], { p: [0, 1.72, 0], s: [0.78, 1.45, 0.78] });
  });
}

// One unit down +z. Scaling it to the warning length keeps the tips aligned.
export function bramble() {
  if (propHere('hedge')) return prop('hedge').children[0];
  return sculpture('thorns', (g) => {
    g.add(cyl(0.1, 0.1, 1, 6), bark, { p: [0, 0.46, 0.5], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 16; i++) {
      const z = (i + 0.5) / 16, s = i % 2 ? 1 : -1;
      for (const sign of [-1, 1]) {
        g.add(cyl(0.085, 0.115, 0.109, 6), bark, { p: [0, 0.54 + sign * 0.16, z], r: [PI / 2 + sign * s * 0.91, 0, 0], s: [1, 1, 0.08] });
      }
      g.add(cone(0.15, 1.04 + 0.29 * sin(i * 2.6)), [0x711332, 0xffbc75], { p: [s * 0.18, 0.73, z], s: [1, 1, 0.14], r: [0, 0, -s * 0.55] });
      if (i % 3 === 1) g.add(ico(0.24, 0), petal, { p: [0, 0.91, z], s: [1, 1.1, 0.13] });
    }
  });
}

export function groundBand(r, inner, colour, opacity = 0.86) {
  const mesh = new T.Mesh(new T.RingGeometry(inner, r, 56),
    new T.MeshBasicMaterial({ color: colour, transparent: true, depthWrite: false, opacity, side: T.DoubleSide, toneMapped: false }));
  // on white ground a thin band is drawn wider and in deeper ink, with a dark line down each side
  if (inner > r * 0.7) mesh.material.onBeforeCompile = (s) => {
    s.uniforms.day = DAY;
    s.uniforms.rim = { value: new T.Vector2(inner / r - (1 - inner / r) * 0.6, 1) };
    s.vertexShader = 'varying vec2 vRim; uniform float day; uniform vec2 rim;\n' + s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvRim=uv*2.-1.; if(day>.5&&length(vRim)<.999){ float k=rim.x/length(vRim); vRim*=k; transformed.xy*=k; }');
    s.fragmentShader = 'varying vec2 vRim; uniform float day; uniform vec2 rim;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      `if(day>.5){ float l=length(vRim), e=min(l-rim.x,rim.y-l)/(rim.y-rim.x); vec3 k=pow(outgoingLight,vec3(1.7))*.62; outgoingLight=mix(k*.16,k,smoothstep(.16,.26,e)); }
      #include <opaque_fragment>`);
  };
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.115;
  return mesh;
}

// A circular mouth and petals sliding inwards. Its outline is the bite radius.
export function mouth() {
  const group = new T.Group();
  if (propHere('biteTeeth')) {
    // The painted and fallback mouths share the same three moving parts.
    const [floor, teeth, petals] = ['biteFloor', 'biteTeeth', 'bitePetals'].map((k) => prop(k).children[0]);
    teeth.position.y = 0.09;
    return group.add(floor, teeth, petals);
  }
  group.add(groundBand(BITE, 0.02, 0x330d22, 0.88));
  group.add(sculpture('teeth', (g) => {
    for (let i = 0; i < 24; i++) {
      const a = i * PI / 12, d = BITE - 0.26;
      g.add(cone(0.24, 0.82), [0xae405a, 0xfff1bc], { p: [sin(a) * d, 0.28, cos(a) * d], r: [0, a, 0] });
    }
    g.add(tor(BITE - 0.15, 0.14), [0x981b49, 0xff605c], { p: [0, 0.16, 0], r: [PI / 2, 0, 0] });
  }));
  group.add(sculpture('petals', (g) => {
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4, d = BITE * (0.39 + (i % 4) * 0.07);
      g.add(ico(0.16, 0), petal, { p: [sin(a) * d, 0.24, cos(a) * d], s: [1, 0.32, 1.7], r: [0.3, a, 0.1] });
    }
  }));
  return group;
}


// Keep the damage edge still through impact. Fold the teeth and petals
// back into the floor before letting the gold lip drop beneath the stone.
export function poseBite(jaw, time, impact, height = 1) {
  const [, teeth, petals] = jaw.children;
  const close = Math.min(1, time / impact);
  const fall = Math.max(0, (time - impact) / (1 - impact));
  const lift = 1 - Math.min(1, fall / 0.8) ** 2;
  teeth.visible = petals.visible = lift > 0;
  teeth.scale.y = (0.14 + (height - 0.14) * close ** 4) * lift;
  petals.rotation.y = 1.8 * close;
  petals.scale.set(1.35 - close, lift, 1.35 - close);
  jaw.position.y = -0.2 * Math.max(0, (fall - 0.8) / 0.2);
}

// Gold cloche with a porcelain base. The same shape marks each destructible
// place setting, whether it is in the whole row or standing by itself.
export function cloche() {
  if (propHere('cloche')) return prop('cloche').children[0];
  return sculpture('cloche', (g) => {
    g.add(cyl(0.99, 0.77, 0.17, 24), [0xbda98e, 0xfff6de], { p: [0, 0.19, 0] })
      .add(tor(0.95, 0.056, 26), brass, { p: [0, 0.29, 0], r: [PI / 2, 0, 0] })
      .add(sph(0.78), [0x933512, 0xffffb5], { p: [0, 0.26, 0], s: [1, 1.12, 1] })
      .add(tor(0.76, 0.07, 24), brass, { p: [0, 0.48, 0], r: [PI / 2, 0, 0] })
      .add(tor(0.19, 0.075, 16), brass, { p: [0, 1.26, 0] });
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      g.add(ico(0.09), brass, { p: [sin(a) * 0.62, 0.79, cos(a) * 0.62], r: [0.61, a, 0], s: [0.7, 3.6, 0.76] });
    }
  });
}

// A section of rising floor with opposed banks of teeth. Each length uses
// a fixed number of instances of a one-seat mesh, not a new cached geometry.
export function placeSetting() {
  if (propHere('biteRow')) return prop('biteRow').children[0];
  return sculpture('setting', (g) => {
    for (const side of [-1, 1]) {
      g.add(box(0.38, 0.4, 1), [0x5a1025, 0xc33140], { p: [side * 2.87, 0.17, 0.5] })
        .add(box(0.09, 0.43, 1), brass, { p: [side * 3.04, 0.19, 0.5] });
      for (let i = 0; i < 4; i++) {
        g.add(cone(0.28, i % 2 ? 1.54 : 1.15, 6), [0x8c2633, 0xffefbc], {
          p: [side * 2.72, 0.82, (i + 0.5) / 4], s: [1, 1, 0.37], r: [0, 0, side * 0.3],
        });
      }
    }
    for (const a of [0.01, 0.99]) g.add(box(5.6, 0.08, 0.014), brass, { p: [0, 0.09, a] });
    g.add(box(5.65, 0.18, 1), [0x4b1129, 0x952036], { p: [0, -0.11, 0.5] });
  });
}

export function graftRing(g, e) {
  const m = new T.Group();
  m.add(groundBand(REACH, HOOK, 0xe12632, 0.34), groundBand(REACH, REACH - 0.105, 0xff6450), groundBand(HOOK, HOOK - 0.09, HONEY));
  return g.fx.add(m, e.w, (u) => {
    m.position.set(e.x, 0, e.z);
    m.children[0].material.opacity = 0.18 + u * 0.38;
  });
}
