// Private gallery and realm index. Build with a directory containing
// <realm>/Rooms, after rendering each room and its overview with scene.js.
// node tools/cathedral-review/atlas.mjs <root> ivory archive ...
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {catalogue} from './realms.js';
import {levelPaintings,roomPainting} from './references.js';
import {registers,halls} from '../../js/halls/realms/stages.js';
import {levelFrom} from '../../js/plan_level.js';
import {writeArenas} from './arenas.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const root=resolve(process.argv[2]??'handover/web');
const ids=process.argv.slice(3).filter(q=>!q.startsWith('--'));
const sharp=createRequire(import.meta.url)('sharp');
sharp.concurrency(1);
const read=f=>fs.readFileSync(resolve(dir,f),'utf8');
const font=name=>fs.readFileSync(resolve(dir,'../../art/fonts/gowun-'+name+'-normal.woff2')).toString('base64');
const fonts='@font-face{font-family:Batang;font-weight:700;src:url(data:font/woff2;base64,'+font('batang-latin-700')+')}@font-face{font-family:Dodum;src:url(data:font/woff2;base64,'+font('dodum-latin-400')+')}';
const css='<style>'+fonts+read('atlas.css')+'</style>';
const license='<!--\n'+['batang','dodum'].map(q=>read('../../art/fonts/gowun-'+q+'.OFL.txt')).join('\n')+'-->';
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const number=i=>String(i+1).padStart(2,'0');
const file=(l,i,j=l.start)=>i+'-'+j+'-'+l.rooms[j].id+'.jpg';
const icon=mark=>'<svg viewBox="0 0 40 51" width="32" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+mark+'"/></svg>';
const compass=icon('M20 2v47M2 25h36M20 5l4 16 13 4-13 5-4 15-4-15-13-5 13-4zM20 10a15 15 0 1 0 .001 0');
const link=(href,label,cls='',attr='')=>'<a href="'+esc(href)+'"'+(cls?' class="'+cls+'"':'')+' '+attr+'>'+label+'</a>';
const image=(src,alt='',eager=false)=>'<img width="1280" height="760" src="'+esc(src)+'" alt="'+esc(alt)+'" loading="'+(eager?'eager':'lazy')+'">';
const row=(left,right)=>'<div class="heading">'+left+right+'</div>';
const small=s=>'<span class="small">'+s+'</span>';
const button=(href,label)=>link(href,label,'button');
const nav=body=>'<nav>'+body+'</nav>';
const page=(title,header,body,foot,script='')=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#141d2a"><title>Cirrus · '+esc(title)+'</title>'+css+'</head><body id="top"><header>'+header+'</header><main>'+body+'</main><footer>'+foot+link('#top','Back to top')+'</footer>'+script+license+'</body></html>';
const names={
  ivory:['Ivory-Throne','Follow the red carpet past ranks of shields, then cross the tilting lists to the great scales.'],
  foundry:['Foundry-of-Wings','Trace the casting channels, then stand beneath the flight gantry and the suspended wings.'],
  archive:['Archive-of-Names','Follow the red line through the stacks and over the black water to the last blank page.'],
  winter:['Winter-Basilica','Look down through the ice for the ember, then descend to meet it in the broken nave.'],
  garden:['Garden-of-Eclipses','Cross the glasshouse roof and follow the two shadows back underneath the roots.'],
  unsetting:['The-Unsetting','Walk the golden road, cross the bell bridge and look for the first stars.'],
};
const metric=(l,level)=> (l.shape==='round'&&l.w===l.h?l.w+' m diameter':l.w+' × '+l.h+' m')+
  ' · Floor '+(level>0?'+':'')+String(level).replace('-','−')+' m'+(l.clear?' · '+l.clear+' m clear':'');
const ink={entrance:'#90dbff',hidden:'#edacd8',boss:'#ff9588',other:'#efd08f'};

