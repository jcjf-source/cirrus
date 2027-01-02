import { $, two } from './controls.js';
import { levelPaintings, realmPaintings, roomPainting } from './references.js';
import { divider, magnifier } from './art-gestures.js';

// No image links are needed for the public game or a geometry-only export.
// In a source checkout the paintings live beside the plans, outside Git.
export function paintings(levels,visit,stop,realmName='The Court of Hours'){
  const button=$('paint'),panel=$('paintings'),large=$('artLarge');
  const bundled=window.reviewArt;
  const direct=!bundled&&document.querySelector('script[src="viewer.js"]');
  if(!bundled&&!direct)return {locate(){}};
  const data=items=>items.flatMap(item=>{
    const path='../../'+item.src;
    const files=direct?[path,path]:bundled[item.src];
    return files?[{...item,full:files[0],thumb:files[1]}]:[];
  });
  const byLevel=levels.map(l=>data(levelPaintings(l)));
  let common=data(realmPaintings(levels[0]));
  if(realmName!=='The Court of Hours')$('realmArt').textContent='Realm';
  let level=-1,room=-1,selected=0,study=0,realm=false,follow=true;
  let current,enabled=false,fromChip=false;
  const items=()=>realm?common:byLevel[level];
  const index=()=>realm?study:selected;
  const step=n=>choose((index()+n+items().length)%items().length);
  const img=new Image();
  img.id='painting';img.draggable=false;img.decoding='async';
  const reset=magnifier(img,step);
  divider();

  function links(){
    const active=items()[index()],nav=$('artRooms');
    $('artMatches').hidden=realm||!active?.linked.length;
    nav.replaceChildren();
    if(realm)return;
    for(const j of active.linked){
      const b=document.createElement('button'),tag=document.createElement('span');
      tag.textContent=two(j+1);
      b.append(tag,levels[level].rooms[j].name);
      b.setAttribute('aria-current',j===room?'location':'false');
      b.onclick=()=>{
        // Keep the chosen study even if it is this room's second reference.
        fromChip=true;
        try{visit(level,j);}finally{fromChip=false;}
        $('model').focus({preventScroll:true});
      };
      nav.append(b);
    }
  }
  function strip(){
    $('artScope').hidden=!common.length;
    $('levelArt').setAttribute('aria-pressed',!realm);
    $('realmArt').setAttribute('aria-pressed',realm);
    $('artFollow').hidden=realm;
    $('artFollow').setAttribute('aria-checked',follow);
    const list=$('artStrip');
    list.replaceChildren();
    for(const [i,art] of items().entries()){
      const b=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');
      img.alt='';img.decoding='async';img.src=art.thumb;
      b.setAttribute('aria-label',art.label+' · '+art.title);
      b.title=art.title;
      caption.textContent=art.label;
      b.append(img,caption);
      b.onclick=()=>choose(i);
      list.append(b);
    }
  }
  function choose(i){
    if(realm)study=i;else selected=i;
    const art=items()[i],status=$('artStatus');
    if(!art)return;
    if(art!==current){
      current=art;
      if(!img.isConnected)$('artFrame').prepend(img);
      reset();
      // Display the embedded preview immediately while the full-size
      // painting loads, including on a slow connection.
      const frame=$('artFrame');
      frame.style.backgroundImage=art.thumb!==art.full?'url("'+art.thumb+'")':'';
      img.style.visibility='hidden';
      const subject=realm?realmName:levels[level].doc.name;
      img.alt=subject+' · '+(subject===art.title?art.label:art.title);
      status.textContent='Loading painting…';status.hidden=art.thumb!==art.full;
      img.onload=()=>{status.hidden=true;img.style.visibility='';frame.style.backgroundImage='';};
      img.onerror=()=>{
        current=null;status.hidden=false;
        status.textContent='Painting unavailable. Select it again to retry.';
      };
      img.src=art.full;
    }
    $('artTitle').textContent=art.title;
    $('artNumber').textContent=two(i+1)+' / '+two(items().length);
    [...$('artStrip').children].forEach((b,j)=>{
      b.setAttribute('aria-pressed',i===j);
      const entry=items()[j],linked=entry.linked.includes(room);
      b.classList.toggle('linked',linked);
      b.title=entry.title+(linked?' · Linked to this room':'');
    });
    links();
  }
  function sync(){
    $('artLevel').textContent=realm?realmName:levels[level].number+' · '+levels[level].doc.name;
    strip();choose(index());
  }
  function locate(i,j,keyView=false){
    const changed=level!==i,moved=changed||room!==j;
    level=i;room=j;
    const showKey=keyView&&follow&&!realm&&selected!==0;
    if(keyView&&follow)selected=0;
    else if(moved&&follow&&!fromChip)selected=roomPainting(levels[i],j,byLevel[i]);
    if(!byLevel[i][selected])selected=0;
    if(!enabled||panel.hidden||(!moved&&!showKey))return;
    if(changed&&!realm)sync();else if(!realm)choose(selected);
  }

  function expand(){
    if(large.open){large.close();return;}
    stop();large.append($('artBoard'));
    $('artExpand').setAttribute('aria-label','Restore split view');
    $('artExpand').title='Restore split view (Escape)';
    large.showModal();$('artFrame').focus({preventScroll:true});
  }
  large.onclose=()=>{
    $('artSlot').append($('artBoard'));
    $('artExpand').setAttribute('aria-label','Enlarge painting');
    $('artExpand').title='Enlarge painting';
    if(!panel.hidden)$('artExpand').focus({preventScroll:true});
  };
  $('artExpand').onclick=expand;
  $('artPrev').onclick=()=>step(-1);
  $('artNext').onclick=()=>step(1);
  $('artFollow').onclick=()=>{
    follow=!follow;
    $('artFollow').setAttribute('aria-checked',follow);
    if(follow)choose(roomPainting(levels[level],room,items()));
  };
  $('levelArt').onclick=()=>{realm=false;sync();};
  $('realmArt').onclick=()=>{realm=true;sync();};

  function show(on,focus=true){
    if(!enabled)return;
    if(large.open)large.close();
    stop();
    panel.hidden=$('splitter').hidden=!on;
    button.setAttribute('aria-expanded',on);
    button.hidden=on;
    if(on)sync();
    if(focus)(on?$('artClose'):button).focus({preventScroll:true});
    try{
      const url=new URL(location.href);
      if(on)url.searchParams.set('paintings','');else url.searchParams.delete('paintings');
      history.replaceState(null,'',url);
    }catch{ /* File URLs may not support changing the query string. */ }
  }
  const close=()=>show(false);
  button.onclick=()=>show(true);
  $('artClose').onclick=close;
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||!enabled||document.querySelector('dialog[open]:not(#artLarge)'))return;
    if(e.code==='KeyP'&&!e.repeat)show(panel.hidden);
    else if(!panel.hidden&&(e.code==='Comma'||large.open&&e.code==='ArrowLeft'))step(-1);
    else if(!panel.hidden&&(e.code==='Period'||large.open&&e.code==='ArrowRight'))step(1);
    else return;
    e.preventDefault();
  });
  function enable(){
    enabled=true;button.hidden=false;
    $('guide').querySelector('dl').insertAdjacentHTML('afterbegin',
      '<dt>Paintings</dt><dd>P opens the references. A gold dot marks paintings linked to this room. Use comma and period to browse. Turn off Follow room to hold a painting. Drag the divider to resize. Scroll or pinch to zoom, then drag to pan.</dd>');
    if(new URLSearchParams(location.search).has('paintings'))show(true,false);
  }
  // Probe only the local source page. Portable builds know which files
  // they contain and do not request a painting until the panel is open.
  if(direct){
    const probe=new Image();
    probe.onload=enable;
    probe.src=byLevel[0][0].thumb;
    if(common.length){
      const first=new Image();
      first.onerror=()=>{common=[];realm=false;if(!panel.hidden)sync();};
      first.src=common[0].thumb;
    }
  }else if(byLevel.every(group=>group.length))queueMicrotask(enable);
  return {locate,close};
}
