// The graph keeps totals for the entire fight. This view lets a player
// inspect the order of the individual hits that make up a peak.
import { attackNote } from './attack_notes.js';
import { BOSSES } from './bosses.js';
import { sourceName } from './combat_report.js';
import { TRAITS } from './data.js';
import { labEvents } from './lab_events.js';
import { labTitle } from './lab_model.js';
import { LAB_ENEMIES, labTargetName } from './lab_targets.js';
import { eventBin } from './lab_trace.js';
import { pathSet } from './set_catalogue.js';

const enemies = new Map(LAB_ENEMIES.map(e=>[e.id,e.name]));
const champions = new Map(TRAITS.map(t=>[t.id,t.name]));
const kinds = {hit:'Hit',crit:'Critical',trigger:'Set',four:'4-piece',wound:'Wound'};
const filters = {all:'All events',hit:'Hits dealt',crit:'Critical hits',sets:'Set effects',four:'Four-piece only',wound:'Hits taken'};
const perPage = 16;
const number = n=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
const when = t=>t.toFixed(3)+'s';
const bossName = r=>BOSSES[r.boss]?.name.split(', ')[0] || 'Boss';

function describe(r,e) {
  if (e.type==='hit') {
    const name = enemies.get(e.kind) || 'Enemy';
    const target = e.kind==='boss' ? bossName(r) :
      [champions.get(e.trait),name,'#'+e.target].filter(Boolean).join(' ');
    return {source:sourceName(e.id,r.profile),target};
  }
  if (e.type==='wound') {
    const name = e.id==='boss' ? bossName(r) : e.id, move = attackNote(r.boss,e,r.profile);
    return {source:move && move.name!==name ? name+' · '+move.name : name,target:'Hero'};
  }
  const set=pathSet(e.id);
  return {source:set.name,target:e.type==='four'?set.four:set.metric};
}

function attempt(r,label,alt,count,step) {
  if (!r) return null;
  const {skipped,rows} = labEvents(r);
  const info = {label,alt,build:labTitle(r.sandbox.build),level:r.sandbox.build.level,
    encounter:labTargetName(r.sandbox.target),mixed:r.sandbox.changedAt!=null};
  const events = rows.map(e=>({...e,...describe(r,e),run:info,interval:eventBin(e.at,step,count)}));
  return {skipped,label,events};
}

export function eventBook(r,q,current,other,trace) {
  const runs=[attempt(r,current,false,trace.current.length,trace.step),
    attempt(q,other,true,trace.other.length,trace.step)].filter(Boolean);
  // Ties retain the actual call order in each attempt. Never join on
  // displayed timestamps, which are rounded to the nearest millisecond.
  const events=runs.flatMap(run=>run.events).sort((a,b)=>a.at-b.at);
  return {runs,events};
}

export function selectEvents(events,interval,filter) {
  return events.filter(e=>(interval==null || interval===e.interval) &&
    (filter==='all' || filter===e.type || filter==='crit' && e.crit ||
      filter==='sets' && (e.type==='trigger' || e.type==='four')));
}

const csv = value => {
  if (value==null) return '';
  if (typeof value==='number') return String(value);
  const text=String(value);
  return '"'+(/^[\s]*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"';
};
export function eventCSV(rows) {
  const head='Attempt,Sequence,Seconds,Build,Level,Encounter,Mixed,Event,Source,Target_or_effect,Amount,Critical,Raw_incoming,Prevented';
  const lines=rows.map(({run,number,at,type,source,target,amount,crit,raw,prevented})=>
    [run.label,number,Number(at.toFixed(6)),run.build,run.level,run.encounter,+run.mixed,type,
      source,target,amount,type==='hit'?+crit:null,raw,prevented].map(csv).join(','));
  return [head,...lines,''].join('\r\n');
}
function save(book) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',eventCSV(book.events)],{type:'text/csv;charset=utf-8'}));
  link.download='cirrus-hit-log'+(book.runs.length>1?'-comparison':'')+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}

