import { brand, icon } from './icons.js';
import { tools } from './plan.js';

export const esc = value =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export const btn = (action, glyph, label, hint, css = '') =>
  `<button type="button" class="${css}" data-act="${action}" title="${esc(hint || label)}" aria-label="${esc(hint || label)}">${glyph ? icon(glyph) : ''}${label ? `<span>${label}</span>` : ''}</button>`;

export const colours = {
  start: '#79dbb1',
  exit: '#84d3f4',
  enemy: '#ff9080',
  boss: '#f795b8',
  treasure: '#f2c775',
  zone: '#b9a4e5',
  trigger: '#cbe86b',
  note: '#96ccf8',
  door: '#e3c78f',
  stairs: '#d8b579',
  bridge: '#d0ae7f',
  wall: '#adb9c7',
  corridor: '#94c2c8',
  room: '#c8d3dd',
};
// Reserved areas are coloured by what they stand for
export const zoneColours = { architecture: colours.zone, hazard: '#ff8347', objective: '#ffc944', guide: '#c4a26a' };
export const colourOf = p => (p.type === 'zone' && zoneColours[p.kind]) || colours[p.type];
export const instructions = {
  select: 'Drag to move · Shift-click to select several · Double-click a room to focus',
  pan: 'Drag the canvas to pan · Scroll to zoom',
  measure: 'Choose two points to measure · Esc to finish',
  room: 'Drag to draw a room or click for a default size · Shift for a square',
  polygon: 'Click to add corners · Click the first point or press Enter to close · Backspace to undo',
  corridor: 'Drag between rooms or click both ends · Hold Alt for a loose end',
  stairs: 'Draw from low to high · A new flight raises a level destination by 3 m',
  bridge: 'Drag between rooms or click both ends · Shift for straight lines',
  wall: 'Drag across a room to divide it · Add a door to cut an opening',
  zone: 'Choose a kind above, then drag out its space · Hold Shift for a square or a circle',
  door: 'Click a wall to cut a doorway · Or place a freestanding arch',
  start: 'Click on the floor to set the player start',
  exit: 'Click on the floor to place the level exit',
  enemy: 'Click to place a pack · Set its size and enemy type in the inspector',
  boss: 'Click to place a boss · Leave room for the fight',
  treasure: 'Click to place a treasure chest',
  trigger: 'Drag out the area that calls the waves when the player walks in · Then add waves in the inspector',
  note: 'Click to pin a note or reference image',
};
export const toolGroups = [
  ['', ['select', 'pan', 'measure']],
  ['Build', ['room', 'polygon', 'corridor', 'bridge', 'stairs', 'wall', 'door', 'zone']],
  ['Place', ['start', 'enemy', 'boss', 'treasure', 'exit', 'trigger', 'note']],
];
const palette = () =>
  toolGroups
    .map(
      ([name, group]) =>
        `<section>${name ? `<h3>${name}</h3>` : ''}${group
          .map(key => {
            const [label, hotkey] = tools[key];
            return `<button type="button" data-tool="${key}" aria-pressed="false" title="${label} (${hotkey}) — ${instructions[key]}" aria-label="${label}" style="--tool:${name === 'Place' ? colours[key] : 'inherit'}">
      ${icon(key, 19)}<span>${label}</span><kbd>${hotkey}</kbd></button>`;
          })
          .join('')}</section>`,
    )
    .join('');

export const fileMenu = `<button data-act="new">${icon('new')}New level<kbd>Ctrl N</kbd></button>
  <button data-act="library">${icon('file')}Open…<kbd>Ctrl O</kbd></button>
  <button data-act="rename">${icon('pen')}Rename or move</button>
  <button data-act="save">${icon('save')}Save<kbd>Ctrl S</kbd></button>
  <button data-act="copyProject">${icon('copy')}Save a copy</button>
  <hr><button data-act="import">${icon('import')}Import plan…</button>
  <button data-act="export">${icon('export')}Export plan <kbd>JSON</kbd></button>
  <button data-act="png">${icon('image')}Export map <kbd>PNG</kbd></button>
  <hr><button data-act="gallery">${icon('eye')}Waxworks art</button>
  <button data-act="help">${icon('help')}Quick guide<kbd>?</kbd></button>`;

