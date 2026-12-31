// The comparison uses the built footprints, including the actual piers
// at each landing. A zone in an editor drawing may include overhead work.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {Group} from '../../js/three.js';
import {buildPlanned} from '../../js/plan_stages.js';
import {stagesFor} from '../../js/realm_stages.js';
import {decode} from '../../js/editor/storage.js';
import {levelPaintings} from './references.js';

export function writeArenas(groups,{root,page,esc,read,compass,link,nav,file,number}){
  const dst=resolve(root,'Arenas');
  fs.mkdirSync(dst,{recursive:true});
  const sections=[],options=[];
  for(const group of groups){
    const {id,levels,title}=group;
    const choices=[];
    for(const [i,l] of levels.entries()){
      const marker=l.doc.items.find(q=>q.type==='boss');
      if(!marker)continue;
      const j=l.rooms.findIndex(p=>p.id===marker.parent);
      const key=id+'/'+l.hash,room=l.rooms[j];
      const {plan,count,clear}=drawing(group,l,i,j,esc);
      const shots=[['Model','Rooms/'+file(l,i,j)],['Explore','Player/'+l.hash+'/'+number(j)+'-'+room.id+'.jpg'],
        ['Play','Player/'+l.hash+'/play-'+room.id+'.jpg']];
      const painting=levelPaintings(l).find(q=>q.label==='Arena');
      if(painting)shots.push(['Painting','Paintings/'+l.hash+'/'+painting.file]);
      const modes=shots.filter(([,src])=>fs.existsSync(resolve(root,id,src)))
        .map(([text,src],k)=>'<button data-camera="'+text+'" data-file="../'+id+'/'+esc(src)+'" aria-pressed="'+(!k)+'">'+text+'</button>');
      const href='../'+id+'/?paintings#'+l.hash+'/'+(j+1);
      const metric=['Room '+number(j),room.w+' × '+room.h+' m',clear+' m clear',count+' connections']
        .map(s=>'<span>'+s+'</span>').join(' ');
      const details='<div><div class="small">'+esc(title)+' &nbsp; / &nbsp; '+l.number+' · '+esc(l.doc.name)+'</div>'+
        '<h1>'+esc(marker.name)+'</h1><p class="measures">'+metric+'</p></div>';
      const controls=nav(link('../'+id+'/Views/#'+l.hash,'Level plan')+link(href,'Compare in 3D','button'));
      const shot='<figure>'+link(href,'<img alt="'+esc(room.name)+'" width="1280" height="760">','picture')+
        '<figcaption aria-label="Reference view">'+modes.join('')+'</figcaption></figure>';
      choices.push('<option value="'+key+'">'+l.number+' · '+esc(marker.name)+'</option>');
      sections.push('<section data-stop="'+key+'" hidden><div class="heading">'+details+controls+'</div><div class="duel">'+
        shot+'<figure>'+plan+legend+'</figure></div></section>');
    }
    options.push('<optgroup label="'+esc(title)+'">'+choices.join('')+'</optgroup>');
  }
  const picker='<div class="arena-picker"><button aria-label="Previous arena" data-step="-1">‹</button>'+
    '<select id="arena" aria-label="Boss arena">'+options.join('')+'</select>'+
    '<button aria-label="Next arena" data-step="1">›</button></div>';
  const header=link('../',compass+'Cirrus','brand')+picker+link('../','All realms');
  const foot='<span>Boss arenas &nbsp; / &nbsp; <span id="ordinal"></span> of '+sections.length+
    ' &nbsp; · &nbsp; Each grid square is 10 m across.</span>';
  const script='<script>'+read('arena-controls.js')+'</script>';
  fs.writeFileSync(resolve(dst,'index.html'),page('Boss arenas',header,'<div class="arena-list">'+sections.join('')+'</div>',foot,script));
  console.log('Boss arenas',sections.length);
}

const inks=[
  ['Fighting floor','#9fe1c0'],
  ['Solid base','#efc383'],
  ['Boss start','#ff9390'],
  ['Connection','#96c8f6'],
];
const legend='<figcaption class="legend">'+inks.map(([name,color])=>'<span style="--dot:'+color+'">'+name+'</span>').join('')+'</figcaption>';

