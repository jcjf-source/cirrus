// Reuse the lighting maps made by bake-clouds.mjs. The clouds are
// lit at HIGH. Rotate the vault and both low banks to follow the dial.
import * as T from '../../js/three.js';
import { HIGH,PANO } from '../../js/cloudscape.js';

export function courtSky(vertexShader) {
  const loader=new T.TextureLoader();
  const uniforms={sea:{value:null},dome:{value:null},banks:{value:null},
    bearing:{value:new T.Vector3()},rotationToSky:{value:new T.Matrix3()}};
  for(const name of ['zenith','middle','edge','sun','lightCloud','shadeCloud','darkCloud'])
    uniforms[name]={value:new T.Color()};
  const material=new T.ShaderMaterial({
    vertexShader,uniforms,side:T.BackSide,depthWrite:false,
    fragmentShader:`
      varying vec3 direction;
      uniform sampler2D sea,dome;
      uniform vec3 bearing,zenith,middle,edge,sun,lightCloud,shadeCloud,darkCloud;
      uniform mat3 rotationToSky;
      ${PANO}
      vec3 billow(vec4 cloud,float strength){
        float s=cloud.r*cloud.r*strength;
        return mix(mix(darkCloud,shadeCloud,cloud.g*cloud.g),lightCloud,min(1.,s))
          +sun*max(0.,s-1.)*.6;
      }
      void main(){
        vec3 ray=normalize(direction);
        float c=max(dot(ray,bearing),0.),altitude=ray.y;
        vec3 n=rotationToSky*ray;
        // A lookup across the longitude wrap must keep the full detail.
        vec4 vapor=textureLod(dome,panoOf(normalize(n)),0.);
        vec3 sky=mix(edge,middle,smoothstep(.0,.31,altitude));
        sky=mix(sky,zenith,smoothstep(.16,.79,altitude));
        sky=mix(sky,billow(vapor,2.02),vapor.a);
        sky+=sun*(.28*pow(c,5.)+.69*pow(c,32.)+1.96*pow(c,370.)
                 +vapor.b*vapor.a*pow(c,3.)*.37);
        // Ray intersections with two layers below the island. Lift the
        // nearest layer over the deeper one using its baked height map.
        float below=max(0.,-altitude);
        vec3 walk=rotationToSky*cameraPosition;
        vec2 xz=n.xz/max(.033,-n.y);
        vec2 uv=(walk.xz+xz*(walk.y+62.))*.0022;
        vec4 nearBank=texture2D(sea,uv);
        nearBank=texture2D(sea,uv-xz*nearBank.b*.026);
        vec4 farBank=texture2D(sea,(walk.xz+xz*(walk.y+148.))*.00188+.37);
        vec4 deepBank=texture2D(sea,(walk.xz+xz*(walk.y+207.))*.00077-.13);
        vec3 cloud=mix(mix(darkCloud,shadeCloud,.53),billow(deepBank,.97),.62);
        cloud=mix(cloud,billow(farBank,.93),.26+farBank.a*.63);
        cloud=mix(cloud,billow(nearBank,1.22),nearBank.a);
        cloud+=sun*(.112*pow(c,3.)+.018);
        vec3 horizon=mix(edge,sky,.68);
        vec3 col=mix(horizon,cloud,smoothstep(.0,.25,below));
        col=mix(col,sky,smoothstep(-.019,.069,altitude));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `
  });
  function change(pal){
    const U=uniforms,d=U.bearing.value.fromArray(pal.light.dir).normalize();
    // Keep the horizon level. Only scale the sky's vertical coordinate.
    const yaw=Math.atan2(HIGH.z,HIGH.x)-Math.atan2(d.z,d.x);
    const stretch=Math.hypot(d.x,d.z)*HIGH.y/(d.y*Math.hypot(HIGH.x,HIGH.z));
    const a=Math.cos(yaw),b=Math.sin(yaw);
    U.rotationToSky.value.set(a,0,-b,0,stretch,0,b,0,a);
    U.sun.value.setHex(pal.sun);
    [U.zenith,U.edge,U.middle].forEach((u,i)=>u.value.setHex(pal.sky[i]));
    [U.lightCloud,U.shadeCloud,U.darkCloud].forEach((u,i)=>u.value.setHex(pal.cloud[i]));
    return material;
  }
  const cloudlets=banks(uniforms);
  const ready=Promise.all(['clouds','vault','banks'].map(async(name,i)=>{
    const texture=await loader.loadAsync(globalThis.courtClouds?.[i]??name+'.webp');
    texture.flipY=false;
    texture.wrapS=T.RepeatWrapping;
    if(i===0)texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=4;
    uniforms[['sea','dome','banks'][i]].value=texture;
  }));
  return {change,ready,cloudlets};
}

// A single instanced draw for cloud seen on edge, between the skirts of
// the islands. Fade the bank as the camera approaches or passes over it.
// Lift only the far ring above floor level, keeping all sightlines open.
function banks(uniforms) {
  const base=new T.PlaneGeometry(),g=new T.InstancedBufferGeometry();
  g.index=base.index;g.attributes=base.attributes;
  const places=[];
  for(const [n,d,h,w] of [[26,406,-19,187],[27,267,-29,124],[23,165,-27,67],[14,84,-26,50]]){
    for(let i=0;i<n;i++){
      const t=(i+.24*Math.sin(4*i))*Math.PI*2/n+d,r=d+Math.cos(i*2.86)*w*.22;
      places.push(r*Math.sin(t),h+w*.087*Math.cos(2.7*i),r*Math.cos(t),w*(.97+.316*Math.sin(i*8.9)));
    }
  }
  g.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(places),4));
  g.instanceCount=places.length/4;
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 place;
      varying vec2 vCell;
      varying float vAlpha,vSun;
      uniform vec3 bearing;
      void main(){
        float j=mod(float(gl_InstanceID)*5.,8.);
        vec3 dir=place.xyz-cameraPosition;
        vec3 front=normalize(dir);
        vec3 right=normalize(vec3(-front.z,0.,front.x));
        float bright=dot(bearing,right);
        vec2 local=uv;
        if(bright<0.)local.x=1.-local.x;
        vCell=(clamp(local,.003,.997)+vec2(mod(j,4.),floor(j/4.)))*vec2(.25,.5);
        vec3 pt=place.xyz+place.w*(position.x*right+vec3(0.,position.y*.622,0.));
        vAlpha=smoothstep(.38,1.28,length(dir)/place.w)*(1.-smoothstep(.58,.9,abs(front.y)));
        vSun=max(dot(bearing,front),0.);
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,
    fragmentShader:`
      uniform sampler2D banks;
      uniform vec3 lightCloud,shadeCloud,darkCloud,sun;
      varying vec2 vCell;
      varying float vAlpha,vSun;
      void main(){
        vec4 s=texture2D(banks,vCell);
        float a=s.a*vAlpha;
        if(a<.01)discard;
        vec3 shade=mix(darkCloud,shadeCloud,.41+.54*s.g*s.g);
        vec3 lit=mix(shade,lightCloud,min(1.,s.r*s.r*1.14));
        lit+=sun*(.18+.44*(1.-s.a))*pow(vSun,4.);
        gl_FragColor=vec4(lit,.79*a);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(g,material);
  mesh.frustumCulled=false;
  mesh.renderOrder=-1;
  return mesh;
}
