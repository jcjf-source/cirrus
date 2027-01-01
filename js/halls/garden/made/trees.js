import { at } from '../../hours/kit.js';
import { add, sub, unit, dot, cross, pick } from '../../sea/made/bench.js';
import { blade, turn, golden, leaflet, rootBed } from './leaves.js';
import { sprays } from './plants.js';

const { sin, cos, PI, min, max, abs, round } = Math;
const chalk = 0xf7efde, ivory = 0xe4dcc8, shade = 0xb8a691;

// Cardinal spline through the surveyed bends, with a linear taper between
// stations. In particular the four roots at the crossing line up with the
// saddle from either side of the grille.
function sample(points, steps) {
  const line = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i-1], b = points[i], prev = points[i-2] ?? a, next = points[i+1] ?? b;
    for (let j = 1; j < steps; j++) {
      const t = j / steps, u = 1 - t, s = t*t*(3 - 2*t);
      const q = [0,1,2].map(m => a[m] + (b[m] - a[m])*s +
        .41*t*u*(u*(b[m] - prev[m]) - t*(next[m] - a[m])));
      line.push([...q, a[3]*u + b[3]*t]);
    }
    line.push(b);
  }
  return line;
}

// Transport the section as the grain winds up the bough. Wide limbs have
// deeply folded bark and narrow gold seams following individual ridges.
export function root(k, p, a, points, c, sides = 7) {
  const distant = k.layer === 'surrounds', radius = max(...points.map(q => q[3]));
  const [material] = k.coat(c), wood = material !== 'metal' && material !== 'glow';
  const green = wood && ((c >> 8) & 255) > (c >> 16);
  const bleached = (k.part.id === 'grafter-court' || k.part.id === 'hothouse-court') && wood && !green;
  const coat = k.paint(wood ? 'bark' : material, c, green ? 1.72 : bleached ? 1.67 : 1);
  const broad = wood && !distant && radius > .53, thick = radius > 1.5;
  const n = distant ? (thick ? 9 : 6) : broad ? (thick ? 18 : 12) : max(sides, 7);
  const line = sample(points, distant ? (thick ? 3 : 2) : broad ? 5 : 3);
  const path = line.map(([x,y,z]) => k.v(at(p, a, x, z), y));
  const seed = pick(radius, points[0][0], points.at(-1)[2]), rows = [];
  const ridge = j => .5 + .5 * cos(j * turn * (n === 18 ? 7 : 5) / n);
  const planted = broad && points[0][1] === 0;
  let reach = broad || (distant && thick) ? 2 : 1;
  if (broad && (thick || points.length > 6)) reach++;
  let u = [cos(a), 0, sin(a)];
  for (let i = 0; i < path.length; i++) {
    const base = planted && i === 0;
    const q = path[i], t = i / (line.length - 1), r = line[i][3] * (base ? 1.24 : 1);
    if (base) q[1] -= .04;
    // Spread a sharp change of direction over the shoulder of the limb.
    const tangent = base ? [0,1,0] : unit(sub(path[min(i+reach,path.length-1)], path[max(i-reach,0)]));
    if (abs(dot(u, tangent)) > .985) u = abs(tangent[1]) < .9 ? [0,1,0] : [1,0,0];
    const v = unit(cross(tangent, u));
    u = cross(v, tangent);
    const wind = distant ? 0 : (.52 + .39*seed) * sin(3*t) + .82*t;
    const grooves = broad ? min(1, 5*t, 5-5*t) : 0;
    rows.push(Array.from({length:n}, (_,j) => {
      const theta = turn * j / n, f = theta + wind;
      const R = r * (1 + grooves*(-.08 + .142*ridge(j) + .062*sin(3*theta + 5*t + seed)));
      return add(add(q, u, R*cos(f)), v, R*sin(f));
    }));
  }
  k.sheet(rows, coat, {around:true, along:true, flip:true,
    tone:(t,s) => broad ? (.61 + .53*ridge(round(s*n))) * (.86 + .14*sin(t*PI)) : .84 + t*.2,
  });
  k.polygon(rows[0].slice().reverse(), coat, .64);
  k.polygon(rows.at(-1), coat);
  if (broad && thick) {
    for (const j of [0, round(n*.39), round(n*.75)]) {
      const seam = rows.map(row => row[j]);
      k.tube(seam, t => radius * (.003 + .017*sin(PI*t)), k.paint('metal', 0xc99a5e), {n:4, cap:false});
    }
  }
  if (!distant) specimen(k,p,a,points);
}

