// All hit detection and payments belong to Penance. These one-shot effects
// can disappear early on a reset without adding an actor to the fight.
import { T, TAU, clamp } from './gfx.js';
import { Chasing, contour } from './chasing.js';
import { maskGeometry } from './funeral_bell.js';
import { bearing, gap } from './arrow_paths.js';
import { sfx } from './audio.js';

const ivory = 0xfff4d2, gold = 0xffc562, violet = 0xb697ff, dusk = 0x452452, mint = 0x87ffdb;
const at = new T.Vector3();
const ease = u => clamp(u,0,1)**2 * (3-2*clamp(u,0,1));

function phantom(g, opacity = .86) {
  g.userData.keep = true;
  const material = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false });
  material.userData.keep = true;
  const m = new T.Mesh(g,material);
  m.renderOrder = 4;
  return m;
}

function pallbearer() {
  const robe = new Chasing(), hammer = new Chasing();
  robe.shape(contour([[0,.48,.34,-.19],[.39,.418,.283,-.08],[.94,.27,.226],
    [1.38,.556,.317],[1.54,.43,.25],[1.69,.232,.187]],24,(p,a,j)=>{
    const r = Math.cos(a*12);
    if (!j) p[1] += r*.191;
    p[0] *= 1+r*.087;
  }),[0x372059,0x998ddd]);
  robe.shape(contour([[1.432,.281,.246],[1.85,.24,.23],[2.12,.033,.07,-.113]],12),[0x261b45,0x7964a9]);
  for (const s of [-1,1]) {
    robe.plume([s*.207,1.529,.254],[s*.149,.002,.246],.079,.042,0xccb1ff);
    robe.ball([s*.405,1.379,0],[.234,.177,.226],0x534585);
    robe.stick([s*.42,1.378,0],[s*.2,1.04,.482],.125,0x7668a4,.085);
    robe.stick([s*.2,1.04,.482],[0,1.07,.61],.085,mint);
  }
  hammer.stick([0,0,.166],[0,0,2.21],.051,ivory);
  hammer.stick([0,0,1.8],[0,0,2.47],.132,ivory,.004);
  for (const s of [-1,1]) {
    hammer.stick([0,0,1.939],[s*.38,0,1.939],.265,0x625490,.19,1,8);
    hammer.stick([s*.29,0,1.939],[s*.45,0,1.939],.19,mint,.333,1,8);
    hammer.stick([s*.45,0,1.939],[s*.5,0,1.939],.333,ivory,.301,1,8);
    hammer.tube([s*.154,0,1.939],.241,.026,gold,[0,Math.PI*.5,0]);
  }
  const body = phantom(robe.build()), swing = phantom(hammer.build()), face = phantom(maskGeometry(1));
  face.scale.setScalar(1.62);
  face.position.set(0,1.757,.22);
  swing.position.y = 1.077;
  body.add(swing,face);
  return { body, swing, face };
}

function eye() {
  const g = new Chasing();
  for (const s of [-1,1]) g.seam([[-.378,0,0],[0,s*.184,0],[.378,0,0]],.032,ivory);
  g.plate([0,0,0],[.143,.143,.059],violet,[0,0,Math.PI*.25]);
  g.stick([0,.19,0],[0,.303,0],.036,gold,.003);
  const mark = phantom(g.build());
  mark.material.depthTest = false;
  mark.renderOrder = 6;
  return mark;
}

