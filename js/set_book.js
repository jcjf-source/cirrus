// Partial and complete suits share one book. Choosing a path here only
// changes the page. A preview never changes the inventory or discipline.
import { className, SLOTS, setsFor, statsOf, missingSetPieces } from './data.js';
import { pathId, pathsOf } from './paths.js';
import { seal } from './path_art.js';
import { pathSet, pathSetsFor, setMatches, setStyle, wornCount } from './set_catalogue.js';
import { regalia } from './regalia.js';
import { setArt } from './set_art.js';
import { pieceKey } from './set_hunts.js';
import { lootRoute, pinProgress } from './loot_pin.js';
import { changePin } from './hunts.js';
import { gearDelta, placeName } from './gear_compare.js';
import { equipStored } from './inventory.js';
import { affixName, affixNumber } from './wanted.js';
import { sfx } from './audio.js';

const metal = n => '#' + n.toString(16).padStart(6,'0');
const title = (s, p) => `<b>${p.name}</b><small>${SLOTS[p.slot]} · ${s}</small>`;
const countText = (set, hero) => (4 - missingSetPieces(hero,set).length) + ' owned · ' + wornCount(hero.gear,set) + ' worn';
const pinKey = piece => 'piece/' + pieceKey(piece);
function copies(hero, piece) {
  const matches = it => it?.set === piece.set && it.slot === piece.slot;
  return [['worn',[hero.gear[piece.slot]]],['bag',hero.bag],['hold',hero.parcel]]
    .flatMap(([place,items]) => items.filter(matches).map(it=>({ it,place })));
}

// Resolve duplicate rolls by object identity, including legacy copies with
// colliding IDs. Reject the whole edit before the first move if it went stale.
export function wearSet(hero, set, chosen) {
  if (set.job !== hero.job || !chosen.length) return false;
  const moves = chosen.filter(({place})=>place!=='worn');
  if (!moves.length || new Set(chosen.map(r=>r.it.slot)).size !== chosen.length) return false;
  for (const {it,place} of chosen) {
    const piece = set.pieces.find(p=>p.slot===it.slot);
    if (!piece) return false;
    const found=copies(hero,piece).filter(row=>row.it===it);
    if (found.length!==1 || found[0].place!==place) return false;
  }
  for (const {it,place} of moves) equipStored(hero,it,place);
  return true;
}

function review(ui, set, root, done) {
  const { g }=ui, hero=g.s;
  const slots=set.pieces.map(p=>({ p, options:copies(hero,p) })).filter(r=>r.options.length);
  function label({it,place}) {
    const base = it.dmg ? it.dmg.join('–') + ' dmg' : it.arm ? it.arm + ' armour' : '';
    return [placeName[place], 'Lv ' + it.il + (it.temper ? ' +' + it.temper : ''), base, it.locked && 'Locked'].filter(Boolean).join(' · ');
  }
  root.innerHTML=`<div class="suit-wear">
    <h3>${set.name}</h3><p>Choose one copy per slot. Replaced equipment goes back to the same bag or hold.
    ${setMatches(set,hero) ? '' : 'Bonuses stay dormant on your current path.'}</p>
    ${slots.map(({p,options},i)=>`<article>${setArt(set.id,p.slot)}
      <div><label>${p.name}<select data-copy="${i}">${options.map((r,j)=>`<option value="${j}">${label(r)}</option>`).join('')}
        ${options[0].place !== 'worn' ? '<option value="">Keep current slot</option>' : ''}</select></label>
        <small></small></div></article>`).join('')}
    <div class="set-projection" aria-live="polite"></div>
    <div class="suit-actions"><button class="quiet" data-back>Back to sets</button><button class="main" data-wear>Equip selected</button></div></div>`;
  const controls=[...root.querySelectorAll('select')], button=root.querySelector('[data-wear]');
  const chosen=()=>controls.flatMap((c,i)=>c.value===''? [] : [slots[i].options[+c.value]]);
  function update() {
    const items=chosen(), gear={...hero.gear};
    for (const {it} of items) gear[it.slot]=it;
    for (const [i,el] of controls.entries()) {
      const picked=slots[i].options[el.value]?.it;
      el.closest('article').querySelector('small').textContent=picked ?
        Object.entries(picked.st).map(([k,v])=>affixName(k)+' '+affixNumber(k,v)).join(' · ') : '';
    }
    const stats=statsOf(gear,hero.talents,hero.lvl,hero);
    const diff=setsFor(hero).flatMap(s=>{
      const n=wornCount(gear,s);
      return wornCount(hero.gear,s)!==n ? [s.name+' '+wornCount(hero.gear,s)+' → '+n] : [];
    });
    root.querySelector('.set-projection').innerHTML=gearDelta(stats,g.st)+'<p>'+diff.join(' · ')+'</p>';
    button.disabled=!items.some(r=>r.place!=='worn');
  }
  controls.forEach(c=>c.onchange=update);
  root.querySelector('[data-back]').onclick=()=>done();
  button.onclick=()=>{
    if (g.s!==hero || !wearSet(hero,set,chosen())) return done('Equipment changed. Check your selections again.');
    g.gearChanged(false);
    ui.keep();
    done('Equipped · '+set.name+' · '+countText(set,hero));
  };
  update();
  controls[0]?.focus({preventScroll:true});
}

