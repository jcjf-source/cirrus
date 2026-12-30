// Static review lighting, with a switchable floor grid. Nothing from the
// campaign or player save is loaded by this page.
import * as T from '../../js/three.js';
import { contacts } from './depth.js';
import { levelFrom } from '../../js/plan_level.js';
import * as shell from '../../js/halls/cathedral.js';
import { rad } from '../../js/halls/cathedral/blocks.js';

export function build(doc,geometry=true) {
  const lay=levelFrom(shell.fitPlan(doc));
  lay.view=shell.view(lay);
  if(!geometry) return {lay};
  const g=new T.Group();
  const work=shell.workshop({lay,g});
  for(const p of lay.P) shell.room(work,p);
  for(const b of lay.B) shell.road(work,b);
  shell.beyond(work);
  g.name=doc.name;
  return {lay,g,work};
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
void main(){
  vec3 n=normalize(direction);
  vec3 col=mix(edge,zenith,smoothstep(-.17,.66,n.y));
  col=mix(col,under,smoothstep(.0,.85,-n.y));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

export function studio(canvas) {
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
  const hemi=new T.HemisphereLight(0xbfd3f8,0x73655a,1.28);
  const bounce=new T.DirectionalLight(0xc3d6f4,.46);
  bounce.position.set(42,25,-44);
  world.add(hemi,sun,sun.target,bounce);
  const sky=new T.Mesh(new T.SphereGeometry(1000,32,16),new T.ShaderMaterial({
    uniforms:{zenith:{value:new T.Color(0x263447)},edge:{value:new T.Color(0x9daebb)},under:{value:new T.Color(0x394552)}},
    vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false
  }));
  sky.frustumCulled=false; sky.renderOrder=-1; world.add(sky);
  world.fog=new T.FogExp2(0x8799b1,.0048);
  const rulers={value:0}, ceiling={value:9999};
  let current,span=-1;
  const man=scaleFigure();
  world.add(man);
  const change=model=>{
    if(current) world.remove(current.g);
    current=model;
    const m=model.work.material();
    m.onBeforeCompile=s=>{
      s.uniforms.uGrid=rulers;
      s.uniforms.uCut=ceiling;
      s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n P=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='varying vec3 P; uniform float uGrid,uCut;\n'+s.fragmentShader
        .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
          if(P.y>uCut)discard;`)
        .replace('#include <color_fragment>',`#include <color_fragment>
          if (uGrid>0. && abs(dFdx(P.y))+abs(dFdy(P.y))<.001 && P.y<10.) {
            vec2 g=abs(fract(P.xz-.5)-.5)/max(fwidth(P.xz),vec2(.0001));
            vec2 v=abs(fract(P.xz*.2-.5)-.5)/max(fwidth(P.xz*.2),vec2(.0001));
            float thin=1.-smoothstep(.12,.88,min(g.x,g.y));
            float wide=1.-smoothstep(.3,1.3,min(v.x,v.y));
            float close=1.-smoothstep(.11,.52,length(fwidth(P.xz)));
            diffuseColor.rgb*=1.-.19*thin*close-.32*wide;
          }`);
    };
    world.add(model.g);span=-1;
  };
  function light(target,dist) {
    const next=dist>160?244:dist>80?112:dist>38?76:48;
    if(next===span && sun.target.position.distanceTo(target)<span*.24) return;
    span=next;
    const v=new V(-.83,1.28,.67).normalize().multiplyScalar(next*2+115);
    sun.position.copy(target).add(v);sun.target.position.copy(target);
    Object.assign(map.camera,{left:-span,right:span,bottom:-span,top:span,near:.3,far:next*4+260});
    map.camera.updateProjectionMatrix();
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
    camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    world.fog.density=.00495/(1+Math.max(0,radius-58)*.018);
    if(marker) { man.position.copy(marker);man.rotation.y=yaw; }
    man.visible=!walk && !!marker && radius<152;
    for(const mesh of current.g.children) if(mesh.userData.layer==='surrounds')
      mesh.visible=!cut && view.surrounds!==false;
    rulers.value=+grid;
    ceiling.value=cut?view.floor+3.8:9999;
    if(cut) { sun.castShadow=false; renderer.shadowMap.enabled=false; }
    else if(!sun.castShadow) { sun.castShadow=true;renderer.shadowMap.enabled=true;span=-1; }
    light(target,radius);
    if(view.fast || cut) renderer.render(world,camera);
    else shaded(world);
  }
  const resize=(w=innerWidth,h=innerHeight)=>{
    const scale=Math.min(devicePixelRatio||1,1.8,Math.sqrt(3400000/(w*h)));
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  };
  function pick(x,y,deckOnly=false) {
    const caster=new T.Raycaster();
    caster.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
    const parts=current.g.children.filter(m=>m.visible&&(!deckOnly||m.userData.layer==='deck'));
    return caster.intersectObjects(parts,false).find(h=>h.point.y<=ceiling.value);
  }
  return {camera,world,draw,resize,change,pick,renderer};
}

// A neutral 1.8 m mannequin, always resting on the plan surface.
function scaleFigure(){
  const g=new T.Group(), m=new T.MeshStandardMaterial({color:0x384552,roughness:.96});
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
  const [a,b,t,radius,fov=54]=preset[p.id];
  const marker=new V(p.x+p.enter[0],p.y,p.z+p.enter[1]);
  return {target:new V(...t),radius,fov,yaw:rad(a),pitch:rad(b),marker,floor:p.y,grid:false,cut:false,walk:false};
}

// Fit a whole route in the frame. Use the projected bounds of each
// named group so a long diagonal level can use the width of the screen.
export function whole(model,aspect){
  const portrait=aspect<1;
  const direction=model.lay.at('uncounted-rotunda')?-1:1;
  const yaw=rad(direction*(portrait?-22:41)),pitch=rad(portrait?59:51),fov=42;
  const eye=new V(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw));
  const right=new V(Math.cos(yaw),0,-Math.sin(yaw)),up=new V().crossVectors(eye,right);
  const projected=new T.Box3(),pts=[];
  for(const mesh of model.g.children) {
    if(mesh.userData.layer==='surrounds')continue;
    const g=mesh.geometry;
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
  const radius=Math.max(...pts.map(p=>p.z-c.z+Math.max(Math.abs(p.x-c.x)/(aspect*.8),Math.abs(p.y-c.y)/.72)/slope));
  return {target,radius,yaw,pitch,fov,overview:true,floor:0,walk:false,cut:false,surrounds:false};
}