// North stays at the top. Draw the fitted sockets and the complete
// room outlines, including any octagons and clipped landings.
function plan(l,floor){
  const {P,B}=floor,all=P.flatMap(p=>p.outline);
  const min=i=>Math.min(...all.map(p=>p[i])),max=i=>Math.max(...all.map(p=>p[i]));
  const w=max(0)-min(0),h=max(1)-min(1);
  const H=Math.max(w*76/128,h)*1.135,W=H*128/76;
  const X=min(0)+(w-W)/2,Y=min(1)+(h-H)/2;
  const title=esc(l.doc.name)+' · Select a room number';
  const svg=['<svg role="group" aria-label="'+title+'" viewBox="'+[X,Y,W,H].join(' ')+'">'];
  const path=(d,color,width=1)=>'<path fill="none" stroke="'+color+'" stroke-width="'+width+'" d="'+d+'"/>';
  const line=(a,b)=>'M'+a.join(' ')+'L'+b.join(' ');
  for(let i=Math.ceil(X/25);i*25<X+W;i++)svg.push(path(line([i*25,Y],[i*25,Y+H]),'#2a3a4e',H*.0012));
  for(let j=Math.ceil(Y/25);j*25<Y+H;j++)svg.push(path(line([X,j*25],[X+W,j*25]),'#2a3a4e',H*.0012));
  for(const b of B)svg.push(path(line(b.A,b.C),b.way==='secret'?ink.hidden:'#9da6ad',b.w*2));
  const boss=l.doc.items.find(p=>p.type==='boss')?.parent;
  for(const [j,p] of P.entries()){
    const hidden=B.filter(b=>b.a===j||b.b===j).every(b=>b.way==='secret');
    const color=!j?ink.entrance:hidden?ink.hidden:p.id===boss?ink.boss:ink.other;
    const label=number(j)+' '+esc(l.rooms[j].name),r=H*.043;
    const shape='<polygon points="'+p.outline.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' ')+'"/>';
    const badge='<circle class="tag" cx="'+p.x+'" cy="'+p.z+'" r="'+r+'" stroke="'+color+'"/>';
    const text='<text x="'+p.x+'" y="'+(p.z+.35*r)+'" font-size="'+r+'" text-anchor="middle">'+number(j)+'</text>';
    svg.push(link('../?paintings#'+l.hash+'/'+(j+1),'<title>'+label+'</title>'+shape+badge+text,'','aria-label="'+label+'"'));
  }
  svg.push('<g transform="translate('+(X+W*.944)+' '+(Y+.093*H)+') scale('+(H/500)+')"><text x="0" y="-10" text-anchor="middle" font-size="19">N</text><path fill="#ecd293" d="M0 0L-11 33 0 26 11 33Z"/></g></svg>');
  return svg.join('');
}
const legend='<figcaption class="legend">'+[['entrance','Entry'],['hidden','Secret'],['boss','Boss']].map(([k,name])=>'<span style="--dot:'+ink[k]+'">'+name+'</span>').join('')+'25 m grid</figcaption>';

// Keep real photographs of each game camera alongside the geometry.
// The gallery still works with just Rooms and the linked paintings.
const lightbox=`<dialog aria-labelledby="shot-name">
  <div class="row">
    <div class="identity"><span id="shot-stage" class="small"></span><h2 id="shot-name"></h2></div>
    <button class="dismiss" aria-label="Close gallery image">×</button>
  </div>
  <div class="pair">
    <figure>
      <div role="group" aria-label="Camera" class="modes">
        <button data-mode="model" aria-pressed="true">Model</button>
        <button data-mode="explore" aria-pressed="false">Explore</button>
        <button data-mode="play" aria-pressed="false">Play</button>
      </div>
      <a class="picture" aria-label="Full size camera image"><img alt=""></a>
      <figcaption id="shot-size"></figcaption>
    </figure>
    <figure>
      <div class="row"><label for="painting">Painting</label><select id="painting"></select></div>
      <a class="picture" aria-label="Full size painting"><img alt=""></a>
      <figcaption id="paint-name"></figcaption>
    </figure>
  </div>
  <div class="row bar">
    <div class="row"><button id="prior" aria-label="Previous room">‹</button>
    <span id="shot-number" aria-live="polite"></span><button id="after" aria-label="Next room">›</button></div>
    <a class="button">Compare in 3D</a>
  </div>
</dialog>`;

