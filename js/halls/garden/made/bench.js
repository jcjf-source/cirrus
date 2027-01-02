// Build in the drawing's own coordinates. frame.within places each mesh,
// then packForDisplay can measure it, build its distant index and bind
// all the parts of a moving instrument to the same world-space pivot.
import { T, CASTER, REFLECTED } from '../../../gfx.js';
import { Finished } from '../../sea/made/bench.js';
import { finishMesh } from '../../pack.js';
import { Mason } from '../../realms/workshop.js';
import { H, polar } from '../../hours/kit.js';
import { C } from '../flora.js';

const brass = new Set([C.brass,C.gold,C.bronze,C.copper,C.iron,H.iron,H.gold,H.brass,H.bronze,H.copper,
  0xa4895f,0x8d4f2e,0x3f6a63,0xa83e33]);
const walls = new Set([C.base,C.stone,C.slate,C.deep,C.ink,0xa85f42,0x343d45,0x5a6465]);
const windows = new Set([0xb9d3d6,0xa6c6cb,0xd3d9c4]);
const daylight = new Set(['glass','glow','water','shallows','mirror','still','fall','inlay','flags','mosaic','paving','lens','washed']);
const colours = new Map();
function paint(mat, hex, scale = 1) {
  let c = colours.get(hex);
  if (!c) {
    c = new T.Color(hex).toArray();
    colours.set(hex,c);
  }
  return [mat,scale === 1 ? c : c.map(v=>v*scale)];
}

export class Garden extends Finished {
  constructor(c, part, y = part.y ?? 0) {
    super(c,part,y);
    this.folder = c.lay.visit.folder;
    this.palette = c.palette;
    this.made = c.made;
    this.paint = paint;
    this.bevel = {metal:.019,stone:.042,wall:.053,flags:.022,glass:.01};
    this.worn = {metal:1.47,stone:1.17,wall:1.28,flags:1.18};
  }
  coat = tone => {
    if (Array.isArray(tone)) return tone;
    const P = this.palette;
    if (this.layer === 'light') return paint('glow',tone,1.6);
    if (this.layer === 'steam') return paint('glass',tone);
    if (this.layer === 'mirror') return paint('mirror',tone);
    if (this.layer === 'water') return paint(tone===C.ice || tone===C.glass ? 'fall' : 'water',tone);
    if (brass.has(tone) || tone===P.brass || tone===P.bronze) return paint('metal',tone);
    if (P.tiles.includes(tone)) return paint('flags',tone);
    if (windows.has(tone)) return paint('glazing',tone);
    if (tone===C.bark || tone===C.shadow || tone===C.white) return paint('bark',tone);
    if (walls.has(tone) || tone===P.stone || tone===P.base || tone===P.slate) return paint('wall',tone);
    return paint('stone',tone);
  };

  get batch() { return {face:(P,c,k)=>this.polygon(P,this.coat(c),k)}; }
  lot(mat) { return super.lot(this.overhead ? mat+'|overhead' : mat); }
  run(...args) { Mason.prototype.run.call(this,...args); }

  // The sea's tubes trace a section the other way round from a lathe.
  // Keep both end caps as drawn but turn the mantle outwards.
  tube(...args) {
    this.inside = true;
    try { super.tube(...args); } finally { this.inside = false; }
  }
  sheet(rows,c,o = {}) { super.sheet(rows,c,this.inside ? {...o,flip:!o.flip} : o); }

