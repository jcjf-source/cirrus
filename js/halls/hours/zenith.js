// The four courts nearest noon. A separate composition for each chamber
// lets us see the whole instrument as well as the view from the approach.
import * as noon from './zenith-meridian.js';
import * as post from './zenith-courier.js';
import * as signs from './zenith-witness.js';
import { dialOutline } from './zenith-works.js';
import * as below from './zenith-counterplate.js';

export const zenithRooms={...noon.rooms,...post.rooms,...signs.rooms,...below.rooms};
export const zenithRoads={...noon.roads,...post.roads,...signs.roads,...below.roads};
export const zenithBack={
  'the-citadel':noon.beyond, 'the-warrant':post.beyond,
  'three-signs':signs.beyond, 'behind-the-veil':below.beyond,
};

export const zenithEdits={
  // Leave a full flight between the boss floor and the raised cradle.
  // The rear wall, exit and centreline of the bridge stay in place.
  'armillary-cradle':{level:20,h:56,y:-227},
  'p-merid-cradle':{type:'stairs',width:32,end:20},
  // The plan's three straight curbs run across the stairs. Follow the
  // exposed arcs of the floor instead and leave each mouth open.
  'z-merid-southrim':{solid:false},
  'z-veil6-southrim':{solid:false},
  // Seat both corners of each skew crossing inside its landing. The
  // north descent to the witnesses passes just west of the first globe.
  'p-ecl-merid':{a:{room:'ecliptic-court',x:.22,y:-.33}},
  'p-wring-merid':{a:{room:'west-ring-landing',x:.31,y:-.24},b:{room:'meridian-dial',x:-.34,y:.17}},
  // Set the broken blade on the original spindle, six metres north
  // of the new yard centre. The longer south apron holds a complete
  // 40 m interception circle. Keep the three approach bearings fixed
  // and seat the two diagonal stairs inside the octagon.
  'dispatch-ring':{shape:'octagon',w:76,h:78,y:-26,clearAt:[[132,-10]]},
  'b-courier':{x:132,y:-10},
  'z-warr-southrim':{solid:false,y:11},
  'z-dispatch-post':{x:119,y:-59},
  'p-hall-ring':{flightPosition:.954,b:{room:'dispatch-ring',x:-29.4/76,y:-2.7/78}},
  'p-ridge-ring':{flightPosition:.924,b:{room:'dispatch-ring',x:-47*.31/76,y:(94.04*.31-6)/78}},
  'p-ring-express':{flightPosition:.092,a:{room:'dispatch-ring',x:53.28*.32/76,y:(-78.4*.32-6)/78}},
  'p-min-bag':{a:{room:'minute-station',x:.18,y:.38}},
  'p-bag-dead':{a:{room:'baggage-terrace',x:.23,y:.38},b:{room:'dead-letter-arc',x:-.23,y:-.38}},
  'p-dead-hall':{b:{room:'pendulum-sorting-hall',x:-.18,y:.33}},
  // Keep the bridge bed outside the open machinery. The hub,
  // descent, lower chamber and exit line up on one diagonal.
  'open-works-dial':dialOutline,
  'p-sun-dial':{flightPosition:.959,b:{room:'open-works-dial',x:-.216,y:-.29}},
  // The three ways share the terrace socket. Retain the offset at
  // the eastern landing to pass north of the third witness's plinth.
  'p-cres-bead':{b:{room:'bead-terrace',x:0,y:0}},
  'p-bead-dial':{flightPosition:.947,a:{room:'bead-terrace',x:0,y:0},b:{room:'open-works-dial',x:-.354,y:.014}},
  'thirteenth-shaft':{y:152,h:44,level:-6},
  'ex-h11':{x:198,y:158},
  'p-dial-shaft':{type:'stairs',end:-6,width:10,flightPosition:.082,
    a:{room:'open-works-dial',x:.265625,y:.265625},
    b:{room:'thirteenth-shaft',x:-.29,y:-.29}},
  'p-bead-shaft':{end:-6,flightPosition:.84,b:{room:'thirteenth-shaft',x:-.368,y:.212}},
  'p-pin-pit':{a:{room:'pin-gallery',x:.31,y:.35},b:{room:'counterweight-pit',x:-.29,y:-.32}},
  'p-pit-ledge':{b:{room:'broken-span-ledge',x:-.28,y:.32}},
  // The plate is north of the arena. Bring the exit in line with the
  // slit and use the two castings themselves as the solid parts.
  'p-pin-dial':{flightPosition:.96},
  'p-ledge-dial':{flightPosition:.94},
  'z-back-of-noon':{solid:false},
  'p-dial-slot':{width:4.2,a:{room:'thirteenth-dial',x:0,y:-.29},
    b:{room:'thirteenth-slot-exit',x:0,y:.39}},
  'thirteenth-slot-exit':{shape:'octagon',x:64,y:-176},
  'ex-h12':{x:64,y:-182},
};