// The splice is planted in two square stone troughs. Roots spread into
// their corners, prising apart the stones and lifting the bronze edging.
// Keep every toe over its own plinth even where the trunk leans away.
export function graftRoots(k,q,s) {
  const seed=pick(...q,s),edge=k.paint('metal',0x89603a);
  k.drum(q,3.73,1.27,.19,k.paint('soil',0x584536),24);
  k.ring(q,3.84,.2,1.28,.31,edge,0,360,44);
  for(let i=0;i<11;i++) {
    const b=turn*i/11+seed*.52,fray=pick(i,s,seed),r=3.41/max(abs(cos(b)),abs(sin(b)));
    const toe=at(q,b,r-.3),h=1.51+.31*fray;
    k.lump(k.v(toe,1.47),[.68,.49+.32*fray,.76],seed+i,k.paint('stone',i%2?0xc1baa5:0x979785),
      {detail:1,flat:.71,a:b});
    const atBend=(x,y,z,d,t,r)=>[x*s+cos(b+t*s)*d,y,z+sin(b+t*s)*d,r];
    const limb=[
      atBend(-5.41,8.32,.086,1.28,.84,.11),
      atBend(-3.27,6.7,-.41,1.87,.68,.29),
      atBend(-1.26,5.19,-.86,2.06,.55,.39+.213*fray),
      atBend(-.42,3.23,-.14,2.49,.26,.51),
      atBend(-.08,2.31,0,2.91,.09,.44),
      atBend(0,h+.24,0,r-.39,.036,.31),
      atBend(0,1.38,0,r+.14,0,.126),
    ];
    root(k,q,0,limb,i%3===0?shade:chalk);
    const fork=limb[4];
    root(k,q,0,[fork.slice(0,3).concat(.242),atBend(0,1.89,0,3.23,-.163,.169),
      atBend(0,1.41,0,3.56,-.44,.073)],ivory);
    for(let j=0;j<5;j++) {
      const d=b+1.29+j*.99,u=at(toe,d,.37+.34*pick(i,j));
      leaflet(k,k.v(toe,h-.14),k.v(u,h+.11+.72*pick(j,i)),.34,
        k.paint('leaf',j%2?0x657947:0x3c6246),.23,true);
    }
    if(i%3===0)climber(k,q,0,limb,b,3.87,s<0?0xbc9ddd:0xe5d399);
  }
  // Finer strands cling to the vertical stone faces below the planting lip.
  for(const [a,x] of [[0,-2.08],[0,1.12],[PI/2,-1.47],[-PI/2,1.14]]) {
    const t=x*s,reach=.46*sin(x+seed);
    root(k,q,a,[[.83*t,1.77,2.41,.251],[t,1.64,3.59,.207],
      [t+reach,1.37,3.97,.198],[t+reach,.61,4,.113],[t-reach,.01,4.084,.048]],ivory);
    root(k,q,a,[[t,1.69,3.44,.11],[t+.47,1.46,3.88,.117],
      [t+.53,.97,4.03,.092],[t+.96,.29,4.04,.029]],chalk);
  }
}

// The isolated specimens standing on stone in the three side passages.
// The white root is held with wire. The living stem has put out a whorl
// of leaves, and only the deeper root is still clothed in wet moss.
function specimen(k, p, a, points) {
  const walk = k.part.id === 'root-walk', underground = k.part.id === 'root-cell';
  if (!walk && !underground && k.part.id !== 'the-stem') return;
  rootBed(k, p, underground ? .9 : 1, 1, a);
  const seed = pick(...p, a);
  if (!walk && !underground) {
    const line = sample(points,5);
    for (let i = 2; i <= 8; i++) {
      const [x,y,z] = line[i], q = at(p,a,x,z);
      const t = a + golden*i + seed;
      blade(k,q,t,y,.86 + .44*pick(seed,i),.74,1.53 - .12*i,
        k.paint('leaf', i%2 ? 0x85a75e : 0x467c52), {bow:.39, curl:.61*cos(i)});
    }
    return;
  }
  const path = sample(points, 9);
  for (const s of [-1,1]) {
    const strand = path.map(([x,h,z,r],j) => {
      const b = a + seed*turn + .31*j + .18*sin(j) + s*1.8;
      const q = at(at(p,a,x,z), b, r*.94);
      if (h > 3.8 && j%7 === 4) {
        const end = at(q,b,.61);
        k.tube([k.v(q,h),k.v(at(q,b,.28),h+.46),k.v(end,h+.72),
          k.v(at(end,b,-.072,.17),h+1.19)], t => .098 - .087*t,
          k.paint('bark', s>0 ? shade : chalk), {n:5, cap:false});
        if (underground) sprays(k, end, h+.72, 1.58, b, 0x527068, true);
      }
      return k.v(q,h);
    });
    k.tube(strand, t => .157 - .142*t, k.paint('bark', s>0 ? chalk : shade), {n:6, cap:false});
  }
  for (const i of [3,4]) {
    const [x,h,z,r] = path[i], q = at(p,a,x,z);
    const coil = Array.from({length:14}, (_,j) => k.v(at(q,a+j*turn/14,r+.11), h+.08*sin(j*turn/14)));
    k.tube(coil, .059, k.paint('metal', 0xd79c51), {n:5, closed:true});
  }
}

