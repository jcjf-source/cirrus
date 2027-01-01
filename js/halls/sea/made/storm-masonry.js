// High Water. The same crest runs over the exposed wall and comes
// through the sea gates in shallower streams between the iron bars.
import { WORKS } from './made.js';
import { at, angle } from '../../cathedral/blocks.js';
import { pick } from './bench.js';
import { B, F, St, W, lantern, place, shade } from './parts.js';
import { bent } from './timber.js';
import { stain } from './strew.js';
import { revetment } from './revetment.js';

const { sin, cos, min, max, PI } = Math;
const wet = ['slate', [.28, .32, .32]], coping = St('pale');

// Follow the rise of each stone flight. The sloped handrail returns
// horizontally over the two landings, just outboard of the walk.
function stormStairs(k) {
  for (const b of k.c.lay.B) {
    if (b.surface !== 'stone') continue;
    revetment(k, b);
    const a = angle(b.A, b.C);
    for (const [start, end, low, high] of b.parts) {
      if (low === high) continue;
      const stops = [[max(b.s0 + .9, start - 4), low], [start, low],
        [end, high], [min(b.s1 - .9, end + 4), high]];
      for (const side of [-1, 1]) {
        const pos = (t, v = 0) => at(b.A, a, t, side * (b.w + .09 + v));
        for (const [i, [t, y]] of stops.entries()) {
          const p = pos(t);
          if (i === 1 || i === 2) {
            // A battered buttress below each turn carries the stone post.
            k.slab([pos(t-1, -.32), pos(t+1, -.32), pos(t+1, 1.76), pos(t-1, 1.76)],
              k.c.water - .72, y - k.c.water + .61, wet,
              [pos(t-.62, -.32), pos(t+.62, -.32), pos(t+.62, .67), pos(t-.62, .67)]);
            k.box(pos(t, .25), 1.42, 1.15, y - .53, .53, St('wall'), a);
          }
          k.box(p, .81, .82, y - .24, 1.55, St('stone'), a);
          k.box(p, .91, .89, y + .09, .28, wet, a);
          k.box(p, .99, .96, y + 1.24, .23, coping, a);
          k.box(p, .81, .82, y + 1.47, .11, St('stone'), a);
          if (i === 1 && side === 1) lantern(k, k.v(p, y + 1.58), 1.04, {strength: .68});
          if (!i) continue;
          const [prev, h] = stops[i - 1], q = pos(prev);
          k.rake(q, p, .46, h + .12, y + .12, .22, wet);
          k.rake(q, p, .36, h + 1.05, y + 1.05, .12, St('wall'));
          k.rake(q, p, .45, h + 1.16, y + 1.16, .12, coping);
          const n = Math.round((t - prev) / .61);
          for (let j = 1; j < n; j++) {
            const u = j / n, foot = pos(prev + (t - prev) * u);
            k.lathe(foot, h + (y - h) * u + .29,
              [[.135, 0], [.135, .12], [.085, .17], [.11, .36], [.08, .68], [.13, .73], [.13, .82]],
              shade(St('stone'), .73 + .29 * pick(j, t)), {n: 8, a});
          }
        }
      }
    }
  }
}

// Tie the fracture to the broken headers of each course. Fragments
// taper towards the gap. The upper blocks rest on the surviving wall
// and the displaced ones gather below them, on the original foundation.
function fracture(k, p, gaps) {
  const P=place(k,p,0);
  for(const [row,ends] of gaps.entries()){
    const base=.47+row*.74;
    for(const [i,x] of ends.entries()){
      const s=i?-1:1, t=pick(row,i,13);
      const reach=.09+.28*t;
      const dark=shade(St('wall'),.63+.42*t);
      for(const [h,width,depth] of [[.17,.32,1.1],[.53,.25,.37]]) {
        const dx=s*(reach-.28);
        k.lump(P(x+dx,base+h,depth),[width+.17*t,.23,.27],row*7+i+depth,
          dark,{detail:4,a:.25*s,rough:.18});
      }
      // A tapering crack in the front face follows the mortar joint
      // for a short distance before turning across the course below.
      if(row%2===i || row===0)continue;
      const points=[[x,base+.63],[x-s*(.14+.35*t),base+.28],
        [x-s*.42,base],[x-s*(1.04+.55*t),base],[x-s*1.37,base-.32]];
      k.tube(points.map(([u,y])=>P(u,y,1.145)),f=>.042-.033*f,shade(St('wall'),.34),{n:5,cap:false});
    }
  }
  for(let i=0;i<19;i++) {
    const t=pick(i,5), u=(i/18-.5)*5.56;
    const v=1.47+.42*pick(i,7), r=.09+t*.37;
    const h=.46;
    k.lump(P(u,h+.23*r,v),[r,.86*r,.93*r],i,shade(St('stone'),.58+.48*t),
      {detail:4,a:4*t,rough:.18});
  }
}