function pages(g,set) {
  const sandbox=!!g.practice?.lab;
  const hero=g.s, active=setMatches(set,hero), n=wornCount(hero.gear,set);
  const missing=missingSetPieces(hero,set), {cape,trim}=regalia(set.id);
  const key='path/'+set.id, pinned=hero.lootPin===key;
  const token=hero.lootPin, exact=set.pieces.some(p=>pinKey(p)===token);
  const path=pathsOf(hero)[set.path].name;
  const status=active ? (n>=2 ? 'Active · '+n+'/4' : 'Wear two to activate') : 'Dormant · Requires '+path;
  return `<article class="suit-page" style="--ink:${metal(cape.dark)};--trim:${metal(trim)};--dye:${metal(cape.light)}">
    <div class="suit-name">${setArt(set.id)}<div><small>${setStyle(set)} · ${countText(set,hero)}</small>
      <h3>${set.name}</h3><small class="${active?'':'asleep'}">${status}</small></div></div>
    <p>${set.hint}</p>
    <div class="suit-pieces">${set.pieces.map(p=>{
      if (sandbox) {
        const state=hero.gear[p.slot]?.set===set.id?'Worn':'Preview';
        return `<button class="quiet" data-lab-set="${set.id}" data-slot="${p.slot}">
          ${setArt(set.id,p.slot)}<span>${title(state,p)}<small>Edit in Sandbox</small></span></button>`;
      }
      const list=copies(hero,p), k=pinKey(p), route=lootRoute(g.conquest,k,hero);
      const state=list[0] ? placeName[list[0].place] : 'Missing';
      const tracked=token===k, waiting=pinned && !list.length;
      return `<button class="quiet" data-pin="${k}" aria-pressed="${tracked}" aria-label="${tracked?'Unpin':'Pin'} ${p.name} · ${state} · ${route.source.name}">
        ${setArt(set.id,p.slot)}<span>${title(state,p)}<small>${tracked ? 'Pinned' : waiting ? 'Tracked' : 'Pin'} · ${route.source.name}</small></span></button>`;
    }).join('')}</div>
    <div class="suit-gifts">${set.rows.map(r=>`<div class="${active&&r.n<=n?'awake':''}"><span>${r.n}</span><p>${r.text}</p></div>`).join('')}</div>
    <div class="suit-actions">
      ${sandbox ? `<button class="main" data-lab-set="${set.id}">4 pieces</button><button data-lab-set="${set.id}" data-mix>4 + 3</button>` :
        missing.length ? `<button data-pin="${key}" aria-pressed="${pinned}" class="main">${pinned ? 'Unpin set' : 'Pin missing'}</button>` : ''}
      ${!sandbox && (pinned||exact)?'<button data-course>Show route</button>':''}
      <button class="quiet" data-tryon="${set.id}">Try on</button>
      ${!sandbox && missing.length<4? `<button data-review="${set.id}">Wear owned</button>` : ''}
    </div></article>`;
}

