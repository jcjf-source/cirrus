// Planned Explore stages only. The campaign keeps its procedural sea,
// encounters and rules. The viewer and model export use this same layout.
import { layout } from './sea/core.js';
import { plan } from './sea/survey.js';
import { Finished } from './sea/made/bench.js';
import { around, dress, alight } from './sea/made/dress.js';
import { ABOARD, aboard } from './sea/made/crossings.js';
import { Relief } from './sea/made/relief.js';
import { brink, ledges } from './sea/made/debris.js';
import { partition } from './sea/made/partitions.js';
import { floorOf } from './sea/made/shore.js';

export const {fitPlan,view,workshop,room,road,beyond}=layout(plan,{
  Finished, Relief, around, dress, aboard, ABOARD, brink, ledges, floorOf, partition,
});

export function setting(w,water,seeThrough,thin) {
  const c=workshop(w,seeThrough,water);
  // A room jump moves the eye after the simulation step. Select the
  // detail for that eye just before drawing, like the campaign fields.
  // Keep the shutter trigger on watch, which runs on simulation time.
  const lod=c.lod={watching:[]};
  const detail=cam=>{
    const eye={cam};
    for(const visit of lod.watching)visit(eye);
  };
  if(c.finished) w.detail=detail;
  return {
    ocean:water,
    island(p){room(c,p);},
    bridge(b){road(c,b);},
    horizon(){beyond(c);if(c.finished)alight(c);},
    watch(g,dt){
      thin.value=g.cine?0:1;
      for(const visit of c.watching)visit(g,dt);
    },
    dispose(){
      if(w.detail===detail) delete w.detail;
      lod.watching.length=0;
      thin.value=0;water.dispose();c.dispose();
    }
  };
}