  // The pillars share courses. Flags and mosaic panels get their own
  // stone grain while a length of bronze is polished along its edge.
  grain(mat,N) {
    if (mat !== 'wall') return;
    if (Math.abs(N[1])>.7) return p=>[p[0],p[2]];
    const l = Math.hypot(N[0],N[2]) || 1;
    return p=>[(p[0]*N[2]-p[2]*N[0])/l,p[1]];
  }
  shell(low,high,tone) {
    const coat = this.coat(tone);
    const thin = Math.abs(low[0][1]-high[0][1])<.045;
    // Save the full chamfer for things that come close to the eye.
    const plain = thin || this.layer==='surrounds' || coat[0]==='water' || coat[0]==='fall';
    this.prism(low,high,coat,plain ? {b:0} : undefined);
  }
  ring(p,r,w,y,h,c,start=0,end=360,n) {
    if (y<-.01 || y+h>.09 || this.layer==='water') return super.ring(p,r,w,y,h,c,start,end,n);
    const [mat,ink] = this.coat(c);
    const count = Math.max(n??0,Math.ceil(Math.abs(end-start)/360*(32+6*r)),3);
    const rows = Array.from({length:count+1},(_,i)=>[r-w,r].map(R=>this.v(polar(p,R,start+(end-start)*i/count),y+h)));
    this.sheet(rows,[mat==='metal'?'inlay':'mosaic',ink],{along:true,flip:end<start});
  }

  // These lists are shared by all the local room frames. Store positions
  // in the same space as the finished meshes.
  site(p,y) {
    const [x,z] = this.c.frame?.out(p) ?? p;
    return [x,this.y+y,z];
  }
  mist(p,y,riseWidth,h) { this.c.steams.push([...this.site(p,y),riseWidth,h,0]); }
  lustre(p,y,r,hex,power=1) {
    if (this.layer==='surrounds' || this.part.id==='Horizon') return;
    const [x,Y,z] = this.site(p,y);
    const floor=this.part.parts ? this.c.lay.ground(x,z) : this.y;
    this.c.lights.push([x,Y,z,r,hex,power,floor]);
  }

  flush() {
    const {c} = this;
    for (const [name,lot] of this.lots) {
      if (!lot.m) continue;
      const [layer,mat,overhead] = name.split('|');
      const m = new T.Mesh(lot.geometry(),c.surface(mat,overhead));
      m.name = this.part.id+' / '+layer+' / '+mat;
      Object.assign(m.userData,{part:this.part.id,layer});
      const near = this.part.id!=='Horizon';
      m.castShadow = near && !daylight.has(mat) && !(layer==='deck' && this.part.parts);
      m.receiveShadow = near && mat!=='glow';
      if (overhead) {
        m.userData.overhead=true;
        c.roof.push(m);
      }
      if (mat==='glass') m.renderOrder=3;
      // Keep all the lock's materials together. Otherwise the static
      // shadow pass can leave a detached silhouette after the strike.
      if (layer==='panel') {
        if (!c.panel) {
          c.panel=new T.Group();
          c.panel.name='Garden gate';
          c.w.g.add(c.panel);
        }
        c.panel.add(m);
      } else c.w.g.add(m);
      c.finishedMeshes.push(m);
    }
    this.lots.clear();
  }
}

export function mount(c) {
  // Below the grille one can see the missing pane and the whole repair.
  // Above it the walking camera needs an unobstructed view of both ways
  // out. Keep the roof in the water and in both shadow maps throughout.
  if (c.roof.length) {
    const {x,y,z}=c.lay.at('root-under-nw');
    c.watching.push(({cam,p,cine})=>{
      const cut=!cine && cam.position.y>y+2.39 && Math.hypot(x-p.x,z-p.z)<32;
      for(const m of c.roof) {
        m.layers.set(cut ? REFLECTED : 0);
        if(cut)m.layers.enable(CASTER);
      }
    });
  }
  const motions = new Map(c.motions.map(m=>[m.id,m]));
  for (const mesh of c.finishedMeshes) {
    const m = motions.get(mesh.userData.layer);
    if (m) {
      if (!m.mesh) {
        m.mesh = new T.Group();
        m.mesh.name = m.id;
        m.centre = new T.Vector3(...m.pivot);
        m.axis = m.vertical || m.kind==='turn' || m.kind==='slide' ?
          new T.Vector3(0,1,0) : new T.Vector3(-Math.sin(m.a),0,Math.cos(m.a));
        c.w.g.add(m.mesh);
      }
      mesh.userData.layer = m.layer;
      m.mesh.add(mesh);
    }
    finishMesh(c,mesh);
  }
  c.finishedMeshes.length = 0;
}
