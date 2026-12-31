// The long east avenue, the hand, the hub, then the approach to Noon.
import {streetRooms,streetRoads,streetBack} from './east-street.js';
import {handRooms,handRoads,handBack} from './east-hand.js';
import {swingRooms,swingRoads,swingBack} from './east-swing.js';
import {noonRooms,noonRoads,noonBack} from './east-noon.js';

export const eastRooms={...streetRooms,...handRooms,...swingRooms,...noonRooms};
export const eastRoads={...streetRoads,...handRoads,...swingRoads,...noonRoads};
export const eastBack={
  'clock-street':streetBack,'high-water':handBack,'the-long-swing':swingBack,'noon-gate':noonBack,
};

// Extend the inner end of an oblique stair behind its landing. Both
// outside corners must lie on the floor. The exposed flight stays put.
// Actual jambs and tower feet replace the solid study rectangles.
export const eastEdits={
  'z-clock-front-n':{solid:false},'z-clock-front-s':{solid:false},
  'z-hand-chapel':{solid:false},'z-twin-beam':{solid:false},'z-hub-southrim':{solid:false},
  'z-noon-tower-w':{solid:false},'z-noon-tower-e':{solid:false},
  'p-pin-cliff':{a:{room:'pinion-landing',x:-.2321,y:-.4089},b:{room:'chapel-cliff-walk',x:.2419,y:.4277}},
  // The plan describes a 13.8 m hand. Its saved width is rounded to 14.
  'p-pivot-dial':{a:{room:'hand-pivot',x:-.1916,y:-.4},width:13.8},
  'p-cliff-cloister':{a:{room:'chapel-cliff-walk',x:-.2828,y:-.4135},b:{room:'chapel-cloister',x:.277,y:.4037}},
  'high-water/p-dial-exit':{b:{room:'hub-gate-exit',x:.3997,y:.3243}},
  'p-pivot-exit':{a:{room:'hand-pivot',x:-.4156,y:-.1204},b:{room:'hub-gate-exit',x:-.1137,y:.4178}},
  // The two arc sockets in the plan are mirrors. Calling out their
  // centres avoids the polygon fallback changing just one bearing.
  'p-hub-north':{b:{room:'north-arc',x:0,y:0}},
  'p-hub-south':{b:{room:'south-arc',x:0,y:0}},
  'the-long-swing/p-dial-exit':{b:{room:'escapement-exit',x:.4229,y:-.1397}},
  'p-el-west':{a:{room:'eleventh-landing',x:-.3845,y:-.386},b:{room:'west-chime-court',x:.268,y:.4059}},
  'p-el-east':{a:{room:'eleventh-landing',x:.3845,y:-.386},b:{room:'east-chime-court',x:-.268,y:.4059}},
  'p-west-apron':{a:{room:'west-chime-court',x:.3166,y:-.3856}},
  'p-east-apron':{a:{room:'east-chime-court',x:-.3166,y:-.3856}},
};

// Arrival and review cameras. Arrivals are relative to the room floor.
// A review point can instead be the pivot of the instrument up ahead.
export const eastViews={
  'three-gate':          [[-8,0,-88,10,10],   [-85,7,[-196,4.7,0],32,57]],
  'mainspring-row':      [[-12,0,-87,10,10],  [-90,3,[-107,6.96,-4],34,54]],
  'missing-bay-alley':   [[-9,-5,-145,13,10],[-168,12,[-19,9.5,104],36,55]],
  'mainspring-vault':    [[0,-7,180,14,7],    [-170,10,[-18,10.9,164],28.5,52]],
  'pendulum-archway':    [[-15,0,-87,9,11],   [-90,0,[7,5.62,-10],45,44]],
  'guild-overlook':      [[-7,2,-67,12,10],   [-130,12,[104,13.3,94],38,53]],
  'globe-causeway':      [[-15,0,-88,10,10],  [-72,16,[128,10.4,-14],43.5,58]],
  'armillary-terrace':   [[-12,0,-90,9,10],   [-72,9,[228,19.85,-14],59,52]],

  'pinion-landing':      [[8,4,68,13,10],     [59,13,[173,3.8,134],31,56]],
  'gear-gallery':        [[9,0,72,14,11],     [31,14,[65,8.8,115],32,57]],
  'oil-pan-vault':       [[0,-7,180,11,7],    [149,17,[64,9.4,193],23,52]],
  'chapel-cliff-walk':   [[9,8,41,12,11],     [43,14,[103,10,3],40,52]],
  'hand-pivot':          [[-9,-11,13,10,11],  [32,18,[-65,9.1,4],76,52]],
  'swing-wheel-court':   [[7,18,17,10,11],    [24,16,[-86,20.7,-78],63,59]],
  'chapel-cloister':     [[2,4,76,12,10],     [89,7,[16,13.3,-104],22,60]],
  'hub-gate-exit':       [[10,7,54,12,9],     [39,14,[-169,14.5,-152],36,58]],

  'hub-vestibule':       [[8,0,90,11,10],     [94,26,[188,6.3,0],43,55]],
  'north-arc':           [[12,6,72,12,11],    [41,19,[83,9.5,-87],46,54]],
  'south-arc':           [[12,-6,107,13,11],  [139,19,[83,9.5,87],46,54]],
  'beat-box-vault':      [[0,-5,179,13,7],    [170,14,[86,9.54,154],22,56]],
  'pivot-gallery':       [[2,-9,163,11,10],   [157,22,[64,13.4,0],45,53]],
  'hub-dial':            [[10,8,13,10,12],    [21,19,[-58,11.95,-10],56,48]],
  'west-gate-tower':     [[9,6,46,10,9],      [36,13,[-144,19.65,-72],46,55]],
  'escapement-exit':     [[6,-1,91,12,10],    [121,15,[-188,16,42],38,53]],

  'eleventh-landing':    [[0,8,0,10,10],      [0,14,[0,5.47,194],28,57]],
  'west-chime-court':    [[10,9,17,12,11],    [32,14,[-106,9.42,99],38,55]],
  'east-chime-court':    [[-4,4,-61,13,10],   [-53,11,[108,10.5,100],34,56]],
  'missing-stone-vault': [[-8,0,-92,12,7],    [-73,13,[169,7.24,101],19.5,55]],
  'sun-stair-landing':   [[0,9,0,9,11],       [-7,9,[0,12.6,8],48,51]],
  'west-tower-ledge':    [[10,7,53,11,9],     [48,13,[-95,15.66,-53],36,57]],
  'noon-forecourt':      [[0,16,0,7,12],      [-15,16,[0,18.97,-113],70,51]],
  'noon-threshold':      [[0,-4,175,10,9],    [171,13,[0,17,-184],51,51]],
};
