// Shared mesh batching, animation, planning markers and secret panels.
import * as T from '../../three.js';
import { Blocks } from '../cathedral/blocks.js';
import { H as court,solid,at,angle,polar,clock,hoop } from '../hours/kit.js';
import { gardenSuns,skyBodies } from './suns.js';
import { silver } from './mirror.js';

// Re-centre a moving batch about its own bearing without changing the
// triangles shared with the static model export.
export class Mason extends Blocks {
  constructor(c,part,y=part.y) {
    super(c,part,y);
    this.folder=c.lay.visit.folder;
    this.palette=c.palette;
  }
  // Trim follows the actual treads, including a flat landing on either
  // side. Never extend a runner beneath the adjacent room's decoration.
  run(b,offset,width,tone,dy=.022) {
    const a=angle(b.A,b.C),pt=t=>at(b.A,a,t,offset);
    for(const [start,end,y,z] of b.parts) {
      const n=y===z?1:b.steps;
      for(let i=0;i<n;i++) {
        const l=start+(end-start)*i/n,r=start+(end-start)*(i+1)/n;
        const floor=y+(z-y)*(i+.5)/n-.022;
        this.bar(pt(l),pt(r),width,floor+dy,.006,tone);
        if(i&&y!==z) {
          const delta=(z-y)/n;
          this.box(pt(l),.014,width,floor+dy-Math.max(0,delta),Math.abs(delta)+.006,tone,a);
        }
      }
    }
  }
  flush() {
    const {w,motions}=this.c, first=w.g.children.length;
    super.flush();
    for(const mesh of w.g.children.slice(first)){
      const m=motions.find(v=>v.id===mesh.userData.layer);
      if(m) {
        m.mesh=mesh;
        m.centre=new T.Vector3(...m.pivot);
        m.axis=m.vertical||m.kind==='turn'||m.kind==='slide'?new T.Vector3(0,1,0):new T.Vector3(-Math.sin(m.a),0,Math.cos(m.a));
        mesh.userData.layer=m.layer;
        // A motion gets its own batch name, but still uses the source
        // layer's material, including lit coals and luminous arcs.
        mesh.material=this.c.material(m.layer);
      }
      if(['light','surrounds','steam','water','crystal'].includes(mesh.userData.layer))
        mesh.castShadow=mesh.receiveShadow=false;
      // Keep the cover pickable at walking height, above the gear train.
      if(mesh.userData.layer==='crystal')mesh.userData.layer='deck';
    }
  }
}

export function workshop(w,seeThrough,palette) {
  const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
  const light=new T.MeshBasicMaterial({vertexColors:true});
  const steam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.23,depthWrite:false});
  steam.name='Steam';
  const crystal=new T.MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:.14,roughness:.24,depthWrite:false});
  crystal.name='Clock glass';
  const water=new T.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.22});
  const ice=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.31});
  ice.name='Lake ice';
  if(w.reflection)silver(ice,w.reflection);
  water.name='Black water';
  stone.name=palette?.name??'Court of Hours · ivory and brass';
  light.name='Shaft of sunlight';
  if(seeThrough){
    stone.onBeforeCompile=seeThrough;
    // Light rays, braziers and the bright edges of the slot should fade
    // with the structure when the gameplay camera moves behind them.
    // MeshBasicMaterial lacks the view-space position used by seeThrough.
    light.onBeforeCompile=s=>{
      const position='varying vec3 vViewPosition;\n';
      s.vertexShader=position+s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n vViewPosition=-mvPosition.xyz;');
      s.fragmentShader=position+s.fragmentShader;
      seeThrough(s);
    };
  }
  const motions=[];
  return {
    w,palette,lay:w.lay,look:{},watching:[],motions,light,
    material:layer=>layer==='light'?light:layer==='steam'?steam:layer==='crystal'?crystal:layer==='water'?water:
      layer==='ice'||layer==='mirror'?ice:stone,
    ground(){},finish(){},
    update(time){
      for(const m of motions) {
        const {mesh,centre,axis,kind,amplitude,speed,phase}=m;
        if(!mesh)continue;
        if(m.animate){m.animate(m,time);continue;}
        const a=speed*time+phase;
        if(kind==='slide') {
          mesh.position.y=amplitude*Math.sin(a);
          continue;
        }
        mesh.quaternion.setFromAxisAngle(axis,kind==='swing'?amplitude*Math.sin(a):a);
        mesh.position.copy(centre).applyQuaternion(mesh.quaternion).negate().add(centre);
      }
    },
    dispose(){stone.dispose();light.dispose();steam.dispose();crystal.dispose();water.dispose();ice.dispose();}
  };
}

// Thin rings give the planned positions without putting painted fighters
// or collision on the fighting floor. Only the coffer is solid.
export function marks(k) {
  const H=k.palette??court;
  k.layer='marks';
  for(const q of k.c.lay.plan.items) {
    if(q.parent!==k.part.id||k.made&&q.type!=='treasure')continue;
    const p=[q.x,q.y];
    if(q.type==='treasure') {
      if(k.made){solid(k,p,1.64,1.03);k.made.coffer(k,p);continue;}
      k.box(p,1.64,1.03,0,.18,H.bronze);
      k.box(p,1.54,.97,.18,.62,H.shade);
      k.box(p,1.67,1.04,.8,.17,H.brass);
      for(const s of [-1,1]) k.box([q.x+s*.53,q.y],.13,1.05,.1,.89,H.brass);
      k.drum(p,.34,.966,.064,H.gold);
      solid(k,p,1.64,1.03);
    } else if(q.type==='start'||q.type==='exit'){
      k.ring(p,1.7,.16,.056,.016,q.type==='exit'?H.brass:H.iron,0,360,32);
    } else if(q.type==='boss'||q.type==='enemy') {
      const r=q.type==='boss'?1.47:q.id.includes('champ')?.89:.59;
      for(let i=0;i<(q.count??1);i++) {
        const v=q.count>1?polar(p,q.radius,i*360/q.count+90):p;
        k.ring(v,r,.098,.056,.013,H.shade,0,360,20);
        k.drum(v,r*.23,.056,.014,H.brass,10);
      }
    }
  }
}

