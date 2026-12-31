// The full-size images remain ordinary links when scripting is off.
const dialog=document.querySelector('dialog');
const el=key=>dialog.querySelector(key);
const [model,painting]=dialog.querySelectorAll('.picture');
const pick=el('#painting');
const modes=[...dialog.querySelectorAll('[data-mode]')];
let index=0,mode='model';

function photo(link,src,alt){
  link.href=src;
  const img=link.querySelector('img');
  img.alt=alt;
  img.src=src;
}
function art(){
  const {src,name}=photos[index].art[Number(pick.value)];
  photo(painting,src,name);
  el('#paint-name').textContent=name;
}
function camera(){
  const item=photos[index];
  const key=item[mode]?mode:'model';
  for(const b of modes){
    b.hidden=!item[b.dataset.mode];
    b.setAttribute('aria-pressed',String(b.dataset.mode===key));
  }
  photo(model,item[key],item.name+' · '+key);
}
function address(push=false){
  const url=photos[index].href.slice(photos[index].href.indexOf('#'));
  history[push?'pushState':'replaceState']({gallery:true},'',url+(mode==='model'?'':'/'+mode));
}
function show(n,fromLink=false){
  index=(n+photos.length)%photos.length;
  const item=photos[index];
  el('#shot-stage').textContent=item.stage;
  el('#shot-name').textContent=item.name;
  el('#shot-number').textContent='Room '+item.room;
  el('#shot-size').textContent=item.size;
  el('.button').href=item.href;
  pick.replaceChildren(...item.art.map(({label},i)=>new Option(label,i)));
  pick.value=String(item.paint);
  camera();
  art();
  if(!fromLink)address(!dialog.open);
  if(!dialog.open)dialog.showModal();
}
function follow(){
  const [stage,room,choice]=location.hash.split('/');
  const i=photos.findIndex(q=>q.href.endsWith(stage+'/'+room));
  if(i<0){if(dialog.open)dialog.close();return;}
  mode=['explore','play'].includes(choice)?choice:'model';
  const card=document.querySelector('[data-shot="'+i+'"]');
  card.scrollIntoView({block:'center'});
  show(i,true);
}
if(dialog.showModal)for(const a of document.querySelectorAll('[data-shot]')){
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button)return;
    e.preventDefault();
    show(Number(a.dataset.shot));
  });
}
for(const b of modes)b.addEventListener('click',()=>{
  mode=b.dataset.mode;
  camera();
  address();
});
pick.addEventListener('change',art);
el('.dismiss').addEventListener('click',()=>dialog.close());
el('#prior').addEventListener('click',()=>show(index-1));
el('#after').addEventListener('click',()=>show(index+1));
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
});
dialog.addEventListener('keydown',e=>{
  if(e.target===pick||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    show(index+(e.key==='ArrowRight'?1:-1));
  }
});
dialog.addEventListener('close',()=>{
  if(!location.hash.includes('/'))return;
  if(history.state?.gallery)history.back();
  else history.replaceState(null,'',location.hash.split('/')[0]);
});
if(dialog.showModal){
  window.addEventListener('hashchange',follow);
  if(location.hash.includes('/'))follow();
}
