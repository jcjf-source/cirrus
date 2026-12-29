import test from 'node:test';
import assert from 'node:assert/strict';
import { selectClass } from '../js/data.js';
import { BONES, FRAMES } from '../js/herorig.js';
import { heroLook } from '../js/items.js';
import { HUNT_SETS } from '../js/hunt_sets.js';
import { REGALIA, regalia } from '../js/regalia.js';
import { fittings } from '../js/wardrobe.js';

// Only the shared grain texture needs a canvas. Keep the actual geometry,
// vertex colours, bind transforms and skin weights for both render paths.
const context = new Proxy({}, { get(_, key) {
  return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w*h*4) }) : () => context;
} });
const previous = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { fitFalconer } = await import('../js/falconer.js');
const { T } = await import('../js/gfx.js');
const { Limbs } = await import('../js/limbs.js');
const { poseBow } = await import('../js/warbow.js');
if (previous) globalThis.document = previous;
else delete globalThis.document;

const huntsman = { job: 'huntsman' };
test.beforeEach(() => selectClass(huntsman));
test.afterEach(() => selectClass());

function stand(fitting) {
  const shade = () => ({ value: new T.Color() });
  const cloth = () => ({ m: {}, cover() {}, hang() {}, dye(c) { this.colours = c; } });
  const body = { geometry: new T.BufferGeometry() };
  return { fitting, skins: { body, far: { geometry: body.geometry }, glow: {} },
    mat: { userData: { u: { uTrim: shade(), uVein: shade() } } }, cape: cloth(), waist: cloth() };
}

