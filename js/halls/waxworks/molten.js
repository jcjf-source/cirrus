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
    c.w.near = flames => heat.concat(flames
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
`;
const fragment = noise + `
  uniform vec3 flow;
  varying vec2 localWax;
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
      vec2 f = vec2((uv.x-.5)*flow.x, (1.-uv.y)*flow.y), g = vec2(f.x*2.6 + .5*eddy(vec2(f.x*.9, f.y*.35)), f.y*.28 - t*2.4);
      float strand = eddy(g)*.5 + eddy(g*vec2(2.7,1.6)+4.)*.32 + eddy(g*vec2(7.,2.2))*.18, fold = smoothstep(.36,.66,strand), rim = smoothstep(.72,1.,d + .16*(eddy(vec2(3.,f.y*1.3))-.5));
      vec3 sheet = mix(vec3(.2,.06,.015), mix(vec3(.95,.34,.06), vec3(1.3,.72,.24), smoothstep(.55,.8,strand)), fold);
      return mix(sheet * (1.15-.35*smoothstep(0.,1.,f.y/flow.y)), vec3(.42,.27,.13)*(.55+.6*eddy(f*3.)), rim);
    }
    if (roundPool || flow.y < flow.x*1.2 || abs(flow.z) > 2.) return gold * vec3(.53,.31,.19) * (1.-.79*smoothstep(.69,1.,d)) + vec3(.104,.016,0.);
    // a channel in the floor: wax that runs bright in the middle, rafts of skin that drift on it and thicken to a crust
    // at its sides, and the cut stone of the channel above that, lit from below
    vec2 q = vec2((uv.x-.5)*flow.x, (uv.y-.5)*flow.y - flow.z*t*.6), w = vec2(eddy(q*.9), eddy(q*.9+7.3));
    float skin = eddy(vec2(q.x*1.5,q.y*.8)+w*1.6)*.6 + eddy(q*2.7+w*2.)*.28 + eddy(q*8.)*.12;
    float crust = smoothstep(.5,.86, skin + .5*smoothstep(.45,.92,d) - .1);
    float seam = smoothstep(.3,.5,crust)*(1.-smoothstep(.5,.78,crust));
    vec2 e = q*vec2(1.5,.8) + w*2.4; float fold = eddy(e*1.3 + 1.7*vec2(eddy(e*1.9), eddy(e*1.9+5.)));
    float vein = 1.-smoothstep(.0,.09,abs(fold-.5)), thread = 1.-smoothstep(.0,.05,abs(eddy(e*3.1+w*3.)-.5));
    vec3 molten = mix(vec3(.34,.07,.006), vec3(.86,.26,.025), smoothstep(.22,.62,fold)) * (1.1-.5*d) + vec3(.5,.25,.05)*vein*(1.-.5*d) + vec3(.16,.06,.012)*thread + vec3(.95,.42,.07)*pow(1.-d,1.6)*(.6+.4*eddy(q*1.3));
    vec3 raft = mix(vec3(.19,.065,.018), vec3(.075,.027,.011), smoothstep(.3,.8,eddy(q*5.+3.))) * (1.1-.5*d);
    vec3 wax = mix(molten, raft, crust) + vec3(.3,.11,.015)*seam*(1.-d*.6);
    float along = (uv.y-.5)*flow.y, joint = smoothstep(.0,.05,abs(fract(along/1.3+.5*step(.5,uv.x))-.5)-.47), side = (d-.9)/.1;
    vec3 wall = vec3(.36,.13,.03)*(1.-smoothstep(0.,.4,side)), lip = (vec3(.05,.04,.033)*(.7+.6*grain(vec2(floor(along/1.3),step(.5,uv.x)*3.)))*(.8+.4*eddy(q*9.)) + vec3(.16,.06,.016)*(1.-smoothstep(.35,.75,side))) * (1.-.7*joint);
    return mix(wax, mix(wall, lip, smoothstep(.3,.38,side)), smoothstep(.89,.92,d));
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

// c.honey: paler, thicker and less fierce, like wax that is about to set. Its edges have turned to cream
const honey = 'vec3 hot = beeswax(localWax); float rimmed = smoothstep(.72,1.,abs(localWax.x-.5)*2.); totalEmissiveRadiance = mix(vec3(.36,.13,.02) + min(hot, vec3(1.1))*vec3(.5,.42,.3), vec3(.34,.19,.07), rimmed*.75);';
function liquid(c, geometry, at, d, rotation) {
  if (c.w.fit) return;
  const m = new T.MeshStandardMaterial({ side:T.DoubleSide, color:0, roughness:0.66 });
  m.onBeforeCompile = s => {
    s.uniforms.waxClock = c.w.time;
    s.uniforms.flow = { value: new T.Vector3(...d) };
    s.vertexShader = 'varying vec2 localWax;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localWax = uv;');
    s.fragmentShader = fragment + s.fragmentShader.replace('#include <emissivemap_fragment>', c.honey ? honey : 'totalEmissiveRadiance = beeswax(localWax);');
  };
  m.customProgramCacheKey = () => 'honeyed wax' + !!c.honey;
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

export function flow(c, [x,y,z], w, h, yaw, speed = 1, tilt = -H, heat = 1) {
  liquid(c, new T.PlaneGeometry(w,h), [x,y,z], [w,h,speed], [tilt,yaw,0]);
  if (tilt === -H) {
    const count = Math.ceil(h/1.4);
    for (let i=0; i<count; i++) {
      const u = h*((i+0.5)/count-0.5);
      warm(c,x+sin(yaw)*u,y+0.53,z+cos(yaw)*u,0.8*w*heat);
    }
    const on = c.lay?.shapeOf(x,z) && c.lay.ground(x,z);
    if (heat===1 && Math.abs(on-y)<0.4) spill(c.w,x,on+0.03,z,6,{size:[w/2,h/2],yaw,colour:0xffb055,power:0.62});
  }
}

// A continuous curtain across the weir. Standing folds bend with gravity
// as the sheet thins and draw out into small ridges at the lip.
export function waterfall(c, [x,y,z], w, h) {
  const g = new T.PlaneGeometry(w,h,42,16), {position,uv} = g.attributes;
  for (let i=0; i<position.count; i++) {
    const u=uv.getX(i), t=1-uv.getY(i), p = u*24;
    const roll=0.044*sin(p*2.59+0.89*t)+0.029*cos(p*4.6+t)+0.019*sin(p*8+t*1.2);
    position.setXYZ(i,w*(u-0.5)*(1-0.16*t)+0.028*sin(p+2.1*t),-h*t,0.316*Math.sqrt(t)+roll);
    uv.setXY(i,u+0.011*sin(p*1.14+t*0.33),1-1.09*Math.sqrt(t+0.01));
  }
  liquid(c,g,[x,y,z],[w,h*0.83,-6.5],[0,0,0]);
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
