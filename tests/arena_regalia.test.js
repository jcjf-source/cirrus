import test from 'node:test';
import assert from 'node:assert/strict';
import './arena_deck.js';
import { ARENA_SETS } from '../js/arena_sets.js';
import { BONES, FRAMES } from '../js/herorig.js';
const { arenaRegalia }=await import('../js/arena_regalia.js');

test('the six distinct plate fittings stay within the head and torso envelope on the skinned rig',()=>{
  const shapes=new Set();
  for (const {id} of ARENA_SETS) {
    const g=arenaRegalia(id);
    assert.ok(g?.isBufferGeometry && g===arenaRegalia(id));
    const {position,normal,skinIndex,skinWeight}=g.attributes;
    const count=position.count;
    assert.equal(count%3,0);
    assert.ok(count/3<=1200,id+' exceeds the ornament budget');
    assert.equal(g.index.count,count);
    for (const a of Object.values(g.attributes)) {
      assert.equal(a.count,count);
      assert.ok(a.array.every(Number.isFinite));
    }
    const joints=new Set();
    for (let i=0;i<count;i++) {
      const joint=skinIndex.getX(i);
      joints.add(joint);
      const n=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
      if (Math.abs(n-1)>1e-5 || g.index.getX(i)!==i || skinWeight.getX(i)!==1 ||
          skinIndex.getX(i-i%3)!==joint) assert.fail(id+' has a malformed triangle at '+i);
      const [x,y,z]=FRAMES[joint].o, head=joint===BONES.head;
      if (Math.abs(position.getX(i)-x)>.32 || Math.abs(position.getZ(i)-z)>.32 ||
          Math.abs(position.getY(i)-y)>(head ? .395 : .60)) assert.fail(id+' leaves the portrait at '+i);
    }
    assert.deepEqual(joints,new Set([BONES.head,BONES.torso]));
    shapes.add(Buffer.from(position.array.buffer).toString('base64'));
  }
  assert.equal(shapes.size,6);
});

test('base and realm plate still use the original packed meshes',()=>{
  for (const set of [null,undefined,'pit','condemned','storm','vigil','butcher','turnkey','belfry','constructor']) {
    assert.equal(arenaRegalia(set),null);
  }
});
