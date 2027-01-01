import { detailPose } from './detail-pose.js';
import { details, panoramas } from './sea-details.js';
import { ports, labelSeaItem } from '../../js/halls/sea/stages.js';
import d0 from '../../plans/05-silent-sea/salt-harbour/salt-harbour.cirrus.json' with {type:'json'};
import d1 from '../../plans/05-silent-sea/the-mooring/the-mooring.cirrus.json' with {type:'json'};
import d2 from '../../plans/05-silent-sea/keep-it-dark/keep-it-dark.cirrus.json' with {type:'json'};
import d3 from '../../plans/05-silent-sea/anchor-watch/anchor-watch.cirrus.json' with {type:'json'};
import d4 from '../../plans/05-silent-sea/pearl-divers/pearl-divers.cirrus.json' with {type:'json'};
import d5 from '../../plans/05-silent-sea/high-water/high-water.cirrus.json' with {type:'json'};
import d6 from '../../plans/05-silent-sea/the-breakwater/the-breakwater.cirrus.json' with {type:'json'};
import d7 from '../../plans/05-silent-sea/admiralty-pier/admiralty-pier.cirrus.json' with {type:'json'};
import d8 from '../../plans/05-silent-sea/the-citadel/the-citadel.cirrus.json' with {type:'json'};
import d9 from '../../plans/05-silent-sea/the-warrant/the-warrant.cirrus.json' with {type:'json'};
import d10 from '../../plans/05-silent-sea/three-signs/three-signs.cirrus.json' with {type:'json'};
import d11 from '../../plans/05-silent-sea/behind-the-veil/behind-the-veil.cirrus.json' with {type:'json'};

export const sea=[d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11].map((doc,i)=>{
  const {slug,number,main}=ports[i],rooms=doc.items.filter(q=>q.type==='room').map(labelSeaItem);
  const start=i===0?0:rooms.findIndex(q=>q.id===main);
  if(start<0)throw Error('Missing view '+main);
  const door=doc.items.find(q=>q.type==='door');
  const room=rooms.findIndex(q=>Object.hasOwn(details,q.id));
  if(room<0)throw Error('Missing detail '+slug);
  const detail={room,label:details[rooms[room].id][0]};
  return {doc,number,hash:slug,start,rooms,detail,prompt:'Open '+door.name.toLowerCase()};
});

export const keyView=(id,aspect)=>detailPose(panoramas,id,aspect);
export const detailView=(id,aspect)=>detailPose(details,id,aspect);
