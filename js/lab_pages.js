// Sandbox views render from a draft. Only the parent dialog may launch it.
import * as D from './data.js';
import { PATHS, pathId, pathOf, pathRank } from './paths.js';
import { seal } from './path_art.js';
import { setArt } from './set_art.js';
import { pathSetsFor, setMatches, setStyle, wornCount } from './set_catalogue.js';
import { skillArt } from './icons.js';
import { keyText } from './controls.js';
import { compatible, FRAGMENTS, fragmentInfo, omenName } from './fragments.js';
import { dummyCourt, referenceDrop, scaleLabel } from './lab_targets.js';
import { hitLabels } from './lab_hits.js';
import { labTitle } from './lab_model.js';
import { LAB_MAX_IL } from './lab_gear.js';
import { option } from './lab_rolls.js';

const num = n=>Math.round(n).toLocaleString('en-GB');
const short = new Intl.NumberFormat('en-GB',{notation:'compact',maximumSignificantDigits:3});
export const labNumber = n=>Math.abs(n)>=1e5 ? short.format(n) : num(n);
const stat = n=>`<b title="${num(n)}" aria-label="${num(n)}">${labNumber(n)}</b>`;
const pct = n=>'<b>'+Number((100*n).toFixed(1))+'%</b>';
const pressed = b=>'aria-pressed="'+b+'"';

export function labHero(hero,build,rules={}) {
  const { job, level, il, path }=build;
  const pair=pathSetsFor(hero).filter(s=>s.path===path);
  const n=pair.map(s=>wornCount(hero.gear,s));
  const other=D.REALM_SETS.find(s=>wornCount(hero.gear,s)===s.pieces.length);
  const plain=Object.values(build.recipes).every(r=>r.key.startsWith('base:') && (r.rarity??2)===2 && !r.imprint);
  const suggested=!build.stars;
  const rank=pathRank(hero);
  return `<div class="lab-classes">
    ${Object.keys(PATHS).map(id=>`<button data-class="${id}" ${pressed(job===id)}>${skillArt('attack',{job:id})}<b>${D.CLASSES[id].name}</b></button>`).join('')}
    </div><div class="lab-paths">
      ${Object.entries(PATHS[job]).map(([id,p])=>`<button data-path="${id}" ${pressed(path===id)}>${seal(id)}<span>${p.name.replace(/^The /,'')}</span></button>`).join('')}
    </div>
    <div class="lab-intro">
      <p class="lab-summary">${pathOf(hero).summary}</p>
      <div class="lab-flags"><label><input type="checkbox" data-rule="coach" ${rules.coach?'checked':''}>Combat prompts</label></div>
    </div>
    <div class="lab-toolbar lab-levels">
      <label>Hero level<input id="lab-level" type="number" inputmode="numeric" min="1" max="${D.LEVEL_HORIZON}" value="${level}"></label>
      <div class="lab-seg">${[8,D.LEVEL_CAP,D.LEVEL_HORIZON].map(m=>`<button class="quiet" data-level="${m}" ${pressed(m===level)}>${m}</button>`).join('')}</div>
      <div class="lab-grow"><small>Campaign cap · ${D.LEVEL_CAP}</small>${level>D.LEVEL_CAP?'Simulated level':'Rank '+rank+' of '+pathOf(hero).talents.length}</div>
    </div>
    <div class="lab-toolbar lab-chart">
      <div class="lab-grow"><b>Star chart · ${level-hero.pts}/${level}</b><small>${suggested?'Suggested route':hero.pts+' unspent'}</small></div>
      <button class="quiet" id="lab-suggest" ${pressed(suggested)}>Suggested</button>
      <button class="quiet" id="lab-blank">Clear</button>
      <button id="lab-manual" aria-haspopup="dialog">Edit stars</button>
    </div>
    <div class="lab-section"><h3>Equip a set</h3>
      <label>Item level <input type="number" id="lab-outfit-level" min="1" max="${LAB_MAX_IL}" inputmode="numeric" value="${il}"></label>
    </div>
    <div class="lab-suits">
      ${pair.map((s,i)=>`<article>
        <div class="lab-title">${setArt(s.id)}<div><small>${setStyle(s)}</small><b>${s.name}</b></div></div>
        <p>${s.hint}</p>
        <div class="lab-seg">
          <button data-suit="${s.id}" ${pressed(n[i]===4 && !n[1-i])}>4 pieces</button>
          <button data-mix="${s.id}" ${pressed(n[i]===4 && n[1-i]===3)}>4 + 3</button>
          <button data-learn="${s.id}" aria-label="Learn ${s.name}" aria-haspopup="dialog">Learn</button>
        </div>
        </article>`).join('')}
    </div>
    <small>4 + 3 adds three pieces from the other set. Equipping a preset replaces all seven items with mid rolls.</small>
    <div class="lab-toolbar lab-preset">
      <label class="lab-grow">Other outfits<select id="lab-other">
      <option value="choose" disabled ${!other && !plain?'selected':''}>Custom gear</option>${option('plain','Plain rares',plain?'plain':'')}
      ${D.REALM_SETS.map(s=>option(s.id,s.name,other?.id)).join('')}</select></label>
      <button data-tab="gear">Edit individual rolls</button>
    </div>`;
}