// A slender climber picks out the turns in two or three of the buttresses.
// Its lower leaves stay inside the same square of stone as the roots.
function climber(k, p, a, line, b, w, season) {
  const stem = [], path = sample(line, 5).slice(3, 22);
  for (const [i, [x,y,z,r]] of path.entries()) {
    const d = a + b + i*.078, t = i / path.length;
    const q = at(at(p, a, x, z), d, r*.96);
    const base = k.v(q, y);
    stem.push(base);
    for (const s of [-1,1]) {
      const u = d + s*(.9 + .47*sin(i + b));
      const tip = at(q, u, w*(.059 + .044*pick(i,b,s)));
      const ink = i%6 || s === 1 ? k.paint('leaf', i%2 ? 0x435e4b : 0x759452) : k.paint('bloom', season);
      leaflet(k, base, k.v(tip, y + w*(.028 - .066*t)), .05*w, ink, .022*w, true);
    }
  }
  k.tube(stem, t => w*(.011 - .008*t), k.paint('bark', 0x5c6344), {n:4, cap:false});
}

// At the height of the house the flowers turn down into the light. A
// few strands of the stamen and the pale calyx show against the dark
// undersides of the leaves. The distant trees use only the outer fan.
function tassel(k,q,h,b,r,colour) {
  const p=at(q,b,.51*r);
  k.tube([k.v(q,h),k.v(at(q,b,.3*r),h+.13*r),k.v(p,h-.08*r)],
    t=>r*(.032-.019*t),k.paint('bark',0x63714b),{n:4,cap:false});
  for(let j=0;j<6;j++){
    const t=b+golden*j;
    blade(k,p,t,h-.075*r,r*(.206+.039*sin(t)),.214*r,-r*(.231+.12*cos(t)),
      colour,{bow:.106*r,bulge:.119*r,cup:.64,curl:.28,rows:3,cols:2});
    if(j%2===0)k.tube([k.v(p,h-.07*r),k.v(at(p,t,.113*r),h-r*(.33+.091*sin(t)))],
      .017*r,k.paint('bloom',0xd1a848),{n:4,cap:false});
  }
}

// The crown is open. Each terminal twig bears a fan of shoots with a
// darker skirt of old leaves and a scattering of bright young flowers.
function crown(k, p, y, a, r, season) {
  const distant = k.layer === 'surrounds', seed = pick(...p, a), n = distant ? 6 : 11;
  const leaf = k.paint('leaf', 0x375f4d), newLeaf = k.paint('leaf', 0x6f8a56);
  const flower = k.paint('bloom', season, .9 + .3 * seed);
  for (let j = 0; j < n; j++) {
    const t = j / n, b = a + golden*j, l = r*(.44 + .46*pick(seed,j))*(1 - t*.61);
    const q = at(p, b, l), h = y + (t*.72 - .23)*r;
    if(distant)leaflet(k,k.v(p,y),k.v(q,h),.68*r,leaf,.19*r);
    else {
      blade(k,p,b,y,l,.51*r,h-y,leaf,{bow:.13*r,bulge:.03*r,cup:.44,curl:.64});
      k.tube([k.v(p,y),k.v(at(p,b,l*.47),(h+y)/2+.109*r),k.v(q,h)],
        t=>r*(.052-.03*t),k.paint('bark',shade),{n:5,cap:false});
    }
    for (let i = 0; i < (distant ? 4 : 9); i++) {
      const u = i % 3, d = b + i*golden, z = .29 + .52*pick(seed, j, i);
      const bloom = u === 0 && t > .2;
      if(!distant&&bloom&&i===0&&j%2) {
        tassel(k,q,h,d,r*(.68+.37*z),flower);
        continue;
      }
      const tip = at(q, d, z*r*(distant ? 1 : .84)*(bloom ? .77 : 1));
      const colour = bloom ? flower : u === 1 || i % 2 ? newLeaf : leaf;
      const lift=(z*.39+.17*u-.43)*r;
      if(distant)leaflet(k,k.v(q,h),k.v(tip,h+lift),(bloom?.28:.442)*r,colour,r*(bloom?.16:.26),true);
      else blade(k,q,d,h,z*r*.86,bloom?.196*r:.331*r,lift,colour,{
        bow:(bloom?.081:.126)*r,cup:.43,curl:.56*cos(d),rows:3,cols:2,
        lean:.108*r*sin(d),base:k.paint('leaf',0x485d41)[1]});
    }
    if (distant && j === 1) {
      const tip = at(q, b+.6, .14*r);
      leaflet(k, k.v(q,h), k.v(tip,h - (.74 + seed*.53)*r), r*.19, flower, .06*r);
    }
  }
}

