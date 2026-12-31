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

export const hours=[d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11].map((doc,i)=>{
  const {slug,number,main}=courts[i],rooms=doc.items.filter(q=>q.type==='room');
  const start=rooms.findIndex(q=>q.id===main);
  if(start<0)throw Error('Missing view '+main);
  const door=doc.items.find(q=>q.type==='door');
  return {doc,number,hash:slug,start,rooms,prompt:'Open '+door.name.toLowerCase()};
});
