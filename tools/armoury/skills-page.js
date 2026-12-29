const plans=Object.create(null), starNear=k=>atlas.near[k] || [];
let TALENTS,skyPoints=[],skyLines=[],skyZoom=false;
function plan(p=lookup(id)){
 if(!plans[p.path]){
  const settings=p.pair[0].setup.build;
  plans[p.path]={bar:[...settings.bar],mods:{...settings.mods},socket:null,stars:null,choice:atlas.paths[p.path].route.find(k=>atlas.books[p.job].nodes[k].crown),past:[],future:[]};
 }
 return plans[p.path];
}
function planSummary(p){
 const h=plan(p),base=p.pair[0].setup.build.mods;
 const n=Object.keys(h.mods).length;
 const custom=atlas.order.some((s,i)=>h.bar[i]!==s||base[s]!==h.mods[s]);
 return (h.stars==null?'Suggested route':'Custom route · '+h.stars.length+' planned')+' / '+(custom?(n?n+' form'+(n===1?'':'s'):'Original skills')+(h.bar.some((s,i)=>atlas.order[i]!==s)?' · Reordered':''):'Path kit');
}
function starPage(p){
 const h=plan(p);
 TALENTS=atlas.books[p.job].nodes;skyPoints=[];skyLines=[];
 const route=atlas.paths[id].route;
 const entries=Object.keys(TALENTS).filter(k=>k!=='root'&&!route.includes(k)).sort((a,b)=>TALENTS[a].name.localeCompare(TALENTS[b].name));
 const menu=opt('root',TALENTS.root.name+' · Free centre',h.choice)+
 '<optgroup label="Suggested route">'+route.map((k,i)=>opt(k,(i+1)+' · '+TALENTS[k].name,h.choice)).join('')+'</optgroup>'+
 '<optgroup label="Other stars">'+entries.map(k=>opt(k,TALENTS[k].name,h.choice)).join('')+'</optgroup>';
 return `<div class="path-head"><div><h2>Plan your ${p.name}</h2><p>${p.opening}</p></div>
 <div class="controls"><button data-save="editor">Save file</button><button data-page="sandbox" class="main">Gear &amp; encounter →</button></div></div>
 <div id="star-stats" class="quick-stats" hidden></div><div class="atlas-grid">
 <div class="reading-col"><section class="pane sky-pane" aria-label="Star chart">
 <div class="sky-title"><div><span class="kicker" id="level-tag"></span><h3 id="plan-count"></h3></div>
 <div class="tabs">${[8,40,200].map(n=>btn('at',n,'Lv '+n,buildLevel)).join('')}</div></div>
 <div class="scale"><label for="preview-level" id="reading">Lv ${buildLevel}</label><input type="range" min="1" max="200" step="1" id="preview-level" value="${buildLevel}" aria-label="Hero level"></div>
 <div class="sky-wrap"><svg id="skymap" viewBox="-101 -101 342 342" tabindex="0" aria-label="${classes[p.job]} star chart. Use arrow keys to inspect a star, or use the list below." aria-describedby="starnote"></svg>
 <button data-sky="zoom" class="magnify" aria-pressed="${skyZoom}">${skyZoom?'Fit':'Zoom'}</button>
 <span id="balance"></span></div>
 <div id="marks" class="crown-row" aria-label="Jump to a crown">${Object.keys(TALENTS).filter(k=>TALENTS[k].crown).map(k=>`<button data-crown="${k}" title="${safe(TALENTS[k].name)}" aria-label="Inspect ${safe(TALENTS[k].name)}"><img src="${TALENTS[k].art}" alt=""></button>`).join('')}</div>
 <div class="star-pick"><button data-sky="back" aria-label="Previous star">←</button><select id="star-pick" aria-label="Inspect a star">${menu}</select><button data-sky="next" aria-label="Next star">→</button></div>
 <div class="star-copy" id="starnote" aria-live="polite"></div>
 <div class="edit-chart"><button class="main" data-sky="apply"></button><button data-sky="undo">Undo</button><button data-sky="redo">Redo</button></div>
 <div class="edit-chart"><button data-sky="suggested">Suggested route</button><button data-sky="clear">Clear chart</button></div>
 <p class="tiny">Select a star to preview a route or refund. Gold marks your stars. Green shows the proposed route and coral shows what you would lose. Use arrow keys on the chart to move between stars.</p>
 </section>
 <section class="pane setting" id="fit-socket" aria-label="Fragment socket"></section></div>
 <div class="reading-col">
 <section class="pane skill-pane"><div class="sky-title"><div><span class="kicker">${classes[p.job]} · ${p.name}</span><h3>Action bar</h3></div>
 <div class="tabs"><button data-kit="path">Path kit</button><button data-kit="base">Originals</button><button data-kit="order">Reset order</button></div></div>
 <p class="tiny">Choose a form or move a skill to swap two positions. Keys show the default controls. Right-click uses the second position.</p>
 <div id="newskills"></div></section>
 <section class="pane growth"><div class="sky-title"><h3>Path talents</h3><span class="kicker" id="active-count"></span></div><div id="growth"></div></section></div>
 </div>
 <div class="band"><p><b>${p.pair[outfit].name} · <span id="plan-summary"></span></b><br>Save file includes these choices and your Sandbox settings. Load it with Open file in the game. Set book examples and lessons keep their original builds.</p><button data-page="sandbox">Review in Sandbox →</button></div>`;
}
function skillList(){
 const p=lookup(id),h=plan(p),school=atlas.books[p.job].skills;
 const useDefault=p.pair[0].setup.build.mods;
 const pressed=(action,on)=>document.querySelector('[data-kit="'+action+'"]').setAttribute('aria-pressed',on);
 pressed('path',atlas.order.every(s=>useDefault[s]===h.mods[s]));
 pressed('base',!Object.keys(h.mods).length);
 document.querySelector('[data-kit="order"]').disabled=h.bar.every((s,i)=>s===atlas.order[i]);
 by('newskills').innerHTML=h.bar.map((slot,i)=>{
  const s=school[slot],form=s.forms.find(m=>m.id===(h.mods[slot]||'')),locked=s.level>buildLevel;
  const use=locked?'Unlocks at level '+s.level:form.tech?'Technique':form.id?'Modifier':'Base skill';
  return `<div class="draft-skill${locked?' locked':''}">
  <img alt="" src="${form.icon}"><div class="draft-info"><div class="skill-title"><b>${s.name}</b> <small>${use}</small></div>
  <div class="swap"><select id="pos-${slot}" data-pos="${slot}" aria-label="Position of ${s.name}">${atlas.keys.map((key,j)=>opt(j,(j+1)+' · '+key,i)).join('')}</select>
  <select id="form-${slot}" aria-label="Form of ${s.name}" data-form="${slot}">${s.forms.map(m=>opt(m.id,m.name+(m.tech?' ✦':''),form.id)).join('')}</select></div></div>
  <div class="skill-story"><p>${form.text}</p>${form.tip||form.id?`<details><summary>${form.tech?'Technique tip &amp; original skill':'Original skill'}</summary>${form.tip?'<p><b>'+form.tip+'</b></p>':''}<p>${s.text}</p></details>`:''}</div></div>`;
 }).join('');
 socketPane(p);by('plan-summary').textContent=planSummary(p)+fragmentSummary(p);updateStats();
}
function drawSky(){
 let svg='<defs><radialGradient id="ember"><stop stop-color="#ffd77a" stop-opacity=".62"/><stop offset="1" stop-color="#ffa83d" stop-opacity="0"/></radialGradient></defs>';
 for(const r of [41,80,102,145,160])svg+='<circle class="orbit" cx="70" cy="70" r="'+r+'"/>';
 svg+=atlas.links.map(([a,b])=>{
  const x=TALENTS[a],y=TALENTS[b];
  return `<line x1="${x.x}" y1="${x.y}" x2="${y.x}" y2="${y.y}"/>`;
 }).join('');
 svg+=Object.entries(TALENTS).map(([k,n])=>{
  const r=n.crown||k==='root'?5:n.key?3.5:n.kind==='Bright star'?2.7:1.7;
  return `<g data-star="${k}" class="${r>2.8?'focus-star':''}" transform="translate(${n.x} ${n.y})"><title>${safe(n.name)}</title><circle class="bloom" fill="url(#ember)" r="${r+4}"/><circle class="dot" r="${r}"/><circle class="hot" r="${Math.max(r+1,4.3)}"/></g>`;
 }).join('');
 by('skymap').innerHTML=svg;
 skyPoints=[...by('skymap').querySelectorAll('[data-star]')];
 skyLines=[...by('skymap').querySelectorAll('line')];
}
function proposed(){
 const h=plan(),route=atlas.paths[id].route,all=h.stars??route,active=all.slice(0,buildLevel);
 const lit=Object.fromEntries(['root',...active].map(k=>[k,1])),k=h.choice,refund=!!lit[k];
 const steps=refund?starRefund(lit,k):starPath(lit,k);
 const after=refund?purchaseOrder(Object.fromEntries(active.filter(v=>!steps.includes(v)).map(key=>[key,1]))):[...active,...steps];
 return {active,lit,k,refund,steps,after,ok:steps.length>0&&after.length<=buildLevel};
}
function illuminate(){
 const p=lookup(id),h=plan(p),{active,lit,k,steps,refund,after,ok}=proposed();
 const n=TALENTS[k],route=atlas.paths[id].route,idx=route.indexOf(k),spent=active.length,remaining=buildLevel-spent;
 const proposedSet=new Set(steps);
 const focus=by('skymap');
 focus.setAttribute('viewBox',skyZoom?[n.x-67,n.y-67,134,134].join(' '):'-101 -101 342 342');
 const zoom=document.querySelector('[data-sky="zoom"]');
 zoom.textContent=skyZoom?'Fit':'Zoom';zoom.setAttribute('aria-pressed',skyZoom);
 focus.classList.toggle('refund',refund);
 skyLines.forEach((line,i)=>{
  const [a,b]=atlas.links[i];
  const cross=proposedSet.has(a)&&!!(proposedSet.has(b)||lit[b])||proposedSet.has(b)&&!!lit[a];
  line.setAttribute('class',cross?'proposal':lit[a]&&lit[b]?'spent':'');
 });
 for(const g of skyPoints){
  const name=g.dataset.star;
  g.classList.toggle('spent',!!lit[name]);g.classList.toggle('proposal',proposedSet.has(name));g.classList.toggle('aimed',name===k);
 }
 const free=k==='root';
 by('star-pick').value=k;
 by('level-tag').textContent=(buildLevel>40?'Sandbox':'Campaign range')+' · '+(h.stars?'Custom':'Suggested');
 by('plan-count').textContent=spent+' of 312 stars';
 by('balance').textContent=remaining+' unspent';
 by('reading').textContent='Lv '+buildLevel;
 by('preview-level').value=buildLevel;
 for(const button of document.querySelectorAll('[data-at]'))button.setAttribute('aria-pressed',+button.dataset.at===buildLevel);
 for(const button of document.querySelectorAll('[data-crown]')){
  button.classList.toggle('collected',!!lit[button.dataset.crown]);button.setAttribute('aria-pressed',button.dataset.crown===k);
 }
 const where=free?'Free centre':(lit[k]?'Charted':'Uncharted')+(idx>=0?' · Suggested #'+(idx+1):' · Alternative');
 const ahead=h.stars&&h.stars.length>buildLevel?h.stars.length-buildLevel:0;
 const warn=steps.filter(s=>TALENTS[s].key&&s!==k);
 const cost=refund?'Refund '+steps.length:ok?'Spend '+steps.length:'Need '+Math.max(0,after.length-buildLevel)+' more';
 by('starnote').innerHTML=`<small>${[n.arm,n.kind,where].filter(Boolean).join(' · ')}</small><p>${n.text}</p>${steps.length>1?'<small>'+(refund?'Also removes ':'Via ')+steps.filter(s=>s!==k).slice(0,3).map(s=>TALENTS[s].name).join(' · ')+(steps.length>4?' and '+(steps.length-4)+' more':'')+'</small>':''}${!refund&&warn.length?'<small class="alert">Includes a trade-off at '+warn.map(s=>TALENTS[s].name).join(', ')+'.</small>':''}${ahead?'<small class="alert">Editing this level replaces '+ahead+' later star'+(ahead===1?'':'s')+'. Undo restores them.</small>':''}`;
 const action=name=>document.querySelector('[data-sky="'+name+'"]');
 action('apply').textContent=free?'Free centre':cost;action('apply').disabled=!ok;
 action('undo').disabled=!h.past.length;action('redo').disabled=!h.future.length;
 action('suggested').setAttribute('aria-pressed',h.stars==null);
 action('clear').disabled=h.stars?.length===0;
 const lev=atlas.levels,unlocked=lev.filter(n=>spent>=n).length;
 by('active-count').textContent=unlocked+' / '+lev.length+' active';
 by('growth').innerHTML=atlas.paths[id].talents.map(([title,body],i)=>`<details class="${i<unlocked?'unlocked':'upcoming'}" ${i===unlocked-1?'open':''}><summary><span>${lev[i]||'✦'}</span> ${title} <small>${!i?'Innate':i<unlocked?'Active':(lev[i]-spent)+' to go'}</small></summary><p>${body}</p></details>`).join('');
 by('plan-summary').textContent=planSummary(p);updateStats();
}
function paintSky(){
 drawSky();skillList();illuminate();
}
function editHistory(h,stars){
 if(stars===h.stars)return;
 h.past.push(h.stars);if(h.past.length>64)h.past.shift();
 h.future=[];h.stars=stars;
}
document.addEventListener('click',e=>{
 if(page!=='stars')return;
 const control=e.target.closest('[data-sky],[data-star],[data-at],[data-crown],[data-kit]');
 if(!control)return;
 const d=control.dataset,h=plan();
 if(d.kit){
  if(d.kit==='order')h.bar=[...atlas.order];
  if(d.kit==='path')h.mods={...lookup(id).pair[0].setup.build.mods};
  if(d.kit==='base')h.mods={};
  skillList();return;
 }
 if(d.at){buildLevel=+d.at;skillList()}
 if(d.star||d.crown)h.choice=d.star||d.crown;
 if(d.sky==='zoom')skyZoom=!skyZoom;
 if(d.sky==='next'||d.sky==='back'){
  const s=by('star-pick');
  s.selectedIndex=(s.selectedIndex+(d.sky==='next'?1:-1)+s.length)%s.length;
  h.choice=s.value;
 }
 if(d.sky==='apply'){
  const {after,ok}=proposed();if(ok)editHistory(h,after);
 }
 if(d.sky==='clear')editHistory(h,[]);
 if(d.sky==='suggested')editHistory(h,null);
 if(d.sky==='undo'&&h.past.length){h.future.push(h.stars);h.stars=h.past.pop()}
 if(d.sky==='redo'&&h.future.length){h.past.push(h.stars);h.stars=h.future.pop()}
 illuminate();
});
document.addEventListener('keydown',e=>{
 if(page!=='stars'||e.target.id!=='skymap')return;
 const dir={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(!dir)return;
 e.preventDefault();const h=plan();h.choice=starStep(h.choice,...dir);illuminate();
});
document.addEventListener('input',e=>{
 if(page!=='stars'||e.target.id!=='preview-level')return;
 const locked=Math.min(buildLevel,5);
 buildLevel=+e.target.value;
 if(locked!==Math.min(buildLevel,5))skillList();
 illuminate();
});
document.addEventListener('change',e=>{
 if(page!=='stars')return;
 const el=e.target,h=plan(),{pos,form}=el.dataset;
 if(el.closest('#fit-socket')){changeSocket(el);return}
 if(el.id==='star-pick'){h.choice=el.value;illuminate();return}
 if(form||pos){
  if(form){if(el.value)h.mods[form]=el.value;else delete h.mods[form]}
  if(pos){
   const a=h.bar.indexOf(pos),b=+el.value;
   [h.bar[a],h.bar[b]]=[h.bar[b],h.bar[a]];
  }
  skillList();by(el.id).focus({preventScroll:true});
 }
});
function fragmentSummary(p){
 const stone=plan(p).socket;
 if(!stone)return '';
 return ' / '+atlas.books[p.job].gems.find(g=>g.id===stone.id).name+(stone.eclipse?' · Eclipse':' · Light');
}
function socketPane(p){
 const h=plan(p),book=atlas.books[p.job],g=h.socket,stone=book.gems.find(o=>o.id===g?.id);
 const active=g&&book.skills[g.skill].level<=buildLevel;
 const compatible=stone?h.bar.filter(k=>stone.slots.includes(k)):[];
 const skillName=k=>{
  const base=book.skills[k],form=base.forms.find(m=>m.id===h.mods[k]);
  return atlas.keys[h.bar.indexOf(k)]+' · '+(form?.tech?form.name:base.name);
 };
 by('fit-socket').innerHTML=`<div class="sky-title"><h3>Fragment socket</h3><span class="kicker">${!stone?'Empty':active?'Active':'Lv '+book.skills[g.skill].level}</span></div>
 <div class="inputs">${select('jewel','Fragment',opt('','No fragment',g?.id||'')+book.gems.map(gem=>opt(gem.id,gem.name,g?.id)).join(''),!stone)}
 ${stone?select('side','Face',opt('0','Light',String(+g.eclipse))+opt('1','Eclipse',String(+g.eclipse)))+select('binding','Bind to',compatible.map(k=>opt(k,skillName(k),g.skill)).join(''),true):''}</div>
 ${stone?`<p>${active?'':'Unlocks at level '+book.skills[g.skill].level+'. '}${stone[g.eclipse?'dark':'light']}</p><p class="tiny">${stone.source}</p>`:'<p class="tiny">Bind a fragment to one compatible skill. Choose Light or Eclipse to change its effect. The fragment follows the skill when you swap positions.</p>'}`;
}
function changeSocket(el){
 const p=lookup(id),h=plan(p),stone=atlas.books[p.job].gems.find(g=>g.id===el.value);
 if(el.id==='jewel'){
  const fit=stone&&h.bar.filter(k=>stone.slots.includes(k));
  h.socket=stone?{id:stone.id,skill:fit.includes(h.socket?.skill)?h.socket.skill:fit[0],eclipse:false}:null;
 }else if(el.id==='side'&&h.socket)h.socket.eclipse=el.value==='1';
 else if(el.id==='binding'&&h.socket)h.socket.skill=el.value;
 socketPane(p);by(el.id)?.focus({preventScroll:true});updateStats();
}
