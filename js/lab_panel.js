// The sandbox is one paused transaction. Changing a selector never swaps a
// live hero, warms a boss, changes a crew save or starts the clock.
import { start as audioStart, sfx } from './audio.js';
import { captureLab, inLabBook, labSheet, labSetup } from './lab_model.js';
import { labDraft, labFitting, labMemories, reviewLabBuild, sameTrial, storeLabBuild } from './lab_edit.js';
import { labScale, labTargetName, labThreat, dummyCourt, foesIn, labDuration, labFull } from './lab_targets.js';
import { toggleLabClock, queueLabFrame, speedLabel, clockKeys } from './lab_clock.js';
import { reinforceLab, runLab } from './lab_runtime.js';
import { labHero, labNumber, labOverview, labSkills } from './lab_pages.js';
import { filterBosses, labEncounter } from './lab_encounter.js';
import { editLabStars } from './lab_stars.js';
import { openLabStats } from './lab_stats.js';
import { openLesson } from './lab_lessons.js';
import { openLabFitting } from './lab_fitting.js';
import { LAB_FILE_LIMIT, linkedSetup, readSetup, setupFile, setupName, setupLink } from './lab_exchange.js';
import { editRoll, rollPanel, updateRoll } from './lab_rolls.js';
import { openReport } from './report_book.js';
import { keyText } from './controls.js';

const tabs={hero:'Build',gear:'Gear',skills:'Skills',encounter:'Encounter',sheet:'Sheet'};
const $=id=>document.getElementById(id);
const escapeLab=()=>location.replace(location.pathname);
const success=ui=>{
  $('dead').hidden=true;
  $('panel').hidden=true;
  $('toast').classList.remove('show');
  ui.drop();
};
const error='Could not prepare that fight. Try again.';

