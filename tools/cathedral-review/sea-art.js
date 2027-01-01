// The finished harbour uses the same meshes, changing tide, storm sky,
// relief and working doors as a planned visit. The review supplies the
// camera and scale figure. No campaign, player or save is constructed.
import { T, stockShadow } from '../../js/gfx.js';
import { PALETTES } from '../../js/data.js';
import { ocean } from '../../js/sea_water.js';
import { Mirror, reflection } from '../../js/polish.js';
import { hero, hole, thin, wind, seeThrough } from '../../js/props.js';
import { skyDome } from '../../js/sky.js';
import { halos } from '../../js/gothic.js';
import { pools } from '../../js/firelight.js';

// All twelve stages share the same storm front. The shader still moves
// and lights it. The precomputed panorama saves a long volume pass on
// each visit. Headless captures may also supply the map as a data URL.
let storm;
function lightSky(dome){
  const source=globalThis.silentSeaSky??(document.querySelector?.('script[src="viewer.js"]')?'storm.webp':null);
  if(!source)return;
  storm??=new T.TextureLoader().loadAsync(source).then(pic=>{
    pic.flipY=false;
    pic.wrapS=T.RepeatWrapping;
    pic.minFilter=T.LinearFilter;
    pic.generateMipmaps=false;
    return pic;
  }).catch(()=>null);
  return storm.then(pic=>{
    if(!pic)return; // The original sky can still paint its own clouds.
    dome.material.uniforms.pic.value=pic;
    dome.onBeforeRender=()=>{};
  });
}

// All distances in the live mist are in metres from the eye. Ease it
// off when looking at an entire route from high above the water.
const range={value:1};
function surface(s){
  s.uniforms.reviewRange=range;
  s.vertexShader='uniform float reviewRange;\n'+s.vertexShader
    .replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth*=reviewRange;\n#endif');
  // The game renders its own depth shadows. In the viewer retain the
  // renderer's ordinary PCF maps without modifying the global chunks.
  s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',stockShadow);
}
function climate({sun,hemi,bounce},pal){
  sun.color.setHex(pal.sun);sun.intensity=pal.light.sun;
  hemi.color.setHex(pal.hemi[0]);hemi.groundColor.setHex(pal.hemi[1]);
  hemi.intensity=pal.light.sky;
  bounce.color.setHex(pal.sky[1]);bounce.intensity=.28;
  bounce.position.fromArray(pal.light.dir).multiplyScalar(-1);
  bounce.position.y=11;
}

// Keep one copy per surface within this harbour. The markings and the
// section plane must never leak back into Explore's cached materials.
function finishes(group){
  const copies=new Map();
  for(const mesh of group.children){
    const src=mesh.material;
    if(!src||src.isShaderMaterial)continue;
    if(!copies.has(src)){
      const m=src.clone();
      // MeshStandardMaterial.copy resets the custom grain and bump flags.
      if(src.defines)m.defines={...src.defines};
      m.onBeforeCompile=src.onBeforeCompile;
      m.customProgramCacheKey=src.customProgramCacheKey;
      copies.set(src,m);
    }
    mesh.material=copies.get(src);
  }
  return [...copies.values()];
}

