// One continuous sheet of water. A chart of the actual shore stores the
// depth, nearby hulls and lamplight. Even without the second reflection
// pass, breakers follow every bend and piling and the lights move with it.
import { T } from './gfx.js';
import { EVEN, NOISE } from './fxkit.js';
import { reflection } from './polish.js';
import { AIR, horizonLight } from './sky.js';
import { hero } from './props.js';
import { beaconLight } from './beacon.js';

const WATER = [new T.Vector3(.006, .024, .032), new T.Vector3(.039, .125, .133), new T.Vector3(.19, .274, .245), 1];
// Over the salt flats the sea is hardly up to one's waist: one looks through it at the pan it covers. h: how deep, m
const SHALLOWS = `
  vec3 through(sampler2D noise,vec2 p,vec3 look,vec2 bend,float h,float t){
    vec2 q=p-look.xz/max(look.y,.32)*h*.5+bend*h*.55;
    vec4 a=texture2D(noise,q*.047+.2), b=texture2D(noise,mat2(.8,.6,-.6,.8)*q*.173), c=texture2D(noise,q*.61+.3), e=texture2D(noise,q*1.7);
    vec3 pan=mix(vec3(.30,.265,.195),vec3(.50,.475,.40),smoothstep(.3,.7,a.r*.6+b.r*.4))*(.62+.5*c.r+.3*(e.r-.5));
    pan*=1.-.5*smoothstep(.62,.9,texture2D(noise,q*.036+.5*a.r*.1).b)*smoothstep(.35,.6,b.g); // the cracks go on under it
    pan=mix(pan,vec3(.052,.075,.05)*(.6+.8*c.g),smoothstep(.6,.74,b.g*.55+a.g*.45+.12*(c.r-.5))*smoothstep(.12,.5,h)*.7); // weed
    float stone=smoothstep(.66,.71,c.g+.12*(e.g-.5)); pan=mix(pan,vec3(.16,.155,.135)*(.5+e.r),stone*.8);
    vec2 w=vec2(.021,.017)*t; float u=texture2D(noise,q*.23+w).r, v=texture2D(noise,mat2(.6,.8,-.8,.6)*q*.27-w).r;
    pan*=.86+.75*pow(1.-min(1.,abs(u-v)*7.),3.)*smoothstep(.04,.3,h)*exp(-h*.8);
    float way=h*(1.+min(1.6,.5/max(look.y,.2)));
    return pan*exp(-way*vec3(.52,.285,.33))+vec3(.037,.055,.054)*(1.-exp(-way*.7));
  }`;
const vertexShader = `
  varying vec3 sea;
  void main(){
    sea=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(sea,1.);
  }`;

