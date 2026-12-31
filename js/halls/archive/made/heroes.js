// Who finishes what. Each file belongs to one builder and holds that pair of levels: see README.md.
import * as arrival from './arrival.js';
import * as catalogue from './catalogue.js';
import * as reading from './reading.js';
import * as bindery from './bindery.js';
import * as press from './press.js';
import * as unwritten from './unwritten.js';

const all = Object.assign({}, ...[arrival, catalogue, reading, bindery, press, unwritten].map((s) => s.stages));
export const stageOf = (folder) => ({ pieces: {}, rooms: {}, roads: {}, back: null, tone: {}, light: null, ...all[folder] });
