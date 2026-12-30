// The review runs offline without loading a game, its saves, sky, or post
// effects. Use the same sea level and shoreline callbacks as Explore.
// R is the wash against a bank, G the shadow cast by a pier, B a ship.
import * as T from '../../js/three.js';
import { WATER } from '../../js/halls/sea/kit.js';

function depthChart(lay) {
  const bounds=new T.Box2();
  for(const room of lay.P) for(const v of room.outline) bounds.expandByPoint(new T.Vector2(...v));
  bounds.expandByScalar(70);
  const {x:x0,y:z0}=bounds.min,{x:w,y:h}=bounds.getSize(new T.Vector2());
  const canvas=document.createElement('canvas'),s=1536/Math.max(w,h);
  canvas.width=Math.ceil(w*s);canvas.height=Math.ceil(h*s);
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.translate(-x0,-z0);
  ctx.globalCompositeOperation='lighten';
  let offshore=false;
  const chart=new T.CanvasTexture(canvas);
  chart.flipY=false;
  const spot=(x,z,w,d,a,col)=>{
    ctx.save();
    ctx.translate(x,z);ctx.rotate(-a);ctx.scale(w,d);
    const grad=ctx.createRadialGradient(0,0,.17,0,0,1);
    grad.addColorStop(0,col);grad.addColorStop(1,'#000');
    ctx.fillStyle=grad;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  };
  return {
    chart,area:new T.Vector4(x0,z0,1/w,1/h),
    shore(p,P){
      ctx.beginPath();
      for(const [x,z] of P) ctx.lineTo(x+p.x,z+p.z);
      ctx.closePath();
      ctx.lineJoin='round';
      for(let i=20;i>0;i--) {
        ctx.lineWidth=i*.45+i*i*.018;
        ctx.strokeStyle='rgb('+(254-i*12)+',0,0)';
        ctx.stroke();
      }
      ctx.fillStyle='#ff0000';ctx.fill();
    },
    surroundings(){offshore=true;},
    shadow:(x,z,w,d,a=0)=>spot(x,z,w,d,a,offshore?'#0000e0':'#00e000'),
  };
}

