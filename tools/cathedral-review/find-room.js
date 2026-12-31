// Inline in the private index. Keep the normal realm links usable with
// scripting disabled, and keep every result a real link for new tabs.
const box=document.getElementById('find'),list=document.querySelector('.results');
const covers=document.querySelector('.covers'),feedback=document.getElementById('count');
const normal=s=>s.normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const all=[...list.children].map(a=>({
  a,url:a.getAttribute('href'),level:normal(a.textContent),
  rooms:JSON.parse(a.dataset.rooms),hint:a.querySelector('.muted'),
}));
function findRoom(){
  const q=normal(box.value);
  covers.hidden=!!q;
  list.hidden=!q;
  let shown=0;
  for(const {a,url,level,rooms,hint} of all){
    const terms=q.split(' ').filter(t=>!level.includes(t));
    const j=terms.length?rooms.findIndex(name=>terms.every(t=>normal(name).includes(t))):-1;
    a.hidden=terms.length>0&&j===-1;
    a.setAttribute('href',url+(j<0?'':'/'+(j+1)));
    hint.textContent=j<0?'':rooms[j];
    if(!a.hidden)shown++;
  }
  feedback.textContent=!q?'':shown?shown+(shown===1?' match':' matches'):'No matching rooms or levels. Try a shorter name.';
}
box.addEventListener('input',findRoom);
box.form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!list.hidden)list.querySelector('a:not([hidden])')?.click();
});
window.addEventListener('pageshow',findRoom);