export function openSets(ui, id) {
  if (document.getElementById('set-book')) return;
  const { g }=ui, s=g.s, paths=pathsOf(s);
  let current=paths[id] ? id : pathId(s);
  const book=document.createElement('dialog');
  book.id='set-book';
  book.setAttribute('aria-labelledby','suit-name');
  book.innerHTML=`<header><div><small>${className(s)} · Collection</small><h2 id="suit-name">Path sets</h2></div>
    <button class="build-dismiss" aria-label="Close path sets"></button></header>
    <div class="suit-tabs" role="group" aria-label="Preview sets for a path">
      ${Object.entries(paths).map(([key,path])=>`<button data-path="${key}">${seal(key)}<span>${path.name.replace(/^The /,'')}<small>${key===pathId(s)?'Current path':'Preview'}</small></span></button>`).join('')}
    </div>
    <div class="suit-body scroll" tabindex="0"></div>
    <footer role="status"></footer>`;
  document.body.append(book);
  const body=book.querySelector('.suit-body'), footer=book.querySelector('footer');
  const focus=key=>book.querySelector(key)?.focus({preventScroll:true});
  function draw(msg) {
    const parts=pathSetsFor(s).filter(q=>q.path===current);
    const shared=parts[0].pieces.find(p=>parts[1].pieces.some(q=>q.slot===p.slot));
    for(const b of book.querySelectorAll('[data-path]')) b.setAttribute('aria-pressed',b.dataset.path===current);
    const pin=lootRoute(g.conquest,s.lootPin,s);
    footer.textContent=msg || (pin ? 'Pinned · '+pinProgress(s,pin).title+' · Next stop · '+pin.next.name :
      'Pin missing pieces to earn them on clear in either realm. Select a piece to hunt extra copies. One pin per hero.');
    if (g.practice?.lab) footer.textContent='Select a piece to edit one slot. A full outfit also selects its path. Spawn to apply changes.';
    body.innerHTML=`<div class="suit-pair">${parts.map(set=>pages(g,set)).join('')}</div>
      <p class="suit-pair-note">Both sets use the ${SLOTS[shared.slot].toLowerCase()} slot. Wear one complete set and up to three pieces from its partner.
      ${g.practice?.lab ? '' : 'Either sun works. Pinning a new hunt replaces the current pin.'}</p>`;
  }
  book.onclick=e=>{
    const b=e.target.closest('button');
    if (!b||!book.contains(b)) return;
    const { path, pin, tryon, review:which, course }=b.dataset;
    if (path) { current=path; draw(); body.scrollTop=0; }
    else if (g.practice?.lab && b.dataset.labSet) {
      book.close();
      ui.labGear({set:b.dataset.labSet,slot:b.dataset.slot,mix:b.hasAttribute('data-mix')});
    } else if (pin) {
      const y=body.scrollTop;
      changePin(g,pin);
      draw(); body.scrollTop=y;
      focus('[data-pin="'+pin+'"]');
    } else if (tryon) {
      sfx('inspect');
      book.close();
      ui.fitting={set:tryon,angle:'front',returnToSets:current};
      ui.render();
      document.getElementById('fb').focus({preventScroll:true});
    } else if (course!==undefined) {
      const route=lootRoute(g.conquest,s.lootPin,s);
      if (route) { book.close(); ui.voyage(route.next,route.relight); }
    } else if (which) {
      const y=body.scrollTop;
      footer.textContent='Review · '+pathSet(which).name;
      review(ui,pathSet(which),body,msg=>{
        draw(msg); body.scrollTop=y; focus('[data-review="'+which+'"]');
      });
      body.scrollTop=0;
    } else if (b.classList.contains('build-dismiss')) book.close();
    else return;
    sfx('ui');
  };
  book.onclose=()=>book.remove();
  draw(); book.showModal(); focus('[aria-pressed="true"][data-path]');
}
