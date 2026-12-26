// Turns the packed sculptures in js/mesh/ back into geometry.
import { T } from './gfx.js';
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const cache = new Map();

// indexed geometry with position, normal, color, mark when it has metal or engravings, paint when a painting is laid over it (and skinIndex, skinWeight when it was sculpted for bones). Shared: do not dispose.
export function unpack(o) {
  if (cache.has(o)) return cache.get(o);
  const g = new T.BufferGeometry(),
    P = new Uint16Array(bytes(o.p).buffer),
    pos = new Float32Array(P.length),
    C = bytes(o.c),
    col = new Float32Array(C.length),
    N = new Int8Array(bytes(o.n).buffer);
  for (let i = 0; i < P.length; i++) pos[i] = o.lo[i % 3] + (P[i] / 65535) * (o.hi[i % 3] - o.lo[i % 3]);
  for (let i = 0; i < C.length; i++) col[i] = (C[i] / 255) ** 2;
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(N, (v) => v / 127), 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  if (o.m) g.setAttribute('mark', new T.BufferAttribute(bytes(o.m), 3, true));
  if (o.t) g.setAttribute('paint', new T.BufferAttribute(new Uint16Array(bytes(o.t).buffer), 4, true));
  if (o.j) {
    g.setAttribute('skinIndex', new T.BufferAttribute(bytes(o.j), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(bytes(o.w), 4, true));
  }
  const I = bytes(o.i).buffer;
  g.setIndex(new T.BufferAttribute(o.wide ? new Uint32Array(I) : new Uint16Array(I), 1));
  g.userData.keep = 1;
  cache.set(o, g);
  return g;
}