function socketOptions(hero,build) {
  const gem=build.socket;
  const name=id=>D.SKILLS[id].name+(D.SKILLS[id].lvl>hero.lvl?' · Lv '+D.SKILLS[id].lvl:'');
  const faces=Object.keys(FRAGMENTS).map(id=>option(id,omenName(id),gem?.id)).join('');
  const fit=gem && D.ORDER.filter(k=>compatible(gem.id,k,hero));
  return `<div class="lab-gear-sheet">
    <div class="lab-toolbar">
      <label class="lab-grow">Fragment<select id="lab-fragment">${option('','No fragment',gem?.id || '')}${faces}</select></label>
      ${gem?`<label class="lab-grow">Bind to<select id="lab-bind">${fit.map(k=>option(k,name(k),gem.skill)).join('')}</select></label>
      <label>Face<select id="lab-face">${option('light','Light',!gem.eclipse?'light':'')}${option('dark','Eclipse',gem.eclipse?'dark':'')}</select></label>`:''}
    </div>
    ${gem?`<p>${hero.socket?'':'Unlocks at level '+D.SKILLS[gem.skill].lvl+'. '}${fragmentInfo(hero,gem.id)[gem.eclipse?'dark':'light']}</p>`:''}
  </div>`;
}

export function labSkills(hero,build,controls) {
  const keys=D.ORDER.map((position,i)=>`${i+1} · ${keyText(controls.keys[position][0])}`);
  return `<div class="lab-toolbar">
      <div class="lab-grow"><h3>Action bar</h3><small>Choose a form and swap its position.</small></div>
      <button class="quiet" id="lab-kit">Path kit</button><button class="quiet" id="lab-original">Originals</button>
    </div>
    ${build.bar.map((id,i)=>{
      const s=D.SKILLS[id], mod=s.mods.find(m=>m.id===build.mods[id]);
      const locked=s.lvl>hero.lvl;
      return `<div class="lab-skill ${locked?'lab-locked':''}">
        ${skillArt(id,hero)}
        <label>${s.name}${locked?' · Lv '+s.lvl:''}
          <select data-mod="${id}">${option('','Original',mod?.id || '')}
          ${s.mods.map(m=>option(m.id,m.name+(m.technique?' ◆':''),mod?.id)).join('')}</select></label>
        <label>Position<select data-position="${id}" aria-label="${s.name} position">${keys.map((key,j)=>option(j,key,i)).join('')}</select></label>
        <p>${mod?.text || s.text}</p>
      </div>`;
    }).join('')}
    <small>◆ replaces the skill. Locked actions stay on the bar until the hero reaches their level.</small>
    ${socketOptions(hero,build)}`;
}

