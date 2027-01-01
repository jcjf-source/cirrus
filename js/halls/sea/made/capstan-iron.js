// Anchor Watch. A broken ratchet faces the stairs. The working ones
// pay chain out through a slot between two smaller wheels on one shaft.
import { angle, at, polar, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { B, F, OLD, W, curve, lantern, place, rivet, shade } from './parts.js';
import { pinnedChain } from './mooring-works.js';

const { PI, atan2, ceil, sin, cos, round } = Math;
const steel = shade(F('iron'), .62), rust = shade(F('rust'), .62), bronze = B('aged');
const arc = (h, r, t) => [r * cos(t), h + r * sin(t)];

// The last edge of every tooth is radial. The dog on the rim machines
// seats against this edge, so the two flanges must have identical phases.
function toothed(k, p, a, h, r, d, count, phase, step, side) {
  const P = place(k, p, a), N = [-sin(a) * side, 0, cos(a) * side];
  const point = (t, f) => arc(h, r * f, t);
  for (let i = 0; i < count; i++) {
    const t = phase + i * step, u = t - step;
    k.section(p, a, [point(u, .75), point(u, .98), point(t, .98), point(t, .75)], d, steel);
    k.section(p, a, [point(t - .86 * step, .95), point(t - .35 * step, 1.17),
      point(t, 1.17), point(t, .95)], d * .89, shade(rust, .88 + .28 * pick(i, p[1])));
    // The projecting lip takes the wear from the pawl.
    k.section(p, a, [point(t - .33 * step, 1.14), point(t - .33 * step, 1.177),
      point(t - .015 * step, 1.177), point(t - .015 * step, 1.14)], d * .96, bronze);
    const [x, y] = point(t - .5 * step, .86);
    rivet(k, P(x, y, side * d / 2), N, r * .038, i % 3 ? rust : bronze);
  }
}

WORKS.drumRatchet = (k, p, a, h, r, n, d, first, last) => {
  const count = round(n * (last - first) / 360), step = rad(last - first) / count;
  toothed(k, p, a, h, r, d, count, rad(first) + step, step, 1);
  // Nine square keys couple the toothed hoop to the wooden drum.
  // Each lies over a surviving spoke of the great wheel behind it.
  for (let i = 0; i <= 8; i++) {
    const t = i * PI / 8, pt = (u, v) => [u * cos(t) - v * sin(t), h + u * sin(t) + v * cos(t)];
    k.section(at(p, a, 0, .18), a,
      [pt(1.84, -.135), pt(2.14, -.118), pt(2.14, .118), pt(1.84, .135)], .23, rust);
  }
};

WORKS.drumChains = (k, p, a, h) => {
  for (const side of [-1, 0, 1]) {
    const lug = at(p, a, .56 * side, 2.25), end = at(p, a, 2.68 * side, side ? 3.29 : 3.86);
    const t = angle(lug, end), P = place(k, lug, t), y = h + .12;
    // A separate fork points along each of the three loads.
    for (const s of [-1, 1])
      k.beam([P(-.19, y, .13 * s), P(.27, y, .29 * s), P(.6, y, .29 * s)], .1, .28, steel);
    k.spindle(P(.59, y, -.43), P(.59, y, .43), [[0, 0], [.13, 0], [.13, .12],
      [.081, .15], [.081, .85], [.13, .88], [.13, 1], [0, 1]], bronze);
    // The tackle is pinned to the deck. Seat the cheeks inside the
    // drum's footprint and turn both transverse pins to the same load.
    const Q=place(k,end,t);
    k.box(end,.88,.99,-.12,.32,steel,t);
    for (const s of [-1,1]) {
      k.section(at(end,t,0,.32*s),t,[[-.32,.18],[-.15,.69],[.15,.69],[.32,.18]],.14,rust);
      for(const v of [-1,1]) rivet(k,Q(.35*v,.203,.33*s),[0,1,0],.059,bronze);
    }
    k.spindle(Q(0,.535,-.48),Q(0,.535,.48),[[0,0],[.124,0],[.124,.085],
      [.073,.086],[.073,.914],[.124,.915],[.124,1],[0,1]],bronze,{n:12});
    pinnedChain(k,at(lug,t,.59),end,y,.535,.14,.415);
  }
};

// Keep the low teeth clear of the bedplate. The original footprint and
// the two shoes beneath the cheeks are unchanged.
WORKS.pawlBed = (k, p, a, s) => {
  const plate = (x, z, w, d) => k.box(at(p, a, x * s, z * s), w * s, d * s, 0, .4 * s, steel, a);
  k.heavy.push([...p, 2.28 * s]);
  for (const side of [-1, 1]) plate(-1, 1.46 * side, 7.36, .83);
  plate(-3.15, 0, 3.06, 2.09);
  plate(2.15, 0, 1.06, 2.09);
};

WORKS.chainWheel = (k, p, a, s) => {
  const h = 2.38 * s, r = 1.96 * s, pin = 2.07 * s, end = k.c.water - k.y - 1.39;
  const q = (x, z = 0) => at(p, a, x * s, z * s), P = place(k, p, a);
  // Match the chain's initial slope to the tangent at the pin, even
  // where a wheel stands on the higher bank or is built to another scale.
  const sag = .95;
  let t = PI / 4;
  for (let i = 0; i < 5; i++) t = atan2(11.83 * s - pin * cos(t), h + pin * sin(t) - end + 4 * sag);
  const step = PI / 7, phase = t + .16 * step;
  const lock = phase + ceil((rad(151) - phase) / step) * step;
  const [x, y] = arc(h, pin, t);

  // Open spokes and a grooved centre band leave room for the vertical
  // links to ride below the flanges, with the horizontal links between.
  k.spindle(P(0, h, -.78 * s), P(0, h, .78 * s), [[1.38, 0], [1.58, 0],
    [1.58, .14], [1.51, .29], [1.51, .71], [1.58, .86], [1.58, 1],
    [1.38, 1], [1.38, 0]].map(([r, f]) => [r * s, f]), steel, {n: 28});
  for (let i = 0; i < 6; i++) {
    const w = phase + i * PI / 3;
    const pt = (u, v) => [s * (u * cos(w) - v * sin(w)), h + s * (u * sin(w) + v * cos(w))];
    k.section(p, a, [pt(.56, -.19), pt(1.45, -.12), pt(1.45, .12), pt(.56, .19)], 1.51 * s, steel);
  }
  for (const sign of [-1, 1]) {
    const plane = q(0, .79 * sign);
    toothed(k, plane, a, h, r, .26 * s, 14, phase, step, sign);
    // A locking bar hinges above the rear shoe. The end of the bar is
    // cut to the loaded face of the next tooth on this exact wheel.
    const X = -3.91 * s, Y = 1.21 * s;
    k.box(q(-3.91, .79 * sign), .74 * s, .43 * s, .62 * s, .64 * s, steel, a);
    k.section(plane, a, [[X + .17 * s, Y - .17 * s], arc(h, r * 1.055, lock),
      arc(h, r * 1.16, lock), [X - .17 * s, Y + .17 * s]], .265 * s, rust);
  }
  for (const [u, v, radius, length] of [[x, y, .081, 1.03], [-3.91 * s, 1.21 * s, .17, 1.17]]) {
    k.spindle(P(u, v, -length * s), P(u, v, length * s), [[0, 0], [1.7, 0],
      [1.7, .04], [1, .05], [1, .95], [1.7, .96], [1.7, 1], [0, 1]]
      .map(([f, z]) => [f * radius * s, z]), bronze, {n: 10});
  }
  pinnedChain(k, at(p, a, x), q(11.83), y, end, sag, .58 * s, false);
};

// The teeth have scored the salt. Centre each surviving stretch on an
// actual working machine. Omit the landing gaps and the buried drum.
WORKS.ratchetScar = (k, p, d) => {
  for (let i = -3; i <= 3; i++) {
    const u = d + 3.3 * i, [x, z] = polar(p, 23.58, u);
    if (u > -36 && u < 0) continue;
    if (k.c.lay.B.some(b => {
      const dx = x - b.A[0], dz = z - b.A[1], along = dx * b.d[0] + dz * b.d[1];
      return along > -2 && along < b.L + 2 && Math.abs(dx * b.d[1] - dz * b.d[0]) < b.w + 2;
    })) continue;
    const inner = 22.96 + .22 * pick(d, i);
    k.ring(p, 24.09, .235, .003, .042, steel, u - 1.62, u + 1.62, 3);
    k.slab([polar(p, 23.91, u - 1.29), polar(p, inner, u + .22),
      polar(p, inner, u + 1.08), polar(p, 23.91, u + 1.08)], .004, .032, shade(rust, .68 + .37 * pick(i, d)));
    k.slab([polar(p, 23.81, u + 1.15), polar(p, inner, u + 1.15),
      polar(p, 23.17, u + 1.46)], .002, .04, bronze);
  }
};

// The splintered haul arm keeps the frayed wraps on either side of
// the break. The lower rope trails free in the air above the stairs.
WORKS.haulRopes = (k, p, a, rise) => {
  const P = place(k, p, a);
  for (const x of [-2.62, 8.04, 19.42]) {
    const y = rise(x);
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * .18, h = rise(u);
      k.tube([[0, 1.02], [1.71, 1.02], [1.79, .91], [1.79, -.91], [1.71, -1.02],
        [0, -1.02], [-.08, -.91], [-.08, .91]].map(([v, z]) => P(u, h + v, z)), .079, OLD, {closed: true});
    }
    k.tube(curve([P(x - .18, rise(x - .18), 1.02), P(x - .34, y - .74, 1.04),
      P(x + .12, y - 1.61, 1.09), P(x + .49, y - 1.15, 1.09),
      P(x + .31, y - .31, 1.02), P(x + .18, rise(x + .18), 1.02)], 4), .061, OLD);
  }
};

