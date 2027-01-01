// What is left on the outer banks of the light. The two cradles use
// the same prismatic sections as the depot. The winding drums stand
// lower on either side so the tower remains visible above them.
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { pick } from './bench.js';
import { B, F, St, W, place, shade } from './parts.js';

const green = ['brass', [0.21, 0.31, 0.24]];
const sides = [-1, 1];

// Basalt only breaks the surface in short columns here. Salt scours a
// single level collar in the stone, below the sloping fracture planes.
WORKS.basalt = (k, q, a, r, h, index) => {
  const wet = ['stone',[.144,.163,.15]], dry = ['stone',[.24,.256,.241]];
  const outside = k.layer==='surrounds';
  const foot = outside ? k.c.water-.68 : -.21;
  const waterline = outside ? k.c.water+.34 : .13;
  const R = .943*r, f = pick(...q,index);
  const loop=(w,y,tilt=0)=>Array.from({length:6},(_,i)=>{
    const t=i*Math.PI/3;
    const p=at(q,a+t,w);
    return k.v(p,y+tilt*(.86*Math.sin(t+index)+.14*pick(i,f)));
  });
  k.shell(loop(r,foot),loop(r,waterline),wet);
  k.shell(loop(r,waterline-.04),loop(R,h-.115,.12),shade(dry,.81+.28*f));
  k.shell(loop(r+.014,waterline-.035),loop(r+.012,waterline+.074),
    ['stone',[.31,.304,.214]]);
  k.shell(loop(R,h-.115,.12),loop(R*.83,h+.03,.12),shade(St('stone'),.64+.31*f));
  if(outside) k.c.sea?.shadow(...q,1.9*r,1.9*r,a);
};

// Rust has run down the pale stone from the iron hoops, especially
// below the gallery and at the ragged edge of the open windows.
WORKS.towerCourse=(i,j)=>{
  const run=pick(i,7);
  const salt=.68+.24*pick(i,j,12)-.27*Math.max(0,(3-j)/3);
  const under=(i%4===0 && j<5 && j>1) || j===7 || j===8;
  const colour=under && run<.49 ? St('sand') : run<.17 ? St('stone') : St('pale');
  return shade(colour,salt);
};
WORKS.towerBands=b=>{
  const brass=B('aged'), iron=F('rust');
  // Both 16-sided bands sit flush against the same masonry courses.
  const point=(deg,r,y)=>b.v(at([0,0],deg*Math.PI/180,0,-r),y);
  for(const [y,h] of [[2.55,.27],[5.94,.19],[10.39,.21]]){
    const r=3.92-.115*y;
    const hoop=(r,y)=>Array.from({length:16},(_,i)=>point(i*22.5-11.25,r,y));
    b.sheet([hoop(r+.04,y),hoop(r+.08,y+.04),hoop(r+.08-.115*h,y+h),
      hoop(r-.05,y+h+.03)],iron,{around:true,both:true});
    for(let i=0;i<16;i++){
      const a=i*22.5, v=r*Math.cos(Math.PI/16);
      b.spindle(point(a,v+.044,y+h/2),point(a,v+.136,y+h/2),
        [[.073,0],[.082,.28],[.074,.68],[.05,1],[0,1]],i%4 ? F('iron') : brass,{n:6});
    }
  }
  // Through-bolts and stand-offs follow the taper of the ladder.
  for(const y of [3.42,5.43,8.43,11.4]) for(const x of [-.36,.36]) {
    const r=3.92-.115*y;
    b.spindle(b.v([x,r-.4],y),b.v([x,r+.37],y),
      [[.093,0],[.104,.63],[.137,.67],[.137,.89],[.083,.89],[.083,1],[0,1]],iron,{n:8});
  }
};

function bed(k, p, a, half) {
  // Interlock the two courses. Both ends of every rail bear on stone.
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const q = at(p, a, half * (i - 1.5) / 2, s * 1.06);
      k.box(q, half / 2 - .025, 2.09, -.84, 1.09, St(i === 1 ? 'wall' : 'stone'), a);
    }
    k.box(at(p, a, half * s / 2), half - .025, 4.17, .25, .32, St('wall'), a);
    k.box(at(p, a, 0, 1.42 * s), 2 * half - .11, .44, .57, .23, W('timber'), a);
  }
}

function cradle(k, p, a, r) {
  bed(k, p, a, r + 1.04);
  const P = place(k, p, a), y = r + .73;
  for (const s of sides) {
    const u = s * (r + .36), hinge = at(p, a, u);
    k.box(hinge, .59, 3.53, .8, .31, F('iron'), a);
    k.box(hinge, .48, .59, 1.11, y - .87, green, a);
    for (const e of sides) {
      k.tube([P(u, 1.08, e * 1.42), P(u, y - .1, 0)], .118, F('rust'));
      k.drum(at(hinge, a, 0, e * 1.42), .14, 1.09, .12, B('aged'), 6);
    }
    k.spindle(P(u + s * .44, y), P(.922 * r * s, y),
      [[0, 0], [.24, 0], [.33, .16], [.33, .72], [.16, .72], [.16, 1]], B('aged'));
  }
  WORKS.fresnel(k, p, a, y, r, true);
}

function windlass(k, p, a, r) {
  bed(k, p, a, 3.38);
  const P = place(k, p, a), y = r + 1.14;
  for (const s of sides) {
    const u = s * 2.27;
    k.box(at(p, a, u), .7, 3.46, .8, .27, St('stone'), a);
    k.box(at(p, a, u), .58, .68, 1.07, y - .82, green, a);
    for (const e of sides)
      k.tube([P(u, 1, 1.46 * e), P(u, y, 0)], .19, F('iron'));
    k.spindle(P(1.71 * s, y), P(2.81 * s, y),
      [[.4, 0], [.61, .12], [.61, .81], [.48, .81], [.48, 1], [0, 1]], B('aged'));
  }
  k.spindle(P(-1.76, y), P(1.76, y), [[.32, 0], [.32, .04], [r, .04],
    [r, .12], [.57 * r, .12], [.57 * r, .88], [r, .88], [r, .96], [.32, .96], [.32, 1]], F('rust'), {n: 26});
  const turns = 10, rope = Array.from({length: 141}, (_, i) => {
    const t = i / 140, theta = turns * 2 * Math.PI * t;
    return P((t - .5) * 2.42, y + .62 * r * Math.cos(theta), .62 * r * Math.sin(theta));
  });
  k.tube(rope, .113, ['rope', [.33, .23, .14]], {n: 5});
}

export function lensYard(k, centre, radius, berth, bank, gear) {
  // Face the machinery across the water towards the actual raft.
  // The banks have a 7 m exclusion, even when the nearest berth
  // moves round to clear the gangplank or the observation platform.
  for (const [i, [degrees, offset, r]] of [[-53, 10, 2.86], [41, 9, 2.43],
    [-91, 15, 1.38], [86, 13, 1.11]].entries()) {
    const p = berth(k, centre, degrees, radius + offset, 7);
    if (!p) continue;
    const a = Math.atan2(p[0] - centre[0], centre[1] - p[1]);
    bank(k, p, 8, i + 1);
    if (i < 2) cradle(k, p, a, r);
    else windlass(k, p, a, r);
    // A half buried bronze drive, teeth sunk in the crust. The offset
    // is orthogonal to the frame, leaving the feet of the cradle clear.
    const q = at(p, a, (i % 2 ? -1 : 1) * 3.69, 3.59);
    gear(k, q, a, 1.36, .38);
  }
}
