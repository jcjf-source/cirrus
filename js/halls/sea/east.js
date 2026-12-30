// The east shore. Walk east between the two hulls, climb the double bend
// of the breakwater, then look down into the shell beds from the north.
import { divers, wreckChannel } from './east-divers.js';
import { tide, seaWall } from './east-tide.js';
import { oysters, shellRidge } from './east-oysters.js';

export const eastRooms={...divers,...tide,...oysters};
export const eastBack={
  'pearl-divers':wreckChannel,
  'high-water':seaWall,
  'the-breakwater':shellRidge,
};

// Carry each oblique boardwalk a little farther onto its landing.
// Extend along the drawn bearing, leaving the exposed span unchanged.
export const eastEdits={
  'p-stern-stbd':{a:{room:'divided-stern',x:.319,y:.408}},
  'p-stbd-shell':{a:{room:'starboard-wreck',x:.393,y:-.338}},
  'p-wreck-outfall':{a:{room:'timber-breakwater',x:.417,y:-.338}},
  'p-coral-nacre':{b:{room:'nacre-bed',x:.345,y:-.342}},
};

// [arrival offset in metres, Explore yaw, pitch, distance] and
// [review yaw, pitch, world target, distance, vertical FOV].
export const eastViews={
  'net-loft':         [[-8,0,-82,12,9],     [-84,5,[-193,6.6,61],21.5,57]],
  'divided-stern':   [[-13,1,-87,9,11],   [-79,7,[-110,3.4,53],31,54]],
  'port-wreck':      [[-10,8,-57,11,9],    [-49,10,[-21,3.4,-47],32,60]],
  'starboard-wreck': [[-12,-6,-131,10,10],  [-130,8,[-16,3.4,109],31,58]],
  'pearl-shrine-cove':[[4,1,27,10,6],      [29,9,[-16,1.8,170],15,55]],
  'shell-bank':      [[-11,-3,-111,14,10], [-128,13,[60,2.9,30],27,58]],
  'pool-bed':        [[-21,-11,-96,11,13], [-105,8,[136,3,-42],17.2,55]],
  'divers-tender':   [[-10,9,-47,13,9],    [-37,8,[227,7.8,-116],28,61]],

  'block-yard':      [[8,0,102,12,8],       [94,10,[140,3.3,164],23,57]],
  'inner-arm':       [[14,3,68,14,12],     [65,12,[8,6.5,132],33,58]],
  'sluice-casemate': [[0,-6,179,11,6],     [-167,8,[6,6.4,196],15,63]],
  'outer-corner':    [[8,6,38,13,10],    [32,12,[-114,6,55],30,56]],
  'storm-walk':      [[-10,9,-45,14,10],   [-36,16,[-72,11,-62],32,60]],
  'timber-breakwater':[[4,5,24,12,10],    [35,9,[84,11,31],34,64]],
  'breach':          [[-10,-8,-23,11,13],  [-18,11,[47,10.4,-111],24.5,51]],
  'outfall':         [[-7,3,-74,11,10],   [-65,10,[170,7,-143],25,58]],

  'high-strand':     [[8,-4,107,15,10],    [106,12,[172,6.4,-135],28,58]],
  'mother-bank':     [[15,1,65,13,12],     [61,11,[50,7,-135],34,58]],
  'pearl-fissure':   [[-2,5,-12,12,6],     [-20,9,[52,6.5,-198],15,59]],
  'the-saddle':      [[5,7,-151,13,11],   [-149,9,[-76,6,-94],14.5,50]],
  'coral-shelf':     [[-4,-6,-146,13,9],  [-144,12,[99,3,-13],26,59]],
  'empty-valves':    [[-2,10,-8,10,12],    [-26,11,[-124,4,17],35,58]],
  'nacre-bed':       [[-7,-6,-22,8,13],   [-21,8,[22,2.9,77],26,53]],
  'west-hinge':      [[-6,2,-64,12,9],     [-66,13,[-104,6.1,150],28.5,58]],
};
