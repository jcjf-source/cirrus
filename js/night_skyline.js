// What stands in the cloud round the Thousand Lamps: the tower of candles behind
// the court, and the old cloister on either side of the walk. All of it is out
// over open air. Nobody can reach it, and nothing here takes room from a fight.
import { T, TAU, rng } from './gfx.js';
import { NOISE } from './fxkit.js';
import { skylinePlan } from './night_plans.js';
import { blocksSight } from './realm_stone.js';
import { chain } from './halcyon.js';
import { Kit, propMat } from './props.js';

const { sin, cos, PI, hypot } = Math;
// Where the walk passes each model, and how large the tower is built.
const RUIN = 12, PIER = 8, TOWER = { scale: 2.25, foot: 4, away: 52, flank: 4.85 };

export function skyline(w, place) {
  if (w.hall) return; // js/lamp_halls.js puts up its own
  const { P } = w.lay, plan = skylinePlan(w.lay), iron = new Kit();
  for (const q of plan) {
    const { kind, x, z, face, side, p, at } = q, a = p.axis ?? 0;
    // The whole pier of a cloister is its north end, so that the wall comes down towards whoever walks up.
    if (kind === 'lampRuin') place(kind, x, z, face + (side < 0 ? PI : 0), 1, -RUIN);
    else {
      place(kind, x, z, face, 1, 0);
      const b = at(q.edge + 5.25, -6.2);
      place('lampButtress', b.x, b.z, face, 1, -PIER);
    }
    if (q.arm) {
      // A corona hangs inwards over the edge of the walk, too high up for
      // more than its lower ring to pass before the camera.
      const { root, hang, top } = q.arm;
      place('lampArm', root.x, root.z, face - PI / 2, 1, top);
      place('lampChandelier', hang.x, hang.z, face, 1.55, top);
    }
    if (kind === 'lampRuin') {
      // One hoist on the western wall, and one to each side down over the drop.
      if (side < 0) { const c = at(q.edge + 2.6, -4.5); place('lampCrane', c.x, c.z, 1.15 - a, .88, 15.45); }
      const c = at(q.edge + 9.5, 13);
      if (P.every(o => o === p || hypot(o.x - c.x, o.z - c.z) > o.r + 7)) place('lampCrane', c.x, c.z, (side > 0 ? .22 : PI - .22) - a, 1.1, -6.2);
      for (const t of [-9.3, 9.3]) { const s = at(q.edge + 2.6, t - 1); blocksSight(w, s.x, s.z, 1.7, 15); }
    } else {
      blocksSight(w, x, z, 2, 14);
      // Old chains hang slack from its arm to the next wall up the walk.
      const next = plan.find(o => o.kind === 'lampRuin' && o.side === side && hypot(o.x - x, o.z - z) < 21);
      if (next && q.arm) {
        const end = next.at(next.edge + 2.6, 8.6), low = next.at(next.edge + 2.6, 10), { hang, top } = q.arm;
        chain(iron, [hang.x, top + 3.1, hang.z], [end.x, 13.6, end.z], 4.4, .13);
        chain(iron, [hang.x, top + 2.9, hang.z], [low.x, 10.2, low.z], 4.6, .11);
      }
    }
  }
  if (iron.n) w.g.add(new T.Mesh(iron.build(), propMat()));
  const court = P.find(p => p.boss);
  if (court) tower(w, place, court);
}

function tower(w, place, p) {
  // Straight behind the shrine as he comes up the walk.
  const k = TOWER.scale, x = p.x, z = p.z - TOWER.away;
  const foot = -TOWER.foot * k + .5;
  place('lampTower', x, z, 0, k, foot);
  // A half arch leans on it from either side, out to a broken pier, and a small
  // corona hangs from the stand below each.
  for (const s of [-1, 1]) {
    place('lampFlank', x + s * TOWER.flank * k, z, s > 0 ? 0 : PI, k, foot);
    place('lampChandelier', x + s * (TOWER.flank + 3.79) * k, z, 0, .5 * k, .5 + 3.86 * k);
  }
  w.g.add(reek(x, -TOWER.foot * k, z, k, w.time, w.rich));
}

