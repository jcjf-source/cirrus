// A camera choice follows the reader across all 30 arenas. A direct
// URL works even when the current gallery has no native camera stills.
const picker=document.querySelector('#arena');
const stops=Array.from(document.querySelectorAll('[data-stop]'));
let camera='Model',current;
function photo(key){
  const buttons=Array.from(current.querySelectorAll('[data-camera]'));
  const use=buttons.find(b=>b.dataset.camera===key)??buttons[0];
  if(!use)return;
  for(const button of buttons)button.setAttribute('aria-pressed',String(button===use));
  current.querySelector('img').src=use.dataset.file;
}
function select(){
  if(current)current.hidden=true;
  current=stops.find(s=>s.dataset.stop===location.hash.slice(1))??stops[0];
  current.hidden=false;
  picker.value=current.dataset.stop;
  document.title='Cirrus · '+current.querySelector('h1').textContent+' · Boss arenas';
  document.querySelector('#ordinal').textContent=picker.selectedIndex+1;
  photo(camera);
}
function step(d){
  const i=(picker.selectedIndex+d+stops.length)%stops.length;
  location.hash=stops[i].dataset.stop;
}
picker.onchange=()=>{location.hash=picker.value;};
for(const el of document.querySelectorAll('[data-step]'))el.onclick=()=>step(+el.dataset.step);
for(const el of document.querySelectorAll('[data-camera]'))el.onclick=()=>photo(camera=el.dataset.camera);
addEventListener('hashchange',select);
addEventListener('keydown',e=>{
  if(e.target===picker||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
  }
});
select();
