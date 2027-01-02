// Static review lighting, with a switchable floor grid. Nothing from the
// campaign or player save is loaded by this page.
import * as T from '../../js/three.js';
import { courtSky } from './court-sky.js';
import { contacts } from './depth.js';
import { waves } from './air.js';
import { light as lighting, atmosphere } from './lighting.js';
import { gardenSuns } from '../../js/halls/realms/suns.js';
import { frozen } from './ice.js';
import { levelFrom } from '../../js/plan_level.js';
import * as shell from '../../js/halls/cathedral.js';
import { rad } from '../../js/halls/cathedral/blocks.js';

export function build(doc,geometry=true,hall=shell,water) {
  const realm=doc.site?.split('.')[0]??'lamps';
  const lay=levelFrom(hall.fitPlan(doc),{realm});
  lay.view=hall.view(lay);
  if(!geometry) return {lay};
  if(water?.build)return water.build(lay,hall,doc);
  const g=new T.Group();
  const sea=water?.(lay);
  const work=hall.workshop({lay,g},null,sea);
  for(const p of lay.P) hall.room(work,p);
  for(const b of lay.B) hall.road(work,b);
  sea?.surroundings?.();
  hall.beyond(work);
  g.name=doc.name;
  return {lay,g,work,sea,dispose(){
    for(const mesh of g.children) mesh.geometry.dispose();
    work.dispose();sea?.dispose();this.ice?.dispose();
  }};
}