// Smoke leans away from the tower at several heights, lit from below, and
// sparks climb through it. One drawing for all of it.
function reek(x, y, z, k, time, rich) {
  const R = rng(97), at = [], look = [], puffs = rich ? 26 : 14, sparks = rich ? 70 : 34;
  for (let i = 0; i < puffs; i++) {
    const [h, r] = [[24, 1.6], [20.8, 2.2], [15, 3.4], [9, 5]][i % 4], a = R(TAU);
    at.push(x + r * k * sin(a), y + h * k, z + r * k * cos(a), k * R(1.5, 2.9)); look.push(R(), 0);
  }
  for (let i = 0; i < sparks; i++) {
    const a = R(TAU), r = k * R(1.4, 6);
    at.push(x + r * sin(a), y + k * R(5, 21), z + r * cos(a), R(.09, .2)); look.push(R(), 1);
  }
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('look', new T.InstancedBufferAttribute(new Float32Array(look), 2));
  g.instanceCount = puffs + sparks;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { t: time, N: NOISE },
    vertexShader: `attribute vec4 at; attribute vec2 look; uniform float t; varying vec2 u; varying vec3 k;
      void main(){ u=position.xy; float f=fract(t*mix(.022,.075,look.y)+look.x), spark=look.y; vec3 p=at.xyz; float s=look.x*40.;
        p.y+=f*mix(10.,15.,spark); p.x+=f*f*mix(7.,3.,spark)+sin(t*.4+s)*mix(.5,.9,spark)*f; p.z+=cos(t*.31+s)*f*.8;
        vec4 v=viewMatrix*vec4(p,1.); float w=at.w*mix(.45+1.5*f,1.-.5*f,spark);
        v.xy+=position.xy*max(w,spark*-v.z*.0011); k=vec3(f,look.x,spark); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 u; varying vec3 k; uniform sampler2D N; uniform float t;
      void main(){ float d=dot(u,u); if(d>1.) discard;
        if(k.z>.5){ float a=(1.-d)*(1.-d)*smoothstep(0.,.1,k.x)*(1.-k.x)*(.6+.4*sin(t*9.+k.y*60.)); gl_FragColor=vec4(vec3(2.6,1.15,.3)*a,0.); }
        else { vec2 q=u*.21+k.y*vec2(3.1,1.7); float n=texture2D(N,q+vec2(0.,-t*.012)).r*.65+texture2D(N,q*2.3-vec2(t*.01,0.)).r*.35;
          float a=smoothstep(.3,.74,n+.24*(1.-d))*(1.-d)*smoothstep(0.,.16,k.x)*pow(1.-k.x,1.3)*.72;
          gl_FragColor=vec4(mix(vec3(.4,.29,.2),vec3(.13,.14,.17),smoothstep(0.,.5,k.x))*a,a); }
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 7.3;
  return m;
}

// Stone and wax that stand close to a flame are painted warmer than the rest.
// Here they shine, since no real light is spent this far out. Away from the
// flames there is only the night: masonry goes dark and loses its brown.
const LIT = new Set(['lampTower', 'lampFlank', 'lampRuin', 'lampNiche', 'lampButtress', 'hallCandleSpire']);
const IRON = new Set(['lampCrane', 'lampArm', 'lampChandelier', 'hallChandelier', 'hallChandelierTall']);
const glowing = {};
export function kindle(group, base) {
  if (!LIT.has(group.name) && !IRON.has(group.name)) return;
  const kind = group.name === 'lampTower' || group.name === 'hallCandleSpire' ? 'tower' : group.name === 'lampFlank' ? 'flank' : 'wall', tower = kind !== 'wall';
  if (!glowing[kind]) {
    const m = glowing[kind] = base.clone();
    m.userData.keep = true;
    m.onBeforeCompile = s => {
      s.wide = tower ? 0 : 1;
      base.onBeforeCompile(s);
      // before any candle is added to it
      s.fragmentShader = s.fragmentShader.replace('{ vec4 cf = texture2D(candleField', `outgoingLight *= ${tower ? 'vec3(.8, .76, .76)' : 'vec3(.63, .69, .79)'};
        { vec4 cf = texture2D(candleField`);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        float wax = smoothstep(.35, .8, diffuseColor.g), lit = smoothstep(.13, .56, (vColor.r - vColor.b) / max(vColor.r, .05));
        outgoingLight += diffuseColor.rgb * ${tower ? 'mix(vec3(1.7, 1.03, .54), vec3(.95, .76, .5) * (.2 + .8 * smoothstep(-.1, .9, dot(normal, normalize(viewMatrix[1].xyz)))), wax)' : 'vec3(.42, .26, .14)'} * lit;
        outgoingLight += diffuseColor.rgb * ${tower ? 'mix(' + (kind === 'tower' ? 'vec3(.2, .125, .07)' : 'vec3(.08, .06, .052)') + ', vec3(.03, .028, .024), wax)' : 'vec3(.056, .061, .072)'}; // the rest has the sheen of a clear night, and the tower that of all its flames
        ${tower ? `// wax is pale, and yellow only close to a flame
        outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.4, .45, .15)) * vec3(1.08, .985, .83), wax * (.8 - .45 * lit));
        // and it is wet where the light of the sky and of the flames slides over it
        outgoingLight += vec3(.5, .46, .4) * wax * pow(max(0., dot(normal, normalize(normalize(vViewPosition) + 1.1 * normalize(viewMatrix[1].xyz)))), 26.);` : ''}
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'realmprop-kindled-' + kind;
  }
  group.traverse(m => {
    if (!m.isMesh) return;
    // Their shadows would fall across the floor where he fights.
    m.castShadow = false;
    if (LIT.has(group.name)) m.material = glowing[kind];
  });
}