function* assemble(lay,hall,doc){
  yield 'Charting the shore…';
  lay.planned=lay.port.slug;
  const pal=PALETTES.brine,time={value:0},g=new T.Group();
  const fog=new T.Fog(pal.fog,0,215.84);
  const dome=skyDome(pal,time,false),lit=lightSky(dome);
  // A sheet of water can be more than 395 m away in Whole level.
  dome.material.vertexShader=dome.material.vertexShader.replace(/}$/, 'gl_Position.z=gl_Position.w;}');
  const w={lay,g,pal,fog,dome,time,anim:[],lamps:[],halos:[],glints:[],smokes:[]};
  g.name=doc.name;
  const sea=ocean(w),mesh=g.children[0];
  g.remove(mesh);
  mesh.name='Brine';
  const water=[mesh],spray=[];
  const veil=mesh.material.uniforms.veil.value,limits=veil.clone();
  const work=hall.setting(w,sea,seeThrough,thin);
  // Only one room or crossing is built at a time in the interactive
  // review. Abandoning a visit must also release its partial geometry.
  let ready=false;
  try{
    for(const [i,p] of lay.P.entries()){
      yield 'Building room '+(i+1)+' of '+lay.P.length;
      work.island(p);
    }
    for(const [i,b] of lay.B.entries()){
      yield 'Building crossing '+(i+1)+' of '+lay.B.length;
      work.bridge(b);
    }
    yield 'Setting the distant fleet…';
    work.horizon();
    yield 'Lighting the shore…';
    ready=true;
  }finally{
    if(!ready){
      for(const m of g.children)m.geometry?.dispose();
      mesh.geometry.dispose();
      dome.free();dome.geometry.dispose();dome.material.dispose();
      work.dispose();
      g.clear();
    }
  }
  for(const p of lay.P)p.stance=lay.ground(p.x+p.enter[0],p.z+p.enter[1]);
  for(const m of g.children){
    // Wreckage strand-lines sit on the offshore flats. They should
    // disappear with the shore, even where they overhang the water.
    if(m.userData.part==='Salt flats')m.userData.layer='surrounds';
    if(m.material?.uniforms?.walker){
      const part=lay.shapeOf(m.position.x,m.position.z);
      m.userData={layer:'water',part:part?.id};
      water.push(m);
    }
    if(/ \/ (froth|wave|spray|fall|sluice)$/.test(m.name))spray.push(m);
  }
  const lights=[];
  if(w.lamps.length)lights.push(pools(w.lamps,time));
  if(w.halos.length)lights.push(halos(w.halos,time));
  for(const l of lights){
    l.userData.layer='glow';
    g.add(l);
  }
  const materials=finishes(g);
  const mirror=new Mirror(true);
  const eye=new T.Matrix4(),lens=new T.Matrix4();
  let lastSky,lastTime,lastDoors,lastWidth,lastHeight;
  function reflect(renderer,camera,world,sky,view){
    time.value=wind.value=view.time??0;
    fog.near=time.value%1000;
    // The review looks much farther along the water than the player
    // camera. Leave the flagship in silhouette beyond the first quay.
    range.value=.76/(1+Math.max(0,view.radius-58)*.014);
    // Extend the water sheet for bird's-eye shots. The shader reads
    // world metres, so the ripples and shore chart keep their scale.
    // Let sea haze soften individual glints in Whole level. At a
    // room's normal orbit the game still supplies the full reflections.
    const haze=Math.max(range.value,Math.min(.32,147/view.radius));
    veil.copy(limits).multiplyScalar(1/haze);
    mesh.scale.setScalar(Math.max(1,view.radius/180));
    const p=view.walk?view.target:view.marker??view.target;
    hero.value.copy(p);
    if(view.walk)hero.value.y-=1.7;
    else if(!view.marker)hero.value.set(10000,0,10000);
    hole.value.set(1,0,view.floor??0);
    work.watch({cine:true,cam:camera,p},0);
    w.detail?.(camera);
    for(const animate of w.anim)animate(time.value,false);
    const wet=view.water!==false,far=!view.cut&&view.surrounds!==false;
    for(const m of water)m.visible=wet;
    for(const m of spray)m.visible=wet&&(m.userData.layer!=='surrounds'||far);
    for(const l of lights)l.visible=!view.cut;
    reflection.uMirrorOn.value=0;
    if(!wet||view.cut||view.fast||view.pitch>1.32||view.radius>180||
       camera.position.y<=sea.level+.5||!renderer.extensions.has('EXT_color_buffer_float'))return;
    // Only the ripples move on a still camera. Reuse the reflected
    // shoreline between small changes of cloud and lantern light.
    const count=lay.doors().length,canvas=renderer.domElement;
    if(lastSky===far&&lastDoors===count&&lastWidth===canvas.width&&lastHeight===canvas.height&&eye.equals(camera.matrixWorld)&&
       lens.equals(camera.projectionMatrix)&&Math.abs(time.value-lastTime)<.5){
      reflection.uMirrorOn.value=1;
      return;
    }
    const s=Math.min(1.5,2550/Math.max(canvas.width,canvas.height));
    mirror.size(canvas.width*s,canvas.height*s,2);
    mirror.on=true;
    mirror.draw(renderer,world,camera,water,sea.level);
    eye.copy(camera.matrixWorld);
    lens.copy(camera.projectionMatrix);
    lastSky=far;lastTime=time.value;lastDoors=count;lastWidth=canvas.width;lastHeight=canvas.height;
  }
  function dispose(){
    g.removeFromParent();
    for(const m of g.children)m.geometry?.dispose();
    for(const m of materials)m.dispose();
    for(const l of lights)l.material.dispose();
    mesh.removeFromParent();mesh.geometry.dispose();
    dome.removeFromParent();dome.free();dome.geometry.dispose();dome.material.dispose();
    if(mirror.rt){
      if(reflection.uMirror.value===mirror.rt.texture)mirror.size(0,0,0);
      else mirror.rt.dispose();
    }
    work.dispose();
    g.clear();
  }
  const grade={...pal.grade,...lay.view.tone};
  const art={pal,fog,dome,ready:lit,climate,surface,materials,grade};
  return {lay,g,work,sea:{art,mesh,reflect},dispose};
}
// Captures need synchronous construction. The live viewer presents the
// room still first and lets the browser paint between construction steps.
function build(...args){
  const steps=assemble(...args);
  let step;
  do{step=steps.next();}while(!step.done);
  return step.value;
}
async function prepare(lay,hall,doc,signal,report){
  const steps=assemble(lay,hall,doc);
  const cancel=()=>steps.return();
  signal.addEventListener('abort',cancel,{once:true});
  try{
    let i=0;
    while(!signal.aborted){
      const step=steps.next();
      if(step.done)return step.value;
      report(step.value,++i/(lay.P.length+lay.B.length+3));
      await new Promise(resume=>requestAnimationFrame(()=>setTimeout(resume,0)));
    }
  }finally{
    signal.removeEventListener('abort',cancel);
  }
}
export const seaArt={build,prepare};
