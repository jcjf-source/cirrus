// A rose assembled from individual curved flags and rubbed bronze strips.
// The metal and the field are flush to within a finger's width. Even on
// the big court the centre is a flat playable surface.
import { T, TAU } from '../../gfx.js';
import { H, steel, bronze } from '../waxworks/forge.js';

const { sin,cos,PI,ceil,max }=Math;
const rubbed=[.452,.324,.195], dark=[.202,.164,.127];
const band=(F,r,w,col=rubbed,h=.061)=>{
  F.put(new T.RingGeometry(r-w*.5,r+w*.5,Math.max(56,Math.ceil(r*13))).rotateX(-H),[0,h,0],col);
};

function strip(F,P,w,col=rubbed,h=.065) {
  const V=[],I=[],U=[];
  for(let i=0;i<P.length;i++) {
    const a=P[max(i-1,0)], b=P[Math.min(i+1,P.length-1)], [x,z]=P[i];
    const dx=b[0]-a[0], dz=b[1]-a[1], k=w*.5/Math.hypot(dx,dz);
    V.push(x+dz*k,h,z-dx*k,x-dz*k,h,z+dx*k);
    U.push(i*.084,0,i*.084,.192);
    if(i) { const j=i*2; I.push(j-2,j-1,j,j-1,j+1,j); }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(V,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  g.setIndex(I); g.computeVertexNormals();
  F.put(g,[0,0,0],col);
}

// A pair of cusp arcs nest in the mouth of the next petal.
function foils(F,n,a,b,k) {
  const step=TAU/n;
  for(let i=0;i<n;i++) {
    const f=F.child([0,0,0],(i+.5)*step);
    for(const s of [-1,1]) {
      const points=Array.from({length:19},(_,i)=>{
        const t=i/18, v=s*step*.48*sin(t*PI)**.76*(1.091-.347*t), r=a+(b-a)*t;
        return [sin(v)*r,cos(v)*r];
      });
      strip(f,points,k*1.44,dark,.057);
      strip(f,points,k,rubbed,.062);
      if(n===8) {
        const inner=points.slice(1,-1).map(([x,z])=>[x*.717,a+(z-a)*.879+.288]);
        strip(f,inner,k*.52,bronze);
      }
    }
    const r=a+(b-a)*.555;
    const mid=f.child([0,0,r]);
    band(mid,k*1.714,k*.664,steel);
    mid.box([0,.05,0],[k*1.567,.053,k*1.565],rubbed,PI/4,.016);
  }
}

function paving(S,x,y,z,rows) {
  const r=rows.at(-1)[0];
  S.add(new T.CylinderGeometry(r,r,.062,144),[x,y+.006,z],{tone:.26,size:4.46});
  let a=.018;
  for(const [j,[b,n,tone]] of rows.entries()) {
    const step=TAU/n;
    for(let i=0;i<n;i++) {
      const d=n===1 ? 0:.027/b, t=(i+(j%2)*.476)*step;
      const g=new T.RingGeometry(a+.013,b-.017,max(3,ceil(116/n)),1,t+d*.5,step-d).rotateX(-H);
      S.add(g,[x,y+.045+S.R(-.002,.002),z],{tone,jit:.129,size:3.48});
    }
    a=b;
  }
}

export function rose(c,p,S,M,yard=false) {
  const {x,y,z}=p, F=M.child([x,y,z]);
  const field=yard ? [[1.413,1,.419],[3.398,12,.468],[5.11,21,.536],[6.339,26,.524],[7.024,26,.405],
    [9.69,28,.461],[10.463,32,.493],[12.75,46,.512],[13.426,48,.393],[14.017,52,.523]]
    : [[1.861,1,.426],[2.53,14,.528],[3.806,18,.449],[4.347,22,.391],[6.303,28,.531],
      [8.049,29,.561],[9.84,36,.491],[10.21,42,.352],[11.363,49,.414],[11.913,40,.552]];
  paving(S,x,y,z,field);
  if(yard) {
    for(const [r,w] of [[.461,.11],[1.368,.152],[5.106,.093],[6.22,.122],[6.875,.211],[7.126,.061],
      [9.752,.133],[10.339,.165],[12.771,.118],[13.177,.176],[13.454,.097],[14,.06]]) band(F,r,w);
    foils(F,8,1.421,6.123,.186);
    foils(F,16,7.181,9.617,.152);
    foils(F,32,10.426,12.618,.119);
  } else {
    for(const [r,w] of [[.46,.086],[.65,.069],[1.82,.119],[1.971,.057],[2.471,.064],[3.8,.163],
      [4.279,.174],[8.068,.046],[9.799,.141],[10.145,.086],[11.267,.146],[11.434,.046],[11.844,.128]]) band(F,r,w);
    foils(F,12,.731,1.761,.081);
    foils(F,24,2.549,3.659,.074);
    // Two opposed lines of running plait, fitted between the fillets.
    for(const s of [-1,1]) {
      const chain=Array.from({length:513},(_,i)=>{
        const a=TAU*i/512, k=10.703+s*cos(32*a)*.382;
        return [sin(a)*k,cos(a)*k];
      });
      strip(F,chain,.094,s>0 ? rubbed:bronze,s>0?.058:.061);
    }
  }
  const n=yard?32:28, k=yard?13.167:10.705;
  for(let i=0;i<n;i++) {
    const f=F.child([0,0,0],i*TAU/n);
    f.rod([0,.042,k],[0,.093,k],i%4?.071:.118,steel,10);
    if(i%4===0) {
      f.box([0,.044,k],[.392,.06,.396],bronze,PI/4);
      f.box([0,.047,yard?6.612:4.107],[.243,.062,.384],rubbed,PI/4);
    }
  }
  for(let i=0;i<12;i++) {
    const a=c.R(TAU),r=c.R(1.071,k+.249);
    c.mark(i%2?'crack':'dust',x+r*sin(a),z+r*cos(a),c.R(2.67,5.94),{y:y+.047});
  }
}

// Twin channels and bronze fishplates. Use these only on level runs,
// ending the line where the flags change course.
export function groove(M,[x,z],[X,Z],y,w=.427,offset=0) {
  const L=Math.hypot(x-X,z-Z), n=ceil(L/2.514);
  const F=M.child([(x+X)/2,y,(z+Z)/2],Math.atan2(X-x,Z-z));
  F.box([offset,.018,0],[w+.287,.029,L],dark,0,.006);
  F.box([offset,.033,0],[w,.017,L],bronze,0,.005);
  for(const s of [-1,1]) F.box([offset+s*(w*.5+.043),.034,0],[.077,.061,L],rubbed,0,.012);
  for(let i=1;i<n;i++) {
    const a=(i/n-.5)*L;
    F.box([offset,.045,a],[w+.222,.061,.143],steel,0,.02);
    for(const s of [-1,1]) F.rod([offset+s*w*.46,.061,a],[offset+s*w*.46,.088,a],.043,bronze,7);
  }
}
