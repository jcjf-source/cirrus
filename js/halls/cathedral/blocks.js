// A block study in plan metres. Angles here are clockwise in XZ, heights
// are relative to the current floor. The same triangles go to Explore,
// the review model and the mesh export. No textures or final props.
import * as T from '../../three.js';
import { stone } from '../fit.js';

export const C = {
  bed: 0x727983, base: 0x858c94, course: 0x9ca1a6, ash: 0x999ea2, stone: 0xb6b8b8,
  light: 0xced0ce, chalk: 0xe6e5dd, floor: 0xbfc2c2, path: 0xd0d2d0, seam: 0x8f979c,
  recess: 0x515b65, iron: 0x687179, brass: 0xc5a579, mark: 0xf3bf6a, wax: 0xe5e1d6,
};
export const rad = a => a * Math.PI / 180;
export const at = ([x,z], a, u, v=0) =>
  [x + u*Math.cos(a) - v*Math.sin(a), z + u*Math.sin(a) + v*Math.cos(a)];
export const polar = (p, r, deg) => at(p, rad(deg), 0, -r);
export const angle = (p,q) => Math.atan2(q[1]-p[1],q[0]-p[0]);
export const len = (p,q) => Math.hypot(q[0]-p[0],q[1]-p[1]);
export const lerp = (a,b,t) => a.map((v,i)=>v + (b[i]-v)*t);
export const box2 = (p,w,d,a=0) =>
  [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>at(p,a,x*w/2,z*d/2));
const area = P => P.reduce((s,[x,z],i)=>s+x*P[(i+1)%P.length][1]-z*P[(i+1)%P.length][0],0);
const m = new T.Matrix4(), rgb = new T.Color();
const xyz = (p,y) => [p[0],y,p[1]];

// Vertices are shared inside each flat face, never across a crease.
export class Batch {
  positions=[]; colors=[]; indices=[];
  face(points, color, k=1) {
    const i=this.positions.length/3;
    rgb.setHex(color).multiplyScalar(k);
    for(const p of points) {
      this.positions.push(...p);
      this.colors.push(rgb.r,rgb.g,rgb.b);
    }
    for(let j=2;j<points.length;j++) this.indices.push(i,i+j-1,i+j);
  }
  mesh(material) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setIndex(this.indices); g.computeVertexNormals();
    return new T.Mesh(g,material);
  }
}

export class Blocks {
  constructor(c, part, y=part.y) {
    this.c=c; this.part=part; this.y=y; this.fit=c.w.fit;
    this.batches=new Map(); this.layer='structure';
  }
  get batch() {
    if(!this.batches.has(this.layer)) this.batches.set(this.layer,new Batch());
    return this.batches.get(this.layer);
  }
  flush() {
    const {w,material}=this.c;
    for(const [layer,batch] of this.batches) {
      if(!batch.indices.length) continue;
      const mesh=batch.mesh(material(layer));
      mesh.name=this.part.id+' / '+layer;
      Object.assign(mesh.userData,{part:this.part.id,layer});
      mesh.castShadow=layer!=='marks' && layer!=='surrounds';
      mesh.receiveShadow=layer!=='surrounds';
      w.g.add(mesh);
      if(layer==='panel') this.c.panel=mesh;
    }
    this.batches.clear();
  }
  // Leave an actual obstruction in the walking model, including thin
  // shafts of freestanding arches. Recessed and overhead work adds none.
  stop(P) {
    const L=this.c.lay;
    if(P.some(([x,z])=>L.shapeOf(x,z))) L.block(P);
  }
  record(p,w,d,y,h,a,color,what='block',tilt=0) {
    if(!this.fit) return;
    m.makeRotationFromEuler(new T.Euler(0,-a,tilt,'YXZ'));
    stone(this.fit,[-w/2,-h/2,-d/2],[w/2,h/2,d/2],m.elements,
      xyz(p,this.y+y+h/2),{what,tone:color,of:this.part.id+'-'+this.fit.stones.length});
  }
  // Closed, convex, possibly tapered or raked prism. The winding of a
  // plan is opposite to the winding of the top face seen from above.
  shell(low,high,color) {
    const b=this.batch;
    b.face(low,color,.72);
    for(let i=0;i<low.length;i++) {
      const j=(i+1)%low.length;
      b.face([low[i],high[i],high[j],low[j]],color,.94);
    }
    b.face(high.reverse(),color);
  }
  slab(P,y,h,color,top=P) {
    if(area(P)<0) { P=P.slice().reverse(); top=top.slice().reverse(); }
    this.shell(P.map(p=>xyz(p,y+this.y)),top.map(p=>xyz(p,y+h+this.y)),color);
  }
  box(p,w,d,y,h,color=C.stone,a=0,what) {
    const P=box2(p,w,d,a);
    this.slab(P,y,h,color);
    this.record(p,w,d,y,h,a,color,what);
  }
  bar(p,q,d,y,h,color=C.stone,what) {
    this.box(lerp(p,q,.5),len(p,q),d,y,h,color,angle(p,q),what);
  }
  // Level vertical ends keep a stair cheek flush with both landings.
  rake(p,q,w,y0,y1,h,color,what) {
    const a=angle(p,q), P=box2(lerp(p,q,.5),len(p,q),w,a);
    const lift=(v,i)=>xyz(v,this.y+((i===1||i===2)?y1:y0));
    const base=P.map(lift);
    this.shell(base,base.map(([x,y,z])=>[x,y+h,z]),color);
    this.record(lerp(p,q,.5),Math.hypot(len(p,q),y1-y0),w,(y0+y1)/2,h,a,color,what,Math.atan2(y1-y0,len(p,q)));
  }
  drum(p,r,y,h,color=C.stone,n=12,r2=r,a=0,what) {
    const loop=R=>Array.from({length:n},(_,i)=>at(p,a+2*Math.PI*i/n,R));
    this.slab(loop(r),y,h,color,loop(r2));
    this.record(p,2*Math.max(r,r2),2*Math.max(r,r2),y,h,a,color,what);
  }
  ring(p,r,w,y,h,color=C.light,start=0,end=360,n=Math.ceil((end-start)*r/110)) {
    for(let i=0;i<Math.max(n,3);i++) {
      const a=start+(end-start)*i/Math.max(n,3), b=start+(end-start)*(i+1)/Math.max(n,3);
      this.slab([polar(p,r-w,a),polar(p,r,a),polar(p,r,b),polar(p,r-w,b)],y,h,color);
    }
  }
  // Extrude a section in the vertical plane running from left to right.
  section(p,a,profile,d,color) {
    // Positive winding in (horizontal, height) points to local +Z.
    if(area(profile)<0) profile=profile.slice().reverse();
    const pts=v=>profile.map(([u,h])=>xyz(at(p,a,u,v),this.y+h));
    this.shell(pts(-d/2).reverse(),pts(d/2).reverse(),color);
  }
  footing(p,w,d,h,a=0) {
    this.box(p,w,d,-h,h,C.base,a,'footing');
    this.fit?.decks.push({y:this.y,P:box2(p,w,d,a)});
  }
}
