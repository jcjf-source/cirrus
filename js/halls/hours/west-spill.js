// Gold sand at the three burst glasses. All coordinates are local to
// the foot of the glass and its crack points along positive Z.
import { at, H } from './kit.js';

export const tread=i=>({w:6.38-i*.195,z:3.675-i*.48,h:.165*(i+1),arc:1-.168*i});
const noise=t=>.5+.5*Math.sin(84.1*Math.sin(t*3.39)+31*t);
const mix=(a,b,t)=>a+(b-a)*t;

// A few separate threads accelerate away from a lip. Each loses area
// as it falls. Scattered grains stand clear of the dense part of the jet.
function cascade(k,pt,start,end,r,seed,rich){
  const [x,y,z]=start,[X,Y,Z]=end;
  const strand=(t,s)=>{
    const h=t*(.28+.72*t);
    return [mix(x,X,t)+s*r*(.87+t),mix(y,Y,h),mix(z,Z,t)-s*.074*r];
  };
  const strands=rich?[0,-.81,.67]:[0,-.82];
  for(const s of strands){
    let last;
    for(let j=0;j<=9;j++){
      const t=j/9,[u,b,v]=strand(t,s);
      const thick=s===0?.52+.14*noise(j-seed):.122*noise(j+seed);
      const w=r*thick/(1+.89*t);
      const row=Array.from({length:7},(_,i)=>{
        const a=i*2*Math.PI/7,d=w*(.86+.26*noise(j+seed+17*i));
        return pt(u+Math.sin(a)*d,b,v+Math.cos(a)*d*.74);
      });
      if(last&&(s===0||noise(seed+s+j)>.397))for(let i=0;i<7;i++){
        const n=(i+1)%7;
        k.batch.face([last[i],row[i],row[n],last[n]],H.sand,.93+.22*noise(seed+i));
      }
      last=row;
    }
  }
  for(let i=1;i<=(rich?168:29);i++){
    const phase=Math.floor(128*noise(i+seed))%128;
    const t=phase/128,s=(i%2?1:-1)*(.18+.98*noise(38*i));
    // The drop at a broken lip has a forward component. Give the
    // entire grain the same trajectory so the facets move together.
    const from=pt(...strand(0,s)),to=pt(...strand(1,s));
    const travel=[phase,...to.map((v,j)=>v-from[j])];
    const [u,b,v]=strand(t,s),d=r*(.07+.101*noise(seed-i));
    const q=v+d*noise(19*i)*4;
    const top=pt(u,b+2*d,q),tip=pt(u,b-d,q);
    const rim=[pt(u-d,b,q),pt(u,b,q+d),pt(u+d,b,q),pt(u,b,q-d)];
    for(let j=0;j<4;j++){
      const n=(j+1)%4;
      k.batch.face([rim[j],rim[n],top],H.sand,1.15,'fall',travel);
      k.batch.face([rim[n],rim[j],tip],H.sand,1,'fall',travel);
    }
  }
}

// A continuous upper surface with a feathered edge. Recess the edge
// below the support and let it disappear against the coaming or step.
function bed(k,pt,n,m){
  let last;
  for(let i=0;i<=n;i++){
    const row=Array.from({length:m+1},(_,j)=>pt(i/n,j*2/m-1));
    if(last)for(let j=0;j<m;j++){
      const light=.96+.074*Math.sin(j*1.83+i*.26)+.047*noise(i*19+j);
      k.batch.face([last[j],row[j],row[j+1],last[j+1]],H.sand,light);
    }
    last=row;
  }
}

function heap(k,pt,x,y,z,w,d,h,seed){
  bed(k,(t,s)=>{
    const v=2*t-1,side=Math.sqrt(1.013-v*v);
    const a=w*s*side*(1+.083*Math.sin(t*26+seed)+.063*Math.sin(t*47+s));
    const ridge=Math.max(0,1-Math.hypot(v,s*side))**1.37;
    return pt(x+a+w*.13*Math.sin(t*6+seed),y+h*ridge-.009,z+v*d);
  },14,12);
}