export function mountLab(ui) {
  const g=ui.g;
  if (!g.practice?.lab || $('lab-tools')) return;
  const tools=document.createElement('nav');
  tools.id='lab-tools';
  tools.setAttribute('aria-label','Sandbox');
  tools.innerHTML=`<button id="lab-open" aria-haspopup="dialog">Sandbox</button>
    <button id="lab-retry" aria-label="Repeat encounter">Again</button>
    <button id="lab-report" aria-label="Combat report" aria-haspopup="dialog">Report</button>
    <div id="lab-clock" hidden>
      <button id="lab-freeze" aria-pressed="false">Freeze</button>
      <button id="lab-frame" aria-label="Step one frame, one sixtieth of a second" hidden>Step +1</button>
    </div>`;
  $('hud').append(tools);
  const freeze=$('lab-freeze'), step=$('lab-frame'), controls=$('lab-clock');
  controls.onpointerenter=()=>{ ui.labClockHover=true; };
  controls.onpointerleave=()=>{ ui.labClockHover=false; };
  let keys;
  ui.labClockKey=code=>{
    if (!code || !g.labClock?.enabled || g.paused || ui.covered) return false;
    if (code===keys.freeze) toggleLabClock(g);
    else if (code===keys.step && g.labClock.held) queueLabFrame(g);
    else return false;
    return true;
  };
  ui.labClockChanged=()=>{
    const held=!!g.labClock?.held;
    keys=clockKeys(ui.keyActions);
    for (const [button,key] of [[freeze,keys.freeze],[step,keys.step]]) {
      if (key) button.setAttribute('aria-keyshortcuts',keyText(key));
      else button.removeAttribute('aria-keyshortcuts');
    }
    controls.hidden=!g.labClock?.enabled;
    freeze.textContent=held?'Resume':'Freeze';
    freeze.setAttribute('aria-pressed',held);
    if (!held && document.activeElement===step) freeze.focus({preventScroll:true});
    step.hidden=!held;
  };
  // Pointer users expect Space to roll immediately after freezing. Focus
  // reached via Tab stays on the button for native Space/Enter activation.
  tools.addEventListener('click',e=>{
    if (e.detail && tools.contains(document.activeElement)) document.activeElement.blur();
  },{capture:true});
  freeze.onclick=()=>toggleLabClock(g);
  step.onclick=()=>queueLabFrame(g);
  ui.labClockChanged();
  $('lab-open').onclick=()=>openLab(ui);
  ui.labResume=()=>reviewLabBuild(g);
  ui.labGear=gear=>openLab(ui,false,null,gear);
  // Two shared builds can have the same path and levels. Navigating
  // between their fragments does not reload the document or restart play.
  window.addEventListener('hashchange',()=>{
    if (!location.hash.startsWith('#setup=')) return;
    if (!g.settingUpLab && !g.leaving && !document.querySelector('dialog[open]:not(#lab)')) {
      if ($('lab')?.open && ui.readLabLink) return ui.readLabLink();
      if (!$('lab')) return openLab(ui,true);
    }
    // A nested chart or a transition owns the current draft. Start clean,
    // as the browser would when the new link also changes class or level.
    location.reload();
  });
  $('lab-open').title='Sandbox · '+keyText(ui.controls.keys.chart[0]);
  ui.labNumber=labNumber;
  ui.labStatus=()=>{
    const r=g.report, lab=g.practice.lab;
    const live=r?.result==='live', safe=g.practice.safe?'Invulnerable':'';
    let name=g.bossDead?'Trial won':g.objective?.caption || '';
    if (live && !r.sandbox?.added && dummyCourt(lab.target)) {
      const timer=labDuration(lab.target);
      if (!r.hits) name=timer?'Hit to start · '+timer+'s':'Hit to start';
      else name=timer?Math.max(0,Math.ceil(timer-r.seconds))+'s left':Math.floor(r.seconds)+'s';
    }
    // Smooth the readout without rounding the underlying report values.
    const tick=live && Math.floor(r.seconds*4);
    if (ui.labMeterReport!==r || ui.labMeterTick!==tick) {
      ui.labMeterReport=r;
      ui.labMeterTick=tick;
      ui.labMeter=r?.engaged && r.seconds>0 ? labNumber(r.damage/r.seconds)+' DPS':'';
    }
    if (g.labClock?.held) return 'Frozen · '+(r?.seconds || 0).toFixed(2)+'s' + (ui.labMeter?' · '+ui.labMeter:'');
    return [name,lab.rules.speed?speedLabel(lab.rules.speed):'',safe,ui.labMeter].filter(Boolean).join(' · ');
  };
  $('lab-report').onclick=()=>{
    if (g.leaving || g.settingUpLab || !g.report) return;
    const paused=g.paused;
    openReport(ui);
    if ($('combat-report').open) $('combat-report').addEventListener('close',()=>{
      if (!$('combat-report').open && $('panel').hidden && !$('lab') && !g.leaving) g.paused=paused;
    },{once:true});
  };
  const retry=async()=>{
    if (g.leaving || g.settingUpLab) return;
    audioStart();
    ui.drop();
    try {
      if (await runLab(g)) return success(ui);
    } catch (e) { console.error(e); }
    ui.toast(error);
  };
  $('rise').textContent='Try again';
  $('lab-retry').onclick=$('rise').onclick=retry;
  const edit=document.createElement('button');
  edit.id='lab-on-death';
  edit.className='quiet';
  edit.textContent='Sandbox';
  edit.onclick=()=>openLab(ui);
  $('rise').after(edit);
}

function buttonLabel(t) {
  if (t.type==='empty') return 'Enter court';
  if (t.type==='boss') return 'Spawn boss';
  if (labDuration(t)) return 'Start '+t.timer+'s trial';
  return foesIn(t)===1?(t.packs[0].kind==='dummy'?'Spawn dummy':'Spawn enemy'):'Spawn pack';
}

