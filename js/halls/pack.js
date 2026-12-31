import { T } from '../gfx.js';
import { distantIndex } from '../thrift.js';
import { lots } from '../parcel.js';
import { pack } from './buffers.js';
export { pack };

export function closeArea(c,id) {
  c.finishArea(id);
  for(const m of c.made[id] ?? []) finishMesh(c,m);
}

const originals = new WeakMap();
export const closeModel = g => originals.get(g) ?? g;

// A long gallery or a bridge often runs right past the camera. Put its
// triangles in spatial order and trim invisible runs off either end of
// the draw. Every box includes all three corners, even across a divide.
function trim(m,g) {
  const I=g.index.array, P=g.attributes.position.array, n=I.length/3;
  if (n<16000) return;
  const X=new Float32Array(n), Z=new Float32Array(n);
  for(let t=0;t<n;t++) {
    const a=I[3*t]*3, b=I[3*t+1]*3, d=I[3*t+2]*3;
    X[t]=(P[a]+P[b]+P[d])/3;
    Z[t]=(P[a+2]+P[b+2]+P[d+2])/3;
  }
  const sets=lots(n,X,Z,6300,1100,7);
  if(sets.length<2) return;
  const order=new I.constructor(I.length), p=new T.Vector3();
  let k=0;
  const runs=sets.map(ids=>{
    const box=new T.Box3(), first=k;
    for(const t of ids) for(let j=0;j<3;j++) {
      const a=I[3*t+j];
      order[k++]=a;
      box.expandByPoint(p.fromArray(P,a*3));
    }
    return {box,first,end:k};
  });
  I.set(order);
  m.onBeforeRender=clip(runs);
}

function clip(runs) {
  const frustum=new T.Frustum(), matrix=new T.Matrix4();
  return function(_,__,camera,g) {
    // The sun has a separate, coarse mesh. Never trim its shadow, or a
    // turntable view of a piece that is being inspected on its own.
    if(this.castShadow || this.userData.turnaround || originals.has(g)) return;
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld);
    frustum.setFromProjectionMatrix(matrix);
    let a=0,b=runs.length-1;
    while(a<=b && !frustum.intersectsBox(runs[a].box)) a++;
    while(b>a && !frustum.intersectsBox(runs[b].box)) b--;
    if(a>b) g.setDrawRange(0,0);
    else g.setDrawRange(runs[a].first,runs[b].end-runs[a].first);
  };
}

// The near and far views share a single set of attributes. Use the
// nearest point on the room, so turning past a long hall never changes
// the detail on a column beside the player. Keep shadows independent.
export function finishMesh(c,m) {
  const g=m.geometry;
  if(g.attributes.normal?.normalized) return;
  pack(g);
  if(!g.index || g.index.count<6900) return;
  const low=distantIndex(g,.156);
  trim(m,g);
  if(!low) return;
  originals.set(low,g);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  low.boundingSphere=g.boundingSphere;
  low.boundingBox=g.boundingBox;
  // Room batches use world coordinates. Only the two curtain leaves
  // move relative to them, by the width of the doorway.
  const eye=new T.Vector3();
  c.watching.push(({cam})=>{
    const d=g.boundingBox.distanceToPoint(eye.copy(cam.position).sub(m.position));
    const limit=42/Math.tan(cam.fov*Math.PI/360);
    m.geometry=d>limit+(m.geometry===g ? 3:-3) ? low : g;
  });
  // disposeTree releases the active geometry. Release the other index
  // in the same pass, even when a room was never visited.
  const release=event=>{
    g.removeEventListener('dispose',release);
    low.removeEventListener('dispose',release);
    (event.target===g ? low:g).dispose();
  };
  g.addEventListener('dispose',release);
  low.addEventListener('dispose',release);
}
