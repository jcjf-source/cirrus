// Read the exact spawn recipe, including weapons with the same name and
// level but different rolls. Never consult the current worn inventory.
import { labSlot } from './lab_gear.js';
import { speedLabel } from './lab_clock.js';
import { hitLabels } from './lab_hits.js';
import { LAB_SUNS, dummyCourt, labDuration, foesIn, hasLabPatron, labPatronName, labOmens, labGroupName, scaleLabel } from './lab_targets.js';
import { omenName } from './fragments.js';
import { itemsFor } from './data.js';

const number = v=>v.toLocaleString('en-GB',{maximumFractionDigits:4});
const valueOf = row=>number(row.percent?row.value*100:row.value)+(row.percent?'%':'');
export function labReport(lab, comparison) {
  if (!lab) return '';
  const {build,target,rules,start,added,alreadyHere}=lab;
  const prep=lab.preparation;
  const before=prep && [prep.healing?number(prep.healing)+' active healing':'',
    prep.dodges?number(prep.dodges)+' dodges':''].filter(Boolean).join(' · ');
  const kit=itemsFor(build);
  const extra=[rules.coach?'Combat prompts':'',rules.infinite?'Refill resources':'',rules.haste?'No cooldowns':'',rules.wide?'Wide camera':''].filter(Boolean);
  if (rules.speed) extra.push(speedLabel(rules.speed));
  if (rules.frames) extra.push('Frame controls · '+(lab.steps || 0)+(lab.steps===1?' step':' steps'));
  const total=foesIn(target);
  const actual=lab.placed || target.packs;
  const partial=lab.placed && actual.reduce((sum,p)=>sum+p.count,0)!==total;
  const roster=groups=>groups.map(labGroupName).join(' · ') || 'None';
  const conditions=['Layout '+target.seed,...extra,...hitLabels(rules),LAB_SUNS[target.sun]];
  if (target.reference) conditions.push(scaleLabel(target));
  if (hasLabPatron(target)) conditions.push(labPatronName(build.patron));
  conditions.push(...labOmens(target).map(omenName));
  if (target.type==='boss') conditions.push(target.bossHp+'× boss life');
  if (target.type==='pack') {
    conditions.push(target.distance+' m');
    if (!dummyCourt(target)) conditions.push(target.hp+'× life');
    if (target.packs.some(p=>p.kind==='dummy')) conditions.push('Dummy at '+target.dummyLife+'%');
    if (labDuration(target)) conditions.push(target.timer+'s test');
  }
  const startText=[`${number(start.life)}/${number(start.max)} life`,`${number(start.umbra)} Umbra`];
  if (build.job==='penitent') startText.push(start.souls+' souls');
  const rows=Object.entries(build.recipes).map(([slot,recipe])=>{
    const {item,rolls}=labSlot(build,slot,recipe);
    const before=comparison?.build?.recipes[slot];
    // A shared weapon recipe can mean a sword, a bow or a bell.
    const diff=before && (recipe.key!=='empty' || before.key!=='empty') && ((slot==='sword' && comparison.build.job!==build.job) ||
      JSON.stringify(before)!==JSON.stringify(recipe));
    const lines=rolls.map(row=>row.label+' '+valueOf(row));
    const power=kit.MYTHICS.find(m=>m.id===recipe.imprint);
    if (power) lines.push(power.name);
    return `<div><b>${item ? item.name+' · Lv '+item.il+(item.temper?' +'+item.temper:'') : kit.SLOTS[slot]+' · Empty'}</b>
      ${diff?'<span>Changed</span>':''}
      ${lines.length?`<p>${lines.join(' · ')}</p>`:''}</div>`;
  }).join('');
  return `<details class="report-context lab-report"><summary>Sandbox · Starting gear and rolls</summary>
    <p>${startText.join(' · ')} · ${number(lab.sheetDps)} sheet DPS</p>
    <p>${conditions.join(' · ')}</p>
    ${lab.changedAt!=null?`<p>Build changed at ${number(lab.changedAt)}s. Load setup restores the opening build.</p>`:''}
    ${before? `<p>Before first hit · ${before}</p>` : ''}
    ${target.type==='pack'?`<p>${added?'Added':'Pack'} · ${roster(actual)}</p>`:''}
    ${partial?`<p>Requested · ${roster(target.packs)}</p>`:''}
    ${added?`<p>${added} of ${total} added to ${alreadyHere} survivors. Loading this setup starts a fresh pack.</p>`:''}
    <div>${rows}</div>
  </details>`;
}
