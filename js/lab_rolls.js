import { itemsFor, itemLines, RARITY, TEMPER_MAX } from './data.js';
import { itemArt, glyph } from './icons.js';
import { labSlot, labOptions, labRoll, LAB_MAX_IL } from './lab_gear.js';
import { pathSet, setMatches } from './set_catalogue.js';
import { PATHS } from './paths.js';

const families={ empty:'Unequipped', base:'Ordinary bases', starter:'Starting weapon', set:'Sets', myth:'Mythics', signature:'Boss signatures', trophy:'Trophies' };
const qualityButtons = attr => [0,50,100].map((n,i)=>
  `<button data-${attr}="${n}" class="quiet">${['Min','Mid','Max'][i]}</button>`).join('');
export const option = (key,name,same) => `<option value="${key}"${key===same?' selected':''}>${name}</option>`;
const title = label=>label[0].toUpperCase()+label.slice(1);
const printed = (row,k) => Number((row[k]*(row.percent ? 100 : 1)).toFixed(4));
const units = row=>row.percent ? '%' : '';
const fmt = (row,k)=>printed(row,k).toLocaleString('en-GB',{maximumFractionDigits:4})+units(row);
function itemChoices(hero,slot,recipe) {
  const list=labOptions(hero,slot);
  return Object.entries(families).map(([kind,name])=>{
    const options=list.filter(o=>o.kind===kind).map(o=>option(o.key,
      [o.name,o.group].filter(Boolean).join(' · '),recipe.key));
    return options.length ? `<optgroup label="${name}">${options.join('')}</optgroup>` : '';
  }).join('');
}
function baseDetails(hero,{item,recipe}) {
  const text=itemLines(item,0,hero).filter(l=>['imp','base','power','signature','trophy'].includes(l.kind)).map(l=>l.text);
  if (recipe.raisedFrom || recipe.raisedVia) {
    const stages=[recipe.raisedFrom||1,recipe.raisedVia,recipe.il].filter(Boolean);
    text.push('Forge replay · Lv '+stages.join(' → '));
  }
  return text.join(' · ');
}
function line(row,model,stats) {
  const {key, label, pct} = row, {recipe,pool} = model;
  const index=recipe.affixes.indexOf(key);
  const name = title(label);
  const choose = index<0 ? `<span>${name}</span>` :
    `<select aria-label="Affix ${index+1}" data-affix="${index}">
    ${pool.filter(k=>k===key||!recipe.affixes.includes(k)).map(k=>option(k,title(stats[k][0]),key)).join('')}</select>`;
  const fixed = row.lo===row.hi;
  const recut = recipe.rerolled?.[key];
  return `<div class="lab-roll">
    <div>${choose}<small>${fixed?'Fixed value':fmt(row,'lo')+' – '+fmt(row,'hi')}${recut?' · Recut Lv '+recut:''}</small></div>
    <input type="range" data-slide="${key}" min="0" max="100" step="0.1" value="${pct}" aria-label="${name} roll quality" aria-valuetext="${fmt(row,'value')}" ${fixed?'disabled':''}>
    <label class="lab-entry"><input aria-label="${name} value" type="number" step="any" inputmode="decimal" min="${printed(row,'lo')}" max="${printed(row,'hi')}" value="${printed(row,'value')}" data-value="${key}" ${fixed?'disabled':''}>${units(row)}</label></div>`;
}

export function rollPanel(hero,build,slot) {
  const {SLOTS,STAT}=itemsFor(hero);
  const model=labSlot(hero,slot,build.recipes[slot]);
  const {recipe,item,option:part,rolls,imprints}=model;
  const suit=pathSet(item?.set);
  const pieces=Object.keys(SLOTS).map(key=>{
    const it=hero.gear[key];
    return `<button data-slot="${key}" aria-pressed="${key===slot}" title="${it?.name||'Empty'}">
      ${it?itemArt(key,it.base,it.rarity===3 && it.myth,it.set):glyph('gear')}
      <span>${SLOTS[key]}</span></button>`;
  }).join('');
  return `<div class="lab-slot-grid" role="group" aria-label="Equipment slots">${pieces}</div>
    <div class="lab-gear-sheet">
      <div class="lab-toolbar">
        <label class="lab-grow">${SLOTS[slot]}<select id="lab-piece">${itemChoices(hero,slot,recipe)}</select></label>
        ${part.kind==='base'?`<label>Rarity<select id="lab-rarity">${RARITY.slice(0,3).map((r,i)=>option(i,r.name,recipe.rarity)).join('')}</select></label>`:''}
        ${item ? `<label>Item level<input type="number" inputmode="numeric" id="lab-il" min="${part.minIl}" max="${LAB_MAX_IL}" value="${recipe.il}"></label>
        ${item.arm||item.dmg?`<label>Temper<select id="lab-temper">${Array.from({length:TEMPER_MAX+1},(_,i)=>option(i,'+'+i,recipe.temper)).join('')}</select></label>`:''}` : ''}
      </div>
      ${item ? `
      <div class="lab-roll-head">${itemArt(slot,item.base,item.rarity===3 && item.myth,item.set)}<div>
        <h3>${item.name}</h3>
        ${suit?`<small>${suit.name} · ${PATHS[hero.job][suit.path].name}${setMatches(suit,hero)?'':' · Dormant'}</small>`:''}
        <p id="lab-roll-base">${baseDetails(hero,model)}</p>
      </div></div>
      ${rolls.length?`<div class="lab-toolbar">
      ${part.lines.length>1?`<label>Affixes<select id="lab-lines">${part.lines.map(n=>option(n,n,recipe.count)).join('')}</select></label>`:''}
      ${imprints.length?`<label class="lab-grow">Mythic imprint<select id="lab-imprint">${option('','None',recipe.imprint)}${imprints.map(m=>option(m.id,m.name,recipe.imprint)).join('')}</select></label>`:''}
      <div><small>Piece quality</small><div class="lab-seg">${qualityButtons('quality')}</div></div>
      </div>
      <div class="lab-roll-list">${rolls.map(r=>line(r,model,STAT)).join('')}</div>`:''}`:'<p>Choose an item to edit this slot.</p>'}
    </div>
    <div class="lab-toolbar lab-whole"><div class="lab-grow"><b>Entire outfit</b><small>Keep the current affixes and powers.</small></div>
      <button class="quiet" data-all-level>All Lv ${item?.il || build.il}</button>
      <div class="lab-seg">${qualityButtons('all-quality')}</div></div>`;
}

