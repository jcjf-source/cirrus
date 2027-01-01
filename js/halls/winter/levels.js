// Twelve levels of the basilica, each built of something of its own. What goes round the edge of a hall is in made/own.js; here is what stands on its
// floor. Nothing is placed by number: a thing asks the room for a spot (site.js), so it keeps out of the way of roads and fights if a plan moves.
import {W,at,box2,polar,rad,sides,solid,plinth,bowl,pew} from './stone.js';
import {shard,drift} from './ice.js';
import {church,shrine,singer} from './relics.js';
import {plume as greyPlume} from '../realms/plume.js';
import {made} from './made/made.js';
import {site,facing} from './site.js';
import * as T from './things.js';

const half=Math.PI/2,plume=made('plume',greyPlume);
const fires=(k,s,n=6,r=1.4)=>s.round(2.4*r,2.4*r,(q,a)=>bowl(k,q,a,r),{gap:15,from:6,max:n});
const zone=(k,id)=>{const q=k.c.lay.items.get(id);return [q.x,q.y];};
const room=f=>k=>f(k,site(k));

/* ---------- 1. Fresh Snow: snow-laden fins, pews out in the weather, the split church ---------- */
function slit(k,s){
  const q=k.c.lay.items.get('z-w1-slit'),p=[q.x,q.y],top=.18;
  for(const e of sides){
    const v=at(p,0,0,e*(q.h/2+.16));
    k.slab(box2(at(v,0,0,e*1.31),q.w+.64,.36),-9,9,W.deep,box2(v,q.w+.64,.36));
    k.box(v,q.w+.64,.4,0,top,W.quartz);
    const end=at(p,0,e*(q.w/2+.16));
    k.box(end,.34,q.h+3.18,-9,8.6,W.blue);
    k.box(end,.42,q.h,-.45,.45+top,W.quartz);
  }
  k.box(p,11,7,-9.6,.6,W.slate);
  shrine(k,at(p,0,1.92),0,-9);
  solid(k,p,q.w+.69,q.h+.7);
  s.take(p,0,q.w+1,q.h+1);
  for(const t of [45,135,225,315])s.near(polar(p,21,t),3.4,3.4,(v,a)=>bowl(k,v,a,1.46),{reach:5});
  s.round(1.5,2.2,(v,a)=>T.fin(k,v,a,6.5,3),{gap:11,off:1.7,max:6});
}
const fresh={
  'drift-quay':room((k,s)=>{s.round(7.2,1.6,(q,a)=>pew(k,q,a,7),{max:3,gap:14});fires(k,s,3);s.round(9,4,(q,a)=>drift(k,q,a,10,4,.9),{max:3});}),
  'brazier-parvis':room((k,s)=>{
    // pews still face the rose, in two blocks, from the steps to the first brazier
    s.rows(7,1.7,10.4,5.4,(q,a)=>pew(k,q,a+Math.PI,7),{skip:i=>i===0});
    s.round(3.4,3.4,(q,a)=>bowl(k,q,a,1.8),{gap:20});
  }),
  'slit-deck':room(slit),
  'north-cloister':room((k,s)=>{s.round(4.4,3.4,(q,a)=>singer(k,q,a,6.4,0,true),{gap:30,max:4});fires(k,s);s.rows(7,1.7,24,9,(q,a)=>pew(k,q,a+Math.PI,7),{skip:i=>i===0});s.round(6,5,(q,a)=>shard(k,q,a,4.3,4.6,6,0,-.7),{max:3,gap:34,from:11});}),
  'south-buttress':room((k,s)=>{s.near([k.part.x+18,k.part.z-4],4,4,(q,a)=>{plinth(k,q,3.6,3.6,a,1.4);singer(k,q,a,8,1.4,true);});fires(k,s,5);s.round(7.2,1.6,(q,a)=>pew(k,q,a,7),{max:4,gap:17});}),
  'censer-vault':room((k,s)=>{fires(k,s,3,1.2);s.round(3.4,2.6,(q,a)=>singer(k,q,a,4.4),{max:3,gap:12});}),
  'rose-forecourt':room((k,s)=>{
    const p=zone(k,'z-w1-rose'),q=[p[0],p[1]+2.2];
    church(k,q,0);
    s.take(q,0,25,9);
    fires(k,s,6,1.74);
    s.round(1.5,2.2,(v,a)=>T.fin(k,v,a,8,3),{gap:8,off:1.7,max:9});
    s.round(5.2,1.6,(v,a)=>pew(k,v,a,5),{gap:12,max:4});
  }),
  'descent-split':room((k,s)=>{s.round(1.5,2.2,(q,a)=>T.fin(k,q,a,7,3),{gap:13,off:1.7,max:4});fires(k,s,3);}),
};
/* ---------- 2. the Footpath: walls of the dead ---------- */
const graveRoom=(n,more=()=>{})=>room((k,s)=>{more(k,s);s.round(8.4,2.4,(q,a)=>T.graveWall(k,q,a,8,4.6),{gap:19,max:n,off:1.9});s.round(4.6,2.8,(q,a)=>T.chestTomb(k,q,a+half),{gap:9,max:14,off:2.6});fires(k,s,7,1.2);});
const footpath={
  'rim-colonnade':graveRoom(2),
  'west-pew-walk':room((k,s)=>{s.rows(2.8,4.6,8.5,9.5,(q,a)=>T.chestTomb(k,q,a),{skip:(i,j)=>j===0});s.round(8.4,2.4,(q,a)=>T.graveWall(k,q,a,8,4.2),{gap:30,off:1.9});fires(k,s,8,1.2);}),
  'niche-shelf-e':graveRoom(4),'ossuary-vault':graveRoom(3),
  'blue-window-deck':room((k,s)=>{s.rows(2.8,4.6,11,9.5,(q,a)=>T.chestTomb(k,q,a),{skip:(i,j)=>j===0});s.round(3.6,3,(q,a)=>singer(k,q,a,5),{gap:22});fires(k,s,8,1.2);}),
  'empty-niche-hub':graveRoom(4),
  'burial-shelf-court':room((k,s)=>{
    for(const id of ['z-w2-sh-w','z-w2-sh-e'])s.near(zone(k,id),12.6,2.6,(q,a)=>T.graveWall(k,q,a,12,6.6),{reach:8});
    s.rows(2.8,4.8,5.6,8.4,(q,a)=>T.chestTomb(k,q,a),{skip:(i,j)=>j===0});
    s.round(8.4,2.4,(q,a)=>T.graveWall(k,q,a,8,4.2),{gap:26,off:1.9,max:5});fires(k,s,8,1.5);
  }),
  'crypt-drop-exit':graveRoom(2),
};
/* ---------- 3. Keep It Dark: one fire, and poles leaning together over it ---------- */
const poles=(n=5,h=6)=>room((k,s)=>{s.round(h*.6,h*.6,(q,a,i)=>T.tripod(k,q,a,h,i%3===0),{gap:17,max:n,from:5});s.round(5.2,1.6,(q,a)=>pew(k,q,a,5),{gap:13,max:6});s.round(7,4,(q,a)=>drift(k,q,a,8,3.6,.8),{gap:16,max:6});});
const dark={
  'crypt-rim-nw':poles(3),'lamp-cloister-w':poles(8,6.6),'ember-step-s':poles(8,6),'rib-vault':poles(2,5),'horn-walk':poles(7,7),'arch-turn-se':poles(5),'sexton-drop-n':poles(3),
  'ember-altar-court':room((k,s)=>{
    const o=s.o;
    T.emberAltar(k,o);s.take(o,0,6,6);
    s.near(zone(k,'z-w3-ribs'),10,8,(q,a)=>{shrine(k,q,a);T.tent(k,q,a,17);},{reach:9});
    for(let t=20;t<380;t+=40)s.near(polar(o,20.5,t),4,4,(q,a)=>T.tripod(k,q,a,7.5,false),{reach:3});
    for(let t=0;t<360;t+=45)s.near(polar(o,13,t),3.2,1.5,(q,a)=>pew(k,q,a,3),{reach:2});
  }),
};
/* ---------- 4. the Burial Ground: railings, dead trees, stones in rows ---------- */
const plots=(du=4.4,dv=5.8,lane=1)=>room((k,s)=>{
  for(let t=30;t<390;t+=60)s.near(polar(s.o,k.part.bound*.6,t),1.8,1.8,(q)=>T.tree(k,q,7.5),{reach:7});
  s.round(1.2,1.2,(q,a)=>T.lampPost(k,q,a,4.4),{gap:17,off:2});
  s.rows(1.9,1.5,du,dv,(q,a,n)=>T.headstone(k,q,a,2.2+(n*7%5)*.34,n%4===1?.12:0),{skip:i=>Math.abs(i)<lane,shift:.5});
});
const burial={
  'sexton-entry-e':plots(),'mourners-plot':plots(5,6),'grave-yard-s':plots(5,6),'lantern-landing':plots(4.4,6),'shovel-vault':plots(),'aisle-west-exit':plots(),
  'belfry-north':room((k,s)=>{s.near([k.part.x+4,k.part.z-33],13,13,(q)=>T.fallenBell(k,q,0),{a:0,reach:22});s.round(1.2,1.2,(q,a)=>T.lampPost(k,q,a,4.4),{gap:19,off:2});s.rows(1.9,1.5,4,5.4,(q,a,n)=>T.headstone(k,q,a,2.4+(n*7%5)*.3),{skip:i=>Math.abs(i)<1,shift:.5});}),
  'sexton-court':room((k,s)=>{
    const p=zone(k,'z-w4-doors');T.doors(k,[p[0],p[1]-.4],0);s.take(p,0,14.4,6.4);
    for(const t of [55,125,235,305])s.near(polar(s.o,26.5,t),1.8,1.8,q=>T.tree(k,q,9),{reach:6});
    s.round(2.6,2,(q,a,n)=>T.headstone(k,q,a,3.4+(n%3)*.6),{gap:6.5,off:2.4,max:16});s.round(1.2,1.2,(q,a)=>T.lampPost(k,q,a,4.8),{gap:11,off:1.6});
  }),
};
/* ---------- 5. the Pilgrimage: a procession that stopped ---------- */
const procession=(h=7,n=6)=>room((k,s)=>{s.round(h*.6,h*.6,(q,a)=>T.colossus(k,q,a,h),{gap:h*1.9,max:n,from:4});s.rows(1.5,1.5,4.6,5,(q,a,i)=>T.pilgrim(k,q,a+.3*(i%3-1),3.4+.5*(i%3)),{max:22,skip:(i,j)=>(i*i+j)%3===0});fires(k,s,5,1.2);});
const pilgrimage={
  'arch-entry-nw':procession(6,3),'upper-rib-n':procession(7.5),'rib-nook-vault':procession(5,2),'statue-wall-w':procession(9,8),'arch-deck-mid':procession(7.5,5),'icehouse-exit-se':procession(6,3),
  // on the beam they walk in two files
  'tie-beam':room((k,s)=>{s.rows(1.6,1.6,4.6,9.6,(q,a,n)=>T.pilgrim(k,q,a+half,3.6+.5*(n%3)),{skip:(i,j)=>j===0});fires(k,s,4,1);}),
  'glacier-chapel':room((k,s)=>{s.near(zone(k,'z-w5-arch-n'),13.6,8,(q,a)=>T.stave(k,q,a),{reach:14});s.round(5,5,(q,a)=>T.colossus(k,q,a,8.5),{gap:15,max:6});fires(k,s,6,1.5);for(let i=0;i<14;i++)for(const e of sides)s.near(polar(s.o,18.6+.5*(i%3),-20+e*(10+i*9)),1.5,1.5,(q,a)=>T.pilgrim(k,q,a,3.3+.35*(i%4)),{reach:1.5,to:[138,51]});}),
};
/* ---------- 6. High Water: pipes of ice where the falls stopped ---------- */
const falls=(n=4,h=6)=>room((k,s)=>{s.round(6.4,2.6,(q,a)=>T.pipes(k,q,a,6,h),{gap:16,max:n,off:1.9});s.round(5.2,4.4,(q,a)=>shard(k,q,a,4.2,3.6,4.6,0,-.5,W.blue),{gap:21,max:4,from:9});fires(k,s,6,1.3);});
const water={
  'cold-landing-n':falls(2),'window-bay-w':falls(6,7),'glacier-ledge-e':falls(5,8),'frost-vault':falls(2,5),'sunken-ante':falls(4,7),'bear-approach-s':falls(2),
  // the seats stand in a curve, looking across at the round hall
  'lower-seats':room((k,s)=>{const o=[0,0],r0=Math.hypot(k.part.x,k.part.z);for(const d of [-7,-1.5,4,9.5])for(let t=-40;t<=40;t+=6.2){const b=Math.atan2(k.part.z,k.part.x)*180/Math.PI+90+t,q=polar(o,r0+d,b),a=facing(q,o);s.put(q,a,5.2,1.7,(v,e)=>pew(k,v,e,5));}fires(k,s,4,1.3);}),
  'icicle-rotunda':room((k,s)=>{for(const id of ['z-w6-win-w','z-w6-win-e'])s.near(zone(k,id),11.6,2.6,(q,a)=>T.pipes(k,q,a,11,10),{reach:9});for(const t of [20,70,110,160,200,250,290,340])s.near(polar(s.o,24.5,t),3.6,3.6,(q,a)=>bowl(k,q,a,1.6),{reach:3});s.round(4,3,(q,a)=>singer(k,q,a,6),{gap:12,max:6});}),
};
/* ---------- 7. the Ice House: cut ice in stacks, sledges, the bears ---------- */
const store=(n=5)=>room((k,s)=>{s.round(6.2,1.9,(q,a)=>T.blocks(k,q,a,6,4.2,1.6),{gap:15,max:n,off:1.9});s.round(3.9,3.4,(q,a)=>T.cold(k,q,a),{gap:31,max:3,from:10,off:2.9});s.rows(5.2,2.6,13,11,(q,a,i)=>i%3?T.blocks(k,q,a+.1*(i%3),4.8,2.2+1.05*(i%2),2.2):T.sledge(k,q,a+half),{skip:i=>i===0});s.round(2.4,5,(q,a)=>T.sledge(k,q,a+.4),{gap:23,max:3,off:3.4});fires(k,s,5,1.2);});
const house={
  'choir-entry-se':store(2),'shrine-row-e':store(7),'brazier-turn':store(4),'glacier-spur-s':store(6),'bear-vault':store(2),'aisle-nw-exit':store(2),
  'bear-court':room((k,s)=>{
    const g=zone(k,'z-w7-glacier'),root=[g[0]-3,g[1]-3.5];T.glacier(k,root);s.take([root[0],root[1]+2],0,46,21);
    for(const t of [58,-75,118])s.near(polar(s.o,31,t),6.4,6.6,(q,a)=>{solid(k,q,5.9,6.2,a);T.bear(k,q,a,9.2);},{reach:9});
    s.round(6.2,1.9,(q,a)=>T.blocks(k,q,a,6,3.2,1.6),{gap:17,max:5,off:1.9});fires(k,s,8,1.6);
  }),
};
/* ---------- 8. the Last Aisle: columns, stalls, and the choir in the ice ---------- */
const choir=(rows=true)=>room((k,s)=>{if(rows)s.round(6.6,3.2,(q,a)=>T.stall(k,q,a,6.2),{gap:16,off:2.5,max:9});s.round(2.3,2.3,(q,a,i)=>T.stump(k,q,0,[5,2.4,3.6,1.7][i%4]),{gap:6.4,off:2.4,max:8});s.rows(2.3,2.3,9.2,9.2,(q,a,n,i,j)=>T.stump(k,q,0,[5.2,1.7,3.4,2.4,4.4][(n*3+j+9)%5]),{skip:(i,j)=>(i*2+j*3+30)%5===0,max:16,span:[.85,.85]});s.round(2.6,2.6,(q,a)=>bowl(k,q,a,1.2),{gap:16,from:7,max:8});s.round(3,3,(q,a)=>singer(k,q,a,5,0,true),{gap:21,max:5});});
const aisle={
  'under-entry-w':choir(),'broken-pier-yard':choir(),'aisle-turn':choir(),'choir-vault':choir(),'yselle-drop-ne':choir(),
  'congregation-south':room((k,s)=>{s.rows(7,1.7,9,4.6,(q,a)=>pew(k,q,a+Math.PI,6.6));s.round(2.6,2.6,(q,a)=>bowl(k,q,a,1.2),{gap:19});}),
  'last-aisle-court':room((k,s)=>{for(const id of ['z-w8-slab-w','z-w8-slab-e'])s.near(zone(k,id),18,5.6,(q,a)=>T.frozenChoir(k,q,a,17.4),{reach:12,to:[s.o[0],s.o[1]+16]});
    // the aisle runs across the hall to where they still stand and sing, between what is left of its columns
    s.near([s.o[0],s.o[1]-25],12.6,5.6,(q,a)=>T.frozenChoir(k,q,a,12),{a:0,reach:5});for(const e of sides)for(const f of sides)for(const [d,h] of [[17.6,4.6],[23.5,2.6]])s.near([s.o[0]+e*8.6,s.o[1]+f*d],2.3,2.3,(q,a)=>T.stump(k,q,0,h+e*f*.8),{a:0,reach:3});s.round(2.3,2.3,(q,a,i)=>T.stump(k,q,0,[5.4,2.2,3.8,1.6][i%4]),{gap:7,off:5.4,max:12});s.round(6.6,3.2,(q,a)=>T.stall(k,q,a,6.2),{gap:8.4,off:2.5,max:8});fires(k,s,6,1.6);}),
};
/* ---------- 9. the Citadel: grown from one crystal ---------- */
const grown=(n=7,h=6)=>room((k,s)=>{s.round(h*.5,h*.46,(q,a,i)=>T.cluster(k,q,a,h*(1-.2*(i%3))),{gap:9,max:n,off:h*.3});s.round(4.4,3.4,(q,a)=>shrine(k,q,a),{gap:40,max:1,from:18,off:2.8});fires(k,s,4,1.3);});
const citadel={
  'spiral-sw-w':grown(4,5),'melt-run-se':grown(9,6),'crack-pier-ne':grown(9,7),'thaw-vault':grown(3,4),'niche-ante-n':grown(8,7),'frozen-aisle-w':grown(7,6),'frozen-aisle-nw':grown(7,6),'thaw-exit-nw':grown(4,5),
  'yselle-court':room((k,s)=>{
    s.near(polar(s.o,29,0),6,4.6,(q,a)=>{plinth(k,q,5.4,3.6,a,1.9);T.crystal(k,q,a,8);},{reach:8});
    for(let t=0;t<360;t+=60)for(const d of [-11,11])s.near(polar(s.o,28,t+d),3,3,(q,a)=>T.cluster(k,q,a,6.5),{reach:3});
    fires(k,s,6,1.5);
  }),
};
/* ---------- 10. the Warrant: nothing but ice ---------- */
const bare=(n=5,h=5)=>room((k,s)=>{s.round(5.4,5.2,(q,a,i)=>shard(k,q,a,4.2,4,h*(1-.24*(i%3)),0,-.8),{gap:19,max:n,off:3});s.round(8,4,(q,a)=>drift(k,q,a,9,3.8,.8),{gap:13,max:7});s.round(2.8,2.8,(q,a)=>bowl(k,q,a,1.2),{gap:40,max:2});});
const warrant={
  'crag-entry-sw':bare(3),'skate-switchback':bare(5,7),'blade-vault':bare(4,5),'outer-ridge-se':bare(5,7),'lip-landing':bare(2,3.4),'warrant-exit-n':bare(3,6),
  'skater-court':room((k,s)=>{for(const t of [-35,20,155,215])s.near(polar(s.o,30,t),3.6,3.6,(q,a)=>bowl(k,q,a,1.7),{reach:6});s.round(6.4,5.4,(q,a,i)=>shard(k,q,a,5,4.2,4+2*(i%2),0,-.9),{gap:24,max:5,off:3});s.round(8,3.6,(q,a)=>drift(k,q,a,10,3.4,.7),{gap:12,max:9});}),
};
/* ---------- 11. the Three Signs: leaves of glass, always three ---------- */
const leaves=(n=4,h=6)=>room((k,s)=>{s.round(7.4,1.8,(q,a,i)=>T.screen(k,q,a,7,h,false,i%2?.9:0),{gap:17,max:n,off:1.7});s.rows(7.4,1.8,40,19,(q,a,i)=>T.screen(k,q,a,7,h*.8,false,i%2?0:.9),{max:3});fires(k,s,6,1.3);s.round(3,3,(q,a)=>singer(k,q,a,4.6),{gap:15,max:4});});
const signs={
  'clue-west-w':leaves(2,5),'trident-w-hub':leaves(6,7),'thumb-wing':leaves(5,6),'palm-vault':leaves(2,5),
  'forefinger':leaves(5,5.4),'palm-wing':leaves(7,6),'ring-finger':leaves(5,5.4),'apse-clue-exit':leaves(2,5),
  'brazier-chapel':room((k,s)=>{for(const [id,kind] of [['z-w11-b1','thumb'],['z-w11-b2','palm'],['z-w11-b3','drag']])s.near(zone(k,id),6.2,5.2,(q,a)=>T.sign(k,q,a,kind),{reach:12});s.round(7.4,1.8,(q,a,i)=>T.screen(k,q,a,7,7,false,i%2?.9:.2),{gap:14,max:5,off:1.7});fires(k,s,4,1.3);}),
};
/* ---------- 12. Behind the Veil: a cave, and it is warm ---------- */
const cave=(n=4,r=1.1)=>room((k,s)=>{s.round(3*r,3*r,(q,a)=>T.pillar(k,q,a,13,r),{gap:16,max:n,off:1.7*r+.6});s.round(6.4,6.4,(q,a,i)=>T.spring(k,q,a,2.6+.3*(i%2)),{gap:23,max:4,from:9});s.round(3,3,(q,a,i)=>T.cluster(k,q,a,3.4+i%3),{gap:12,max:6,off:1.9});fires(k,s,2,1.3);});
const shrineRoom=room((k,s)=>{s.near(polar(s.o,9,0),4.4,4,(q,a)=>shrine(k,q,a),{reach:8});s.round(2.6,2.6,(q,a)=>bowl(k,q,a,1),{gap:9,max:6});s.round(3,3,(q,a)=>singer(k,q,a,4.4),{gap:13,max:4});});
const veil={
  'apse-entry-ne':cave(2),'steam-gallery-e':cave(6,1.3),'hearth-vest-n':cave(6,1.2),'hearth-vault':cave(1,.8),'candle-chapel':shrineRoom,'coat-chapel':shrineRoom,'warm-ante-mid':cave(4,1.2),'hearth-exit-sw':cave(2),
  'stranger-court':room((k,s)=>{
    const p=zone(k,'z-w12-apse'),f=[p[0],p[1]+2.4];T.fire(k,f);s.take(f,0,8.4,8.4);
    const back=[p[0],p[1]-3.4];plinth(k,back,7,1.6,0,2.2);k.box(back,1.3,.7,2.1,2.9,W.bronze);T.sun(k,[back[0],back[1]]);
    for(const e of sides)s.near([p[0]+e*11,p[1]+4],4,4,(q,a)=>T.pillar(k,q,a,16,1.5),{reach:6});
    s.round(3.4,3.4,(q,a)=>T.pillar(k,q,a,15,1.25),{gap:19,max:4,off:2.6});s.round(3,3,(q,a,i)=>T.cluster(k,q,a,3.4+i%3),{gap:10,max:8,off:1.9});
    for(const t of [110,150,215,255]){const q=polar(s.o,26,t);if(k.c.lay.shapeOf(...q)===k.part)plume(k,q,.03,1.4,4);}
  }),
};
void rad;
const folder=(name,map)=>Object.fromEntries(Object.entries(map).map(([id,f])=>[name+'/'+id,f]));
export const rooms=Object.assign({},...Object.entries({'fresh-snow':fresh,'the-footpath':footpath,'keep-it-dark':dark,'burial-ground':burial,'the-pilgrimage':pilgrimage,'high-water':water,
  'the-ice-house':house,'the-last-aisle':aisle,'the-citadel':citadel,'the-warrant':warrant,'three-signs':signs,'behind-the-veil':veil}).map(([n,m])=>folder(n,m)));
