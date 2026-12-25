import { Game } from './game.js';
import { UI, makeInput } from './ui.js';
import { start as audioStart, pause } from './audio.js';
const $ = (s) => document.querySelector(s),
  input = makeInput();
let game, ui;
try {
  game = new Game($('#view'), input);
} catch (e) {
  $('#load').textContent = 'This browser could not start 3D graphics. Try another browser or turn on hardware acceleration.';
  throw e;
}
ui = new UI(game, input);
game.stats();
game.build();
game.warm();
document.body.classList.add('up');
game.hero.face = 0.9;
{
  const s = game.world.shipAt;
  game.hero.root.position.set(s[0] - 5.4, 0.1, s[2] + 2.6);
}
const saved = game.s.kills > 0;
$('#load').hidden = true;
$('#play').hidden = false;
if (saved) {
  $('#play').innerHTML = `Continue <small>Level ${game.s.lvl}, ${game.s.isle || 'the first island'}</small>`;
  $('#again').hidden = false;
}
const play = () => {
  audioStart();
  $('#title').hidden = true;
  $('#hud').hidden = false;
  game.begin();
};
$('#play').onclick = play;
$('#again').onclick = (e) => {
  // a save is worth a second tap
  if (!e.target.dataset.sure) {
    e.target.dataset.sure = 1;
    e.target.textContent = 'Tap again to erase your progress';
    return;
  }
  game.wipe();
  play();
};
let last = performance.now();
function frame(now) {
  if (window.__hold) return;
  requestAnimationFrame(frame);
  const ms = now - last;
  last = now;
  ui.pointer();
  game.step(Math.max(0, Math.min(0.034, ms / 1000)));
  // nothing shows behind a full menu, so let the phone cool down
  const covered = ui.covered;
  if (!covered) game.view();
  ui.draw();
  ui.hud();
  if (ms < 250 && !covered) game.tune(ms);
}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => {
  pause(document.hidden);
  if (document.hidden && game.p) {
    game.save();
    if (game.mode === 'play' && !game.paused && !game.p.dead) ui.open('menu');
  }
  last = performance.now();
});
window.cirrus = { game, ui, input };
