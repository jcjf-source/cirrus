// The Long Swing. The towers, gearing, yoke and pendulums occupy
// successive planes. The beam's centre line comes from the plan.
import { H, at, solid, rad, rod, orb, hoop, wheel, motion } from './kit.js';
import { both, axes, pad, pier, course, girder, archTop, arc, pinnacle } from './east-frame.js';
import { pendant } from './metalwork.js';

function lantern(k,p,y) {
  const f=axes(p,0);
  for(const v of both){
    for(const j of both)pier(k,f(j*1.31,v*1.18),0,3.14,.78,.84,y);
    archTop(k,f(0,v*1.18),0,2.62,y+4.44,.94,.88,.73);
    archTop(k,f(v*1.31),Math.PI/2,2.36,y+4.44,.81,.88,.73);
    for(const j of both)pinnacle(k,f(j*1.51,v*1.48),y+4.96,.38);
  }
  course(k,p,0,y+4.41,3.92,3.88,.56);
  k.drum(p,1.57,y+4.91,.26,H.bronze,16,1.49);
  // A ribbed gilded cap springs from the square stone lantern.
  for(let i=0;i<6;i++){
    const a=rad(14*i),b=rad(14*(i+1));
    k.drum(p,1.45*Math.cos(a),y+5.16+1.31*Math.sin(a),
      1.31*(Math.sin(b)-Math.sin(a)),H.brass,16,1.45*Math.cos(b));
  }
  for(let i=0;i<4;i++)
    arc(k,p,i*Math.PI/4,y+5.15,1.53,1.35,.104,.126,H.bronze,-90,90,16);
  k.drum(p,.19,y+6.38,.74,H.gold,8,.024);
}

function bearingTower(k,p,s) {
  const f=axes(p,0);
  pad(k,p,3.94,3.56);
  pier(k,p,0,5.34,3.69,3.15);
  k.box(p,3.17,2.79,5.31,4.37,H.marble);
  // Recessed arches echo the open top tier. Keep the cornices behind
  // the plane of swing, even at the closest approach to the tower.
  for(const [y,h] of [[.71,3.16],[5.56,2.93]]){
    for(const v of both){
      const q=f(0,v*1.41);
      k.box(q,1.74,.19,y,h,H.shade);
      k.box(q,.093,.23,y,h,H.brass);
      k.section(q,0,[[0,y+h-.01],...[0,1,2,3,4,5,6,7,8].map(i=>
        [.87*Math.cos(i*Math.PI/8),y+h+.81*Math.sin(i*Math.PI/8)])],.16,H.shade);
      arc(k,q,0,y+h,1.03,.97,.19,.34,H.brass);
      for(const j of both){
        const jamb=f(j*1.23,v*1.35);
        k.box(jamb,.49,.56,y,h+.59,H.pale);
        k.box(jamb,.61,.63,y+h-.31,.29,H.white);
      }
    }
  }
  course(k,p,0,9.43,3.92,3.63,.53);
  lantern(k,p,9.93);
  const shaft=f(2.12*s),q=f(2.12*s,2.03);
  rod(k,shaft,q,8.14,8.14,.65,H.iron);
  rod(k,p,shaft,8.14,8.14,.72,H.bronze);
  wheel(k,q,8.14,2.89,0,24,H.bronze);
  const end=f(4.61*s,2.03);
  pendant(k,end,8.14,5.73,.77);
  // A masonry buttress steps down to the outside of the tower.
  k.section(p,0,[[s*1.5,0],[s*3.27,0],[s*3.27,1.44],[s*1.5,4.39]],2.11,H.pale);
  k.box(f(s*2.47),1.84,2.31,0,.42,H.stone);
  pad(k,f(2.34*s),2.21,2.31);
  solid(k,f(2.47*s),1.84,2.31);
}

function yoke(k,p,y) {
  // The outer cage is fixed to the two pin housings. The meridians
  // inside it revolve about the same horizontal shaft as the sun.
  const f=axes(p,0);
  hoop(k,p,y,3.89,.29,.64,H.bronze,0,0,360,56);
  hoop(k,p,y,3.73,.083,.7,H.gold,0,0,360,56);
  for(const s of both) {
    rod(k,f(s*3.82),f(s*8),y,y,.42,H.bronze);
    hoop(k,f(s*7.98),y,1.17,.24,.67,H.bronze);
    orb(k,f(s*3.84),y,.36,0,H.brass);
  }
  motion(k,p,y,0,'spin',5.6/28,()=>{
    for(const s of both)
      hoop(k,p,y,3.48,.18,.19,H.brass,s*.35,0,360,44,s*.24);
    hoop(k,p,y,3.13,.16,.24,H.bronze,0,0,360,48,.46);
    for(const [a,t,r] of [[-.35,-.24,3.39],[.35,.24,3.39],[0,.46,3.04]]) {
      const z=r*Math.sin(t),u=r*Math.cos(t);
      rod(k,at(p,a,0,-z),at(p,a,0,z),y-u,y+u,.147,H.brass);
    }
    orb(k,p,y,1.09,0,H.gold);
    hoop(k,p,y,1.52,.19,.27,H.bronze);
    rod(k,f(-1.46),f(1.46),y,y,.18,H.bronze);
  });
}

// The two pin centres are exactly 8 m either side of the sun.
// Each 12-tooth idler has a gap on its horizontal diameter.
export function twinBeam(k,suspend) {
  const zone=k.c.lay.items.get('z-twin-beam'),f=axes([zone.x,zone.y],0);
  const axis=13.02,pitch=8/(28+2*12+20);
  const frame=f(0,-1.14);
  for(const s of both)bearingTower(k,f(13.24*s,-.93),s);
  girder(k,frame,0,12.12,26.29,1.86,1.64,16);
  arc(k,frame,0,4.88,12.57,7.99,.93,1.64,H.bronze,-90,90,42);
  arc(k,frame,0,4.88,11.77,7.19,.23,1.82,H.brass,-90,90,42);
  // The open webs are tangent to the return of the ellipse.
  for(const s of both){
    const point=x=>f(s*x,-1.14),h=x=>4.88+7.99*Math.sqrt(1-(x/12.57)**2);
    for(let i=0;i<6;i++){
      const x=5.97+i*.96;
      rod(k,point(x),point(x),h(x)-.32,12.48,.19,H.brass,.98);
      rod(k,point(x+.96),point(x),h(x+.96)-.2,12.43,.24,H.bronze,.89);
    }
    for(const x of [7.21,10.15]){
      const top=12.3,r=(top-h(x))*.43;
      hoop(k,point(x),top-r,r,.13,1.31,H.brass,0,0,360,24);
    }
  }
  for(const [n,x,sign] of [[28,0,1],[12,-40*pitch,-1],[12,40*pitch,-1],[20,-8,1],[20,8,1]]){
    const axle=f(x,.4),r=pitch*(n+.78);
    rod(k,f(x,-1.17),f(x,n===12?.6:2.76),axis,axis,n===12?.36:.73,H.iron);
    motion(k,axle,axis,0,'spin',sign*5.6/n,()=>{
      wheel(k,axle,axis,r,0,n,sign===1?H.brass:H.copper);
      hoop(k,axle,axis,.44*r,.051*r,.11*r,H.bronze,0,0,360,24);
    },n===12?Math.PI/n:0);
  }
  yoke(k,f(0,2.41),axis);
  for(const s of both){
    const pin=f(s*8,2.68);
    hoop(k,pin,axis,.76,.15,.43,H.brass);
    suspend(k,pin,axis,7.82,1.91,0,s<0?-2.16:0,.258);
  }
}
