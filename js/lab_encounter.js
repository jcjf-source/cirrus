import { LAB_BOSSES, LAB_ENEMIES, LAB_TIER, LAB_TIMES, LAB_SUNS, LAB_OMENS, picksOmens, dummyCourt, foesIn,
  hasLabPatron, labPatronName, labThreat, labOmens, referenceDrop, labScale, scaleLabel } from './lab_targets.js';
import { LAB_MAX_IL } from './lab_gear.js';
import { realmById } from './realms.js';
import { OMENS, TRAITS } from './data.js';
import { PATRONS } from './roster.js';
import { LAB_SPEEDS, speedLabel, clockKeys } from './lab_clock.js';
import { LAB_WEAPON,LAB_CRITS } from './lab_hits.js';
import { foeArt, bossArt, glyph } from './icons.js';
import { option } from './lab_rolls.js';

function scaling(t,level) {
  const factor=labScale(t), base=referenceDrop(t);
  const status=factor>1?scaleLabel(t):'Normal · 1×';
  return `<div class="lab-scaling">
    <div class="lab-toolbar">
      <label>Gear reference<input type="number" id="lab-reference" data-target="reference" min="0" max="${LAB_MAX_IL}" inputmode="numeric" value="${t.reference || 0}"></label>
      <button class="quiet" id="lab-match">Use weapon Lv ${level}</button>
      <button id="lab-unscale" aria-pressed="${!t.reference}">Normal</button>
      <b class="lab-scale-value">${status}</b>
    </div>
    <small>0 keeps normal difficulty. Above this court’s Tier ${LAB_TIER+1} drop (Lv ${base}), raise enemy life, damage and the armour needed to halve a hit. Switching builds keeps the same reference.</small>
  </div>`;
}

function bosses(target) {
  const chosen=LAB_BOSSES.find(b=>b.id===target.boss);
  return `<div class="lab-toolbar">
      <label class="lab-grow">Search ${LAB_BOSSES.length} bosses<input type="search" id="lab-search" placeholder="Name, court or realm" autocomplete="off"></label>
      <label>Boss life (×)<input type="number" data-target="bossHp" inputmode="numeric" min="1" max="100" value="${target.bossHp}"></label>
      <div class="lab-chosen">${bossArt(target.boss)}<div><small>Selected</small><b>${chosen.name.split(', ')[0]}</b></div></div>
    </div>
    <div class="lab-boss-list" role="group" aria-label="Boss roster">
      ${LAB_BOSSES.map(({id,name,node})=>`<button data-boss="${id}" aria-pressed="${id===target.boss}">
        ${bossArt(id)}<span><b>${name}</b><small>${realmById[node.realm].name} · ${node.name}</small></span>
      </button>`).join('')}
      <p id="lab-no-boss" hidden>No matches. Try a court name or clear the search.</p>
    </div>`;
}
const normalize = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'');
export function filterBosses(body,term) {
  const words=normalize(term.trim()).split(/\s+/);
  let visible=0;
  for (const b of body.querySelectorAll('[data-boss]')) {
    const source=normalize(b.textContent+' '+b.dataset.boss);
    b.hidden=!words.every(word=>source.includes(word));
    if (!b.hidden) visible++;
  }
  body.querySelector('#lab-no-boss').hidden=!!visible;
}
function pack(target) {
  const total=foesIn(target);
  const hasDummy=target.packs.some(p=>p.kind==='dummy');
  const options=target.packs.map(({kind,count,trait},i)=>{
    const foe=LAB_ENEMIES.find(f=>f.id===kind);
    const title=kind==='dummy'?'Training dummy':foe.name;
    return `<div class="lab-enemy">
      ${foeArt(kind) || glyph('bestiary')}
      <label>Enemy ${i+1}<select data-kind="${i}">${LAB_ENEMIES.map(f=>option(f.id,f.name,kind)).join('')}</select></label>
      <label>Count<input data-count="${i}" type="number" inputmode="numeric" min="1" max="${20-total+count}" value="${count}"></label>
      <label>Trait<select aria-label="${title} trait" data-trait="${i}" ${foe.champion?'':'disabled'}>
        ${option('',foe.champion?'Ordinary':'None',trait)}
        ${foe.champion?TRAITS.map(t=>option(t.id,t.name,trait)).join(''):''}
      </select></label>
      <button class="quiet" data-remove="${i}" aria-label="Remove enemy group ${i+1}" ${target.packs.length===1?'disabled':''}>×</button>
    </div>`;
  }).join('');
  return `${options}
    <div class="lab-toolbar lab-add">
      <button id="lab-more" ${target.packs.length>=5 || total>=20?'disabled':''}>+ Add group</button>
      <small class="lab-grow">${total}/20 enemies · ${target.packs.length}/5 groups</small>
      <button class="quiet" id="lab-dummy">Solo dummy</button>
    </div>
    <div class="lab-toolbar">
      <label>Distance (m)<input type="number" data-target="distance" inputmode="numeric" min="3" max="11" value="${target.distance}"></label>
      ${dummyCourt(target)?`<label>Measure DPS<select data-target="timer">${LAB_TIMES.map(n=>option(n,n?n+' seconds':'Free practice',target.timer)).join('')}</select></label>`:
        `<label>Health (×)<input type="number" data-target="hp" inputmode="numeric" min="1" max="100" value="${target.hp}"></label>`}
      ${hasDummy?`<label>Dummy life (%)<input type="number" data-target="dummyLife" inputmode="numeric" min="1" max="100" value="${target.dummyLife}"></label>`:''}
      <small class="lab-grow">${hasDummy?
        'Dummies stand still at the chosen life. Try 100% for opening bonuses or 10% for finishers.':'Spawn in front of the hero. Large packs spread into rows.'}</small>
    </div>${dummyCourt(target)?'<small>The clock starts on your first hit. A timed run freezes the report when time runs out.</small>':''}`;
}

