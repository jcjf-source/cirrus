let ruleset=null,gearSlot='sword',expanded=false;
const cabinets=new Map();
function loadGameRules(engine){
 ruleset=engine;
 if(page==='sandbox')showForge();
 if(page==='stars')updateStats();
}
function cabinetKey(){
 const s=lookup(id).pair[outfit];
 return s.id+(mixes[s.id]?'+3':'');
}
function rememberPieces(build){
 cabinets.set(cabinetKey(),{recipes:structuredClone(build.recipes),il,quality});
}
function applyPieces(build){
 const edited=cabinets.get(cabinetKey());
 if(!edited)return;
 build.recipes=structuredClone(edited.recipes);
 if(edited.il===il&&edited.quality===quality)return;
 for(const [slot,item] of Object.entries(build.recipes)){
  const next=edited.quality===quality?item:ruleset.labRoll(item,quality);
  if(edited.il!==il)next.il=il;
  build.recipes[slot]=ruleset.labSlot(build,slot,next).recipe;
 }
}
function syncGear(field){
 if(!ruleset||!cabinets.has(cabinetKey()))return;
 const {build}=recipe();
 for(const [slot,item] of Object.entries(build.recipes)){
  const next=field==='il'?{...item,il}:ruleset.labRoll(item,quality);
  build.recipes[slot]=ruleset.labSlot(build,slot,next).recipe;
 }
 rememberPieces(build);
}
function sheetReadout(s){
 const pct=n=>Number((100*n).toFixed(1))+'%';
 const rows=[['Sheet DPS',fmt(s.dps)],['Life',fmt(s.life)],['Armour',fmt(s.armour)],[s.perfect?'Weapon crit':'Crit',pct(s.crit)],['Attack speed',pct(s.aspd)],['Cooldown cut',pct(s.cdr)]];
 return rows.map(([label,value])=>{
  const short=value.length>8?new Intl.NumberFormat('en-GB',{notation:'compact',maximumSignificantDigits:3}).format(Number(value.replaceAll(',',''))):'';
  return `<div><small>${label}</small><b${short?' data-compact="'+short+'" title="'+value+'" aria-label="'+value+'"':''}><span>${value}</span></b></div>`;
 }).join('')+(s.perfect?' <small class="special-crit">'+TALENTSforBuild().pK.name+' · Skill crit '+pct(s.skillcrit)+'</small>':'');
}
const TALENTSforBuild=()=>atlas.books[lookup(id).job].nodes;
function updateStats(){
 if(!ruleset)return;
 const box=by('star-stats')||by('bench-stats');
 if(!box)return;
 const trial=recipe();
 box.innerHTML=sheetReadout(ruleset.labSheet(trial.build).stats);
 box.hidden=false;
 if(by('launch'))by('launch').href=link(trial);
 const current=by('plan-summary');
 if(current)current.textContent=planSummary(lookup(id))+fragmentSummary(lookup(id))+(cabinets.has(cabinetKey())?' / Edited gear':'');
}
function outfitSummary(build){
 const sets=ruleset.itemsFor(build).SETS,items=Object.values(build.recipes);
 return sets.map(s=>({s,n:items.filter(it=>it.key==='set:'+s.id).length})).filter(c=>c.n>0).sort((a,b)=>b.n-a.n).map(({s,n})=>{
  const dormant=s.path&&s.path!==id;
  return `<span class="${dormant?'dim':''}">${n}/${s.pieces.length} · ${s.name}${dormant?' · Dormant':''}</span>`;
 }).join('')||'<span>No set pieces equipped</span>';
}
function rollStatus(build){
 const choice=by('quality');if(!choice)return;
 const values=Object.values(build.recipes).flatMap(r=>Object.values(r.rolls));
 const common=[0,50,100].find(n=>values.length&&values.every(v=>v===n));
 choice.querySelector('[value=custom]')?.remove();
 if(common==null){
  const extra=document.createElement('option');extra.disabled=true;extra.value='custom';extra.textContent='Custom';
  choice.prepend(extra);choice.value='custom';
 }else choice.value=common;
}
function showForge(focus){
 const box=by('workbench');if(!ruleset||!box)return;
 const {build}=recipe(),sheet=ruleset.labSheet(build);
 rollStatus(build);
 const panels=ruleset.inLabBook(sheet.hero,{},()=>ruleset.rollPanel(sheet.hero,build,gearSlot));
 const markup=panels.replace(/src="(art\/[^"]+)"/g,(s,key)=>{
  if(!gearArt[key])throw Error('Missing art '+key);
  return 'src="'+gearArt[key]+'"';
 });
 const cut=markup.indexOf('<div class="lab-gear-sheet">');
 if(cut<0)throw Error('Equipment panel not available');
 const edited=cabinets.has(cabinetKey());
 box.hidden=false;
 box.innerHTML=`<div class="sky-title"><h3>Equipment</h3><button id="restore-gear" ${edited?'':'disabled'}>Restore outfit</button></div>
 <div id="bench-stats" class="quick-stats">${sheetReadout(sheet.stats)}</div>
 <div class="outfit-summary">${outfitSummary(build)}</div>
 ${markup.slice(0,cut)}
 <details id="piece-controls" ${expanded?'open':''}><summary>${expanded?'Hide piece editor':'Edit pieces &amp; rolls'}</summary>
 ${markup.slice(cut)}<p class="tiny">Enter a value or drag to roll. The nearest legal result appears when you leave the field. A set from a different path stays dormant. Each starting outfit and its 4 + 3 mix keep separate edits in this tab.</p>
 </details>`;
 const editor=by('piece-controls');
 editor.ontoggle=()=>{
  if(!editor.isConnected)return;
  expanded=editor.open;editor.querySelector('summary').textContent=expanded?'Hide piece editor':'Edit pieces & rolls';
 };
 by('launch').href=link(recipe());
 if(focus)box.querySelector(focus)?.focus({preventScroll:true});
}
function adjustPiece(el,type){
 const {build}=recipe();
 const changed=ruleset.editRoll(build,gearSlot,el,type);
 if(!changed)return;
 if('allLevel' in el.dataset){il=build.il;by('il').value=il}
 if('allQuality' in el.dataset){quality=+el.dataset.allQuality;by('quality').value=quality}
 if(el.id==='lab-piece'&&quality!==50){
  build.recipes[gearSlot]=ruleset.labSlot(build,gearSlot,ruleset.labRoll(build.recipes[gearSlot],quality)).recipe;
 }
 rememberPieces(build);
 if(changed==='slider'){
  ruleset.inLabBook(build,{},()=>ruleset.updateRoll(by('workbench'),build,gearSlot,el));
  by('restore-gear').disabled=false;rollStatus(build);updateStats();return;
 }
 const attr=Object.keys(el.dataset)[0];
 const focus=el.id?'#'+el.id:attr?'[data-'+attr.replace(/[A-Z]/g,s=>'-'+s.toLowerCase())+'="'+el.dataset[attr]+'"]':'';
 showForge(focus);
}
document.addEventListener('click',e=>{
 if(page!=='sandbox'||!e.target.closest('#workbench'))return;
 const el=e.target.closest('button');if(!el)return;
 if(el.id==='restore-gear'){
  cabinets.delete(cabinetKey());showForge();return;
 }
 if(el.dataset.slot){
  gearSlot=el.dataset.slot;expanded=true;showForge('[data-slot="'+gearSlot+'"]');return;
 }
 adjustPiece(el,'click');
});
for(const type of ['input','change'])document.addEventListener(type,e=>{
 if(page!=='sandbox'||!e.target.closest('#workbench'))return;
 adjustPiece(e.target,type);
});
