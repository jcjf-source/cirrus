// A cable is one continuous swept section, scalloped into three lays.
// Twist the profile with the length paid out, including round the drum.
// The small threads are in the grain map. The silhouette is geometry.
import { T, TAU } from '../../gfx.js';
import { flax, tar, iron, steel, fibres } from '../waxworks/forge.js';

const { max, min, ceil, hypot, sin, cos }=Math;
const Y=new T.Vector3(0,1,0);
const zero=[0,0,0];

function sweep(F,points,r,col,pitch,flutes,sides,capped=true) {
  if (F.fit) {
    // A single bounding box across a sagging rope would close the passage.
    for(let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i];
      F.rod(a,b,r,col,5);
    }
    return;
  }
  const pos=[], uv=[], ix=[], wear=[], n=sides, m=points.length;
  const axis=new T.Vector3(), normal=new T.Vector3(), binormal=normal.clone(), last=axis.clone();
  const pivot=new T.Quaternion(), p=axis.clone(), dir=axis.clone();
  let dist=0;
  for(let i=0;i<m;i++) {
    const q=points[i], a=points[max(0,i-1)], b=points[min(m-1,i+1)];
    axis.fromArray(b).sub(p.fromArray(a)).normalize();
    if(i) {
      pivot.setFromUnitVectors(last,axis);
      normal.applyQuaternion(pivot);
      dist+=p.distanceTo(dir.fromArray(q));
    } else {
      const ref=Math.abs(axis.y)<.928 ? Y : new T.Vector3(1,0,0);
      normal.crossVectors(axis,ref).normalize();
    }
    binormal.crossVectors(axis,normal);
    last.copy(axis);
    p.fromArray(q);
    const turn=dist*TAU/pitch;
    for(let j=0;j<=n;j++) {
      const t=j*TAU/n, w=t+turn;
      const lay=cos(t*flutes);
      const width=r*(flutes ? .881+.125*lay+.027*sin(t+turn*.317) : 1);
      dir.copy(normal).multiplyScalar(cos(w)*width).addScaledVector(binormal,sin(w)*width).add(p);
      pos.push(...dir.toArray());
      if (fibres.has(col)) {
        // One repeat around the section, with the deep seams occluded.
        uv.push(dist*.619,j/n);
        wear.push((.927+.647*lay+.187*sin(t*flutes))*(.931+.13*cos(t+turn*.643)));
      } else uv.push(dist*.759,j/n*max(.204,r*11.05));
      if(i && j) {
        const k=i*(n+1)+j;
        ix.push(k-n-2,k-n-1,k, k-n-2,k,k-1);
      }
    }
  }
  if(capped) for(let i=1;i<n-1;i++) {
    const b=(m-1)*(n+1);
    ix.push(0,i+1,i,b,b+i,b+i+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if (wear.length) g.setAttribute('tone',new T.Float32BufferAttribute(wear,1));
  g.setIndex(ix);
  g.computeVertexNormals();
  const N=g.attributes.normal;
  for(let i=0;i<m;i++) {
    const k=i*(n+1);
    p.fromBufferAttribute(N,k).add(dir.fromBufferAttribute(N,k+n)).normalize();
    for (const j of [k,k+n]) N.setXYZ(j,p.x,p.y,p.z);
  }
  F.put(g,zero,col);
}

// A fine line may be a simple, smooth hemp strand. On a fuse keep a
// minimum of twelve sections per turn, including the hands on its end.
export function cord(F,path,r=.099,col=flax,{plain=false,lay=13,density=1}={}) {
  let L=0;
  for(let i=1;i<path.length;i++) L+=hypot(...path[i].map((v,j)=>v-path[i-1][j]));
  if (L<.001) return;
  const points=path.map(p=>new T.Vector3(...p));
  const curve=points.length>2 ? new T.CatmullRomCurve3(points) : new T.LineCurve3(...points);
  const pitch=plain ? Infinity:max(1.041,r*lay);
  const n=ceil(max(path.length-1,L*(F.fit?.stones ? .988 : plain ? 1.36:12.21/pitch))*density);
  const P=curve.getSpacedPoints(max(2,n)).map(p=>p.toArray());
  sweep(F,P,r,col,pitch,plain ? 0:3,plain ? 7:fibres.has(col) ? 18:12);
}

// A laid coil follows a helix across the whole barrel. Its end is at
// the front of the reel so that a paid-out line can carry straight on.
export function winding(F,width,r,turns,col=flax,hero=false) {
  const strand=width/(2*turns)*1.034, core=r-strand;
  if(F.fit) {
    F.rod([-width/2,0,0],[width/2,0,0],r,col,12);
    return;
  }
  const n=turns*(hero?96:32);
  const P=Array.from({length:n+1},(_,i)=>{
    const f=i/n, a=TAU*f*turns, R=core+strand*.034*sin(a*3.28);
    return [(f-.5)*(width-1.75*strand),-sin(a)*R,cos(a)*R];
  });
  sweep(F,P,strand,col,hero?1.563:Infinity,hero?3:0,hero?18:8);
}

// A spare hemp coil on the floor. A little of its tail always escapes.
export function hank(F,r=.521,hand=1,col=flax) {
  const P=[], n=83;
  for (let i=0;i<=n;i++) {
    const t=i/n,a=hand*t*TAU*3.78, R=r*(.243+.763*t);
    P.push([cos(a)*R,r*.086,sin(a)*R*(.857+.081*cos(a*3))]);
  }
  P.push([r*.96,r*.086,-hand*r*.982],[r*1.537,r*.086,-hand*r*.637]);
  sweep(F,P,r*.097,col,Infinity,0,7);
}

export function collar(F,z,r,len=.217) {
  F.rod([0,0,z-len/2],[0,0,z+len/2],r,iron,18);
  for (const t of [-.45,.45]) F.ring([0,0,z+len*t],r,.016,steel,0,18,6);
}

// The same line continues past the corners of the bobbin stand.
export function ease(F,a,b,sag,r,col=flax) {
  const q=Array.from({length:9},(_,i)=>{
    const t=i/8, p=a.map((v,j)=>v+t*(b[j]-v));
    p[1]-=sag*t*(1-t)*4;
    return p;
  });
  cord(F,q,r,col,{plain:true});
}
