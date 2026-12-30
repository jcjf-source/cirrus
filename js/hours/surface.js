// What Clock Street is made of. Eight surfaces were baked by tools/hours_pbr.py, each with its colour, relief, polish, metal and shaded
// hollows cut from one height; here they are laid on whatever a corner says it is (`lay` in carve.js), measured in metres from the piece's
// own middle, so nothing needs unwrapping. Dressed walls are built up of blocks, and no two blocks show the same part of the stone.
import { T, pbr } from '../gfx.js';
import { seeThrough } from '../props.js';

export const FLAGS = 17; // a floor of large flags, for a geometry that was not cut in carve.js
const N = 8, uniforms = { uTone: { value: null }, uCut: { value: null }, uNoon: { value: -100 } };
// How far north the last floor ends. What turns in the sky beyond it is not lost in the haze
export const noon = (z) => { uniforms.uNoon.value = z; };
const array = (data, s) => { const t = new T.DataArrayTexture(data, s, s, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
// colour and roughness; slope, light in the hollows, metal. Until the paintings are here everything is plain
const plain = () => { const a = new Uint8Array(N * 4).fill(128), b = new Uint8Array(N * 4); for (let i = 0; i < N; i++) b.set([128, 128, 255, i === 3 || i === 4 ? 255 : 0], i * 4); return [a, b]; };
const pixels = async (name, s) => {
  const im = new Image(); im.src = `art/prop/hours_${name}.webp`; await im.decode();
  const c = document.createElement('canvas'); c.width = s; c.height = s * N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, s, s * N); return x.getImageData(0, 0, s, s * N).data;
};
let asked = 0;
async function fetchSurfaces(s) {
  if (typeof Image === 'undefined' || asked >= s) return; asked = s;
  try {
    const [colour, relief, mask] = await Promise.all(['colour', 'relief', 'mask'].map((n) => pixels(n, s))), a = new Uint8Array(colour.length), b = new Uint8Array(colour.length);
    for (let i = 0; i < a.length; i += 4) { a[i] = colour[i]; a[i + 1] = colour[i + 1]; a[i + 2] = colour[i + 2]; a[i + 3] = relief[i + 2]; b[i] = relief[i]; b[i + 1] = relief[i + 1]; b[i + 2] = mask[i]; b[i + 3] = mask[i + 1]; }
    const old = [uniforms.uTone.value, uniforms.uCut.value]; uniforms.uTone.value = array(a, s); uniforms.uCut.value = array(b, s); for (const t of old) t.dispose();
  } catch { asked = 0; } // it is still a street, of plainer stone
}

const PARS = 'flat varying float vLay; varying vec2 vTrim;\n', FRAG = `precision highp sampler2DArray; uniform sampler2DArray uTone,uCut; uniform float uNoon; float hollow=1., hot=0.;
float dice(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
`, LAY = `
{
  vec3 C=diffuseColor.rgb; float l=dot(C,vec3(.3,.59,.11)), L=vLay;
  // what was never told goes by its colour, as everywhere else in the realm
  if(L<.5) L=(C.r-C.b)/max(C.r,.001)>.6&&C.r>C.g?5.:l<.03?7.:1.;
  vec3 a=abs(vGn), X=dFdx(vGp), Y=dFdy(vGp); vec2 q=vGp.xy, x=X.xy, y=Y.xy; bool lies=a.y>max(a.x,a.z);
  if(lies){ q=vGp.xz; x=X.xz; y=Y.xz; } else if(a.x>a.z){ q=vGp.zy; x=X.zy; y=Y.zy; }
  float px=length(x)+length(y), T=0., size=3.4, bump=1., joint=0., tone=1.; vec2 lip=vec2(0.);
  if(L<1.5){} else if(L<2.5) size=3.; else if(L<3.5){ T=1.; size=2.6; bump=1.3; } else if(L<4.5){ T=2.; size=5.2; bump=1.15; } else if(L<5.5){ T=3.; size=1.9; bump=1.; } else if(L<6.5){ T=4.; size=1.7; bump=1.3; }
  else if(L<7.5){ T=5.; size=2.6; } else if(L<8.5){ T=7.; size=2.4; bump=1.2; } else if(L<9.5){ T=2.; size=1.1; bump=1.6; } else if(L<11.5){ T=3.; size=1.3; } else if(L<15.5){ T=6.; bump=.9; } else size=2.4;
  if((L>1.5&&L<3.5)||(L>16.5&&L<17.5)){
    // courses of dressed stone, and flags: [long, high]
    vec2 B=L<2.5?vec2(1.86,.74):L<3.5?vec2(1.5,.76):vec2(1.9,1.24); float row=floor(q.y/B.y), k=dice(vec2(row,3.)); B.x*=.75+.6*k; float at=q.x/B.x+k*7.+.5*mod(row,2.), col=floor(at); vec2 f=vec2(at-col,q.y/B.y-row)*B, e=min(f,B-f); float id=dice(vec2(row,col)+a.x*0.);
    if(L>16.5&&dice(vec2(col,row+.5))<.3){ float h=.5*B.x; col+=step(h,f.x)*.5; f.x=mod(f.x,h); e.x=min(f.x,h-f.x); id=dice(vec2(row,col)); } // some flags are two
    float w=L<2.5?.004:L<3.5?.009:.005, near=1.-smoothstep(.05,.22,px), d=min(e.x,e.y); joint=(1.-smoothstep(w,w+.01+px*.5,d))*near;
    float edge=(1.-smoothstep(w,w+(L<2.5?.022:.035),d))*step(w,d)*near; lip=e.x<e.y?vec2(f.x<B.x*.5?1.:-1.,0.):vec2(0.,f.y<B.y*.5?1.:-1.); lip*=edge*.55;
    lip+=(vec2(id,fract(id*17.))-.5)*(L>16.5?.022:.03); // laid by hand
    tone=mix(1.,.83+.27*fract(id*7.),.35+.65*near); q+=vec2(id*37.,fract(id*91.)*23.);
  }
  vec4 A,D; vec2 g;
  if(L>11.5&&L<15.5){ // ornament has its own measure
    float row=(L-12.+1.-clamp(vTrim.y,.012,.988))*.25; vec2 ux=dFdx(vTrim)*vec2(1.,-.25), uy=dFdy(vTrim)*vec2(1.,-.25); vec3 at=vec3(vTrim.x,row,6.); A=textureGrad(uTone,at,ux,uy); D=textureGrad(uCut,at,ux,uy);
    float m=length(vec4(X.xy,Y.xy)+vec4(X.z,0.,Y.z,0.))/max(length(vec4(ux,uy)),1e-6); vec2 n=D.rg*2.-1.; g=n/sqrt(max(1.-dot(n,n),.08))*bump*-min(m,6.); gH=vec2(dot(g,ux),dot(g,uy));
  } else {
    vec3 at=vec3(q/size,T); vec2 ux=x/size, uy=y/size; A=textureGrad(uTone,at,ux,uy); D=textureGrad(uCut,at,ux,uy); vec2 n=D.rg*2.-1.; g=-n/sqrt(max(1.-dot(n,n),.08))*bump+lip; gH=vec2(dot(g,x),dot(g,y));
  }
  vec3 S=A.rgb*A.rgb*4.; float rough=A.a, metal=D.a; hollow=D.b*(1.-.3*joint);
  vec3 vx=dFdx(vViewPosition), vy=dFdy(vViewPosition); float cv=-dot(dFdx(vNormal),vx)/max(dot(vx,vx),1e-7)-dot(dFdy(vNormal),vy)/max(dot(vy,vy),1e-7), fold=smoothstep(1.,14.,-cv), worn=smoothstep(4.,20.,cv);
  float soft=texture2D(uGrain,vec2(q.x+q.y*.3,q.y)*.043+.2).a, run=lies?0.:smoothstep(.5,.78,texture2D(uGrain,vec2(vGp.x+vGp.z,vGp.y*.07)*.19).a)*.75;
  if(L<4.5||L>15.5||(L>11.5&&L<15.5)){ // stone
    vec3 base=C*.65*tone; if(L<1.5&&lies) base*=.8; if(L>2.5&&L<3.5) base=mix(base,vec3(dot(base,vec3(.33)))*vec3(1.03,1.,.94),.6)*.92; if(L>16.5) base*=vec3(.8,.77,.72); if(L>3.5&&L<4.5) base=C*mix(vec3(1.),vec3(.84,.9,1.02),soft);
    diffuseColor.rgb=base*S; diffuseColor.rgb*=1.-.26*joint; diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.57,.5),run*(L<2.5?.55:.8)); diffuseColor.rgb*=mix(vec3(.93,.95,.98),vec3(1.05,1.03,.99),smoothstep(.3,.7,soft));
    diffuseColor.rgb*=1.-.5*fold; diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.55,.47),smoothstep(-.15,-.6,vGn.y)); diffuseColor.rgb=mix(diffuseColor.rgb,base*1.22,worn*.5); rough+=.12*run-.08*worn;
    if(L>2.5&&L<4.5){ float moss=smoothstep(.45,.85,vGn.y+.5*(1.-D.b))*smoothstep(L>3.5?.43:.5,L>3.5?.56:.62,soft+.22*(A.g-.4)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.14,.055)*(.5+1.1*A.g),moss); rough=mix(rough,.95,moss); }
    if(L>11.5&&L<15.5){ diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.44,.31,.15)*(.72+.6*D.b*A.r),metal); rough=mix(rough,.46+.3*A.a,metal); metal*=.92; } else metal=0.;
  } else if(L<6.5||(L>10.5&&L<11.5)){ // metal: the paint only says how light it is
    vec3 alloy=L<5.5?vec3(1.5,1.07,.52):L<6.5?vec3(1.62,1.04,.4):vec3(1.3,1.,.72); if(L>10.5) l=mix(l,.13,.6); if(L<5.5){ l=mix(l,.33,.6); metal=mix(1.,metal,.62); S=mix(vec3(dot(S,vec3(.33))),S,.14); } if(L>5.5&&L<6.5){ l=mix(l,.42,.7); rough+=.1; }
    diffuseColor.rgb=l*mix(vec3(1.),alloy,.25+.75*metal)*S; diffuseColor.rgb*=1.-.62*fold; diffuseColor.rgb*=1.+.35*worn; diffuseColor.rgb*=.78+.4*soft; rough=clamp(rough+.2*fold-.1*worn+.14*(soft-.5),.12,.95);
  } else if(L<7.5){ diffuseColor.rgb=mix(C,vec3(1.08,1.,.88)*(l*1.5+.02),.95)*mix(vec3(.62),S,.35)*1.3; metal=0.; diffuseColor.rgb*=1.-.4*fold+.5*worn;
  } else if(L<8.5){ diffuseColor.rgb=C*S; diffuseColor.rgb*=1.-.4*fold+.25*worn;
  } else if(L<9.5){ diffuseColor.rgb=C*(.5+1.2*A.g*soft); rough=.96; metal=0.; hollow=1.;
  } else { hot=1.; metal=0.; }
  if(uEasy.x>.5) gH=vec2(0.);
  float far=smoothstep(.04,.5,px); gH*=1.-.6*far; roughnessFactor=mix(rough,max(rough,.42),far); metalnessFactor=metal;
}
`;
let mat;
export function surfaceMat(rich = true) {
  if (!mat) {
    const [a, b] = plain(); uniforms.uTone.value = array(a, 1); uniforms.uCut.value = array(b, 1);
    mat = pbr({}, 'soft'); mat.userData.keep = true; mat.customProgramCacheKey = () => 'hours-surface';
    mat.onBeforeCompile = (s) => {
      seeThrough(s); Object.assign(s.uniforms, uniforms);
      s.vertexShader = PARS + s.vertexShader.replace('if(sway>0.)', 'vLay=floor(sway*255.+.5); vTrim=uv; if(false)');
      s.fragmentShader = PARS + s.fragmentShader.replace('void main() {', FRAG + 'void main() {').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>' + LAY)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          if(!(dot(vNormal,vNormal)>1e-3)) normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
          { vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float d=dot(sx,r1); normal=normalize(abs(d)*normal-sign(d)*(gH.x*r1+gH.y*r2)+normal*1e-9); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 wn=inverseTransformDirection(normalize(vNormal+1e-5),viewMatrix); totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.9,.74)*(.09*max(0.,.35-wn.y)+vec3(.8,.95,1.1)*.2*smoothstep(-.8,-6.,vFP.y))+hot*vec3(1.25,.9,.5)); }`)
        // the air here is clear and cool; only what goes down towards the cloud is lost in it
        .replace('#include <fog_fragment>', `
          gl_FragColor.rgb*=mix(vec3(1.),vec3(.8,.83,.88),cloudShade(vFP.xz)*smoothstep(-4.,0.,vFP.y));
          { float air=1.-exp(-max(vFogDepth-50.,0.)*.0066), low=smoothstep(-7.,-34.,vFP.y+1.6*sin(vFP.x*.16+sin(vFP.z*.13)*1.7)); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(1.,1.12,low),max(min(air,.52+.4*smoothstep(110.,210.,vFogDepth))*mix(1.,.2,smoothstep(uNoon,uNoon-8.,vFP.z)*step(-9.,vFP.y)*step(.3,metalnessFactor)),low*.72)); if(!(gl_FragColor.r>=0.)) gl_FragColor.rgb=fogColor*.7; }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          // the street lies in the shadow of girders and towers nobody sees: broad bars of it, running as the sun does
          if(vGp.z<-25.&&abs(vGp.x)<22.){ float bar=smoothstep(.1,.42,sin((vGp.z+.5*vGp.x+.45*vGp.y)*.42)); float k=1.-.84*bar*smoothstep(-25.,-31.,vGp.z)*smoothstep(-96.,-80.,vGp.z); reflectedLight.directDiffuse*=k; reflectedLight.directSpecular*=k; }
          reflectedLight.indirectDiffuse*=hollow; reflectedLight.indirectSpecular*=hollow; reflectedLight.directDiffuse*=.45+.55*hollow; reflectedLight.directSpecular*=hollow;`);
    };
  }
  fetchSurfaces(rich ? 1024 : 512); return mat;
}
