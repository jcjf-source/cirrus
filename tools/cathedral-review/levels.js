// One catalogue for the viewer, stills and binary model exports. Room
// order comes from each plan. The opening viewpoint is a room id.
import nave from '../../plans/03-thousand-lamps/the-unlit-nave/the-unlit-nave.cirrus.json' with {type:'json'};
import citadel from '../../plans/03-thousand-lamps/the-citadel/the-citadel.cirrus.json' with {type:'json'};
import shadow from '../../plans/03-thousand-lamps/the-shadow-play/the-shadow-play.cirrus.json' with {type:'json'};
import veil from '../../plans/03-thousand-lamps/behind-the-veil/behind-the-veil.cirrus.json' with {type:'json'};

function stage(doc,number,hash,main,prompt) {
  const rooms=doc.items.filter(q=>q.type==='room');
  const start=rooms.findIndex(q=>q.id===main);
  if(start<0) throw Error('Unknown room '+main);
  return {doc,number,hash,start,prompt,rooms};
}
export const inner=[
  stage(nave,'08','nave','unlit-nave','Open cracked panel'),
  stage(citadel,'09','citadel','ignace-drum','Open furnace grate'),
];
export const finale=[
  stage(shadow,'11','shadow','shadow-play','Part backdrop'),
  stage(veil,'12','veil','uncounted-rotunda','Slide shelf'),
];

// A link to a different pair must not select one of this pair's rooms.
export function destination(levels,hash) {
  const match=/^#([a-z-]+)(?:\/(\d+))?$/.exec(hash);
  const index=levels.findIndex(q=>q.hash===match?.[1]);
  if(index<0) return [0,levels[0].start];
  const stage=levels[index],room=Number(match[2])-1;
  return [index,stage.rooms[room]?room:stage.start];
}