// One stranded broadside still rides on the northern lines. Round the
// court the other chains have run out. No permanent bollard belongs
// on the centre mark used by the Anchorite.
export function ridingShip(k, centre, flank) {
  const q=[8,-159], a=rad(-66);
  const stations=[[-23,0,4.1,14],[-16,0,6,11.8],[-8,0,7,9],[0,.1,7.4,8.8],
    [9,.2,6.6,9.1],[17,.35,4,10.5],[23,.66,.2,13]];
  const ship=k.warp({o:[q[0],-1.15,q[1]],a,roll:rad(-7),pitch:rad(11)});
  const on=flank(ship,q,a,stations,{ochre:false,masts:[[2/6,22],[4/6,15]]});
  const foot=([x,,z])=>[x,z];
  for(let i=0;i<=36;i+=3){
    const p=ship.moved(on(i,.55,1)), b=ship.moved(on(i,.55,-1));
    (k.c.taken??=[]).push([(p[0]+b[0])/2,(p[2]+b[2])/2,Math.hypot(p[0]-b[0],p[2]-b[2])/2+3]);
  }
  function shackle(p,y,other,start){
    const P=place(k,p,angle(p,other)), pivot=start?2.86:1.09;
    if(start){
      // The outboard roller sits over the edge on the protected
      // radial shoe. The loaded chain can swing towards the hull
      // here without cutting the corner across the fighting deck.
      for(const e of [-1,1]) {
        k.beam([P(1.58,y-1.61,.26*e),P(1.58,y,.26*e)],.32,.28,steel,{up:[1,0,0]});
        k.beam([P(1.58,y-1.15,.26*e),P(pivot-.25,y,.26*e)],.22,.2,rust);
      }
      k.box(at(p,angle(p,other),1.58),.75,1.12,y-1.73,.36,steel,angle(p,other));
    }
    for(const s of [-1,1]){
      k.beam([P(start ? .38 : -.4,y,.26*s),P(pivot,y,.26*s)],.15,.43,steel);
      k.beam([P(start ? .47 : -.29,y-.57,.26*s),P(pivot-.29,y,.26*s)],.15,.16,rust);
    }
    k.spindle(P(pivot,y,-.46),P(pivot,y,.46),[[0,0],[.21,0],[.21,.12],[.125,.14],
      [.125,.86],[.21,.88],[.21,1],[0,1]],bronze);
    return foot(P(pivot,y));
  }
  for(const [deg,i,sag] of [[9,24,3.45],[62,6,4.31]]){
    const post=polar(centre,30,deg);
    const plate=ship.moved(on(i,.77,-1,.04)), b=foot(plate);
    const y0=k.c.lay.ground(...post)+1.46, y1=plate[1];
    ship.beam([on(i-1,.77,-1,.14),on(i,.77,-1,.14),on(i+1,.77,-1,.14)],.44,.91,W('tar'));
    const head=shackle(post,y0,polar(centre,34,deg),true);
    const tail=shackle(b,y1,head,false);
    pinnedChain(k,head,tail,y0,y1,sag,.72);
  }
  // A broken crane keeps the single service light lifting clear of
  // the port rail. The lamp hangs vertically in the world frame.
  const heel=on(15,1,-1,-.29), tip=on(15,1,-1,2.18);
  tip[1]+=2.68;
  ship.beam([on(15,.66,-1,-.13),heel,tip],.3,.42,W('oak'),{up:[0,0,1]});
  ship.beam([on(15,.83,-1,.08),mix3(heel,tip,.72)],.21,.27,W('timber'));
  const top=ship.moved(tip), base=[top[0],top[1]-3,top[2]];
  k.tube([top,[base[0],base[1]+1.14*1.58,base[2]]],.062,steel,{n:6});
  lantern(k,base,1.58,{strength:1.36,halo:1.45});
}