const fragmentShader = `
  ${AIR}
  ${SHALLOWS}
  #ifdef CHOP
    #define STRETCH_A vec2(.071,.079)
    #define STRETCH_B vec2(.163,.187)
    #define STRETCH_C vec2(.41,.47)
  #else
    #define STRETCH_A vec2(.078,.136)
    #define STRETCH_B vec2(.121,.219)
    #define STRETCH_C vec2(.215,.48)
  #endif
  uniform sampler2D detail, chart, uMirror;
  uniform mat4 uMirrorM;
  uniform float uMirrorOn, t;
  uniform vec4 area, sweep;
  uniform vec3 mist, abyss, brine, shoals;
  uniform float dull;
  uniform vec2 veil;
  varying vec3 sea;
  void main(){
    vec2 p=sea.xz, wind=vec2(0.014,-0.033)*t;
    vec2 swell=texture2D(detail,p*.022+wind*.28).rg;
    vec4 f=texture2D(detail,p*STRETCH_A-wind*.83+swell*.12);
    vec4 g=texture2D(detail,mat2(.94,-.34,.34,.94)*p*STRETCH_B+wind*.68+f.r*.024);
    vec4 l=texture2D(detail,p*STRETCH_C+wind*1.24+g.rg*.09);
    vec2 bend=(f.rg-.5)*.64+(g.rg-.5)*.49+(l.rg-.5)*.27;
    vec2 uv=(p-area.xy)*area.zw;
    #ifdef CHOP
    vec3 depth=texture2D(chart,uv+bend*area.zw*vec2(.42,.42)).rgb; // the shade under a pier keeps its edge
    #else
    vec3 depth=texture2D(chart,uv+bend*area.zw*vec2(.96,1.6)).rgb;
    #endif
    float shoal=depth.r;
    vec3 look=normalize(cameraPosition-sea);
    vec3 up=normalize(vec3(.39*bend.x,1.,.61*bend.y));
    vec3 see=reflect(-look,up);
    float fresnel=pow(1.-clamp(dot(look,up),0.,1.),3.);
    float sky=smoothstep(.02,.97,see.y);
    float glint=clamp(dot(see,normalize(vec3(-.42,.60,-.79))),0.,1.);
    float shade=depth.g;
    #ifdef CHOP
    shade*=.6;
    #endif
    vec3 bed=mix(abyss,brine,swell.r);
    bed=mix(bed,shoals,smoothstep(.04,.85,shoal));
    vec3 light=mix(vec3(.43,.526,.54), vec3(.11,.174,.207),sky);
    light*=.68+.59*swell.g;
    if(uMirrorOn>.5){
      vec4 q=uMirrorM*vec4(sea,1.);
      #ifdef CHOP
      vec2 at=q.xy/q.w+bend*vec2(.016,.022);
      #else
      vec2 at=q.xy/q.w+bend*vec2(.033,.074);
      #endif
      float edge=smoothstep(.0,.045,min(min(at.x,at.y),min(1.-at.x,1.-at.y)));
      vec3 reflected=min(textureLod(uMirror,at,.3+l.r).rgb,vec3(2.));
      #ifdef CHOP
      reflected=max(reflected,light*.42); // a pier's underside is dark, not a hole
      light=mix(light,reflected,smoothstep(.0,.16,min(min(at.x,at.y),min(1.-at.x,1.-at.y)))*.62);
      #else
      light=mix(light,reflected,edge*.84);
      #endif
    }
    light*=dull;
    #ifdef CHOP
      vec4 far=texture2D(detail,p*.0131+.37), mid=texture2D(detail,p*.043+.11);
      float h=mix(1.25,.02,smoothstep(.08,.93,shoal+.1*(mid.r-.5)))*(.35+1.1*smoothstep(.28,.72,far.r*.65+mid.r*.35))+.03;
      #ifdef GALE
      h=h*2.2+.5;
      #endif
      vec3 below=through(detail,p,look,bend,h,t);
      // each ripple shows the sky on the side turned to it, and the bed on the other
      vec3 face=normalize(vec3(bend.x*1.15+(l.r-.5)*.5,1.,bend.y*1.15+(l.g-.5)*.5));
      float skin=.03+.97*pow(1.-clamp(dot(look,face),0.,1.),4.);
      vec3 col=mix(below,light,clamp(skin*1.15,.03,.9));
      col+=vec3(.5,.56,.55)*pow(clamp(dot(reflect(-look,face),normalize(vec3(-.35,.8,-.5))),0.,1.),42.)*.22;
      col*=1.-.5*shade;
    #else
    vec3 col=mix(bed,light,clamp(.27+fresnel*.67+bend.y*.52,.1,.94));
    col*=(.59+.41*f.g+.27*g.g)*(1.-.84*shade);
    #endif
    // Long, broken silver streaks under the cloud opening.
    #ifdef CHOP
    col=mix(col,vec3(.21,.185,.135),smoothstep(.13,.02,h)*.55); // hardly a film of it over wet salt
    col+=vec3(.9,.92,.88)*(.05*pow(glint,19.)+.4*pow(glint,315.))*(1.-shade);
    #else
    col+=vec3(.95,.91,.78)*(.11*pow(glint,19.)+1.22*pow(glint,315.))*(1.-shade);
    #endif
    #ifndef CHOP
    col+=vec3(.17,.28,.30)*smoothstep(.70,.89,l.g*.5+g.g*.5);
    #endif
    float crest=shoal+.16*(g.r-.5)+.033*sin(t*2.4+f.r*7.);
    float line=1.-smoothstep(.005,.061,abs(crest-.71));
    float wash=smoothstep(.41,.9,crest)*smoothstep(.36,.84,l.b+f.r*.36);
    float ripple=1.-smoothstep(.002,.026,abs(crest-.49));
    #ifdef CHOP
    // open water leaves its foam in patches along a bank, never as a line all the way round it
    float foam=(line*.4+wash*.42)*smoothstep(.46,.72,f.g*.5+swell.r*.5)*smoothstep(.3,.7,l.r);
    #ifdef GALE
    foam+=smoothstep(.56,.7,swell.g*.45+f.r*.55)*smoothstep(.4,.66,l.g*.6+g.g*.4)*.8;
    #endif
    #else
    float foam=(line*.65+wash*.6+ripple*.31)*smoothstep(.24,.81,l.r*.44+f.g*.76);
    #endif
    col=mix(col,vec3(.73,.81,.78),min(.89,foam)*(1.-.67*shade));
    col*=1.-.36*shade;
    // A floating lantern casts a longer, more fragmented image than a
    // strip of sunlight. Its width follows the local wave gradient.
    col+=vec3(1.42,.67,.136)*depth.b*(.13+1.94*smoothstep(.43,.71,l.g*.55+g.g*.45));
    #ifdef CHOP
    col+=vec3(1.7,.72,.13)*depth.b*smoothstep(.45,.62,l.g*.55+g.g*.45)*1.6;
    #endif
    vec2 ray=p-sweep.xy;
    float run=abs(dot(ray,sweep.zw));
    float across=abs(dot(ray,vec2(-sweep.w,sweep.z))+.97*bend.x);
    float fan=1.-smoothstep(.0,1.45+run*.17,across);
    fan*=smoothstep(4.,18.,run)*(1.-smoothstep(36.,51.,run));
    col+=vec3(.87,.689,.37)*fan*(1.-shade)*(.08+.89*smoothstep(.48,.75,l.g*.53+g.g*.47));
    float dist=length(cameraPosition-sea);
    col=mix(col,mix(mist,airAt(-look),smoothstep(65.,184.,dist)),smoothstep(veil.x,veil.y,dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`;

