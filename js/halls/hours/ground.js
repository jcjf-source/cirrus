import { H,rad,polar } from './kit.js';
import { weightBed } from './east-indicators.js';
import { gearBed, sandBed } from './escapement.js';
import { clockBed } from './zenith-works.js';
import { deck as foundation, crossing as bridge } from '../realms/ground.js';
import { twinBed } from './east-quarter.js';
import { meridianBed } from './zenith-dial.js';
import { shaftBed } from './zenith-descent.js';
import { wellBed } from './zenith-well.js';
import { counterplateBed } from './zenith-inlay.js';

const beds={
  'thirteenth-dial':counterplateBed,
  'counterweight-pit':wellBed,
  'thirteenth-shaft':shaftBed,
  'meridian-dial':meridianBed,
  'hub-dial':twinBed,
  'open-works-dial':clockBed,
  'inner-gear-walk':gearBed,
  'bare-works-dial':sandBed,
  'swing-wheel-court':weightBed,
};

// A bridge may use the middle of a room as its alignment datum. A
// half-width of bearing at the mouth is plenty on a recessed deck.
// Extending the stone to the datum would roof over the clockwork.
export function crossing(k,b) {
  const rooms=k.c.lay.P;
  const start=beds[rooms[b.a]?.id]?Math.max(0,b.s0-b.w):0;
  const end=beds[rooms[b.b]?.id]?Math.min(b.L,b.s1+b.w):b.L;
  bridge(k,b,start,end);
}

function dial(k,p,r) {
  // Leave room between indices for the numerals in each room's study.
  // The dial is centred on the instrument. The landing circles can
  // sit either side of it, as on the First Dial.
  const o=[p.x,p.z], n=72;
  const ring=(R,w,y,c)=>k.ring(o,R,w,y-.006,.006,c,0,360,n);
  const quiet=p.id==='thirteenth-dial';
  if(!quiet) {
    const hues=[0xd6d1c5,0xd1cbbd,0xd9d3c5,0xd7d1c6];
    for(let i=0;i<n;i++) {
      const t=i*360/n;
      k.slab([polar(o,.73*r,t),polar(o,r,t),polar(o,r,t+4.88),polar(o,.73*r,t+4.88)],
        .001,.005,hues[i%4]);
    }
  }
  ring(r+.08,.22,.012,H.bronze);
  ring(r-.16,.083,.014,H.brass);
  ring(r*.748,.21,.012,quiet?H.seam:H.bronze);
  ring(r*.714,.065,.014,H.brass);
  for(let i=0;i<60;i++){
    const main=i%5===0,d=main?.039*r:.017*r;
    k.box(polar(o,r-.31-d/2,6*i),main?.19:.074,d,.015,.007,main?H.bronze:H.seam,rad(6*i));
  }
}

export function deck(k) {
  const p=k.part,q=k.c.lay.items.get(p.id),o=[p.x,p.z];
  foundation(k,beds[p.id]);
  if(q.clear){
    for(const [x,z] of q.clearAt??[o])
      k.fit?.circles.push({what:p.id,x,z,radius:q.clear/2});
    // The Warrant's split dial has its own spindle and paving. Its
    // interception circle lies on the apron south of the instrument.
    if(p.id==='dispatch-ring')return;
    if(p.boss||q.shape==='round'||q.shape==='octagon')dial(k,p,q.clear/2);
    else k.ring(o,q.clear/2+.065,.13,.009,.006,H.seam,0,360,72);
  }
}
