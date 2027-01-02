// Process heat is separate from the visible wicks. Flooding a channel with
// candle sprites would turn the walkable spillways into rows of standing fires.
import { T } from '../../gfx.js';
import { opens } from '../stone.js';
import { spill } from '../spill.js';
import { H } from './forge.js';
const { sin, cos } = Math;

export function warm(c, x, y, z, strength) {
  if (!c.heat) {
    const heat = c.heat = [];
    c.w.near = flames => heat.concat(c.washes ?? [], flames
      .filter(([x,,z]) => !c.far.some(([a,b,r]) => Math.hypot(a-x,b-z)<r))
      .map(([x,y,z,k]) => [x,y,z,k*0.62]));
  }
  c.heat.push([x,y,z,strength]);
}

const noise = `
  uniform float waxClock;
  float grain(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031,.103,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y)*q.z);
  }
  float eddy(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
  }
  // wax from a dark ember red (0) over orange to a hot yellow (1)
  vec3 honeyed(float k) { k=clamp(k,0.,1.); return mix(mix(vec3(.13,.022,.002),vec3(.66,.17,.012),smoothstep(0.,.5,k)),vec3(1.12,.5,.085),smoothstep(.5,1.,k)); }
  // thin white hot veins that the stream draws out and folds
  float veins(vec2 q) { vec2 w=vec2(eddy(q*.9+waxClock*.06),eddy(q*.9+7.3))-.5; vec2 e=q*vec2(1.5,.6)+w*2.4; float a=eddy(e)*.6+eddy(e*2.3+4.)*.28+eddy(e*5.+9.)*.12; float on=smoothstep(.35,.65,eddy(q*.7+21.)); return ((1.-smoothstep(.0,.07,abs(a-.5)))*.8+.35*(1.-smoothstep(.0,.05,abs(a-.64))))*on; }
  // broad slow swells. x: how high, y: how far it slopes towards the light, z: which way it drifts
  float swell(vec2 q) { vec2 w=vec2(eddy(q*.45+vec2(waxClock*.05,0.)),eddy(q*.45+7.3))-.5; return eddy(q*vec2(.95,.5)+w*2.6)*.72+eddy(q*vec2(1.9,1.1)+w*3.4+5.)*.28; }
  vec3 silk(vec2 q) { float a=swell(q), b=swell(q+vec2(.12,-.16)); return vec3(smoothstep(.2,.8,a),(a-b)*5.,eddy(q*.4+3.)); }
`;
const fragment = noise + `
  uniform vec3 flow; uniform vec2 ends; uniform float c_rolls;
  varying vec2 localWax; varying vec3 waxAt, waxEye;
  vec3 beeswax(vec2 uv) {
    vec2 p = (uv-.5)*flow.xy;
    float t = waxClock*.44;
    bool roundPool = flow.z == 0.;
    float d = roundPool ? length(uv-.5)*2. : abs(uv.x-.5)*2.;
    if (roundPool) {
      float a = t * .37 - length(p)*.57;
      p = mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    } else p.y -= flow.z*t;
    p.y *= .58;
    vec2 swirl = vec2(eddy(p*1.33 + vec2(.2*t,1.9)),eddy(p*1.71-vec2(1.,t*.28)));
    p += .72 * swirl + .16*vec2(sin(p.y*5.+t),cos(p.x*6.-t));
    float a = eddy(p*1.73)*.67 + eddy(p*4.6)*.24 + eddy(p*11.8)*.09;
    float ribbon = 1. - smoothstep(.009,.045,abs(a-.47));
    float hot = smoothstep(.13,.87,a) + .28*ribbon;
    float pearl = smoothstep(.954,.987,eddy(p*16.));
    vec3 gold = mix(vec3(.566,.098,.014), vec3(2.91,1.05,.18), hot);
    gold += vec3(1.,.78,.26) * (ribbon*.62+pearl+.14*eddy(p*35.));
    if (flow.z < -4.) { // a curtain over a weir: bright strands that fall, dark folds between them, a skin at its sides
      vec2 f = vec2((uv.x-.5)*flow.x, (1.-uv.y)*flow.y); float fell = f.y/flow.y, run = t*(3.4+1.6*fell);
      f.x += .22*(eddy(vec2(f.x*.8,f.y*.5-run*.6))-.5)*(.4+fell);
      float strand = eddy(vec2(f.x*3.3,f.y*.2-run))*.48 + eddy(vec2(f.x*7.3+3.,f.y*.6-run*1.25))*.32 + eddy(vec2(f.x*11.,f.y*1.1-run*1.5))*.16;
      float gap = smoothstep(.32,.2,strand)*(.12+.4*fell), rim = smoothstep(.8,1.02,d + .3*(eddy(vec2(3.,f.y*1.3-run*.4))-.5)), lump = smoothstep(.6,.85,eddy(vec2(f.x*5.,f.y*.32-run*1.1)));
      vec3 sheet = mix(vec3(.5,.1,.006), vec3(1.,.36,.035), smoothstep(.28,.52,strand)); float heart = 1.-smoothstep(.1,.8,d); sheet = mix(sheet, vec3(1.7,1.02,.36), clamp(max(smoothstep(.54,.74,strand),lump*.6)*(.9-.35*fell)+.3*heart+.1*smoothstep(.2,0.,fell)+.4*smoothstep(.86,1.,fell),0.,1.));
      return mix(mix(sheet, vec3(.24,.05,.005), gap), vec3(.3,.1,.02)*(.5+.6*eddy(f*3.)), rim*.75);
    }
    if (roundPool || flow.y < flow.x*1.2 || abs(flow.z) > 2.) return gold * vec3(.53,.31,.19) * (1.-.79*smoothstep(.69,1.,d)) + vec3(.104,.016,0.);
    // A channel is sunk in the floor. The eye looks down over its lip: where the line of sight meets the far wall before it meets the wax one
    // sees the wall, courses of stone black with old wax, lit from below. ends: how hot the wax is at either end, 1 where it comes in, 0 where it sets
    vec2 half_ = flow.xy*.5; float deep = min(.62, flow.x*.27); vec3 ray = waxAt - waxEye; ray /= max(-ray.z, .05);
    vec2 at = waxAt.xy + ray.xy*deep; vec2 over = (abs(at) - half_) / max(abs(ray.xy), vec2(1e-4)); float back = max(max(over.x, over.y), 0.);
    if (flow.z*flow.z > 1.2 || flow.y < 4.) { at = waxAt.xy; back = 0.; }
    float h = mix(ends.x, ends.y, clamp(at.y/flow.y+.5,0.,1.)), D = abs(at.x)/half_.x;
    if (back > 0.) {
      float low = 1. - back/deep, along = over.y > over.x ? at.x : waxAt.y + ray.y*(deep-back), rows = step(.5,low), joint = smoothstep(.0,.06,abs(fract(along/.9+.5*rows)-.5)-.46) + smoothstep(.06,.0,abs(low-.5));
      vec3 wallStone = vec3(.055,.044,.036)*(.6+.7*grain(vec2(floor(along/.9+.5*rows),rows)))*(1.-.75*min(joint,1.));
      float clot = smoothstep(.34,.62,low + .34*(eddy(vec2(along*1.9,2.))-.5));
      return mix(wallStone, vec3(.022,.012,.007), clot*.8) + mix(vec3(.3,.055,.004),vec3(.75,.3,.06),h)*low*low*(.45+.55*h);
    }
    // One glowing body, hottest along its middle: fine folds that are drawn out with the stream and turn slowly, and a few bright threads between them.
    // Towards the walls it has set: a brown crust in plates, with a torn edge that glows from below and cracks that still do. Where it is colder
    // thin skins float on it
    vec2 q = vec2(at.x, at.y - flow.z*t*.6), w = vec2(eddy(q*.8), eddy(q*.8+7.3))-.5, e = q*vec2(2.1,.62) + w*1.9;
    vec2 v = vec2(eddy(e*1.3+3.1), eddy(e*1.3+9.7))-.5; float fold = eddy(e*1.5+v*2.2)*.52 + eddy(e*3.7+v*3.)*.3 + eddy(e*8.5+v*4.)*.18;
    float core = 1.-smoothstep(.05,.8,D+.5*w.x), thread = (1.-smoothstep(.0,.03,abs(fold-.5)))*(1.-D*D)*core;
    float heat = clamp(.08 + .62*smoothstep(.28,.72,fold)*(.5+.5*h) + .5*core*(.4+.6*h) - .2*D*D, 0., 1.);
    vec3 molten = mix(vec3(.3,.055,.004), vec3(.78,.2,.014), smoothstep(.0,.5,heat)); molten = mix(molten, vec3(1.25,.56,.1), smoothstep(.5,1.,heat)*(.45+.55*h)) + vec3(.34,.2,.05)*thread*(.3+.5*h);
    float side = at.x>0.?3.:9., torn = D + .34*(eddy(vec2(at.y*.75,side))-.5) + .16*(eddy(vec2(at.y*2.9,side+4.))-.5) + .07*(eddy(at*7.)-.5) + .1*(1.-h), skin = smoothstep(.74,.79,torn);
    float crack = 1.-smoothstep(.0,.05,abs(eddy(vec2(at.x*2.6+side,at.y*1.5))*.7+eddy(at*5.)*.3-.5));
    vec3 set = vec3(.085,.034,.013)*(.55+.9*eddy(at*9.)) + vec3(.5,.11,.008)*crack*(1.-smoothstep(.8,1.02,torn))*(.4+.6*h);
    float float_ = smoothstep(.66,.72,eddy(q*vec2(1.5,.55)+21.)*.8+eddy(q*4.)*.2)*(1.-.75*h)*(1.-skin); molten = mix(molten, vec3(.2,.055,.009), float_*.75);
    molten += vec3(.5,.17,.02)*smoothstep(.64,.74,torn)*(1.-skin);
    return mix(molten, set, skin);
  }
`;