// where a visitor arrives, and which way they look, if the middle of the room will not do
export const views={
  'burial-shelf-court':[[0,10,0,8,10],[-38,24,[-20,0,-10],62,50]],
  'glacier-chapel':[[0,6,-20,8,10],[-28,22,[133,2,66],56,50]],
  'last-aisle-court':[[0,12,0,7,10],[8,22,[0,-13,-78],64,50]],
  'icicle-rotunda':[[0,8,0,7,10],[24,24,[0,-5,-2],62,50]],
  'skater-court':[[0,8,-50,7,11],[-52,20,[96,-9,-62],66,50]],
  'slit-deck':[[0,10,0,24,10],[-28,34,[0,2,6],58,50]],
  'rose-forecourt':[[0,8,0,6,10],[14,18,[0,7,-96],66,50]],
  'ember-altar-court':[[-11,9,-62,12,10],[-70,28,[38,-3,-4],60,50]],
  'bear-court':[[0,10,0,7,11],[10,22,[-66,-6,-72],74,52]],
  'yselle-court':[[0,8,0,6,10],[14,20,[0,-14,-4],70,52]],
  'stranger-court':[[0,10,0,6,10],[8,20,[0,-14,-12],66,52]],
  'brazier-chapel':[[0,10,0,6,10],[10,20,[0,-16,-140],66,52]],
  'sexton-court':[[0,12,0,7,10],[12,22,[6,-6,2],66,52]],
};
export const edits={'z-w1-slit':{solid:false}};
