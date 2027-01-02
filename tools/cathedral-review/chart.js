// The twelve-stage chooser also works from the stills without WebGL.
import { $ } from './controls.js';

export function chart(levels,visit,stop,hours=false,collection,seaArt=false){
  const title=collection?.title??(hours?'The Court of Hours':'The Silent Sea');
  document.body.dataset.review=hours?'hours':'sea';
  const environment=hours&&!collection||seaArt;
  if(environment){
    document.querySelector('.identity .eyebrow').textContent='Cirrus · Environment review';
    $('comment').setAttribute('aria-label','Environment feedback');
  }
  document.querySelector('main').setAttribute('aria-label',title+(environment?' environment review':' geometry review'));
  $('model').setAttribute('aria-label',title+'. Drag to orbit and scroll to zoom. Press M for the floor plan.');
  $('status').textContent=hours?'Assembling the dial…':'Charting the shore…';
  document.querySelector('.identity strong').textContent=title;
  document.querySelector('.identity svg').innerHTML=hours?`
    <g stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.45">
      <circle cx="20" cy="25" r="18.5"/><circle cx="20" cy="25" r="14.8"/>
      <path d="M20 1v9m0 30v9M5 25h4m22 0h4M20 10v4m0 22v4M10 12l2 3m16 20 2 3M7 16l3 2m20 14 3 2M7 34l3-2m20-14 3-2M10 38l2-3m16-20 2-3"/>
      <path d="m14 19 6 6 7-11m-7 11-3 5" stroke-width="2"/><circle cx="20" cy="25" r="2" fill="currentColor"/>
    </g>`:`
    <g stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.45">
      <path d="M20 2v36M15 7l10 5H15m-6 8h22M12 20l-5 12 13-4 13 4-5-12M2 34l6 8h24l6-8-18 3z"/>
      <path d="M1 47q5-4 10 0t9 0q5-4 10 0t9 0"/>
      <path d="M19 11 9 16l10 1M21 11l10 5-10 1" fill="currentColor" stroke="none"/>
    </g>`;
  $('levels').innerHTML=`
    <button id="prevLevel" data-icon="prev" title="Previous level (Page Up)" aria-label="Previous level"></button>
    <button id="catalog" aria-haspopup="dialog" aria-label="Choose a level" title="All levels (L)">
      <span id="levelNumber"></span><strong id="levelName"></strong>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <button id="nextLevel" data-icon="next" title="Next level (Page Down)" aria-label="Next level"></button>`;
  $('back').dataset.icon=hours?'skyline':'ship';
  $('back').setAttribute('aria-label',hours?'Distant galleries and towers':'Surrounding fleet and shores');
  $('back').dataset.tip='Surroundings · B';
  $('back').insertAdjacentHTML('afterend',hours?
    '<button id="clock" data-icon="clock" aria-label="Clockwork motion" aria-pressed="true" data-tip="Pause clockwork · T"></button>':
    '<button id="water" data-icon="water" aria-label="Water" aria-pressed="true" data-tip="Water · T"></button>');
  if(seaArt){
    document.body.dataset.seaArt='';
    $('guide').querySelector('.fine').textContent='The dark figure is 1.8 m tall. Walk follows the rises in the salt and the decks of the wrecks. This review has no combat or campaign progress.';
    $('water').insertAdjacentHTML('afterend',
      '<button id="clock" data-icon="motion" aria-label="Sea motion" aria-pressed="true" data-tip="Pause sea motion · K"></button>');
    $('guide').querySelector('dl').insertAdjacentHTML('afterbegin',
      '<dt>Motion</dt><dd>K starts or pauses the waves, clouds and lamps. Measuring or placing a note pauses motion.</dd>');
  }
  $('plan').insertAdjacentHTML('beforebegin',`
    <dialog id="atlas" aria-labelledby="atlasTitle">
      <div class="dialog-top">
        <div><div class="eyebrow">${title} · 12 levels</div><h2 id="atlasTitle">Choose a level</h2></div>
        <button class="icon" data-close data-icon="close" aria-label="Close level list"></button>
      </div>
      <div id="harbours"></div>
    </dialog>`);
  $('guide').querySelector('p').textContent='L opens all 12 levels. Page Up and Page Down change level. Choose room 01 on a plan to start from the entrance.';
  $('guide').querySelector('dl').insertAdjacentHTML('afterbegin',hours?
    '<dt>Clockwork</dt><dd>T pauses or restarts the moving parts. Measuring and placing a note stop the clock.</dd>':
    '<dt>Water</dt><dd>T reveals the keel and footings. Water is 0.34 m below the salt flats. Walk follows the dry route.</dd>');
  $('inspectGuide').textContent='V shows the whole route. G shows the 1 m grid. C cuts 3.8 m above this floor. B hides '+(hours?'the distant galleries and towers.':'distant shores and ships.');
  if(environment){
    // Keep the study cameras available in the chooser on a narrow phone.
    // Only a linked review with matching stills has the comparison slider.
    const wide=id=>seaArt?'<button id="'+id+'Key" type="button">Key view</button>':'';
    const actions=id=>'<button id="'+id+'Detail" type="button">Close-up</button>'+
      (window.roomComparison?'<a id="'+id+'Compare" href="compare/index.html" title="Compare versions of this room">Compare</a>':'');
    $('atlasTitle').parentNode.insertAdjacentHTML('afterend','<div id="reviewActions">'+wide('review')+actions('review')+'</div>');
    $('artClose').insertAdjacentHTML('beforebegin',actions('art'));
    if(seaArt)$('artOptions').insertAdjacentHTML('afterbegin',wide('art'));
  }
  if(window.roomGallery&&!window.roomComparison){
    $('atlasTitle').parentNode.insertAdjacentHTML('afterend','<a class="still-gallery" href="Views/">Room gallery</a>');
  }
  if(collection){
    document.body.dataset.realm=collection.id;
    document.querySelector('.identity svg').innerHTML=
      '<path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" d="'+collection.mark+'"/>';
    $('status').textContent='Building the level…';
    $('back').setAttribute('aria-label','Surrounding architecture');
    $('clock').setAttribute('aria-label','Animate moving parts');
    $('guide').querySelector('dt').textContent='Motion';
    $('guide').querySelector('dd').textContent='T starts or pauses moving parts. Measuring and placing a note pause motion.';
    $('inspectGuide').textContent='V shows the whole route. G shows the 1 m grid. C cuts 3.8 m above this floor. B hides distant scenery.';
    if(window.realmIndex)$('atlasTitle').parentNode.insertAdjacentHTML('afterend','<a class="still-gallery" href="../">All realms</a>');
  }
  let active=0;
  const goto=i=>visit((i+levels.length)%levels.length);
  $('prevLevel').onclick=()=>goto(active-1);
  $('nextLevel').onclick=()=>goto(active+1);
  for(const [i,level] of levels.entries()) {
    const b=document.createElement('button'),title=document.createElement('strong'),number=document.createElement('span');
    const caption=document.createElement('div'),detail=document.createElement('small');
    const src=window.levelCovers?.[i]??window.roomViews?.[i]?.[level.start];
    if(src){
      const img=document.createElement('img');
      img.decoding='async';img.src=src;img.alt='';b.append(img);
    }
    number.textContent=level.number;title.textContent=level.doc.name;
    const boss=hours&&level.doc.items.find(q=>q.type==='boss');
    detail.textContent=level.rooms.length+' rooms  ·  '+(boss?.name??level.rooms[level.start].name);
    caption.append(number,title,detail);b.append(caption);
    b.onclick=()=>{$('atlas').close();goto(i);};
    $('harbours').append(b);
  }
  $('catalog').onclick=()=>{
    stop();$('atlas').showModal();
    $('harbours').children[active].focus({preventScroll:true});
    $('harbours').children[active].scrollIntoView({block:'nearest'});
  };
  return i=>{
    active=i;
    const {doc,number}=levels[i];
    $('levelName').textContent=doc.name;
    $('levelNumber').textContent=number+' / 12';
    $('catalog').setAttribute('aria-label','Choose a level. Currently '+number+' '+doc.name);
    [...$('harbours').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  };
}