const V=T.Vector3;
const skyVertex=`
varying vec3 direction;
void main(){
  direction=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_Position.z=gl_Position.w;
}`;
const skyFragment=`
varying vec3 direction;
uniform vec3 zenith, edge, under;
uniform bool coastal;
uniform bool daylight;
uniform sampler2D air;
float weather(vec2 v){
  vec3 a=texture2D(air,v*.79).rgb-.5;
  vec3 b=texture2D(air,v*1.76+a.xy*.002).rgb-.5;
  vec3 c=texture2D(air,v*4.+a.yz*.005+b.xz*.002).rgb-.5;
  vec3 d=texture2D(air,v*10.3+b.yz*.007).rgb-.5;
  return dot(a,vec3(.45,.17,.19))+dot(b,vec3(.21,.09,.079))+
    dot(c,vec3(.12,.09,.07))+dot(d,vec3(.064,.05,.04));
}
${atmosphere}
void main(){
  vec3 n=normalize(direction);
  vec3 col=mix(edge,zenith,smoothstep(-.17,.66,n.y));
  col=mix(col,under,smoothstep(.0,.85,-n.y));
  if(coastal) {
    float h=max(0.,n.y),sun=clamp(dot(n,normalize(vec3(-.39,.37,-.84))),0.,1.);
    vec2 uv=n.xz/(h+.21)*vec2(.022,.035)+vec2(.27,.34);
    float v=weather(uv)+h*.24;
    float body=smoothstep(-.085,.193,v);
    float lip=smoothstep(-.148,.008,v)-smoothstep(.023,.106,v);
    vec3 cloud=mix(vec3(.29,.355,.39),vec3(.087,.124,.149),body);
    cloud+=vec3(.102,.108,.107)*lip+sun*sun*mix(.24,.025,body);
    cloud+=vec3(.48,.416,.33)*pow(sun,18.)*(1.-body*.83);
    col=mix(edge,cloud,smoothstep(.004,.254,h));
    col=mix(col,under,smoothstep(.01,.52,-n.y));
  }
  if(daylight){
    // Two cloud banks, one high and one far below the floating terraces.
    float h=abs(n.y);
    float sun=max(0.,dot(n,normalize(vec3(-.72,.46,.6))));
    float high=step(0.,n.y);
    vec2 pos=n.xz/(h+.115)+cameraPosition.xz*mix(.0042,.00035,high);
    vec2 uv=pos*vec2(.017,.024)+vec2(.71,.26);
    float bank=weather(uv*.51+.15);
    uv+=.007*vec2(bank,-bank);
    float v=weather(uv)+.58*bank;
    float flank=weather(uv+vec2(.0026,-.0034))+.58*bank;
    vec3 blue=mix(vec3(.38,.60,.79),vec3(.041,.156,.375),smoothstep(0.,.62,h));
    float cover=smoothstep(-.06,.15,v-.026-h*.12);
    float mist=smoothstep(-.28,.19,v+.06);
    float rim=clamp(.48+(v-flank)*2.7,0.,1.);
    vec3 vapour=mix(vec3(.27,.335,.425),vec3(.98,.9,.73),rim);
    vec3 below=mix(vec3(.215,.273,.357),vapour,mist);
    vec3 above=mix(blue,mix(vapour,vec3(.93,.935,.88),.46),cover);
    col=mix(edge,mix(below,above,high),smoothstep(.0,.133,h));
    col+=vec3(1.,.82,.57)*(.19*pow(sun,5.)+.4*pow(sun,40.)+1.5*pow(sun,410.));
  }
  if(clouds>0.)col=weathering(n,col);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

export function studio(canvas, figureColour) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.12,1600);
  const shaded=contacts(renderer,camera);
  const sun=new T.DirectionalLight(0xffe8c9,2.68);
  sun.castShadow=true;
  const map=sun.shadow, res=innerWidth<650?1024:2048;
  map.mapSize.set(res,res);
  map.bias=-.00022; map.normalBias=.045;
  const pearl=new T.DirectionalLight(...gardenSuns.pearlLight);
  pearl.castShadow=true;
  pearl.shadow.mapSize.copy(map.mapSize);
  pearl.shadow.bias=map.bias;
  pearl.shadow.normalBias=map.normalBias;
  const hemi=new T.HemisphereLight(0xbfd3f8,0x73655a,1.28);
  const bounce=new T.DirectionalLight(0xc3d6f4,.46);
  bounce.position.set(42,25,-44);
  world.add(hemi,sun,sun.target,bounce);
  const sky=new T.Mesh(new T.SphereGeometry(1000,32,16),new T.ShaderMaterial({
    uniforms:{coastal:{value:false},daylight:{value:false},air:{value:null},
      clouds:{value:0},climate:{value:0},towardSun:{value:new V()},towardMoon:{value:new V()},
      zenith:{value:new T.Color(0x263447)},edge:{value:new T.Color(0x9daebb)},under:{value:new T.Color(0x394552)}},
    vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false
  }));
  sky.frustumCulled=false; sky.renderOrder=-1; world.add(sky);
  const mist=world.fog=new T.FogExp2(0x8799b1,.0048);
  const rulers={value:0}, ceiling={value:9999},time={value:0};
  const standardSky=sky.material,decorated=new WeakSet();
  let vault;
  let current,span=-1,air;
  const man=scaleFigure(figureColour);
  world.add(man);
  const change=model=>{
    if(current) world.remove(current.g);
    if(current?.sea)world.remove(current.sea.mesh);
    if(current?.sea?.art)world.remove(current.sea.art.dome);
    const art=model.sea?.art;
    world.fog=art?.fog??mist;
    sky.visible=!art;
    model.work.packForDisplay?.();
    const hours=!!model.lay.hour;
    let ready;
    model.light=undefined;
    sky.material=standardSky;
    if(vault)world.remove(vault.cloudlets);
    sky.material.uniforms.daylight.value=hours;
    sky.material.uniforms.coastal.value=!!model.sea;
    const theme=lighting[model.lay.theme],stars=model.lay.view?.sky;
    if(stars?.second&&!pearl.parent)world.add(pearl,pearl.target);
    else if(!stars?.second&&pearl.parent)world.remove(pearl,pearl.target);
    if(theme){
      const u=sky.material.uniforms;
      u.air.value=air??=waves();
      u.clouds.value=theme.cloud;
      u.climate.value=stars?.climate??(['foundry','winter'].indexOf(model.lay.theme)+1);
      u.towardSun.value.fromArray(stars?.bearing??theme.bearing);
      u.towardMoon.value.fromArray(stars?.second??theme.bearing);
      [u.zenith,u.edge,u.under].forEach((slot,i)=>slot.value.setHex(theme.sky[i]));
      world.fog.color.setHex(theme.mist);
      sun.color.setHex(theme.sun[0]);
      sun.intensity=theme.sun[1];
      hemi.color.setHex(theme.fill[0]);
      hemi.groundColor.setHex(theme.fill[1]);
      hemi.intensity=theme.fill[2];
      bounce.color.setHex(theme.bounce);
      if(stars?.climate===5){
        world.fog.color.setHex(0xb7909f);
        hemi.color.setHex(0xbdc0ff);
        hemi.groundColor.setHex(0x8c515e);
        sun.intensity=1.93;
      }
    }
    if(hours) {
      sky.material.uniforms.air.value=air??=waves();
      sky.material.uniforms.edge.value.setHex(0xe7e2d3);
      const pal=model.lay.view.lightFor({});
      vault??=courtSky(skyVertex);
      const dome=vault.change(pal);
      ready=vault.ready.then(()=>{
        if(current===model){
          sky.material=dome;
          world.add(vault.cloudlets);
        }
      }).catch(()=>{});
      world.fog.color.setHex(pal.fog);
      model.light=pal.light;
      sun.color.setHex(pal.sun);
      sun.intensity=pal.light.sun*.94;
      hemi.color.setHex(pal.hemi[0]);
      hemi.groundColor.setHex(pal.hemi[1]);
      hemi.intensity=pal.light.sky*.86;
      bounce.intensity=.19;
      bounce.position.fromArray(pal.light.dir).multiplyScalar(-1);
      bounce.position.y=16;
    }
    if(art){
      world.add(art.dome,model.sea.mesh);
      ready=art.ready;
      model.light=art.pal.light;
      art.climate({sun,hemi,bounce},art.pal);
    }else if(model.sea) {
      world.add(model.sea.mesh);
      sky.material.uniforms.coastal.value=true;
      sky.material.uniforms.air.value=model.sea.noise;
      sky.material.uniforms.edge.value.setHex(0xa5b6b9);
      sky.material.uniforms.zenith.value.setHex(0x344853);
      world.fog.color.setHex(0xa5b6b9);
      hemi.color.setHex(0xc9dcdf);
    }
    current=model;
    const surfaces=art?[...art.materials,man.children[0].material]:
      [model.work.material(),model.work.light,...model.g.children
      .filter(m=>['steam','water','ice','mirror'].includes(m.userData.layer)||
        (m.userData.layer==='deck'&&m.material?.transparent)).map(m=>m.material)].filter(Boolean);
    const applySurface=art?.surface;
    // Follow the slope of a weathered deck while keeping walls clear.
    const horizontal=art?'abs(normalize(cross(dFdx(P),dFdy(P))).y)>.78':
      'abs(dFdx(P.y))+abs(dFdy(P.y))<.001';
    for(const m of new Set(surfaces)){
      if(decorated.has(m))continue;
      decorated.add(m);
      const finish=m.onBeforeCompile;
      m.onBeforeCompile=(s,renderer)=>{
        if(applySurface||m.defines?.COURT_STONE||m.defines?.COURT_GLASS||m.defines?.COURT_FIRE)finish.call(m,s,renderer);
        applySurface?.(s);
        s.uniforms.uGrid=rulers;
        s.uniforms.uCut=ceiling;
        s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <worldpos_vertex>',
          '#include <worldpos_vertex>\n P=(modelMatrix*vec4(position,1.)).xyz;');
        s.fragmentShader='varying vec3 P; uniform float uGrid,uCut;\n'+s.fragmentShader
          .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
            if(P.y>uCut)discard;`)
          .replace('#include <color_fragment>',`#include <color_fragment>
            if (uGrid>0. && ${horizontal} && P.y<13.) {
              vec2 g=abs(fract(P.xz-.5)-.5)/max(fwidth(P.xz),vec2(.0001));
              vec2 v=abs(fract(P.xz*.2-.5)-.5)/max(fwidth(P.xz*.2),vec2(.0001));
              float thin=1.-smoothstep(.12,.88,min(g.x,g.y));
              float wide=1.-smoothstep(.3,1.3,min(v.x,v.y));
              float close=1.-smoothstep(.11,.52,length(fwidth(P.xz)));
              diffuseColor.rgb*=1.-.19*thin*close-.32*wide;
            }`);
        // A cloud shadow should travel across masonry and brass together.
        // Explore supplies its own moving cloud shade in the fog pass.
        if(m.defines?.COURT_STONE){
          s.uniforms.uTime=time;
          s.fragmentShader='uniform float uTime;\n'+s.fragmentShader
            .replace('#include <opaque_fragment>',`
              vec2 skyUV=(P.xz+.25*P.y+vec2(.6,.1)*uTime)*.0053;
              float shade=texture2D(uQuarry,skyUV).b*.81+texture2D(uQuarry,skyUV*2.69).b*.19;
              outgoingLight*=mix(vec3(1.),vec3(.54,.61,.74),smoothstep(.46,.69,shade));
              #include <opaque_fragment>`);
        }
        // The underside of the city takes its haze from the current
        // sky. Keep the broken stone visible where it meets the cloud.
        if(hours)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
          #ifdef USE_FOG
            gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*.86,smoothstep(13.,58.,-P.y)*.69);
          #endif`);
      };
    }
    const ice=model.g.children.find(m=>['ice','mirror'].includes(m.userData.layer));
    if(ice){
      model.ice?.dispose();
      model.ice=frozen(ice);
    }
    world.add(model.g);span=-1;
    return ready;
  };
  function light(target,dist) {
    const next=dist>160?244:dist>80?112:dist>38?76:48;
    if(next===span && sun.target.position.distanceTo(target)<span*.24) return;
    span=next;
    const bearing=current.light?.dir??current.lay.view?.sky?.bearing??lighting[current.lay.theme]?.bearing??(current.lay.hour?[-.89,.91,.74]:[-.83,1.28,.67]);
    const v=new V(...bearing).normalize().multiplyScalar(next*2+115);
    sun.position.copy(target).add(v);sun.target.position.copy(target);
    Object.assign(map.camera,{left:-span,right:span,bottom:-span,top:span,near:.3,far:next*4+260});
    map.camera.updateProjectionMatrix();
    if(pearl.parent){
      v.fromArray(current.lay.view.sky.second).normalize().multiplyScalar(next*2+115);
      pearl.position.copy(target).add(v);
      pearl.target.position.copy(target);
      pearl.shadow.camera.copy(map.camera);
    }
    renderer.shadowMap.needsUpdate=true;
  }
  function draw(view) {
    const {target,yaw,pitch,radius,walk,cut,grid,marker,fov=52}=view;
    const d=Math.cos(pitch)*radius;
    const offset=new V(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw));
    if(walk) {
      camera.position.copy(target);
      camera.lookAt(target.clone().sub(offset));
    } else {
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
    }
    camera.fov=fov;
    if(current.sea||current.lay.visit){
      camera.near=walk ? .105 : Math.max(.12,radius*.003);
      camera.far=Math.max(1600,radius*1.51);
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(vault)vault.cloudlets.visible=!cut&&view.surrounds!==false;
    sky.position.copy(camera.position);
    const density=lighting[current.lay.theme]?.density??(current.lay.hour ? .00312 : current.sea ? .00399 : .00495);
    mist.density=density/(1+Math.max(0,radius-58)*.018);
    time.value=view.time??0;
    current.work.update?.(time.value);
    if(current.work.motions?.length && !view.fast)renderer.shadowMap.needsUpdate=true;
    if(marker) { man.position.copy(marker);man.rotation.y=yaw; }
    man.visible=!walk && !!marker && radius<152;
    for(const mesh of current.g.children)if(mesh.userData.layer==='surrounds'){
      const visible=!cut&&view.surrounds!==false;
      if(mesh.castShadow&&mesh.visible!==visible)renderer.shadowMap.needsUpdate=true;
      mesh.visible=visible;
    }
    rulers.value=+grid;
    ceiling.value=cut?view.floor+3.8:9999;
    if(cut) { sun.castShadow=false; renderer.shadowMap.enabled=false; }
    else if(!sun.castShadow) { sun.castShadow=true;renderer.shadowMap.enabled=true;span=-1; }
    light(target,radius);
    current.sea?.reflect(renderer,camera,world,sky,view);
    current.ice?.reflect(renderer,camera,world,sky,view);
    const grade=current.sea?.art?.grade;
    if((view.fast&&!grade)||cut)renderer.render(world,camera);
    else shaded(world,grade,view.fast);
  }
  const resize=(w=innerWidth,h=innerHeight)=>{
    const scale=Math.min(devicePixelRatio||1,1.8,Math.sqrt(3400000/(w*h)));
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  };
  function pick(x,y,deckOnly=false) {
    const caster=new T.Raycaster();
    const rect=canvas.getBoundingClientRect();
    caster.setFromCamera({x:(x-rect.left)/rect.width*2-1,y:1-(y-rect.top)/rect.height*2},camera);
    const parts=current.g.children.filter(m=>m.visible&&m.userData.layer!=='glow'&&(!deckOnly||m.userData.layer==='deck'));
    // A visible ocean is a measurable surface. Hide it with T to pick
    // the footings instead of selecting them through the water.
    if(!deckOnly&&current.sea?.mesh.visible)parts.push(current.sea.mesh);
    return caster.intersectObjects(parts,false).find(h=>h.point.y<=ceiling.value);
  }
  return {camera,world,draw,resize,change,pick,renderer};
}