export function seal(k,b) {
  const H=k.palette??court;
  const {lay}=k.c, d=lay.plan.items.find(q=>q.type==='door'), p=[d.x,d.y];
  const a=angle(b.A,b.C)+Math.PI/2, y=lay.ground(...p);
  const gap=d.w/2,side=b.w-gap+.24;
  k.layer='structure';
  const jamb=s=>at(p,a,s*(gap+side/2));
  k.fit?.openings.push({what:d.id,a:b.A,b:b.C,left:jamb(-1),right:jamb(1)});
  for(const s of [-1,1]){
    const q=jamb(s);
    k.box(q,side,1.28,y-.38,4.56,H.stone,a,'jamb');
    k.box(q,side*.8,1.37,y+.4,3.3,H.marble,a);
    solid(k,q,side,1.38,a);
    for(const v of [.13,3.66])k.box(q,side,1.57,y+v,.31,H.brass,a);
  }
  k.box(p,2*b.w+.79,1.59,y+4.1,.34,H.bronze,a);
  k.box(p,2*b.w+1.06,1.8,y+4.44,.41,H.marble,a);
  hoop(k,p,y+4.8,1.27,.28,.46,H.brass,a,-90,90,16);
  lay.canStrike=({x,z})=>lay.doors().length>0 && Math.hypot(x-d.x,z-d.y)<4;
  lay.unseal=()=>{lay.open(d.id);k.c.panel.visible=false;};
  k.c.watching.push(({p})=>{
    if(lay.canStrike(p) && (p.act?.id==='attack'&&p.act.t>.12||p.act?.id==='dodge'))lay.unseal();
  });
  k.layer='panel';
  if(k.made?.door)return k.made.door(k,b,p,a,y,d.w);
  k.box(p,d.w,.79,y,4.13,H.shade,a,'door');
  const grille=['d-sand-chute','d-pledge','d-oil-pan'].includes(d.id);
  const count=grille?11:2;
  for(let i=0;i<count;i++) {
    const w=d.w/count, q=at(p,a,(i-(count-1)/2)*w);
    k.box(q,grille?.16:w-.064,.89,y+.17,3.69,grille?H.brass:H.pale,a);
  }
  for(const h of [.16,3.79]) k.box(p,d.w,1.02,y+h,.208,H.bronze,a);
  if(d.id==='d-mainspring'||d.id==='d-keystone')clock(k,at(p,a,0,.52),y+2,1.65,a,true);
  else{
    hoop(k,p,y+2,1.07,.137,1.06,H.brass,a,0,360,24);
    k.box(p,.12,1.085,y+.44,3.12,H.bronze,a);
  }
}

function skyForVisit(w){
  const sky=w.lay.view?.sky;
  if(!sky||!w.dome)return;
  const {climate,bearing,second}=sky,mat=w.dome.material;
  Object.assign(mat.uniforms,{
    climate:{value:climate},towardSun:{value:new T.Vector3(...bearing)},
    towardMoon:{value:new T.Vector3(...(second??bearing))},
  });
  mat.fragmentShader=(sky.bodies??skyBodies)+mat.fragmentShader.replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(bodies(d,c),1.);');
  if(!second)return;
  const lamp=new T.DirectionalLight(...gardenSuns.pearlLight);
  lamp.intensity=sky.pearl??lamp.intensity;
  lamp.name='Pearl eclipse';
  lamp.castShadow=true;
  const map=lamp.shadow;
  map.mapSize.setScalar(w.rich?1536:1024);
  map.bias=-.00018;
  map.normalBias=.047;
  Object.assign(map.camera,{left:-50,right:50,top:50,bottom:-50,near:.5,far:260});
  map.camera.updateProjectionMatrix();
  const offset=new T.Vector3(...second).normalize().multiplyScalar(130);
  w.g.add(lamp,lamp.target);
  function follow(p){
    const at=lamp.target.position;
    at.set(Math.round(p.x),Math.round(w.lay.ground(p.x,p.z)),Math.round(p.z));
    lamp.position.copy(at).add(offset);
  }
  follow(w.lay.P[0]);
  return {follow,dispose:()=>{lamp.shadow.dispose();lamp.removeFromParent();lamp.target.removeFromParent();}};
}

export function visit({room,road,beyond,workshop},w,seeThrough,thin) {
  const c=workshop(w,seeThrough);
  const pearl=skyForVisit(w);
  let elapsed=0;
  return {
    get ocean(){return w.lay.mirror??w.lay.ice;},
    island(p){room(c,p);},
    bridge(b){road(c,b);},
    horizon(){beyond(c);c.packForDisplay?.();},
    watch(g,dt=0){
      thin.value=g.cine?0:1;
      elapsed+=dt;
      c.update(elapsed);
      pearl?.follow(g.p);
      for(const visit of c.watching)visit(g);
    },
    dispose(){thin.value=0;c.dispose();pearl?.dispose();}
  };
}
