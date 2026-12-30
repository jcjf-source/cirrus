// Cut stone is assembled as a triangle list. The two triangles of each
// face share corners, but a crease, colour seam or UV seam must stay split.
// Only compact finished static scenery, before its first GPU upload.
import { T } from '../gfx.js';
import { distantIndex } from '../thrift.js';
import { lots } from '../parcel.js';

function shareCorners(g) {
  const a=g.attributes, p=a.position.array,n=a.normal.array,c=a.color.array,u=a.uv.array;
  const count=a.position.count;
  const order=new Uint32Array(count);
  let used=0;
  for(let i=0;i<count;i++) {
    const s=i*3, t=i*2;
    let j=used-1, limit=Math.max(0,used-5);
    for(;j>=limit;j--) {
      const q=j*3,r=j*2;
      if (p[s]===p[q] && p[s+1]===p[q+1] && p[s+2]===p[q+2] &&
          n[s]===n[q] && n[s+1]===n[q+1] && n[s+2]===n[q+2] &&
          u[t]===u[r] && u[t+1]===u[r+1] &&
          c[s]===c[q] && c[s+1]===c[q+1] && c[s+2]===c[q+2]) break;
    }
    if(j<limit) {
      j=used++;
      if(j!==i) {
        for(let k=0;k<3;k++) {
          p[3*j+k]=p[s+k];
          n[3*j+k]=n[s+k];
          c[3*j+k]=c[s+k];
        }
        u[2*j]=u[t]; u[2*j+1]=u[t+1];
      }
    }
    order[i]=j;
  }
  if (used===count) return;
  g.setIndex(new T.BufferAttribute(used<65535 ? new Uint16Array(order) : order,1));
  g.setAttribute('position',new T.BufferAttribute(p.slice(0,3*used),3));
  g.setAttribute('uv',new T.BufferAttribute(u.slice(0,2*used),2));
}

// Position and texture coordinates retain full precision. A signed
// normalized short is enough for each component of a unit normal.
// Half-float colour also preserves the hot cores above linear white.
export function pack(g) {
  const {position,normal,color,uv}=g.attributes;
  if (!position || !normal || position.count<512 || normal.normalized) return;
  if (!g.index && color && uv && Object.keys(g.attributes).length===4) shareCorners(g);
  const N=g.attributes.position.count*3;
  const normals=new Int16Array(N);
  for(let i=0;i<N;i++) normals[i]=Math.round(normal.array[i]*32767);
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  if (color) {
    const out=new Uint16Array(N);
    for(let i=0;i<N;i++) out[i]=T.DataUtils.toHalfFloat(color.array[i]);
    g.setAttribute('color',new T.Float16BufferAttribute(out,3));
  }
}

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