// Invert the actual rounded roll, including the game's percent and flat
// breakpoints. An illegal value resolves to the nearest legal result.
export function exactRoll(hero,slot,recipe,key,value) {
  const read=pct=>{
    const trial={...recipe,rolls:{...recipe.rolls,[key]:pct}};
    const row=labSlot(hero,slot,trial).rolls.find(r=>r.key===key);
    return { pct, value:printed(row,'value') };
  };
  const first=read(0), last=read(100);
  if (value<=first.value) return 0;
  if (value>=last.value) return 100;
  let lo=0,hi=100,best=first;
  for (let i=0; i<46; i++) {
    const mid=read((lo+hi)/2);
    if (Math.abs(value-mid.value)<Math.abs(value-best.value)) best=mid;
    if (mid.value===value) break;
    if (mid.value<value) lo=mid.pct;
    else hi=mid.pct;
  }
  return best.pct;
}

export function editRoll(build,slot,el,event) {
  const r=build.recipes[slot], {affix,slide,value,quality,allQuality,allLevel}=el.dataset;
  if (event==='input' && !slide || event==='change' && slide) return;
  if (slide || value) {
    const k=slide || value;
    if (Number.isFinite(el.valueAsNumber)) r.rolls[k]=slide ? el.valueAsNumber : exactRoll(build,slot,r,k,el.valueAsNumber);
    return 'slider';
  }
  if (allQuality!==undefined || allLevel!==undefined) {
    for (const [s,recipe] of Object.entries(build.recipes)) {
      const next=allLevel!==undefined ? {...recipe,il:r.key==='empty'?build.il:r.il} : labRoll(recipe,+allQuality);
      build.recipes[s]=labSlot(build,s,next).recipe;
    }
    if (allLevel!==undefined && r.key!=='empty') build.il=r.il;
    return 'gear';
  }
  let next={...r};
  if (el.id==='lab-piece') {
    next={ key:el.value, il:el.value==='starter'?1:r.key==='empty'?build.il:r.il };
    if (el.value.startsWith('base:') && r.key.startsWith('base:')) {
      next.rarity=r.rarity;
      next.count=r.count;
    }
  }
  else if (el.id==='lab-rarity') {
    next.rarity=+el.value;
    delete next.raisedFrom;
    delete next.raisedVia;
    delete next.rerolled;
  }
  else if (el.id==='lab-il') next.il=Number.isFinite(el.valueAsNumber)?el.valueAsNumber:r.il;
  else if (el.id==='lab-temper') next.temper=+el.value;
  else if (el.id==='lab-lines') next.count=+el.value;
  else if (el.id==='lab-imprint') next.imprint=el.value;
  else if (affix!==undefined) next.affixes[+affix]=el.value;
  else if (quality!==undefined) next=labRoll(r,+quality);
  else return;
  build.recipes[slot]=labSlot(build,slot,next).recipe;
  return 'gear';
}
export function updateRoll(body,build,slot,el) {
  const key=el.dataset.slide||el.dataset.value;
  const model=labSlot(build,slot,build.recipes[slot]);
  const row=model.rolls.find(r=>r.key===key);
  const range=body.querySelector(`[data-slide="${key}"]`);
  if (range!==el) range.value=row.pct;
  range.setAttribute('aria-valuetext',fmt(row,'value'));
  body.querySelector(`[data-value="${key}"]`).value=printed(row,'value');
  body.querySelector('#lab-roll-base').textContent=baseDetails(build,model);
}
