import { hold } from './greybox_rules.js';
import vigil from '../greybox/vigil.js';
import spindle from '../greybox/spindle.js';
import processional from '../greybox/processional.js';

for (const level of [vigil, spindle, processional]) hold(level);
