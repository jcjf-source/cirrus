import { citadel, hull } from './fleet-quarter.js';
import { admiralty, dockyards } from './fleet-gate.js';

export const fleetRooms={...admiralty,...citadel};
export const fleetBack={'admiralty-pier':dockyards,'the-citadel':hull};
export const fleetEdits={
  // The two piles of keel blocks now sit under the actual hulls.
  // Their inside shoulders clear the 10 m width of the gangway.
  'z-gun-gate-w':{x:-11.1,y:-129.76,w:9.72,h:8.34},
  'z-gun-gate-e':{x:11.1,y:-129.76,w:9.72,h:8.34},
  // Carry both edges of the descending companionway onto the boat.
  // The short exposed return used to turn its rail back across the stair.
  'p-quarter-boat':{b:{room:'dispatch-boat',x:-.2593,y:.2604}},
  // Cut the southern gunwale back to the two sides of the waist stair.
  'z-vesper-southrim':{solid:false},
  'z-stern-gallery':{y:-127,w:10,h:30},
};
export const fleetViews={
  'twin-landings':    [[0,8,0,12,12],      [4,19,[0,3,181],44,61]],
  'magazine-pier':    [[9,12,32,12,10],   [38,14,[-101,2,92],34,56]],
  'prize-pier':       [[-11,7,-26,11,11],[-30,12,[99,2.9,90],32,58]],
  'powder-hulk':      [[-7,1,-86,9,6],    [-82,10,[164,2,96],12,68]],
  'muster-bridge':    [[0,13,2,12,11],    [6,14,[0,3.6,10],35,54]],
  'gunners-spur':     [[-8,8,-34,11,10],  [-31,14,[-93,1.91,-45],27,58]],
  'muster-yard':      [[0,9,0,5.8,15],     [1,4,[0,8.41,-115],43,49]],
  'last-gangway':     [[-2,2,-4,9,11],    [-6,9,[0,7,-206],23,54]],

  'the-offing':        [[-8,0,-33,8,11],    [-31,4,[-176,6.7,130],38,60]],
  'victualling-wharf': [[10,5,25,13,10],  [27,14,[-66,3,143],37,58]],
  'bosuns-hold':       [[0,-6,165,11,6],    [168,11,[-62,2,207],14,68]],
  'lighter':           [[6,10,23,10,10],    [28,11,[54,7,67],37,58]],
  'port-gangway':      [[9,8,49,9,10],      [50,8,[-79,8,33],33,60]],
  'forecastle':        [[-3,9,-42,10,12],   [-43,10,[-16,12,-56],36,63]],
  'quarterdeck':       [[-3,9,-5,9,13],    [-5,7,[92,13.7,-109],49,51]],
  'dispatch-boat':     [[5,-4,118,9,10],    [114,10,[191,7,-156],27,55]],
};
