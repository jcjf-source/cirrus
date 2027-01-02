// Islands at different heights, joined by stairs. The game itself is played on a flat plane and knows nothing of this: every rule,
// blow and path has its feet at y = 0. Only the picture is bent. Whatever is drawn is moved up or down by how far the ground
// under it lies above the ground the camera is looking at, so close to the hero nothing moves at all, and the whole world sinks
// as he climbs. It is done at the end of every vertex shader, whoever wrote it, by finding out from gl_Position where in the
// world the point was. A shader that starts with NOLIFT (the sky, the sea of clouds) is left alone.
import * as T from './three.js';

export const NOLIFT = '#define NOLIFT\n';
const MAX = 7,
  data = new Float32Array(MAX * 8 + 12),
  RISE = 0.48, // how steep the stairs are
  // how far onto the bridge the stairs begin, and how far before the end they stop
  LAND = [0.9, 0.55];
let gl,
  buf,
  dirty = true,
  ref = [0, 0],
  at = null; // { flights: [{ x, z, s0, s1, rise }], vault }

const PRELUDE = `
#define LIFT
layout(std140) uniform Lift { vec4 lfA[${MAX}]; vec4 lfB[${MAX}]; vec4 lfV; vec4 lfW; vec4 lfC; };
float liftAt(vec2 p){
  if(lfC.y<.5) return 0.;
  float h=0.;
  for(int i=0;i<${MAX};i++){ if(float(i)>=lfC.y) break; h+=lfB[i].x*clamp(dot(p,lfA[i].xy)*lfA[i].w-lfA[i].z,0.,1.); }
  if(lfV.w>.5){ vec2 d=p-lfV.xy; float c=length(d), s=dot(d,lfW.xy), e=abs(d.x*lfW.y-d.y*lfW.x);
    float k=1.-smoothstep(lfV.z+1.,lfV.z+2.4,c); if(s<0.&&s>-lfW.w) k=max(k,1.-smoothstep(2.6,3.6,e)); h=mix(h,lfW.z,k); }
  return h-lfC.x;
}
`,
  TAIL = `
void main(){
  unlifted();
  if(lfC.y>.5){
    vec4 g=gl_Position; vec3 v; v.z=projectionMatrix[2][3]<-.5?-g.w:(g.z-projectionMatrix[3][2])/projectionMatrix[2][2];
    v.x=(g.x-projectionMatrix[2][0]*v.z-projectionMatrix[3][0])/projectionMatrix[0][0]; v.y=(g.y-projectionMatrix[2][1]*v.z-projectionMatrix[3][1])/projectionMatrix[1][1];
    vec3 w=transpose(mat3(viewMatrix))*(v-viewMatrix[3].xyz);
    gl_Position+=projectionMatrix*vec4(viewMatrix[1].xyz*liftAt(w.xz),0.);
  }
}
`;

