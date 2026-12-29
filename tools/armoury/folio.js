const by=id=>document.getElementById(id);
const {gearArt,atlas,classes,roster,bosses,enemies,traits,results,images,patrons,suns,weapons,crits}=JSON.parse(by('database').textContent);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const fmt=n=>Math.round(n).toLocaleString('en-GB');
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const lookup=id=>roster.find(p=>p.path===id);
let [page,id]=location.hash.slice(1).split('/');
if(!['sets','sandbox','tests','stars'].includes(page))page='sets';
if(!lookup(id))id='castellan';
let measure='dps',benchmark='standard',speed=1,frames=false;
let angle='front',list='bonuses',trial='single',level=40,scene=0;
let outfit=0,group='dummy',opponent='pascal',enemy='votary',count=1,life=1,tier=8,timer=30,il=23,buildLevel=40,trait='',safety=true,reference=0,coach=false;
const mixes={};
const home='http://localhost:8000/';
const selected=(a,b)=>a===b?' selected':'';
const btn=(key,val,label,on)=>`<button data-${key}="${val}" aria-pressed="${val===on}">${label}</button>`;
const opt=(k,v,current)=>`<option value="${safe(k)}"${selected(k,current)}>${safe(v)}</option>`;
const trialName=t=>({single:'Single target',pack:'Five targets',rounds:'Proving Ring',pascal:'Pascal'})[t];
function controls(){
 by('paths').innerHTML=Object.keys(classes).map(job=>`<fieldset><legend>${classes[job]}</legend>
  <div class="group">${roster.filter(p=>p.job===job).map(p=>btn('path',p.path,`<img src="${p.seal}" alt="">${p.name}`,id)).join('')}</div></fieldset>`).join('');
 for(const b of document.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',b.dataset.page===page);
}
function preferred(s){
 return {sunkeep:['votary',4,5],breach:['votary',5,6],roseglass:['keeper',3,4],loom:['votary',5,4],parallax:['dummy',3,4],wake:['votary',6,3],turnkey:['keeper',4,6],portcullis:['votary',5,8],noonglass:['dummy',1,10],foxfire:['dummy',1,4],eyrie:['keeper',3,7],mews:['keeper',3,7],belfry:['dummy',4,3],wayfarer:['dummy',4,5],bloodglass:['keeper',3,4],pyre:['votary',5,4],censure:['keeper',3,3],blackmail:['keeper',3,3]}[s.id];
}
function sample(s){
 if(list==='lessons') return s.lesson.setup;
 const setup=structuredClone(s.setup),t=setup.target;
 const [kind,n,d]=preferred(s);
 if(mixes[s.id])setup.build.recipes=s.mix;
 Object.assign(t,{packs:[{kind,count:n,trait:''}],distance:d,timer:kind==='dummy'?30:0});
 return setup;
}
function link(setup){
 const {path,level,il}=setup.build;
 const url=new URL(home);
 url.search=new URLSearchParams({dev:'lab',path,level,il});
 url.hash='setup='+encodeURIComponent(JSON.stringify({format:'cirrus-sandbox-v1',setup}));
 return url.href;
}
function save(setup){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'cirrus-sandbox-v1',setup},null,2)],{type:'application/json'}));
 const suits=Object.values(setup.build.recipes).map(r=>r.key).filter(k=>k.startsWith('set:')).map(k=>k.slice(4));
 const pieces=suits.reduce((a,key)=>({...a,[key]:(a[key]||0)+1}),{});
 const outfit=Object.keys(pieces).sort((a,b)=>pieces[b]-pieces[a]).map(k=>k+pieces[k]).join('-');
 a.download=['cirrus',setup.build.path,outfit,'lv'+setup.build.level,'il'+setup.build.il,setup.target.type==='boss'?setup.target.boss:setup.target.packs[0].kind,setup.rules.coach?'practice':''].filter(Boolean).join('-')+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),7000);
}
function card(s,i,p){
 const [dark,light,trim,vein]=s.tones, study=list==='lessons',hunt=!study && list!=='bonuses';
 const intro=study?`${s.lesson.enemy} · ${s.lesson.setup.target.distance} m &nbsp; / &nbsp; ${s.four} ×${s.lesson.goal}`:hunt?`Pin each piece in Gear and clear its stop on ${list==='shelf'?'the Halcyon Shelf':'the Painted Orchards'}. Either sun pays the extra piece.`:s.hint;
 const rows=study?s.lesson.steps.map(([action,text],j)=>`<div class="row step"><span class="digit">${j+1}</span><span><b>${action}</b><br>${text}</span></div>`).join(''):hunt?s.pieces.map(row=>`<div class="piece"><img src="${row.icon}" alt=""><div><b>${row.name}</b><small>${row.slot} · ${row[list]}</small></div></div>`).join(''):
 s.rows.map(row=>`<div class="row ${row.n===4?'cap':''}"><span class="digit" aria-label="${row.n} pieces">${row.n}</span><span>${row.text}</span></div>`).join('');
 return `<article class="folio" style="--glow:${light};--trim:${trim};--shade:${dark}77">
 <div class="face"><img src="${s.crest}" alt=""><div><span class="kicker">${cap(s.variant)} &nbsp; / &nbsp; ${s.headline}</span><h3>${s.name}</h3></div></div>
 <div class="story ${hunt?'hunt':''}"><button class="model" data-inspect="${i}" aria-label="Inspect ${s.name} front and back" aria-haspopup="dialog"><img alt="${s.name} worn by the ${classes[p.job]}, ${angle} view" src="${s[angle]}"><span>Inspect</span></button>
 <div class="descriptions"><p class="hint">${intro}</p>${rows}</div></div>
 <div class="actions"><label for="mix-${i}">${study?'Lesson':'Loadout'}</label><div>
 <select id="mix-${i}" ${study?'disabled':''} data-mix="${i}" aria-label="${s.name} loadout"><option value="0">4 pieces</option><option value="1"${!study&&mixes[s.id]?' selected':''}>4 + 3</option></select>
 <button data-save="${i}" title="Download this setup as a Sandbox file">Save file</button></div>
 <a class="act main" data-link="${i}" href="${link(sample(s))}" target="_blank" rel="noreferrer">Try in game ↗</a></div></article>`;
}
function sets(p){
 return `<div class="path-head"><div><h2>The ${p.name}</h2><p>${p.summary}</p></div>
 <div class="controls"><button data-turn>${angle==='front'?'View backs':'View fronts'}</button>
 ${btn('list','bonuses','Bonuses',list)}${btn('list','lessons','Lessons',list)}<select id="routes" aria-label="Find gear by realm"><option value="bonuses">Hunt routes</option>${opt('shelf','Halcyon Shelf',list)}${opt('orchards','Painted Orchards',list)}</select></div></div>
 <div class="cards">${p.pair.map((s,i)=>card(s,i,p)).join('')}</div>
 <div class="band">${list==='lessons'?'<p><b>Learn the sequence in Sandbox.</b> Each drill uses the base skills and a level 40 build. Review the setup, press Spawn and watch the combat prompts. Turn them off in Build whenever you like.</p>':`<p><b>${p.overlap} decides which set gets its four-piece bonus.</b> Both sets use this slot. Wear four pieces from one and three from its partner to keep five bonuses. The figures show the individual sets. Choose <b>4 + 3</b> to try a mixed build.</p>`}
 <button data-page="tests">Compare trials →</button></div>
 <p class="tiny"><b>Campaign</b> &nbsp; Gear → Path sets → Pin missing → Show route. Pin one piece for repeat rolls. &nbsp; <b>Sandbox</b> &nbsp; Save file downloads a level 40 example. Load it with Open file on the build sheet.</p>`;
}
const captions=[
 ['Build','Choose a path and a level. Edit the stars or start from a suggested route. The campaign stops at 40. A Sandbox hero can spend up to 200 stars.'],
 ['Gear','Select one of seven slots. Choose its base, set or named item. Set each roll, change affixes and temper the weapon. Save A before comparing a second loadout.'],
 ['Encounter','Find a boss by name, court or realm. Set the health multiplier and your starting conditions. The selected fight begins when you choose Spawn boss.'],
 ['Boss fight','A Martyr meets Pascal in his court. Open Sandbox with G, retry with Again or review your damage in Report.'],
 ['Dummies','The Marksman faces three dummies. Your first hit starts a timed test. Repeat the same rotation with your second build.'],
 ['Open court','A Castellan on an empty island. Open Sandbox and use Add to fight to bring in a wave without healing the hero.'],
 ['Try on','Preview the draft, your current hero or either saved build. Drag over the figure to turn it or select an item in the draft to edit its rolls.'],
 ['Skills','Swap replacement techniques and move abilities to a different key. Socket a compatible fragment and choose its Light or Eclipse face.'],
 ['Full stats','Compare with the current hero or a saved build at the selected threat. Changes only highlights the differences.'],
 ['Omens','Pick a sun setting and patron, or select individual omens to reproduce an encounter condition.'],
 ['Report','Compare attempts across classes. Load setup brings a previous build and its opponent back to the editor.'],
 ['Timeline','Select a second to inspect the damage, hits and set triggers behind each peak. The last interval can be shorter when a fight ends early.'],
 ['Lessons','Pick Learn on either set card. Review the three actions, load the drill, then spawn to start practising.'],
 ['Stars','Edit up to 200 points across 312 stars. Use Fit to see the whole chart, then choose a star or search for one by name.'],
 ['Scaling','Set a gear reference for very high item levels. A fixed reference keeps the opponent unchanged while you compare weapons. Use Normal to remove scaling.'],
 ['Frame controls','Enable Frame controls on Encounter. Freeze with P and step one frame with the period key. If you remapped either key, use the buttons. The timer follows combat time at every speed.'],
 ['Hit log','Open Timeline → Hit log and choose All intervals. Each entry identifies the target and time. Save all · CSV exports the retained events for both selected attempts.'],
 ['Four-piece effects','Two sights powered a single second arrow. Choose Four-piece effects in the report timeline, jump to a peak and check exactly which bonus triggered.'],
];
let distance=6,quality=50,lifePercent=60,sun='practice',patron='stolen',start=100,repeat=false,seed=1122,damage='normal',crit='normal';
const label=(title,html,full=false)=>`<label class="${full?'full':''}">${title}${html}</label>`;
const num=(name,title,lo,hi,val)=>label(title,`<input type="number" inputmode="numeric" id="${name}" value="${val}" min="${lo}" max="${hi}">`);
const select=(name,title,options,full=false)=>label(title,`<select id="${name}">${options}</select>`,full);
function recipe(){
 const s=lookup(id).pair[outfit],setup=structuredClone(s.setup);
 const {build,target}=setup;
 build.level=buildLevel;build.il=il;
 const state=plans[id];
 if(state){build.bar=[...state.bar];build.mods={...state.mods};build.stars=state.stars?.slice()??null;build.socket=state.socket?{...state.socket}:null;}
 if(mixes[s.id])build.recipes=structuredClone(s.mix);
 for(const r of Object.values(build.recipes)){
  r.il=il;
  for(const key of Object.keys(r.rolls))r.rolls[key]=quality;
 }
 build.patron=patron==='stolen'?null:patron;
 target.sun=sun;target.seed=seed;target.dummyLife=group==='dummy'?lifePercent:60;
 setup.rules.life=start;
 if(reference)target.reference=reference;
 if(coach)setup.rules.coach=true;
 if(speed!==1)setup.rules.speed=speed;
 if(frames)setup.rules.frames=true;
 if(repeat)setup.rules.repeat=true;
 if(damage!=='normal')setup.rules.weapon=damage;
 if(crit!=='normal')setup.rules.crit=crit;
 target.type=group==='boss'?'boss':'pack';target.tier=tier-1;target.boss=opponent;
 target.bossHp=group==='boss'?life:1;
 target.hp=group==='pack'?life:1;target.distance=distance;
 target.packs=[{kind:group==='pack'?enemy:'dummy',count:group==='boss'?1:count,trait:group==='pack'&&enemies.find(x=>x.id===enemy).champion?trait:''}];
 target.timer=group==='dummy'?timer:0;
 setup.rules.safe=safety;
 if(ruleset)applyPieces(build);
 return setup;
}
function gallery(){
 return `<div class="tabs">${captions.map(([name],i)=>btn('scene',i,name,scene)).join('')}</div>
 <button aria-label="Enlarge screenshot" class="frame" data-zoom><img src="${images[scene]}" alt="Cirrus · ${captions[scene][0]}"><span>Enlarge</span></button>
 <p>${captions[scene][1]}</p>`;
}
ATLAS_MODULE
function sandbox(p){
 const s=p.pair[outfit];
 return `<div class="path-head"><div><h2>Build a ${p.name} trial</h2><p>Save a setup for the game or open it on your local server. Choose your gear and opponent. You can keep editing in Sandbox before spawning.</p></div></div>
 <div class="editor"><div class="pane"><h3>${s.name}</h3><div class="plan-status"><span>${planSummary(p)}${fragmentSummary(p)}</span><button data-page="stars">Edit stars &amp; skills</button></div><div class="inputs">
 ${select('outfit','Starting outfit',p.pair.map((x,i)=>opt(i,x.name,outfit)).join(''),true)}
 ${select('mix','Set pieces',opt(0,'4 pieces',+!!mixes[s.id])+opt(1,'4 + 3',+!!mixes[s.id]))}
 ${select('safe','Player',opt(1,'Invulnerable',+safety)+opt(0,'At risk',+safety))}
 ${num('lvl','Hero level',1,200,buildLevel)}${num('il','Item level',1,200,il)}
 ${select('group','Encounter',opt('dummy','Dummy',group)+opt('pack','Enemy pack',group)+opt('boss','Boss',group))}
 ${num('tier','Tier',1,13,tier)}
 ${group==='boss'?select('opponent','Boss and realm',bosses.map(b=>opt(b.id,b.name+' · '+b.realm,opponent)).join(''),true):''}
 ${group==='pack'?select('enemy','Enemy',enemies.slice(1).map(e=>opt(e.id,e.name,enemy)).join(''),true):''}
 ${group==='pack'&&enemies.find(x=>x.id===enemy).champion?select('trait','Champion',opt('','Ordinary',trait)+traits.map(t=>opt(t.id,t.name,trait)).join('')):''}
 ${group!=='boss'?num('count','Count',1,20,count)+num('distance','Distance (m)',3,11,distance):''}
 ${group==='dummy'?select('timer','Time',[0,10,30,60].map(n=>opt(n,n?n+' seconds':'Free practice',timer)).join('')):num('life','Health multiplier',1,100,life)}
 ${group==='dummy'?num('lifePercent','Dummy life (%)',1,100,lifePercent):''}
 ${select('quality','Set all rolls',[0,50,100].map((v,i)=>opt(v,['Minimum','Middle','Maximum'][i],quality)).join(''))}
 </div>
 <details class="options"><summary>Combat prompts, speed, scaling and rolls</summary>
 <div class="inputs">
 ${select('coach','Combat prompts',opt(0,'Off',+coach)+opt(1,'On',+coach))}
 ${num('reference','Gear reference',0,200,reference)}
 ${select('speed','Combat speed',[1,.75,.5,.25].map(v=>opt(v,v===1?'Normal':100*v+'%',speed)).join(''))}
 ${select('frames','Frame controls',opt(0,'Off',+frames)+opt(1,'Freeze and step',+frames))}
 ${select('sun','Sun',suns.map(([k,v])=>opt(k,v,sun)).join(''),true)}
 ${select('patron','Patron',patrons.map(([k,name,text])=>opt(k,name+' · '+text,patron)).join(''),true)}
 ${num('start','Player life (%)',1,100,start)}
 ${num('seed','Layout seed',1,999999,seed)}
 ${select('damage','Weapon damage',Object.entries(weapons).map(([k,v])=>opt(k,v,damage)).join(''))}
 ${select('crit','Critical hits',Object.entries(crits).map(([k,v])=>opt(k,v,crit)).join(''))}
 ${select('repeat','Player hit rolls',opt(0,'Fresh rolls',+repeat)+opt(1,'Repeat from seed',+repeat),true)}
 </div><p class="tiny">A gear reference of 0 keeps normal enemy strength. For high-level fights use your weapon’s level, then keep the reference fixed across comparisons. Relight and No patron or omens disable miracles. Repeating rolls still allows enemy actions to vary.</p></details>
 <div class="launch"><button data-save="editor">Save file</button><a id="launch" class="act main" rel="noreferrer" target="_blank" href="${link(recipe())}">Open game ↗</a></div>
 <p class="tiny">From the Cirrus title, choose <b>Sandbox → Open file</b>. On a phone, look under <b>Sheet</b>. The editor checks the setup before you spawn.</p></div>
 <div class="reading-col"><div class="pane workbench" id="workbench" hidden></div><div class="pane demo" id="demo">${gallery()}</div></div></div>
 <div class="band"><p><b>Test your own hero.</b> Choose Characters → Test a copy. Your campaign keeps its progress and gear. Save A and B keep different builds for the same opponent. Copy link saves the build and the encounter together.</p>
 <button data-page="sets">View both sets</button></div>`;
}
const ideas={
 castellan:'Try the same opener on a dummy and a Votary. Bracing needs a real attack. Watch for a bolt when you counter from inside the keep.',
 bloodletter:'Place three dummies close together. Harvest three notches on one target and wait for the second bloom. Then try stitching the whole group with Whirlwind.',
 revenant:'Roll twice, then spin through three targets. Follow the lanterns and look for the last pulse in the hit log. On the next attempt, spend the shades separately.',
 gaoler:'Compare two pins on the same line with one on each side of the pack. Count the foes crossed by Recall and by a falling gate.',
 marksman:'Start at ten metres, then repeat at three. Check how the shot changes when you tap on the third arrow or hold it until the flash.',
 falconer:'Leave three pins for a dive, then recall them. Repeat inside a perch and watch which basic shots send the bird.',
 cantor:'Sing in place, then spend the same souls while moving through a ring of targets. Compare damage to the group and to a moving boss.',
 martyr:'Try a low-life start with Refill off. Break one relic with the bell, then switch suits and roll through another. Check the hits at both ends of the roll.',
 inquisitor:'Collect a three-proof case with a swing, then try a rite. Inspect the log for the delay before the greatsword and the moment a letter delivers its sentence.'
};
function tests(p){
 const chosen=results.filter(x=>x.path===id&&x.t===trial&&x.l===level);
 const field=trial==='rounds'||trial==='pascal';
 const variants=['standard','signature','alternate','signature+3','alternate+3'];
 const rows=variants.map((b,i)=>{
   const a=chosen.filter(x=>x.b===b);
   if(!a.length)return;
   const mean=key=>a.reduce((v,x)=>v+x[key],0)/a.length;
   const effect=p.pair.map(s=>a.flatMap(x=>x.activations).reduce((v,[k,n])=>v+(s.id===k?n:0),0)).join(' / ');
   const wins=a.filter(x=>x.result==='clear').length;
   const sec=mean('time').toFixed(1);
   const total=a.reduce((v,r)=>v+(r.count||0),0);
   const complete=p.pair.find(s=>s.id===a[0].full);
   return {b,total,complete,runs:a,variant:b.split('+')[0],name:['Ordinary rares','Signature','Alternate','Signature + 3','Alternate + 3'][i],effect,wins,sec,dps:mean('dps')};
 }).filter(Boolean);
 const base=rows.find(row=>row.b===benchmark);
 function difference(row) {
   if(measure!=='dps')return '';
   if(row===base)return '<span class="change base">Reference</span>';
   const shift=100*(row.dps/base.dps-1);
   return '<span class="change '+(shift>0?'up':'down')+'">'+(shift>0?'+':'')+shift.toFixed(1)+'%</span>';
 }
 const score=x=>measure==='dps'?x.dps:x.total;
 const max=Math.max(1,...rows.map(score));
 const hurt=results.filter(x=>x.t==='risk'&&x.path===id);
 const slower=chosen.filter(x=>x.result==='time').length;
 const again=results.filter(x=>x.t==='long'&&x.path===id&&x.result==='clear'&&chosen.some(r=>r.b===x.b&&r.seed===x.seed&&r.result==='time'));
 const desc={single:'One stationary boss target for 24 seconds.',pack:'Five stationary enemies in a circle for 24 seconds.',rounds:'Three waves in the Proving Ring with a 72-second limit.',pascal:'Pascal in his own court with a 55-second limit. The script attempts to dodge his warnings.'};
 return `<div class="path-head tests"><div><h2>${p.name} field tests</h2><p>${desc[trial]}</p></div>
 <div class="controls tests"><div class="tabs">${['single','pack','rounds','pascal'].map(t=>btn('trial',t,trialName(t),trial)).join('')}</div><div class="tabs">${[8,40].map(n=>btn('level',n,'Lv '+n,level)).join('')}</div></div></div>
 <div class="data-grid"><section class="experiment"><span class="kicker">${trialName(trial)} · Level ${level}</span><h3>${measure==='dps'?'Average damage per second':'Four-piece effects across three runs'}</h3>
 <div class="tabs">${btn('measure','dps','Damage per second',measure)}${btn('measure','four','Four-piece effects',measure)}</div>
 ${measure==='dps'?select('benchmark','Compare DPS with',rows.map(r=>opt(r.b,r.name,benchmark)).join('')):''}
 <div class="graph">${rows.map(r=>`<div class="fact" data-variation="${r.variant}">
 <div><b>${r.name}</b>${difference(r)}<small>${r.b==='standard'?'No set bonus':measure==='four'?r.complete.four:'Set events · '+r.effect}</small></div>
 <div class="track"><div style="width:${score(r)/max*100}%"></div></div>
 <div class="value"><b>${measure==='four'&&!r.complete?'—':fmt(score(r))}</b><small>${field?r.wins+'/3 won':r.sec+' s'}</small></div></div>`).join('')}</div>
 <p class="tiny">${measure==='four'?'Only a full set can trigger its fourth bonus. Counts have different meanings for each set. Fast victories and stationary targets can leave a counter at zero.':'Each bar averages three seeded runs. Event totals show signature / alternate in that order. A set can change an action without getting a separate line of damage.'}</p>
 <details class="options ledger"><summary>Inspect the ${chosen.length} runs</summary>
 ${rows.map(r=>`<table><caption>${r.name}${r.complete?' · '+r.complete.four:''}</caption>
 <thead><tr><th>Seed</th><th>DPS</th><th>Time</th><th>4 pc</th><th>First</th></tr></thead>
 <tbody>${r.runs.map(run=>`<tr><td>${run.seed}</td><td>${fmt(run.dps)}</td><td>${run.time.toFixed(1)}s</td><td>${run.count??'—'}</td><td>${run.first!=null?run.first.toFixed(2)+'s':'—'}</td></tr>`).join('')}</tbody></table>`).join('')}
 <p class="tiny">4 pc counts the four-piece effects released. First is the time to the first such effect. Timings are in combat seconds.</p></details></section>
 <section class="pane details"><span class="kicker">What to watch</span><h3>Reading the results</h3>
 ${p.pair.map(s=>`<p><b>${s.name}</b><br><span class="metric-note">${s.metric} → ${s.four}</span><br>${s.hint}</p>`).join('')}
 ${trial==='pascal'&&level===40?`<span class="kicker">With damage enabled</span><p>${hurt.filter(x=>x.result==='clear').length} of ${hurt.length} additional fights won across the four equipped builds.</p>`:''}
 ${field&&slower?`<span class="kicker">Second pass</span><p>${slower} timed out in this group. ${again.length} cleared on the longer test with the same seeds.</p>`:''}
 <span class="kicker">Try it in the court</span><p>${ideas[id]}</p>
 <span class="kicker">Conditions</span><p>Protected scripted runs with the same item level and affix priorities for each path. The rotation varies with the set. Timing and movement can change the outcome.</p>
 </section></div>
 <div class="band"><p><b>1,080 timed runs.</b> Nine paths, two levels, four encounters, five outfits and three seeds. Extra fights with damage enabled and extended timers are kept separate.</p>
 <button data-page="sandbox">Build a trial →</button></div>`;
}
function render(){
 controls();
 const path=lookup(id);
 by('contents').innerHTML=page==='sets'?sets(path):page==='sandbox'?sandbox(path):page==='stars'?starPage(path):tests(path);
 if(page==='stars')paintSky();
 if(page==='sandbox')showForge();
 document.title='Cirrus · '+path.name+' · '+({sets:'Armoury',sandbox:'Sandbox',tests:'Field tests',stars:'Stars & skills'})[page];
 const hash='#'+page+'/'+id;
 if(location.hash!==hash){try{history.replaceState(null,'',hash)}catch{}}
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 const d=b.dataset;
 const key=Object.keys(d)[0];
 if(key==='page')page=d.page;
 else if(key==='path'){id=d.path;distance=preferred(lookup(id).pair[outfit])[2]}
 else if(key==='list')list=d.list;
 else if(key==='trial')trial=d.trial;
 else if(key==='measure')measure=d.measure;
 else if(key==='level')level=+d.level;
 else if(key==='turn')angle=angle==='front'?'back':'front';
 else if(key==='scene'){
   scene=+d.scene;by('demo').innerHTML=gallery();by('demo').querySelector('[data-scene="'+scene+'"]').focus({preventScroll:true});return;
 }
 else if(key==='inspect'){inspect(lookup(id).pair[+d.inspect]);return}
 else if(key==='zoom'){const img=by('zoom').querySelector('img');img.src=images[scene];img.alt=captions[scene][0];by('zoom').showModal();return}
 else if(key==='save'){save(d.save==='editor'?recipe():sample(lookup(id).pair[+d.save]));return}
 else return;
 render();
 if(key==='page')window.scrollTo(0,0);
 const next=document.querySelector('[data-'+key+'="'+d[key]+'"]');
 if(next)next.focus({preventScroll:true});
});
by('dismiss').onclick=()=>by('zoom').close();
document.addEventListener('change',e=>{
 if(page==='stars'||e.target.closest('#workbench'))return;
 const el=e.target,k=el.id,val=el.value,n=Number(val);
 if(el.dataset.mix!==undefined){
   const i=+el.dataset.mix,s=lookup(id).pair[i];mixes[s.id]=!!n;
   document.querySelector('[data-link="'+i+'"]').href=link(sample(s));return;
 }
 if(k==='benchmark')benchmark=val;
 else if(k==='routes')list=val;
 else if(k==='outfit'){outfit=n;distance=preferred(lookup(id).pair[outfit])[2]}
 else if(k==='group')group=val;
 else if(k==='enemy'){enemy=val;trait=''}
 else {
   if(el.type==='number')addressNumber(el);
   if(k==='mix')mixes[lookup(id).pair[outfit].id]=!!n;
   if(k==='opponent')opponent=val;
   if(k==='trait')trait=val;
   if(k==='safe')safety=!!n;
   if(k==='coach')coach=!!n;
   if(k==='speed')speed=n;
   if(k==='frames')frames=!!n;
   if(k==='timer')timer=n;
   if(k==='quality')quality=n;
   if(k==='quality'||k==='il')syncGear(k);
   if(k==='sun')sun=val;
   if(k==='patron')patron=val;
   if(k==='repeat')repeat=!!n;
   if(k==='damage')damage=val;
   if(k==='crit')crit=val;
   if(page==='sandbox'&&['lvl','il','mix','quality'].includes(k))showForge();
   if(by('launch'))by('launch').href=link(recipe());return;
 }
 render();by(k)?.focus({preventScroll:true});
});
function addressNumber(el,commit=true){
 const v=Math.min(+el.max,Math.max(+el.min,Math.round(el.valueAsNumber||+el.min)));
 if(commit)el.value=v;
 switch(el.id){case 'reference':reference=v;break;case 'lvl':buildLevel=v;break;case 'il':il=v;break;case 'life':life=v;break;case 'count':count=v;break;case 'tier':tier=v;break;case 'distance':distance=v;break;case 'lifePercent':lifePercent=v;break;case 'seed':seed=v;break;case 'start':start=v;break;}
}
document.addEventListener('input',e=>{
 if(page==='stars'||e.target.closest('#workbench')||e.target.type!=='number')return;addressNumber(e.target,false);if(['il','lvl'].includes(e.target.id))updateStats();by('launch').href=link(recipe());
});
render();

