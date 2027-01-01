import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as T from '../js/three.js';
import { stagesFor } from '../js/realm_stages.js';
import { buildPlanned, plannedStage } from '../js/plan_stages.js';
import { PALETTES } from '../js/data.js';
import { decode } from '../js/editor/storage.js';

// The painter's canvas is not needed to see where a stone lies
const nothing=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?100:k==='data'?new Uint8ClampedArray(4):nothing(),apply:()=>nothing(),set:()=>true});
globalThis.document??={createElement:()=>({width:0,height:0,getContext:()=>nothing(),style:{}})};

const visit=async(slug,i,w)=>{
  const stage=plannedStage('winter',slug),hall=await stage.hall();
  const lay=buildPlanned(decode(JSON.parse(readFileSync(new URL('../'+stage.plan,import.meta.url)))),hall,{realm:'winter',stage:slug,seed:700+i});
  Object.assign(w,{lay,g:new T.Group()});
  const scene=hall.setting(w,()=>{},{value:0});
  for(const p of lay.P)scene.island(p);
  for(const b of lay.B)scene.bridge(b);
  scene.horizon();
  return {lay,scene};
};

// What a visitor walks through: the finished level stands on the grey one, and nothing it adds closes a fight, a road or an enemy's mark.
for(const [i,{slug}] of stagesFor('winter').entries())test('winter/'+slug+' keeps its ways open once it is finished',async()=>{
  const w={lamps:[],glints:[],halos:[],smokes:[],time:{value:0},pal:PALETTES.frostbound,rich:false},{lay,scene}=await visit(slug,i,w);
  const solid=w.g.children.filter(m=>m.geometry?.attributes.position);
  const size=solid.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
  assert.ok(size>5e5,'the level is still grey: '+size);
  assert.ok(size<5e6,'the level has grown too heavy: '+size);
  assert.ok(solid.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)));
  const free=(id,x,z,r)=>{const v=lay.keep({x,z},r);assert.ok(lay.shapeOf(x,z)&&Math.hypot(v.x-x,v.z-z)<.01,id+' blocked at '+[x,z]);};
  for(const q of lay.plan.items)if(['start','exit','boss','enemy'].includes(q.type))free(q.id,q.x,q.y,1);
  // there is something under his feet everywhere, whatever shape the hall has
  const laid=new Set();
  for(const m of solid){const P=m.geometry.attributes.position.array,I=m.geometry.index?.array,n=I?I.length:P.length/3,v=j=>(I?I[j]:j)*3;
    for(let j=0;j<n;j+=3){const a=v(j),b=v(j+1),c=v(j+2);if(Math.max(P[a+1],P[b+1],P[c+1])-Math.min(P[a+1],P[b+1],P[c+1])>.02)continue;
      const x0=Math.min(P[a],P[b],P[c]),x1=Math.max(P[a],P[b],P[c]),z0=Math.min(P[a+2],P[b+2],P[c+2]),z1=Math.max(P[a+2],P[b+2],P[c+2]);
      for(let x=Math.ceil(x0);x<=x1;x++)for(let z=Math.ceil(z0);z<=z1;z++){const side=(d,e)=>(P[e]-P[d])*(z-P[d+2])-(P[e+2]-P[d+2])*(x-P[d]),s=[side(a,b),side(b,c),side(c,a)];
        if((s.every(t=>t>=-1e-4)||s.every(t=>t<=1e-4))&&Math.abs(P[a+1]-lay.ground(x,z))<.12)laid.add(x+' '+z);}}}
  for(const p of lay.P){let all=0,bare=[];for(let x=Math.ceil(p.x-p.bound);x<p.x+p.bound;x++)for(let z=Math.ceil(p.z-p.bound);z<p.z+p.bound;z++)if([[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].every(([u,t])=>lay.shapeOf(x+u,z+t)===p)){all++;if(!laid.has(x+' '+z))bare.push([x,z]);}
    assert.ok(bare.length<all*.03,p.id+' has no floor in '+bare.length+' of '+all+' places, such as '+bare[bare.length>>1]);}
  lay.unseal(); // the hidden way is walled up until someone finds it
  assert.equal(lay.doors().length,0);
  for(const b of lay.B)for(let u=0;u<=b.L;u+=.5)free(b.id,b.A[0]+b.d[0]*u,b.A[1]+b.d[1]*u,1.5);
  // the floor sinks into the courts by steps he can take, and nowhere else
  for(const p of lay.P)for(let t=0;t<12;t++)for(let r=0;r<p.bound*.7;r+=.5){
    const x=p.x+Math.cos(t*Math.PI/6)*r,z=p.z+Math.sin(t*Math.PI/6)*r;
    if(lay.shapeOf(x,z)!==p||lay.shapeOf(x+.2,z)!==p)continue;
    const y=lay.ground(x,z);
    assert.ok(y<=p.y+.01&&y>p.y-1.2,p.id+' floor at '+[x,z,y]);
    assert.ok(Math.abs(lay.ground(x+.2,z)-y)<.2,p.id+' breaks off at '+[x,z]);
  }
  scene.dispose();
});
