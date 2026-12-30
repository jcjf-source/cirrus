// The plan folder and the Explore slug differ for names beginning "The".
// The first quay identifies a layout even when the title is a boss name.
export const ports=[
  ['salt-harbour','fish-market','launch-bed'],
  ['the-mooring','anchor-yard','warping-ground'],
  ['keep-it-dark','towpath','lantern-foot'],
  ['anchor-watch','warp-shed','capstan-court'],
  ['pearl-divers','net-loft','pool-bed'],
  ['high-water','block-yard','breach'],
  ['the-breakwater','high-strand','nacre-bed'],
  ['admiralty-pier','twin-landings','muster-yard'],
  ['the-citadel','the-offing','quarterdeck'],
  ['the-warrant','high-bluff','silt-basin'],
  ['three-signs','lead-line','sighting-table'],
  ['behind-the-veil','keepers-house','foundation-raft'],
].map(([folder,first,main],i)=>({
  folder,first,main,slug:folder.replace(/^the-/,''),
  number:String(i+1).padStart(2,'0'),
  plan:'plans/05-silent-sea/'+folder+'/'+folder+'.cirrus.json'
}));

// Retain the plan IDs for links, saves and connections. Only the working
// labels change where an enclosed space is now an open landing.
const labels={
  'warp-shed':'Ropewalk',
  'net-loft':'Net quay',
  'p-loft-stern':'Quay companionway',
  'chart-shack':'Chart deck',
  'keepers-house':'Keeper’s landing',
};
export function labelSeaItem(item) {
  return Object.hasOwn(labels,item.id)?{...item,name:labels[item.id]}:item;
}
