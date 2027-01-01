// From six to nine on the outer track. The shell, floor markings and
// clocks use the same layout in Explore, the viewer and exported models.
import * as dawn from './west-dial.js';
import * as sand from './west-sand.js';
import * as ledger from './west-ledger.js';
import * as loan from './west-loan.js';

export const westRooms={...dawn.rooms,...sand.rooms,...ledger.rooms,...loan.rooms};
export const westRoads={...dawn.roads,...sand.roads,...ledger.roads,...loan.roads};
export const westBack={
  'the-first-dial':dawn.beyond,
  'borrowed-time':sand.beyond,
  'keep-it-dark':ledger.beyond,
  'the-loan-office':loan.beyond,
};
export const westEdits={
  // The painted dial stands at the centre. Widen the two wings of
  // the octagon to keep a 36 m landing on each side of the shoe.
  // 84 × .34 preserves the two bridge ends at their original ±28.56 m.
  'first-dial-court':{w:84,clearAt:[[-22,-93],[22,-93]]},
  'p-west-dial':{b:{room:'first-dial-court',x:-.34,y:.3}},
  'p-east-dial':{b:{room:'first-dial-court',x:.34,y:.3}},
  'z-dawn-blade':{y:-96,angle:0,h:18,height:16.5,solid:false},
  'z-shadow-line':{y:-110.5,h:29},
  // Extend both hidden ends along the original bearing. The drawn
  // stair stops only half a metre into each oblique gallery landing.
  // Climb at the apron, leaving the long upper run to the rim dials.
  'p-apron-west':{flightPosition:.048,b:{room:'west-rim-walk',x:.319,y:.3794}},
  'p-apron-east':{flightPosition:.048,b:{room:'east-rim-walk',x:-.319,y:.3794}},
  // Trim each skew landing to the inside of its room. Some points
  // outside the circular court resolved to the altar at its centre.
  'p-second-gear':{b:{room:'inner-gear-walk',x:-.3854,y:.21561}},
  // Both landings, the gate and the exit follow the line between dials.
  // The shorter route from the third glass joins before the threshold.
  'pendulum-gate-exit':doc=>({angle:sand.axis(doc).a*180/Math.PI}),
  'p-dial-gate':{a:{room:'bare-works-dial',x:0,y:0},b:{room:'pendulum-gate-exit',x:0,y:0}},
  'p-third-gate':{b:{room:'pendulum-gate-exit',x:-.4,y:.25}},
  'ex-h2':doc=>sand.axis(doc).exit,
  'p-third-dial':{a:{room:'third-glass-bend',x:.32,y:-.357},
    b:{room:'bare-works-dial',x:-.185,y:.39}},
  'p-assay-loft':{b:{room:'weight-bridge-head',x:-.1624,y:.38023}},
  'p-loft-balance':{b:{room:'balance-court',x:.2588,y:.37996}},
  'p-mezz-balance':{a:{room:'ledger-mezzanine',x:.31843,y:-.36528},b:{room:'balance-court',x:-.28706,y:.36075}},
  'p-balance-audit':{a:{room:'balance-court',x:.40492,y:-.22191},b:{room:'audit-balcony',x:-.40557,y:.21803}},
  'p-debt-rotunda':{b:{room:'borrower-rotunda',x:.3451,y:.25928}},
  // Bodies stop at the three curved plinths
  // and either end of the low parapet beside the south stair.
  'z-sand-arcade':{solid:false},
  'z-loan-southrim':{solid:false},
};

// Explore starts at a human viewpoint. The review also shows how
// the openings and silhouettes relate to the neighbouring crossings.
export const westViews={
  'six-landing':       [[0,6,0,8,10],        [-22,14,[0,3,177],30,52]],
  'gnomon-apron':      [[1,12,5,9,11],       [0,19,[0,4.92,103],55,52]],
  'west-rim-walk':     [[-2,7,-63,3,15.5],   [47,22,[-91,9.3,22],49,49]],
  'escapement-niche':  [[6,1,79,8,7],        [67,12,[-165,6.9,24],19,55]],
  'east-rim-walk':     [[2,7,63,3,15.5],     [-49,22,[91,9.3,22],49,49]],
  'obelisk-span':      [[0,8,0,7,9],         [0,14,[0,9,13],32,55]],
  'first-dial-court':  [[17,4,50,2.4,19.5],      [48,21,[2,9,-97],88,46]],
  'noon-sightline':    [[3.7,6,4,7,11],      [-117,36,[0,8,-144],106,59]],

  'seven-porch':       [[8,0,66,8,10],       [58,12,[135,3.6,147],29,53]],
  'first-glass-bay':   [[9,-4,135,8,9],      [131,16,[25,3,161],35,54]],
  'sand-chute-vault':  [[1,-6,165,9,7],      [173,11,[26,2.6,221],17.8,55]],
  'second-glass-arc':  [[10,1,86,10,11],     [71,16,[-103,8.6,97],33,54]],
  'inner-gear-walk':   [[-7,4,-65,11,10],    [-33,36,[14,3.9,32],43,56]],
  'third-glass-bend':  [[4,9,32,8,11],       [40,15,[-144,8.3,-31],33,53]],
  'bare-works-dial':   [[14,4,72,6,13],     [88,25,[-30,14.2,-112],73,48]],
  'pendulum-gate-exit':[[7.73,8.96,47,4,11],[29,17,[-126,22.85,-182],62,49]],

  'teller-vestibule':  [[-8,0,-82,8,9],      [-74,4,[-178.4,5.27,110.2],23,63]],
  'drawer-aisle':      [[-11,3,-72,8,11],    [-90,5,[-85,7.8,118],30,59]],
  'unclaimed-vault':   [[0,-5,171,9,7],      [180,10,[-86,2.9,185],17,55]],
  'assay-gallery':     [[-11,5,-64,7,11],    [8,16,[28,10.8,104],38,53]],
  'ledger-mezzanine':  [[-3,8,-27,7,10],     [-43,12,[-58,8,1],30,56]],
  'weight-bridge-head':[[3,8,28,8,10],       [-67,11,[119,8.76,8],29,54]],
  'balance-court':     [[-10,20,-26,1,15.5],  [-17,32,[32,14.6,-109],78,47]],
  'audit-balcony':     [[-9,5,-49,8,11],     [-39,11,[145,11.2,-164],29,54]],

  'pawn-threshold':    [[-8,0,-78,8,9],      [-74,8,[-174,3.1,127],22,54]],
  'collateral-hall':   [[-2,2,-25,6,10],     [-28,5,[-63,3.36,117],36.5,60]],
  'interest-arcade':   [[-7,-5,-146,9,11],   [-137,13,[59,8,130],33,53]],
  'pledge-vault':      [[0,-6,-165,9,7],     [-152,11,[55,6.9,189],19,56]],
  'foreclosure-walk':  [[-3,8,-15,4,10],     [-15,5,[-16,9.2,13],34.5,53]],
  'debt-antechamber':  [[3,6,29,9,11],       [17,20,[96,24,14],59,49]],
  'borrower-rotunda':  [[-5,11,-16,8,12],    [-8,13,[17,18,-102],72,49]],
  'forfeit-terrace':   [[-9,4,-64,9,11],     [-34,10,[125,12.2,-166],26,55]],
};