export function openLab(ui,initial=false,replay,gear) {
  const g=ui.g;
  if (!g.dev || !g.practice?.lab || g.settingUpLab || g.leaving || $('lab')) return;
  ui.drop();
  const paused=g.paused;
  g.paused=true;
  const current=captureLab(g);
  const link=initial && linkedSetup(location,current);
  const {setup,edit,replace}=labDraft(replay ? labSetup(replay,g.s) : link?.setup || current,g.s);
  if (gear?.set || gear?.item) replace(labFitting(setup.build,gear));
  if (initial && !link?.setup && setup.target.type==='empty') setup.target.type='pack';
  const memories=ui.labMemories ??= labMemories(g.s);
  const box=document.createElement('dialog');
  box.id='lab';
  box.setAttribute('aria-labelledby','lab-heading');
  box.innerHTML=`<header>
    <div><small>Practice · Separate from your crew</small><h2 id="lab-heading">Sandbox</h2></div>
    <button class="quiet" id="lab-exit">Exit practice</button>
    <button class="build-dismiss" id="lab-close" aria-label="Cancel changes"></button>
    </header>
    <nav class="lab-tabs" aria-label="Sandbox editor">
      ${Object.entries(tabs).map(([k,name])=>`<button data-tab="${k}">${name}</button>`).join('')}
    </nav>
    <div class="lab-content"><section id="lab-page"></section><aside id="lab-aside" aria-label="Build preview"></aside></div>
    <footer>
      <button id="lab-target" data-tab="encounter" title="Edit encounter"></button>
      <span id="lab-status" role="status"></span>
      <button class="quiet" id="lab-clear">Clear court</button>
      <button id="lab-reinforce" class="quiet">Add to fight</button>
      <button id="lab-spawn" class="main"></button>
    </footer><input type="file" hidden id="lab-file" accept=".json,application/json">`;
  document.body.append(box);
  const page=$('lab-page'), aside=$('lab-aside'), status=$('lab-status');
  const bonuses=new Map();
  const compact=matchMedia('(max-width: 820px)');
  let tab=gear?.slot?'gear':'hero',slot=gear?.slot || 'sword',term='',sheet,busy=false,launched=false,revision=0;
  const keyFor=el=>el?.id?'#'+el.id:el?.dataset && Object.keys(el.dataset).length?
    '[data-'+Object.keys(el.dataset)[0].replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+'="'+Object.values(el.dataset)[0]+'"]':'';
  function updateSheet(numbersOnly=false) {
    // A manually selected link is a snapshot. Hide it after any change.
    if ($('lab-link-text')) $('lab-link-text').hidden=true;
    sheet=labSheet(setup.build,g.s);
    const {hero,stats}=sheet;
    hero.threat=labThreat(setup.target);
    hero.labScale=labScale(setup.target);
    for (const block of aside.querySelectorAll('details')) bonuses.set(block.dataset.bonus,block.open);
    const y=aside.scrollTop;
    const overview=inLabBook(hero,g.s,()=>labOverview(hero,stats,memories,bonuses,setup.rules,setup.target));
    if (numbersOnly) {
      // A blur can occur between pressing Save and releasing the mouse.
      // Keep those buttons, open bonus rows and the current focus in place.
      const preview=document.createElement('template');
      preview.innerHTML=overview;
      for (const sel of ['.lab-title','.lab-stats']) aside.querySelector(sel).replaceWith(preview.content.querySelector(sel));
    } else aside.innerHTML=overview;
    aside.scrollTop=y;
    const {target:t,rules}=setup;
    const canAdd=t.type==='pack' && !labDuration(t) && g.objective?.lab && !g.p.dead;
    const add=$('lab-reinforce');
    add.hidden=!canAdd;
    add.disabled=!sameTrial(setup,current) || labFull(g);
    add.title=add.disabled?'Keep the same build, rules, sun, tier, gear reference and seed. Leave room in the court.':'Keep the hero and surviving enemies. Start a new report.';
    $('lab-clear').hidden=t.type==='empty';
    $('lab-spawn').textContent=buttonLabel(t);
    $('lab-target').innerHTML=`<b>${labTargetName(t)}</b><small>Threat ${hero.threat+1} · ${rules.safe?'Invulnerable':'At risk'}<span> · ${labNumber(stats.dps)} DPS</span></small>`;
  }
  function view() {
    const {hero}=sheet;
    return inLabBook(hero,g.s,()=>{
      switch(tab) {
        case 'hero': return labHero(hero,setup.build,setup.rules);
        case 'gear': return rollPanel(hero,setup.build,slot);
        case 'skills': return labSkills(hero,setup.build,ui.controls);
        case 'encounter': return labEncounter(setup,ui.keyActions);
        default: return '';
      }
    });
  }
  // Committing a number can change ranges and labels, never the shape
  // of the form. Replacing the form on blur swallows the following click
  // and returns Tab to the field which the user was trying to leave.
  function syncNumbers() {
    updateSheet(true);
    const template=document.createElement('template');
    template.innerHTML=view();
    const next=template.content;
    for (const sel of ['.lab-levels .lab-grow','.lab-chart .lab-grow','#lab-roll-base','.lab-roll small','[data-all-level]','.lab-add small','.lab-scale-value']) {
      const nodes=next.querySelectorAll(sel);
      page.querySelectorAll(sel).forEach((node,i)=>node.innerHTML=nodes[i].innerHTML);
    }
    const controls='input[type=number],input[type=range],[data-level],#lab-more,#lab-unscale';
    const fresh=next.querySelectorAll(controls);
    page.querySelectorAll(controls).forEach((el,i)=>{
      const from=fresh[i];
      for (const key of ['min','max','aria-pressed','aria-valuetext']) {
        if (from.hasAttribute(key)) el.setAttribute(key,from.getAttribute(key));
      }
      el.disabled=from.disabled;
      if (el.tagName==='INPUT') el.value=from.value;
    });
  }
  function draw(reset=false,focus='') {
    const top=reset?0:page.scrollTop;
    const scroll=reset?0:page.querySelector('.lab-boss-list')?.scrollTop;
    box.dataset.view=tab;
    for (const button of box.querySelectorAll('.lab-tabs button')) button.setAttribute('aria-pressed',button.dataset.tab===tab);
    updateSheet();
    page.innerHTML=view();
    if ($('lab-search')) {
      $('lab-search').value=term;
      filterBosses(page,term);
      const list=page.querySelector('.lab-boss-list');
      if (scroll!=null && !reset) list.scrollTop=scroll;
      else {
        const selected=list.querySelector('[aria-pressed=true]');
        if (selected && !selected.hidden) list.scrollTop=selected.offsetTop;
      }
    }
    page.scrollTop=top;
    if (reset) aside.scrollTop=0;
    if (focus) {
      const el=box.querySelector(focus);
      el?.focus({preventScroll:true});
      if (el?.dataset.position) el.closest('.lab-skill').scrollIntoView({block:'nearest'});
    }
  }
  async function launch(action) {
    if (busy) return;
    audioStart();
    busy=true;
    // While a model is loading, prevent typed changes or a Tab into a
    // field which would appear to apply to the already committed setup.
    const trigger=document.activeElement;
    const controls=box.querySelectorAll('header button,nav,.lab-content,footer button');
    for (const el of controls) el.inert=true;
    box.setAttribute('aria-busy','true');
    status.textContent='Preparing court…';
    // Keep the dialog on screen until the new court has succeeded.
    const target=action==='lab-clear'?{...setup.target,type:'empty'}:setup.target;
    const adding=action==='lab-reinforce';
    try {
      if (adding && !sameTrial(setup,current)) {
        status.textContent='Spawn a new fight to apply changes.';
        return;
      }
      const ok=adding?await reinforceLab(g,target):await runLab(g,{...setup,target});
      if (ok) {
        launched=true;
        success(ui);
        if (adding) {
          g.paused=false;
          ui.toast(ok+(ok===1?' enemy added':' enemies added'),1600);
        }
        box.close();
        return;
      }
      status.textContent=adding?'No room. Clear the court first.':error;
    } catch (e) {
      console.error(e);
      status.textContent=error;
    } finally {
      busy=false;
      box.removeAttribute('aria-busy');
      for (const el of controls) el.inert=false;
      if (box.open) trigger?.focus({preventScroll:true});
    }
  }
  function loadDraft(imported,message) {
    replace(imported.setup.build);
    setup.rules=imported.setup.rules;
    setup.target=imported.setup.target;
    term='';
    tab='hero';
    draw(true,'.lab-tabs [data-tab="hero"]');
    status.textContent=imported.added?'Loaded as a fresh pack':imported.mixed?'Loaded opening build':message;
  }
  ui.readLabLink=()=>{
    revision++;
    const imported=linkedSetup(location,current);
    if (imported?.setup) loadDraft(imported,imported.note);
    else status.textContent='Invalid setup link. No changes made.';
  };
  async function loadFile(file) {
    if (!file || busy) return;
    // Opening another file or editing the draft supersedes a pending read.
    // A slow response must never overwrite the player's more recent choice.
    const request=++revision;
    const input=$('lab-file');
    input.value='';
    try {
      const imported=file.size<=LAB_FILE_LIMIT && readSetup(await file.text());
      if (!box.open || busy || request!==revision) return;
      if (!imported) {
        status.textContent='Choose a Sandbox setup or report file.';
        return;
      }
      loadDraft(imported,'Setup loaded');
    } catch {
      if (box.open && request===revision) status.textContent='Could not open this file.';
    }
  }
  async function copyLink() {
    const request=revision;
    const href=setupLink(setup,location.href).href;
    try {
      await navigator.clipboard.writeText(href);
      if (box.open && request===revision) status.textContent='Setup link copied';
    } catch {
      // Clipboard access is optional, especially on a local HTTP server.
      const field=aside.querySelector('#lab-link-text');
      if (!field || !box.open || busy || request!==revision) return;
      field.hidden=false;
      field.value=href;
      field.focus();
      field.select();
      status.textContent='Select and copy the link';
    }
  }
  function handle(el,event) {
    if (busy || !el) return;
    const d=el.dataset, id=el.id;
    if (id==='lab-file') {
      if (event==='change') loadFile(el.files[0]);
      return;
    }
    revision++;
    if (id==='lab-search') {
      term=el.value;
      filterBosses(page,term);
      page.querySelector('.lab-boss-list').scrollTop=0;
      return;
    }
    if (event==='input' && !d.slide) return;
    if (event==='change' && d.slide) return;
    status.textContent='';
    const focus=keyFor(el);
    if (id==='lab-close') return box.close();
    if (id==='lab-exit') return escapeLab();
    if (id==='lab-scale-edit') {
      tab='encounter';
      draw(true,'#lab-reference');
      $('lab-reference').scrollIntoView({block:'center'});
      return;
    }
    if (id==='lab-stats') return openLabStats(setup.build,current.build,memories,sheet.hero.threat,g.s,setup.target);
    if (id==='lab-try') return openLabFitting(ui,setup.build,current.build,memories,(build,part)=>{
      if (!box.open) return;
      if (part) {
        tab='gear';
        slot=part;
        return draw(true,'#lab-piece');
      }
      replace(structuredClone(build));
      tab='hero';
      draw(true,'.lab-tabs [data-tab="hero"]');
      status.textContent='Preview loaded';
    });
    if (id==='lab-import') return $('lab-file').click();
    if (id==='lab-link') return copyLink();
    if (id==='lab-export') {
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([setupFile(setup)],{type:'application/json'}));
      a.download=setupName(setup);
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      status.textContent='Setup exported';
      return;
    }
    if (['lab-spawn','lab-clear','lab-reinforce'].includes(id)) return launch(id);
    if (d.tab) {
      tab=d.tab;
      return draw(true,'.lab-tabs [data-tab="'+tab+'"]');
    }
    if (d.learn) return openLesson(ui,d.learn,next=>{
      if (!box.open) return;
      loadDraft({setup:next},'Drill ready · Spawn to begin');
    });
    if (id==='lab-manual') return editLabStars(sheet.hero,g.s,stars=>{
      setup.build.stars=stars;
      draw(false,focus);
    });
    if (d.save) {
      const kept=storeLabBuild(memories,d.save,setup.build);
      status.textContent='Build '+d.save+' saved'+(kept?'':' in memory');
      updateSheet();
      return aside.querySelector(focus)?.focus({preventScroll:true});
    }
    if (d.recall) {
      replace(structuredClone(memories[d.recall]));
      status.textContent='Loaded '+d.recall;
      return draw(false,focus);
    }
    if (d.slot) {
      slot=d.slot;
      return draw(true,focus);
    }
    if (tab==='gear') {
      const result=editRoll(setup.build,slot,el,event);
      if (result==='slider') {
        inLabBook(sheet.hero,g.s,()=>updateRoll(page,setup.build,slot,el));
        return updateSheet(true);
      }
      if (result!=='gear') return;
    } else if (!edit(el,sheet.hero)) return;
    if (el.type==='number') syncNumbers();
    else draw(false,focus);
  }
  box.onclick=e=>handle(e.target.closest('button'),'click');
  box.oninput=e=>handle(e.target,'input');
  box.onchange=e=>handle(e.target,'change');
  box.oncancel=e=>{ if (busy) e.preventDefault(); };
  box.onkeydown=e=>{
    if (e.key==='Enter' && e.target.type==='number') {
      e.preventDefault();
      e.target.blur();
    }
  };
  const size=()=>{
    if (!compact.matches && tab==='sheet') {
      tab='hero';
      draw(true);
    }
  };
  compact.addEventListener('change',size);
  box.onclose=()=>{
    delete ui.readLabLink;
    compact.removeEventListener('change',size);
    box.remove();
    if (!launched) {
      g.paused=paused;
      sfx('close');
    }
  };
  draw(true);
  if (link?.note) status.textContent=link.note;
  if (replay) status.textContent=replay.added?'Loaded as a fresh pack':replay.changedAt!=null?'Loaded opening build':'Loaded from report';
  box.showModal();
  $('lab-heading').tabIndex=-1;
  $('lab-heading').focus({preventScroll:true});
}
