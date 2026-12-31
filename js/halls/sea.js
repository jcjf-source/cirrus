// Planned Explore stages only. The campaign keeps its procedural sea,
// encounters and rules. The viewer and model export use this same layout.
import { layout } from './sea/core.js';
import { westRooms, westViews, westEdits, westBack } from './sea/west.js';
import { eastRooms, eastViews, eastEdits, eastBack } from './sea/east.js';
import { fleetRooms, fleetViews, fleetEdits, fleetBack } from './sea/fleet.js';
import { outliersRooms, outliersViews, outliersEdits, outliersBack } from './sea/outliers.js';
import { skyline } from './sea/skyline.js';
import { alight } from './sea/made/dress.js';

export const {fitPlan,view,workshop,room,road,beyond}=layout({
  rooms:{...westRooms,...eastRooms,...fleetRooms,...outliersRooms},
  views:{...westViews,...eastViews,...fleetViews,...outliersViews},
  edits:{...westEdits,...eastEdits,...fleetEdits,...outliersEdits},
  back:{...westBack,...eastBack,...fleetBack,...outliersBack},
  skyline,
});

export function setting(w,water,seeThrough,thin) {
  const c=workshop(w,seeThrough,water);
  return {
    ocean:water,
    island(p){room(c,p);},
    bridge(b){road(c,b);},
    horizon(){beyond(c);if(c.finished)alight(c);},
    watch(g,dt){
      thin.value=g.cine?0:1;
      for(const visit of c.watching)visit(g,dt);
    },
    dispose(){thin.value=0;water.dispose();c.dispose();}
  };
}
