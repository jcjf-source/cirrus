// Cut stone is assembled as a triangle list. The two triangles of each
// face share corners, but a crease, colour seam or UV seam must stay split.
// Only compact finished static scenery, before its first GPU upload.
import { T } from '../gfx.js';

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
  for(const m of c.made[id] ?? []) pack(m.geometry);
}