function measurements(g) {
  const { position, normal, color, skinWeight, skinIndex, mark } = g.attributes;
  const head = FRAMES[BONES.head].o, parts = new Map();
  assert.equal(position.count % 3, 0);
  // The existing Eclipse Hunt harness is the upper bound for mobile.
  assert.ok(position.count / 3 <= 12404);
  for (const a of [position, normal, color, skinWeight, skinIndex, mark]) {
    assert.equal(a.count, position.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  for (let i = 0; i < position.count; i++) {
    const joint = skinIndex.getX(i);
    if (!FRAMES[joint] || skinWeight.getX(i) !== 1 || joint !== skinIndex.getX(i - i%3)) {
      assert.fail('unattached or stretched ornament at vertex ' + i);
    }
    if (!parts.has(joint)) parts.set(joint, { span: 0, height: 0 });
    const part = parts.get(joint);
    part.span = Math.max(part.span, Math.abs(position.getX(i) - FRAMES[joint].o[0]));
    part.height = Math.max(part.height, position.getY(i) - FRAMES[joint].o[1]);
    if (joint === BONES.head && Math.abs(position.getZ(i) - head[2]) > .31) {
      assert.fail('mask too deep for the hood and bow');
    }
  }
  for (const name of ['head','torso','shR','shL','haR','haL','ftR','ftL']) {
    assert.ok(parts.has(BONES[name]), 'missing ' + name);
  }
  const mask = parts.get(BONES.head);
  assert.ok(mask.height < .42 && mask.span < .34, 'mask exceeds the portrait frame');
  return parts;
}

// Ignore extra vertices, paint and sub-millimetre fitting differences.
const silhouette = ({ span, height }) => [span, height].map(n => n.toFixed(3)).join('/');

// Recover the nock from the actual string instead of assuming a draw
// distance. Transform the arrow back to each rigid ornament's bind space.
function clearDraw(geometry, set) {
  const rig = Object.assign(new Limbs(), {
    sword: new T.Group(), cords: [new T.Group(),new T.Group()], nocked: new T.Group(), barb: new T.Group(),
  });
  const sk = rig.bones(new T.Group(), BONES, FRAMES);
  const { position, skinIndex } = geometry.attributes;
  const a = new T.Vector3(), b = a.clone(), c = a.clone(), hit = a.clone();
  for (const id of ['attack','chain','night','whirl']) {
    rig.bowAction = { id, dur: 1, t: .5 };
    poseBow(rig,1,0,0,0);
    rig.sword.updateMatrix();
    rig.cords[0].updateMatrix();
    const nock = new T.Vector3(0,-.5,0).applyMatrix4(rig.cords[0].matrix).applyMatrix4(rig.sword.matrix);
    const end = rig.nocked.position.clone().applyMatrix4(rig.sword.matrix);
    const length = end.distanceTo(nock);
    const ray = new T.Ray(nock, end.sub(nock).normalize());
    const local = {};
    for (const name of ['head','shR','shL']) {
      rig.j[name].updateMatrix();
      const bind = sk.boneInverses[BONES[name]].clone().invert().multiply(rig.j[name].matrix.clone().invert());
      local[BONES[name]] = ray.clone().applyMatrix4(bind);
    }
    for (let i=0; i<position.count; i+=3) {
      const aim = local[skinIndex.getX(i)];
      if (!aim) continue;
      a.fromBufferAttribute(position,i);
      b.fromBufferAttribute(position,i+1);
      c.fromBufferAttribute(position,i+2);
      if (aim.intersectTriangle(a,b,c,false,hit) && hit.distanceTo(aim.origin) < length) {
        assert.fail(set + ' crosses the arrow during ' + id);
      }
    }
  }
}

test('all six masks and shoulder guards fit one skinned draw and leave the arrow clear at full draw', () => {
  const studio = stand(true), field = stand(false);
  const masks = new Set(), guards = new Set();
  for (const { id } of HUNT_SETS) {
    const look = heroLook(fittings({}, { set: id }));
    assert.equal(look.set, id);
    fitFalconer(studio, look);
    fitFalconer(field, { helm: 2, chest: 2, boots: 2, gloves: 2, ...regalia(id).pieces, set: id });
    clearDraw(field.skins.body.geometry, id);
    for (const h of [studio, field]) {
      const { body, far, glow } = h.skins;
      assert.equal(body.geometry, far.geometry);
      assert.equal(glow.visible, false);
      assert.equal(body.geometry.groups.length, 0);
      const a = body.geometry.attributes;
      assert.equal(a.finishTier?.count, h.fitting ? a.position.count : undefined);
      assert.equal(h.cape.colours, regalia(id).cape);
      assert.equal(h.waist.colours, regalia(id).cape);
      assert.equal(h.mat.userData.u.uTrim.value.getHex(), regalia(id).trim);
      const parts = measurements(body.geometry);
      masks.add(silhouette(parts.get(BONES.head)));
      guards.add(silhouette(parts.get(BONES.shR)));
    }
  }
  assert.equal(masks.size, 6);
  assert.equal(guards.size, 6);
});

test('breaking the suit restores ordinary equipment and leaves all original set models intact', () => {
  const h = stand(true);
  for (const { id, pieces } of HUNT_SETS) {
    const gear = fittings({}, { set: id });
    fitFalconer(h, heroLook(gear));
    const old = h.skins.body.geometry;
    let released = 0;
    old.addEventListener('dispose', () => released++);
    const [slot] = pieces.find(([name]) => name !== 'sword');
    delete gear[slot];
    const partial = heroLook(gear);
    assert.equal(partial.set, undefined);
    fitFalconer(h, partial);
    assert.equal(released, 1);
    assert.equal(h.skins.body.geometry, h.skins.far.geometry);
    assert.equal(h.cape.colours.crest, undefined);
  }
  for (const set of Object.keys(REGALIA)) {
    const look = heroLook(fittings({}, { set }));
    fitFalconer(h, look);
    assert.equal(h.cape.colours, REGALIA[set].cape);
    const original = h.skins.body.geometry.attributes;
    fitFalconer(h, { ...look, set: undefined });
    for (const k of ['position','color','mark']) {
      assert.deepEqual(h.skins.body.geometry.attributes[k].array, original[k].array);
    }
  }
});
