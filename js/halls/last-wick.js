// The Last Wick. All three floors use the same black fuse. Follow its slack
// from the iron payout to the drying line and finally to the great drum.
import { closeArea } from './pack.js';
import { forge, braid } from './waxworks/forge.js';
import { strongboxes } from './waxworks/workshop.js';
import { crossing } from './waxworks/structure.js';
import { house } from './last-wick/house.js';
import { spindleYaw, windlass } from './last-wick/windlass.js';
import { cord } from './last-wick/cordage.js';
import { model } from './last-wick/model.js';
import { beacon, nave } from './last-wick/distance.js';
export { beyond } from './last-wick/distance.js';
import { flags } from './last-wick/flags.js';
import { dryingRack, curtain } from './last-wick/drying.js';
import { capstan, reel } from './last-wick/reels.js';
import { dippingBath } from './last-wick/trough.js';
import { ways } from './last-wick/ways.js';
import { fires } from './last-wick/lights.js';
import { gallery } from './last-wick/aisle.js';
import { threshold } from './last-wick/gate.js';
import { shops } from './last-wick/shops.js';
import { balcony, yard } from './last-wick/yard.js';
import { storeroom, lookout } from './last-wick/lofts.js';

export const look = {
  'stair-foot':'dim', 'first-winding':'cool', 'rope-gallery':'pale',
  'waxed-spool':'dim', 'western-winch':'cool', 'drying-balcony':'pale',
  'rope-yard':'cool', 'tower-gallery':'cool', 'west-winder-hall':'dim',
  'sister-wick-court':'cool', 'nave-return-gate':'dim',
};

// Offsets from the editor's placeholder boxes to the nearest clear bay.
// The first three straddle stairs. Turn the winch along the rim so the
// passage behind its left bearing meets the exit on the centreline.
const offsets = {
  'winding-rack-n': [-6.744, -0.35, 0],
  'yard-rack-nw': [6.712, -6.111, 80],
  'yard-vat-ne': [-6, -6, -80],
  'great-wick-winch': [-4.98, 6.06, -21],
};
export function fitPlan(doc) {
  return { ...doc, items: doc.items.map(q => {
    // The arced south rail follows the actual collision edge. A straight
    // box here would stick out through the edge at both ends.
    if (q.id === 'court-south-balustrade') return { ...q, solid:false };
    if (q.id === 'chest-winch') return { ...q, x:q.x-4.692 };
    if (!Object.hasOwn(offsets,q.id)) return q;
    const [x,z,angle] = offsets[q.id];
    return { ...q, x:q.x+x, y:q.y+z, angle:q.angle+angle };
  }) };
}

export function view(lay) {
  const court=lay.at(lay.items.get('boss-sister-wick').parent);
  court.boss=true;
  court.enter=[5.145,0];
  for (const [id,yaw,pitch,radius,enter] of [
    ['stair-foot',0.615,0.185,11.418,[-1.4,1.2]], ['first-winding',0.62,0.35,25,[3,4]],
    ['rope-gallery',-1.583,0.087,13,[-13.1,-0.402]], ['waxed-spool',2.696,0.185,8,[-2,-0.68]],
    ['western-winch',0.57,0.246,19], ['drying-balcony',0.448,0.101,12.5,[-8.317,-8]],
    ['rope-yard',-0.029,0.571,39,[0,5]], ['tower-gallery',0.281,0.106,10.55,[-2,0]],
    ['west-winder-hall',-0.595,0.144,9.411,[1.636,-3.25]], ['nave-return-gate',0.663,0.18,11,[3,4]],
  ]) {
    const p=lay.at(id);
    if (enter) p.enter=enter;
    p.focus={yaw,pitch,radius};
  }
  for(const [id,yaw,pitch,radius] of [
    ['stair-foot',-.421,.185,11.25], ['waxed-spool',-3.071,.191,8.365],
    ['western-winch',.084,.181,12.16], ['rope-yard',-.065,.39,24.418],
  ]) lay.at(id).focus.narrow={yaw,pitch,radius};
  return { room:lay.P.indexOf(court), pitch:0.155, radius:21.65, aperture:1.496, outerClouds:true, tone:{expo:0.98},
    narrow:{yaw:1.146,pitch:.143,radius:13.421},
    shot:{yaw:-0.318,eye:{x:-6.168,y:20.214,z:-243.68},fov:55,shift:0.272,portrait:1.364} };
}

export function room(c,p) {
  c.base=p.y;
  const { S,X }=c.area(p.id), M=forge(c,S,p.id);
  const diameter=c.lay.items.get(p.id).clear;
  if (diameter) S.fit?.circles.push({what:p.id,x:p.x,z:p.z,radius:diameter/2});
  house(c,p,S,X,M);
  flags(c,p,S,M);
  if (p.id==='sister-wick-court') {
    beacon(c);
    const q=c.lay.items.get('great-wick-winch'), yaw=spindleYaw(q);
    const lead=model(c,'great-wick-winch',yaw,(stone,wax,W)=>
      windlass(c,p,stone,wax,W.child([q.x,p.y,q.y],yaw),yaw));
    const [a,,d]=lead.at(-1);
    cord(M,[...lead,[a+.59,p.y+.143,d+.38],
      ...[[-31.2,-273.97],[-29.73,-271.55],[-30.15,-267.32],[-28.176,-265.667],[-24.543,-266.881],
        [-23,-267.96],[-20.096,-268.147],[-17.821,-267.554]].map(([x,z])=>[x,p.y+.084,z])],.133,braid,{lay:11.75,density:1.73});
  }
  for (const q of c.lay.plan.items) {
    if(q.parent!==p.id || q.type!=='zone') continue;
    if(q.id.includes('rack')) dryingRack(c,p,S,X,M,q);
    if(q.id==='foot-spool' || q.id==='master-spool') {
      const start=reel(c,p,q,M);
      if (start) cord(M,[start,[133.5,.099,-7.245],[131.318,.069,-5.684],[126.442,.083,-4.642],
        [122.696,.068,-5.217],[118.713,.073,-6.627]],.099);
    }
    if(q.id==='winding-capstan-s') capstan(M.child([q.x,p.y,q.y]),.43);
    if(q.id==='yard-vat-ne') dippingBath(c,p,S,X,M,q);
  }
  if(p.id==='rope-gallery') {
    curtain(c,p,S,M);
    gallery(c,p,S,X,M);
  }
  if(p.id==='nave-return-gate') {
    threshold(c,p,S,X,M);
    nave(c);
  }
  if(p.id==='waxed-spool') storeroom(c,p,S,X,M);
  if(p.id==='tower-gallery') lookout(c,p,S,X,M);
  if(p.id==='rope-yard') yard(c,p,S,X,M);
  if(p.id==='drying-balcony') balcony(c,p,S,X,M);
  shops(c,p,S,X,M);
  fires(c,p,S,X,M);
  strongboxes(c,p);
  M.flush();
  closeArea(c,p.id);
  closeArea(c,'foot '+p.id);
}

export function road(c,b) {
  ways(c,b,crossing(c,b));
  closeArea(c,b.id);
}
