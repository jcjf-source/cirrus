// The two orreries have different eclipses. The dark limb is solid and
// casts a shadow. Only the light outside it faces the eye.
import { T, TAU, cyl, tor, sph } from './gfx.js';
import { Kit, hero, lathe } from './props.js';
import { NOISE } from './fxkit.js';
import { reflection } from './polish.js';
import { pivot, put } from './terrace_parts.js';
import { flat, panel } from './realm_stone.js';
import { bronze, gold, shade, patina } from './botanical.js';

const { PI, sin, cos } = Math;

function corona(w, violet) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { t: w.time, grain: NOISE, hue: { value: new T.Color(violet ? 0xe5acff : 0xffac49) } },
    vertexShader: `
      varying vec2 uvSun;
      void main(){
        uvSun=position.xy;
        vec4 view=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);
        view.xy+=position.xy*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      varying vec2 uvSun;
      uniform vec3 hue;
      uniform sampler2D grain;
      uniform float t;
      void main(){
        float r=length(uvSun), a=atan(uvSun.y,uvSun.x)/6.283185;
        vec2 p=vec2(a,r*.118-t*.035);
        vec4 n=texture2D(grain,p*vec2(4.,1.));
        vec4 flare=texture2D(grain,p*vec2(9.,2.)+n.r*.073);
        float star=pow(max(0.,cos(18.84956*a+.057*t)),21.);
        float d=max(0.,r-1.);
        float fire=.54*n.r+.47*flare.r+star*.39;
        float rays=exp(-d*(3.421+.72*flare.r))*pow(fire,3.5)*1.68;
        float rim=exp(-abs(r-1.012)*59.);
        float light=(rays+.45*exp(-d*6.1)+3.09*rim)*smoothstep(.935,1.,r);
        vec3 col=mix(hue,vec3(1.,.96,.84),.84*rim);
        gl_FragColor=vec4(col*light,1.-smoothstep(1.8,2.8,r));
        #include <colorspace_fragment>
      }`,
  });
}

function blackSun() {
  return new T.ShaderMaterial({
    uniforms: { walker: hero },
    vertexShader: `
      varying vec3 point, up;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        up=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader: `
      varying vec3 point, up; uniform vec3 walker;
      void main(){
        vec3 look=normalize(cameraPosition-point);
        vec3 offset=point-walker-vec3(0.,1.,0.);
        if(dot(offset,look)>1. && length(cross(offset,look))<1.53) discard;
        float f=1.-clamp(dot(look,normalize(up)),0.,1.);
        vec3 col=mix(vec3(.009,.005,.014),vec3(.066,.034,.058),pow(f,2.2));
        col+=vec3(1.7,.79,.136)*pow(f,9.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
}

export function orrery(w) {
  const sun = blackSun(), light = [corona(w, false), corona(w, true)];
  const stand = new Kit(), orbit = new Kit();
  stand.add(lathe([[2.09, -.131], [2.306, .186], [2.171, .471], [1.618, .609], [1.142, 1.072],
    [.807, 1.762], [.914, 2.1], [1.72, 2.618], [1.618, 2.833], [0, 2.733]], 24), shade, { tex: ['vein'] });
  for (const [r, y] of [[2.232, .322], [1.731, .617], [.887, 1.443], [.918, 2.057], [1.66, 2.682]])
    stand.add(tor(r, .083, 24), gold, { p: [0, y, 0], r: flat });
  stand.add(tor(3.491, .11, 54), bronze, { p: [0, 5.617, -.291] });
  stand.add(tor(3.293, .034, 54), gold, { p: [0, 5.617, -.287] });
  for (let j = 0; j < 32; j++) {
    const a = j * TAU / 32;
    stand.add(cyl(.059, .059, j % 4 ? .194 : .398, 5), gold, { p: [3.416 * sin(a), 5.617 + 3.416 * cos(a), -.296], r: [0, 0, -a] });
  }
  orbit.add(tor(2.826, .069, 56), patina);
  orbit.add(sph(.191, 11), gold, { p: [0, 2.826, 0] });
  const limb = sph(2.288, 41), halo = new T.PlaneGeometry(5.6, 5.6);
  return {
    rise(x, z, k, cool) {
      const a = cool ? -.19 : .19, y = 5.617 * k;
      put(w, stand, x, 0, z, a).scale.setScalar(k);
      pivot(w, orbit, x, y, z, a, (m, t) => {
        m.scale.setScalar(k);
        m.rotation.set(-.451, .971 * sin(.235 * t) + .777, .31 * t + (cool ? PI : 0));
      });
      panel(w, sun, limb, x, y, z, 0, true).scale.setScalar(k);
      panel(w, light[+cool], halo, x, y, z, 0).scale.setScalar(2.288 * k);
      w.lamps.push([x, y - k, z + 1.73 * k, 1.63, 0, cool ? 0xca94ff : 0xffbb65]);
    },
    dispose() { sun.dispose(); for (const m of light) m.dispose(); },
  };
}

export function pools(w) {
  const mat = new T.ShaderMaterial({
    uniforms: { ...reflection, grain: NOISE, t: w.time },
    vertexShader: `
      varying vec3 basin;
      varying vec2 st;
      void main(){
        st=position.xy;
        basin=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(basin,1.);
      }`,
    fragmentShader: `
      varying vec3 basin; varying vec2 st;
      uniform sampler2D grain,uMirror;
      uniform mat4 uMirrorM; uniform float uMirrorOn,t;
      void main(){
        vec2 p=basin.xz;
        vec2 a=texture2D(grain,mat2(.96,-.28,.28,.96)*p*.089-vec2(.014,.029)*t).rg;
        vec2 b=texture2D(grain,mat2(.706,.706,-.706,.706)*p*vec2(.241,.273)+vec2(.012,.031)*t+.18*a).rg;
        vec2 d=texture2D(grain,p*.27+.149*b+.019*t).rg;
        vec2 bend=(a-.5)*.638+(b-.5)*.511+(d-.5)*.367;
        vec3 look=normalize(cameraPosition-basin);
        vec3 up=normalize(vec3(.26*bend.x,1.,.31*bend.y));
        vec3 dir=reflect(-look,up);
        float ripple=.033*sin(t*1.6+length(st)*67.+b.r*4.);
        vec3 sky=mix(vec3(.373,.287,.316),vec3(.084,.064,.144),smoothstep(.23,.88,dir.y));
        if(uMirrorOn>.5){
          vec4 q=uMirrorM*vec4(basin.x,0.,basin.z,1.);
          vec2 at=q.xy/q.w+bend*vec2(.026,.07);
          float edge=min(min(at.x,at.y),min(1.-at.x,1.-at.y));
          sky=mix(sky,min(textureLod(uMirror,at,.47+b.r*.5).rgb,vec3(2.01)),smoothstep(.0,.066,edge)*.81);
        }
        vec3 field=vec3(.012,.069,.071)*(.72+a.r*.542);
        vec3 col=mix(field,sky,.319+.3*bend.y+ripple);
        float star=clamp(dot(dir,normalize(vec3(-.29,.67,-.68))),0.,1.);
        col+=vec3(1.04,.731,.372)*(.32*pow(star,73.)+.95*pow(star,398.));
        col+=vec3(.81,.668,.747)*smoothstep(.664,.96,b.g*.57+a.g*.43)*.31;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const circle = new T.CircleGeometry(1, 64);
  return {
    fill(x, y, z, rx, rz) {
      const m = panel(w, mat, circle, x, y, z, 0);
      m.rotation.x = -PI / 2;
      m.scale.set(rx, rz, 1);
    },
    dispose() { mat.dispose(); },
  };
}