export function workspace() {
  return `<div id="editor">
  <header class="top">
    <div class="logo">${brand}<div>CIRRUS<small>Level Editor</small></div></div>
    <div class="project">
      <button type="button" data-act="file" id="project-menu" aria-haspopup="true" aria-expanded="false" title="Level menu"><span id="project-realm"></span><span id="project-name"></span>${icon('chevron', 16)}</button>
      <button id="saved" data-act="save" title="Save (Ctrl S)"></button>
    </div>
    <div class="commands">
      ${btn('undo', 'undo', '', 'Undo (Ctrl Z)') + btn('redo', 'redo', '', 'Redo (Ctrl Shift Z)')}
      <i></i>${btn('new', 'plus', 'New', 'New level', 'cmd-new') + btn('library', 'file', 'Open', 'Open a realm or level (Ctrl O)', 'cmd-open') + btn('export', 'export', 'Export', 'Export plan as JSON', 'cmd-export')}
      <i></i>${btn('help', 'help', '', 'Help and keyboard shortcuts (?)', 'cmd-help')}
      <button type="button" class="primary launch" data-act="play" title="3D Playtest (F5)" aria-label="3D Playtest">${icon('play', 17)}<span><em>3D </em>Playtest</span></button>
    </div>
  </header>
  <aside class="toolbox" aria-label="Drawing tools">${palette()}
    <div class="tools-footer">${btn('help', 'help', 'Quick guide', 'Guide and shortcuts')}</div>
  </aside>
  <main class="stage" id="stage">
    <canvas id="plan" tabindex="0" aria-label="Editable top-down level plan. Press question mark for instructions."></canvas>
    <div class="canvas-top floating">
      <div class="group">
        ${btn('grid', 'grid', '', 'Toggle grid (G)')}
        <button data-act="spacing" title="Grid size and snapping"><span id="grid-step">1 m</span>${icon('chevron', 14)}</button>
        <i></i>${btn('snap', 'snap', 'Snap', 'Snap to grid (X)')}
        <i></i>${btn('view', 'layers', 'View', 'Map layers')}
      </div>
      <button class="mobile-panel group" data-act="panel" title="Inspector" aria-label="Inspector">${icon('sliders')}</button>
    </div>
    <div class="canvas-tool" id="drawing-options" hidden></div>
    <div class="compass" aria-hidden="true"><span>N</span><svg width="36" height="41" viewBox="-20 -21 40 44" fill="none" stroke="currentColor" stroke-width="1">
    <circle r="13" opacity=".55"/><path d="M-18 0H18 M0 -20V20" opacity=".6"/><path d="M0-18 6 9 0 5-6 9Z" fill="#19222d"/><path d="M0-18 0 5-6 9Z" fill="currentColor"/></svg></div>
    <div class="map-controls floating">
      <div class="group">
        ${btn('minus', 'minus', '', 'Zoom out (−)')}<button data-act="actual" id="zoom" title="Reset zoom (1 m = 8 px)">100%</button>
        ${btn('plus', 'plus', '', 'Zoom in (+)')}<i></i>
        ${btn('fit', 'fit', '', 'Fit level (F)') + btn('focus', 'target', '', 'Focus selection (.)')}
      </div>
      <div id="scale" aria-hidden="true"></div>
    </div>
    <canvas id="navigator" width="180" height="250" tabindex="0" title="Click or drag to navigate the whole level" aria-label="Level navigator"></canvas>
    <div id="empty" hidden><div>${icon('polygon', 33)}<strong>Draw your first room</strong><span>Drag on the grid, or choose Freeform to trace a floor.</span></div></div>
    <div id="tip" role="status" hidden></div>
  </main>
  <aside class="side" id="side" aria-label="Properties">
    <div class="tabs">
      <button data-tab="inspector" class="active">${icon('sliders', 16)} Inspector</button>
      <button data-tab="objects">${icon('layers', 16)} Outline</button>
      ${btn('closePanel', 'x', '', 'Close inspector', 'close-panel')}
    </div>
    <div class="panel" id="panel"></div>
    <div id="item-actions"></div>
  </aside>
  <footer class="status">
    <button data-act="report" id="checks"></button>
    <div id="stats"></div>
    <span id="hint"></span>
    <span id="position"></span>
  </footer>
  <div id="popover" hidden></div>
  <dialog id="modal"></dialog>
  <div id="toast" role="status" hidden></div>
  <input type="file" accept=".json,application/json" id="import" hidden>
  <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" id="art" hidden>
  </div>`;
}