// A neutral 1.8 m mannequin, always resting on the plan surface.
export function scaleFigure(color=0x384552){
  const g=new T.Group(), m=new T.MeshStandardMaterial({color,roughness:.96});
  function part(a,b,r0,r1) {
    const v=new V(...b).sub(new V(...a));
    const obj=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),8),m);
    obj.position.set(...a).addScaledVector(v,.5);
    obj.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
    obj.castShadow=true;g.add(obj);
  }
  for(const s of [-1,1]) {
    part([s*.15,.05,s*.1],[s*.112,.53,s*.06],.053,.086);
    part([s*.112,.53,s*.06],[s*.087,.98,0],.086,.11);
    part([s*.204,1.44,0],[s*.267,1.14,.06],.082,.063);
    part([s*.267,1.14,.06],[s*.237,.87,-.03],.061,.045);
    part([s*.15,.006,s*.1-.05],[s*.15,.116,s*.1-.05],.114,.079);
  }
  part([0,.89,0],[0,1.14,0],.194,.166);
  part([0,1.14,0],[0,1.46,0],.168,.246);
  part([0,1.46,0],[0,1.55,0],.22,.094);
  part([0,1.51,0],[0,1.65,0],.087,.09);
  const head=new T.Mesh(new T.SphereGeometry(.118,10,8),m);
  head.position.set(0,1.659,0);head.scale.y=1.2;head.castShadow=true;g.add(head);
  return g;
}

