import test from 'node:test';
import assert from 'node:assert/strict';
import { gestures } from '../tools/cathedral-review/controls.js';
import { inner, finale } from '../tools/cathedral-review/levels.js';
import { sea, detailView as seaDetail, keyView } from '../tools/cathedral-review/sea-levels.js';
import { hours,detailView } from '../tools/cathedral-review/hours-levels.js';
import { levelPaintings, realmPaintings, roomPainting } from '../tools/cathedral-review/references.js';

// The plans are checked in. Their private artwork is deliberately optional.
test('room and painting navigation agree in both directions across the review catalogues',()=>{
  const paths=new Set();
  for(const level of [...inner,...finale,...sea,...hours]){
    const items=levelPaintings(level);
    assert.deepEqual(items.map(a=>a.label),['Key view','Mood','Arena','Detail']);
    for(const {src,file,title,linked} of items){
      assert.ok(title.trim());
      assert.ok(!paths.has(src),'Duplicate painting path '+src);
      paths.add(src);
      assert.ok(src.endsWith('/'+level.doc.id+'/'+file));
      assert.deepEqual(linked,level.rooms.flatMap((q,j)=>q.refs.some(r=>r.file===file)?[j]:[]));
    }
    for(const [j,room] of level.rooms.entries()){
      const art=items[roomPainting(level,j,items)];
      assert.equal(art.file,room.refs[0]?.file??items[0].file);
      for(const r of room.refs)assert.ok(items.some(a=>a.file===r.file&&a.linked.includes(j)));
    }
  }
  assert.equal(paths.size,112);
});

for(const [realm,levels,close] of [['Court',hours,detailView],['Sea',sea,seaDetail],['Sea key view',sea,keyView]])
test('each '+realm+' level has a close-up that keeps its eye position beside the painting',()=>{
  for(const {rooms,detail} of levels){
    const matches=rooms.filter(r=>close(r.id,16/9));
    assert.equal(matches.length,1);
    assert.equal(matches[0],rooms[detail.room]);
    assert.ok(detail.label.length>0);
    const full=close(matches[0].id,16/9),narrow=close(matches[0].id,.91);
    assert.deepEqual({...narrow,fov:full.fov},full);
    assert.ok(full.radius>0&&full.target.length===3&&full.target.every(Number.isFinite));
    assert.ok(Math.abs(Math.tan(full.fov*Math.PI/360)*16/9-Math.tan(narrow.fov*Math.PI/360)*.91)<1e-6);
  }
  assert.equal(close('other-room',1),null);
});

test('the original sea survey still builds without a canvas or game renderer',async()=>{
  const {ShaderChunk}=await import('../js/three.js');
  const {build}=await import('../tools/cathedral-review/scene.js');
  const shadow=ShaderChunk.shadowmap_pars_fragment;
  const hall=await import('../js/halls/sea/survey.js');
  const model=build(sea[0].doc,true,hall);
  assert.equal(ShaderChunk.shadowmap_pars_fragment,shadow);
  assert.equal(model.work.finished,false);
  assert.equal(model.work.material().name,'Silent Sea greybox');
  assert.ok(model.g.children.some(m=>m.userData.layer==='deck'));
  model.dispose();
});

test('the two High Water plans have independent reference sets',()=>{
  const hand=levelPaintings(hours[5]),breach=levelPaintings(sea[5]);
  assert.equal(hand[0].file,breach[0].file);
  assert.notEqual(hand[0].src,breach[0].src);
  assert.equal(hand[3].title,'Hand bridge');
  assert.equal(hand[roomPainting(hours[5],hours[5].start,hand)].label,'Arena');
  assert.equal(breach[3].title,'Sea wall');
  assert.equal(realmPaintings(hours[5]).length,3);
  assert.equal(realmPaintings(sea[5]).length,0);
});

test('the first available room reference wins and paths stay within the level',()=>{
  const file='02_foyer.jpg',refs=[{file:'../other/01_unsafe.jpg'},{file},{file:'01_floor.jpg'}];
  const level={doc:{site:'lamps.gate',id:'entrance'},rooms:[{refs},{}]};
  const entries=levelPaintings(level);
  assert.deepEqual(entries.map(q=>q.file),['01_floor.jpg',file]);
  assert.equal(roomPainting(level,0,entries),1);
  assert.equal(roomPainting(level,1,entries),0);
  assert.deepEqual(levelPaintings({...level,doc:{site:'hours.a',id:'../escape'}}),[]);
});

test('a tap can open a note without its own click closing the editor',()=>{
  const hits=[];
  const canvas={focus(){},setPointerCapture(){},addEventListener(){},ownerDocument:{getElementById:()=>({})}};
  gestures(canvas,{select:(x,y)=>hits.push([x,y]),turn(){}});
  const pen={pointerId:1,clientX:336,clientY:418,button:0};
  canvas.onpointerdown(pen);
  canvas.onpointerup(pen);
  canvas.onlostpointercapture(pen);
  assert.deepEqual(hits,[]);
  canvas.onclick();
  assert.deepEqual(hits,[[336,418]]);

  // Dragging the view or pinching does not place a pin.
  canvas.onpointerdown(pen);
  canvas.onpointermove({...pen,clientX:392});
  canvas.onpointerup(pen);
  canvas.onclick();
  const second={...pen,pointerId:2,clientY:491};
  canvas.onpointerdown(pen);
  canvas.onpointerdown(second);
  canvas.onpointerup(second);
  canvas.onpointerup(pen);
  canvas.onclick();
  assert.equal(hits.length,1);
});
