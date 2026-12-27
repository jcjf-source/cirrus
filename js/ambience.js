// Six two-second recordings in file order. Leave long stretches of the
// island to the score and the player's footsteps.
export const ISLAND_CUES = {
  fountain: 0.28, leaves: 0.3, wick: 0.22, arch: 0.22, timber: 0.44, gust: 0.24,
};
const places = { shelf: 'fountain', orchards: 'leaves', lamps: 'wick', stair: 'arch' };
const windStrength = { gust: 1, leaves: 0.82, arch: 0.55, timber: 0.44 };

function sourcePan(g, name, fallback) {
  if (name === 'timber') return g.pan(g.world.shipAt[0]);
  const sources = name === 'wick' ? g.world?.lamps : name === 'fountain' ? g.world?.falls : null;
  if (!sources?.length) return fallback;
  let nearest = 30 * 30, pan = fallback;
  for (const [x, , z] of sources) {
    const d = (g.p.x - x) ** 2 + (g.p.z - z) ** 2;
    if (d < nearest) {
      nearest = d;
      pan = g.pan(x) * 0.7;
    }
  }
  return pan;
}

// One voice per island. Stay out of combat and fade the current sound
// promptly on a new encounter. Never consume a combat or loot roll.
export class IslandAmbience {
  wait = 2.4;
  turns = 0;
  quiet = 0;
  breeze = 0;
  drift = 0;
  remaining = 0;
  constructor(play) {
    this.play = play;
  }
  stop() {
    this.release?.();
    this.release = null;
    this.quiet = 0;
    this.remaining = 0;
  }
  update(g, dt, fighting) {
    // The breeze bends grass and carries petals downwind. Integrating
    // travel lets them settle without snapping back when a gust ends.
    if (this.remaining > 0 || this.breeze > 0) {
      this.remaining = Math.max(0, this.remaining - dt * this.rate);
      if (g.feedback?.steady) this.breeze = this.remaining = 0;
      const target = this.remaining > 0 ? Math.sin(this.remaining * Math.PI / 2) ** 2 * windStrength[this.last] : 0;
      this.breeze += (target - this.breeze) * (1 - Math.exp(-10 * dt));
      if (this.breeze < 0.001 && !this.remaining) this.breeze = 0;
      this.drift += this.breeze * dt * 2.2;
    }
    if (fighting || g.cine || g.p.dead || g.leaving || g.p.hp < g.st.life * 0.32) {
      if (this.release || this.quiet) this.stop();
      this.wait = Math.max(this.wait, 3);
      return;
    }
    this.quiet += dt;
    if (this.quiet > 2.3) this.release = null;
    const now = g.atShip ? 'timber' : g.here < 0 ? 'gust' : places[g.s.realm] || 'gust';
    // A bridge can be crossed in a couple of seconds. Let the gust play
    // while the hero is on it, with a minimum gap even if they turn back.
    if (now !== this.last && (now === 'timber' || now === 'gust') && this.quiet > 3) {
      this.wait = Math.min(this.wait, 0.45);
    }
    this.wait -= dt;
    if (this.wait > 0) return;
    if (g.ui?.advising) {
      this.wait = 1;
      return;
    }
    const i = this.turns++;
    const pan = sourcePan(g, now, i % 2 ? 0.23 : -0.2);
    this.rate = [1, 0.96, 1.04, 0.99][i % 4];
    this.release = this.play(now, pan, this.rate);
    this.remaining = windStrength[now] && !g.feedback?.steady ? 2 : 0;
    this.quiet = 0;
    this.last = now;
    this.wait = 12 + (i * 7) % 11;
  }
}