// Azimuth, depression, orbit centre, distance. The two processional
// views are deliberately low so the arches can be judged in section.
const preset={
  'sunken-porch':[-105,5,[-171,3,89],18],
  'aisle-of-unlit':[-57,11,[-96,4,86],33,63],
  'veiled-saint':[-82,1,[9,5,92],29,60],
  'kept-light':[-155,4,[4,1,155],11,68],
  'inner-gallery':[-53,1,[-55,9,-5],16,65],
  'inner-threshold':[-12,24,[36,7,2],43,60],
  'unlit-nave':[9,0,[46,16.4,-110],53,62],
  'towers-foot':[9,-18,[47,30,-219],66,72],
  'tower-portal':[-12,3,[0,8,134],23,62],
  'ash-vestibule':[0,14,[0,7,69],38,61],
  'west-drip-ring':[-12,0,[-96,11,2],24,61],
  'spent-ash-furnace':[106,13,[-166,9,4],11,59],
  'east-lantern-ring':[11,9,[96,11.5,3],21,64],
  'inner-vestibule':[-145,0,[-42,13,-95],15,63],
  'ignace-drum':[-8,4,[0,19,-18],37,61],
  'apse-door':[-38,4,[104,12,-144],14,65],
  'latecomers-landing':[-41,7,[-144,3,124],25,65],
  'empty-benches':[-8,19,[-86,5.2,58],46,59],
  'cutting-room':[30,7,[-121,5.5,-39],27,68],
  'lens-closet':[120,6,[-186,4.3,-36],12,70],
  'lamp-hoist':[-74,8,[17,7.6,62],25,62],
  'stage-foot':[-47,0,[-16,5.7,-39],34,61],
  'shadow-play':[13,13,[34,10.3,-91],38,58],
  'behind-the-cloth':[-33,8,[84,8,-153],20,64],
  'uncounted-door':[-80,6,[145,4,128],14,65],
  'unnamed-lamps':[66,9,[44,6,126],37,65],
  'reading-aisles':[26,4,[9,8,11],25,68],
  'hoisting-loft':[-60,6,[85,4.8,14],11.6,68],
  'crane-yard':[43,4,[-75,3.7,82],23,74],
  'uncounted-rotunda':[-3,3,[-91,13.7,-65],34,76],
  'quiet-rooms':[32,7,[-132,6,-159],19,65],
};
export function focus(p){
  const [a,b,t,radius,fov=54]=p.preset??preset[p.id];
  const marker=new V(p.x+p.enter[0],p.stance??p.y,p.z+p.enter[1]);
  return {target:new V(...t),radius,fov,yaw:rad(a),pitch:rad(b),marker,floor:p.y,grid:false,cut:false,walk:false};
}

