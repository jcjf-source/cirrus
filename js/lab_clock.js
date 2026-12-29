// Freeze only the Sandbox simulation. Menus keep their own pause state,
// and the normal action queue still accepts the next swing, roll or skill.
export const LAB_SPEEDS = [1, .75, .5, .25];
export const STEP_SECONDS = 1/60;
export const speedLabel = value => value === 1 ? 'Normal' : (100*value)+'% speed';
// The two optional shortcuts only borrow keys left free by the player's
// bindings. The HUD and the editor must advertise exactly the same keys.
export function clockKeys(actions) {
  return {
    freeze:actions?.has('KeyP') ? '' : 'KeyP',
    step:actions?.has('Period') ? '' : 'Period',
  };
}

export function clockRules(raw) {
  const rules = {};
  if (raw?.speed !== 1 && LAB_SPEEDS.includes(raw?.speed)) rules.speed = raw.speed;
  if (raw?.frames === true) rules.frames = true;
  return rules;
}

export function startLabClock(g, rules) {
  g.labClock = rules.frames || rules.speed
    ? { speed:rules.speed || 1, enabled:!!rules.frames, held:false, queued:0, flask:false }
    : null;
  g.ui?.labClockChanged?.();
}

const available = g => g.labClock?.enabled && g.mode === 'play' &&
  !g.paused && !g.leaving && !g.settingUpLab && !g.cine && !g.p.dead && !g.bossDead;

function resume(g) {
  g.labClock.held = false;
  g.labClock.queued = 0;
  g.ui?.labClockChanged?.();
}

export function toggleLabClock(g) {
  if (!available(g)) return;
  if (g.labClock.held) return resume(g);
  g.labClock.aim = null;
  g.labClock.held = true;
  g.ui?.labClockChanged?.();
}

export function queueLabFrame(g) {
  if (available(g) && g.labClock.held) g.labClock.queued++;
}

// Return null for a still frame. A step is a single 60 Hz simulation tick
// before the usual hit-stop. Neither long UI frames nor slow practice
// change the amount of time a step advances.
export function labFrame(g, dt) {
  const clock = g.labClock;
  if (g.paused || g.leaving || g.settingUpLab || g.mode !== 'play') return dt;
  if (g.cine || g.p.dead || g.bossDead) {
    // Cinematics hide the HUD and must be able to finish on their own.
    if (clock.held) resume(g);
    clock.flask = false;
    return dt;
  }
  if (clock.held) {
    if (!clock.queued) return null;
    clock.queued--;
    const r = g.report;
    if (r?.sandbox && r.result === 'live') r.sandbox.steps = (r.sandbox.steps || 0)+1;
  }
  // Flasks normally apply immediately on keydown, unlike other actions.
  if (clock.flask) {
    clock.flask = false;
    g.flask();
  }
  return clock.held ? STEP_SECONDS : dt*clock.speed;
}
