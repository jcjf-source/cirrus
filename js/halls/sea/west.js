// West along the great chain, from the market down to the salt flats
// and up to the Anchorite's court. The saved plans stay untouched.
import {harbourRooms, harbourWater} from './west-harbour.js';
import {mooringRooms, mooringWater} from './west-mooring.js';
import {anchorRooms, anchorWater} from './west-anchors.js';
import {capstanRooms, capstanWater} from './west-capstan.js';

export const westRooms={...harbourRooms,...mooringRooms,...anchorRooms,...capstanRooms};
export const westBack={
  'salt-harbour':harbourWater,
  'the-mooring':mooringWater,
  'keep-it-dark':anchorWater,
  'anchor-watch':capstanWater,
};

export const westEdits={
  // Extend the planks by 1–2 m under oblique landings along their
  // original bearings so the 3 m approach remains clear at both ends.
  'p-market-ferry':{b:{room:'old-ferry',x:-.1937,y:.4301}},
  'p-dock-fairway':{b:{room:'split-fairway',x:.3442,y:.3981}},
  'p-dock-ferry':{a:{room:'dry-dock',x:.4423,y:-.2304},b:{room:'old-ferry',x:-.4341,y:.2125}},
  'p-warp-drum':{a:{room:'warping-ground',x:.437,y:-.242}},
  // Align the 8 m slot between the two shoulders with the boardwalk.
  // Cut the actual opening out of each solid architectural reservation.
  'z-split-slip':{x:-85.7,w:8,h:16,angle:95.9,solid:false},
  'z-twin-anchors':{angle:116.565,solid:false},
  // Return the low curb around the southern stair instead of across it.
  'z-capstan-southrim':{solid:false},
};

// [east, south, yaw, pitch, radius] in Explore, then a wider review
// shot with its own aim point in world metres and vertical field of view.
export const westViews={
  'fish-market':     [[0,6,-4,9,8],        [-4,8,[-11,6.6,179],28,54]],
  'dry-dock':        [[1,12,-4,9,10],      [16,14,[-20,2,104],34,54]],
  'split-fairway':   [[11,11,13,11,9],     [15,12,[-88,1.9,15],32,53]],
  'old-ferry':       [[-14,8,-34,8,11],    [-39,12,[73,3.2,30],35,53]],
  'wrecked-bow-cove':[[-6,1,-87,8,7],     [-73,12,[140,2.2,38],18,55]],
  'salt-bar':        [[-5,10,7,5,12],      [23,11,[-76,4,-79],26,55]],
  'launch-bed':      [[-16,6,-46,11,12],   [-43,16,[24,2,-111],38,55]],
  'launch-tongue':   [[0,1,141,10,10],     [141,9,[96,2,-166],21,54]],

  'anchor-yard':     [[-8,0,-64,6,10],     [-66,9,[-194,2.6,7],22,52]],
  'south-shingle':   [[-15,-9,-116,12,11], [-118,12,[-109,2,93],31,55]],
  'chain-pier':      [[-17,5,-72,10,10],   [-61,11,[-89,3.2,-45],31,54]],
  'bell-buoy-ridge': [[6,5,42,6,9],        [50,11,[-86,6,-122],16,55]],
  'torn-bank':       [[-13,3,-47,11,10],   [-52,14,[-6,3,107],33,53]],
  'sunken-shoal':    [[-12,5,-64,10,10],   [-50,12,[26,2.7,-56],30,54]],
  'warping-ground':  [[-15,-8,-118,7,11],  [-117,3,[89,1.34,31],20.8,54]],
  'drum-seat':       [[-10,3,-65,13,9],    [-67,14,[196,5.5,-18],25,56]],

  'towpath':         [[-6,6,-43,11,8],     [-52,10,[-177.6,2,123],23,54]],
  'lamp-stores':     [[-9,10,15,12,9],     [19,13,[-118,2.5,39],29,56]],
  'oil-cellar':      [[7,3,72,10,6],       [72,10,[-177,2,42],20,58]],
  'the-capes':       [[-14,4,-101,6,11],   [-95,12,[-64,6.6,-73],35,54]],
  'keepers-stair':   [[-11,2,-141,9,10],   [-111,12,[47,6.1,-83],30,55]],
  'fluke-causeway':  [[-13,4,-78,10,10],   [-72,10,[-8,2.2,34],28,54]],
  'lantern-foot':    [[-7,14,-27,8,11],    [-27,8,[104,3.1,19],37,52]],
  'service-platform':[[6,0,50,10,9],       [54,10,[191,2.2,56],24,57]],

  'warp-shed':       [[-8,0,-91,10,8],     [-90,5,[-184,1.48,128],20,55]],
  'flood-cut':       [[-14,2,-73,12,10],   [-74,14,[-83,2,128],30,54]],
  'haul-road':       [[-18,0,-68,4,13],    [-37,11,[60,4.5,121],43,54]],
  'chain-locker':    [[-6,-4,-112,8,7],    [-109,11,[124,1.9,167],16,56]],
  'cable-shoal':     [[-5,9,-23,10,9],     [-25,12,[-35,2.2,21],26,53]],
  'ratchet-teeth':   [[-5,13,15,13,10],    [8,15,[90,6.3,14],32,54]],
  'capstan-court':   [[7,13,22,10,12],     [22,10,[-14,6.7,-108],39,53]],
  'pawl-ledge':      [[10,6,61,13,10],     [59,12,[-116,6.3,-159],27,54]],
};
