// Shared entry, turn and death timing for bosses that act out authored cues.
// The Shelf ships together. Later courts bring their own fight with the body.
import { sfx, setMood } from './audio.js';
import { cue, stage, finishFight, CourtTurn, GOLD } from './court_stage.js';
import { announce } from './court_feedback.js';
import { herald } from './ruler_fx.js';
import { pascal } from './fight_pascal.js';
import { parasol } from './fight_parasol.js';
import { doves } from './fight_doves.js';
import { guest } from './fight_guest.js';

export const shelfFights = { pascal, doves, guest, parasol };

export function startFight(g, e, fight) {
  e.fight = fight;
  const intro = fight.intro ?? 0.92;
  e.next = Math.max(1.85, intro + 0.4);
  stage(e, fight.animate);
  cue(e, 'enter', intro);
  fight.start?.(g, e);
  e.m.root.position.set(e.x, 0, e.z);
  e.m.root.scale.setScalar(e.size);
  e.m.update(g.time + e.ph, 0, 0);
  announce(g, e, intro);
  g.fx.ring(e.x, e.z, 8, GOLD, 1);
  g.ui.say(e.d.lines[1], true);
  // Clear the opening line before the first active floor warning.
  g.after(e.next - 0.32, () => { if (g.boss === e) g.ui.clearSpeech(); });
  sfx('choir');
  g.after(intro, () => {
    if (g.boss !== e) return;
    cue(e, fight.idle ?? 'idle', fight.idle ? 1 : 0);
    e.immune = e.fix = false;
    fight.ready?.(g, e);
  });
}

export function thinkFight(g, e, dt, d, ang, go) {
  const fight = e.fight;
  if (fight.update?.(g, e, dt)) return;
  // A protected phase transition can interrupt an active attack. The Guest
  // leaves his pool and the Doves recall their guards at half life.
  const interrupt = e.phaseFloor && e.hp <= e.phaseFloor;
  if (!fight.stationary && !interrupt && !e.fix && d > 3.2 && e.vuln <= 0) {
    if (fight.walk) fight.walk(g, e, go);
    else go(ang, e.d.spd * e.sp);
  }
  e.next -= dt;
  if ((e.immune && !e.hanging) || (!interrupt && e.next > 0)) return;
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
    herald(g, e, 7);
    g.shake(0.35);
    setMood(2, { phase: 2 });
    return;
  }
  if (!e.cycle) g.ui.clearSpeech();
  const m = new CourtTurn(g, e);
  e.cycle++;
  fight.turn(m, e.i++);
}

export function dieFight(g, e) {
  finishFight(g, e, e.fight.death || 1.4);
}