async function gallery(group,folder){
  const {title,mark,id,levels,number:no,hall}=group;
  const thumbs=resolve(folder,'Thumbs'),views=resolve(folder,'Views');
  for(const f of [thumbs,views])fs.mkdirSync(f,{recursive:true});
  const cover=async(src,w,out)=>{
    if(fs.existsSync(out)&&fs.statSync(out).mtimeMs>fs.statSync(src).mtimeMs)return;
    await sharp(src).resize(w).jpeg({quality:85,mozjpeg:true}).toFile(out);
  };
  const contents=[],index=[],photos=[];
  for(const [i,l] of levels.entries()){
    const view='../?paintings#'+l.hash;
    const floor=levelFrom(hall.fitPlan(l.doc)),main=file(l,i);
    const overview='overview-'+i+'.jpg';
    const paintings=levelPaintings(l);
    const art=paintings.map(q=>({src:'../Paintings/'+l.hash+'/'+q.file,label:q.label,name:q.title}));
    if(!fs.existsSync(resolve(folder,'Rooms',overview)))throw Error(overview);
    await cover(resolve(folder,'Rooms',main),366,resolve(thumbs,main));
    if(i===0)await cover(resolve(folder,'Rooms',main),956,resolve(folder,'Cover.jpg'));
    index.push(link('#'+l.hash,image('../Thumbs/'+main,'',i<6)+'<span>'+small('Level '+l.number)+'<h3>'+esc(l.doc.name)+'</h3></span>'));
    const details=l.rooms.length+' rooms · '+floor.B.length+' connections';
    const text='<div>'+small(l.number+' &nbsp; / &nbsp; '+details)+'<h2>'+esc(l.doc.name)+'</h2></div>';
    const map='<div class="map"><figure>'+plan(l,floor)+legend+'</figure><figure>'+link('../Rooms/'+overview,image('../Rooms/'+overview,esc(l.doc.name)+' from above'),'picture')+'<figcaption>Whole route · Select to enlarge</figcaption></figure></div>';
    const rooms=floor.P.map((p,j)=>{
      const q=floor.items.get(p.id),name=esc(l.rooms[j].name);
      const model='../Rooms/'+file(l,i,j);
      const photo={stage:l.number+' · '+l.doc.name,name:l.rooms[j].name,model,art,paint:roomPainting(l,j,paintings),
        room:number(j)+' / '+number(l.rooms.length-1),size:metric(q,p.y),href:view+'/'+(j+1)};
      const player=(key,prefix)=>{
        const src='Player/'+l.hash+'/'+prefix+'-'+p.id+'.jpg';
        if(fs.existsSync(resolve(folder,src)))photo[key]='../'+src;
      };
      player('explore',number(j));
      player('play','play');
      photos.push(photo);
      const picture=link(model,image(model,'Enlarge '+l.rooms[j].name),'picture','aria-haspopup="dialog" data-shot="'+(photos.length-1)+'"');
      const label='<div class="row"><b>'+number(j)+'</b><h3>'+link(view+'/'+(j+1),name+'')+'</h3></div>';
      return '<article>'+picture+label+'<small>'+metric(q,p.y)+'</small></article>';
    });
    const next=i+1<levels.length?link('#'+levels[i+1].hash,'Next · '+esc(levels[i+1].doc.name)+''):link('../../','All realms');
    contents.push('<section class="level" id="'+l.hash+'">'+row(text,button(view,'Compare in 3D'))+map+'<div class="grid">'+rooms.join('')+'</div><div class="end">'+link('#top','All levels')+next+'</div></section>');
  }
  const logo=link('../../',compass+'Cirrus','brand');
  const heading=logo+nav(link('../../','All realms')+button('../?paintings','3D viewer'));
  const intro=row('<div>'+small('Realm '+no+' &nbsp; / &nbsp; Room gallery')+'<h1>'+esc(title)+'</h1><p>Select a room image to see it beside the painting. Open a room number or name to explore in 3D.</p></div>',icon(mark));
  const menu='<div class="chapters">'+index.join('')+'</div>';
  const script=lightbox+'<script>const photos='+JSON.stringify(photos).replaceAll('<','\\u003c')+';\n'+read('gallery.js')+'</script>';
  fs.writeFileSync(resolve(views,'index.html'),page(title+' · Gallery',heading,intro+menu+contents.join(''),'<span>1.8 m scale figure · All dimensions in metres</span>',script));
}

