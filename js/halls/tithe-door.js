// The Tithe Door, built on its plan (plans/03-thousand-lamps/the-tithe-door): from the pilgrims' landing to the gate that never opens.
import { arcadeSteps, beyond as horizon, forecourt, gate, gateSteps, terrace } from './tithe-court.js';
import * as R from './tithe-rooms.js';
import { divide } from './tithe-ruins.js';

export const beyond = (c) => { R.chests(c); horizon(c); };
export const look = { landing: 'dim', names: 'cool', spare: 'cool', paupers: 'dim', fragment: 'dim', nave: 'pale', 'nave-west': 'pale', 'nave-east': 'pale' };

// The camera of the first picture: level, seven metres over the bridge, with its lens shifted. js/lookout.js
const W = 1449, yh = 680, f = 1150;
export function view(lay) {
  const court = lay.at('forecourt'); court.enter = [0, 10];
  lay.start = lay.P.indexOf(court);
  // where somebody stands who goes straight to a room, and how he sees it
  const names = lay.at('names'); names.enter = [-51 - names.x, -121 - names.z]; names.focus = { yaw: 0.12, pitch: 0.1, radius: 13 };
  const nave = lay.at('nave'); nave.enter = [4 - nave.x, -206 - nave.z]; nave.focus = { yaw: 0.4, pitch: 0.42, radius: 30 };
  for (const [id, yaw, pitch, radius] of [['landing', 0, 0.2, 18], ['porch', 0, 0.24, 24], ['paupers', -0.3, 0.4, 24], ['fragment', 0, 0.4, 22], ['benches', -0.4, 0.4, 28], ['nave-west', -0.5, 0.4, 24], ['nave-east', 0.5, 0.4, 24], ['buttress', 0.5, 0.35, 24], ['perch', -0.4, 0.4, 22], ['step', 0, 0.22, 24], ['spare', 0.3, 0.5, 20], ['west-terrace', -0.5, 0.35, 22], ['east-terrace', 0.5, 0.35, 22], ['gate', 0, 0.3, 24], ['west-lookout', 0, 0.35, 20], ['east-lookout', 0, 0.35, 20], ['west-door', 1.1, 0.4, 20], ['east-door', -1.1, 0.4, 20]]) { const p = lay.at(id); if (p) p.focus = { yaw, pitch, radius }; }
  // On the last bridge the camera sinks behind him until the whole gate stands over it, and it is back before the bowl
  const part = (a, b, v) => { const f = Math.min(1, Math.max(0, (v - a) / (b - a))); return f * f * (3 - 2 * f); };
  lay.film = (p) => Math.abs(p.x) < 9 && p.z < -338 && p.z > -391 ? part(-338, -353, p.z) * part(-391, -379, p.z) : 0;
  return { room: lay.start, pitch: 0.36, radius: 22, tone: { expo: 1.08 }, shot: { yaw: 0, eye: { x: 0, y: 18.6, z: -363.5 }, fov: (Math.atan(W / 2 / f) * 360) / Math.PI, shift: 1 - (2 * yh) / W } };
}

const rooms = {
  landing: R.landing, porch: R.porch, names: R.aisle, paupers: R.paupers, fragment: R.fragment, nave: R.nave, 'nave-west': R.naveAisle, 'nave-east': R.naveAisle, benches: R.benches,
  buttress: R.buttress, perch: R.perch, step: R.step, spare: R.spare, 'west-lookout': R.lookout, 'east-lookout': R.lookout, 'west-door': R.door, 'east-door': R.door,
  forecourt, 'west-terrace': terrace, 'east-terrace': terrace, gate,
};
export const room = (c, p) => { rooms[p.id](c, p); divide(c, p); };
const roads = {
  'landing-to-porch': R.pilgrims, 'names-to-nave': R.fallen, 'paupers-to-fragment': R.fallen, 'fragment-to-nave': R.fallen, 'step-to-forecourt': R.bridge, 'forecourt-to-gate': gateSteps,
  'forecourt-to-west-terrace': arcadeSteps, 'forecourt-to-east-terrace': arcadeSteps,
};
export const road = (c, b) => (roads[b.id] ?? R.way)(c, b);
