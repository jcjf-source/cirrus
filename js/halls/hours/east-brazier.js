// Noon Gate. Every brazier on the climb is a casting from the same
// pattern. The tongues above the coals have individual draughts.
import * as T from '../../three.js';
import { Batch } from '../cathedral/blocks.js';
import { H, at, rod, solid, hoop, turn } from './kit.js';
import { both, course } from './east-frame.js';

// Sweep a tapering polygon around a curved spine. Rings share their
// vertices, so the heat gradient and the silhouette also survive in
// the unanimated model. The furnace bed pins every flame at its root.
class Flames extends Batch {
  lift=[];
  tongue(p,a,y,r,h,seed,n=7){
    const count=n>7?11:8;
    for(let j=0;j<=count;j++){
      const t=j/count,swirl=seed+7.82*t;
      const lean=t*(.113*h+.191*Math.sin(swirl));
      const q=at(p,a,lean,.147*t*Math.sin(swirl*1.7));
      const w=r*(1-.99*t)**.87*(1+.197*Math.sin(swirl));
      const first=this.positions.length/3;
      for(let l=0;l<n;l++){
        const theta=l*Math.PI*2/n;
        const [x,z]=at(q,theta+.619*t+a,w*(1+.131*Math.sin(3*theta+seed)));
        const glare=.82+.18*Math.cos(theta+swirl);
        this.positions.push(x,y+h*t,z);
        this.colors.push(1,.034+glare*.769*(1-t)**1.49,.005+glare*.52*(1-t)**3);
        this.lift.push(Math.round(250*t));
        if(j){
          const m=first+l,b=first+(l+1)%n;
          this.indices.push(m-n,m,b,m-n,b,b-n);
        }
      }
      if(j===count)for(let i=2;i<n;i++)this.indices.push(first,first+i,first+i-1);
    }
  }
  spark(p,y,r){
    const i=this.positions.length/3;
    const [x,z]=p;
    for(const [dx,dy,dz] of [[0,4,0],[1,0,0],[-.5,0,.86],[-.5,0,-.86]]){
      this.positions.push(x+r*dx,y+r*dy,z+r*dz);
      this.colors.push(1,.654,.149);
      this.lift.push(255);
    }
    this.indices.push(i,i+2,i+1, i,i+3,i+2, i,i+1,i+3, i+1,i+2,i+3);
  }
  mesh(material){
    const mesh=super.mesh(material);
    mesh.geometry.setAttribute('lift',new T.Uint8BufferAttribute(this.lift,1,true));
    return mesh;
  }
}

// One time uniform for this level's light batches. Bending the tips
// in the vertex shader keeps the room batches and clock motions intact.
function draught(c){
  const {light}=c;
  if(light.defines?.COURT_FIRE)return;
  const compile=light.onBeforeCompile;
  light.defines={...light.defines,COURT_FIRE:1};
  light.transparent=true;
  light.depthWrite=false;
  light.onBeforeCompile=(shader,renderer)=>{
    compile.call(light,shader,renderer);
    shader.uniforms.uDraught=c.draught;
    const common='uniform float uDraught; varying vec4 vFlame; varying float vHeat;\n';
    shader.vertexShader=common+'attribute float lift;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float wind=dot(position,vec3(1.77,-3.53,2.47));
        vFlame=vec4(position,lift);
        vHeat=abs(normalize(normalMatrix*normal).z);
        float flutter=sin(wind+5.9*uDraught);
        float eddy=cos(1.48*wind+9.1*uDraught);
        transformed+=lift*lift*vec3(.139*flutter+.089*eddy,
          .146*eddy+.139*cos(4.2*uDraught+.72*wind),
          .127*sin(3.84*uDraught-1.13*wind));
        vColor.rgb*=vec3(1.57,1.34,.93)*(1.+.217*flutter+.114*eddy);`);
    shader.fragmentShader=common+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float curling=dot(vFlame.xyz,vec3(6.2,-4.3,4.9))+5.13*uDraught;
        float flame=vFlame.w+.16*sin(curling)+.083*sin(1.93*curling+vFlame.x*4.51);
        float core=smoothstep(.017,.724,vHeat);
        float rise=1.-smoothstep(.27,1.1,flame);
        diffuseColor.rgb*=mix(vec3(1.,.56,.42),vec3(1.72,1.48,1.2),core*rise);
        diffuseColor.a*=vFlame.w>.997?.97:mix(.16,.994,core)*(.27+.73*rise);`);
  };
}

