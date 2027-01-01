// Three Signs and Behind the Veil. The sight itself has a closed, emissive section.
// The dust along its path and the caustics across the glass share one
// transparent draw per room, underneath the opaque figures and fittings.
import * as T from '../../three.js';
import { at, lerp, len } from './kit.js';
import { luminous } from './zenith-instruments.js';

const gold=0xffb63a;
const signs=[
  [0xfffcea,0xffce74,0xffad28],
  [0xfaffff,0xfff2ca,0xbadfff],
  [0xfffbdb,0xffdf98,0xffc35a],
];

// Carry the falloff as vertex alpha in the viewer, Explore and the
// exported model. A soft pool and a beam share the same buffer.
class Scattering {
  positions=[];
  colours=[];
  indices=[];
  get count(){return this.positions.length/3;}
  point([x,z],y,c,a) {
    const i=this.count;
    this.positions.push(x,y,z);
    this.colours.push(c.r,c.g,c.b,a);
    return i;
  }
  mesh(material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colours,4));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.renderOrder=1;
    return mesh;
  }
}

export function dust(k) {
  if(!k.batches.has('steam')){
    const m=k.c.material('steam');
    m.name='Light in suspension';
    m.blending=T.AdditiveBlending;
    m.side=T.DoubleSide;
    m.forceSinglePass=true;
    m.fog=false;
    m.opacity=1;
    k.batches.set('steam',new Scattering());
  }
  return k.batches.get('steam');
}

// Concentric rings of decreasing brightness. A tilted disk stands in
// the plane of its own lens, a level one follows the receiving surface.
export function pool(k,p,y,a,w,h,color,power,tilt=0) {
  const b=dust(k),c=new T.Color(color),n=24;
  const centre=b.point(p,k.y+y,c,power);
  const dx=Math.cos(tilt),dy=Math.sin(tilt);
  for(const [r,alpha] of [[.17,.77],[.37,.39],[.63,.132],[1,0]]){
    const start=b.count;
    for(let i=0;i<n;i++){
      const u=2*Math.PI*i/n,x=r*w*Math.cos(u),v=r*h*Math.sin(u);
      const j=b.point(at(p,a,x,v*dx),k.y+y+v*dy,c,alpha*power);
      const l=start+(i+1)%n;
      if(r===.17)b.indices.push(centre,l,j);
      else b.indices.push(j-n,l,j,j-n,l-n,l);
    }
  }
}

// Two incandescent faces on the instrument axis. A shared ring of
// amber glass joins the white-hot poles. Bake the heat into the actual
// sphere so even the small globes keep a curved profile in the model.
export function solarCore(k,p,y,r,a){
  const R=.62*r,n=r>1.8?20:14,sides=2*n;
  k.record(p,2*R,2*R,y-R,2*R,a,0xffc243,'globe');
  luminous(k,()=>{
    const b=k.batch;
    const rim=new T.Color(0xff7409),golden=new T.Color(0xffc229);
    const white=new T.Color(0xfffbc9),c=new T.Color();
    let prev;
    for(let j=0;j<=n;j++){
      const t=Math.PI*j/n,d=Math.cos(t),s=Math.sin(t);
      const ring=[];
      for(let i=0;i<(j===0||j===n?1:sides);i++){
        const u=Math.PI*2*i/sides,h=s*Math.sin(u),w=s*Math.cos(u);
        const [x,z]=at(p,a,w*R,d*R);
        // Follow the same sixteen radial flutes as the bronze setting.
        const v=Math.abs(d)+.105*s*(Math.sin(16*u+4*d)*.63+Math.sin(7*u-3*d)*.37);
        c.copy(rim).lerp(golden,T.MathUtils.smoothstep(v,0,.68))
          .lerp(white,T.MathUtils.smoothstep(v,.64,.977));
        ring.push(b.positions.length/3);
        b.positions.push(x,k.y+y+h*R,z);
        b.colors.push(c.r,c.g,c.b);
      }
      if(j)for(let i=0;i<sides;i++){
        const a=prev[i%prev.length],h=ring[(i+1)%ring.length];
        if(j<n)b.indices.push(a,ring[i],h);
        if(j>1)b.indices.push(a,h,prev[(i+1)%sides]);
      }
      prev=ring;
    }
  });
  // A thin corona on both faces of the frame. Keep its bright centre
  // behind the orb, so the rim stays distinct at close range.
  for(const side of [-1,1]){
    const q=at(p,a,0,side*.324*r);
    pool(k,q,y,a,1.97*r,1.97*r,0xff9c18,.73,Math.PI/2);
    pool(k,q,y,a,1.13*r,1.13*r,0xffdb56,.85,Math.PI/2);
  }
  pool(k,p,y,a+Math.PI/2,1.57*r,1.57*r,0xffae2e,.49,Math.PI/2);
}

