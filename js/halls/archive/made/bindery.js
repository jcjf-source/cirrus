// The Bindery and The Margins, finished. One builder owns this file, ../bindery.js and the files bindery-*.js. How it works: README.md.
import { ready } from './bindery-stuff.js';
import { codex, volumes } from './bindery-books.js';
import { rollers } from './bindery-rollers.js';

const own = (list) => Object.fromEntries(Object.entries(list).map(([key, f]) => [key, (k, ...a) => { ready(k); return f(k, ...a); }]));
export const stages = {
  'the-bindery': { pieces: own({ codex, volumes }), rooms: {}, roads: {}, back: null },
  'the-margins': { pieces: own({ rollers }), rooms: {}, roads: {}, back: null },
};