export const zenithViews={
  'zenith-vestibule':     [[-8,0,-83,8,10],    [-61,12,[-154,5,173],32,52]],
  'equinox-walk':         [[-14,3,-68,8,11],   [-68,15,[-32,8,164],42,54]],
  'solstice-gallery':     [[-10,7,-50,9,11],   [-52,14,[98,13,90],37,54]],
  'zenith-vault':         [[-6,0,-87,7,7],     [-74,14,[165,10,92],20,50]],
  'ecliptic-court':       [[2,12,-18.4,5,12],  [-19,12,[-62,12.7,40],46,48]],
  'west-ring-landing':    [[0,8,-46,6,10],     [-42,14,[-87,18.6,-57],34,58]],
  'meridian-dial':        [[5,17,5.6,5,17],      [-29,19,[15,20.6,-145],94,49]],
  'armillary-cradle':     [[-3,12,-6,8,11],    [180,14,[16,27,-196],54,52]],

  'minute-station':       [[-8,-4,-138,8,10],  [-128,14,[-182,11,-124],30,52]],
  'baggage-terrace':      [[-11,-8,-111,9,12], [-121,13,[-143,14.6,-17],46,54]],
  // Stand just west of the two seals so both stay in shot in Play.
  'dead-letter-arc':      [[-6.8,8.5,-73,11,12], [149,18,[-73,9,91],34,54]],
  'lost-post-vault':      [[0,-6,175,8,7],     [168,14,[-72,6,159],19,53]],
  'pendulum-sorting-hall':[[-10,2,-81,8,11],   [-79,14,[-12,14.3,-18],44,55]],
  'pigeonhole-ridge':     [[-9,2,-67,8,11],    [-59,15,[58,14.4,74],40,53]],
  // Keep the counter and the heel of the blade in the same frame,
  // even when entering on a tall phone. The player stays by the dial.
  'dispatch-ring':        [[-16,9,-24,5.6,13.5], [-28,25,[128,4.5,-28],94,50],[-18.75,6.2,24]],
  'express-pier':         [[-8,6,-50,7,11],    [-64,14,[204,12.8,-125],36,55]],

  'observatory-porch':    [[8,0,96,7,10],      [43,16,[176,12,-126],37,53]],
  'sun-instrument-walk':  [[12,2,63,8,12],     [21,19,[52,10,-127],43,57]],
  'crescent-arcade':      [[12,2,74,9,11],     [41,18,[-90,10,-83],44,54]],
  'astrolabe-closet':     [[6,0,87,7,7],       [81,12,[-159,6.87,-82],18.6,57]],
  'bead-terrace':         [[-12,2.82,-76.8,7,11],[-76.8,23,[-64,9,62],53,50]],
  'open-works-dial':      [[-12,9,-24,11,14],  [-16,21,[74,3.3,34],62,47]],
  // Sight along the slit and keep the sword clear of the XIII inlay.
  'thirteenth-shaft':     [[-9,-4,-131.5,7,18.25],[-135,24,[192,0,152],39,55]],

  'shaft-landing':        [[-6,-4,-143,8,11],  [-159,16,[-175,17,-121.5],38,56]],
  'pin-gallery':          [[-10,6,-68,8,12],   [28,17,[-134,12,7],50,55]],
  'counterweight-pit':    [[16.15,-10.4,-29,17,12.6], [-153,22,[-24,9.6,118.5],49.5,57]],
  'forgotten-tick-vault': [[0,-6,170,7,7],     [164,12,[-24,3.37,185],18.6,54]],
  'broken-span-ledge':    [[3,7,27,7,11],      [8,14,[93,13,42],42,55]],
  'thirteenth-dial':      [[-7,13,-11,8,15],   [-47,24,[64,9.3,-84],79.5,54.5]],
  'thirteenth-slot-exit': [[-4,7,-14,8,10],    [17,16,[64,4,-176],36,51]],
};