function sunlight(target, patron) {
  const active=hasLabPatron(target), names=Object.keys(PATRONS);
  const omens=labOmens(target).map(id=>OMENS.find(o=>o.id===id));
  const chosen=picksOmens(target);
  return `<div class="lab-toolbar lab-light">
      <label class="lab-grow">Sun<select id="lab-sun">${Object.entries(LAB_SUNS)
        .map(([id,name])=>option(id,name,target.sun)).join('')}</select></label>
      <label class="lab-grow">Patron<select id="lab-patron" ${active?'':'disabled'}>${names
        .map(id=>option(id,labPatronName(id),patron || 'stolen')).join('')}</select></label>
    </div>
    <small>${active?PATRONS[patron || 'stolen']+' on a perfect finisher.':'Patron miracles are off.'}</small>
    ${chosen?`<div class="lab-flags lab-omens" role="group" aria-label="Combat omens">
      ${LAB_OMENS.map(o=>`<label><input type="checkbox" data-omen="${o.id}" ${omens.includes(o)?'checked':''}>
        <span><b>${o.name}</b><small>${o.text}</small></span></label>`).join('')}
    </div>`:omens.length?`<small>${omens.map(o=>`<b>${o.name}</b> · ${LAB_OMENS.includes(o)?o.text:'Only affects generated packs on a voyage'}.`).join('<br>')}</small>`:''}`;
}

export function labEncounter({target,rules,build}, actions) {
  const keys=clockKeys(actions);
  const hitOptions=(key,list)=>Object.entries(list).map(([id,label])=>option(id,label,rules[key] || 'normal')).join('');
  const tabs=[['pack','Enemy pack'],['boss','Boss'],['empty','Empty court']];
  const flags=[['safe','Invulnerable'],['full','Start charged'],['infinite','Refill resources'],['haste','No cooldowns'],['wide','Wide camera']];
  return `<div class="lab-seg lab-types">${tabs.map(([type,name])=>`<button data-type="${type}" aria-pressed="${target.type===type}">${name}</button>`).join('')}</div>
    <div class="lab-gear-sheet">${target.type==='boss'?bosses(target):target.type==='pack'?pack(target):
      '<p>Enter alone. Add enemies from the Sandbox menu while you practise movement and abilities.</p>'}</div>
    <div class="lab-toolbar lab-challenge">
      <label>Tier<select data-target="tier">${Array.from({length:13},(_,n)=>option(n,'Tier '+(n+1),target.tier)).join('')}</select></label>
      <label>Layout seed<input type="number" data-target="seed" min="1" max="999999" inputmode="numeric" value="${target.seed}"></label>
      <label>Starting life (%)<input type="number" id="lab-life" min="1" max="100" inputmode="numeric" value="${rules.life}"></label>
      <b>Threat ${labThreat(target)+1}</b>
    </div>
    ${scaling(target,build?.recipes?.sword?.il || 1)}
    <div class="lab-flags">${flags.map(([key,name])=>`<label><input type="checkbox" data-rule="${key}" ${rules[key]?'checked':''}>${name}</label>`).join('')}</div>
    <small>Start charged fills Umbra and souls once. Refill keeps them full.</small>
    <div class="lab-toolbar lab-challenge">
      <label>Combat speed<select id="lab-speed">${LAB_SPEEDS.map(speed=>option(speed,speedLabel(speed),rules.speed || 1)).join('')}</select></label>
      <div class="lab-flags"><label><input type="checkbox" data-rule="frames" ${rules.frames?'checked':''}>Frame controls</label></div>
      <small class="lab-grow">Freeze${keys.freeze?' (P)':''}, queue an action and step${keys.step?' (period)':''} 1/60 of a second at a time. The report uses combat time.</small>
    </div>
    <div class="lab-toolbar lab-challenge">
      <label class="lab-grow">Weapon damage<select data-hit="weapon">${hitOptions('weapon',LAB_WEAPON)}</select></label>
      <label class="lab-grow">Critical hits<select data-hit="crit">${hitOptions('crit',LAB_CRITS)}</select></label>
      <div class="lab-flags"><label><input type="checkbox" data-hit="repeat" ${rules.repeat?'checked':''}>Repeat hit rolls</label></div>
    </div>
    <small>Repeat uses the layout seed for damage, critical hits, bleed, echo, evasion and random blade positions. Enemy behaviour can still vary. These controls leave sheet DPS unchanged.</small>
    ${sunlight(target,build?.patron)}`;
}
