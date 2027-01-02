// The foundry kit. Keep the geometry indexed and batch the small parts of a
// workshop by finish. Axles, boards and castings are made to their dimensions.
// Each one also goes into the same survey as the cut stone of the hall.
import { finishMesh } from '../pack.js';
import { T, TAU, rng, pbr } from '../../gfx.js';
import { cut, turned, opens, own } from '../stone.js';
import { lit } from '../floor.js';
import { stone } from '../fit.js';

export const H = Math.PI / 2;
export const sides = [-1, 1];
export const iron = [0.129, 0.108, 0.094], steel = [0.258, 0.234, 0.214], copper = [0.566, 0.238, 0.107];
export const bronze = [0.363, 0.182, 0.084], brass = [0.674, 0.407, 0.172], soot = [0.055, 0.039, 0.029];
export const oak = [0.313, 0.169, 0.091], pine = [0.454, 0.265, 0.142], tar = [0.103, 0.059, 0.035];
export const ivory = [0.94, 0.767, 0.503], clay = [0.536, 0.398, 0.294], flax = [0.51, 0.392, 0.228];
export const braid = [0.154, 0.161, 0.183];
export const woods = new Set([oak, pine, tar, flax]), matte = new Set([ivory, clay, soot]), fibres = new Set([braid]); // what is made of twisted yarn
const { sin, floor, hypot, min, max } = Math;
const materials = new Map();

function tile(data,n) {
  const texture = own(new T.DataTexture(data,n,n));
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.anisotropy = 4;
  texture.generateMipmaps = texture.needsUpdate = true;
  return texture;
}

// Sand-cast bronze has small pits and islands of oxide. The beams are cut
// lengthwise. Both use the same world scale, even on the largest sluice.
function finish(kind) {
  if (materials.has(kind)) return materials.get(kind);
  const timber = kind === 'timber', metal = kind === 'metal', fibre = kind === 'fibre';
  const n = 512, R = rng(timber ? 2801 : 851), dots = new Uint8Array(n * n * 4);
  const orm = new Uint8Array(dots.length), normals = new Uint8Array(dots.length);
  const grid = Float32Array.from({ length: n*n }, () => R());
  const at = (x,z) => grid[(z+n)%n*n + (x+n)%n];
  const noise = (x,z,k) => {
    const i = floor(x/k)*k, j = floor(z/k)*k, a = (x-i)/k, b = (z-j)/k;
    return ((1-a)*at(i,j) + a*at(i+k,j))*(1-b) + ((1-a)*at(i,j+k) + a*at(i+k,j+k))*b;
  };
  for (let z=0, i=0; z<n; z++) for (let x=0; x<n; x++, i+=4) {
    const w = noise(x,z,32), g = noise(x,z,8), p = noise(x,z,2);
    // The three large lays turn in the mesh. Smaller yarns wind the other
    // way, with a finer filament standing out on the high side of each.
    const phase = fibre ? (30*z+9*x)*TAU/n + w*2.8 + g*.432 : 0;
    const grain = fibre ? sin(phase)*43 + sin(phase*4.0 + w*4.3 + p)*29 :
      timber ? sin(z*TAU*96/n + w*9 + g*1.5)*27 : 0;
    const value = (fibre ? 116 : 135) + w*34 + g*33 + p*29 + R(-15,15) + (fibre || timber ? grain : R(-8,8));
    const patina = metal ? min(1,max(0, w*0.48 + g*0.29 + p*0.23 - 0.59)*2.7) : 0;
    dots[i] = Math.min(255, value*(1-0.59*patina));
    dots[i+1] = Math.min(255, value*(1+0.26*patina));
    dots[i+2] = Math.min(255, value*(1+0.6*patina));
    dots[i+3] = 255;
    const pits=max(0,(.55-p)*.73+(.32-g)*.38);
    const rough=metal ? .399+.113*g+.311*patina : fibre ? .722+.087*g :
      timber ? .719+.093*w+.0012*grain : .439+.069*w;
    orm[i] = 255-89*pits;
    orm[i+1] = min(255,255*rough+41*pits);
    orm[i+2] = metal ? 255*(1-patina)*(1-pits) : 0;
    orm[i+3] = 255;
  }
  // Wrap both gradients. A rope has a UV seam along its full length.
  const sample=(x,z)=>dots[4*((z+n)%n*n+(x+n)%n)];
  const k=metal ? .0034 : fibre ? .0044 : timber ? .0052 : .003;
  for(let z=0,i=0;z<n;z++) for(let x=0;x<n;x++,i+=4) {
    const u=k*(sample(x-1,z)-sample(x+1,z)), v=k*(sample(x,z-1)-sample(x,z+1));
    const scale=127.5/hypot(u,v,1);
    normals[i]=Math.round(127.5+scale*u);
    normals[i+1]=Math.round(127.5+scale*v);
    normals[i+2]=Math.round(127.5+scale);
    normals[i+3]=255;
  }
  const mask=tile(orm,n);
  const m = pbr({ map:tile(dots,n), normalMap:tile(normals,n), aoMap:mask, roughnessMap:mask,
    metalnessMap: metal ? mask : null, metalness:metal ? 1:0 },'soft');
  m.name = 'Waxworks ' + kind;
  own(opens(lit(m, 'Waxworks filled')));
  materials.set(kind, m);
  return m;
}