// Keep the scale figure inside narrow frames. Turn in place so that the
// sightline from the eye to the figure stays clear of spars and rigging.
export function framed(p,aspect,opening,maritime) {
  const v=focus(p);
  // All three beams need a visible source beside the painting. Reserve
  // a little room for the toolbar at the right. Beyond the comfortable
  // limit of the lens, pull back along the same line above the terrace.
  if(p.id==='open-works-dial'&&aspect<1.6){
    const scale=1.6/aspect,half=Math.tan(rad(v.fov/2))*scale;
    v.fov=T.MathUtils.radToDeg(2*Math.atan(Math.min(half,.9)));
    v.radius*=Math.max(1,half/.9);
  }else if(aspect<1) {
    const factor=T.MathUtils.clamp(1/aspect,1,2.5);
    v.fov=Math.min(82,v.fov+factor*7);
    if(opening)v.radius*=1+(factor-1)*.12;
    // The reverse view compares the two ends of a long stair. Keep
    // the blade in frame as well as the figure on the near terrace.
    if(p.id==='noon-sightline')v.radius*=factor**.78;
  }
  if(maritime&&aspect<1.21) {
    const a=v.yaw,d=v.radius*Math.cos(v.pitch),s=Math.sin(a),c=Math.cos(a);
    const x=v.target.x+d*s,z=v.target.z+d*c;
    const dx=x-v.marker.x,dz=z-v.marker.z;
    const offset=Math.atan2(dx*c-dz*s,dx*s+dz*c);
    const limit=.78*Math.atan(aspect*Math.tan(rad(v.fov/2)));
    v.yaw+=offset-T.MathUtils.clamp(offset,-limit,limit);
    v.target.x=x-d*Math.sin(v.yaw);
    v.target.z=z-d*Math.cos(v.yaw);
  }
  return v;
}

