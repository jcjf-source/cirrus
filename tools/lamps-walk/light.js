// Local lights for the walk. Static candle banks use the game's candle field.
// Moving glows are part of the scenery and never enter the combat FX pool.
import { T,TAU } from '../../js/gfx.js';

const {hypot,sin,cos}=Math;
export const amber=0xffac47, ice=0x8ecfff,ember=0xff632d;
const shader=(c,vertex,fragment,uniforms={},extra={})=>{
  if(!c.clock){
    c.clock={value:0};
    c.live.push(({clock})=>{c.clock.value=clock});
  }
  return c.own(new T.ShaderMaterial({
    uniforms:{...uniforms,clock:c.clock},
    vertexShader:'uniform float clock; varying vec2 coords; void main(){ coords=uv;'+vertex+'}',
    fragmentShader:`uniform float clock; varying vec2 coords;
      ${fragment}
      #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,...extra
  }));
};
const world='gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);';

export function glow(c,x,z,r,color=amber,power=.45,y=.085,vertical=false){
  const blend=shader(c,vertical?
    'vec4 pos=modelViewMatrix*vec4(0.,0.,0.,1.); pos.xy+=position.xy; gl_Position=projectionMatrix*pos;':world,`
    uniform vec3 tint; uniform float power;
    void main(){
      vec2 at=(coords-.5)*2.;
      float q=max(0.,1.-length(at));
      gl_FragColor=vec4(tint,power*q*q*(.65+.35*q));
    `,{tint:{value:new T.Color(color)},power:{value:power}});
  const m=c.add(new T.PlaneGeometry(2*r,2*r),blend,x,y,z);
  if(!vertical)m.rotation.x=-Math.PI/2;
  m.renderOrder=2;
  return m;
}

// A tall flame with a hot core, a darker lower lip and a transparent tip.
export function flame(c,x,z,y,h=1.5,color=amber){
  const mat=shader(c,`
    vec4 pos=modelViewMatrix*vec4(0.,0.,0.,1.);
    float w=sin(4.7*clock+pos.z*.013)*.046+sin(6.2*clock)*.035;
    pos.xy+=vec2(position.x+uv.y*uv.y*w*position.y,position.y);
    gl_Position=projectionMatrix*pos;
  `,`uniform vec3 tint;
    void main(){
      float yy=coords.y;
      float dx=(coords.x-.5)*2.-.24*sin(yy*6.+clock*5.)*yy*yy;
      float w=sin(pow(yy,.61)*3.14159)*(.78-.48*yy);
      float edge=1.-smoothstep(w*.4,w+.05,abs(dx));
      float core=1.-smoothstep(.02,.44,length(vec2(dx,yy-.3)));
      float heat=smoothstep(0.,.11,yy)*(1.-smoothstep(.69,.99,yy));
      gl_FragColor=vec4(tint*(1.4+edge)+vec3(1.,.8,.5)*core,edge*heat);
    `,{tint:{value:new T.Color(color)}});
  const main=c.add(new T.PlaneGeometry(h*.72,h),mat,x,y+h*.5,z);
  const air=glow(c,x,z,h*1.5,color,.77,y+.33*h,true);
  main.renderOrder=4;
  const state={set(on){main.visible=air.visible=on},main,air};
  return state;
}

// A ribbon can be a narrow inlaid wick, a pouring channel or a traveling streak.
// Distance runs in metres, so turns never change the speed of a pulse.
export function ribbon(c,points,width,color=amber,mode=0,speed=1.6,y=.087){
  const xyz=[],uv=[],index=[];
  let length=0;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,l=hypot(dx,dz);
    if(l<1e-6)continue;
    const j=xyz.length/3;
    for(const end of [0,1])for(const t of [-1,1]){
      xyz.push((end?u:x)+dz/l*t*width*.5,y,(end?v:z)-dx/l*t*width*.5);
      uv.push(length+end*l,t);
    }
    index.push(j,j+1,j+2,j+2,j+1,j+3);
    length+=l;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  const material=shader(c,world,`
    uniform vec3 tint;uniform float kind,speed,power,dist;
    void main(){
      float d=coords.x, w=abs(coords.y);
      float t=clock*speed,trav=d-t;
      float body=exp(-w*12.)+.16*(1.-w)*(1.-w);
      float f=.58+pow(.5+.5*cos(trav*1.34),8.)*.94;
      if(kind>.5&&kind<1.5){
        float weave=.5+.5*sin(trav*3.+1.5*sin(d*1.7-t*1.4)+coords.y*7.);
        f=.56+.2*weave+.42*pow(weave,5.);
        body=1.-smoothstep(.79,1.,w);
      }
      if(kind>1.5){
        float head=mod(t,dist+10.)-3.;
        float tail=exp(-.35*abs(head-d));
        f=.21+tail*2.45;
        body=exp(-w*7.)+tail*.52*(1.-w);
      }
      gl_FragColor=vec4(tint*power*f,body);
    `,{tint:{value:new T.Color(color)},kind:{value:mode},speed:{value:speed},power:{value:1},dist:{value:length}});
  const m=c.add(geo,material);
  m.renderOrder=3;
  return m;
}

export function wax(c,x,z,y,r){
  if(!c.melt)c.melt=shader(c,world,`
    float raw(vec2 p){return fract(sin(dot(p,vec2(52.16,7.37)))*14084.417);}
    float n(vec2 p){
      vec2 k=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(raw(k),raw(k+vec2(1.,0.)),f.x),mix(raw(k+vec2(0.,1.)),raw(k+vec2(1.)),f.x),f.y);
    }
    void main(){
      vec2 p=2.*coords-1.;float t=clock*.24;
      vec2 a=vec2(n(p*2.9+t),n(p*2.35-t*.85));
      float f=n(p*4.15+a*1.87+vec2(t,-t*.5));
      float g=n(p*10.+a*2.4+f);
      float hot=.13+.36*f+.47*g;
      float rim=smoothstep(.74,.99,length(p));
      float shine=pow(max(0.,1.-abs(f-.6)*6.),4.);
      vec3 wax=mix(vec3(.55,.096,.02),vec3(1.8,.82,.25),hot);
      wax+=vec3(.64,.46,.14)*shine*hot+rim*vec3(.41,.24,.11);
      gl_FragColor=vec4(wax,1.);
    `,{}, {transparent:false,depthWrite:true,blending:T.NormalBlending});
  return c.disk(x,z,r,c.melt,y);
}

// Rising sparks or drifting ash in a single draw. World coordinates are
// supplied explicitly to keep even the largest effects out of the fight.
export function flecks(c,clouds,color=amber,up=1){
  let seed=3791;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const p=[],data=[],uv=[];
  for(const [x,z,y,r,height,n] of clouds){
    for(let i=0;i<n;i++){
      const a=TAU*rand(),d=r*Math.sqrt(rand());
      p.push(x+d*sin(a),y,z+d*cos(a));
      uv.push(rand(),rand());
      data.push(.4+rand()*.6,height,rand()*TAU);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('spark',new T.Float32BufferAttribute(data,3));
  const mat=c.own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(color)},time:{value:0},signY:{value:up}},
    vertexShader:`attribute vec3 spark;uniform float time,signY;varying float glow;
      void main(){
        float t=fract(uv.x+time*(.11+.15*spark.x));
        vec3 v=position+vec3(sin(t*6.+spark.z)*.78,signY*spark.y*t,sin(t*4.3+spark.z)*.45);
        vec4 eye=modelViewMatrix*vec4(v,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((58.+uv.y*109.)/max(2.,-eye.z),1.4,12.);
        glow=sin(t*3.14159)*spark.x;
      }`,
    fragmentShader:`uniform vec3 tint;varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint*1.9,glow*max(0.,1.-2.*r));
        #include <colorspace_fragment>
      }`}));
  const dust=new T.Points(geom,mat);dust.frustumCulled=false;c.w.g.add(dust);
  c.live.push(({clock})=>{mat.uniforms.time.value=clock});
  return dust;
}
