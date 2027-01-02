import { galleries, lastTaper } from './galleries.js';
import { arch, jambs, pier, wall, within } from '../gothic.js';
import { chestMesh } from '../../scenery.js';
import { medallion, trench, gate, raceEnds } from './sluice.js';
import { cauldron, kiln } from './furnaces.js';
import { castingTables, dipping, loft, wicks } from './carpentry.js';
import { crane, wharf } from './crane.js';
import { cooling, mouldRoom } from './cold.js';
import { furniture } from './furniture.js';
import { isDivider } from './dividers.js';

const iron = [0.21, 0.2, 0.2];


export function equipment(c, p, S, X, M, q) {
  const { x, y: z, w, h, height: high } = q, y = p.y;
  const yaw = -q.angle * Math.PI / 180;
  if (isDivider(q.id)) return; // dividers.js builds them, all of a room together
  const own = furniture(q.id);
  if (own) {
    own(c, p, S, X, M, q);
  } else if (q.kind === 'hazard' || q.id === 'dry-trough-loft') {
    trench(c, p, S, X, M, q);
  } else if (q.id.includes('medallion')) {
    medallion(c, p, S, M, q);
  } else if (q.id.startsWith('sluice-gate')) {
    gate(c, p, S, X, M, q);
  } else if (q.id.includes('cauldron')) {
    cauldron(c, p, S, X, M, q);
  } else if (q.id.startsWith('kiln-')) {
    kiln(c,p,S,M,q);
  } else if (q.id === 'dipping-racks') {
    dipping(c,p,M,q);
  } else if (q.id === 'tallow-crates-west') {
    loft(c,p,S,M,q);
  } else if (q.id === 'hall-bench-east' || q.id === 'hall-moulds-south') {
    castingTables(c,p,X,M,q);
  } else if (q.id === 'hall-pier-east') {
    pier(S, x, z, { y, h: high, r: w / 3, tone: 0.54 });
  } else if (q.id === 'hoist-crane') {
    wharf(c,p,M);
    crane(c,p,S,X,M,q);
  } else if (q.id === 'lone-taper') {
    lastTaper(c,p,S,X,M,q);
  } else {
    S.block(x, y + high / 2, z, w, high, h, yaw, iron);
  }
}

function flue(c, p, S) {
  const door = c.lay.items.get('flue-secret-door'), { x, y: z } = door, y = p.y;
  const e = c.edge([x, z + 16], [x, z - 14], [1, 0]);
  const o = { y, w: door.w, spring: 3, t: 0.32, v: -0.02, orders: 2, deep: 1.04, tone: 0.43, q: 0.52, u: 1 };
  const opening = within(o.w, y + o.spring, o.q);
  for (const run of c.edges(p.id).filter(k => k.x < -97.9)) c.sole(S,run,2.55);
  // The inset flue stops two metres before either bend in the outer wall.
  // A full-height return bridges that offset on each side of the corridor.
  for (const d of [-1,1]) {
    const end = z + 1 + 15*d, Z = end+1.03*d;
    const start = x-1.15;
    for (let j=0; j<12; j++) S.block(start,y+(j+0.5)*0.68,Z,2.89,0.676,3.68,0,0.43,{b:0.028});
    c.solid(start,Z,1.44,1.84);
    S.block(start,y+8.24,Z,3.04,0.36,3.86,0,0.61);
    for (const a of [0.91,4.2,7.63]) S.fit?.seams.push({ what:'kiln flue',a:[x-0.68,y+a,end-d*0.42],b:[x-1.61,y+a,end+d*2.45] });
  }
  wall(S, e, { y, top: y + 8, w: 1.11, h: 0.46, d: 1.98, v: 0.59, tone: 0.37, hole: (u, Y) => opening(u - o.u, Y) });
  S.ledge(e, { y:y+8.44, v:1.8, deep:2.61, band:0.28 });
  arch(S, e, o);
  jambs(S, e, o);
  const brick = c.area('sealed flue').S;
  wall(brick, e, { y, top: y + 5.3, w: 0.94, h: 0.41, d: 0.56, v: 0, tone: 0.38,
    from: -1, to: 3, hole: (u, Y) => !opening(u - o.u, Y) });
  const seam = [[0.26,0.51],[0.42,0.79],[0.19,0.98],[0.22,1.36],[-0.17,1.62],[-0.18,2.05],[-0.49,2.41],[-0.29,2.69],[-0.28,2.98]];
  for (let i=1; i<seam.length; i++) {
    const [a,h]=seam[i-1], [b,k]=seam[i];
    brick.block(x+0.283,y+(k+h)/2,z+(a+b)/2,0.038,0.04,Math.hypot(a-b,h-k)+0.022,0,
      [1.6,1.44,1.06],{pitch:-Math.atan2(k-h,b-a),b:0.012,glow:true});
  }
  let t = -1;
  c.lay.canStrike = player => t < 0 && Math.abs(player.z-z) < 2.65 && Math.hypot(player.x-x,player.z-z) < 3.83;
  c.watching.push((g,dt) => {
    const { act } = g.p;
    if (t < 0) {
      // Visitors on a stick or touch screen can also shoulder the cracked
      // mortar with a roll. Passing along the wall leaves the panel alone.
      const roll = g.exploring && act?.id==='dodge' && Math.abs(g.p.x-x)<1.47 && Math.abs(g.p.z-z)<1.58;
      if (!c.lay.canStrike(g.p) || !(roll || act?.id==='attack' && act.t>=0.16)) return;
      g.shake?.(0.2);
      import('../../audio.js').then(({sfx})=>sfx('fissure'));
      t=0;
    }
    if (t>=1) return;
    const before=t;
    t=Math.min(1,t+dt*1.35);
    if (before<0.57 && t>=0.57) c.lay.open(door.id);
    for(const m of c.made['sealed flue']) {
      m.position.y=-5.6*t*t*(3-2*t);
      m.visible=t<1;
    }
    if (Math.random()<dt*36) g.fx?.mote(x+0.42,y+0.1,z+(Math.random()-0.5)*3.8,
      {vy:0.51,c:0xe4ce9e,s:0.32,l:0.69});
  });
}

export function stores(c, p, S, X, M) {
  galleries(c,p,S,X,M);
  if (p.id === 'rendering-kilns') flue(c, p, S);
  if (p.id === 'receiving-hearth') raceEnds(c,p,S,M);
  if (p.id === 'uncounted-moulds') mouldRoom(c,p,X,M);
  if (p.id === 'wick-store') wicks(c,p,S,M);
  if (p.id === 'cooling-terrace') cooling(c,p,S,X,M);
  strongboxes(c,p);
}

export function strongboxes(c,p) {
  for (const q of c.lay.chests) if (q.parent === p.id || !q.parent && c.lay.shapeOf(q.x, q.y) === p) {
    const rot = Math.atan2(p.x - q.x, p.z - q.y);
    const g = chestMesh(true);
    g.rotation.y = rot;
    g.position.set(q.x, p.y, q.y);
    g.scale.setScalar(1.15);
    c.w.g.add(g);
    c.solid(q.x, q.y, 0.83, 0.62, rot, { y: p.y, h: 1.1 });
  }
}
