// The Ivory Throne. One static block study for the review and Explore.
// A level's painted name can differ from the folder in its saved plan.
import { layout } from './realms/core.js';
import { mountains } from './ivory/peaks.js';
import * as avenue from './ivory/avenue.js';
import * as parade from './ivory/parade.js';
import * as chapel from './ivory/chapel.js';
import * as standards from './ivory/standards.js';
import * as swords from './ivory/swords.js';
import * as tilt from './ivory/tilt.js';
import * as measure from './ivory/measure.js';
import * as audience from './ivory/audience.js';
import * as citadel from './ivory/citadel.js';
import * as warrant from './ivory/warrant.js';
import * as witnesses from './ivory/witnesses.js';
import * as robes from './ivory/robes.js';
import * as finished from './ivory/made/rooms.js';

const chapters=[avenue,parade,chapel,standards,swords,tilt,measure,audience,citadel,warrant,witnesses,robes];
const merge=key=>Object.assign({},...chapters.map(group=>group[key]));
const back=Object.fromEntries([
  'the-causeway','the-parade','keep-it-dark','regimental-chapel',
  'the-sword-rack','high-water','the-lists','audience-court',
  'the-citadel','the-warrant','three-signs','behind-the-veil',
].map(id=>[id,mountains]));

export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('ivory',{
  rooms:merge('rooms'),roads:merge('roads'),views:merge('views'),edits:merge('edits'),back,finished
});
