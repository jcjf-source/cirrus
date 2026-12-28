// Where the floor of a hall ends: the outline of its rooms and bridges taken together. What lies inside another room is
// taken away first, which leaves one outer line and no seam across a doorway. Edges run clockwise on the screen.
const {abs,hypot,max,min,round}=Math;
const eps=1e-7;
const key=([x,z])=>round(x*1e5)+'/'+round(z*1e5);
export const area=loop=>loop.reduce((sum,[x,z],i)=>{
  const [u,v]=loop[(i+1)%loop.length];
  return sum+x*v-z*u;
},0)/2;

function buried([x,z],dx,dz,other,prefer){
  let a=0,b=1;
  for(let i=0;i<other.length;i++){
    const [u,v]=other[i],[p,q]=other[(i+1)%other.length];
    const ex=p-u,ez=q-v;
    const side=ex*(z-v)-ez*(x-u),change=ex*dz-ez*dx;
    if(abs(change)<eps){
      if(side < -eps || (abs(side)<eps && prefer && ex*dx+ez*dz>0))return;
    }else if(change>0)a=max(a,-side/change);
    else b=min(b,-side/change);
    if(a>=b-eps)return;
  }
  return [a,b];
}

export function boundary(loops){
  const edges=[],links=new Map();
  for(const [i,poly] of loops.entries()){
    if(area(poly)<=0)throw Error('Backwards room '+i);
    for(const [j,p] of poly.entries()){
      const [x,z]=p,[u,v]=poly[(j+1)%poly.length],dx=u-x,dz=v-z;
      const at=t=>[x+dx*t,z+dz*t];
      const cover=loops.flatMap((q,k)=>{
        if(i===k)return [];
        const c=buried(p,dx,dz,q,i<k);
        return c?[c]:[];
      }).sort((a,b)=>a[0]-b[0]);
      let t=0;
      for(const [from,to] of [...cover,[1,1]]){
        if((from-t)*hypot(dx,dz)>1e-5){
          const a=at(t),b=at(from),e={a,b,owner:i};
          if(links.has(key(a)))throw Error('Ambiguous stone edge '+key(a));
          links.set(key(a),e);
          edges.push(e);
        }
        t=max(t,to);
      }
    }
  }
  const paths=[];
  while(links.size){
    const head=links.keys().next().value,points=[];
    let k=head;
    do{
      const e=links.get(k);
      if(!e) throw Error('Broken stone edge at '+k);
      links.delete(k);
      points.push(e.a);
      k=key(e.b);
    }while(k!==head);
    paths.push(points);
  }
  if(paths.filter(p=>area(p)>0).length!==1)throw Error('Separate pieces of floor');
  paths.sort((a,b)=>area(b)-area(a));
  return {edges,paths};
}

export function outlines({P,B}){
  const loops=P.map(p=>p.hull.map(h=>[p.x+h.nx*h.d+h.nz*h.lo,p.z+h.nz*h.d-h.nx*h.lo]).reverse());
  for(const b of B){
    const a=P[b.a],c=P[b.b],x=c.x-a.x,z=c.z-a.z,f=b.w/hypot(x,z);
    loops.push([[a.x+z*f,a.z-x*f],[c.x+z*f,c.z-x*f],[c.x-z*f,c.z+x*f],[a.x-z*f,a.z+x*f]]);
  }
  return loops;
}
