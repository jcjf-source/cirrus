import { Game } from './game.js';
import { UI, makeInput } from './ui.js';
import { manageGear } from './gear_manager.js';
import { start as audioStart, pause, titleMusic, themeAlone, needsMusicTap } from './audio.js';
import { veil } from './veil.js';
import { BOSSES, loadBoss } from './bosses.js';
import { availableBoss } from './atlas.js';
import { characters, titleLabel } from './characters.js';
import { explorePanel } from './explore_panel.js';
import { SAVE, LEGACY } from './saves.js';
import { saveWarnings } from './save_store.js';
const $ = (s) => document.querySelector(s),
  input = makeInput();
let game, ui;
const cover = $('#cover'),
  theme = $('#play-theme'),
  // should the painting not arrive, the ship at the dock is still there to look at
  painted = () => game.mode === 'title' && cover.isConnected && !cover.classList.contains('gone') && cover.lastElementChild.naturalWidth > 0;
let last = performance.now(),
  drawn = 0, // frames, since everything was ready
  lost = false,
  ready = false;

export async function start(loading) {
  loading.error = 'Could not start 3D graphics. Try another browser or enable hardware acceleration.';
  game = new Game($('#view'), input);
  loading.error = 'Could not build the island. Your save is unchanged.';
  ui = new UI(game, input);
  ui.walk = explorePanel(game, ui);
  $('#hush').hidden = false;
  watchGraphics();
  watchCrew();
  game.stats();

  // Only this voyage's cast gates Play. Optional enemies keep their stand-ins.
  const cast = game.invite().catch(error => error);
  await Promise.all([game.raiseWorld(game.s, loading.islands), game.prepareModels(loading.actors)]);
  loading.error = 'Could not load the encounter. Check your connection and try again.';
  loading.status(game.exploring ? 'Preparing the walk' : game.s.boss ? 'Loading the encounter' : 'Loading local enemies');
  const failure = await cast;
  if (failure) throw failure;
  loading.error = 'Could not build the island. Your save is unchanged.';
  game.build();
  loading.error = 'Could not prepare the scene. Check your connection and try again.';
  loading.status('Preparing island lighting');
  await game.unveil();
  loading.effects(1, 4);
  titlePose();
  last = performance.now();
  requestAnimationFrame(frame);
  await Promise.all([game.warm(loading), !game.exploring && ui.rehearse().catch(console.warn)]);
  if (game.practice?.lab) {
    const { mountLab, openLab } = await import('./lab_panel.js');
    mountLab(ui);
    ui.lab = (initial, replay) => openLab(ui, initial, replay);
  }
  ready = true;
  if (game.exploring || game.practice?.lab) themeAlone();
  showControls();
  if (game.exploring || game.practice?.lab) {
    window.cirrus = { game, ui, input };
    return;
  }
  const chart = $('#voyage'), crew = $('#characters');
  titleMusic(() => !chart.hidden || !!ui.fromChart || crew.open);
  theme.onclick = audioStart;
  theme.hidden = !needsMusicTap();
  preloadBosses();
}

// the system may take the graphics away, most often while the game is in the background. Usually it gives them back
function watchGraphics() {
  const reload = ['Start again', () => location.reload()];
  let giveUp, was;
  const recovery = () => game.dev ? 'Practice is temporary.' : game.saveIssue ? 'Recent changes may be unsaved.' : 'Your progress is safe.';
  $('#view').addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (lost) return;
    lost = true;
    was = game.paused;
    game.paused = true;
    game.releaseGraphics();
    if (game.p) game.save();
    veil(true, 'The light went out for a moment');
    giveUp = setTimeout(() => veil(true, 'The phone has taken the picture away. ' + recovery(), reload), 6000);
  });
  $('#view').addEventListener('webglcontextrestored', async () => {
    clearTimeout(giveUp);
    try {
      game.restoreGraphics();
      ui.repaint();
      await game.prime(true);
      ui.redrawFitting?.();
      if (ui.tab === 'gear' && !$('#panel').hidden) {
        ui.shotK = '';
        if (ui.buildBook) ui.buildBook.look = '';
        ui.keep();
      }
      lost = false;
      game.paused = was && (ui.covered || game.leaving); // a voyage may have ended meanwhile
      last = performance.now();
      veil(false);
    } catch {
      veil(true, 'The picture would not come back. ' + recovery(), reload);
    }
  });
  document.addEventListener('visibilitychange', () => {
    pause(document.hidden);
    if (document.hidden && game.p) {
      game.save();
      if (game.exploring) ui.drop();
      else if (game.mode === 'play' && !game.paused && !game.p.dead) ui.open('menu');
    }
    last = performance.now();
  });
  addEventListener('pagehide', () => game.p && game.save());
}

