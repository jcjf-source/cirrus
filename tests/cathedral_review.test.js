import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from '../js/three.js';
import { destination, finale, inner } from '../tools/cathedral-review/levels.js';
import { build, focus } from '../tools/cathedral-review/scene.js';

test('cathedral links open the right room and ignore room numbers from other levels', () => {
  assert.deepEqual(destination(inner,'#citadel/7'),[1,6]);
  assert.deepEqual(destination(inner,'#veil/6'),[0,6]);
  assert.deepEqual(destination(finale,''),[0,6]);
  assert.deepEqual(destination(finale,'#shadow/8'),[0,7]);
  assert.deepEqual(destination(finale,'#veil'),[1,5]);
  assert.deepEqual(destination(finale,'#veil/01'),[1,0]);
  assert.deepEqual(destination(finale,'#veil/8'),[1,5]);
  assert.deepEqual(destination(finale,'#nave/2'),[0,6]);
});

test('the stills, plan and 3D stations agree on the order of rooms in both reviews', () => {
  for(const level of [...inner,...finale]) {
    const {lay}=build(level.doc,false);
    assert.deepEqual(lay.P.map(p=>p.id),level.rooms.map(p=>p.id));
    for(const [i,p] of lay.P.entries()) {
      assert.equal(p.called,level.rooms[i].name);
      assert.ok(focus(p).radius>0);
    }
  }
});

test('the final pair leaves the whole scale figure in the frame at every room station', () => {
  for(const {doc} of finale) for(const p of build(doc,false).lay.P) {
    const {target,yaw,pitch,radius,fov,marker}=focus(p), d=radius*Math.cos(pitch);
    const camera=new PerspectiveCamera(fov,16/9,.12,1600);
    camera.position.copy(target).add(new Vector3(d*Math.sin(yaw),radius*Math.sin(pitch),d*Math.cos(yaw)));
    camera.lookAt(target);
    camera.updateMatrixWorld();
    for(const height of [0,1.8]) {
      const {x,y,z}=marker.clone().add(new Vector3(0,height,0)).project(camera);
      assert.ok(Math.abs(x)<.8 && Math.abs(y)<.8 && Math.abs(z)<1,p.id);
    }
  }
});