const rail=roster.flatMap(path=>path.pair.map(item=>({path,item})));
let index=0;
const detail=by('details');
function inspect(s) {
 if(s)index=rail.findIndex(r=>r.item===s);
 const {path,item}=rail[index];
 detail.style.setProperty('--trim',item.tones[2]);
 detail.style.setProperty('--glow',item.tones[1]);
 by('details-title').textContent=item.name;
 by('details-role').textContent=classes[path.job]+'  /  '+path.name+'  /  '+item.variant;
 by('details-position').textContent=(index+1)+' of '+rail.length;
 by('details-data').innerHTML=`<div class="views">${['front','back'].map(view=>`<figure><img alt="${item.name} · ${view}" src="${item[view]}"><figcaption>${cap(view)}</figcaption></figure>`).join('')}</div>
 <div class="source"><h3>Where to find it</h3><p class="tiny">Pin a piece in Gear → Path sets. Clear either stop to collect it.</p>
 ${item.pieces.map(piece=>`<div class="piece"><img alt="" src="${piece.icon}"><div><small>${piece.slot}${piece.slot===path.overlap?' · Shared slot':''}</small><b>${piece.name}</b><span>${piece.shelf} <i>or</i> ${piece.orchards}</span></div></div>`).join('')}</div>`;
 if(!detail.open)detail.showModal();
 detail.scrollTop=0;
}
function changeDetail(delta){index=(index+delta+rail.length)%rail.length;inspect()}
by('details-close').onclick=()=>detail.close();
by('details-next').onclick=()=>changeDetail(1);
by('details-prev').onclick=()=>changeDetail(-1);
detail.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();changeDetail(e.key==='ArrowRight'?1:-1)}
});