const up = new T.Vector3(0,1,0);
const rotation = (a) => new T.Matrix4().makeRotationFromEuler(new T.Euler(...(typeof a === 'number' ? [0,a,0] : a), 'YXZ'));

export function forge(c, S, name) {
  const batches = new Map(), normal = new T.Vector3(), point = normal.clone(), R = rng(517 + name.length);
  function add(g, matrix, colour, what) {
    if (S.fit) {
      g.computeBoundingBox();
      const { min, max } = g.boundingBox;
      const k = matrix.getMaxScaleOnAxis(), turn = k > 1.001 ? matrix.clone().scale(new T.Vector3(1/k,1/k,1/k)) : matrix; // the survey wants the size in the box
      if (turn !== matrix) { min.multiplyScalar(k); max.multiplyScalar(k); }
      return S.part(what ?? name, of =>
        stone(S.fit, min.toArray(), max.toArray(), turn.elements, matrix.elements.slice(12,15), { what: what ?? name, of }));
    }
    const key = fibres.has(colour) ? 'fibre' : woods.has(colour) ? 'timber' : matte.has(colour) ? 'chalk' : 'metal';
    if (!batches.has(key)) batches.set(key, { P: [], N: [], K: [], U: [], I: [] });
    const { P,N,K,U,I } = batches.get(key);
    const { position, normal: normals, tone, uv } = g.attributes, start = P.length / 3;
    const ox = R(1), oy = R(1), tint = R(0.89, 1.1);
    // Run the grain along the length of each cut timber, before it
    // is lifted into place. The end grain gets the smaller projection.
    let length=0;
    if (key==='timber' && !uv) {
      g.computeBoundingBox();
      const {x,y,z}=g.boundingBox.getSize(point);
      length=y>x && y>z ? 1 : z>x ? 2 : 0;
    }
    for (let i=0; i<position.count; i++) {
      point.fromBufferAttribute(position,i);
      normal.fromBufferAttribute(normals,i);
      if (uv && (!tone || fibres.has(colour))) U.push(ox + uv.getX(i)*2, oy + uv.getY(i));
      else {
        const ax = Math.abs(normal.x), ay = Math.abs(normal.y), az = Math.abs(normal.z);
        const side=ax>az && ax>ay ? 0 : ay>az ? 1:2;
        const a=side===length ? (side+1)%3:length, b=3-side-a;
        U.push(ox+point.getComponent(a), oy+point.getComponent(b));
      }
      point.applyMatrix4(matrix);
      normal.transformDirection(matrix);
      P.push(point.x,point.y,point.z);
      N.push(normal.x,normal.y,normal.z);
      const k = tint * (tone ? tone.getX(i) : 1);
      K.push(k*colour[0], k*colour[1], k*colour[2]);
      if (!g.index) I.push(start+i);
    }
    if (g.index) for (const a of g.index.array) I.push(start+a);
  }

  // Local +Z faces the worker. A frame at a corner or on a beam can itself
  // carry smaller frames, without rescaling the models placed there.
  function frame(M) {
    const transform = ([x,y,z], a = 0) => M.clone().multiply(rotation(a).setPosition(x,y,z));
    const world = (q) => new T.Vector3(...q).applyMatrix4(M).toArray();
    const put = (g, q, colour, a = 0) => add(g, transform(q,a), colour);
    const box = (p, [w,h,d], colour, a = 0, b = 0.026) =>
      put(b ? cut(w,h,d,b) : new T.BoxGeometry(w,h,d), p, colour, a);
    const lathe = (p, profile, colour, n = 28, a = 0) => put(turned(profile,n), p, colour, a);
    const ring = (p, r, t, colour, a = [H,0,0], n = 28, k = 7) =>
      put(new T.TorusGeometry(r,t,k,n),p,colour,a);
    const span = (a, b, geometry, colour) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const rot = new T.Quaternion().setFromUnitVectors(up,d.clone().normalize());
      const m = new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(A.lerp(B,0.5));
      add(geometry(d.length()), M.clone().multiply(m), colour);
    };
    const rod = (a,b,r,colour,n=10,end=r) => span(a,b,h=>new T.CylinderGeometry(end,r,h,n),colour);
    const beam = (a,b,w,d,colour,bv=0.024) => span(a,b,h=>cut(w,h,d,bv),colour);
    const child = (p,a,k = 1) => frame(transform(p,a).multiply(new T.Matrix4().makeScale(k,k,k)));
    return { fit:S.fit, world, put, box, lathe, ring, rod, beam, child };
  }

  function flush() {
    for (const [key,{ P,N,K,U,I }] of batches) {
      const g = new T.BufferGeometry();
      for (const [id, list, n] of [['position',P,3],['normal',N,3],['color',K,3],['uv',U,2]])
        g.setAttribute(id,new T.Float32BufferAttribute(list,n));
      g.setIndex(I);
      const mesh = new T.Mesh(g,finish(key));
      finishMesh(c,mesh);
      mesh.name = name + ' · ' + key;
      mesh.receiveShadow = mesh.castShadow = true;
      c.w.g.add(mesh);
    }
    batches.clear();
  }
  return { ...frame(new T.Matrix4()), flush };
}
