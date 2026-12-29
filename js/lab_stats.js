// Compare the paused draft with the hero in the court or either saved
// build. Compute both at the draft encounter's threat, including armour.
import { className, weaponName } from './data.js';
import { pathId } from './paths.js';
import { seal } from './path_art.js';
import { heroSheet } from './sheet.js';
import { sheetSections, outfitSummary } from './stat_panel.js';
import { inLabBook, labSheet, labTitle } from './lab_model.js';
import { hasLabPatron,labPatronName,labScale } from './lab_targets.js';
import { PATRONS } from './roster.js';

export function labProfile(build,threat,live,target={sun:'practice'}) {
  const {hero}=labSheet(build,live);
  const sheet=inLabBook(hero,live,()=>heroSheet(hero,threat,labScale(target)));
  const patron=labPatronName(build.patron), active=hasLabPatron(target);
  if (active) sheet.powers={patron:{name:'Patron · '+patron,
    text:PATRONS[build.patron || 'stolen']+' on a perfect finisher.'},...sheet.powers};
  // A star at the same coordinate, a fragment on the same key or a named
  // item with a shared ID may grant different powers to different classes.
  const powers=Object.fromEntries(Object.entries(sheet.powers).map(([key,power])=>
    [JSON.stringify([key,power.name,power.text]),power]));
  return {hero,title:labTitle(build),patron,active,sheet:{...sheet,powers}};
}

export function labSection(tab,now,before,changes,previous,live) {
  const cross=before && before.hero.job!==now.hero.job;
  if (cross && tab==='skills') {
    // Q on two classes can have entirely different units and timing.
    const block=(profile,label)=>inLabBook(profile.hero,live,()=>
      `<h3 class="lab-skill-heading">${label} · ${profile.title}</h3>${sheetSections.skills(profile.sheet)}`);
    return block(now,'Draft')+block(before,previous);
  }
  const old=before?.sheet;
  const ref=cross && tab==='attributes' ? {...old,groups:{
    ...old.groups,[weaponName(now.hero)]:old.groups[weaponName(before.hero)]
  }} : old;
  return inLabBook(now.hero,live,()=>sheetSections[tab](now.sheet,ref,!!ref && changes,null,previous));
}

export function openLabStats(build,current,memories,threat,live,target) {
  if (document.getElementById('stat-sheet')) return;
  const now=labProfile(build,threat,live,target);
  const profiles=Object.entries({'In court':current,...memories})
    .filter(([,b])=>b).map(([name,b])=>({name,profile:labProfile(b,threat,live,target)}));
  const box=document.createElement('dialog');
  box.id='stat-sheet';
  box.setAttribute('aria-labelledby','sheet-title');
  box.innerHTML=`<div class="report-top"><h2 id="sheet-title">${className(now.hero)} stats</h2>
      <button id="sheet-close" aria-label="Close stats"></button></div>
    <div class="sheet-scroll scroll">
      <div class="sheet-heading">${seal(pathId(now.hero))}<div>
        <small>Draft · Level ${build.level} · Threat ${threat+1}</small><h3>${now.title}</h3></div></div>
      <div class="lab-against"><label>Compare with<select id="lab-compare">
        <option value="-1">No comparison</option>
        ${profiles.map(({name,profile:p},i)=>`<option value="${i}">${name} · Lv ${p.hero.lvl} · ${p.title}</option>`).join('')}
      </select></label><label hidden><input type="checkbox" id="only-changes">Changes only</label></div>
      <div class="sheet-tabs" role="group" aria-label="Stat categories">
        <button data-sheet="attributes">Attributes</button><button data-sheet="skills">Skills</button><button data-sheet="powers">Powers</button>
      </div>
      <p class="sheet-explain">Permanent stats at the selected threat. Select a row to see its sources.</p>
      <div id="lab-outfit"></div><div id="sheet-rows"></div>
    </div>`;
  document.body.append(box);
  const find=selector=>box.querySelector(selector);
  const compare=find('#lab-compare'), filter=find('#only-changes');
  let tab='attributes';
  const draw=()=>{
    const reference=profiles[Number(compare.value)], before=reference?.profile;
    filter.parentNode.hidden=!before || (tab==='skills' && before.hero.job!==now.hero.job);
    const changed=before && before.patron!==now.patron;
    const from=changed?before.patron+' → ':'';
    const note=changed || !now.active ? `<p class="sheet-explain">Patron · ${from}${now.patron}${now.active?'':' · Miracles off for this encounter'}</p>` : '';
    find('#lab-outfit').innerHTML=note+outfitSummary(now.sheet,before?.sheet);
    const html=labSection(tab,now,before,filter.checked,reference?.name,live);
    find('#sheet-rows').innerHTML=html || '<p class="sheet-explain">No changes in this category.</p>';
    for (const b of box.querySelectorAll('[data-sheet]')) b.setAttribute('aria-pressed',b.dataset.sheet===tab);
  };
  for (const b of box.querySelectorAll('[data-sheet]')) b.onclick=()=>{tab=b.dataset.sheet;draw();};
  filter.onchange=compare.onchange=draw;
  find('#sheet-close').onclick=()=>box.close();
  box.onclose=()=>box.remove();
  draw();
  box.showModal();
}
