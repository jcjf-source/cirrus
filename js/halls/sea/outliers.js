// The three side voyages. The fallen light is sighted on the salt table
// before we reach its unlit side in the final stage.
import { hunt, spiral } from './outliers-undertow.js';
import { bearings, horizon } from './outliers-signs.js';
import { reef, shoals } from './outliers-reef.js';

export const outliersRooms={...hunt,...bearings,...reef};
export const outliersBack={
  'the-warrant':spiral, 'three-signs':horizon, 'behind-the-veil':shoals,
};

export const outliersEdits={
  // Give the oblique gangplank and the observation stair a tongue of
  // floor inside both landings. The original stair began outside the disc.
  'p-outer-frigate':{a:{room:'outer-current',x:.4,y:.15}},
  'p-table-slit':{a:{room:'sighting-table',x:-.31,y:-.29},b:{room:'observation-slit',x:.27,y:.35}},
  // A sailor can descend the bypass UNDER the ribs. The two actual rock
  // shoulders are solid, as are the timbers propping up the torn stern.
  'z-hanging-hulk':{solid:false},
  // The plan projected the entire tilted lantern down onto the stair.
  // Stop at the square stone footing. The gallery hangs out over water.
  'z-fallen-tower':{x:150,h:10},
  // Follow the arc east of the gangplank, leaving the whole mouth open.
  'z-raft-southrim':{solid:false},
};

// Entry offset, yaw, pitch, distance. The second camera gives the room
// composition with the same entry point and a 1.8 m figure for scale.
export const outliersViews={
  'high-bluff':        [[-8,-2,-138,14,11],[-136,12,[-172,9,-146],28,51]],
  'outer-current':    [[-19,3,-67,14,13],[-55,20,[-44,10,-160],48,48]],
  'listing-frigate':  [[-15,-7,-124,7,13],[-119,17,[96,11,-112],40,50]],
  'rib-chute':        [[-1,-14,174,6,13],[168,13,[102,8,24],40,48]],
  'keel-pocket':      [[-7,0,-90,10,7],[-84,13,[173,5.7,24],20,51]],
  'inner-eddy':       [[15,-7,108,12,10],[119,16,[51,3,133],40,52]],
  'silt-basin':       [[7,14,8,8,15],[12,15,[-68,3,37],51,48]],
  'torn-rail':        [[12,-6,113,10,9],[117,15,[-180,2,112],32,49]],

  'lead-line':        [[8,0,80,12,10],[80,14,[190,1,48],25,49]],
  'first-bearing':    [[16,-7,66,14,13],[59,18,[100,2,109],43,50]],
  'sounding-field':   [[17,8,49,13,13],[31,19,[62,2,-49],51,46]],
  'chart-shack':      [[0,8,0,10,8],[-9,13,[64,2,-113],21,47]],
  'last-bearing':     [[17,0,49,12,12],[51,17,[-44,2,105],43,48]],
  'sighting-table':   [[7,15,26,21,15],[31,32,[-92,1,-32],53,51]],
  'observation-slit': [[-4,-1,50,6,9],[50,7,[-198,6,-122],20,48]],

  'keepers-house':    [[-6,-6,-121,10,9],[-122,12,[-179,6,-119],24,53]],
  'service-bridge':   [[-12,-12,-130,12,11],[-131,17,[-110,2,15],43,51]],
  'lens-stores':      [[-11,-14,-146,12,12],[-156,17,[-47,2,135],44,50]],
  'fresnel-vault':    [[7,0,90,9,7],[84,12,[-128,2,148],20,49]],
  'tide-gauge-shoal': [[-14,0,-72,11,10],[-61,15,[16,2,14],36,50]],
  'lower-reef':       [[-13,3,-25,10,13],[-33,14,[86,2,125],42,49]],
  'foundation-raft':  [[-5,15,-18,5,15],[-15,11,[138,4,-20],54,47]],
  'blind-side':       [[6,-6,177,5,15],[178,11,[155,7,-144],26,49]],
};
