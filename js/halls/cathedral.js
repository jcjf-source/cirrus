// Walkable geometry review for the inner Thousand Lamps stages.
// All changes to reservations are made on a copy, before collision is built.
import * as T from '../three.js';
import { paving, props } from './cathedral/decks.js';
import { naveRooms } from './cathedral/nave.js';
import { citadelRooms } from './cathedral/citadel.js';
import { theatreRooms } from './cathedral/theatre.js';
import { archiveRooms } from './cathedral/archive.js';
import { rad, polar } from './cathedral/blocks.js';
export { beyond } from './cathedral/precinct.js';
export { road } from './cathedral/decks.js';

export function fitPlan(doc) {
  const edits={
    // The drawing stops on the exact edge of the octagon. Carry the
    // tongue under the porch so there is no hairline barrier across it.
    'porch-to-aisle':{ a:{room:'sunken-porch',x:.35,y:-.0714} },
    // Leave a bay open at the screen stair. The two stands must clear
    // the entire 36 m test disc, including the player's body at the rim.
    'bronze-choir-screen':{y:-114,h:52},
    'nave-lamp-w':{x:28}, 'nave-lamp-e':{x:68},
    'nave-flame-dish':{x:52},
    'chest-east':{x:111.9},
    // The low sill is built along the curved edge, not across a chord.
    'drum-south-rim':{solid:false},
    'rotunda-south-rim':{solid:false},
    // Set the coffer against the drum, beyond the hoist's 28 m circle.
    'chest-hoist':{x:28},
    // Keep the mast and its splayed foot off the yard's outer stride.
    'crane-base-prop':{x:-88.5},
    // Overlap the high bridge and the corner of the reading room.
    'aisles-to-rotunda':{a:{room:'reading-aisles',x:-.34,y:-.26}},
  };
  // Put both principal rib bases on the drum, flanking the bridge mouths.
  for(const [id,deg] of [['wax-rib-nw',-64],['wax-rib-ne',64]]){
    const [x,y]=polar([0,-18],22.16,deg);
    edits[id]={x,y,angle:deg,w:3.18,h:3.94};
  }
  return {...doc,items:doc.items.map(q=>Object.hasOwn(edits,q.id)?{...q,...edits[q.id]}:q)};
}

// [entry offset east, south, camera azimuth, pitch, distance]. Each map
// jump shows the destination and the next opening from inside the room.
const stations={
  'sunken-porch':[-6,0,-91,12,6.3],
  'aisle-of-unlit':[-15,3,-68,16,14],
  'veiled-saint':[-13,2,-98,13,11],
  'kept-light':[-3,-3,165,12,5.1],
  'inner-gallery':[-6,0,-32,8,6.8],
  'inner-threshold':[-5,11,-18,21,18.5],
  'unlit-nave':[4,13,9,5,14],
  'towers-foot':[-2,6,-6,6,7.3],
  'tower-portal':[0,7,0,11,7],
  'ash-vestibule':[0,10,0,20,17],
  'west-drip-ring':[-1,13,10,10,10],
  'spent-ash-furnace':[1,1,74,15,6],
  'east-lantern-ring':[5,6,32,14,9.3],
  'inner-vestibule':[-4,-5,-133,10,9.7],
  'ignace-drum':[0,6,3,6,14],
  'apse-door':[-3,4,-38,12,8.4],
  'latecomers-landing':[-6,6,-41,10,7.6],
  'empty-benches':[-9,12,-17,14,19],
  'cutting-room':[1,11,32,10,13],
  'lens-closet':[4,0,90,12,6],
  'lamp-hoist':[-8,2,-77,13,10],
  'stage-foot':[-4,4,-47,8,9.5],
  'shadow-play':[-2,10,-6,8,15],
  'behind-the-cloth':[-4,6,-34,11,6],
  'uncounted-door':[6,0,90,11,7],
  'unnamed-lamps':[19,2,79,11,16],
  'reading-aisles':[3,10,26,13,11],
  'hoisting-loft':[-5,0,-80,13,5],
  'crane-yard':[6,5,41,12,10],
  'uncounted-rotunda':[1,11,5,6,15],
  'quiet-rooms':[4,6,33,12,7],
};

export function view(lay) {
  for(const p of lay.P) {
    const [x,z,yaw,pitch,radius]=stations[p.id];
    p.enter=[x,z];
    p.focus={yaw:rad(yaw),pitch:rad(pitch),radius};
    if(p.id==='ignace-drum'||p.id==='uncounted-rotunda') p.boss=true;
  }
  // The first bridge leaves the east face of the porch, where the ship
  // normally docks. The western side is clear for its whole hull.
  const berth=lay.at('sunken-porch')?[-201,-.8,91.5,0]:undefined;
  return {...lay.P[0].focus,berth,aperture:1.55,outerClouds:true,tone:{expo:1.18,sat:.58,glow:.14}};
}

// A lightweight alternative to the finished hall's stone, wax, texture
// and prop passes. In Explore all masses use the game's player cutaway.
export function workshop(w,seeThrough) {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  material.name='Cathedral greybox';
  if(seeThrough) material.onBeforeCompile=seeThrough;
  return {
    w,lay:w.lay,look:{},watching:[],material:()=>material,
    ground(){},finish(){},dispose(){material.dispose();}
  };
}

const rooms={...naveRooms,...citadelRooms,...theatreRooms,...archiveRooms};
export function room(c,p) {
  const k=paving(c,p);
  rooms[p.id](k);
  props(k);
  k.flush();
}
