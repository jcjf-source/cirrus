import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/data.js';
import { BONES, FRAMES } from '../js/herorig.js';
import { PATH_SETS, wornCount } from '../js/set_catalogue.js';
import { PATH_REGALIA, REGALIA } from '../js/regalia.js';
import { fittings } from '../js/wardrobe.js';

// Only the renderer's shared noise textures need a canvas. Exercise the
// real Three.js geometry and the same skin merger used by both hero rigs.
const context = new Proxy({}, { get(_, key) {
  return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { fitVestments } = await import('../js/vestments.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;

const suits = PATH_SETS.filter(set => set.job === 'penitent');
afterEach(() => D.selectClass());

function rig(fitting = false) {
  const seed = { dispose() {} };
  const tint = () => ({ value: { set(n) { this.hex = n; } } });
  return {
    fitting, skins: { body: { geometry: seed }, far: { geometry: seed }, glow: {} },
    mat: { userData: { u: { uTrim: tint(), uVein: tint() } } },
    waist: { cover() {} }, cape: { m: {}, hang() {}, dye(c) { this.cloth = c; } },
  };
}

// Measure the outline in the plane of a front portrait and the high play
// camera, independent of triangle order, dyes or the number of facets.
function silhouette(geometry, pitch) {
  const { position, skinIndex } = geometry.attributes;
  const [x, y, z] = FRAMES[BONES.head].o;
  const rays = Array.from({ length: 16 }, (_, i) => [Math.cos(i*Math.PI/8), Math.sin(i*Math.PI/8)]);
  const outline = rays.map(() => -Infinity);
  const cos = Math.cos(pitch), sin = Math.sin(pitch);
  let span = 0, height = 0;
  for (let i = 0; i < position.count; i++) if (skinIndex.getX(i) === BONES.head) {
    const a = position.getX(i)-x, h = position.getY(i)-y, d = position.getZ(i)-z;
    const b = cos*h-sin*d;
    span = Math.max(span, Math.abs(a));
    height = Math.max(height, h);
    for (let j = 0; j < rays.length; j++) outline[j] = Math.max(outline[j], a*rays[j][0]+b*rays[j][1]);
  }
  // Leave space for the free-floating masks above and to either side.
  assert.ok(span < .4 && height < .48);
  assert.ok(outline.every(Number.isFinite));
  return outline;
}

test('six finished Penitent outfits have different silhouettes from the front and above in one skinned draw', () => {
  D.selectClass({ job: 'penitent' });
  const h = rig(true), profiles = [];
  assert.equal(suits.length, 6);
  for (const { id } of suits) {
    const look = D.heroLook(fittings({}, { set:id }));
    assert.equal(look.set, id);
    fitVestments(h, look);
    const { body, far, glow } = h.skins, { uTrim, uVein } = h.mat.userData.u;
    const g = body.geometry, { position, skinIndex, skinWeight, finishTier, normal } = g.attributes;
    assert.equal(g, far.geometry);
    assert.equal(glow.visible, false);
    assert.equal(g.groups.length, 0);
    assert.equal(h.cape.cloth.crest, id);
    assert.equal(uTrim.value.hex, PATH_REGALIA[id].trim);
    assert.equal(uVein.value.hex, PATH_REGALIA[id].vein);
    assert.equal(position.count, finishTier.count);
    assert.equal(position.count, skinIndex.count);
    assert.ok(normal.array.every(Number.isFinite));
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(skinWeight.array.every((w, i) => w === (i % 4 === 0 ? 255 : 0)));
    const views = [0, .9].map(pitch => silhouette(g, pitch));
    for (const prior of profiles) for (const [i, view] of views.entries()) {
      const margin = Math.max(...view.map((v, j) => Math.abs(v - prior.views[i][j])));
      assert.ok(margin > .02, prior.id + ' and ' + id + ' view ' + i + ' margin ' + margin);
    }
    profiles.push({ id, views });
  }
});

test('a 4+3 outfit keeps its complete habit in combat and loses it when a piece comes off', () => {
  D.selectClass({ job: 'penitent' });
  const h = rig();
  for (const set of suits) {
    const other = suits.find(q => q !== set && q.path === set.path);
    const gear = Object.fromEntries([...other.pieces, ...set.pieces].map(p => [p.slot, p]));
    assert.equal(wornCount(gear, set), 4);
    assert.equal(wornCount(gear, other), 3);
    const look = D.heroLook(gear);
    assert.equal(look.set, set.id);
    fitVestments(h, look);
    assert.equal(h.cape.cloth.crest, set.id);
    const active = silhouette(h.skins.body.geometry, 0);
    assert.equal(h.skins.body.geometry.attributes.finishTier, undefined);
    const removed = set.pieces.find(p => !['helm','chest','gloves','boots'].includes(p.slot));
    delete gear[removed.slot];
    const partial = D.heroLook(gear);
    assert.equal(partial.set, undefined);
    fitVestments(h, partial);
    assert.equal(h.cape.cloth.crest, undefined);
    assert.notDeepEqual(silhouette(h.skins.body.geometry, 0), active);
  }
});

test('completing a realm set still leaves the original armour and individual slot colours alone', () => {
  const h = rig();
  for (const [set, { pieces, cape }] of Object.entries(REGALIA)) {
    fitVestments(h, pieces);
    const plain = h.skins.body.geometry.attributes;
    fitVestments(h, { set, ...pieces });
    const full = h.skins.body.geometry.attributes;
    assert.deepEqual(full.position.array, plain.position.array);
    assert.deepEqual(full.color.array, plain.color.array);
    assert.deepEqual(h.cape.cloth, cape);
  }
});
