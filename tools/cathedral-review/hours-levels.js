import { courts } from '../../js/halls/hours/stages.js';
import d0 from '../../plans/06-court-of-hours/the-first-dial/the-first-dial.cirrus.json' with {type:'json'};
import d1 from '../../plans/06-court-of-hours/borrowed-time/borrowed-time.cirrus.json' with {type:'json'};
import d2 from '../../plans/06-court-of-hours/keep-it-dark/keep-it-dark.cirrus.json' with {type:'json'};
import d3 from '../../plans/06-court-of-hours/the-loan-office/the-loan-office.cirrus.json' with {type:'json'};
import d4 from '../../plans/06-court-of-hours/clock-street/clock-street.cirrus.json' with {type:'json'};
import d5 from '../../plans/06-court-of-hours/high-water/high-water.cirrus.json' with {type:'json'};
import d6 from '../../plans/06-court-of-hours/the-long-swing/the-long-swing.cirrus.json' with {type:'json'};
import d7 from '../../plans/06-court-of-hours/noon-gate/noon-gate.cirrus.json' with {type:'json'};
import d8 from '../../plans/06-court-of-hours/the-citadel/the-citadel.cirrus.json' with {type:'json'};
import d9 from '../../plans/06-court-of-hours/the-warrant/the-warrant.cirrus.json' with {type:'json'};
import d10 from '../../plans/06-court-of-hours/three-signs/three-signs.cirrus.json' with {type:'json'};
import d11 from '../../plans/06-court-of-hours/behind-the-veil/behind-the-veil.cirrus.json' with {type:'json'};

// Review-only close-ups. Keep the eye on the same side of each piece
// even in the narrow pane beside a painting. Widen the lens to fit
// instead of retreating through the next column or into an adjacent bay.
const details={
  'first-dial-court': ['Dawn Blade', -64, 13, [0,11.7,-96.4], 27, 44],
  'bare-works-dial': ['Three hourglasses', 102, 6, [-51.02,15.63,-105.12], 19.9, 45],
  'balance-court': ['Ledger scales', 15, 8, [32,15.05,-133.3], 17.3, 47],
  'borrower-rotunda': ['Debt Crown', 3, 5, [16,14.9,-125.74], 25.7, 43],
  'three-gate': ['Clock striker', -76, 6, [-196.1,3.1,-9.46], 8, 49],
  'swing-wheel-court': ['Chapel keepers', 0, 2, [-86,12,-104], 18, 52],
  'hub-dial': ['Pendulum beam', 0, 4, [-58,16,-28], 27, 46],
  'noon-forecourt': ['Noon bastion', 24, 9, [23.85,26.45,-121.78], 41, 52],
  'meridian-dial': ['Meridian', 0, 4, [16,32.4,-176], 52, 46],
  'dispatch-ring': ['Broken obelisk', -58, 15, [132,9.5,-43], 41, 44],
  'open-works-dial': ['Witness lever', 69, 8, [97,4.2,46], 13, 39],
  'thirteenth-dial': ['Gilded gimbal', -31, 17, [64,21,-84], 40, 41],
};

export const hours=[d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11].map((doc,i)=>{
  const {slug,number,main}=courts[i],rooms=doc.items.filter(q=>q.type==='room');
  const start=rooms.findIndex(q=>q.id===main);
  if(start<0)throw Error('Missing view '+main);
  const door=doc.items.find(q=>q.type==='door');
  const room=rooms.findIndex(q=>Object.hasOwn(details,q.id));
  if(room<0)throw Error('Missing detail '+slug);
  const detail={room,label:details[rooms[room].id][0]};
  return {doc,number,hash:slug,start,rooms,detail,prompt:'Open '+door.name.toLowerCase()};
});

export function detailView(id,aspect){
  if(!Object.hasOwn(details,id))return null;
  const [,azimuth,elevation,target,radius,angle]=details[id];
  const rad=Math.PI/180,fit=Math.max(1,16/(9*aspect));
  const fov=Math.min(98,2*Math.atan(Math.tan(angle*rad/2)*fit)/rad);
  return {target,yaw:azimuth*rad,pitch:elevation*rad,radius,fov};
}
