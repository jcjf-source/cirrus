// Big still things cast their shadows cheaply: an island's furniture is modelled as one fine mesh, and here each is given a coarser
// figure for the sun to see. (Cutting them into pieces that can be left out of view was tried: it saves few triangles and costs draws.)
import { T, CASTER } from './gfx.js';
import { rel } from './lift.js';

const COARSE = 0.12; // metres: about as fine as the shadow's own soft edge

// every corner goes to the first one that fell into the same small cube; what has shrunk to nothing is dropped
function coarse(pos, ix, h, { painted, sparse, reuse, facing } = {}) {
  const n = pos.length / 3,
    size = 2 ** Math.ceil(Math.log2(n * 2 + 2)),
    mask = size - 1,
    slot = new Int32Array(size).fill(-1),
    to = new Uint32Array(n),
    cell = new Int32Array(n * 3),
    P = [];
  for (let i = 0; i < n; i++) {
    const x = (cell[i * 3] = Math.round(pos[i * 3] / h)),
      y = (cell[i * 3 + 1] = Math.round(pos[i * 3 + 1] / h)),
      z = (cell[i * 3 + 2] = Math.round(pos[i * 3 + 2] / h));
    let k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    for (;;) {
      const j = slot[k];
      if (j < 0) {
        slot[k] = i;
        to[i] = reuse ? i : P.length / 3;
        if (!reuse) P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
        break;
      }
      if (cell[j * 3] === x && cell[j * 3 + 1] === y && cell[j * 3 + 2] === z) {
        to[i] = to[j];
        break;
      }
      k = (k + 1) & mask;
    }
  }
  // For distant architecture use only the original buffers. Keep a
  // vertex on its own side of a UV or normal seam when it hasn't moved.
  const corner = (i, j) => pos[i*3] === pos[j*3] && pos[i*3+1] === pos[j*3+1] && pos[i*3+2] === pos[j*3+2] ? i : j;
  // facing: the normals. A face that would take on the slant of a neighbour's worn edge stays as it is, or it glints
  const turned = (i, j) => i !== j && facing[i*3]*facing[j*3] + facing[i*3+1]*facing[j*3+1] + facing[i*3+2]*facing[j*3+2] < .9;
  const I = [];
  for (let i = 0; i < ix.length; i += 3) {
    const a = to[ix[i]],
      b = to[ix[i + 1]],
      c = to[ix[i + 2]];
    if (a === b || b === c || c === a) continue;
    if (reuse && facing && (turned(ix[i],a) || turned(ix[i+1],b) || turned(ix[i+2],c))) I.push(ix[i], ix[i+1], ix[i+2]);
    else if (reuse) I.push(corner(ix[i],a), corner(ix[i+1],b), corner(ix[i+2],c));
    else if (painted) I.push(ix[i], ix[i + 1], ix[i + 2]);
    else I.push(a, b, c);
  }
  if (painted) {
    if (sparse) lastFaces(I, to, P.length / 3);
    // Keep each triangle's own normals and texture coordinates on either
    // side of a seam. Only the positions collapse onto the common cell.
    const out = new Float32Array(pos.length);
    for (let i = 0; i < n; i++) {
      const j = 3 * to[i];
      out[i * 3] = P[j];
      out[i * 3 + 1] = P[j + 1];
      out[i * 3 + 2] = P[j + 2];
    }
    return { P: out, I };
  }
  return { P: new Float32Array(P), I };
}

// The buffer of a large building can be tens of megabytes. A second
// index lets it share all its vertices with the full-detail view.
export function distantIndex(g, cell, facing) {
  const { I } = coarse(g.attributes.position.array, g.index.array, cell, { reuse: true, facing });
  if (!I.length || I.length > g.index.count * .69) return null;
  const low = new T.BufferGeometry();
  for (const [key, a] of Object.entries(g.attributes)) low.setAttribute(key, a);
  low.setIndex(I);
  return low;
}

// At very low detail many different carvings can collapse onto exactly
// the same triangle. The opaque depth test keeps the last one. Cyclic
// permutations match, but the reverse winding is a separate visible face.
function lastFaces(indices, to, n) {
  if (!Number.isSafeInteger(n * n * n)) return;
  const seen = new Set();
  let start = indices.length;
  for (let i = start - 3; i >= 0; i -= 3) {
    const a = to[indices[i]], b = to[indices[i + 1]], c = to[indices[i + 2]];
    const key = a < b && a < c ? (a * n + b) * n + c : b < c ? (b * n + c) * n + a : (c * n + a) * n + b;
    if (seen.has(key)) continue;
    seen.add(key);
    start -= 3;
    for (let j = 0; j < 3; j++) indices[start + j] = indices[i + j];
  }
  if (start) {
    indices.copyWithin(0, start);
    indices.length -= start;
  }
}