function hub(groups){
  const rooms=groups.flatMap(g=>g.levels.flatMap(l=>l.rooms)).length;
  const sum=groups.length*12+' levels · '+rooms+' rooms';
  const arena=fs.existsSync(resolve(root,'Arenas/index.html'))?link('Arenas/','Boss arenas'):'';
  const header='<div class="brand">'+compass+'Cirrus</div>'+nav('<span class="muted">'+sum+'</span>'+arena);
  const search='<form role="search"><label for="find">Jump to a level</label><input type="search" placeholder="Level, room, boss or realm" id="find" autocomplete="off"></form>';
  const intro=row('<div>'+small('Cirrus &nbsp; / &nbsp; Greyboxes')+'<h1>Realm atlas</h1><p>Compare each room with its paintings, or open the gallery for plans and stills.</p></div>',search);
  const figures=[],matches=[];
  for(const {id,title,levels,mark,number:no} of groups){
    const start=id+'/?paintings#'+levels[0].hash;
    const namestr=esc(title),[slug,desc]=names[id];
    const lead=link(start,image(id+'/Cover.jpg',title+' · Compare in 3D',true),'picture','data-number="Realm '+no+'"');
    const text=link(start,icon(mark)+'<h2>'+namestr+'</h2>','rule row');
    const choose='<div class="go">'+button(start,'Compare in 3D')+link(id+'/Views/','Gallery &amp; plans')+'</div>';
    let downloads='';
    for(const [key,label] of [['Viewer','Offline viewer'],['Models','12 GLB models']]){
      const path=id+'/'+slug+'-'+key+'.zip';
      if(fs.existsSync(resolve(root,path)))downloads+=link(path,label,'','download');
    }
    const tools=downloads?'<details><summary>Downloads</summary>'+nav(downloads)+'</details>':'';
    figures.push('<article>'+lead+text+'<p>'+esc(desc)+'</p>'+choose+tools+'</article>');
    for(const [i,l] of levels.entries()){
      const href=id+'/?paintings#'+l.hash;
      const imageTag=image(id+'/Thumbs/'+file(l,i));
      const boss=l.doc.items.find(p=>p.type==='boss');
      const rooms=l.rooms.map(p=>p.id===boss?.parent&&!p.name.includes(boss.name)?p.name+' · '+boss.name:p.name);
      matches.push(link(href,imageTag+'<span>'+small(namestr+' · '+l.number)+'<h3>'+esc(l.doc.name)+'</h3><span class="muted"></span></span>','','hidden data-rooms="'+esc(JSON.stringify(rooms))+'"'));
    }
  }
  const script='<script>'+read('find-room.js').replaceAll('</script>','<\\/script>')+'</script>';
  const index='<p id="count" aria-live="polite"></p><div class="results" hidden>'+matches.join('')+'</div><div class="covers">'+figures.join('')+'</div>';
  const extra=fs.existsSync(resolve(root,'Cirrus-Realms-Source.zip'))?link('Cirrus-Realms-Source.zip','Source patch','', 'download'):'';
  fs.writeFileSync(resolve(root,'index.html'),page('Realm atlas',header,intro+index,'<span>12 levels per realm · 1.8 m scale figure</span>'+extra,script));
}

if(!ids.length)throw Error('Choose the realms to include');
const groups=[];
for(const id of ids){
  if(!Object.hasOwn(registers,id))throw Error('Unknown realm '+id);
  const drawings=registers[id].map(q=>JSON.parse(read('../../'+q.plan)));
  const group=catalogue(id,drawings,await halls[id]());
  group.number=registers[id][0].plan.slice(6,8);
  if(!process.argv.includes('--index-only'))await gallery(group,resolve(root,id));
  groups.push(group);
}
if(process.argv.includes('--arenas'))writeArenas(groups,{root,page,esc,read,compass,link,nav,file,number});
if(!process.argv.includes('--gallery-only'))hub(groups);
console.log('Realm atlas built for',ids.join(', '));
