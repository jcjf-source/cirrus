import { nightStage } from '../../js/realmprops.js';
import { mason } from './stone.js';
import { forecourt } from './forecourt.js';
import { theatre, soul } from './extras.js';
import { vigil, spindle, bailiff, snuffer } from './east.js';
import { waxworks, taper, wick } from './west.js';

const furnish={arrival:forecourt,gate:forecourt,west:waxworks,watch:taper,a:wick,east:vigil,tide:spindle,b:bailiff,hunt:snuffer,clue:theatre,secret:soul};

// Local variations on the cloister lighting. The normal game resets both
// lights when a world is shown, including on the original Ignace walk.
const light = {
  west: [0xe3aa79,0x985641,0xffcf92,1.18,.96],watch:[0xb2caf8,0x756557,0xffebc3,1.05,1.3],
  a: [0xbab0eb,0x76627e,0xffefd8,1.08,1.16],east:[0x94a7dc,0x5a566e,0xffedc2,1.16,1.12],
  tide: [0xc08c83,0x8a4841,0xffdbb0,1,.9],b:[0xab9ea3,0x865441,0xf2d4aa,1.22,1.33],
  gate:[0x719adb,0x435577,0xb0ceff,1.02,.91],hunt:[0x6a8fae,0x454c62,0xb7dfff,1,.72],
  clue:[0x9296cc,0x5d456b,0xcebeff,1.1,.84],secret:[0x8faad1,0x465085,0xb9e2ff,1.35,1.19]
};

export function buildWalk(w){
  w.night=nightStage(w,'lamps');
  if(!w.night)throw Error('Load the Lamps scenery bundle before entering the walk.');
  const c=mason(w);
  let lit=false;
  return {
    island(p,index){
      if(!index)c.ground();
      if(index===1)furnish[c.stage.id](c);
      if(index===c.P.length-1)c.finish();
    },
    bridge(){},
    horizon(){},
    walkFrame(p,camera,mode,steady,hint,g){
      if(!lit&&light[c.stage.id]){
        const [sky,ground,sun,a,b]=light[c.stage.id];
        g.hemi.color.set(sky);g.hemi.groundColor.set(ground);g.hemi.intensity=a;
        g.sun.color.set(sun);g.sun.intensity=b;
        lit=true;
      }
      const t=w.time.value;
      const frame={p,camera,mode,steady,hint,t,manual:g.practice.wide||g.ui.walk?.camera?.active,clock:steady?0:t};
      for(const draw of c.live)draw(frame);
    },
    dispose:c.dispose
  };
}
