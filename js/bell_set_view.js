// All markers are local to the wearer. They use the same combat clock as
// the base rites, with pooled solid silhouettes for the three moving props.
import { TAU, clamp } from './gfx.js';
import { Chasing, contour } from './chasing.js';
import { bearing, gap, point } from './arrow_paths.js';

const ink = 0x201232, brass = 0xbd7538, gold = 0xffcb68, parchment = 0xfff1ce;
const mint = 0x74ffe2, sea = 0x184567, violet = 0xc2a1ff, wine = 0x780f3a, rose = 0xff83a0;
const flat = [Math.PI / 2, 0, 0];
const fade = t => Math.min(1, t * 7, (1 - t) * 5);

function chime() {
  const g = new Chasing();
  g.shape(contour([[-.42,.47,.47],[-.31,.39,.39],[-.09,.28,.28],[.28,.22,.22],[.4,.08,.08]],12), [brass,parchment]);
  g.tube([0,-.4,0],.465,.045,gold,flat);
  g.tube([0,-.24,0],.348,.026,ink,flat);
  g.tube([0,.49,0],.113,.046,gold);
  g.stick([0,-.39,0],[0,-.56,0],.052,ink);
  g.ball([0,-.57,0],[.103,.103,.103],gold);
  return g.build();
}

function sword() {
  const g = new Chasing();
  g.shape(contour([[0,.005,.005],[.41,.16,.09],[1.32,.213,.079],[1.5,.132,.062]],4), [parchment,violet]);
  g.stick([0,.35,.103],[0,1.416,.103],.014,ink,.035);
  g.stick([0,1.38,0],[0,2.02,0],.072,ink);
  for (const s of [-1,1]) {
    g.plume([0,1.508,0],[s*.525,1.86,0],.124,.069,gold);
    g.stick([0,1.481,0],[s*.58,1.398,0],.085,parchment,.008);
  }
  g.plate([0,1.51,.138],[.206,.206,.081],wine,[0,0,Math.PI/4]);
  g.tube([0,2.08,0],.116,.036,gold);
  return g.build();
}

function envelope() {
  const g = new Chasing();
  g.plate([0,0,0],[.78,.493,.055],ink);
  g.plate([0,0,.04],[.717,.427,.045],parchment);
  for (const s of [-1,1]) g.stick([s*.355,.215,.067],[0,-.027,.067],.018,brass);
  g.ball([0,-.052,.081],[.109,.113,.036],wine);
  g.tube([0,-.052,.11],.066,.012,gold);
  return g.build();
}

function compassRose() {
  const g = new Chasing();
  g.tube([0,0,0],.989,.018,ink,flat,0,48);
  g.tube([0,.015,0],.986,.01,mint,flat,0,48);
  for (let i=0; i<8; i++) {
    const a = TAU*i/8, major = i % 2 === 0;
    const radial = (r, w=0) => [r*Math.sin(a)+w*Math.cos(a),.025,r*Math.cos(a)-w*Math.sin(a)];
    const tip = radial(major ? 1.12 : 1.03);
    g.stick(radial(major ? .691 : .827),tip,.035,ink,.006);
    for (const side of [-1,1]) {
      g.stick(radial(.89,side*.071),tip,.022,major ? mint : parchment,.005);
    }
  }
  return g.build();
}

function splinters() {
  const g = new Chasing();
  for (let i=0;i<6;i++) {
    const a = TAU*i/6, x = Math.sin(a), z = Math.cos(a);
    g.plume([.43*x,0,.43*z],[.77*x,.58+.15*(i%2),.77*z],.105,.07,[wine,parchment]);
    g.stick([.535*x,.18,.535*z],[.784*x,.58+.15*(i%2),.784*z],.023,gold,.004);
  }
  return g.build();
}