// 100 m square in every plate, so the 40 m, 42 m and 46 m circles
// can be compared without changing scale. The grid follows the room centre.
function drawing({id,hall},l,i,j,esc){
  const doc=decode(structuredClone(l.doc));
  const lay=buildPlanned(doc,hall,{realm:id,stage:l.hash,seed:stagesFor(id)[i].seed});
  const p=lay.P[j],room=lay.items.get(p.id),boss=lay.plan.items.find(q=>q.type==='boss');
  const roads=lay.B.filter(b=>b.a===j||b.b===j);
  const w={lay,g:new Group()},c=hall.workshop(w);
  const bases=[];
  const block=lay.block;
  lay.block=P=>{bases.push(P);block(P);};
  try{
    hall.room(c,p);
    for(const b of roads)hall.road(c,b);
  }finally{
    c.dispose();
    for(const mesh of w.g.children)mesh.geometry.dispose();
    lay.block=block;
  }
  const rnd=n=>Number(n.toFixed(3));
  const point=([x,z])=>rnd(x-p.x)+','+rnd(z-p.z);
  const polygon=(P,style)=>'<polygon points="'+P.map(point).join(' ')+'" '+style+'/>';
  const circle=(x,z,r,style)=>'<circle cx="'+rnd(x-p.x)+'" cy="'+rnd(z-p.z)+'" r="'+r+'" '+style+'/>';
  const body=[];
  for(const b of roads){
    const path=lay.floor.roads.find(a=>a.item.id===b.id);
    body.push(polygon(path.poly.map(q=>[q.x,q.y]),'fill="#325575"'));
  }
  body.push(polygon(p.outline,'fill="#293e54" stroke="#97b0c9" stroke-width=".42"'));
  for(let d=-40;d<=40;d+=10)body.push('<path d="M'+d+' -50v100 M-50 '+d+'h100" fill="none" stroke="#ced8e3" stroke-opacity="'+(d===0 ? .26 : .12)+'" stroke-width=".22"/>');
  for(const b of roads){
    const pos=b.a===j?b.s0:b.s1,d=b.a===j?1:-1;
    const q=b.A.map((v,k)=>v+pos*b.d[k]),[x,y]=b.d;
    const at=(u,v)=>point([q[0]+d*(u*x-v*y),q[1]+d*(u*y+v*x)]);
    body.push('<g><title>'+esc(b.called||b.id)+' · '+(2*b.w)+' m</title><path d="M'+at(0,-b.w)+'L'+at(0,b.w)+
      ' M'+at(0,0)+'L'+at(28,0)+'" fill="none" stroke="'+inks[3][1]+'" stroke-width=".55"/></g>');
  }
  for(const q of lay.floor.blocks.filter(q=>q.item.parent===p.id))bases.push(q.poly.map(v=>[v.x,v.y]));
  for(const outline of bases)body.push(polygon(outline,'fill="'+inks[1][1]+'"'));
  const radius=room.clear/2;
  if(!(radius>0)||boss.parent!==room.id)throw Error('No fighting floor at '+l.hash);
  for(const [x,z] of room.clearAt??[[p.x,p.z]]){
    body.push(circle(x,z,radius,'fill="#60ce99" fill-opacity=".14" stroke="'+inks[0][1]+'" stroke-width=".55"'));
  }
  body.push(circle(boss.x,boss.y,1.35,'fill="'+inks[2][1]+'" stroke="#152433" stroke-width=".4"'));
  body.push('<g fill="#f3e2bb" stroke="#132031" font-family="system-ui,sans-serif" font-size="3.3" text-anchor="middle" stroke-width=".94" paint-order="stroke">'+
    '<text x="44" y="-43.8">N</text><path d="M44-43l-1.7 5 1.7-1 1.7 1Z"/>'+
    '<text x="-41" y="43.7">10 m</text><path d="M-46 45v1.7h10V45h-.5v1.2h-9V45Z"/></g>');
  const label=boss.name+', '+room.clear+' m clear circle and '+roads.length+' connections, north up';
  const plan='<svg viewBox="-50 -50 100 100" role="img" aria-label="'+esc(label)+'">'+body.join('')+'</svg>';
  return {plan,count:roads.length,clear:room.clear};
}
