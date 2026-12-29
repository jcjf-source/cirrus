// A paused Sandbox report can compare two rotations on one clock. Show
// raw totals for each interval, including a partial last interval. No part
// of a short encounter is extrapolated into a full second.
import { labTrace } from './lab_trace.js';
import { mountEvents } from './lab_event_view.js';
import { labTitle } from './lab_model.js';
import { sourceName } from './combat_report.js';
import { pathSet } from './set_catalogue.js';
import { BOSSES } from './bosses.js';

const number=n=>Math.round(n).toLocaleString('en-GB');
const seconds=n=>n>0 && n<.01?'<0.01':String(Number(n.toFixed(2)));
const span=row=>row.end===0?(row.hits?'First hit · 0s':'Before first hit · 0s'):seconds(row.start)+'–'+seconds(row.end)+'s';
const measures={damage:'Damage',hits:'Hits',triggers:'Set triggers',finishes:'Four-piece effects',taken:'Life lost',healing:'Healing'};
const singular={hits:'hit',triggers:'set trigger',finishes:'four-piece effect'};
const unit=(row,key)=>row[key]===1 && singular[key] || measures[key].toLowerCase();
const biggest=values=>values.indexOf(Math.max(...values));
const rows=(trace)=>Math.max(trace.current.length,trace.other.length);
const empty='No combat time yet. Land a hit to start a dummy test.';

function legend(r,label,alt) {
  if (!r) return '';
  return `<b class="${alt?'trace-other':'trace-main'}">${label} · ${r.sandbox.changedAt!=null?'Mixed · ':''}${labTitle(r.sandbox.build)} · ${seconds(r.seconds)}s</b>`;
}
function bar(row,key,max,alt) {
  if (!row) return '<i class="trace-ended"></i>';
  const amount=row[key];
  return `<i class="${alt?'trace-other':'trace-main'}" style="height:${amount?100*amount/max:0}%"></i>`;
}
function chart(trace,key) {
  const count=rows(trace);
  const max=Math.max(...trace.current.map(r=>r[key]),...trace.other.map(r=>r[key]));
  const bars=Array.from({length:count},(_,i)=>{
    const a=trace.current[i], b=trace.other[i];
    return `<span data-bin="${i}">${bar(a,key,max,false)}${trace.other.length?bar(b,key,max,true):''}</span>`;
  }).join('');
  const end=Math.max(trace.current.at(-1)?.end || 0,trace.other.at(-1)?.end || 0);
  return `<div class="trace-plot" aria-hidden="true">${bars}</div>
    <div class="trace-scale"><span>0s</span><span>${trace.step}s intervals · High ${number(max)}</span><span>${seconds(end)}s</span></div>`;
}
function breakdown(r,row,label,alt,key) {
  if (!r) return '';
  const heading=`<b class="${alt?'trace-other':'trace-main'}">${label}</b>`;
  if (!row) return `<div>${heading}<p>Attempt ended</p></div>`;
  const byDamage=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  const line=(name,value)=>`<div class="trace-line"><span>${name}</span><b>${number(value)}</b></div>`;
  const attacks=byDamage(row.attacks).map(([id,value])=>line(sourceName(id,r.profile),value));
  const wounds=byDamage(row.wounds).map(([id,value])=>line(id==='boss'?BOSSES[r.boss]?.name.split(', ')[0] || 'Boss':id,value));
  const sets=Object.entries(row.sets).map(([id,n])=>line(pathSet(id).metric,n));
  const four=Object.entries(row.fourPiece).map(([id,n])=>line(pathSet(id).four,n));
  const listed=(title,items)=>items.length ? `<h4>${title}</h4>${items.join('')}` : '';
  const dealt=listed('Damage by source',attacks), lost=listed('Life lost to',wounds);
  return `<div>${heading} · ${span(row)}
    <h3>${number(row[key])} <small>${unit(row,key)}</small></h3>
    <p>${number(row.hits)} ${row.hits===1?'hit':'hits'} · ${number(row.crits)} critical · ${number(row.taken)} lost · ${number(row.healing)} healed</p>
    ${listed('Set triggers',sets)}${listed('Four-piece effects',four)}${key==='taken'?lost+dealt:dealt+lost}</div>`;
}