export function focus(k,p) {
  // The intense contact patch blooms into a much fainter ring across
  // the twelve engraved points. Its reflection stays on the glass.
  pool(k,p,.068,0,5.65,5.65,gold,.41);
  pool(k,p,.178,0,2.06,2.06,0xffe689,.68);
  for(const a of [0,Math.PI/2]){
    pool(k,p,.17,a,1.76,1.18,gold,.44,Math.PI/2);
    pool(k,p,.17,a,.19,2.06,0xfff3a0,.47,Math.PI/2);
  }
}

export function beam(k,p,y,a,hub,i) {
  const [core,fringe,halo]=signs[i];
  // All three upper tangents reach the same optical plane. Narrow
  // the copper-yellow shoulder towards the centre in both dimensions.
  luminous(k,()=>{
    const shape=[[-.51,0,core],[.51,0,core],[1,-.69,fringe],[.61,-1.6,fringe],
      [-.61,-1.6,fringe],[-1,-.69,fringe]];
    const section=(p,h,r)=>shape.map(([u,v])=>{
      const [x,z]=at(p,a,u*r);
      return [x,k.y+h+v*r,z];
    });
    const source=section(p,y+.176,.091),end=section(hub,.171,.047);
    for(let j=0;j<shape.length;j++){
      const l=(j+1)%shape.length;
      k.batch.face([source[j],end[j],end[l],source[l]],shape[j][2]);
    }
    k.batch.face(source,core);
    k.batch.face(end.reverse(),core);
  });
  const b=dust(k),c=new T.Color(halo);
  const d=len(p,hub);
  // Intersecting horizontal and vertical fans read from above and from
  // the ground. Each ends at the same receiver, behind its bezel.
  for(const plane of ['horizontal','vertical','reflection']){
    const v=plane==='vertical',floor=plane==='reflection';
    const rows=floor?[[0,1.39,.51],[3.3,1.62,.32],[8,.68,.18],[10.91,.65,.09],[13.25,1.01,.21],[16,1.21,0]]:
      [[0,.59,.38],[3.65,.46,.28],[8,.54,.27],[11,.59,.26],[17,.74,.21],[d-2,1.1,.39],[d,.87,.29]];
    const profile=[[-1,0],[-.55,.21],[-.24,.65],[0,1],[.24,.65],[.55,.21],[1,0]];
    const n=profile.length;
    for(const [r,width,power] of rows){
      const q=lerp(hub,p,r/d),h=floor?.061:.132+(y-.023)*r/d;
      for(const [j,[u,strength]] of profile.entries()){
        const offset=u*width;
        const b0=b.point(at(q,a,v?0:offset),k.y+h+(v?offset:0),c,power*strength);
        if(j&&r)b.indices.push(b0-n-1,b0-n,b0,b0-n-1,b0,b0-1);
      }
    }
  }
  // A reflection lies on the first glass pane and again at the foot
  // of the instrument. Keep the dark globe's face free of the flare.
  pool(k,lerp(hub,p,12.84/d),.058,a,2.31,.68,halo,.24);
  pool(k,p,.024,a,4.11,4.11,halo,i===0?.24:.14);
  const start=lerp(p,hub,[.73,.36,1.2][i]/d);
  const size=[1.21,1.32,.82][i];
  pool(k,start,y,a,size,size,fringe,.48,Math.PI/2);
  pool(k,start,y,a,size*2.41,.142,fringe,.43,Math.PI/2);
}

export function thresholdGlow(k,p,y,a,r){
  pool(k,p,y,a,r,r*.82,gold,.32);
}
