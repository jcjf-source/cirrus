// The studio can inspect a draft of any class while the real hero is
// still in combat. Keep the gear read-only until the player chooses it.
import { CLASSES, SLOTS } from './data.js';
import { itemArt } from './icons.js';
import { labSheet, inLabBook, labTitle } from './lab_model.js';
import { turntable } from './wardrobe.js';

function parts(hero, editing) {
  return Object.entries(SLOTS).map(([slot,label])=>{
    const it=hero.gear[slot];
    const icon=it ? itemArt(slot,it.base,it.rarity===3 && it.myth,it.set) : '<i></i>';
    const text=it ? `<small>${label} · Lv ${it.il}${it.temper?' · +'+it.temper:''}</small><b>${it.name}</b>`
      : `<small>${label}</small><b>Empty</b>`;
    const row=`${icon}<span>${text}</span>`;
    return editing
      ? `<button data-fit-slot="${slot}" class="quiet">${row}<em aria-hidden="true">›</em></button>`
      : `<div>${row}</div>`;
  }).join('');
}

export function openLabFitting(ui,draft,current,memories,done) {
  const g=ui.g;
  const sources={Draft:draft,'In court':current};
  for (const id of ['A','B']) if (memories[id]) sources['Build '+id]=memories[id];
  const box=document.createElement('dialog'), turn={ angle:'front' };
  box.id='lab-fitting';
  box.setAttribute('aria-labelledby','fit-title');
  box.innerHTML=`<header><h2 id="fit-title">Try on</h2>
    <div class="fit-sources" role="group" aria-label="Outfit">
      ${Object.keys(sources).map(label=>`<button class="quiet" data-outfit="${label}">${label}</button>`).join('')}
    </div>
    <button class="build-dismiss" aria-label="Close preview"></button></header>
    <div class="fit-room">
      <section><div class="fit-stage"></div>
        <div class="angle-picker" role="group" aria-label="Viewing angle">
          <button data-angle="front">Front</button><button data-angle="side">Side</button>
          <button data-angle="back">Back</button><button data-angle="blade"></button>
        </div>
      </section>
      <section class="fit-list"><div class="fit-caption" aria-live="polite"></div><div class="fit-slots"></div></section>
    </div>`;
  document.body.append(box);
  const $=sel=>box.querySelector(sel), figure=$('.fit-stage');
  let hero, build, choice, width, height;
  function draw() {
    if (!box.open) return;
    const view=turn.angle;
    for (const el of box.querySelectorAll('[data-angle]')) el.setAttribute('aria-pressed',el.dataset.angle===view);
    figure.classList.toggle('weapon',view==='blade');
    width=Math.max(1,figure.clientWidth);
    height=Math.max(1,figure.clientHeight);
    const canvas=inLabBook(hero,g.s,()=>g.heroShot(width,height,hero.gear,view,hero.talents,undefined,hero.job));
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',(view==='blade'?hero.gear.sword.name:labTitle(build))+' · '+$('[data-angle="'+view+'"]').textContent);
    const loading=document.createElement('small');
    loading.textContent='Preparing portrait…';
    figure.replaceChildren(canvas,loading);
    // A download can replace the first sitting. A superseded job may
    // finish after a new angle is already on screen.
    function finished() {
      if (!box.open || !canvas.isConnected) return;
      if (!canvas.job || canvas.job.complete) loading.remove();
      else if (canvas.job.cancelled) loading.textContent='Preview unavailable';
      else g.sittings.then(finished);
    }
    if (g.sittings) g.sittings.then(finished);
    else loading.remove();
  }
  function show(label) {
    build=sources[label];
    hero=labSheet(build,g.s).hero;
    for (const el of box.querySelectorAll('[data-outfit]')) el.setAttribute('aria-pressed',el.dataset.outfit===label);
    $('[data-angle=blade]').textContent=hero.job==='huntsman'?'Bow':hero.job==='penitent'?'Bell':'Blade';
    const edit=label==='Draft';
    const [path,outfit]=labTitle(build).split(' · ');
    $('.fit-caption').innerHTML=`<small>${CLASSES[hero.job].name} · Lv ${hero.lvl} · ${path}</small>
      <h3>${outfit}</h3>${edit?'<p>Select a piece to edit its rolls.</p>':'<button class="main" id="fit-use">Use as draft</button>'}`;
    $('.fit-slots').innerHTML=inLabBook(hero,g.s,()=>parts(hero,edit));
    $('.fit-list').scrollTop=$('.fit-room').scrollTop=0;
    draw();
  }
  turntable(box,turn,draw,figure);
  box.onclick=event=>{
    const el=event.target.closest('button');
    if (!el) return;
    if (el.classList.contains('build-dismiss')) return box.close();
    if (el.dataset.outfit && el.getAttribute('aria-pressed')!=='true') return show(el.dataset.outfit);
    if (el.dataset.fitSlot || el.id==='fit-use') {
      choice={build,slot:el.dataset.fitSlot};
      box.close();
    }
  };
  const resize=new ResizeObserver(()=>{
    if (figure.clientWidth!==width || figure.clientHeight!==height) draw();
  });
  box.onclose=()=>{
    resize.disconnect();
    delete ui.redrawFitting;
    box.remove();
    if (choice) done(choice.build,choice.slot);
  };
  box.showModal();
  show('Draft');
  ui.redrawFitting=draw;
  resize.observe(figure);
}
