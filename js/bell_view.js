// All hit detection and payments belong to Penance. These spirits and
// floor marks can disappear on a reset without adding actors to the fight.
import { T, TAU, clamp } from './gfx.js';
import { Chasing, contour } from './chasing.js';
import { maskGeometry } from './funeral_bell.js';
import { bearing, gap } from './arrow_paths.js';
import { sfx } from './audio.js';
import { BellSetView } from './bell_set_view.js';

const ivory = 0xfff4d2, gold = 0xffc562, violet = 0xb697ff, dusk = 0x452452, mint = 0x87ffdb;
const wine = 0x771339, rose = 0xffabc6, shadow = 0x210f30, flat = [Math.PI/2,0,0];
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
  // Read the case from above the target, without looking down at the bar.
  for (const x of [0,-.226,.226]) {
    const chip = new Chasing();
    chip.plate([0,0,0],[.148,.148,.038],shadow,[0,0,Math.PI/4]);
    chip.plate([0,0,.024],[.108,.108,.035],gold,[0,0,Math.PI/4]);
    const pip = phantom(chip.build(),1);
    pip.material.depthTest = false;
    pip.renderOrder = 7;
    pip.position.set(x,.47-Math.abs(x)*.35,0);
    mark.add(pip);
  }
  // A double lid disappears when the first oath is broken.
  const lid = new Chasing();
  lid.seam([[-.325,-.143,0],[0,-.296,0],[.325,-.143,0]],.028,gold);
  const oath = phantom(lid.build());
  oath.material.depthTest = false;
  oath.renderOrder = 7;
  mark.add(oath);
  return mark;
}

// Thin open circles leave the floor and hostile warnings legible. The
// motifs also distinguish overlapping wards without depending on colour.
function seal(kind) {
  const g = new Chasing(), teeth = kind === 'crypt';
  const count = teeth ? 16 : kind === 'watch' ? 3 : kind === 'house' ? 4 : 6;
  const edge = { watch: violet, crypt: ivory, house: mint, relic: gold, rope: gold }[kind];
  if (kind === 'rope') {
    for (const s of [-1,1]) g.tube([s*.244,0,0],.45,.041,edge,flat,0,24);
    return phantom(g.build());
  }
  g.tube([0,0,0],.989,.016,shadow,flat,0,48);
  g.tube([0,.012,0],.986,.008,edge,flat,0,48);
  for (let i=0; i<count; i++) {
    const a = TAU*i/count;
    const xy = (d, w=0) => [Math.sin(a)*d+Math.cos(a)*w,.012,Math.cos(a)*d-Math.sin(a)*w];
    if (kind === 'house') {
      g.stick(xy(.72),xy(1.03),.024,edge);
      g.stick(xy(.89,-.093),xy(.89,.093),.024,edge);
    } else if (teeth) {
      g.stick(xy(.966),xy(i % 2 ? .89 : .81),.022,edge,.003);
    } else {
      for (const s of [-1,1]) {
        g.stick(xy(1.044),xy(.92,s*.074),.013,edge);
        g.stick(xy(.92,s*.074),xy(.78),.013,edge,.005);
      }
      g.stick(xy(.97),xy(.822),.028,ivory,.002);
    }
  }
  return phantom(g.build());
}

function vial() {
  const g = new Chasing();
  g.shape(contour([[-.37,.016,.016],[-.12,.21,.21],[.08,.19,.19],[.26,.072,.072]],8),[wine,ivory]);
  for (let i=0;i<4;i++) {
    const a = TAU*i/4;
    g.seam([[0,-.36,0],[Math.sin(a)*.231,-.09,Math.cos(a)*.231],[0,.324,0]],.025,gold);
  }
  g.tube([0,.373,0],.089,.024,ivory);
  g.tube([0,.26,0],.117,.029,gold,flat);
  // The relic is planted at the victim's centre. A ruler's shield may
  // cover the entire vial, so draw it with the same priority as the eye.
  const marker = phantom(g.build());
  marker.material.depthTest = false;
  marker.renderOrder = 6;
  return marker;
}

function chorister() {
  const g = new Chasing();
  g.plume([0,-.29,0],[0,.32,0],.11,.07,[violet,mint]);
  for (const s of [-1,1]) g.plume([0,-.16,0],[s*.19,.18,0],.054,.031,ivory);
  g.tube([0,0,0],.16,.014,gold);
  return g.build();
}