export function ocean(w) {
  const { P } = w.lay;
  const limits = k => [Math.min(...P.map(p => p[k])) - 58, Math.max(...P.map(p => p[k])) + 58];
  const [x0, x1] = limits('x'), [z0, z1] = limits('z');
  const dx = x1 - x0, dz = z1 - z0;
  const c = document.createElement('canvas');
  const resolution = Math.min(w.rich ? 7 : 4, 2048 / Math.max(dx, dz));
  c.width = Math.ceil(dx * resolution);
  c.height = Math.ceil(dz * resolution);
  const ctx = c.getContext('2d', { alpha: false });
  ctx.scale(c.width / dx, c.height / dz);
  ctx.translate(-x0, -z0);
  ctx.globalCompositeOperation = 'lighten';
  const spot = (x, z, rx, rz, angle, colour) => {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(-angle);
    ctx.scale(rx, rz);
    const grad = ctx.createRadialGradient(0, 0, .12, 0, 0, 1);
    grad.addColorStop(0, colour);
    grad.addColorStop(1, '#000');
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  const chart = new T.CanvasTexture(c);
  chart.flipY = false;
  // Planned visits have no beacon to aim the default sweep along the Z axis.
  const sweep = new T.Vector4(0, 0, 0, w.lay.planned ? 0 : 1);
  let lens;
  const material = new T.ShaderMaterial({
    uniforms: {
      ...reflection, ...horizonLight(w.dome), detail: w.pal.water ? EVEN : NOISE, chart: { value: chart }, t: w.time,
      area: { value: new T.Vector4(x0, z0, 1 / dx, 1 / dz) },
      sweep: { value: sweep },
      mist: { value: w.fog.color },
      // what lies under the surface: deep water, open water and shallows, and how much of the sky it gives back
      ...Object.fromEntries(['abyss', 'brine', 'shoals', 'dull'].map((k, i) => [k, { value: (w.pal.water ?? WATER)[i] }])),
      // from where to where it fades into the mist
      veil: { value: new T.Vector2(...(w.pal.veil ?? [31, 124])) },
    },
    vertexShader, fragmentShader,
    defines: w.pal.water ? { CHOP: 1, ...(w.lay.port?.slug === 'high-water' && { GALE: 1 }) } : {}, // open water, seen from every side: its waves are as broad as they are long
  });
  const sea = new T.Mesh(new T.PlaneGeometry(dx + 500, dz + 500), material);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set((x0 + x1) / 2, -0.34, (z0 + z1) / 2);
  w.g.add(sea);
  const shallow = new T.ShaderMaterial({
    transparent: true, depthWrite: false, defines: w.pal.water ? { CHOP: 1 } : {},
    uniforms: { ...reflection, detail: w.pal.water ? EVEN : NOISE, t: w.time, walker: hero },
    vertexShader: `
      varying vec2 shore;
      varying vec3 sea;
      void main(){
        shore=uv*2.-1.;
        sea=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(sea,1.);
      }`,
    fragmentShader: `
      varying vec2 shore;
      varying vec3 sea;
      uniform sampler2D detail, uMirror;
      uniform mat4 uMirrorM;
      uniform float uMirrorOn, t;
      uniform vec3 walker;
      #ifdef CHOP
      ${SHALLOWS}
      #endif
      void main(){
        vec2 p=sea.xz;
        vec4 bed=texture2D(detail,p*.069);
        vec4 grit=texture2D(detail,p*.304);
        float d=length(shore)+.51*(bed.r-.5)+.19*(bed.b-.5)+.096*(grit.r-.5);
        #ifdef CHOP
        d+=.34*(texture2D(detail,p*.11+.4).r-.5)-.13*(grit.r-.5)+.1;
        #endif
        if(d>.98) discard;
        float line=.68+.014*sin(t*1.2+p.x*.9+bed.g);
        #ifdef CHOP
        float deep=1.-smoothstep(line-.022,line,d);
        #else
        float deep=1.-smoothstep(line-.08,line,d);
        #endif
        vec2 q=sea.xz-walker.xz;
        float r=length(q);
        float wake=sin(r*14.-t*5.)*(1.-smoothstep(.12,1.92,r));
        vec2 n=texture2D(detail,p*vec2(.15,.31)+vec2(0.,t*.024)).rg-.5+q*wake*.49;
        n+=.63*(texture2D(detail,p*vec2(.45,.97)-vec2(.021,t*.081)).rg-.5);
        vec3 light=vec3(.19,.32,.38)+n.y*.34;
        if(uMirrorOn>.5){
          vec4 at=uMirrorM*vec4(sea,1.);
          light=mix(light,textureLod(uMirror,at.xy/at.w+n*.032,1.).rgb,.68);
        }
        vec3 brine=mix(vec3(.029,.102,.11),vec3(.226,.27,.232),smoothstep(.06,.68,d));
        light=mix(brine,light,clamp(.321+n.x*.48+.18*grit.g,.13,.84));
        #ifdef CHOP
        light=mix(vec3(dot(light,vec3(.3,.5,.2))),light,.5)*vec3(.62,.74,.68);
        light+=vec3(.26,.32,.33)*max(0.,wake)*.21;
        #else
        light+=vec3(.26,.32,.33)*(smoothstep(.24,.46,n.y)+max(0.,wake)*.21);
        #endif
        vec3 col=mix(vec3(.158,.143,.125),light,deep);
        #ifdef CHOP
        { vec3 look=normalize(cameraPosition-sea); float h=.02+.95*smoothstep(line,.05,d);
          vec3 below=through(detail,p,look,n*.5,h,t), sky=light; float skin=.04+.96*pow(1.-clamp(dot(look,normalize(vec3(n.x*.6,1.,n.y*.6))),0.,1.),4.);
          light=mix(below,sky*1.25,clamp(skin*1.2,.04,.85)); } col=mix(vec3(.15,.135,.1),light,deep); // the margin is soaked, and dark for it
        #endif
        #ifndef CHOP
        col+=vec3(.43,.45,.443)*(1.-smoothstep(.001,.024,abs(line-d)))*grit.g;
        #endif
        float alpha=(1.-smoothstep(line-.01,.98,d))*(.69+.27*bed.r);
        #ifdef CHOP
        alpha=mix((1.-smoothstep(line,line+.1,d))*.55,.95,deep); // damp ground round it, and no hard line where that ends
        #endif
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }`,
  });
  w.pools = [];
  return {
    level: sea.position.y,
    beacon(x, y, z, scale) { lens = beaconLight(w, x, y, z, scale, sweep); },
    pool(x, z, rx, rz, a, y = .018) {
      const m = new T.Mesh(new T.PlaneGeometry(rx * 2, rz * 2), shallow);
      m.position.set(x, y, z);
      m.rotation.order = 'YXZ';
      m.rotation.set(-Math.PI / 2, a, 0);
      w.g.add(m);
      w.pools.push({ x, z, rx: rx * .67, rz: rz * .67, sin: Math.sin(a), cos: Math.cos(a) });
    },
    shore(p, boundary) {
      ctx.beginPath();
      for (const [x, z] of boundary) ctx.lineTo(x + p.x, z + p.z);
      ctx.closePath();
      ctx.lineJoin = 'round';
      for (let i = 18; i >= 0; i--) {
        ctx.lineWidth = 0.3 + i * (i > 9 ? 0.71 : 0.45);
        ctx.strokeStyle = `rgb(${249 - i * 13},0,0)`;
        ctx.stroke();
      }
      ctx.fillStyle = '#ff0000';
      ctx.fill();
    },
    // many banks at once, some with pools in them. Each loop is a waterline
    banks(loops) {
      ctx.beginPath();
      for (const loop of loops) { loop.forEach(([x, z], i) => i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)); ctx.closePath(); }
      ctx.lineJoin = 'round';
      for (let i = 14; i >= 0; i--) {
        ctx.lineWidth = 0.4 + i * 0.75;
        ctx.strokeStyle = `rgb(${244 - i * 16},0,0)`;
        ctx.stroke();
      }
      ctx.fillStyle = '#ff0000';
      ctx.fill('evenodd');
    },
    shadow: (x, z, width, length, angle = 0) => spot(x, z, width, length, angle, '#00f300'),
    buoy(x, z) {
      spot(x, z, 2.5, 2.5, 0, '#fc8600');
      spot(x, z + 1.48, 0.53, 3.85, 0, '#0000f4');
    },
    dispose() { lens?.dispose(); shallow.dispose(); material.dispose(); chart.dispose(); },
  };
}
