// Small contact shadows make the grey intersections legible without
// dressing the model. All samples use view space metres so the perceived
// scale of a step stays the same when changing the lens.
import * as T from '../../js/three.js';
const vertexShader=`
  varying vec2 st;
  void main() { st=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const fragmentShader=`
  varying vec2 st;
  uniform sampler2D colour, depth;
  uniform mat4 viewFromClip;
  uniform vec2 pixel;
  uniform float lens, exposure, saturation, contrast, contact;
  uniform vec3 darkTone, lightTone;
  #ifndef TONE_MAPPING
    #include <tonemapping_pars_fragment>
  #endif
  vec3 point(vec2 uv) {
    vec4 q=viewFromClip*vec4(uv*2.-1.,texture2D(depth,uv).r*2.-1.,1.);
    return q.xyz/q.w;
  }
  vec3 tangent(vec3 p,vec2 stepUV){
    vec3 a=point(st+stepUV)-p, b=p-point(st-stepUV);
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    vec3 p=point(st);
    vec3 rgb=texture2D(colour,st).rgb;
    float occlusion=0.;
    if(p.z>-190. && contact>0.) {
      vec3 normal=normalize(cross(tangent(p,vec2(pixel.x,0.)),tangent(p,vec2(0.,pixel.y))));
      float radius=clamp(-p.z*.049,.87,2.9);
      float spread=clamp(lens*radius/-p.z,3.,90.);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float a=noise*6.283;
      vec2 along=vec2(cos(a),sin(a));
      for(int j=0;j<20;j++){
        float t=(float(j)+noise)/20.;
        vec2 s=st+along*pixel*(1.25+spread*t*t);
        vec3 v=point(s)-p;
        float dist=max(.0001,length(v));
        float lit=max(0.,dot(v,normal)/dist-.085);
        occlusion+=lit*(1.-smoothstep(.02,radius,dist));
        along=mat2(-.73737,.67549,-.67549,-.73737)*along;
      }
      occlusion*=.050*(1.-smoothstep(75.,190.,-p.z));
      rgb*=1.-min(.64,occlusion*2.24*contact);
    }
    float corner=length((st-.5)*vec2(1.,.88));
    rgb*=1.035-.15*smoothstep(.2,.78,corner);
    // Explore's ACES curve, cool shadows and warm highlights. The
    // viewer renders to eight bits, so keep the tops of clipped lamps.
    if(exposure>0.) {
      vec3 shoulder=smoothstep(vec3(.82),vec3(1.),rgb);
      rgb=mix(ACESFilmicToneMapping(rgb*exposure),rgb,shoulder);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
    if(exposure>0.) {
      vec3 c=gl_FragColor.rgb;
      float l=dot(c,vec3(.3,.59,.11)), high=max(c.r,max(c.g,c.b));
      float hue=(high-min(c.r,min(c.g,c.b)))/max(.001,high);
      c=mix(vec3(l),c,mix(saturation,1.06,smoothstep(.68,.84,hue)*smoothstep(.25,.5,l+hue*.2)));
      c=max((c-.42)*contrast+.42,c*.8);
      c+=vec3(.024,.026,.035)*pow(1.-clamp(dot(c,vec3(.3,.59,.11)),0.,1.),5.);
      gl_FragColor.rgb=c*mix(darkTone,lightTone,smoothstep(.08,.72,dot(c,vec3(.3,.59,.11))));
    }
  }`;
export function contacts(renderer,camera){
  const tex=new T.DepthTexture(1,1,T.UnsignedIntType);
  const target=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:tex});
  const u={colour:{value:target.texture},depth:{value:tex},pixel:{value:new T.Vector2()},
    viewFromClip:{value:camera.projectionMatrixInverse},lens:{value:0},
    contact:{value:1},exposure:{value:0},saturation:{value:1},contrast:{value:1},
    darkTone:{value:new T.Vector3()},lightTone:{value:new T.Vector3()}};
  const scene=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,vertexShader,fragmentShader,depthTest:false,depthWrite:false
  }));
  quad.frustumCulled=false;scene.add(quad);
  return (world,grade,fast)=>{
    u.exposure.value=grade?.expo??0;
    u.contact.value=fast?0:grade?.ao??1;
    if(grade) {
      u.saturation.value=grade.sat;
      u.contrast.value=grade.con;
      u.darkTone.value.fromArray(grade.low);
      u.lightTone.value.fromArray(grade.high);
    }
    const {width:w,height:h}=renderer.domElement;
    target.setSize(w,h);
    u.pixel.value.set(1/w,1/h);
    u.lens.value=h*.5*camera.projectionMatrix.elements[5];
    renderer.setRenderTarget(target);
    renderer.render(world,camera);
    renderer.setRenderTarget(null);
    renderer.render(scene,ortho);
  };
}