// A background or restored tab may be showing an older copy of the crew.
// Recheck at write time too, as events can arrive after a final pagehide.
function watchCrew() {
  if (game.dev) return;
  game.onSaveChange = () => {
    ui.saveSignal();
    const alert = $('#save-alert');
    if (alert) {
      alert.textContent = saveWarnings[game.saveIssue] || '';
      alert.hidden = !game.saveIssue;
    }
    // The death card covers toasts, including a conflict from another tab.
    if (!$('#dead').hidden) ui.retryCost();
    if (!game.readOnly) return;
    if ($('#wipe')) $('#wipe').disabled = true;
    if (game.mode === 'title') playLabel();
    if ($('#characters').open) characters(game);
  };
  addEventListener('storage', e => {
    if (e.key === null || e.key === SAVE || e.key === LEGACY) game.checkSave();
  });
  addEventListener('pageshow', () => game.checkSave());
}

function titlePose() {
  // the title pose: at the edge of the lawn, looking at the ship, clear of any crates
  const free = ([x, z]) => !game.world.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 0.6),
    spots = [
      [5, 6.8],
      [5.6, 6.4],
      [4.6, 7.2],
      [6.2, 5.8],
      [5, 6],
      [6.6, 5.2],
    ],
    at = spots.find(free) || spots[0];
  game.hero.face = 2.4;
  game.hero.root.position.set(at[0], 0.1, at[1]);
}

function playLabel() {
  const [label, note] = titleLabel(game);
  $('#play').textContent = label;
  if (note) {
    const detail = document.createElement('small');
    detail.textContent = note;
    $('#play').append(detail);
  }
}

function showControls() {
  $('#load').hidden = true;
  $('#explore-realms').hidden = false;
  $('#play').hidden = false;
  $('#again').hidden = false;
  playLabel();
  $('#sandbox').hidden = !!game.practice?.lab;
  $('#sandbox').onclick = () => location.assign('?dev=lab');
  const play = () => {
    if (!game.practice?.lab) audioStart();
    // the painting gives way once the island behind it has been drawn
    requestAnimationFrame(() => cover.classList.add('gone'));
    setTimeout(() => cover.remove(), 900);
    $('#title').hidden = true;
    $('#hud').hidden = false;
    game.docked = game.s.finished;
    if (game.staged()) game.begin();
    else game.depart();
    if (game.docked || (game.dev && !game.practice.preview)) ui.voyage();
    if (game.practice?.gearDemo) {
      ui.openFromChart('gear', 'to-gear');
      manageGear(ui);
    }
  };
  $('#play').onclick = play;
  $('#again').onclick = () => characters(game);
  if (game.practice?.lab) {
    play();
    ui.lab(true);
  } else if (game.exploring) {
    play();
    ui.walk.start();
  } else if (game.playing) play();
}

function frame(now) {
  if (window.__hold) return;
  requestAnimationFrame(frame);
  if (ready && game.mode === 'title') theme.toggleAttribute('hidden', !needsMusicTap());
  const ms = now - last,
    t0 = performance.now();
  last = now;
  ui.pointer();
  const elapsed = Math.max(0, ms / 1000);
  game.step(Math.min(0.034, elapsed), elapsed);
  // nothing shows behind a full menu or the painting, so let the phone cool down
  // (but for a few frames, or the first ones would hold up the start of play)
  const covered = ui.covered || game.leaving || lost || (painted() && (!ready || drawn > 8));
  if (!covered) {
    game.view();
    if (ready) drawn++;
  }
  ui.draw();
  ui.hud();
  if (ms < 250 && !covered && ready) game.tune(ms, performance.now() - t0);
}

// the other bosses come aboard one by one while nobody is waiting for them
async function preloadBosses() {
  await game.absentees();
  for (const id in BOSSES) {
    if (BOSSES[id].body || !availableBoss(game.conquest, id)) continue;
    await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 800 }) : setTimeout(r, 200)));
    await loadBoss(id).catch(() => {});
  }
  window.cirrus = { game, ui, input };
}
