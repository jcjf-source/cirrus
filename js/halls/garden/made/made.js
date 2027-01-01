// Keep the editor, fit reports and model exports on the survey geometry.
// In Explore the same calls supply the supports, openings and positions
// for the worked stone, instruments, glass and planting.
import { Garden, mount } from './bench.js';
import { at,rad } from '../../hours/kit.js';
import { surfaces } from './materials.js';
import { steam } from '../../foundry/made/vapour.js';
import { waterline } from '../horizon.js';
import { base, coffer, lantern, pier } from './joinery.js';
import { ashlar, balustrade, paving, roundel } from './paving.js';
import { weather } from './light.js';
import { steps } from './footprints.js';
import { door } from './locks.js';

// The Explore camera lifts with its radius. Compose the taller structures
// in the room drawing, leaving the surveyed views and stage spawn intact.
function views(lay) {
  function look(id,yaw,pitch,radius,x,z) {
    const p=lay.at(id),a=rad(lay.items.get(id).angle||0);
    if(x!=null)p.enter=at([0,0],a,x,z);
    Object.assign(p.focus,{yaw:rad(yaw)-a,pitch:rad(pitch),radius});
  }
  switch(lay.visit.folder) {
    case 'the-hothouse':
      look('roof-entry-s',-3,29,13);
      look('white-tree-e',-45,-15,21);
      break;
    case 'keep-it-dark':
      look('trellis-bend-s',-95,-15,23);
      break;
    case 'the-sun-trap':
      look('heliotrope-court',0,4,14,0,7);
      break;
    case 'the-cuttings':
      look('root-under-nw',-154,-11,5.6);
      break;
    case 'the-sundial':
      look('shadow-meet-turn',-54,2,12,-11,13);
      break;
    case 'the-citadel':
      look('gardeners-court',-83,-3,11.3);
      break;
    case 'the-warrant':
      lay.at('canopy-ante').focus.pitch=-.24;
      look('petal-ridge-se',180,-9,17,0,-11);
      look('umbel-switchback',0,-8,14);
      look('cloche-vault',90,2.5,10);
      break;
    case 'three-signs':
      look('lantern-west-g',96,-2,20);
      look('trident-g-hub',-18,10,19,-9,-4);
      look('lamp-hall',-60,2,14,-94,6);
      look('root-drop-exit',-148,32,16);
      break;
    case 'behind-the-veil':
      lay.at('root-above-court').focus.pitch=-.286;
      lay.at('drip-cell').focus.pitch=-.18;
      look('sub-iris-ne',20,-10,18);
      look('mask-gallery-e',133,-4,14);
      look('sub-water-mid',0,-7,16,0,9);
      look('mirror-vest-n',18,-18,20,1,6);
  }
}

export function finish(c,w,open) {
  if (!open || w.fit) return c;
  weather(w);
  views(w.lay);
  const trail=w.lay.visit.folder==='two-shadows'?steps(c):null;
  const {dispose}=c, materials=surfaces(w,open,trail);
  if(materials.footfall)c.watching.push(({p,cine})=>{
    if(cine)materials.footfall.set(1e4,1e4);
    else materials.footfall.set(p.x,p.z);
  });
  return Object.assign(c,{
    made:{base,coffer,door,lantern,pier,roundel},
    ashlar,balustrade,paving,
    // core passes the surveyed room as 'this', including its local lay.
    bench(part,y) { return new Garden(this,part,y); },
    surface:materials.surface,
    steams:[],lights:[],landmarks:[],finishedMeshes:[],roof:[],
    packForDisplay() {
      mount(c);
      for (const place of c.landmarks) place(w);
      const {folder}=w.lay.visit;
      // One reflected camera. The two exceptional floors put their pool
      // higher, at the cut through the roof and beneath the iris.
      w.lay.mirror ??= {level:waterline({folder})};
      materials.plane.value=w.lay.mirror.level;
      // gfx uses whole metres above 215 to lift its fog reference plane.
      if(w.fog)w.fog.far=215.88-Math.min(0,...w.lay.P.map(p=>p.y));
      for (const [x,y,z,r,hex,power,floor] of c.lights) {
        w.lamps?.push([x,y,z,power,floor,hex,Math.max(5,r*1.34),.24]);
        w.halos?.push([x,y,z,r*.85,hex]);
      }
      if (c.steams.length) {
        c.mist=steam(c.steams,w.time,w.pal?.fog??0x8c919a,folder==='the-hothouse'?0xffdea3:undefined);
        w.g.add(c.mist);
      }
    },
    dispose() {
      c.mist?.material.dispose();
      materials.dispose();
      dispose();
    },
  });
}
