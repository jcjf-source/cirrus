// Translate the motions into each prop's own pivot coordinates. Slow machinery
// on the rim should never snap like a wind-up or give a second combat cue.
const { PI, sin, cos } = Math;
const wave = n => 0.5 - 0.5 * cos(n);
export function travel(part, t, phase = 0) {
  const a = t + phase;
  switch (part) {
    case 'wheel': return ((a * 0.38) % (2 * PI)) - PI;
    case 'spool': return ((a * 0.72) % (2 * PI)) - PI;
    case 'stamp': return 0.35 - 0.84 * wave(a * 1.4) ** 3;
    case 'hood': return 0.12 - 1.12 * wave(a * 0.82) ** 2;
    case 'grille': return -0.12 - 0.63 * wave(a * 0.7);
    case 'head': return 0.08 + 0.16 * sin(a * 0.73);
    case 'lid': return 0.09 + 0.43 * wave(a * 0.63);
    case 'arm': return 0.37 * sin(2.4 * t);
    case 'needle': return 0.32 * sin(3.2 * t);
    case 'bell': return 0.38 * sin(1.7 * t) * (0.4 + 0.6 * wave(0.68 * t));
    case 'pane': return 0.38 * sin(0.7 * a);
    case 'drum': return ((a * 0.54) % (2 * PI)) - PI;
    case 'key': return 0.104 * wave(3.4 * t) ** 2;
    default: return 0;
  }
}