// has to be called before the renderer has made its first program
export function install(renderer) {
  gl = renderer.getContext();
  const was = gl.shaderSource.bind(gl);
  gl.shaderSource = (s, src) => {
    const main = /void\s+main\s*\(\s*(void)?\s*\)/;
    if (/uniform mat4 viewMatrix;/.test(src) && !src.includes('NOLIFT') && /projectionMatrix\s*\*/.test(src) && src.includes('gl_Position') && main.test(src))
      src = src.replace('uniform mat4 projectionMatrix;', (m) => m + PRELUDE).replace(main, 'void unlifted()') + (src.includes('vHighPrecisionZW') ? TAIL.replace(/\}\s*$/, '  vHighPrecisionZW=gl_Position.zw;\n}\n') : TAIL); // what the sun sees is kept as a depth
    was(s, src);
  };
  send(); // a shader that asks for the block must always find one
  // the graphics may be taken away and given back, and the block with them. (Asking the card each frame whether it still has it made us wait for its answer.)
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    buf = null;
    send();
  });
  // what is drawn elsewhere must also be looked for elsewhere
  const F = T.Frustum.prototype,
    sees = F.intersectsSphere,
    q = new T.Sphere();
  F.intersectsSphere = function (o) {
    if (!at) return sees.call(this, o);
    q.center.copy(o.center);
    q.center.y += rel(o.center.x, o.center.z);
    q.radius = o.radius + 3; // and the ground is not the same height all along it
    return sees.call(this, q);
  };
}
const flightAt = (f, x, z) => Math.min(1, Math.max(0, (x * f.x + z * f.z - f.s0) / (f.s1 - f.s0)));
// height of the ground at a place, from the island where the ship lies
export function height(x, z) {
  if (!at) return 0;
  let h = 0;
  for (const f of at.flights) h += f.rise * flightAt(f, x, z);
  const v = at.vault;
  if (v) {
    const dx = x - v.x,
      dz = z - v.z,
      sm = (a, b, t) => ((t = Math.min(1, Math.max(0, (t - a) / (b - a)))), t * t * (3 - 2 * t)),
      s = dx * v.dx + dz * v.dz;
    let k = 1 - sm(v.r + 1, v.r + 2.4, Math.hypot(dx, dz));
    if (s < 0 && s > -v.len) k = Math.max(k, 1 - sm(2.6, 3.6, Math.abs(dx * v.dz - dz * v.dx)));
    h += (v.h - h) * k;
  }
  return h;
}
// A planned level has real storeys, and its scenery already stands at their height. A fight there still runs at y = 0 (js/fight_floor.js):
// everybody and everything in it is drawn on the floor below it. STOREYS carries the same heights to the shader of the warnings.
let storeys = null;
const level0 = () => new T.DataTexture(new Float32Array(1), 1, 1, T.RedFormat, T.FloatType);
export const STOREYS = { map: { value: null }, box: { value: new T.Vector4(0, 0, 1, 0) } };
export function stand(floor) {
  if (storeys === floor && STOREYS.map.value) return;
  storeys = floor;
  STOREYS.map.value?.dispose();
  const map = (STOREYS.map.value = floor ? new T.DataTexture(floor.y, floor.w, floor.h, T.RedFormat, T.FloatType) : level0());
  map.needsUpdate = true;
  if (floor) STOREYS.box.value.set(floor.x0, floor.z0, 1 / floor.cell, 1);
  else STOREYS.box.value.set(0, 0, 1, 0);
}
export const floorAt = (x, z) => (storeys ? storeys.height(x, z) : 0);
// the same, from the ground the camera looks at: how much higher a thing is drawn than it stands
export const rel = (x, z) => (storeys ? storeys.height(x, z) : at ? height(x, z) - height(ref[0], ref[1]) : 0);
// and that ground itself
export const level = () => height(ref[0], ref[1]);
export function look(x, z) {
  ref[0] = x;
  ref[1] = z;
  if (at) dirty = true;
}
// the flight of stairs on a bridge, in metres along it from the middle of its first island; none on the way to a vault
export function flight(lay, b) {
  if (b.joined || b.flat) return null;
  const A = lay.P[b.a],
    B = lay.P[b.b];
  if (B.kind === 'vault') return null;
  const D = Math.hypot(B.x - A.x, B.z - A.z),
    s0 = A.r + 0.15 + LAND[0],
    s1 = D - B.r - (B.boss ? 1.7 : 0.15) - LAND[1];
  return { s0, s1, rise: (s1 - s0) * RISE };
}
// called when an island comes on; with nothing, everything lies on one level again
export function raise(lay) {
  at = null;
  if (lay) {
    at = { flights: [], vault: null };
    for (const b of lay.B) {
      const A = lay.P[b.a],
        B = lay.P[b.b],
        D = Math.hypot(B.x - A.x, B.z - A.z),
        x = (B.x - A.x) / D,
        z = (B.z - A.z) / D,
        f = flight(lay, b),
        o = A.x * x + A.z * z;
      if (f) at.flights.push({ x, z, s0: o + f.s0, s1: o + f.s1, rise: f.rise });
      else if (B.kind === 'vault') at.vault = { x: B.x, z: B.z, r: B.bound ?? B.r, dx: x, dz: z, len: D - A.r, of: A };
    }
    const v = at.vault;
    if (v) {
      at.vault = null;
      v.h = height(v.of.x, v.of.z);
      at.vault = v;
    }
    // A continuous level floor needs neither the height lookup nor
    // the extra three metres of culling margin used on stair flights.
    if (!at.flights.length) at = null;
  }
  dirty = true;
}
// for a picture of something that stands on no island at all: a portrait, or a sword. Hands back how to undo it
export function ground() {
  const was = at;
  if (!was) return () => {};
  at = null;
  dirty = true;
  send();
  return () => {
    at = was;
    dirty = true;
    send();
  };
}
// once a frame, before anything is drawn
export function send() {
  if (!gl || (!dirty && buf)) return;
  dirty = false;
  data.fill(0);
  const C = MAX * 8 + 8;
  if (at) {
    at.flights.forEach((f, i) => {
      const k = 1 / (f.s1 - f.s0);
      data.set([f.x, f.z, f.s0 * k, k], i * 4);
      data[MAX * 4 + i * 4] = f.rise;
    });
    const v = at.vault;
    if (v) data.set([v.x, v.z, v.r, 1, v.dx, v.dz, v.h, v.len], MAX * 8);
    data[C] = height(ref[0], ref[1]);
    data[C + 1] = at.flights.length;
  }
  buf ??= gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, buf);
  gl.bufferData(gl.UNIFORM_BUFFER, data, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buf);
}