const models = { chime, sword, envelope };
export class BellSetView {
  constructor(g, mesh) {
    this.g = g;
    this.mesh = mesh;
    this.props = [];
    this.geometries = {};
  }
  clearRegalia() {
    for (const p of this.props) this.g.fx.kill(p.task);
    this.rose?.removeFromParent();
    this.glass?.removeFromParent();
  }
  animate(id, seconds, frame) {
    let prop = this.props.find(p => p.id === id && p.task.dead);
    if (!prop) {
      const model = this.geometries[id] ??= models[id]();
      this.props.push(prop = { id, body: this.mesh(model) });
    }
    const fixed = this.g.feedback?.steady;
    prop.task = this.g.fx.add(prop.body, seconds, (t, m) => {
      m.material.opacity = fade(t) * .96;
      frame(t, m, fixed);
    });
  }
  setVigil(garb, t) {
    const { g } = this;
    if (garb.rose) {
      const field = this.rose ??= this.mesh(compassRose());
      if (!field.parent) g.scene.add(field);
      const { x,z,r,until } = garb.rose;
      field.position.set(x,.083,z);
      field.scale.setScalar(r);
      field.material.opacity = Math.min(.88,.3+until-g.time);
      field.material.color.setScalar(gap(g.p,garb.rose) >= r ? 1.6 : 1);
    } else this.rose?.removeFromParent();
    if (garb.glass) {
      const m = this.glass ??= this.mesh(splinters());
      if (!m.parent) g.scene.add(m);
      const { x,z,until,red } = garb.glass;
      m.position.set(x,.42+Math.sin(t*3)*.08,z);
      m.rotation.y = t*.91;
      m.material.color.set(red ? rose : parchment);
      m.material.opacity = Math.min(.94,.2+until-g.time);
    } else this.glass?.removeFromParent();
  }
  chord(from, at) {
    const fx = this.g.fx, length = gap(from,at), yaw = bearing(from,at);
    if (length > .08) for (const y of [.65,1.03]) {
      fx.lance(from.x,from.z,yaw,length,.27,brass,gold,{ y, dur:.23 });
    }
    fx.star(at.x,1.1,at.z,1.27,parchment);
  }
  chimes(at) {
    for (const side of [-1,1]) {
      const dur = side === 1 ? 1.06 : .66;
      this.animate('chime',dur,(t,m,fixed) => {
        const dt = (1-t)*dur - .26;
        m.position.set(at.x+side*1.67,2.15+(fixed ? 0 : .49*Math.sin(dt*5)),at.z);
        m.rotation.z = fixed ? 0 : side*.69*Math.sin(dt*7);
        m.scale.setScalar(1.2);
      });
    }
  }
  compass(from, at) {
    const fx = this.g.fx, d = gap(from,at);
    if (d > .08) fx.lance(from.x,from.z,bearing(from,at),d,.86,sea,mint,{ y:1.07, dur:.29 });
    fx.ring(from.x,from.z,1.15,mint,.27,.17);
    fx.sparks(at.x,.9,at.z,6,[mint,parchment],5);
  }
  splinters({x,z,red}) {
    this.g.fx.shards(x,1.33,z,12,[wine,red ? rose : parchment,gold],7);
    this.g.fx.ring(x,z,4,red ? rose : gold,.32,.32);
  }
  returnGlass(from, to) {
    const fx = this.g.fx, d = gap(from,to);
    if (d > .08) fx.lance(from.x,from.z,bearing(from,to),d,1.74,wine,from.red ? rose : gold,{ y:.59,dur:.32 });
    fx.crest(to.x,to.z,1.43,.12,1.26,wine,parchment,{ of:2,dur:.34 });
  }
  flame({x,z},r,landing) {
    const fx = this.g.fx;
    fx.crest(x,z,.2,r,landing ? 1.32 : .83,0x9d3138,gold,{ of:4,dur:.47 });
    fx.sparks(x,.34,z,landing ? 13 : 8,[gold,parchment,0xff872f],7);
  }
  blade(at, great) {
    this.animate('sword',great ? .81 : .37,(t,m,fixed) => {
      const drop = great ? clamp((t-.281)/.336,0,1) : Math.min(1,t*4);
      const height = fixed ? .06 : (great ? 3.3 : 1.2)*(1-drop*drop);
      m.position.set(at.x+(great ? 0 : .778),.06+height,at.z);
      m.rotation.z = great ? 0 : -.44;
      m.scale.setScalar(great ? 1.69 : 1.04);
    });
    if (great) this.g.fx.ring(at.x,at.z,4,violet,.56,.17);
  }
  letter(from, at) {
    const start = point(from);
    this.animate('envelope',.34,(t,m,fixed) => {
      const u = fixed ? 1 : 1-(1-t)**2;
      m.position.set(start.x+(at.x-start.x)*u,1.54+(fixed ? 0 : .48*Math.sin(Math.PI*t)),start.z+(at.z-start.z)*u);
      m.quaternion.copy(this.g.cam.quaternion);
      if (!fixed) m.rotateZ(.71*(.5-t));
    });
  }
  collect(from, at) {
    const fx = this.g.fx, d = gap(from,at);
    if (d > .08) fx.lance(from.x,from.z,bearing(from,at),d,1.64,ink,violet,{ y:.61,dur:.36 });
    fx.star(at.x,1.1,at.z,2.1,gold);
  }
}
