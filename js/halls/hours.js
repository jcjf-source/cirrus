// The twelve visits share the same floor and scenery in Explore, the
// review and model export. The campaign keeps its encounter generator.
import { westRooms,westRoads,westViews,westEdits,westBack } from './hours/west.js';
import { eastRooms,eastRoads,eastViews,eastEdits,eastBack } from './hours/east.js';
import { zenithRooms,zenithRoads,zenithViews,zenithEdits,zenithBack } from './hours/zenith.js';
import { visit } from './realms/workshop.js';
import { layout } from './hours/core.js';

export const {fitPlan,view,workshop,room,road,beyond}=layout({
  rooms:{...westRooms,...eastRooms,...zenithRooms},
  views:{...westViews,...eastViews,...zenithViews},
  edits:{...westEdits,...eastEdits,...zenithEdits},
  roads:{...westRoads,...eastRoads,...zenithRoads},
  back:{...westBack,...eastBack,...zenithBack},
});

export function setting(w,seeThrough,thin) {
  return visit({room,road,beyond,workshop},w,seeThrough,thin);
}