// A near copy shares all attributes but position with its parent. When
// very few vertices survive it is cheaper to pack just the referenced
// records, preserving the original quantisation and interleaved strides.
function packVisible(low, I) {
  const attrs = Object.entries(low.attributes);
  const position = low.attributes.position;
  const vertexBytes = attrs.reduce((sum, [, a]) => sum + a.array.byteLength / a.count, 0);
  const ids = new Int32Array(position.count).fill(-1);
  const source = [];
  for (const i of I) if (ids[i] < 0) {
    ids[i] = source.length;
    source.push(i);
    if (source.length * vertexBytes >= position.array.byteLength) return;
  }
  for (const [key, attr] of attrs) {
    const a = attr.array, stride = attr.isInterleavedBufferAttribute ? attr.data.stride : attr.itemSize;
    const copy = new a.constructor(stride * source.length);
    let j = 0;
    for (const i of source) for (let k = 0; k < stride; k++) copy[j++] = a[i * stride + k];
    low.setAttribute(key, attr.isInterleavedBufferAttribute
      ? new T.InterleavedBufferAttribute(new T.InterleavedBuffer(copy, stride), attr.itemSize, attr.offset, attr.normalized)
      : new T.BufferAttribute(copy, stride, attr.normalized));
  }
  for (let i = 0; i < I.length; i++) I[i] = ids[I[i]];
}

// Distant runs of carved rail or statuary share a lighter copy of their
// painted model. Both versions are immutable, as are the source paintings.
export function reducedModel(g, cell, sparse = false) {
  const { P, I } = coarse(g.attributes.position.array, g.index.array, cell, { painted: true, sparse });
  if (!I.length || I.length >= g.index.count * .75) return null;
  const low = new T.BufferGeometry();
  for (const [key, a] of Object.entries(g.attributes)) if (key !== 'position') low.setAttribute(key, a);
  low.setAttribute('position', new T.BufferAttribute(P, 3));
  if (sparse) packVisible(low, I);
  low.setIndex(I);
  low.userData.keep = g.userData.keep;
  return low;
}
const views = new WeakMap();
export function distantModel(g) {
  if (!g.userData.keep || !g.index || g.index.count < 2400) return null;
  if (!views.has(g)) views.set(g, reducedModel(g, .053));
  return views.get(g);
}

// Keep a 53 mm feature in full detail while it subtends more than
// roughly 1.5 pixels at 1080p. The camera's real field of view matters.
export const detailDistance = camera => 19 / Math.tan(camera.fov * Math.PI / 360);
export function sceneryDetail(group) {
  const models = [], centre = new T.Vector3();
  group.traverse(m => {
    if (!m.isMesh || !/^(railBay|railFinial|saint|weeper|angel|hart|tree)$/.test(m.name)) return;
    const full = m.geometry, low = distantModel(full);
    if (!low) return;
    const target = m.isInstancedMesh ? m : full;
    if (!target.boundingSphere) target.computeBoundingSphere();
    models.push({ m, full, low, sphere: target.boundingSphere });
  });
  if (!models.length) return null;
  return camera => {
    const limit = detailDistance(camera);
    for (const { m, full, low, sphere } of models) {
      centre.copy(sphere.center).applyMatrix4(m.matrixWorld);
      centre.y += rel(centre.x, centre.z);
      const scale = m.matrixWorld.getMaxScaleOnAxis();
      // The whole batch must be out of range. A two-metre margin on
      // either side keeps small camera movements from swapping it back.
      const d = camera.position.distanceTo(centre) - sphere.radius * scale;
      m.geometry = d > limit * scale + (m.geometry === full ? 2 : -2) ? low : full;
    }
  };
}

const still = new T.MeshBasicMaterial();
export function shadowGeometry(g, cell) {
  const n = g.attributes.position.count;
  const { P, I } = coarse(g.attributes.position.array, g.index?.array ?? Uint32Array.from({ length: n }, (_, i) => i), cell);
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(P, 3));
  out.setIndex(new T.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
  return out;
}
function figure(m, q) {
  q.position.copy(m.position);
  q.quaternion.copy(m.quaternion);
  q.scale.copy(m.scale);
  q.castShadow = true;
  q.layers.set(CASTER);
  m.castShadow = false;
  m.parent.add(q);
}
// Static copies of the same railing, shelf or tree also share one shadow
// mesh. Keep the original detail in the main camera and its reflections.
const figures = new WeakMap();
export function shadowCopies(m) {
  const g = m.geometry;
  if (!m.castShadow || !m.isInstancedMesh || !g.index || g.index.count < 1800) return;
  if (!figures.has(g)) {
    const simplified = shadowGeometry(g, .098);
    simplified.userData.keep = g.userData.keep;
    const count = simplified.index.count;
    figures.set(g, count && count < g.index.count * .76 ? simplified : null);
  }
  const low = figures.get(g);
  if (!low) return;
  const q = new T.InstancedMesh(low, still, m.count);
  q.instanceMatrix.array.set(m.instanceMatrix.array);
  figure(m, q);
}
// everything in a group that is big enough to be worth it, one thing at a time
export function* thrift(group, least = 5000, cell = COARSE) {
  for (const m of [...group.children]) {
    const g = m.geometry;
    // petals and leaves are cut out of their squares by a picture, so they have to cast their own
    if (!m.isMesh || !m.castShadow || m.isInstancedMesh || m.isSkinnedMesh || g.isInstancedBufferGeometry || m.material.transparent || m.material.alphaTest > 0 || m.children.length) continue;
    if (Math.abs(g.drawRange.count) !== Infinity || g.groups.length || (g.index ? g.index.count : g.attributes.position.count) / 3 < least) continue;
    figure(m, new T.Mesh(shadowGeometry(g, cell), still));
    yield;
  }
}