// Boards driven into the fracture. The broken ends follow the grain
// of the beam, with short iron straps where the deck was fastened.
function trappedTimber(k, p, q, y0, y1, c) {
  const A = k.v(p, y0 + .235), Z = k.v(q, y1 + .235);
  const run = (u) => [A[0] + (Z[0] - A[0]) * u,
    A[1] + (Z[1] - A[1]) * u - .09 * sin(PI * u), A[2] + (Z[2] - A[2]) * u];
  const side = [0, 0, 1];
  bent(k, Array.from({length: 7}, (_, i) => run(i / 6)), () => [.47, .59],
    W(c), side, {split: .38, seed: y0});
  const u = .28 + .43 * pick(y0, y1);
  bent(k, [run(u - .015), run(u + .015)], () => [.54, .64], F('rust'), side);
  const [x, y, z] = run(u);
  k.spindle([x, y, z + .27], [x, y, z + .37], [[.06, 0], [.06, .8], [0, 1]], F('black'), {n: 7});
}

// A crest curls over a sill before flattening out into threads. All
// the broken edges fade into the wet stone before the end of the run.
function surge(k, p, a, height, width, reach, breaking) {
  const P = place(k, p, a), rows = 32, cols = 48;
  const fall = min(reach, breaking ? 4.8 : width + 1.3);
  if(!breaking) {
    // A damp footprint with a darker centre, on the paving just
    // outside the mouth. Leave the rest of the fighting floor dry.
    for(const [x,z,w,l] of [[0,.5,2.04,1.03],[.07,.61,1.22,.82],[-.4,.68,.83,.63]]) {
      stain(k,at(p,a,x*width,z*reach),a,w*width,l*reach,[.062,.085,.094],1,.035);
    }
  }
  const wave = Array.from({length: rows + 1}, (_, i) => {
    // Keep the steep part inside the arch's apron, then let a
    // shallow fan of foam follow the fall of the paving to the drain.
    const t = i / rows, air = min(1, t * 2.5);
    const distance = t <= .4 ? t * fall : .4 * fall + (t - .4) / .6 * (reach - .4 * fall);
    return Array.from({length: cols + 1}, (_, j) => {
      const u = 2 * j / cols - 1, fade = max(0, 1 - u ** 6);
      const curl = .13 * sin(9 * u + 4 * t) + .06 * sin(23 * u - 8 * t);
      const x = width * u * (.42 + .31 * t) + .1 * sin(t * 5);
      // Let each stream thin out continuously. It must not double
      // back into itself or disappear behind every second cobble.
      const run = distance * (.86 + .14 * fade + .06 * sin(7*u) + .033 * sin(21*u));
      const toe = .086 + (breaking ? .048 : .063) * (1-t**4);
      const h = height * (1 - air * air) * (1 + curl * .52);
      const crest = height * .099 * Math.exp(-((t - .405) ** 2) * 82) * (1 + curl);
      return P(x, (h + crest) * fade + toe + .022 * sin(8 * u - t * 17), run);
    });
  });
  k.sheet(wave, ['sluice',[1,1,1]], {uv:(i,j)=>[j/cols,i/rows]});
  // Thin fans break away from the water hitting the paving.
  for (let i = 0; i < (breaking ? 6 : 3); i++) {
    const x = (pick(i, p[0]) - .5) * width * .72;
    const h = (.64 + pick(p[1], i)) * height * (breaking ? 1.9 : .72);
    const tile = i % 4;
    k.sheet(Array.from({length: 7}, (_, j) => {
      const t = j / 6;
      return Array.from({length: 6}, (_, n) => {
        const u = (n / 5 - .5) * 2;
        return P(x + h * u * (.33 + .36 * t), h * t * (1 - .32 * u * u),
          fall * .39 + h * (.35 * t + .13 * sin(u + i)));
      });
    }), ['spray', [1, 1, 1]], {uv: (j, n) => [(tile + n / 5) / 4, j / 6]});
  }
}

function overtop(k, p, a, height) {
  surge(k, at(p, a, 0, -.9), a, height + .42, 6.7, 4.8, true);
}

// Set individual fasteners through the grille at its actual intersections.
// Only the two exposed mouths disgorge water onto the upper floor.
function sluiceGate(k, p, a, radius, spring, depth, n) {
  const P = place(k, p, a), face = depth * .29 + .06;
  for (let i = 1; i < n; i++) {
    const x = radius * (2 * i / n - 1);
    for (const h of [.21, .94]) {
      const y = spring * h + .08;
      k.spindle(P(x, y, face - .02), P(x, y, face + .065),
        [[.069, 0], [.07, .62], [.05, 1], [0, 1]], B('aged'), {n: 7});
    }
  }
  // A second rim sits just inside the stone arch. Its two returns
  // fall behind the bars and run down to the sill.
  const lip = [P(-radius, 0, face)];
  for (let i = 0; i <= 30; i++) {
    const t = PI * (1 - i / 30);
    lip.push(P(radius * cos(t), spring + radius * sin(t), face));
  }
  lip.push(P(radius, 0, face));
  k.tube(lip, .083, F('rust'), {n: 8});
  if (k.part.id === 'breach') surge(k, at(p, a, 0, .08), a, .79, 2.94, 5.86, false);
  if (k.part.id === 'outfall') surge(k, at(p, a, 0, .08), a, 1.1, 6.2, 13.84, false);
}

Object.assign(WORKS, { stormStairs, fracture, trappedTimber, overtop, sluiceGate });