export function mountTimeline(root,r,q,current,other,warning) {
  const trace=labTrace(r,q);
  if (!rows(trace)) {
    root.innerHTML=`<p>${empty}</p>`;
    return;
  }
  root.innerHTML=`<div class="trace-labels">${legend(r,current,false)}${legend(q,other,true)}</div>
    ${warning?`<p class="trace-note">${warning}</p>`:''}
    <div class="trace-toolbar">
      <label>Show <select aria-label="Timeline metric">${Object.entries(measures).map(([key,name])=>
        `<option value="${key}">${name}</option>`).join('')}</select></label>
      <button class="quiet trace-peak"></button>
    </div>
    <div class="trace-chart"></div>
    <div class="trace-scrub">
      <button class="quiet" aria-label="Previous interval">‹</button>
      <input aria-label="Fight interval" type="range" min="0" max="${rows(trace)-1}" step="1">
      <button class="quiet" aria-label="Next interval">›</button>
    </div>
    <div class="trace-switch" role="group" aria-label="Interval details">
      <button class="quiet trace-totals" aria-pressed="true">Totals</button>
      <button class="quiet trace-log" aria-pressed="false">Hit log</button>
    </div>
    <div class="trace-detail" aria-live="polite"></div>
    <div class="trace-events" hidden></div>
    <p class="report-foot">Select an interval for its total damage, hits, set triggers and life lost. The last interval can be shorter. Long fights group adjacent seconds.</p>`;
  const $=sel=>root.querySelector(sel), select=$('select'), slider=$('input'), peak=$('.trace-peak');
  const [back,next]=root.querySelectorAll('.trace-scrub button');
  const events=mountEvents(root,r,q,current,other,trace);
  let index, high;
  function choose(i) {
    if (i===index || i<0 || i>=rows(trace)) return;
    const key=select.value, a=trace.current[i], b=trace.other[i];
    index=i;
    events(i);
    back.disabled=!i;
    next.disabled=i>=rows(trace)-1;
    slider.value=i;
    const hint=(row,label)=>label+' '+(row?span(row)+' · '+number(row[key])+' '+unit(row,key):'ended');
    slider.setAttribute('aria-valuetext',hint(a,current)+(q?', '+hint(b,other):''));
    root.querySelector('.trace-here')?.classList.remove('trace-here');
    $('[data-bin="'+i+'"]').classList.add('trace-here');
    $('.trace-detail').innerHTML=breakdown(r,a,current,false,key)+breakdown(q,b,other,true,key);
  }
  function show() {
    const key=select.value;
    const bins=trace.current.length ? trace.current : trace.other;
    high=biggest(bins.map(row=>row[key]));
    peak.textContent='Peak · '+span(bins[high]);
    peak.disabled=!bins[high][key];
    peak.title='Go to the peak for '+(trace.current.length?current:other);
    $('.trace-chart').innerHTML=chart(trace,key);
    const previous=index;
    index=undefined;
    choose(previous ?? high);
  }
  select.onchange=show;
  slider.oninput=()=>choose(slider.valueAsNumber);
  back.onclick=()=>choose(index-1);
  next.onclick=()=>choose(index+1);
  peak.onclick=()=>choose(high);
  const plot=$('.trace-chart');
  function follow(e) {
    const rect=$('.trace-plot').getBoundingClientRect();
    choose(Math.max(0,Math.min(rows(trace)-1,Math.floor((e.clientX-rect.left)*rows(trace)/rect.width))));
  }
  plot.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    plot.setPointerCapture(e.pointerId);
    follow(e);
  };
  plot.onpointermove=e=>{ if (plot.hasPointerCapture(e.pointerId)) follow(e); };
  show();
}
