// At the bottom of the stair the crest is still in the picture, 170 m
// away. Keep the open spaces and the gleaming edges of that silhouette,
// but stop drawing the back of every rivet in the valley between.
import { T, cyl, box } from '../gfx.js';
import { reducedModel, detailDistance } from '../thrift.js';
import { Kit, propMat } from '../props.js';
import { BOTH, SLATE, PALE, INK, BRASS, GOLD, WOOD, LEAD, stone, rod, arch } from './stone.js';
import { TIN, COPPER } from './carving.js';

const casts = {
  stairRail(k) {
    stone(k,0,.073,0,2,.145,.36,INK);
    stone(k,0,.607,0,2,.146,.32,SLATE);
    for (let i=-2;i<=2;i++) rod(k,[i*.4,.12,0],[i*.4,.59,0],.064,BRASS,.043,4);
  },
  stairApron(k) {
    stone(k,0,-.22,-.095,2,.42,.32,SLATE);
    stone(k,0,-.412,.065,2,.081,.092,BRASS);
  },
  stairNewel(k) {
    stone(k,0,.29,0,.38,.58,.38,SLATE);
    stone(k,0,.62,0,.49,.13,.49,PALE);
  },
  stairBridge(k) {
    stone(k,0,-.13,-.53,4,.26,1.14,INK);
    for (const s of BOTH) rod(k,[s*1.95,-.2,.04],[0,-1.7,.04],.097,SLATE,.072,4);
    for (let i=-4; i<=4; i++) rod(k,[.39*i,-.24,-.52],[.39*i,Math.abs(i)*.287-2,-.52],.15,i%2?TIN:COPPER,.15,5);
  },
  stairCenser(k) {
    k.add(cyl(.28,.31,.34,8),BRASS,{p:[0,.17,0]});
    k.add(cyl(.18,.13,.81,7),LEAD,{p:[0,.73,0]});
    k.add(cyl(.35,.18,.38,7),BRASS,{p:[0,1.31,0]});
    k.add(cyl(.07,.35,.51,7),LEAD,{p:[0,1.76,0]});
    k.add(cyl(.38,.38,.081,7),GOLD,{p:[0,1.51,0]});
  },
  stairFrames(k) {
    for (let i=-1;i<=1;i++) {
      const u=i*1.46, h=i ? 1.72 : 2.45, w=i ? .52 : .7;
      stone(k,u,.09,0,w*2+.35,.18,.65,SLATE);
      for (const s of BOTH) stone(k,u+s*w,h/2,0,.17,h,.22,INK);
      arch(k,u,h,0,w,w*1.53,.102,BRASS,.13,5);
    }
  },
  stairPew(k) {
    stone(k,0,.58,.03,1.99,.16,.75,WOOD);
    stone(k,0,1,-.34,2,1,.16,WOOD);
    for (const s of BOTH) stone(k,.925*s,.55,0,.15,1.1,.85,BRASS);
  },
  stairSpire(k) {
    k.add(cyl(.25,.63,4.72,6),SLATE,{p:[0,2.36,0],tex:['blocks']});
    k.add(cyl(0,.47,3.54,6),LEAD,{p:[0,6.23,0]});
    for (const y of [.5,3.68,4.53]) k.add(cyl(.51,.55,.15,6),BRASS,{p:[0,y,0]});
  },
  stairLancet(k) {
    for (const s of BOTH) {
      stone(k,1.84*s,1.98,0,.31,3.96,.79,SLATE);
      arch(k,s*.9,3.28,0,.922,1.34,.1,SLATE,.14,4);
    }
    stone(k,0,1.75,0,.18,3.51,.48,SLATE);
    arch(k,0,3.72,0,1.86,2.46,.18,SLATE,.33,4);
  },
  stairPipes(k) {
    stone(k,0,.45,0,3,.9,1.13,SLATE);
    stone(k,0,.91,0,2.96,.13,1.12,GOLD);
    const heights = [5.5,6,5.05,4.35,3.72,3.05,3.35,2.62,2.12];
    for (let i=0;i<heights.length;i++) {
      const x = (i-4)*.318, z = i%2 ? -.19 : .17;
      rod(k,[x,.93,z],[x,heights[i],z],.161,TIN,.164-.006*i,6);
    }
  },
  stairBellows(k) {
    stone(k,0,.13,0,1.6,.26,1.09,WOOD);
    for (let i=0;i<4;i++)
      k.add(box(1.42,.18,.99),i===3 ? WOOD : BRASS,{p:[-.06,.26+i*.108,0],r:[0,0,-i*.16]});
  },
  stairButtress(k) {
    stone(k,-1.55,1.54,0,.68,3.08,.84,SLATE);
    k.add(cyl(0,.48,1.63,6),INK,{p:[-1.55,3.79,0]});
    for (const h of [1.59,2.99]) stone(k,-1.55,h,0,.78,.15,.92,BRASS);
    rod(k,[-1.55,2.72,0],[1.98,.19,0],.29,SLATE,.23,6);
  },
};

export function distant(name) {
  if (!casts[name]) return null;
  const k = new Kit();
  casts[name](k);
  const trim = /Rail|Apron|Newel|Bridge/.test(name);
  const range = trim ? .63 : name === 'stairCenser' ? .71 : name === 'stairFrames' ? 1.47 : 1.06;
  return { geometry: k.build(), material: propMat(), range };
}

// The climb is long enough to see many other rooms at once. Keep the
// entire silhouette of a distant landing in one draw. At arm's length
// we use the original parcels and the full brasswork. A separate static
// caster from thrift keeps the sun's picture stable through both changes.
export function relief(w) {
  const levels = new Map();
  let ready = false;
  function track(m) {
    const g = m.geometry;
    if (g.index.count < 5900) return;
    g.computeBoundingSphere();
    const name = 'Choir stone ' + levels.size;
    m.name = name;
    const parts = [[]], ranges = [0];
    for (const [cell,range] of [[.139,.84],[.427,2.08]]) {
      const model = reducedModel(g, cell);
      if (!model) continue;
      model.setDrawRange(0, model.index.count);
      model.boundingSphere = g.boundingSphere;
      const far = new T.Mesh(model, m.material);
      far.receiveShadow = true;
      far.visible = false;
      far.name = 'Choir relief ' + cell;
      w.g.add(far);
      parts.push([far]);
      ranges.push(range);
    }
    levels.set(name, { parts, ranges, bound: g.boundingSphere, level: 0 });
  }
  function update(camera) {
    // parcel() has split the nearest copies since we placed them.
    if (!ready) {
      for (const m of w.g.children) levels.get(m.name)?.parts[0].push(m);
      ready = true;
    }
    const limit = detailDistance(camera) * (w.rich ? 1 : .76);
    for (const item of levels.values()) {
      const {parts,ranges,bound,level} = item;
      const d = camera.position.distanceTo(bound.center) - bound.radius * .72;
      let next=level;
      while (next+1<ranges.length && d>limit*ranges[next+1]+2) next++;
      while (next && d<limit*ranges[next]-2) next--;
      if (next===level) continue;
      for (const m of parts[level]) m.visible=false;
      for (const m of parts[next]) m.visible=true;
      item.level=next;
    }
  }
  return { track, update };
}