export class BellView {
  constructor(g) {
    this.g = g;
    this.eye = eye();
    this.pool = [];
  }
  clear() {
    this.eye.removeFromParent();
    for (const q of this.pool) this.g.fx.kill(q.task);
  }
  gain(i) {
    const v = this.g.hero.masks[i].getWorldPosition(at);
    this.g.fx.star(v.x,v.y,v.z,1.7,ivory);
    sfx('soulbound',i);
  }
  swing(a, hit, x, z, r) {
    const { hero, fx } = this.g, s = a.n ? 1 : -1, strong = a.n === 2;
    if (strong) {
      fx.crest(x,z,.1,r*.95,.75,dusk,gold,{ dur:.34, of:1 });
      fx.ring(x,z,r,gold,.36,.19,.096);
    } else fx.arc(x,.91,z,hero.face,r,2.9,s,0x915134,ivory,{ dur:.25, inner:.67, tilt:s*.16 });
    if (hit) sfx('peal',strong ? .66 : .92);
  }
  ring(src, { x,z }, r, proc) {
    const { fx } = this.g;
    const color = src === 'leap' ? mint : src === 'night' || src === 'chain' ? violet : src === 'whirl' ? ivory : gold;
    fx.ring(x,z,r,color,proc ? .34 : .51,.14,.097);
    if (!proc) {
      if (src === 'whirl') fx.arc(x,.95,z,this.g.hero.face,r,TAU,1,dusk,mint,{ dur:.31, inner:.48, tilt:-.08 });
      else fx.crest(x,z,.29,r*.967,src === 'night' ? .69 : 1.01,dusk,color,{ dur:.46, of:1 });
      if (src === 'leap' || src === 'fissure') fx.beam(x,z,.68,color,.36,3.8);
      fx.sparks(x,.42,z,10,[color,ivory],6);
    }
    sfx('peal',proc ? 1.33 : src === 'night' ? .56 : src === 'leap' ? 1.222 : .782);
  }
  pyre({ x,z },r) {
    this.g.fx.seal(x,z,r,3,gold);
    this.g.fx.crest(x,z,r*.83,r,.537,0x912f43,gold,{ of:4, dur:3 });
  }
  shade(where,r,second) {
    // Appear beside the target, clear of its silhouette. At the instant
    // of contact the hammer crosses the centre of the marked circle.
    const { fx,p } = this.g, side = (second ? -1 : 1) * (p.x - where.x < -1 ? 1 : -1);
    let q = this.pool.find(k => k.task.dead);
    if (!q) this.pool.push(q = pallbearer());
    const { body,swing,face } = q;
    const x = where.x + side*2.75, z = where.z + 1.1;
    const angle = Math.atan2(where.x-x,where.z-z);
    fx.seal(where.x,where.z,r,.6,mint,side);
    q.task = fx.add(body,.72,t => {
      const rise = ease(t/.267), vanish = ease((t-.636)/.364), power = ease((t-.291)/.361);
      body.position.set(x,rise*1.52-1.46+vanish*.91,z);
      body.rotation.y = angle+side*(.5-power)*2.17;
      body.scale.setScalar(1.53-.67*vanish);
      swing.rotation.y = side*(.5-power)*1.52;
      swing.rotation.x = -.39+.581*power;
      face.rotation.y = -angle*.47 + side*(power-.5)*.56;
      const fade = rise*(1-vanish);
      body.material.opacity = fade*.66;
      face.material.opacity = swing.material.opacity = fade*.96;
    });
    sfx('bellchain',2);
  }
  voice(foe) {
    const { fx,hero,p } = this.g;
    const v = hero.voice.getWorldPosition(at);
    fx.star(v.x,v.y,v.z,1.36,gold);
    if (foe) {
      fx.lance(p.x,p.z,bearing(p,foe),gap(p,foe),.296,0x94633c,ivory,{ dur:.194, y:1.1 });
      fx.ring(foe.x,foe.z,1.07,ivory,.25,.62);
    }
    sfx('peal',1.47);
  }
  tithe() {
    const { p,fx } = this.g;
    fx.seal(p.x,p.z,1.32,.71,0xf57b51);
    fx.crest(p.x,p.z,1.25,.296,1.81,0x682637,gold,{ of:3, dur:.54 });
    fx.star(p.x,1.45,p.z,2.36,gold);
    sfx('peal',.486);
  }
  accuse(foe) {
    const { p,fx } = this.g;
    fx.lance(p.x,p.z,bearing(p,foe),gap(p,foe),.49,dusk,violet,{ y:1.46, dur:.31 });
    fx.star(foe.x,1.4,foe.z,1.84,ivory);
    sfx('bellchain',1);
  }
  mark(foe) {
    const m = this.eye;
    if (!foe) return m.removeFromParent();
    const g = this.g;
    if (!m.parent) g.scene.add(m);
    const height = (foe.m?.h || 1.5) * (foe.size || 1);
    m.position.set(foe.x,(foe.y || 0)+clamp(height+.8,2.48,5.7)+.083*Math.cos(g.time*4),foe.z);
    m.quaternion.copy(g.cam.quaternion);
    m.scale.setScalar(foe.kind === 'boss' ? 1.55 : 1.22);
    m.material.opacity = .88+.12*Math.sin(g.time*5.1);
  }
}