function eventRow(e) {
  const type=e.crit?'crit':e.type;
  const amount=(type==='wound'?'−':type==='trigger' || type==='four'?'×':'')+number(e.amount);
  const detail=type==='wound' && e.prevented ? ' · '+number(e.prevented)+' prevented' : '';
  return `<li class="event-${type}">
    <span><b class="${e.run.alt?'trace-other':'trace-main'}">${e.run.label}</b><small>${when(e.at)}</small></span>
    <span>${e.source}<small>${e.target}${detail}</small></span>
    <span><b>${amount}</b><small>${kinds[type]}</small></span></li>`;
}

// Build the detailed log on demand. No sequence sorting or table creation
// is needed to open a normal report or drag across its overview.
export function mountEvents(root,r,q,current,other,trace) {
  const totals=root.querySelector('.trace-detail'), log=root.querySelector('.trace-events');
  const toggle=root.querySelector('.trace-log'), summary=root.querySelector('.trace-totals');
  const foot=root.querySelector('.report-foot');
  let book, interval, filter, all, page, list, previous, next, heading;
  function draw() {
    const rows=selectEvents(book.events,all.checked?null:interval,filter.value);
    const start=page*perPage, end=Math.min(rows.length,start+perPage);
    const a=trace.current[interval], b=trace.other[interval];
    const until=Math.max(a?.end || 0,b?.end || 0);
    const span=until?number(interval*trace.step)+'–'+number(until)+'s':
      a?.hits || b?.hits?'First hit':'Before first hit';
    const label=all.checked?'Entire fight':span;
    heading.textContent=label+' · '+(rows.length?(start+1)+'–'+end+' of '+rows.length:'No matches');
    list.innerHTML=rows.slice(start,end).map(eventRow).join('');
    previous.disabled=!page;
    next.disabled=end>=rows.length;
  }
  function init() {
    book=eventBook(r,q,current,other,trace);
    const missing=book.runs.filter(run=>run.skipped)
      .map(run=>run.label+' · '+number(run.skipped)+' earlier events omitted.').join(' ');
    log.innerHTML=`<div class="trace-toolbar event-controls">
      <select aria-label="Filter hit log">${Object.entries(filters).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
      <label><input type="checkbox"> All intervals</label>
      <button class="event-save quiet" ${book.events.length?'':'disabled'}>Save all · CSV</button>
      </div>
      ${missing?`<p class="trace-note">${missing} Totals cover the whole fight.</p>`:''}
      <div class="trace-scrub">
        <button class="quiet" aria-label="Previous log page">‹</button>
        <span aria-live="polite"></span>
        <button class="quiet" aria-label="Next log page">›</button>
      </div><ol class="event-list"></ol>
      <p class="report-foot">Time starts at the first hit in dummy trials. Target numbers follow the first hit on each enemy. CSV includes all retained events${q?' for both attempts':''}, regardless of filters.</p>`;
    filter=log.querySelector('select');
    all=log.querySelector('input');
    heading=log.querySelector('.trace-scrub span');
    list=log.querySelector('ol');
    [previous,next]=log.querySelectorAll('.trace-scrub button');
    filter.onchange=all.onchange=()=>{page=0; draw();};
    previous.onclick=()=>{page--; draw();};
    next.onclick=()=>{page++; draw();};
    log.querySelector('.event-save').onclick=()=>save(book);
  }
  function show(on) {
    totals.hidden=foot.hidden=on;
    log.hidden=!on;
    summary.setAttribute('aria-pressed',!on);
    toggle.setAttribute('aria-pressed',on);
    if (!on) return;
    if (!book) init();
    page=0;
    draw();
  }
  toggle.onclick=()=>show(true);
  summary.onclick=()=>show(false);
  return i=>{
    interval=i;
    if (log.hidden) return;
    all.checked=false;
    page=0;
    draw();
  };
}
