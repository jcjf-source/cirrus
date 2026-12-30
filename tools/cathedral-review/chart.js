// Sea-specific controls live outside the navigation and inspection code
// shared with the cathedral. The chooser works in still mode as well.
import { $ } from './controls.js';

export function chart(levels,visit,stop){
  document.body.dataset.review='sea';
  document.querySelector('main').setAttribute('aria-label','The Silent Sea geometry review');
  $('model').setAttribute('aria-label','3D shoreline. Drag to orbit and scroll to zoom. Press M for the floor plan.');
  $('status').textContent='Charting the shore…';
  document.querySelector('.identity strong').textContent='The Silent Sea';
  document.querySelector('.identity svg').innerHTML=`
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
  $('back').dataset.icon='ship';
  $('back').setAttribute('aria-label','Surrounding fleet and shores');
  $('back').dataset.tip='Surroundings · B';
  $('back').insertAdjacentHTML('afterend','<button id="water" data-icon="water" aria-label="Water" aria-pressed="true" data-tip="Water · T"></button>');
  $('plan').insertAdjacentHTML('beforebegin',`
    <dialog id="atlas" aria-labelledby="atlasTitle">
      <div class="dialog-top">
        <div><div class="eyebrow">The Silent Sea · 12 levels</div><h2 id="atlasTitle">Choose a level</h2></div>
        <button class="icon" data-close data-icon="close" aria-label="Close level list"></button>
      </div>
      <div id="harbours"></div>
    </dialog>`);
  $('guide').querySelector('p').textContent='L opens all 12 levels. Page Up and Page Down change level. Choose room 01 on a plan to start from the entrance.';
  $('guide').querySelector('dl').insertAdjacentHTML('afterbegin',
    '<dt>Water</dt><dd>T reveals the keel and footings. Water is 0.34 m below the salt flats. Walk follows the dry route.</dd>');
  $('inspectGuide').textContent='V shows the whole route. G shows the 1 m grid. C cuts 3.8 m above this floor. B hides distant shores and ships.';
  if(window.roomGallery){
    $('atlasTitle').parentNode.insertAdjacentHTML('afterend','<a class="still-gallery" href="Views/">Room gallery</a>');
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
    detail.textContent=level.rooms.length+' rooms  ·  '+level.rooms[level.start].name;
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