function memoryLabel(key,build) {
  if (!build) return 'Empty';
  const [path,outfit,patron]=labTitle(build).split(' · ');
  return `Load ${key} · Lv ${build.level} · ${path.replace(/^The /,'')}<small>${outfit}</small>`+
    (patron?`<small>Patron · ${patron}</small>`:'');
}

export function labOverview(hero,stats,memories,open,rules={},target) {
  const bonuses=D.setsFor(hero).map(s=>({s,n:wornCount(hero.gear,s)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  const cards=bonuses.map(({s,n})=>{
    const active=setMatches(s,hero);
    const name=active?s.name:`${s.name} · Dormant`;
    return `<details data-bonus="${s.id}" ${(open.get(s.id) ?? n>=2)?'open':''}>
      <summary>${n}/${s.pieces.length} · ${name}</summary>
      ${active?'':`<p>Choose ${PATHS[hero.job][s.path].name} to activate this set.</p>`}
      ${s.rows.map(r=>`<p class="${active && r.n<=n?'lab-lit':'lab-dim'}"><b>${r.n}</b> ${r.text}</p>`).join('')}
    </details>`;
  }).join('');
  const sheet=[['Sheet DPS',stat(stats.dps)],['Life',stat(stats.life)],['Armour',stat(stats.armour)],[stats.perfect?'Weapon crit':'Crit',pct(stats.crit)],
    ['Attack speed',pct(stats.aspd)],['Cooldown cut',pct(stats.cdr)]];
  const details=hitLabels(rules);
  const scaled=target && hero.labScale>1;
  const extreme=target && target.type!=='empty' && !dummyCourt(target) &&
    hero.gear.sword.il>Math.max(referenceDrop(target),target.reference || 0)+25;
  const scaling=scaled || extreme?`<button class="quiet" id="lab-scale-edit" title="Edit the enemy gear reference">
    ${scaled?'Enemy scale · '+scaleLabel(target):'High-level weapon · Scale enemies'}</button>`:'';
  const crit=stats.perfect?`<small class="lab-crit">${D.TALENTS.pK.name} · Skill crit ${pct(stats.skillcrit)}</small>`:'';
  const conditions=details.length?`<small class="lab-effects">${details.join(' · ')}</small>`:'';
  return `<div class="lab-title">${seal(pathId(hero))}
      <div><small>${D.CLASSES[hero.job].name} · Lv ${hero.lvl}</small><h3>${pathOf(hero).name}</h3></div></div>
    <div class="lab-stats">${sheet.map(([key,v])=>`<div><small>${key}</small>${v}</div>`).join('')}${crit}${conditions}${scaling}</div>
    <div class="lab-inspect">
      <button class="quiet" id="lab-stats" aria-haspopup="dialog">Full stats &amp; compare</button>
      <button class="quiet" id="lab-try" aria-haspopup="dialog">Try on</button>
    </div>
    <div class="lab-saves"><small>Builds for this tab · Keep the same encounter</small>
      ${['A','B'].map(k=>`<div><button class="quiet" data-save="${k}">Save ${k}</button>
        <button class="quiet" data-recall="${k}" ${memories[k]?'':'disabled'} title="${memories[k]?labTitle(memories[k]):'Empty'}">${memoryLabel(k,memories[k])}</button></div>`).join('')}
    </div>
    <div class="lab-saves lab-files"><small>Full setup · Build, encounter and rules</small>
      <div><button class="quiet" id="lab-link">Copy link</button>
        <button class="quiet" id="lab-export">Save file</button>
        <button class="quiet" id="lab-import" title="Open a Sandbox setup or report">Open file</button></div>
      <input id="lab-link-text" type="text" hidden readonly aria-label="Setup link">
    </div>
    ${cards || '<small>No set bonuses equipped.</small>'}`;
}
