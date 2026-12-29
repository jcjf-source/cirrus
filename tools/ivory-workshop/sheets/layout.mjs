import assert from 'node:assert/strict';
import { floor } from './plan.mjs';

const ink = [
  ['Graphite', '#13171d', '#303039'],
  ['Ivory', '#a69b84', '#ffefd1'],
  ['Brass', '#5c3926', '#c19050'],
  ['Gold', '#9a6030', '#ffdb8c'],
  ['Copper', '#723a2a', '#d78555'],
  ['Oxblood', '#380917', '#952336'],
];

const badge = `<svg viewBox="0 0 48 52" aria-hidden="true">
<g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round">
<path id="wing" d="M22 41Q20 37 14 35T3 22Q8 28 16 30L22 34M22 29Q21 26 14 23T3 10Q8 16 15 18L22 22M22 16Q13 11 13 2Q15 8 22 10"/>
<use href="#wing" transform="translate(48 0) scale(-1 1)"/>
<path d="M24 3L26 9L24 14L22 9ZM24 14V49M14 42L24 48L34 42"/></g></svg>`;

const swatches = ink
  .map(
    ([name, lo, hi]) =>
      `<div class="colour"><div class="paint"><i style="background:${lo}"></i><i style="background:${hi}"></i></div>${name}</div>`
  )
  .join('');

function scale(span) {
  // One orthographic image spans a quarter of the 1516 px field less
  // three 16 px gutters. Use this conversion on all the drawings.
  const m = 367 / span;
  const bar = span > 18 ? 5 : 1;
  const person = `<svg width="${0.76 * m}" height="${1.8 * m}" viewBox="-38 0 76 180">
    <g fill="#e3c58e"><path id="figure" d="M0 0L8 3L11 12L9 19L6 27L22 34L25 48L31 71L36 92L31 96L21 76L16 60L14 72L18 88L17 118L20 144L19 171L24 177L24 180L9 180L9 169L5 150L5 130L0 99Z"/>
    <use href="#figure" transform="scale(-1 1)"/></g>
  </svg>`;
  return `<div class="key"><div class="ruler">${person}<div class="meter">1.80 m<span>Figure</span></div></div>
    <div class="ruler"><div class="meter">${bar} m<div class="scale" style="width:${bar * m}px"></div></div></div>
    <div class="meter">All four views<span>${span.toFixed(2)} m field</span></div></div>`;
}
const directions = [
  ['face', 'Front', '+ Z'],
  ['right', 'Right', '+ X'],
  ['back', 'Back', '− Z'],
  ['top', 'Top', '+ Y'],
];

export function layout(card, manifest, survey, plates, src) {
  const assembly = survey.assemblies[card.id],
    stage = manifest.stages[card.stage];
  const name = assembly.label.split(' · ')[1];
  const shared = card.plate > 12;
  const room = manifest.rooms.find(r => r.role === card.role);
  const size = assembly.size;
  const metrics = size
    .map(
      (amount, i) =>
        `<div class="measure"><small class="small">${['Width', 'Height', 'Depth'][i]}</small><div class="display">${amount.toFixed(2)}<span class="unit"> m</span></div></div>`
    )
    .join('');
  const image = file => src('plates/' + file + '.png');
  const photo = id => src('walk/' + stage.slug + '/' + id + '.png');
  const insets = card.insets.map(([key, label]) => {
    const cut = key === 'cutaway',
      fit = key.endsWith('-fitting');
    return `<figure><img src="${cut ? image(card.plate + '-cutaway') : fit ? image(key) : photo(key)}">
      <figcaption>${label}<span>${cut ? 'Cutaway' : fit ? 'Fitting' : 'Explore'}</span></figcaption></figure>`;
  });
  const spans = directions.map(([face]) => plates[card.plate + '-' + face].span);
  const span = Math.max(...spans);
  assert(
    spans.every(x => Math.abs(x - span) < 0.0001),
    'Use the paper series to match fields'
  );
  const orthos = directions.map(([id, label, axis], i) => {
    const key = card.plate + '-' + id;
    assert.equal(plates[key].title, assembly.label);
    return `<figure><figcaption><div><span class="marker">0${i + 1}</span><b>${label}</b></div><span>${axis}</span></figcaption>
      <div class="field"><img src="${image(plates[key].file || key)}" style="width:100%"></div></figure>`;
  });
  const chapter = shared ? 'Shared construction' : stage.name;
  const count = assembly.parts.length;
  const heading = room.main ? stage.name : room.stop;
  return `<header>
    <div class="number display">${badge}${card.id}</div>
    <div class="heading"><div class="small">The Ivory Throne <b>/</b> ${chapter}</div><h1>${name}</h1></div>
    <div class="measures">${metrics}</div></header>
  <main>
    <figure class="main"><img src="${image(card.plate + '-assembly')}"><figcaption>Assembled view<span>${count} ${count === 1 ? 'part' : 'parts'} &nbsp;·&nbsp; Base origin &nbsp;·&nbsp; ${assembly.bearing}° installed</span></figcaption></figure>
    <div class="inset">${insets.join('')}</div>
    <aside>
      <div class="area">Floor plan<span>${room.width} × ${room.depth} m</span></div>
      ${floor(card, room, manifest, survey)}
      <div class="legends"><span><i></i>Fitting</span><span><b>↑</b> In</span><span><b class="out">↑</b> Out</span><span>${room.main ? 'Ø 33 m clear' : '6 m runner'}</span></div>
      <div class="explain"><h2>${heading}</h2><p>${card.line}</p></div>
    </aside>
  </main>
  <section class="drawings">${orthos.join('')}</section>
  <footer><div class="signature"><div class="brand display">CIRRUS &nbsp;·&nbsp; VII</div><div class="small">Architecture &nbsp; / &nbsp; ${shared ? 'Shared pieces' : 'Stage studies'}</div></div>
  ${scale(span)}<div class="swatches">${swatches}</div></footer>`;
}
