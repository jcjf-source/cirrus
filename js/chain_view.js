// All the links in a fight share one indexed mesh. The rolled wire has a
// bright bevel over a dark inner face, readable on marble and in shadow.
import { T, Geo, box, sph, cone, cyl, tor } from './gfx.js';
import { bearing, between, gap } from './arrow_paths.js';

const TAU = 2 * Math.PI;
const STEEL = 0x9ecbc7, GREEN = 0x64ffdc, GOLD = 0xffc373, GILT = 0xffdb94, ICE = 0x8dfffc;
const x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3();
const side = new T.Vector3(), vertical = new T.Vector3(), centre = new T.Vector3();
const frame = new T.Matrix4(), shade = new T.Color();
const grip = new T.Vector3(), palm = new T.Vector3(), tail = new T.Vector3(), scale = new T.Vector3();
const rot = new T.Quaternion(), flap = new T.Quaternion(), up = new T.Vector3(0,1,0);
const front = new T.Vector3(0,0,1);

function link() {
  const pos = [], col = [], index = [], segments = 12, edges = 4;
  for (let i = 0; i < segments; i++) {
    const a = TAU * i / segments, u = Math.cos(a), v = Math.sin(a);
    for (let j = 0; j < edges; j++) {
      const b = TAU * j / edges, r = .034 * Math.cos(b);
      pos.push(u * (.194 + r), v * (.094 + r), Math.sin(b) * .034);
      const k = [.115, 1.06, .043, .49][j] * (.9 + .1 * v);
      col.push(k * .92, k, k);
      const now = i * edges, next = (i + 1) % segments * edges, n = (j + 1) % edges;
      index.push(now+j, next+j, now+n, next+j, next+n, now+n);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  return g;
}

export function hookHead() {
  const g = new Geo();
  g.add(cone(.19,.64,5), [0x876134,0xfffcdd], {p:[0,-.32,0]});
  for (let i=0; i<3; i++) {
    const a = TAU * i/3;
    g.add(cone(.103,.64,4).rotateX(Math.PI-.54).rotateY(a), [0xffcf7b,0x743b19],
      {p:[.167*Math.sin(a),-.49,.167*Math.cos(a)]});
  }
  g.add(cyl(.1,.074,.18,7), 0xc59748, {p:[0,-.69,0]});
  g.add(tor(.125,.036,10), 0xdfa64c, {p:[0,-1.95,0]});
  return g.build();
}

// A complete little bird, pitched into the dive. Separate wing instances
// keep each primary feather rigid while the shoulders beat in opposite arcs.
function birdBody() {
  const g = new Geo();
  g.add(sph(.25,9), [0x3596ad,0xd4ffff], {s:[.77,.78,2]});
  g.add(sph(.173,8), [0x41b7b0,0xffffff], {p:[0,.082,.39]});
  g.add(cone(.09,.23,5), 0xffd37c, {p:[0,.065,.594],r:[1.71,0,0]});
  for (const d of [-1,1]) {
    g.add(sph(.035,6), 0xffd878, {p:[d*.119,.124,.5]});
    g.add(cone(.151,.9,5), [0x237f8b,0xb1ffec], {p:[d*.09,0,-.54],r:[1.49,d*-.22,0],s:[.73,1,.34]});
  }
  return g.build();
}
function birdWing(d) {
  const g = new Geo();
  for (let i=0; i<7; i++) {
    const reach = 1.38 - i*.142;
    const start = .13 + i*.036;
    const sweep = .08 + i*.153;
    const v = new T.BufferGeometry();
    const root = [d*start,0,.24 - i*.057], elbow = [d*reach*.69,.115,-sweep*.38+.16];
    const tip = [d*reach,.17,-sweep+.07], back = [d*reach*.52,.012,-sweep*.67-.14];
    v.setAttribute('position', new T.Float32BufferAttribute([...root,...elbow,...tip,...root,...tip,...back],3));
    v.computeVertexNormals();
    g.add(v, [i % 2 ? 0x116779 : 0x1b8384, i < 2 ? 0xffefbd : 0xb5fff6]);
  }
  return g.build();
}

export class ChainView {
  constructor(scene, batch) {
    this.links = batch(scene, link(), 1152);
    this.heads = batch(scene, hookHead(), 16);
    this.bird = batch(scene, birdBody(), 12);
    this.wings = [-1,1].map(d => batch(scene, birdWing(d), 12, .89));
    this.trails = batch(scene, box(1,1,1), 64, .52);
    // Leave only a glimmer of each wingtip visible behind taller enemies.
    this.trails.material.depthTest = false;
    this.traces = new WeakMap();
    for (const wing of this.wings) {
      wing.material.side = T.DoubleSide;
      wing.material.forceSinglePass = true;
    }
    this.meshes = [this.links, this.heads, this.bird, ...this.wings, this.trails];
  }
  begin(q) {
    this.time = q.g.time;
    this.steady = q.g.feedback.steady;
    palm.setFromMatrixPosition(q.g.hero.sword.matrixWorld);
    grip.copy(palm);
    if (q.feather) grip.set(q.feather.x, .51, q.feather.z);
  }
  // Sample a sagging curve with a travelling side wave. Adjacent links
  // are interlocked by a quarter turn about the local tangent.
  cord(a, ay, b, by, colour, weight = 1, slack = 0, power = 1, speed = 0) {
    const mesh = this.links;
    if (mesh.count >= mesh.instanceMatrix.count) return;
    const dx = b.x - a.x, dz = b.z - a.z, dy = by - ay;
    const flat = Math.hypot(dx, dz), dist = Math.hypot(flat, dy);
    if (dist < .14) return;
    const count = Math.max(1, Math.round(dist / (.327 * Math.max(.9, weight))));
    if (mesh.count + count > mesh.instanceMatrix.count) return;
    const sx = flat ? dz / flat : 0, sz = flat ? -dx / flat : 0;
    const wobble = slack * Math.min(.48, flat * .093);
    const sag = slack * Math.min(1.46, dist * .18);
    const wave = this.steady ? 0 : this.time * 2.35;
    const pulse = speed && !this.steady ? 1 - (this.time * speed % 1) : -1;
    let ax = a.x, az = a.z, h = ay;
    for (let i=1; i<=count; i++) {
      const t = i / count, arch = 4*t*(1-t);
      const drift = wobble * arch * Math.sin(t * 8.6 + a.x*.54 + wave*.29);
      const bx = a.x + t*dx + sx*drift, bz = a.z + t*dz + sz*drift;
      const bh = Math.max(.114, ay + dy*t - arch*sag);
      x.set(bx-ax, bh-h, bz-az);
      const length = x.length();
      if (length > .001) {
        x.multiplyScalar(1 / length);
        if (Math.abs(x.y) > .997) side.set(1,0,0);
        else side.set(x.z,0,-x.x).normalize();
        vertical.crossVectors(x,side);
        const twist = ((i&1) ? -.51 : 1.06) + .29 * Math.sin(5*t + wave + a.z);
        y.copy(side).multiplyScalar(Math.cos(twist)).addScaledVector(vertical,Math.sin(twist));
        z.crossVectors(x,y);
        centre.set((ax+bx)/2,(h+bh)/2,(az+bz)/2);
        frame.makeBasis(x.multiplyScalar(length/.327),y.multiplyScalar(weight),z.multiplyScalar(weight)).setPosition(centre);
        const flash = Math.max(0,1-Math.abs(t-pulse)*13);
        mesh.setMatrixAt(mesh.count,frame);
        mesh.setColorAt(mesh.count++,shade.set(colour).multiplyScalar(power * (i%6 === 0 ? 1.32 : 1) + flash * 2.7));
      }
      ax = bx; az = bz; h = bh;
    }
  }
  planted(q, pin) {
    const colour = pin.taut ? GREEN : STEEL;
    if (q.g.p.act?.hook !== pin || q.feather)
      this.cord(grip,grip.y,pin,.31,colour,pin.hook ? 1.29 : .96,pin.taut ? 0 : 1-pin.tension,pin.taut ? 1.85 : .86,pin.taut ? 1.22 : .43);
    if (pin.net?.left === pin && q.pins.includes(pin.net.right) && pin.net.right.ready <= this.time) {
      this.cord(pin,.36,pin.net.right,.36,GOLD,.81,.35,1);
    }
    if (pin.previous && q.pins.includes(pin.previous)) this.cord(pin.previous,.31,pin,.31,ICE,.71,.22,1.1);
  }
  royal(q, pin, next) {
    const cage = pin.locked;
    if (next && (pin.mod !== 'greathunt' || (pin.order+1)%8)) {
      this.cord(pin,.32,next,.32,GOLD,.8,0,1.28);
      if (cage) {
        this.cord(pin,2.85,next,2.85,GILT,.95,.24,1.58,.7);
        this.cord(pin,.28,next,2.8,GILT,.82,0,1.3);
        this.cord(pin,.28,pin,2.89,GOLD,1.05,0,1.32);
      }
    }
    if (!cage && pin.order % (pin.mod === 'greathunt' ? 6 : 3) === 0)
      this.cord(grip,grip.y,pin,.26,GOLD,.65,.48,.92);
  }
  effects(q) {
    const { wire, chains } = q;
    const hook = q.g.p.act?.hook;
    if (hook) this.cord(palm,palm.y,hook,.31,GILT,1.32,0,2,3.7);
    if (wire && this.time >= wire.ready) this.cord(wire.a,.36,wire.b,.36,GOLD,1,0,1.6,.73);
    for (const net of chains.nets) if (net.t !== undefined) {
      const a = between(net.left,net.to,net.t), b = between(net.right,net.to,net.t);
      this.cord(a,.72,b,.72,GILT,1.2,0,2.1);
    }
  }
  // Hundreds of Tide enemies can be caught at once. Spend the remaining
  // links on a few complete tethers after every playable arrow is drawn.
  captives(q, view) {
    let hanging = 0, hauling = 0;
    for (const [e, hung] of q.chains.hung) {
      if (e.horde && hanging++ >= 8) continue;
      const shoulder = hung.height + 1;
      for (const d of [-1,1])
        this.cord({x:e.x+d*.35,z:e.z},shoulder,{x:e.x+d*.21,z:e.z-.16},5.15,GILT,.99,0,1.5,2);
      view.ring({x:e.x,z:e.z-.16},GOLD,1.19,2,5.15);
      view.ring(e,GOLD,1.02,1.45);
    }
    for (const [e,pull] of q.chains.pulls) {
      if (e.horde && hauling++ >= 12) continue;
      this.cord(pull.to,.56,e,.87+(e.y || 0),GREEN,.83,0,1.4,3);
    }
  }
  hook(at, direction, k) {
    const mesh = this.heads;
    if (mesh.count >= mesh.instanceMatrix.count) return;
    mesh.setMatrixAt(mesh.count,frame.compose(at,direction,scale.setScalar(k)));
    mesh.setColorAt(mesh.count++,shade.set(0xffdfa1).multiplyScalar(1.85));
  }
  flying(f, pos, height, axis, k) {
    const { returning, rising, falling, storm, royal, from, to } = f;
    if (f.echo || f.verdict || f.hitInfo?.proc && !f.hook || !f.pin && !returning && !rising) return;
    if (rising || falling) {
      if (storm && f.pin?.order%2 || rising && f.order%3) return;
      if (falling) this.cord(pos,height+1,pos,height+3.1,GILT,.83,0,1.3);
      else this.cord(from,1.3,pos,height,GOLD,.7,.12,1.26);
      return;
    }
    if (royal && f.order % (storm ? 5 : 2)) return;
    if (returning) {
      const hand = !f.hitInfo?.feather && gap(to,palm) < 1 ? palm : to;
      this.cord(hand,hand.y ?? (f.hitInfo?.feather ? .51 : 1.06),pos,height,royal ? GOLD : GREEN,f.hook ? 1.37 : royal ? .75 : 1,0,1.85,2.6);
    } else {
      tail.set(pos.x,height,pos.z).addScaledVector(axis,-1.22*k);
      if (gap(from,pos) <= 1.18) return;
      const start = f.bird && f.pin?.previous ? from : grip;
      this.cord(start,start === grip ? grip.y : .32,tail,tail.y,f.hitInfo?.hook ? GOLD : STEEL,
        f.hitInfo?.hook ? 1.4 : 1,.47*(1-f.t),1.2,1.7);
    }
  }
  falcon(f, height) {
    if (this.bird.count >= this.bird.instanceMatrix.count) return;
    const k = f.seek ? .72 : 1.09;
    const yaw = f.heading ?? bearing(f.from,f.to);
    const angle = this.steady ? .23 : .64*Math.sin(f.age*25+1.1);
    rot.setFromAxisAngle(up,yaw);
    centre.set(f.pos.x,height+.43,f.pos.z);
    scale.setScalar(k);
    shade.set(ICE).multiplyScalar(1.85);
    this.bird.setMatrixAt(this.bird.count,frame.compose(centre,rot,scale));
    this.bird.setColorAt(this.bird.count++,shade);
    this.wings.forEach((mesh,i) => {
      flap.setFromAxisAngle(front,i ? angle : -angle).premultiply(rot);
      mesh.setMatrixAt(mesh.count,frame.compose(centre,flap,scale));
      mesh.setColorAt(mesh.count++,shade);
    });
    if (f.via && !this.steady) this.wingtips(f,k,angle);
  }
  // The three legs of the Lost Falcon share one short history. Keep
  // sampling in world space so the feathers bank around a corner.
  wingtips(f, k, angle) {
    let root = f.pin;
    while (root.previous) root = root.previous;
    let trace = this.traces.get(root);
    if (!trace) this.traces.set(root, trace = []);
    const now = this.time;
    if (!trace.length || now > trace[0].t) {
      const pair = trace.length < 14 ? [new T.Vector3(), new T.Vector3()] : trace.pop();
      pair.t = now;
      for (let i = 0; i < 2; i++) {
        flap.setFromAxisAngle(front, i ? angle : -angle).premultiply(rot);
        pair[i].set(i ? 1.33 : -1.33,.17,-.06).multiplyScalar(k).applyQuaternion(flap).add(centre);
      }
      trace.unshift(pair);
    }
    const mesh = this.trails;
    for (let n = 1; n < trace.length; n++) {
      const fade = 1 - (now - trace[n].t) / .17;
      if (fade <= 0) break;
      for (let i = 0; i < 2 && mesh.count < mesh.instanceMatrix.count; i++) {
        const a = trace[n - 1][i], b = trace[n][i];
        const length = x.subVectors(b,a).length();
        if (length < .01 || length > 2.8) continue;
        flap.setFromUnitVectors(front,x.multiplyScalar(1 / length));
        scale.set(.094*fade,.067*fade,length+.02);
        mesh.setMatrixAt(mesh.count,frame.compose(tail.lerpVectors(a,b,.5),flap,scale));
        mesh.setColorAt(mesh.count++,shade.set(GREEN).multiplyScalar(2.25*fade));
      }
    }
  }
}
