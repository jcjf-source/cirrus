// 05. One wall of pointed arches, with daylight on both sides. Five bays
// follow the same diagonal as the player. The second bell stands 2 m higher.
import { cyl, tor } from '../gfx.js';
import { BOTH, INK, SLATE, BRASS, GOLD, PALE, LEAD, frame, stone, arch, rod } from './stone.js';
import { ogive, shaft, cap } from './architecture.js';
import { plinth, COPPER, TIN } from './carving.js';
import { thurible } from './casing.js';

const { atan2, PI } = Math;

function arcade(c, b) {
  const [dx,dz] = b.d, bay = b.L / 5, y = c.lay.P[b.a].y;
  const yaw = atan2(-dz,dx);
  const local = frame(b.A[0],y,b.A[1],yaw);
  c.mount(...local(0,0,-.59),yaw,1,K => {
    for (let i=0; i<6; i++) {
      const u = i*bay, high = i>=4 ? 2 : 0;
      // The arch springs 6.2 m below the exposed edge. The fluted
      // shafts continue past it into the clouds, on one side only.
      const spring = high - 6.2;
      stone(K,u,spring-7.6,0,.85,15.2,1.67,INK,0,'blocks');
      for (const s of BOTH) {
        shaft(K,u,spring-14.3,s*.79,14.3,.36,6);
        shaft(K,u,spring,s*.87,5.88,.24,6);
        rod(K,[u,high-4.72,s*.81],[u,high-.53,s*3.02],.116,BRASS,.15);
      }
      for (const h of [spring-.23,spring+.22,high-2.7,high-.68]) {
        stone(K,u,h,0,1.2,.21,2.15,SLATE);
        stone(K,u,h+.09,0,1.27,.074,2.27,GOLD);
      }
      if (i===5) break;
      const centre=u+bay/2;
      const rise = i===3 ? 2 : 0;
      const h = high + rise/2;
      // One spandrel grows under the short flight between the bells.
      stone(K,u,spring+2.67,0,.89,5.61,1.79,INK,0,'ashlar');
      ogive(K,centre,spring,0,bay*.5,3.46,.33);
      for (const s of BOTH) arch(K,centre,spring,s*.68,bay*.5,3.51,.142,PALE,.28,7);
      stone(K,centre,spring+3.83,0,bay,.57,1.73,SLATE,0,'ashlar');
      for (let j=-3;j<=3;j++) {
        const X=centre+j*.526, top=h+.24*j*(rise/2), d = .73+(3-Math.abs(j))*.31;
        const bottom = spring+4.09;
        stone(K,X,(bottom+top)/2-.29,0,.524,top-bottom-.51,1.08,INK,0,'blocks');
        rod(K,[X,top-.65,1.26],[X,top-d-.65,1.26],.158,j%2?COPPER:TIN,.158,8);
        K.add(cyl(.178,.178,.075,8,true),GOLD,{p:[X,top-d-.58,1.26]});
        K.add(cyl(.143,.143,.03,8),0x140f16,{p:[X,top-d-.63,1.26]});
      }
    }
  });
  for (const i of [1,3]) {
    c.put('Bridge',...local(bay*(i+.5),-.76,-.94),yaw+PI,1);
    c.put('Buttress',...local(bay*i,-5.14,1.04),yaw-PI*.5,1);
    c.put('Flowers',...local(bay*(i+.25),-.58,2.99),yaw,1.16);
  }
  // A missing bell. The small broken suspension ring is still on
  // its pin. There is no second line of columns closing off this view.
  c.mount(...local(bay*1.95,0,3.51),yaw,1,K => {
    plinth(K,0,-.43,0,4.61,.63,2.24,.43,SLATE);
    for (const s of BOTH) {
      shaft(K,s*1.84,.13,0,3.07,.262);
      rod(K,[s*1.88,-.37,.46],[s*1.38,-3.57,-3.89],.16,SLATE,.23,7);
      cap(K,s*1.84,3.18,0,.225);
    }
    ogive(K,0,3.09,0,1.84,1.83,.237);
    stone(K,0,3.63,0,3.42,.21,.38,BRASS);
    K.add(tor(.28,.061,12),GOLD,{p:[0,3.31,0]});
    rod(K,[0,3.6,0],[.03,3.31,0],.083,LEAD);
  });
  thurible(c,...local(bay*1.97,-.56,3.47),3.66,.73);
}

function station(c,p,yaw) {
  const {x,y,z}=p, high=p.role==='far';
  const X=x+4.28, Z=z+(high?-.48:.44);
  c.mount(X,y,Z,yaw,1,K => {
    plinth(K,0,0,0,4.56,.2,2.24,.39,SLATE);
    for (const s of BOTH) {
      shaft(K,s*2.06,.2,0,3.76,.31);
      stone(K,s*2.09,2.02,-.47,.43,3.83,.73,INK,0,'ashlar');
      stem(K,s);
    }
    arch(K,0,3.74,0,2.08,2.29,.26,SLATE,.51);
    arch(K,0,3.75,.45,2.04,2.31,.057,GOLD);
    stone(K,0,6.08,0,4.88,.26,1.09,PALE);
    stone(K,0,5.88,0,4.78,.12,1.02,BRASS);
  });
  c.furniture('Bell',X,y+.2,Z,yaw);
  const at=frame(X,y,Z,yaw);
  for (const s of BOTH) c.solid(...at(s*1.98,0,0),.47);
  // Only the bell side has a canopy. The opposite rail is open over the drop.
  const edge=x-4.88;
  c.lantern(edge,y,z+(high?2.23:-2.81),.77);
  c.put('Flowers',edge-.81,y+.21,z,-PI/2);
  c.shade(X,y,Z,2.92,.73,1.64,yaw);
}

function stem(k,s) {
  stone(k,s*2.06,4.94,-.08,.46,2.39,.82,SLATE,0,'blocks');
  for (const h of [3.93,5.52,6.29])
    stone(k,s*2.06,h,-.04,.81,.12,1.08,GOLD);
  cap(k,s*2.06,6.23,0,.176);
}

export function bellWalk(c,p) {
  const {x,y,z}=p;
  const b=c.lay.B.find(b => b.viaduct);
  if (p.role==='east') {
    c.put('Lancet',x+.31,y,z+5.83,PI);
    c.furniture('Wreck',x+4.49,y,z+2.34,.83);
    c.tree(x+4.24,y,z-3.47,.96);
    c.lantern(x-3.49,y,z-4.49,.82);
    c.put('Flowers',x+6.25,y+.12,z+.52,PI/2);
  } else if (p.role==='lip') {
    c.furniture('Tools',x-4.57,y,z-.61,.73);
    c.put('Wreck',x-5.41,y,z+2.19,-.28);
    c.lantern(x+5.41,y,z-1.93,.88);
    c.put('Spire',x+6.46,y,z+.85,0,.93);
    c.solid(x+6.46,y,z+.85,.51);
  } else {
    if (p.role==='near') arcade(c,b);
    station(c,p,-PI/2+atan2(b.d[0],-b.d[1])*.47);
  }
}