// Fit a whole route in the frame. Use the projected bounds of each
// named group so a long diagonal level can use the width of the screen.
export function whole(model,aspect){
  const portrait=aspect<1;
  const direction=model.lay.at('uncounted-rotunda')?-1:1;
  // Long processions can use the width of a tablet, or the height of
  // a phone. Keep the entrance on the near side where the fit allows.
  if(model.lay.visit){
    const start=model.lay.P[0],point=new V(start.x,start.y,start.z);
    let best,score=Infinity;
    for(let i=0;i<24;i++){
      const v=routeView(model,aspect,rad(7.5+15*i));
      const forward=(point.x-v.target.x)*Math.sin(v.yaw)+(point.z-v.target.z)*Math.cos(v.yaw);
      const cost=v.radius-Math.min(0,forward)*.15;
      if(cost<score){best=v;score=cost;}
    }
    return best;
  }
  return routeView(model,aspect,rad(direction*(portrait?-22:41)));
}
function routeView(model,aspect,yaw){
  const pitch=rad(aspect<1?59:51),fov=42;
  const eye=new V(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw));
  const right=new V(Math.cos(yaw),0,-Math.sin(yaw)),up=new V().crossVectors(eye,right);
  const projected=new T.Box3(),pts=[];
  for(const mesh of model.g.children) {
    if(mesh.userData.layer==='surrounds'||mesh.userData.part==='Horizon')continue;
    if(model.sea?.art&&['glow','water'].includes(mesh.userData.layer))continue;
    const g=mesh.geometry;
    if(!g)continue;
    if(!g.boundingBox)g.computeBoundingBox();
    const b=g.boundingBox;
    for(let j=0;j<8;j++) {
      const p=new V((j&1?b.min:b.max).x,(j&2?b.min:b.max).y,(j&4?b.min:b.max).z);
      const v=new V(right.dot(p),up.dot(p),eye.dot(p));
      projected.expandByPoint(v);pts.push(v);
    }
  }
  const c=projected.getCenter(new V());
  const target=new V().addScaledVector(right,c.x).addScaledVector(up,c.y).addScaledVector(eye,c.z);
  const slope=Math.tan(rad(fov/2));
  const pad=model.lay.visit ? .86 : .72,side=model.lay.visit ? .85 : .8;
  const radius=Math.max(...pts.map(p=>p.z-c.z+Math.max(Math.abs(p.x-c.x)/(aspect*side),Math.abs(p.y-c.y)/pad)/slope));
  return {target,radius,yaw,pitch,fov,overview:true,floor:0,walk:false,cut:false,surrounds:false};
}