// Evaluate the spill just once on the receiving plinth, metal and
// coals. Keep its reach local, even on a bridge with eight flames.
function firelight(batch,start,[x,z],y,s){
  const xyz=batch.positions,heat=new Uint8Array(xyz.length/3-start);
  for(let i=0;i<heat.length;i++){
    const j=3*(start+i),dx=(xyz[j]-x)/s,dz=(xyz[j+2]-z)/s,h=(xyz[j+1]-y)/s;
    const d=Math.sqrt(dx*dx+dz*dz+(h-3.36)**2);
    const spill=Math.max(0,1-d/3.63);
    // The lip shadows the belly of the bowl. Most of the cast light
    // strikes the rolled metal above it and the pale capstone below.
    const exposed=h>2.41?Math.min(1,.22+2.07*(h-2.41)):h>1.81?.22:.79;
    heat[i]=Math.round(255*exposed*spill**1.56);
  }
  (batch.hearths??=[]).push([start,heat]);
}

export function bowl(k,p,s=1,y=0,a=0) {
  const start=k.batch.positions.length/3;
  const t=(x,z=0)=>at(p,a,s*x,s*z);
  k.box(p,2.31*s,2.31*s,y,.39*s,H.stone,a);
  k.box(p,1.91*s,1.91*s,y+.37*s,.99*s,H.pale,a);
  k.box(p,2.03*s,2.03*s,y+.431*s,.131*s,H.marble,a);
  course(k,p,a,y+1.34*s,2.21*s,2.21*s,.33*s);
  if(!y)solid(k,p,2.45*s,2.45*s,a);
  // Four feet hold the curved shell clear of its square capstone.
  for(let j=0;j<4;j++){
    const u=a+Math.PI*(j+.5)/2;
    const heel=at(p,u,.95*s),rim=at(p,u,.729*s);
    k.box(heel,.334*s,.231*s,y+1.669*s,.124*s,H.bronze,u);
    rod(k,heel,rim,y+1.734*s,y+2.091*s,.163*s,H.brass,.199*s);
    rod(k,rim,at(p,u,1.248*s),y+2.071*s,y+2.581*s,.109*s,H.brass,.148*s);
  }
  k.drum(p,.471*s,y+1.909*s,.117*s,H.bronze,12,.746*s);
  turn(k,p,y,[
    [1.974,.564,H.bronze],[2.095,.88,H.brass],[2.269,1.073,H.bronze],
    [2.418,1.189,H.brass],[2.465,1.218,H.bronze],[2.611,1.231,H.brass],
    [2.663,1.297,H.gold],[2.741,1.313,H.brass],[2.789,1.179,H.bronze],[2.58,1.036],
  ].map(([h,r,c])=>[s*h,s*r,c]),s>1?20:16,a);
  k.record(p,2.626*s,2.626*s,y+1.974*s,.815*s,a,H.brass,'fire bowl');
  for(const v of both)
    hoop(k,t(v*1.179),y+2.294*s,.302*s,.079*s,.132*s,H.bronze,a,0,360,12);
  k.drum(p,1.152*s,y+2.597*s,.111*s,H.ink,20);
  const seed=2.17*p[0]+3.91*p[1];
  for(let i=0;i<4;i++){
    const u=a+i*Math.PI/2+.278;
    const q=at(p,u,s*(.894+.062*Math.sin(seed+i)));
    k.drum(q,.234*s,y+2.691*s,s*(.112+.076*Math.cos(seed+i*4.29)),i%3?H.iron:H.copper,6,.171*s,u);
  }
  firelight(k.batch,start,p,k.y+y,s);
  if(!k.batches.has('light')){
    draught(k.c);
    k.batches.set('light',new Flames());
  }
  const batch=k.batches.get('light'),base=k.y+y+2.649*s;
  batch.tongue(p,a,base,.629*s,s*(1.948+.233*Math.sin(seed)),seed,10);
  for(let j=0;j<7;j++){
    const u=a+seed+j*Math.PI*2/7;
    const q=at(p,u,.639*s),h=s*(1.119+.552*Math.sin(seed+j*3.41));
    batch.tongue(q,u+Math.PI,base,.286*s,h,seed+1.71*j);
    if(j%2)batch.spark(q,base+h+.57*s,.029*s);
  }
}