// Three narrow banks build against the step risers. The main slope
// runs over their lips, burying less of the marble at either side.
function stairSand(k,pt) {
  for(let i=0;i<3;i++){
    const {w,h,z,arc}=tread(i),s=i===1?-1:1;
    const nose=x=>z+.021-arc*(x/w)**2;
    const x=.65+.22*s,y=.43+h;
    heap(k,pt,x,y,nose(x)-.388,1.39-i*.197,.457,.198+i*.031,41+i);
    heap(k,pt,x+.97*s,y,nose(x+.97*s)-.225,.619,.212,.081,i+.75);
    // Detached flecks fade away across each tread, following its arc.
    for(let j=1;j<43;j++){
      const u=x+(j%2?1:-1)*(.644+1.39*noise(j+13*i));
      const z=nose(u)-.176-.256*noise(j*47);
      const d=.017+.044*noise(j*2-i);
      const rim=[pt(u-d,y-.004,z),pt(u,y-.004,z+d),pt(u+d,y-.004,z),pt(u,y-.004,z-d)];
      for(let v=0;v<4;v++)k.batch.face([rim[v],rim[(v+1)%4],pt(u,y+.67*d,z)],H.sand);
    }
  }
  bed(k,(t,s)=>{
    const x=.627+.261*t+.109*Math.sin(11*t);
    const w=.717+.53*t+.121*Math.sin(13*t+s)+.079*Math.sin(34*t);
    const u=s*w,z=2.16+2.43*t;
    const v=Math.hypot(z-2.48,u*1.25);
    const ridge=1.32-.564*v-.084*Math.abs(u)+.023*Math.sin(z*15+u*6);
    return pt(x+u,ridge-.33*s**4-.208*(1-t)**36-.227*t**8,z);
  },31,20);
  heap(k,pt,.981,.026,3.793,1.598,.954,.467,1.32);
  heap(k,pt,1.976,.026,3.841,.882,.589,.163,.33);
  heap(k,pt,-.231,.026,3.964,.965,.624,.145,.44);
}

// Both ledges are cut to their actual polygon, including the rotation
// of the smaller glass in the arcade. This is the radial distance to
// the nearest facet in the local direction of the spill.
function rim(radius,n,angle) {
  const a=2*Math.PI/n;
  return radius*Math.cos(a/2)/Math.cos(angle-a*Math.round(angle/a));
}

export function spill(k,p,a,y,h,r,base,crown){
  const pt=(u,b,v)=>{
    const [x,z]=at(p,a,u,v);
    return [x,k.y+b,z];
  };
  const polar=(R,t,b)=>[R*Math.sin(t),b,R*Math.cos(t)];
  const lip=t=>rim(.983*r,20,a-t+Math.PI/20);
  const step=t=>rim(.96*base,12,a-t);
  const high=y+.099*h;
  cascade(k,pt,[.196*r,y+.207*h,.641*r],polar(.886*r,.254,high+.017),r*.076,7,crown);
  for(const [top,from,to,mid,width] of [[high,()=>r*.693,lip,.254,.343],[y,()=>.929*r,step,.298,.364]]){
    bed(k,(t,s)=>{
      const b=mid+s*width*(1-.38*t+.053*Math.sin(t*14+s));
      const z=mix(from(b),to(b)-.014,t);
      const mound=r*(.112-.063*t)*(1-s*s)+.013*Math.cos(11*s+t);
      return pt(...polar(z,b,top+mound-.023*s**4-.052*Math.abs(s)*t**9));
    },10,16);
  }
  cascade(k,pt,polar(lip(.254)-.021,.254,high+.071),polar(1.091*r,.298,y+.061),
    r*.059,9,crown);
  const drop=polar(step(.298)-.032,.298,y+.065);
  const impact=crown?[.683,1.237,2.517]:polar(base+.197,.345,.177);
  cascade(k,pt,drop,impact,r*.064,15,crown);
  if(crown)stairSand(k,pt);
  else heap(k,pt,impact[0],.023,impact[2],.981,1.18,.319,7);
}