// Vapour has a fixed root inside the vessel. Drift begins above the lip,
// in world space, which keeps the plume attached even in a side view.
export function steam(c,[x,y,z],r,h,chimney=false) {
  if (c.w.fit) return;
  const shape=new T.CylinderGeometry(r*2.37,r,h,18,20,true).translate(0,h*0.5,0);
  const m=new T.MeshStandardMaterial({color:chimney ? 0xa39a91:0xffe0bd,transparent:true,depthWrite:false,
    roughness:1,opacity:chimney ? 0.76:0.44});
  m.onBeforeCompile=s=>{
    s.uniforms.waxClock=c.w.time;
    s.uniforms.origin={value:x*1.437+z};
    s.vertexShader='uniform float waxClock,origin; varying vec3 vapour;\n'+s.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        float t=origin-waxClock*.64;
        float a=uv.y*uv.y;
        vapour=vec3(position.xz,uv.y);
        transformed.x+=a*(1.5+.5*sin(t+uv.y*8.));
        transformed.z+=uv.y*(.29*cos(t+uv.y*12.)+.4*sin(t*.36));
        transformed.xz*=.99+.09*uv.y*cos(t*1.9+uv.y*17.);`);
    s.fragmentShader='varying vec3 vapour; uniform float origin;\n'+noise+s.fragmentShader.replace(
      '#include <normal_fragment_begin>',`#include <normal_fragment_begin>
       vec2 p=vec2(vapour.x+.51*vapour.y+origin*.7,4.6*vapour.z-waxClock*.92);
       float swirl=eddy(p+eddy(p*1.7+waxClock*.21))*.64+eddy(p*2.56)*.23+eddy(p*6.7)*.13;
       float edge=max(0.,dot(normal,normalize(vViewPosition)));
       diffuseColor.a*=edge*edge*edge*smoothstep(.04,.83,swirl)*(1.-smoothstep(.07,.972,vapour.z));`);
  };
  m.customProgramCacheKey=()=> 'waxworks vapour';
  const o=new T.Mesh(shape,opens(m));
  o.name='foundry vapour';
  o.position.set(x,y-0.14,z);
  o.renderOrder=4;
  c.w.g.add(o);
}

// c.honey: paler, thicker and less fierce, like wax that is about to set. Its edges have turned to cream. Or the words of a level's own wax
const honey = 'vec3 hot = beeswax(localWax); float rimmed = smoothstep(.72,1.,abs(localWax.x-.5)*2.); totalEmissiveRadiance = mix(vec3(.36,.13,.02) + min(hot, vec3(1.1))*vec3(.5,.42,.3), vec3(.34,.19,.07), rimmed*.75);';
// The wax of the Waxworks itself (c.honey). A channel is a stone trench that is full from wall to wall, well below the paving: honey and cream gold that
// turns over in a few slow, broad swells, amber where it is deep, brighter towards the fall. Along the walls it has begun to set, in a paler soft skin.
// The eye looks down over the edge: where its line meets a wall before it meets the wax, it sees the courses of that wall, lit from below. The walls lean
// back a little, so that both of them show even from straight above. A fall is brightest at the lip; further down it tears into ropes
export const CREAM = `vec2 m=(localWax-.5)*flow.xy; float face=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.); if(!gl_FrontFacing) face=max(face,.4); vec3 o;
  if(flow.z<-4.) { float fell=(1.-localWax.y)*flow.y, low=1.-localWax.y, run=waxClock*1.5, w=eddy(vec2(m.x*.9,fell*.35-run*.5))-.5;
    float a=eddy(vec2(m.x*2.2+w*1.4,fell*.22-run))*.62+eddy(vec2(m.x*5.3+w*2.,fell*.4-run*1.3))*.38;
    if(low>.3&&a<.16+.16*smoothstep(.3,.75,low)*smoothstep(1.,.86,low)) discard; // torn
    float hot=clamp(.9-.55*smoothstep(.08,.6,low)+1.1*(a-.45)+.5*smoothstep(.84,1.,low),0.,1.);
    o=honeyed(hot)*(.42+.62*face)+vec3(.2,.14,.07)*pow(face,9.)*smoothstep(.45,.75,a); }
  else if(flow.z==0.||abs(flow.z)>2.) { bool still=flow.z==0.; float d=still?length(m/flow.xy)*2.:abs(localWax.x-.5)*2.; vec2 q=m; if(still) { float a=waxClock*.1-d*1.9; q=mat2(cos(a),sin(a),-sin(a),cos(a))*m; } else q.y-=flow.z*waxClock*.5;
    vec3 v=silk(q*(still?1.1:1.6)); o=honeyed(.34+.55*v.x+.2*(1.-d))+vec3(.14,.1,.05)*smoothstep(.1,.5,v.y); if(still&&c_rolls<.5) o=mix(o,vec3(.4,.26,.12),.75*smoothstep(.8,.9,d+.1*(v.x-.5))); o*=still&&c_rolls<.5?1.:.5+.55*face; }
  else { vec2 hf=flow.xy*.5; float deep=flow.y<4.||flow.z*flow.z>1.2 ? 0. : min(.66,flow.x*.28), lean=.24; vec3 ray=waxAt-waxEye; ray/=max(-ray.z,.05);
    vec2 t2=(hf-sign(ray.xy)*m)/(abs(ray.xy)+lean), t3=(hf+sign(ray.xy)*m)/max(lean-abs(ray.xy),1e-3); vec2 t=min(t2,t3); float hit=min(t.x,t.y);
    float h=mix(ends.x,ends.y,localWax.y);
    if(hit<deep) { float low=hit/deep; vec2 on=m+ray.xy*hit; float along=t.x<t.y?on.y:on.x, row=step(.52,low), st=along/1.05+.5*row, joint=max(smoothstep(.465,.49,abs(fract(st)-.5)),1.-smoothstep(.0,.05,abs(low-.52)));
      vec3 stone=vec3(.17,.135,.1)*(.7+.5*grain(vec2(floor(st),row)))*(.75+.5*eddy(vec2(along*5.,low*3.)))*(1.-.7*joint);
      o=stone*(vec3(.3)+vec3(2.3,1.2,.42)*(.14+low*low)*(.55+.5*h));
      o=mix(o,vec3(.36,.25,.13),smoothstep(.74,.86,low+.3*(eddy(vec2(along*.8,2.))-.5))*.85); } // the line it has left on the wall
    else { vec2 at=m+ray.xy*deep, half_=hf-lean*deep; float D=max(abs(at.x)/half_.x,1.-(half_.y-abs(at.y))/half_.x); vec2 q=vec2(at.x,at.y-flow.z*waxClock*.22);
      vec3 v=silk(q); float heart=1.-smoothstep(.1,1.,abs(at.x/half_.x+.5*(v.z-.5)));
      o=honeyed(-.16+.66*v.x+.2*heart+.3*h)+vec3(.95,.62,.22)*veins(q)*(.25+.75*heart)*(.4+.6*h)+vec3(.12,.06,.015)*smoothstep(.12,.55,v.y)*(.5+.6*h);
      float edge=D+.34*(eddy(vec2(q.y*.55,at.x>0.?3.:9.))-.5), skin=smoothstep(.72,.8,edge); // it lies on the wax as a soft lip, with a shadow before it
      o*=1.-.3*smoothstep(.6,.73,edge)*(1.-skin); o=mix(o,mix(vec3(.16,.06,.014),vec3(.07,.035,.014),smoothstep(.76,.95,edge))*(.6+.8*eddy(at*6.)),skin*.94); } }
  totalEmissiveRadiance=o;`;
function liquid(c, geometry, at, d, rotation, ends = [0.6, 0.6], rolls = 0) {
  if (c.w.fit) return;
  const m = new T.MeshStandardMaterial({ side:T.DoubleSide, color:0, roughness:c.honey===CREAM ? 0.3:0.66 });
  m.onBeforeCompile = s => {
    s.uniforms.waxClock = c.w.time;
    s.uniforms.flow = { value: new T.Vector3(...d) };
    s.uniforms.c_rolls = { value: rolls };
    s.uniforms.ends = { value: new T.Vector2(...ends) };
    s.vertexShader = 'varying vec2 localWax; varying vec3 waxAt, waxEye;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localWax = uv; waxAt = position; waxEye = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;');
    s.fragmentShader = fragment + s.fragmentShader.replace('#include <emissivemap_fragment>', c.honey ? (c.honey.length ? c.honey : honey) : 'totalEmissiveRadiance = beeswax(localWax);');
  };
  m.customProgramCacheKey = () => 'honeyed wax' + (c.honey?.length ?? !!c.honey);
  const mesh = new T.Mesh(geometry, opens(m));
  mesh.name = 'flowing wax';
  mesh.position.set(...at);
  mesh.rotation.set(...rotation,'YXZ');
  c.w.g.add(mesh);
}

export function pool(c, [x,y,z], r) {
  liquid(c, new T.CircleGeometry(r,56), [x,y,z], [r*2,r*2,0], [-H,0,0]);
  warm(c,x,y+0.42,z,0.91*r);
  c.halo(x,y-c.base+0.14,z,1.93*r,0xff942d);
}

export function flow(c, [x,y,z], w, h, yaw, speed = 1, tilt = -H, heat = 1, ends) {
  liquid(c, new T.PlaneGeometry(w,h), [x,y,z], [w,h,speed], [tilt,yaw,0], ends); const hot = (u) => ends ? 0.35 + 0.65*(ends[0] + (ends[1]-ends[0])*(0.5-u/h)) : 1; // u runs the other way from the picture
  if (tilt === -H) {
    const sunk = c.honey===CREAM, dim = sunk ? 0.42 : 1;
    const count = Math.ceil(h/1.4);
    for (let i=0; i<count; i++) {
      const u = h*((i+0.5)/count-0.5);
      warm(c,x+sin(yaw)*u,y+0.53,z+cos(yaw)*u,(ends ? 0.55 : 0.8)*w*heat*dim*hot(u));
    }
    const on = c.lay?.shapeOf(x,z) && c.lay.ground(x,z);
    if (heat===1 && Math.abs(on-y)<0.4) spill(c.w,x,on+(sunk ? 0.088:0.03),z,6,{size:[w/2,h/2],yaw,colour:sunk ? 0xff8a33:0xffa044,power:(sunk ? 0.62 : dim)*(ends ? 0.26+0.2*(ends[0]+ends[1]) : 0.62)});
  }
}

// A heavy fall over the weir. It comes level over the lip, bends down there as one thick body and
// spreads as it falls. Ropes of it stand out from the front; it has a back, and sides as thick as an arm
export function waterfall(c, [x,y,z], w, h, R=0.42) { // R: how wide the bend is over the lip
  const N=64, M=48, flat=0.9, all=flat+R*1.57+h-R, pos=[], uv=[], I=[];
  for (let i=0;i<=M;i++) {
    const s=all*(i/M), t=Math.max(0,(s-flat)/(all-flat)), a=Math.max(0,Math.min(1.5708,(s-flat)/R)), down=Math.max(0,s-flat-R*1.5708);
    const Y=-R*(1-cos(a))-down, Z=s<flat ? s-flat : R*sin(a)+0.3*Math.sqrt(down/h), n=[sin(a),cos(a)]; // n: out of the front, forwards and up
    const wide=w/2*(R<0.5 ? 0.94+0.3*t : 1-0.2*Math.sin(Math.min(1,t*1.25)*Math.PI*0.8)+0.42*t**5+0.025*sin(t*11)), thick=0.26+0.13*sin(a)+0.12*t;
    for (let j=0;j<=N;j++) {
      const b=j/N*6.28318, u=-cos(b), front=sin(b), side=Math.sign(u)*Math.abs(u)**0.62;
      const rope=front>0 ? (R<0.5 ? 0.3:0.2+0.12*t)*Math.sqrt(Math.abs(sin(u*4.6+0.9+0.25*sin(t*3))))-0.12+0.05*sin(t*17+3*sin(u*4.6))*t : 0;
      const k=(Math.sign(front)*Math.abs(front)**0.7)*thick+rope*Math.min(1,0.35+t*2)*Math.abs(front)**0.5;
      pos.push(side*wide+0.03*sin(t*13+u*2)*t,Y+n[1]*k,Z+n[0]*k); uv.push(0.5+side*0.5*0.94,1-t);
    }
  }
  for (let i=0;i<M;i++) for (let j=0;j<N;j++) { const a=i*(N+1)+j, b=a+N+1; I.push(a,b,a+1,a+1,b,b+1); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(I); g.computeVertexNormals();
  liquid(c,g,[x,y,z],[w,h*0.83,-6.5],[0,0,0]);
}
// The same fall as single strands: [where it leaves the lip, where it lands, how thick, how far down it reaches (1: all the way)], in metres from the
// middle. They hang together at the lip, part and join again further down, and behind them goes a thin torn sheet
export function strands(c, [x,y,z], w, h, list, R=0.72) {
  const at=(s,all)=>{ const down=Math.max(0,s-0.9-R*1.5708), a=Math.max(0,Math.min(1.5708,(s-0.9)/R)); return [-R*(1-cos(a))-down, s<0.9 ? s-0.9 : R*sin(a)+0.3*Math.sqrt(down/h), sin(a), cos(a)]; };
  const all=0.9+R*1.5708+h-R, pos=[], uv=[], I=[], tube=(M,N,f)=>{ const o=pos.length/3; for(let i=0;i<=M;i++) for(let j=0;j<=N;j++) { const [p,q]=f(i/M,j/N); pos.push(...p); uv.push(...q); } for(let i=0;i<M;i++) for(let j=0;j<N;j++) { const a=o+i*(N+1)+j,b=a+N+1; I.push(a,b,a+1,a+1,b,b+1); } };
  for (const [k,[u0,u1,r,far=1]] of list.entries()) tube(46,12,(t,b)=>{
    const s=all*far*t, [Y,Z,ny,nz]=at(s), q=Math.max(0,(s-1.6)/(all-1.6)), turn=b*6.28318, mid=(u0+u1)*0.5*0.9, X=(1-q)**2*u0+2*q*(1-q)*mid+q*q*u1+0.07*sin(q*9+k*2.1)*q;
    const thick=r*(0.95-0.5*Math.min(1,q*1.7)+0.55*Math.max(0,q-0.72)*(far<1 ? 0:3))*(1+0.16*sin(q*17+k*1.7)+0.1*sin(q*31+k*4))*(far<1 ? Math.min(1,(1-t)*5)**0.6*(1+0.7*Math.exp(-(((t-0.93)/0.05)**2))):1);
    const A=sin(turn)*thick*1.15, B=cos(turn)*thick*0.9+0.1; return [[X+A,Y+nz*B,Z+ny*B],[0.5+(X+A)/w,1-s/all]]; });
  tube(40,22,(t,b)=>{ const s=all*t, [Y,Z,ny,nz]=at(s), q=Math.max(0,(s-1.2)/(all-1.2)), S=b*2-1, half=w*0.5*(1-0.5*q)*(1-0.2*sin(Math.min(1,q*1.15)*2.9)*(0.8+0.2*sin(q*13+(S>0 ? 2:0)))+0.1*sin(q*23+(S>0 ? 1:4))*q), X=S*half, B=0.3*Math.max(0,1-q*3)-0.1+(0.05+0.07*q)*sin(S*7+q*4+1.3*sin(S*3)); return [[X,Y+nz*B,Z+ny*B],[0.5+X/w,1-t]]; });
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(I); g.computeVertexNormals();
  liquid(c,g,[x,y,z],[w,h,-6.5],[0,0,0]);
}
// Where the fall lands: the pool heaves up round it in rolls. r: [half its width, half its depth]
export function splash(c, [x,y,z], [a,b]) {
  const g=new T.PlaneGeometry(a*2,b*2,44,26).rotateX(-H), p=g.attributes.position;
  for (let i=0;i<p.count;i++) { const u=p.getX(i)/a, v=p.getZ(i)/b, d=Math.hypot(u*1.05,v+0.1), e=Math.max(0,1-Math.max(Math.abs(u),Math.abs(v))**6); p.setY(i,e*(0.5*Math.exp(-(((d-0.5)/0.19)**2))*(0.7+0.3*sin(u*9+v*5))+0.17*Math.exp(-(((d-0.86)/0.1)**2))+0.2*Math.exp(-((d/0.3)**2)))); }
  g.computeVertexNormals(); liquid(c,g,[x,y,z],[a*2,a*2.1,0],[0,0,0],undefined,1);
}

// A full stream, with a round section. The speed increases below the lip.
export function pour(c, from, to, r) {
  const [x,y,z] = from, [X,Y,Z] = to;
  const path = new T.QuadraticBezierCurve3(new T.Vector3(...from),new T.Vector3(X,y-0.02,Z),new T.Vector3(...to));
  const g = new T.TubeGeometry(path,20,r,12,false);
  const uv = g.attributes.uv;
  for (let i=0; i<uv.count; i++) uv.setXY(i,uv.getY(i),uv.getX(i));
  liquid(c,g,[0,0,0],[6*r, y-Y, 3.1],[0,0,0]);
  c.halo(x,y-c.base,z,r*6,0xffb34a);
  warm(c,X,Y+0.42,Z,0.95);
}

export function blaze(c,x,y,z,r) {
  const { w, R } = c;
  (w.flames ??= []).push([x,y,z,r*1.87]);
  for (let i=0; i<7; i++) {
    const a = i*0.898, u=R(.23,.68)*r;
    w.flames.push([x+sin(a)*u,y,z+cos(a)*u,R(0.62,1.22)*r]);
  }
  c.halo(x,y+0.42*r-c.base,z,4.1*r,0xff872a);
  c.lamp(x,y+0.32*r-c.base,z,2.55*r,0xff9238,5.8*r);
  warm(c,x,y+0.55*r,z,2.8*r);
}