// Wind shears three scales of small ripples over the reflected geometry.
const frag=`
varying vec3 point;
uniform vec3 edge;
uniform sampler2D depthMap, mirror, noiseMap;
uniform vec4 region;
uniform mat4 reflected;
uniform float weight, density, t;
uniform bool fleet;
void main() {
  vec2 p=point.xz, drift=vec2(.012,-.023)*t;
  vec2 swell=texture2D(noiseMap,p*.003+drift*.2).rg;
  vec2 a=texture2D(noiseMap,p*vec2(.011,.028)+drift*.42+swell*.007).rg-.5;
  vec2 b=texture2D(noiseMap,mat2(.95,-.31,.31,.95)*p*vec2(.032,.048)-drift*.74+a*.009).gb-.5;
  vec2 c=texture2D(noiseMap,p*vec2(.059,.12)+drift+b*.011).rb-.5;
  vec2 N=vec2(.43,.69)*(a*.6+b*.37+c*.28);
  vec3 look=normalize(cameraPosition-point);
  vec3 up=normalize(vec3(N.x,1.,N.y));
  vec3 ray=reflect(-look,up);
  float fresnel=pow(1.-clamp(dot(look,up),0.,1.),3.);
  vec2 at=(p-region.xy+N*1.7)*region.zw;
  vec3 chart=texture2D(depthMap,at).rgb;
  if(fleet) chart.g=max(chart.g,chart.b);
  vec3 bed=mix(vec3(.018,.061,.076),vec3(.038,.164,.161),swell.r);
  bed=mix(bed,vec3(.243,.339,.281),smoothstep(.08,.94,chart.r));
  vec3 light=mix(edge,vec3(.121,.208,.254),smoothstep(.03,.91,ray.y));
  if(weight>.5){
    vec4 proj=reflected*vec4(point,1.);
    vec2 uv=proj.xy/proj.w*.5+.5+N*vec2(.073,.142);
    vec2 rim=min(uv,1.-uv);
    light=mix(light,texture2D(mirror,uv).rgb,smoothstep(0.,.066,min(rim.x,rim.y))*.88);
  }
  vec3 col=mix(bed,light,clamp(.235+.72*fresnel+N.y,.05,.94));
  float sun=clamp(dot(ray,normalize(vec3(-.5,.51,-.72))),0.,1.);
  col+=vec3(1.,.94,.84)*(.17*pow(sun,19.)+1.21*pow(sun,281.));
  col*=(1.-chart.g*.74)*(.98+.56*N.y+.24*b.x);
  float crest=chart.r+b.x*.17+.023*sin(t*2.+a.y*6.);
  float edgeLine=1.-smoothstep(.01,.071,abs(crest-.684));
  float trail=1.-smoothstep(.007,.028,abs(crest-.414));
  float wash=.61*edgeLine+.27*trail+.81*smoothstep(.61,.94,crest);
  col=mix(col,vec3(.81,.85,.78),min(.95,wash)*smoothstep(-.18,.28,c.x+a.x*.69)*(1.-.71*chart.g));
  float d=distance(cameraPosition,point);
  col=mix(col,edge,1.-exp(-d*d*density*density*.87));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;
function waves(){
  const data=new Uint8Array(128*128*4);
  let n=148;
  for(let i=0;i<data.length;i++) {
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    data[i]=n>>>24;
  }
  const tex=new T.DataTexture(data,128,128);
  tex.generateMipmaps=true;tex.needsUpdate=true;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  return tex;
}
export function tide(lay){
  const map=depthChart(lay),noise=waves();
  const flip=new T.PerspectiveCamera(),buffer=new T.WebGLRenderTarget(1,1);
  const u={depthMap:{value:map.chart},noiseMap:{value:noise},region:{value:map.area},
    mirror:{value:buffer.texture},reflected:{value:new T.Matrix4()},edge:{value:new T.Color(0xa5b6b9)},
    fleet:{value:true},weight:{value:0},density:{value:.004},t:{value:0}};
  const mesh=new T.Mesh(new T.PlaneGeometry(3600,3600),new T.ShaderMaterial({
    uniforms:u,fragmentShader:frag,
    vertexShader:`varying vec3 point;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`
  }));
  mesh.rotation.x=-Math.PI/2;mesh.position.y=WATER;
  mesh.name='Brine';
  // The oblique near plane cuts the keel off at the surface. Capturing
  // below the surface would otherwise mirror the footings over the deck.
  const normal=new T.Vector3(0,1,0);
  function reflect(renderer,camera,scene,sky,view) {
    u.t.value=view.time??0;
    u.density.value=scene.fog.density;
    mesh.visible=view.water!==false;
    u.fleet.value=!view.cut && view.surrounds!==false;
    u.weight.value=0;
    if(!mesh.visible || view.cut || view.fast || camera.position.y<=WATER || view.pitch>1.32 || view.radius>180)return;
    const {width,height}=renderer.domElement;
    const s=Math.min(.56,960/width);
    buffer.setSize(Math.ceil(width*s),Math.ceil(height*s));
    flip.position.copy(camera.position);
    flip.position.y=2*WATER-camera.position.y;
    flip.up.set(0,1,0).transformDirection(camera.matrixWorld).reflect(normal);
    flip.lookAt(camera.getWorldDirection(new T.Vector3()).reflect(normal).add(flip.position));
    flip.updateMatrixWorld();
    flip.projectionMatrix.copy(camera.projectionMatrix);
    u.reflected.value.multiplyMatrices(flip.projectionMatrix,flip.matrixWorldInverse);
    const plane=new T.Plane(normal.clone(),-WATER).applyMatrix4(flip.matrixWorldInverse);
    const c=new T.Vector4(...plane.normal,plane.constant),e=flip.projectionMatrix.elements;
    const q=new T.Vector4(Math.sign(c.x)/e[0],Math.sign(c.y)/e[5],-1,(1+e[10])/e[14]);
    c.multiplyScalar(2/c.dot(q));
    e[2]=c.x;e[6]=c.y;e[10]=c.z+1;e[14]=c.w;
    mesh.visible=false;
    sky.position.copy(flip.position);
    renderer.setRenderTarget(buffer);renderer.render(scene,flip);renderer.setRenderTarget(null);
    sky.position.copy(camera.position);
    mesh.visible=true;
    u.weight.value=1;
  }
  function dispose(){
    mesh.material.dispose();mesh.geometry.dispose();
    buffer.dispose();noise.dispose();map.chart.dispose();
  }
  return {...map,mesh,noise,reflect,dispose};
}
