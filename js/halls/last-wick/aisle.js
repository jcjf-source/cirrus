import { T } from '../../gfx.js';
import { closeArea } from '../pack.js';
import { crown } from '../wax.js';
import { mist } from '../air.js';
import { H, forge, tar, flax } from '../waxworks/forge.js';
import { bobbins } from '../waxworks/carpentry.js';
import { walkLines } from './house.js';
import { standard, prayers, basket } from './lights.js';
import { capstan } from './reels.js';
import { cart, benchwork, block } from './tackle.js';
import { ease, cord, hank } from './cordage.js';

const { PI, hypot, abs, min, max }=Math;

// A shaft of light seen through the haze of the next bays. Look along
// the hall in either direction, or straight down past it onto the floor.
function haze(c,x,y,depth) {
  const o=mist(c,x,y+7.811,-31.608,55.743,37.618,0x8294b2,depth);
  o.rotation.y=H;
  o.material.side=T.DoubleSide;
  o.material.forceSinglePass=true;
  o.onBeforeRender=(_,__,camera)=>{
    const E=camera.matrixWorld.elements, dx=abs(E[12]-x);
    const face=dx/max(.001,hypot(dx,E[13]-o.position.y,E[14]-o.position.z));
    o.material.opacity=depth*max(0,min(1,(dx-8)/16,(face-.58)*3.7));
  };
}

// In the nave only the pay-out gear crosses the centreline. Under it
// the rope walk stays completely clear for a load on its way to the yard.
export function gallery(c,p,S,X,M) {
  const name='gallery hoists', {S:rig,X:lights}=c.area(name);
  c.calm.add(name);
  const A=forge(c,rig,name), y=p.y;
  for(const [i,x] of walkLines.entries()) {
    if (i%2===0) {
      const h=y+11.874;
      crown(c,rig,lights,[x,h,-31.269],1.687,h+2.918,y+24.737,{main:.232,thin:.144,k:1.088});
      c.lamp(x,12.453,-31.269,1.429,0xffdcab,15.73);
      c.halo(x,12.898,-31.269,4.826);
      if(!c.w.fit) haze(c,x+3.67,y,.095);
      c.w.glints.push([x,y+11,-31.281,1.172,y,0xc8d5f2,11.202,.855]);
      // Keys beneath each chandelier are visible from the opposite walk.
      rig.block(x,y+24.354,-31.269,1.386,.582,1.394,PI/4,.618);
    } else {
      const a=A.child([x,y+7.9,-46.929]);
      const b=A.child([x,y+9.03,-15.612],PI);
      block(a,.774);
      block(b,.809);
      ease(A,a.world([0,.648,1.246]),b.world([0,.711,1.306]),1.426,.051,flax);
      ease(A,a.world([0,-.608,1.246]),b.world([0,-.659,1.306]),1.73,.047,flax);
      // Skylight through the two unglazed aisles falls between pools
      // of candlelight. It never carries past the edge of this bay.
      c.lamp(x-1.65,5.761,-39.9,4.026,0xbaceff,14.35);
      c.lamp(x-5.034,5.736,-21.277,3.237,0xc2d4ef,13.35);
      c.w.glints.push([x-.713,y+8.1,-31.984,1.645,y,0xaacaff,14.913,1.072]);
      if (!c.w.fit) {
        mist(c,x-3.75,y+9.484,-46.369,14.226,19.112,0xafc2df,.193);
        mist(c,x-3.75,y+5.745,-44.533,10.933,12.251,0xb4c9ef,.123);
      }
    }
    if(i===0 || i===walkLines.length-1) continue;
    if(i%2===1) {
      standard(c,S,X,M,x,-19.907,.963,PI);
      prayers(c,X,x+.712,-19.676,PI,3,1.314,.539);
    }
    if(i<3 || i>6) {
      c.put('hallCandelabra',x,-43.338,.074,1.124);
      prayers(c,X,x-.461,-42.415,.144,6,1.847,.532);
    }
  }
  const n=c.w.g.children.length;
  A.flush();
  for(const m of c.w.g.children.slice(n)) m.castShadow=false;
  closeArea(c,name);
  for(const [x,z,k] of [[-23.277,-35.735,.745],[-35.23,-25.718,.852],[-49.537,-36.804,.801],
    [-66.511,-25.938,.779],[-79.72,-38.752,.874],[-92.053,-24.643,.71]]) {
    basket(c,S,M,x,z,k);
  }
  for(const [x,z,yaw] of [[-25.116,-23.696,-.43],[-54.818,-37.472,.118],[-87.519,-26.634,.271]]) {
    capstan(M.child([x,y,z],yaw));
    c.solid(x,z,.906,.917,yaw);
    hank(M.child([x+1.715,y,z+.338],yaw),.549,1,flax);
    c.spill(x,z,1.436);
  }
  // Several coils and their discarded centres occupy the outside work bays.
  for(const [x,z,a] of [[-91.311,-41.067,.274],[-70.746,-39.292,-.256],[-40.394,-25.643,.598],[-29.29,-39.674,.08]]) {
    bobbins(c,p,M,x,z,a);
    hank(M.child([x-.783,y,z+1.344],a),.686);
    c.put('hallBarrel',x+1.791,z-.291,a,.945);
  }
  for(const [x,z,k] of [[-40.112,-40.03,.973],[-57.856,-39.59,1.219],[-73.665,-39.86,1.06],[-19.546,-24.041,1.158]]) {
    standard(c,S,X,M,x,z,k,.179);
    prayers(c,X,x+.361,z+.573,.135,4,2.051,.456);
  }
  standard(c,S,X,M,-96.945,-43.324,1.052,-.6);
  cart(c,M,-33.217,-37.854,-.411,1);
  cart(c,M,-80.16,-24.18,.275);
  cart(c,M,-14.219,-37.261,.493);
  benchwork(c,M,X,-45.769,-23.677,PI-.114,1);
  benchwork(c,M,X,-64.736,-39.142,.076);
  benchwork(c,M,X,-98.525,-24.31,-.819);
  c.put('hallRack',-25.67,-42.446,.071,1.042);
  c.put('hallDip',-50.583,-21.249,PI,.955);
  c.put('hallMould',-83.12,-42.528,-.15,.961);
  for(const [x,z] of [[-62.33,-38.75],[-48.87,-40.38],[-69.724,-20.149],[-52.855,-19.522],[-41.76,-19.338]]) {
    prayers(c,X,x,z,.147,7,2.051,.451);
  }
  for(const [a,b,d,e] of [[-23.71,-24.62,-27.983,-25.035],[-54.485,-36.846,-48.387,-34.853],[-86.451,-26.424,-83.276,-22.693]]) {
    cord(M,[[a,y+.063,b],[(a+d)/2,y+.087,b-1.064],[d-.126,y+.062,e],[d+1.138,y+.046,e+.375]],.069);
  }
}