export function tree(k, p, h, a, w, season, y) {
  const distant = k.layer === 'surrounds', seed = pick(...p, a), foot = y + .146*w;
  const atHeight = t => foot + (h + y - foot)*t;
  const stock = pts => pts.map(([x,t,z,r]) => [x*w, atHeight(t), z*w, r*w]);
  root(k, p, a, stock([[0,-.016,0,.31],[-.056,.19,.026,.24],[.107,.33,-.03,.22],
    [.06,.48,-.085,.182],[-.088,.58,0,.164],[.05,.73,.098,.121],[.4,.91,.116,.066],
    [.16,1,.187,.012]]), ivory);

  // The buttresses start inside the square stone base and spiral inwards.
  const roots = distant ? 3 : 7;
  for (let i = 0; i < roots; i++) {
    const b = i*turn/roots + seed, f = i*.37;
    const station = (t, x, z, d, r) => [x + d*cos(b + t*3), t, z + d*sin(b + t*3), r];
    const line = stock([
      station(-.024, 0, 0, .412, .057), station(.039, 0, 0, .336, .091),
      station(.18, -.056, .026, .233, .097), station(.32, .106, -.03, .21, .074),
      station(.47, .06, -.083, .167, .053), station(.58, -.088, 0, .131, .033),
      station(.73, .05, .098, .105, .004),
    ]);
    root(k, p, a, line, i%3 ? chalk : shade);
    if (season && !distant && i%3 === 1) climber(k, p, a, line, b, w, season);
    if (season && !distant) for (let j = 0; j < 9; j++) {
      const q = at(p, a+b+.31, w*.334);
      const tip = at(q, a+f+golden*j, w*(.092 + .048*pick(i,j)));
      leaflet(k, k.v(q, foot), k.v(tip, foot + w*(.042 + .013*j)), w*.067,
        k.paint('leaf', j%2 ? 0x496956 : 0x819751), w*.057, true);
    }
  }

  // Forks are anchored on the same stations as the trunk. A bare winter
  // tree keeps its whole scaffold, down to the hooked tips.
  const n = distant ? 6 : 8;
  for (let i = 0; i < n; i++) {
    const b = a + i*golden + seed, rise = i / n, x = h*(.49 - .19*rise);
    const top = atHeight(.65 + .31*rise + .045*pick(i,seed));
    const [X, t, Z] = i < 3 ? [.06,.48,-.085] : i < 5 ? [-.088,.58,0] : [.05,.73,.098];
    const joint = at(p, a, X*w, Z*w), start = atHeight(t), mid = top - .053*h;
    const main = [[0,start,0,.096*w],[x*.28,mid - .033*h,-.048*h,.078*w],
      [x*.55,mid,.025*h,.058*w],[x*.81,top + .012*h,.086*h,.038*w],[x,top,.041*h,.007*w]];
    const fork = [[x*.55,mid,.025*h,.042*w],[x*.58,top + .037*h,-.042*h,.029*w],
      [x*.84,top + .095*h,-.107*h,.006*w]];
    root(k, joint, b, main, i%2 ? chalk : ivory);
    root(k, joint, b, fork, ivory);
    if (!distant) {
      root(k, joint, b, [[x*.81,top + .012*h,.086*h,.025*w],[x*.64,top + .045*h,.12*h,.016*w],
        [x*.72,top + .085*h,.18*h,.004*w]], chalk);
    }
    if (!season) continue;
    for (const [dx,Y,dz] of [main.at(-1), fork.at(-1)]) {
      const q = at(joint, b, dx, dz);
      crown(k, q, Y, b, h*(.111 + .046*pick(dx,seed)), season);
      if (!distant && dx === x && i%3 !== 1) sprays(k, q, Y, h*(.18 + .07*pick(i,seed)), b + PI/2, season);
    }
  }
}
