// From the broken roof down to the congregation in the ice.
import * as arches from './roof-arches.js';
import * as rotunda from './roof-rotunda.js';
import * as glacier from './roof-glacier.js';
import * as choir from './roof-choir.js';

const chapters=[arches,rotunda,glacier,choir];
const merge=key=>Object.assign({},...chapters.map(chapter=>chapter[key]));
export const rooms=merge('rooms'),roads=merge('roads'),views=merge('views'),edits=merge('edits');
