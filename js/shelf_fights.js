// A dedicated rotation for each of the four courts of the Shelf. Body loaders
// can change independently. Aurelienne keeps her own encounter in bossfight.js.
import { sfx, setMood } from './audio.js';
import { cue, stage, finishShelf, ShelfTurn, GOLD } from './shelf_stage.js';
import { pascal } from './fight_pascal.js';
import { parasol } from './fight_parasol.js';
import { doves } from './fight_doves.js';
import { guest } from './fight_guest.js';

export const shelfFights = { pascal, doves, guest, parasol };

export function startShelf(g, e, fight) {
  e.fight = fight;
  e.actions = [];
  const intro = fight.intro ?? 0.92;
  e.next = Math.max(1.85, intro + 0.4);
  stage(e, fight.animate);
  cue(e, 'enter', intro);
  fight.start?.(g, e);
  e.m.root.position.set(e.x, 0, e.z);
  e.m.root.scale.setScalar(e.size);
  e.m.update(g.time + e.ph, 0, 0);
  if (fight !== guest) g.fx.beam(e.x, e.z, 2.5, GOLD, intro);
  g.fx.ring(e.x, e.z, 8, GOLD, 1);
  g.ui.say(e.d.lines[1]);
  sfx('choir');
  g.after(intro, () => {
    if (g.boss !== e) return;
    cue(e, 'idle', 0);
    e.immune = e.fix = false;
  });
}

export function thinkShelf(g, e, dt, d, ang, go) {
  const fight = e.fight;
  if (fight.update?.(g, e, dt)) return;
  // The Guest interrupts even an active reflection at half life. The others
  // finish the committed attack and its punish window first.
  const interrupt = e.phaseFloor && e.hp <= e.phaseFloor;
  if (!interrupt && !e.fix && d > 3.2 && e.vuln <= 0) {
    if (fight.walk) fight.walk(g, e, go);
    else go(ang, e.d.spd * e.sp);
  }
  e.next -= dt;
  if (e.immune || (!interrupt && e.next > 0)) return;
  if (e.phase === 1 && e.hp <= e.max * 0.5) {
    g.bossDrop(e);
    e.phaseFloor = 0;
    e.phase = 2;
    e.sp *= 1.12;
    e.i = 0;
    e.next = 1.15;
    e.notice = '';
    e.m.court.phase = 2;
    fight.change?.(g, e);
    g.fx.ring(e.x, e.z, 7, GOLD);
    g.shake(0.35);
    setMood(2, { phase: 2 });
    return;
  }
  const m = new ShelfTurn(g, e);
  e.cycle++;
  fight.turn(m, e.i++);
}

export function dieShelf(g, e) {
  finishShelf(g, e, e.fight.death || 1.4);
}
