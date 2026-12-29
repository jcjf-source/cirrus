// A cumulative snapshot at each boundary gives us the attacks, wounds and
// set triggers in that interval without retaining enemies or sampling every
// hit. Timed tests keep 1 s resolution. Free practice and long boss fights
// merge adjacent pairs as they grow, keeping at most 60 snapshots per run.
import { dummyCourt } from './lab_targets.js';

// Dummy clocks start at first contact. Preserve the preparation a player
// performed without treating a flask or roll at rest as a measured action.
export function supportLog(r) {
  const lab=r.sandbox;
  if (!lab || r.hits || lab.added || !dummyCourt(lab.target)) return r;
  return lab.preparation ??= {healing:0,dodges:0,perfects:0};
}

const logs=new WeakMap(), limit=60, epsilon=1e-8;
const fields=['damage','taken','healing','hits','crits','prevented'];
const damageBy=rows=>Object.fromEntries(Object.entries(rows || {}).map(([id,row])=>[id,row.damage]));
function sample(r) {
  return {damage:r.damage,taken:r.taken,healing:r.healing,hits:r.hits,crits:r.crits,prevented:r.prevented,
    sets:{...r.pathSets},fourPiece:{...r.fourPiece},attacks:damageBy(r.outgoing),wounds:damageBy(r.incoming)};
}
// A hit exactly at a boundary enters the next interval, except when
// it's also the final instant of the report. There is no extra empty bin.
export function eventBin(seconds,step,count) {
  return Math.min(count-1,countAt(seconds,step));
}
function countAt(seconds,step) {
  return Math.floor((seconds+epsilon)/step);
}
export function markLabTime(r) {
  if (r.seconds<1-epsilon) return;
  let log=logs.get(r);
  if (!log) logs.set(r,log={step:1,ends:[]});
  while (r.seconds>log.step*limit+epsilon) {
    log.ends=log.ends.filter((_,i)=>i%2);
    log.step*=2;
  }
  const count=countAt(r.seconds,log.step);
  if (count<=log.ends.length) return;
  // The combat clock advances before an update. If a stalled frame
  // crosses several boundaries, no extra hits occurred between them.
  const snap=sample(r);
  while (log.ends.length<count) log.ends.push(snap);
}

function delta(now,before) {
  const row={};
  for (const [id,total] of Object.entries(now)) {
    const gain=total-(before?.[id] || 0);
    if (gain>0) row[id]=gain;
  }
  return row;
}
function bins(r,step) {
  // A hostile omen or a missed set attack can leave real events in
  // a dummy trial before the outgoing damage clock ever starts.
  if (!r || !(r.seconds>0 || r.hits>0 || r.recent?.length || r.pathSets || r.fourPiece)) return [];
  const log=logs.get(r);
  const rows=[];
  const count=Math.max(1,Math.ceil((r.seconds-epsilon)/step));
  let previous={};
  for (let i=0;i<count;i++) {
    const final=i+1===count;
    const snap=final ? sample(r) : log?.ends[(i+1)*step/log.step-1] || previous;
    const row={start:i*step,end:final?r.seconds:(i+1)*step};
    for (const key of fields) row[key]=(snap[key] || 0)-(previous[key] || 0);
    for (const key of ['sets','fourPiece','attacks','wounds']) row[key]=delta(snap[key] || {},previous[key]);
    row.triggers=Object.values(row.sets).reduce((n,x)=>n+x,0);
    row.finishes=Object.values(row.fourPiece).reduce((n,x)=>n+x,0);
    rows.push(row);
    previous=snap;
  }
  return rows;
}
// Both attempts always use the same horizontal scale. An attempt that
// finished earlier has no data after its last hit window.
export function labTrace(r,q) {
  let step=Math.max(logs.get(r)?.step || 1,logs.get(q)?.step || 1);
  const duration=Math.max(r.seconds,q?.seconds || 0);
  while (duration>step*limit+epsilon) step*=2;
  return {step,current:bins(r,step),other:bins(q,step)};
}

// Compact columns keep a six-attempt export small enough to import as a
// setup file, even for a long encounter with several different attacks.
export function traceData(r) {
  const {step,current}=labTrace(r);
  const keys=Object.keys(r.pathSets || {}), four=Object.keys(r.fourPiece || {});
  return {step,columns:['end',...fields,...keys.map(id=>'set.'+id),...four.map(id=>'four.'+id)],
    rows:current.map(row=>[row.end,...fields.map(k=>row[k]),...keys.map(id=>row.sets[id] || 0),
      ...four.map(id=>row.fourPiece[id] || 0)])};
}
