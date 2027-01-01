import { made } from './made/made.js';
import { F,at,axis,hoop,light,plinth,rod,sides } from './works.js';
import { plume } from './forge.js';

// Cylinders, two common headers and a handwheel. Register the foot
// of the entire rack so the pipes cannot be walked through.
export const manifold=made('manifold',function manifold(k,p,a,{steam=true,n=3,hot=false}={}){
  const t=axis(p,a),width=3.02*n,half=width*.5-.81;
  plinth(k,p,a,width,3.47,.78);
  for(const y of [2.21,8.66]){
    rod(k,t(-half),t(half),y,y,.82,F.copper,.96);
    for(const v of sides)k.box(t(half*v),.53,1.1,y-.58,1.16,F.iron,a);
  }
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*3.02,q=t(x);
    k.drum(q,.54,.77,9.65,F.copper,10);
    k.drum(q,.88,3.12,4.41,hot?F.rust:F.teal,12,.88,a);
    for(const y of [1.18,3,7.32,10.05])k.drum(q,.95,y,.32,F.iron);
    for(const y of [3.54,6.84])k.drum(q,.917,y,.12,F.brass);
    const r=t(x,1.17);
    k.box(t(x,.97),.35,.89,4.98,.38,F.iron,a);
    hoop(k,r,5.17,.81,.167,.168,F.bronze,a,0,360,16);
    for(const u of [0,Math.PI/3,2*Math.PI/3]){
      const h=.77*Math.sin(u),w=.77*Math.cos(u);
      rod(k,at(r,a,-w),at(r,a,w),5.17-h,5.17+h,.121,F.steel);
    }
    if(hot)light(k,()=>k.drum(q,.45,10.42,.08,F.fire));
    if(steam&&j%2===0)plume(k,q,10.42,1.19,4.04);
  }
});

export const keg=made('keg',function keg(k,p,a,lit=true){
  plinth(k,p,a,3.64,3.64,.61);
  k.drum(p,1.43,.6,2.17,F.rust,12,1.66,a);
  k.drum(p,1.66,2.77,1.11,F.iron,12,1.45,a);
  for(const [r,y] of [[1.53,.83],[1.69,2.36],[1.55,3.59]])k.drum(p,r,y,.21,F.black);
  k.drum(p,1.46,3.88,.09,F.bronze);
  for(let j=0;j<7;j++){
    const q=j?at(p,a+j*Math.PI/3,.819):p;
    const h=3.96+(j%3)*.21;
    k.drum(q,.166,3.91,h-3.89,F.copper,8);
    const head=()=>k.drum(q,.321,h,.167,lit?F.fire:F.steel,8,.287,a);
    if(lit)light(k,head);else head();
  }
});


// The curved shoulder of a steam hood is lofted through five rectangular
// sections. Bronze ribs and a rolled hem follow the exact same sections.
export const hood=made('hood',function hood(k,p,a,s=1){
  const t=(x,z=0)=>at(p,a,x*s,z*s);
  plinth(k,p,a,12*s,8*s,1.23*s,F.iron);
  k.box(p,9.8*s,6.21*s,1.22*s,3.58*s,F.black,a);
  for(const v of sides)k.box(t(4.7*v),2.13*s,7.84*s,1.21*s,3.62*s,F.stone,a);
  const shape=[[4.59,6,4],[5.32,5.94,3.94],[6.15,5.2,3.75],[7.04,3.98,3.12],
    [8.22,2.96,2.64],[9.57,2.47,2.49],[13.53,2.31,2.33]];
  const rim=([y,w,d])=>[t(-w,-d),t(-w,d),t(w,d),t(w,-d)];
  for(let i=1;i<shape.length;i++){
    const u=shape[i-1],v=shape[i],r=rim(u),q=rim(v);
    k.slab(r,u[0]*s,(v[0]-u[0])*s,i===1?F.copper:F.teal,q);
    k.record(p,u[1]*2*s,u[2]*2*s,u[0]*s,(v[0]-u[0])*s,a,F.teal,'hood');
    for(let j=0;j<4;j++)rod(k,r[j],q[j],u[0]*s,v[0]*s,.29*s,F.copper);
    for(const x of [-.62,0,.62])rod(k,t(x*u[1],u[2]),t(x*v[1],v[2]),u[0]*s,v[0]*s,.16*s,F.bronze);
  }
  for(const i of [1,5,6]){
    const [y,w,d]=shape[i];
    k.box(p,2.12*w*s,2.12*d*s,y*s-.12*s,.52*s,F.copper,a);
    k.box(p,2.16*w*s,2.16*d*s,y*s+.2*s,.09*s,F.brass,a);
  }
  k.box(p,4.38*s,4.38*s,13.92*s,.08*s,F.black,a);
  hoop(k,t(0,3.33),2.21*s,3.42*s,.42*s,.72*s,F.bronze,a,-90,90,20);
  for(let j=-3;j<=3;j++){
    const h=1.06+Math.sqrt(8.76-(.81*j)**2);
    light(k,()=>k.box(t(.81*j,3.16),.66*s,.19*s,1.23*s,h*s,j%2?F.fire:F.hot,a));
  }
  plume(k,p,14*s,3.67*s,10.71*s);
});