export class BellView extends BellSetView {
  constructor(g) {
    super(g, phantom);
    this.eye = eye();
    this.pool = [];
    this.seals = {};
    this.vial = vial();
    const voice = chorister();
    this.singers = [0,1,2].map(() => phantom(voice));
  }
  clear() {
    this.clearRegalia();
    this.eye.removeFromParent();
    for (const m of [...this.singers, this.vial, ...Object.values(this.seals)]) m.removeFromParent();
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
  shade(where,r,second,choral=false) {
    // Appear beside the target, clear of its silhouette. At the instant
    // of contact the hammer crosses the centre of the marked circle.
    const { fx,p } = this.g, side = (second ? -1 : 1) * (p.x - where.x < -1 ? 1 : -1);
    let q = this.pool.find(k => k.task.dead);
    if (!q) this.pool.push(q = pallbearer());
    const { body,swing,face } = q;
    const x = where.x + side*(choral ? 2.19 : 2.75), z = where.z + (choral ? -.77 : 1.1);
    const angle = Math.atan2(where.x-x,where.z-z);
    body.material.color.set(choral ? mint : 0xffffff);
    if (!choral) fx.seal(where.x,where.z,r,.6,mint,side);
    q.task = fx.add(body,.72,t => {
      const rise = ease(t/.267), vanish = ease((t-.636)/.364), power = ease((t-.291)/.361);
      body.position.set(x,rise*1.52-1.46+vanish*.91,z);
      body.rotation.y = angle+side*(.5-power)*2.17;
      body.scale.setScalar((choral ? 1.21 : 1.53)-.67*vanish);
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
  mark(foe, proofs = 0, oath = false) {
    const m = this.eye;
    if (!foe) return m.removeFromParent();
    const g = this.g;
    if (!m.parent) g.scene.add(m);
    for (let i=0;i<3;i++) m.children[i].visible = i < proofs;
    m.children[3].visible = oath;
    const height = (foe.m?.h || 1.5) * (foe.size || 1);
    m.position.set(foe.x,(foe.y || 0)+clamp(height+.8,2.48,5.7)+.083*Math.cos(g.time*4),foe.z);
    m.quaternion.copy(g.cam.quaternion);
    m.scale.setScalar(foe.kind === 'boss' ? 1.55 : 1.22);
    m.material.opacity = .88+.12*Math.sin(g.time*5.1);
  }
  circle(id, zone, time) {
    if (!zone) return this.seals[id]?.removeFromParent();
    const m = this.seals[id] ??= seal(id);
    if (!m.parent) this.g.scene.add(m);
    m.position.set(zone.x,.094,zone.z);
    m.scale.setScalar(zone.r);
    m.rotation.y = id === 'house' ? 0 : time * (id === 'crypt' ? -.27 : .18);
    m.material.opacity = Math.min(.95, .33 + Math.max(0, zone.until - this.g.time) * 1.4);
  }
  vigil(q) {
    const { g } = this, { relic, voices } = q.vow, t = g.feedback?.steady ? 0 : g.time;
    if (q.garb) this.setVigil(q.garb,t);
    this.circle('house',q.house,t);
    this.circle('watch',q.watch,t);
    this.circle('crypt',q.crypt,t);
    this.circle('relic',relic,t);
    this.circle('rope',q.rope,t);
    const v = this.vial;
    if (relic) {
      if (!v.parent) g.scene.add(v);
      const ready = gap(g.p,relic) <= relic.r;
      v.position.set(relic.x,1.26+.105*Math.sin(t*3),relic.z);
      v.rotation.y = t;
      v.material.color.set(relic.red ? rose : ivory).multiplyScalar(ready ? 2.1 : 1);
      this.seals.relic.material.color.set(relic.red ? rose : ivory).multiplyScalar(ready ? 1.83 : .81);
    } else v.removeFromParent();
    for (let i=0;i<this.singers.length;i++) {
      const m = this.singers[i];
      if (i>=voices) { m.removeFromParent(); continue; }
      if (!m.parent) g.scene.add(m);
      const a = (i-(voices-1)/2)*.92;
      m.position.set(g.p.x+1.55*Math.sin(a),1.14+.093*Math.sin(t*4+i),g.p.z+1.48*Math.cos(a));
      m.quaternion.copy(g.cam.quaternion);
      m.material.opacity = Math.min(.94,.3+q.vow.until-g.time);
    }
  }
  finale({x,z},r) {
    const fx = this.g.fx;
    fx.crest(x,z,r,.24,1.43,dusk,mint,{ dur:.47, of:1 });
    fx.beam(x,z,.48,ivory,.4,4.1);
  }
  shatter({x,z,r,red}) {
    const fx = this.g.fx, color = red ? rose : gold;
    fx.shards(x,1,z,16,[ivory,color,dusk],5);
    fx.crest(x,z,.31,r,.86,wine,color,{dur:.46,of:3});
  }
  drawRope(from,to) {
    const { fx } = this.g, d = gap(from,to);
    if (d > .1) {
      const yaw = bearing(from,to);
      fx.lance(from.x,from.z,yaw,d,2*from.r,dusk,gold,{ y:.12, dur:.35 });
      fx.lance(from.x,from.z,yaw,d,.285,gold,ivory,{ y:.77, dur:.23 });
    }
    fx.ring(from.x,from.z,from.r,gold,.28,.29,.1);
    fx.star(to.x,.75,to.z,1.65,ivory);
    sfx('bellchain',2);
  }
  grace() {
    const { p,fx } = this.g;
    fx.crest(p.x,p.z,1.82,.24,.711,violet,mint,{ of:2, dur:.46 });
    fx.star(p.x,1.35,p.z,1.71,ivory);
  }
  pass(from,to) {
    const d = gap(from,to), fx = this.g.fx;
    if (d>.12) fx.lance(from.x,from.z,bearing(from,to),d,.432,dusk,gold,{ y:1.2, dur:.3 });
    fx.star(to.x,1.1,to.z,1.45,ivory);
  }
  burst({x,z,r},strong) {
    this.g.fx.shards(x,.32,z,strong?20:9,[ivory,dusk],4);
    if (strong) this.g.fx.crest(x,z,r,.35,1.21,dusk,ivory,{dur:.46,of:2});
  }
  draw(e,to) {
    this.g.fx.lance(e.x,e.z,bearing(e,to),gap(e,to),.337,dusk,violet,{ y:.68,dur:.36 });
  }
  wave(p,yaw,w) {
    const { fx } = this.g;
    fx.lance(p.x,p.z,yaw,11,2*w,wine,rose,{ dur:.35, y:.83 });
    fx.spill(p.x+5.5*Math.sin(yaw),p.z+5.5*Math.cos(yaw),yaw,w,9,wine,rose,.68);
  }
  seek(to) {
    const { p,fx } = this.g, d = gap(p,to);
    if (d>.3) fx.lance(p.x,p.z,bearing(p,to),d,.321,violet,mint,{ dur:.27, y:.69 });
  }
}
