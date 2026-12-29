import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { REGIONS } from '../../js/atlas.js';
import { walkVoyage } from '../../js/explore.js';
import { practiceCrew } from '../../js/practice.js';
import { clampToLand } from '../../js/footprint.js';
import { firstVisit, nextStops, outlines, radius, site, stages, visit, visitLayout, visitUrl } from './plans.js';
import { area, boundary } from './edges.js';
import { overlays, server } from './serve.mjs';

const routes=stages.filter(s=>s.id!=='ruler');

test('twelve actual sites, each reachable, and no changes to any practice crew',()=>{
  assert.deepEqual(stages.map(s=>s.node),REGIONS.lamps);
  assert.equal(new Set(stages.map(s=>s.slug)).size,12);
  assert.equal(routes.length,11);
  const reached=new Set(['arrival']);
  for(const key of reached)for(const to of nextStops[key])reached.add(to);
  assert.deepEqual(reached,new Set(stages.map(s=>s.id)));
  for(const job of ['gladiator','huntsman','penitent']){
    const {account}=practiceCrew('lamp',new URLSearchParams({class:job}));
    const before=JSON.stringify(account);
    for(const s of stages){
      assert.equal(site(s.slug),s);assert.equal(site(s.node.id),s);
      const v=visit(account,s);
      assert.equal(v.node,s.node.id);
      assert.equal(v.walk,true);assert.equal(v.lampWalk,true);assert.equal(v.first,false);
      assert.deepEqual(v.omens,[]);
      const query=new URLSearchParams(visitUrl(s,job,'arena',false,true,'walk'));
      assert.equal(query.get('class')||'gladiator',job);
      assert.equal(query.get('stage'),s.slug);
      assert.equal(query.get('at'),'arena');
      assert.ok(query.has('look'));
      assert.equal(v.hall,null);
      assert.equal(v.pal,s.node.pal);
      assert.deepEqual(firstVisit(account,query),v);
    }
    assert.equal(firstVisit(account,new URLSearchParams('explore=lamps')),undefined);
    assert.equal(firstVisit(account,new URLSearchParams('explore=stair&stage=vigil')),undefined);
    const ruler=site('ruler');
    assert.deepEqual(visit(account,ruler),{...walkVoyage(account,ruler.node),lampWalk:true});
    assert.throws(()=>visitLayout('ignace'),/original Explore/);
    assert.equal(JSON.stringify(account),before);
  }
});

test('the plan keeps its stop while the opening vista starts at the door',()=>{
  const link=mode=>new URLSearchParams(visitUrl(site('watch'),'penitent',3,false,false,mode));
  assert.equal(link('plan').get('at'),'3');
  assert.ok(link('plan').has('plan'));
  assert.ok(!link('vista').has('at'));
  assert.ok(!link('walk').has('plan'));
});

for(const s of routes)test(s.title+' has a connected floor and unobstructed approaches',()=>{
  const lay=visitLayout(s.node.id),{P,B,gates}=lay;
  const seen=new Set([0]);
  for(const i of seen)for(const b of B){
    if(b.a===i)seen.add(b.b);
    if(b.b===i)seen.add(b.a);
  }
  assert.equal(seen.size,P.length);
  assert.equal(P.filter(q=>q.boss).length,1);
  assert.equal(P.filter(q=>q.court).length,s.node.boss?1:0);
  assert.equal(new Set(P.map(p=>p.stop)).size,P.length);
  assert.ok(gates.length);
  for(const {i,id} of gates)assert.ok(seen.has(i)&&nextStops[s.id].includes(id));
  const {paths,edges}=boundary(outlines(lay));
  assert.equal(paths.length,s.id==='east'?2:1);
  assert.ok(area(paths[0])>0);
  assert.ok(paths.slice(1).every(p=>area(p)<0));
  assert.equal(paths.flat().length,edges.length);
  function clear(x,z){
    const q=clampToLand(lay,{x,z},.5);
    assert.ok(Math.hypot(x-q.x,z-q.z)<.0001,`Block at ${x}, ${z}`);
  }
  for(const p of P){
    clear(p.x,p.z+(p.boss?3.5:1.2));
    if(!p.court)continue;
    assert.equal(p.r,radius);assert.equal(p.r,16.5);
    for(let i=0;i<360;i++)clear(p.x+16*Math.sin(i*Math.PI/180),p.z+16*Math.cos(i*Math.PI/180));
  }
  for(const b of B){
    const a=P[b.a],q=P[b.b],dx=q.x-a.x,dz=q.z-a.z,len=Math.hypot(dx,dz),n=Math.ceil(len*5);
    for(const offset of [-2,0,2])for(let i=0;i<=n;i++)
      clear(a.x+dx*i/n+offset*dz/len,a.z+dz*i/n-offset*dx/len);
  }
});

test('the review port can serve the current game and its custom modules',async t=>{
  const app=server(0);
  t.after(()=>app.close());
  await once(app,'listening');
  assert.equal(app.address().address,'127.0.0.1');
  const root='http://127.0.0.1:'+app.address().port+'/';
  const home=await fetch(root);
  assert.ok(home.url.endsWith('?explore=lamps&stage=tithe-door'));
  assert.match(await home.text(),/tools\/lamps-walk\/walk\.css/);
  for(const file of [...Object.keys(overlays),'tools/lamps-walk/tour.js','tools/lamps-walk/walk.css']){
    const result=await fetch(root+file);
    assert.equal(result.status,200,file);
    assert.ok((await result.text()).length>20,file);
  }
});
