// Only the static layout belongs in a greybox or a headless model.
// The game and art viewer add their finishing tools to this same plan.
import { layout } from './core.js';
import { westRooms, westViews, westEdits, westBack } from './west.js';
import { eastRooms, eastViews, eastEdits, eastBack } from './east.js';
import { fleetRooms, fleetViews, fleetEdits, fleetBack } from './fleet.js';
import { outliersRooms, outliersViews, outliersEdits, outliersBack } from './outliers.js';
import { skyline } from './skyline.js';

export const plan={
  rooms:{...westRooms,...eastRooms,...fleetRooms,...outliersRooms},
  views:{...westViews,...eastViews,...fleetViews,...outliersViews},
  edits:{...westEdits,...eastEdits,...fleetEdits,...outliersEdits},
  back:{...westBack,...eastBack,...fleetBack,...outliersBack},
  skyline,
};
export const {fitPlan,view,workshop,room,road,beyond}=layout(plan);
