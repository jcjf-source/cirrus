// A pier belongs to one bay grid, including its counterpart on the other wall.
// Apertures and the ends of parapets come from the compiled floor, never a map image.
import { closeArea } from '../pack.js';
import { arch, broken, jambs, pier, rib, wall, within, tracery } from '../gothic.js';
import { spire } from '../choir-kit.js';
import { border } from '../ground.js';
import { CASTER, T } from '../../gfx.js';
import { crown } from '../wax.js';
import { ledgeLights } from './lights.js';
import { furnaceHall, roofCrane, slant } from './furnacehall.js';

const { abs, max, min, round, sin, cos } = Math;
const SIDES = [-1, 1];
export const bays = [-355, -347, -339, -331, -323, -315];
const back = 1.45;

export function rail(c, S, e, low) {
  const y = e.y;
  if (low || e.L < 1.35) {
    S.along(e, 0.02, y, 0.41, 0.55, { tone: 0.49 });
    S.along(e, 0.02, y + 0.41, 0.16, 0.63, { tone: 0.74, b: 0.04 });
    return;
  }
  const cells = max(1, round(e.L / 6.5)), h = 1.12;
  for (let i = 0; i <= cells; i++) {
    const [x, z] = e.at((i / cells - 0.5) * e.L);
    c.newel(S, x, z, { yaw: e.yaw, y, h: 1.46, w: 0.58, tone: 0.61 });
  }
  S.rail(e, { y, h, tone: 0.58 });
}

// One or two storeys with a continuous string course that carries the upper piers.
export function arcade(S, e, lines, { h = 5.5, r = 0.75, v = back, upper = false, solid = false, screen=false, tone=1, open=false, bare } = {}) { // solid: whether the lower arches are walled up, or which of them. bare: the bays of the upper storey that have come down
  const storey = h + (lines[1] - lines[0]) * 0.8 + 0.8;
  const count = upper ? 2 : 1;
  const first = lines[0], last = lines.at(-1);
  for (let j = 0; j < count; j++) {
    const y = e.y + storey * j, radius = r * (j ? 0.78 : 1), spring = h;
    for (const [k,u] of lines.entries()) {
      if (j && bare && (k===0 || bare(k)) && (k===lines.length-1 || bare(k+1))) continue;
      const [x, z] = e.at(u, v);
      pier(S, x, z, { y, h: spring, r: radius, yaw: e.yaw, n: 6, tone: 0.58*tone });
      // The spandrels rise over the capitals to meet the gallery.
      S.part('pier', () => {
        S.block(x, y + (storey + spring) / 2, z, radius * 1.42, storey - spring + 0.09, 1.45, e.yaw, 0.46);
      });
    }
    for (let i = 1; i < lines.length; i++) {
      const shut = !j && (typeof solid==='function' ? solid(i):solid); // over a closed wall the gallery stands open
      if (j && bare?.(i)) continue;
      const step = lines[i] - lines[i - 1], u = (lines[i] + lines[i - 1]) / 2, w = step - 1.65 * radius;
      const o = { u, w, y, q: 0.74, spring, orders: j ? 2 : 3, t: 0.32 * radius, deep: 1.85, back: 0.19, v, tone: tone*(j ? 0.51 : 0.63), piece: 0.78 };
      arch(S, e, o);
      if (j && screen) tracery(S,e,{...o,tone:0.562,bar:0.226,shaft:true});
      const open = within(w, spring, o.q, 0.25);
      wall(S, e, { from: u - step / 2, to: u + step / 2, y: shut ? y : y + spring, top: y + storey - 0.39,
        hole: shut ? undefined : (t, Y) => open(t - u, Y - y), h: 0.74, w: 1.6,
        d: shut ? 2.12 : 1.32, v: shut ? v + 0.91 : v + 0.08, tone: shut ? 0.38 : 0.52, rough: 0.36 });
    }
    const [x, z] = e.at((first + last) / 2, v);
    if (open && j === count - 1) continue; // the weather has been at the top of this one: see skyline
    S.block(x, y + storey - 0.32, z, last - first + 2.3 * r, 0.66, 2.68, e.yaw, 0.66);
    S.block(x, y + storey - 0.79, z, last - first + 2.1 * r, 0.28, 2.25, e.yaw, 0.42);
  }
  return storey;
}

// The top of a wall that has lost its roof. Its cornice is in pieces and some of them have gone; over it stand what is left of the next storey, two
// stones thick, the stumps of its piers with a pinnacle here and there, and the first stones of the vault that leant on them.
// y: the top of the wall, heart: how much is left (metres)
export function skyline(S, e, lines, y, { v=back, heart=3, seed=1, r=0.69 } = {}) {
  const [a,b]=S.span(e,v+1.07), L=b-a, teeth=broken(0,1,seed,1.5), slow=broken(0,1,seed+7,4.6), chip=broken(-0.35,0.35,seed+3,0.8);
  const wave=u=>0.45+0.55*Math.sin(u*0.34+seed*1.7)*Math.cos(u*0.13+seed), high=u=>max(0.16,heart*(0.12+0.5*max(0,wave(u))+0.42*slow(u)*teeth(u))+chip(u)*0.7);
  S.part('wall',()=>{
    for (const [h,t,d,tone,long] of [[-0.79,0.28,2.35,0.44,1.9],[-0.32,0.64,2.72,0.64,1.45]]) {
      const n=max(1,round(L/long)); for(let i=0;i<n;i++) {
        const u=a+(i+0.5)*L/n, gone=h>-0.5 && high(u)<heart*0.24 && S.R()<0.6, [x,z]=e.at(u,v+(gone ? 0.28:0)+S.R(-0.035,0.035));
        S.block(x,y+h-(gone ? 0.03:0),z,L/n-0.016,gone ? t*0.9:t,gone ? d*0.78:d+S.R(-0.05,0.05),e.yaw+S.R(-0.008,0.008),tone*S.R(0.9,1.1),{b:0.06});
      }
    }
  });
  wall(S,e,{from:a,to:b,y:y-0.02,top:u=>y+high(u),v:v-0.36,d:1.06,w:1.35,h:0.52,tone:0.5,rough:1.4});
  wall(S,e,{from:a,to:b,y:y-0.02,top:u=>y+high(u)*0.72+chip(u+3)*0.8,v:v+0.62,d:0.94,w:1.5,h:0.56,tone:0.42,rough:1.4});
  for (const [i,u] of lines.entries()) {
    const [x,z]=e.at(u,v-0.1), h=high(u), tall=(i*5+seed)%3===0;
    spire(S,x,z,{y0:y-0.05,top:y+max(1.1,h+(tall ? 1.5:0.35)),w:r*1.75,yaw:e.yaw,tone:0.52,tall:r*4.2,snapped:!tall});
    // a springer of the vault, broken off after its third or fourth stone
    const n=2+(i+seed)%3; for(let k=0;k<n;k++) {
      const t=(k+0.5)*0.25, [p,q]=e.at(u,v-1.15-0.62*Math.sin(t)*1.5);
      S.part('pier',()=>S.block(p,y-1.0+1.9*Math.sin(t*1.15)*0.95,q,0.62,0.56,0.95-k*0.06,e.yaw,0.56*S.R(0.9,1.1),{pitch:1.05-t*0.85,b:0.07}));
    }
    S.part('corbel',()=>{ const [p,q]=e.at(u,v-1.12); S.block(p,y-1.5,q,0.82,0.5,0.72,e.yaw,0.62,{b:0.08}); S.block(...e.at(u,v-0.98).toSpliced(1,0,y-1.92),0.6,0.42,0.5,e.yaw,0.54,{b:0.1}); });
  }
}

// An infill returns round the corner to the next wall. All three courses
// use the same mitre, including the plinth behind the outside column.
export function returns(S, e, lo, hi, height, v, depth = 2.15) {
  const [a,b] = S.span(e, v+depth/2);
  for (const [from,to] of (lo === null ? [[a,b]] : [[a,lo],[hi,b]])) {
    if (to-from < 0.1) continue;
    const [x,z] = e.at((from+to)/2,v), L = to-from + 0.08;
    S.part('wall', () => {
      S.block(x,e.y+height/2,z,L,height,depth,e.yaw,0.43,{b:0.026});
      for (const h of [0.3,1.83,height-0.58,height-0.2]) {
        S.block(x,e.y+h,z,L+0.045,0.305,depth+0.23,e.yaw,0.54);
      }
      for (let h=6.2; h<height-3; h+=5.6) S.block(x,e.y+h,z,L+0.045,0.3,depth+0.2,e.yaw,0.6,{b:0.05});
    });
    // The bare core is faced with courses, and a wide one has blind arches in it, a row to each storey
    wall(S,e,{from,to,y:e.y+1.95,top:e.y+height-0.75,h:0.74,w:1.5,d:0.24,v:v-depth/2-0.03,tone:0.47,rough:0.5});
    const n=Math.floor(L/3.6); if (!n) continue;
    for (let h=0.45; h<height-7; h+=5.6) for (let i=0;i<n;i++) {
      const u=from+(i+0.5)*(to-from)/n, w=min(3.1,(to-from)/n-1.1), o={u,w,y:e.y+h+(h>1?0.18:0),q:0.78,spring:2.5,orders:2,t:0.26,deep:0.5,back:0.1,v:v-depth/2-0.2,tone:0.6,hood:false};
      arch(S,e,o); jambs(S,e,o);
    }
  }
}

// The crossing was vaulted once. From the cornice over the lower arches a stepped buttress goes up in front of every pier, with a course round it at each
// step, and from its head the first stones of a great rib still reach out over the room, each broken off at another length. up: how high each storey is
function springers(S, e, lines, up) {
  const at=(u,v,h)=>{ const [x,z]=e.at(u,v); return [x,e.y+h,z]; };
  for (const [i,u] of lines.entries()) S.part('pier',()=>{
    let h=up-0.02; for (const [w,d,t,tone] of [[1.7,0.95,0.5,0.6],[1.36,0.8,1.9,0.47],[1.5,0.9,0.2,0.68],[1.16,0.68,2.0,0.5],[1.46,0.9,0.24,0.66],[1.7,1.05,0.34,0.7]]) { S.block(...at(u,0.98-d/2+0.1,h+t/2),w,t+0.02,d,e.yaw,tone,{b:0.05}); h+=t; }
    const r=4.6, n=4+(i*3+1)%4, P=a=>at(u,0.55-r*(1-cos(a)),h-0.1+r*sin(a)); let was=P(0);
    for (let k=1;k<=n;k++) { const q=P(k*0.15); slant(S,was,q,k===n ? 0.66:0.86,0.8,0.6*S.R(0.9,1.1),0.07); if (k<n) for (const s of SIDES) { const [x,z]=e.at(s,0), [a,b]=e.at(0,0), m=v=>[v[0]+(x-a)*0.4,v[1]-0.3,v[2]+(z-b)*0.4]; slant(S,m(was),m(q),0.24,0.28,0.7,0.05); } was=q; }
  });
}

function side(p, e) {
  const north = e.n[1] < -0.56, west = e.n[0] < -0.65;
  switch (p.id) {
    case 'tallow-loft': return west && e.n[1] < 0.1 ? 'wall' : '';
    case 'receiving-hearth': return west || north ? 'wall' : '';
    case 'rendering-kilns': return west && e.x < -97 ? 'flue' : north || e.n[0] < -0.6 ? 'wall' : '';
    case 'dipping-arcade': return abs(e.n[0]) > 0.9 ? 'arches' : '';
    case 'sluice-crossing': return west || north ? 'wall' : e.n[0] > 0.98 ? 'arches' : '';
    case 'wick-store': return west || north ? 'wall' : '';
    case 'casting-hall':
      if (abs(e.n[0]) > 0.99) return 'nave';
      if (north && e.L > 16) return 'screen';
      break;
    case 'mid-landing': return north ? 'niche' : '';
    case 'west-gallery': return west || north ? 'wall' : '';
    case 'east-gallery': return e.n[0] > 0.97 ? 'arches' : '';
    case 'first-lights': return north ? 'arches' : '';
  }
  return '';
}

// A return sits on a broad plinth. From a lower crossing the back
// of the outside skin and the diagonal cut in the original shore are
// visible unless masonry spans the full width between them.
export function plinth(c,S,e,out,id) {
  c.sole(S,e,out,{down:5.2,more:0.422});
  const [a,b]=S.span(e,out), mid=(a+b)/2, L=b-a;
  const [x,z]=e.at(mid,(out-0.889)/2);
  S.part('foundation',()=>{
    S.block(x,e.y-2.758,z,L+0.371,5.469,out+0.926,e.yaw,0.318,{b:0.044});
    for(const t of [-1,1]) {
      const u=mid+t*(L/2-0.394);
      for (const [h,d,v] of [[-0.826,1.65,0],[-2.39,1.48,0.086],[-3.784,1.371,0.23],[-4.988,1.187,0.341]]) {
        const [X,Z]=e.at(u,(out-1.136)/2-v);
        S.block(X,e.y+h,Z,1.024,d,out+1.018,e.yaw,0.448,{b:0.065});
      }
      if (S.fit) for (const y of [-1.066,-4.43]) {
        const [ax,az]=e.at(u,-0.116),[bx,bz]=e.at(u,out-0.24);
        S.fit.seams.push({what:id+' plinth',a:[ax,e.y+y,az],b:[bx,e.y+y,bz]});
      }
    }
  });
  if (L<8.004) return;
  const n=Math.ceil(L/7.75);
  for(let i=0;i<n;i++) {
    const [a1,b1]=e.at(a+(i+0.5)*L/n,0.618);
    const seed=(Math.abs(Math.trunc(a1*197+b1*13))+113);
    c.rock(S,a1,b1,5.806,e.y-4.691,seed,1.344+seed%7*0.183);
  }
}

export function perimeter(c, p, S, X, M) {
  const roundRoom = p.outline.length > 20;
  for (const e of c.edges(p.id)) {
    border(S, e, { w: p.id === 'casting-hall' ? 1.55 : 0.97 });
    const kind = e.L > 6 ? side(p, e) : '';
    if (kind && kind !== 'flue') {
      plinth(c,S,e,kind==='niche' ? 5.17:3.8,p.id);
      c.skirt(S, e, { down: 2.1 });
      if (kind === 'niche') continue;
      if (kind !== 'wall') rail(c, S, e);
      if (kind === 'nave') continue;
      const n = max(1, round((e.L - 2.8) / (kind === 'screen' ? 9 : 7.5)));
      const lines = Array.from({ length: n + 1 }, (_, i) => (i / n - 0.5) * (e.L - 2.8));
      const tall = kind === 'screen';
      const high = tall ? 7.4 : p.id === 'dipping-arcade' ? 6.5 : 4.3;
      const upper = tall || p.id === 'east-gallery' || p.id === 'sluice-crossing', open = !tall && !/kilns|wick/.test(p.id);
      // round the crossing some arches are open: the wax comes from halls behind them. One bay of the gallery has fallen down
      const sluice=p.id==='sluice-crossing' && kind==='wall', behind=!sluice ? undefined : e.n[1]<-0.99 && n===4 ? ['stair','kettle','kettle','stair'] : e.n[0]<-0.99 && n===3 ? [null,'kettle',null] : undefined;
      const fell=sluice && n===4 ? (e.at(1)[0]>e.at(0)[0] ? 4:1) : 0;
      const storey = arcade(S, e, lines, { solid: behind ? i=>!behind[i-1] : kind === 'wall', bare: fell ? i=>i===fell : undefined, upper, h: high, r: tall ? 0.99 : 0.69, screen:tall, open });
      ledgeLights(c,p,S,X,M,e,lines,high,tall ? 0.99 : 0.69,storey,kind==='wall',behind);
      if (behind && fell) { // behind the gallery stands the wall of an upper hall, with slits in it. The great vault of the casting hall would hang over it in the haze, like a net: it is left out from here
        const a=lines[0]-0.9, b=lines.at(-1)+0.9, back=c.edge(e.at(a,11.6),e.at(b,11.6),[-e.n[0],-e.n[1]],{y:p.y}), low=storey-1.3, top=broken(0,1,5,3.1), slit=within(1.3,3.2,0.86,0.1), W=b-a;
        wall(S,back,{y:p.y+low-0.55,top:u=>p.y+storey*2+2.2+2.6*top(u),v:0.05,d:1.1,w:1.9,h:0.92,tone:0.36,hole:(u,Y)=>lines.slice(1).some((l,i)=>slit(u-((l+lines[i])/2-(a+b)/2),Y-p.y-storey-2.2))});
        for (const l of lines) { const [x,z]=e.at(l,10.9); S.part('pier',()=>{ S.block(x,p.y+storey+4.6,z,1.2,11,0.9,e.yaw,0.44,{b:0.08}); S.block(x,p.y+storey+10.2,z,1.6,0.5,1.3,e.yaw,0.56,{b:0.08}); }); }
        for (const l of [-W*0.3,0.02*W,W*0.3]) { const [x,z]=e.at((a+b)/2+l,8.6); c.lamp(x,storey+2.6,z,4.2,0xff9c4a,12); (c.washes??=[]).push([x,p.y+storey+2.4,z,4]); }
        c.watching.push(({cam})=>{ const near=Math.abs(cam.position.x+12)<42 && cam.position.z>-262 && cam.position.z<-176 && cam.position.y<p.y+45; for (const m of c.made['foundry vault'] ?? []) m.visible=!near; });
      }
      if (behind) { furnaceHall(c,p,S,X,M,e,lines,behind,storey-0.3); if (fell) { const [x,z]=e.at((lines[fell]+lines[fell-1])/2-(fell===4 ? -2.5:2.5),6.2); roofCrane(c,S,M,[x,p.y+storey-0.7,z],-0.1,6.6); } }
      if (sluice) springers(S,e,fell ? lines.filter((_,i)=>i!==(fell===4 ? 4:0)):lines,storey);
      returns(S,e,lines[0],lines.at(-1),storey * (upper ? 2 : 1),back);
      const seed=round(abs(e.x*3+e.z))%17;
      if (fell) { // what stands of the gallery on either side ends in torn stone, and the floor between lies bare
        const m=lines[fell===4 ? 3:1], whole=c.part(e,...(fell===4 ? [-e.L/2,m+0.6]:[m-0.6,e.L/2])), low=c.part(e,...(fell===4 ? [m+0.5,e.L/2]:[-e.L/2,m-0.5])), off=(k)=>lines.map(u=>{ const [x,z]=e.at(u), [a,b]=k.at(0), [d,f]=k.at(1); return (x-a)*(d-a)+(z-b)*(f-b); });
        skyline(S,whole,off(whole).filter(u=>abs(u)<whole.L/2),p.y+storey*2,{heart:4.6,seed}); skyline(S,low,off(low).filter(u=>abs(u)<low.L/2),p.y+storey,{heart:3.2,seed:seed+4});
      } else if (open) skyline(S,e,lines,p.y+storey*(upper ? 2:1),{heart:sluice ? 5.4:upper ? 3.4:2.4,seed});
      if (kind === 'wall') {
        // The plinth closes the gap under the recessed stonework.
        S.along(e, 0.82, p.y, 0.48, 2.1, { tone: 0.5 });
        S.along(e, 0.86, p.y + 0.48, 0.13, 2.28, { tone: 0.65 });
      }
    } else {
      c.skirt(S, e);
      if (kind !== 'flue') rail(c, S, e, p.id === 'casting-hall' && e.n[1] > 0.45);
    }
    if (!roundRoom && e.L>5 && (!kind || kind==='flue')) {
      for (const [t] of c.modules(e.L, 8)) {
        const [x, z] = e.at(t, kind ? -1.6 : -3);
        c.rock(S, x, z, 4.9, p.y, 100 + (c.R(5000) | 0), c.R(1.25, 2.2));
      }
    }
  }
  if (roundRoom) c.rock(S, p.x, p.z, p.id === 'cooling-terrace' ? 17 : 13, p.y, 230, 1.15);
}

// Whole webs, rather than a row of ribs seen against sky. The reverse face
// is the exterior roof, half a metre above the curved soffit.
function roof(S, at, from, to, end=at, tone=0.41) {
  const v = [], n = 48, m = 6;
  function point(i,j,up) {
    const [x,y] = at(i/n), [u,v]=end(i/n), f=j/m;
    return [x+(u-x)*f,y+(v-y)*f+0.32+0.46*up+Math.sin(Math.PI*f)*0.54,from+(to-from)*f];
  }
  for (let j=0; j<m; j++) for (let i=0; i<n; i++) {
    for (const up of [0,1]) {
      const a=point(i,j,up), b=point(i+1,j,up), d=point(i,j+1,up), e=point(i+1,j+1,up);
      if (up) v.push(...a,...d,...e, ...a,...e,...b);
      else v.push(...a,...b,...e, ...a,...e,...d);
    }
  }
  // Close the exposed end grain between the soffit and the roof tiles.
  for (const j of [0,m]) for (let i=0;i<n;i++) {
    const a=point(i,j,0), b=point(i+1,j,0), d=point(i,j,1), e=point(i+1,j,1);
    if (j) v.push(...a,...b,...e,...a,...e,...d);
    else v.push(...a,...e,...b,...a,...d,...e);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v,3));
  g.computeVertexNormals();
  S.part('web', () => S.add(g,[0,0,0],{ tone, size: 6, jit: 0 }));
}

function highScreen(c,S,e,y) {
  // The main staircase is open to the niche beneath this arch.
  const spring = 16.3, w = 14.41, q = 0.71;
  const o = { y, w, q, spring, orders: 4, deep: 2.6, t: 0.49, piece: 0.92, tone: 0.65 };
  for (const s of SIDES) {
    const [x,z] = e.at(s*8.3);
    pier(S,x,z,{ y, h:spring, r:1.09, n:8, tone:0.56 });
    S.part('pier', () => S.block(x,y+22.6,z,1.46,12.7,2.26,e.yaw,0.43));
  }
  arch(S,e,o);
  const aperture = within(w,y+spring,q,0.44);
  wall(S,e,{ y:y+spring, top:y+29.4, d:2.05, v:0.12, w:1.9, h:0.86, hole:aperture, tone:0.4 });
  S.along(e,0,y+28.85,0.63,2.42,{ tone:0.54 });
}

// The hall and its two-storey arcades share six transverse lines. The bay centres
// -351, -335 and -319 hold the pouring vessels. Across the nave the openings face them.
export function nave(c, p, M) {
  const { S, X } = c.area('foundry walls'), { S: deck } = c.area('foundry vault');
  const pendant = c.area('foundry pendants');
  c.calm.add('foundry pendants');
  const edges = c.edges(p.id);
  for (const s of SIDES) {
    const e = edges.find((k) => k.n[0] * s > 0.99);
    const lines = bays.map((z) => (z - e.z) * e.t[1]).sort((a, b) => a - b);
    const storey = arcade(S, e, lines, { h: 7.4, r: 1.03, upper: true, solid: s < 0 });
    ledgeLights(c,p,S,X,M,e,lines,7.4,1.03,storey,s<0);
    returns(S,e,lines[0],lines.at(-1),storey*2,back);
  }
  const front = c.edge([-8.37,-365.45],[8.37,-365.45],[0,1]);
  highScreen(c,S,front,p.y);
  // Wrap the clipped north-east corner, over its own foundation.
  const end = edges.find(k => k.n[0] > 0.5 && k.n[1] < -0.5 && k.L > 8);
  // The clipped corner shares the same carried floor as the side arcade.
  // Its parapet was built as part of the screen above.
  plinth(c,S,end,3.8,p.id);
  returns(S,end,null,null,29.2,back);
  const vault = { peak: p.y+38, d:1.5, w:1.32, q:0.54, n:48, tone:0.48 };
  const cross = z => [[-35-back,p.y+22,z],[35+back,p.y+22,z]];
  const ribs = bays.map(z => rib(deck,...cross(z),vault));
  const stops = [-365.45,...bays,-306];
  for (let i=1; i<stops.length; i++) {
    roof(deck,ribs[0],stops[i-1],stops[i]);
    const x = 0, z = stops[i], l = z-stops[i-1];
    deck.block(x,p.y+38,z-l/2,0.92,1.15,l+0.08,0,0.47);
  }
  // Scribe the gable to the vault itself. The north gallery sees this
  // silhouette from behind, above the arches of the screen.
  const top=[];
  for(let j=0;j<=96;j++) {
    const [x,y]=ribs[0](j/96);
    if (y>p.y+28.321) top.push([x,y+0.348]);
  }
  const face=new T.Shape();
  face.moveTo(top[0][0],p.y+27.384);
  for(const [x,y] of top) face.lineTo(x,y);
  face.lineTo(top.at(-1)[0],p.y+27.384);
  face.closePath();
  deck.add(new T.ExtrudeGeometry(face,{depth:2.274,bevelEnabled:false}),[0,0,-366.611],{tone:0.416,size:6.926});
  for(let j=2;j<top.length;j+=2) {
    const [x,y]=top[j-2],[u,v]=top[j];
    deck.block((x+u)/2,(y+v)/2,-365.558,Math.hypot(u-x,v-y)+0.086,0.884,2.694,0,0.614,
      {roll:Math.atan2(v-y,u-x),b:0.078});
  }
  // Seen from the galleries of the east the vault stands open to the south. It ends there in an arch of two orders with a broken crest, ribs run along
  // its back and its belly from there to the gable, and each transverse rib shows on the roof, so that it reads as the vault of a nave
  const south=-305.72;
  for (const [n,up,w,d,t,z] of [[44,0.3,2.1,1.5,0.92,south],[44,1.6,0.6,2.2,0.62,south]]) for (let j=0;j<n;j++) {
    const a=ribs[0](j/n), b=ribs[0]((j+1)/n), l=Math.hypot(b[0]-a[0],b[1]-a[1]), roll=Math.atan2(b[1]-a[1],b[0]-a[0]);
    deck.block((a[0]+b[0])/2-Math.sin(roll)*up,(a[1]+b[1])/2+Math.cos(roll)*up,z,l+0.06,w,d,0,t*(j%2 ? 1.06:0.94),{roll,b:0.06});
  }
  for (let j=1;j<12;j++) {
    const a=ribs[0](j/12), b=ribs[0](j/12+0.01), roll=Math.atan2(b[1]-a[1],b[0]-a[0]), L=south+365.45;
    for (const [up,w,h,t] of [[-0.15,0.7,1,0.84],[1.36,0.44,0.6,0.52]]) deck.block(a[0]-Math.sin(roll)*up,a[1]+Math.cos(roll)*up,south-L/2,w,h,L,0,t,{roll,b:0.05});
    if (j%2===0) { const k=1.6+1.3*Math.abs(Math.sin(j*2.3)); deck.block(a[0],a[1]+1.4+k/2,south,0.9,k,1.1,0,0.56,{b:0.07}); deck.block(a[0],a[1]+1.5+k,south,1.15,0.24,1.35,0,0.68,{b:0.05}); }
  }
  // The gable it runs up to is a fan of ribs over a sill, with a ring of stone in its middle
  const hub=[0,p.y+27.6], gz=-364.1, spoke=(a,b,w,t)=>{ const u=b[0]-a[0], v=b[1]-a[1]; deck.block((a[0]+b[0])/2,(a[1]+b[1])/2,gz,Math.hypot(u,v)+0.1,w,0.9,0,t,{roll:Math.atan2(v,u),b:0.08}); };
  for (let j=2;j<top.length-2;j+=Math.floor((top.length-5)/8)) { const [x,h]=top[j], l=Math.hypot(x-hub[0],h-hub[1]); if (l>5) spoke([hub[0]+(x-hub[0])*3.2/l,hub[1]+(h-hub[1])*3.2/l],[x,h-0.5],1.9,1.5); }
  for (const [r,w] of [[3.2,1.9]]) for (let j=0;j<12;j++) { const a=j/12*Math.PI, b=(j+1)/12*Math.PI; spoke([cos(a)*r,hub[1]+sin(a)*r],[cos(b)*r,hub[1]+sin(b)*r],w,1.6); }
  spoke([top[0][0]+0.6,hub[1]-0.1],[top.at(-1)[0]-0.6,hub[1]-0.1],1.7,1.4);
  for (const z of bays) for (let j=0;j<30;j++) {
    const a=ribs[0](j/30), b=ribs[0]((j+1)/30), roll=Math.atan2(b[1]-a[1],b[0]-a[0]);
    deck.block((a[0]+b[0])/2-Math.sin(roll)*1.42,(a[1]+b[1])/2+Math.cos(roll)*1.42,z,Math.hypot(b[0]-a[0],b[1]-a[1])+0.05,0.5,0.8,0,0.56,{roll,b:0.05});
  }
  // The near crown hangs off the south end, outside the combat floor.
  // The lantern at each cheek of the stair is carried by a separate corbel.
  const [A,Y] = ribs.at(-1)(0.26);
  deck.block(A,Y,-309.81,0.72,0.79,11.81,0,0.41);
  deck.block(A,Y-0.51,-304.52,1.18,0.42,1.18,0,0.58);
  crown(c,pendant.S,pendant.X,[A,p.y+13.47,-304.52],1.359,p.y+15.64,Y-0.61,{ k:0.93, main:0.32 });
  for (const s of SIDES) {
    const x = 10.14*s;
    deck.block(9.2*s,p.y+20.08,-365.45,2.93,0.96,1.56,0,0.57);
    deck.block(x,p.y+20.08,-367.22,0.6,0.68,6.1,0,0.44);
    crown(c,pendant.S,pendant.X,[x,p.y+10.65,-369.31],1.7,p.y+13.28,p.y+20.04,{k:1.16});
  }
  c.watching.push(({ cam }) => {
    const overHall=cam.position.z > -379 && cam.position.z < -287 && abs(cam.position.x)<50;
    const layer = overHall && cam.position.y>p.y+21.4 ? CASTER : 0;
    for (const m of c.made['foundry vault']) m.layers.set(layer);
  });
}

// Bricks return behind the corbels of the central barrel vault. The
// small windows have deep reveals and an iron grille over the flue.
function highFlue(c,S,p,lines) {
  const y=p.y, e=c.edge([-98.06,lines.at(-1)],[-98.06,lines[0]],[1,0]);
  const slots=[-148.72,-141.3,-138,-134.7,-126.97];
  const aperture=within(1.107,1.79,0.618,0.068);
  wall(S,e,{y:y+8.062,top:y+11.825,h:0.388,w:1.071,d:2.187,v:0.24,tone:[0.518,0.339,0.267],
    hole:(u,h)=>slots.some(z=>h>y+8.863 && aperture(u+z-e.z,h-y-8.863))});
  S.along(e,0.002,y+11.58,0.413,2.522,{tone:0.487});
  for (const z of slots) {
    const o={y:y+8.863,u:e.z-z,w:1.107,spring:1.79,q:0.618,t:0.143,piece:0.289,
      deep:1.311,v:-0.762,orders:2,tone:0.613};
    jambs(S,e,o);
    arch(S,e,o);
    S.block(-97.344,y+8.85,z,1.573,0.257,2.017,0,0.637);
    for(let j=-1;j<=1;j++) S.block(-97.581,y+9.886,z+j*0.317,0.084,2.327,0.073,0,0.183);
    S.block(-97.58,y+9.744,z,0.097,0.085,1.523,0,0.201);
  }
  // Buttresses either side of the weak mortar. The coping is continuous
  // across all three bays, including the two outside returns.
  for(const z of lines) {
    for(const [h,d,b,w] of [[0.371,0.742,1.752,0.768],[3.832,6.284,1.176,0.48],[7.257,0.78,1.591,0.724],
      [7.913,0.549,1.998,0.86]]) {
      S.block(-96.386,y+h,z,w,d,b,0,0.514);
    }
    c.solid(-96.386,z,0.412,0.799);
  }
  for(const z of [-153.13,-122.14]) {
    S.block(-98.225,y+9.862,z,2.576,3.92,1.617,0,0.482);
  }
}

// The vault over the kilns follows the kink of the east parapet. In the
// store the western feet stand on the very same bay lines as the curtains.
export function canopy(c,p,S) {
  const kiln=p.id==='rendering-kilns', y=p.y;
  const id=p.id+' vault', deck=c.area(id).S;
  const h=kiln ? 11.46:7.61, peak=y+(kiln ? 22.63 : 13.71);
  // Intersect a transverse rib with the actual room boundary.
  const edges=c.edges(p.id);
  const at=(s,z)=>{
    const e=edges.find(e=>s*e.n[0]>0.82 && z>=Math.min(e.a[1],e.b[1]) && z<=Math.max(e.a[1],e.b[1]));
    return e.x+(z-e.z)*e.t[0]/e.t[1]+(s<0 && kiln ? 0.431 : 1.45/e.n[0]);
  };
  for (const e of edges) if (e.n[0]>0.84 && e.L>10) plinth(c,S,e,3.2,p.id);
  const lines=kiln ? [-152.7,-144.84,-131.16,-122.43] : [-282.561,-276,-269.414];
  if (kiln) highFlue(c,S,p,lines);
  const rows=lines.map(z=>{
    const feet=SIDES.map(s=>{
      const x=at(s,z);
      if (s===-1 && kiln) {
        // Bond the corbel into the flue's coping instead of adding another
        // column between the cracked arch and the workshop floor.
        S.part('pier',()=>{
          S.block(x,y+9.744,z,1.398,3.562,1.394,0,0.46);
          S.block(x+0.41,y+9.957,z,1.039,1.443,1.46,0,0.52,{pitch:0.22});
          S.block(x,y+h-0.116,z,2.33,0.361,2.17,0,0.55);
        });
      } else if (s<0) {
        // A corbel below the vault dies into the solid west wall.
        S.part('pier',()=>{
          S.block(x,y+h-1.432,z,1.452,2.953,1.16,0,0.43);
          S.block(x,y+h-0.183,z,1.885,0.429,1.495,0,0.56);
        });
      } else pier(S,x,z,{y,h,r:kiln ? 0.853:0.692,n:6,tone:0.51});
      return [x,y+h,z];
    });
    return {feet,curve:rib(deck,...feet,{peak,w:kiln ? 1.11:0.743,d:0.863,n:kiln?42:26,q:0.56,tone:kiln ? [0.562,0.38,0.282] : 0.429})};
  });
  for (let j=1;j<rows.length;j++) {
    const a=rows[j-1],b=rows[j];
    roof(deck,a.curve,lines[j-1],lines[j],b.curve,kiln ? [0.382,0.231,0.164]:0.389);
    for (let i=0;i<2;i++) {
      rib(deck,a.feet[i],b.feet[i],{peak:y+h+(lines[j]-lines[j-1])*0.37,w:0.677,d:0.693,n:14,tone:0.439});
    }
    for (let i=1;i<8;i++) {
      const [x1,y1,z1]=a.curve(i/8), [x2,,z2]=b.curve(i/8);
      const dx=x2-x1, dz=z2-z1, ridge=i===4;
      deck.block((x1+x2)/2,y1+0.387,(z1+z2)/2,ridge ? 0.61:0.304,ridge ? 0.986:0.721,Math.hypot(dx,dz)+0.021,
        Math.atan2(dx,dz),kiln ? [0.436,0.31,0.247] : 0.46,{b:0.056});
    }
  }
  closeArea(c,id);
  c.watching.push(({cam})=>{
    const overhead=Math.abs(cam.position.z-p.z)<(kiln ? 35:27) && Math.abs(cam.position.x-p.x)<p.bound;
    const layer=overhead && cam.position.y>y+h-0.24 ? CASTER : 0;
    for(const q of c.made[id]) q.layers.set(layer);
  });
}

export function recess(c, p, S) {
  const e = c.edges(p.id).find((k) => k.n[1] < -0.99), y = p.y;
  const o = { y, w:5.4, spring:2.83, q:0.67, t:0.315, orders:4, v:1.03, deep:2.2, tone:0.58 };
  wall(S, e, { y, top:y+7.89, v:2.65, d:2.12, tone:0.31, w:1.62, h:0.63, rough:0.42 });
  wall(S, e, { y, top:y+7.71, v:1.28, d:2.08, tone:0.59, hole:within(o.w,y+o.spring,o.q), w:1.38, h:0.53 });
  jambs(S, e, o);
  arch(S, e, o);
  const top = y+8.07;
  S.ledge(e, { y:top, v:2.89, band:0.35, deep:2.84 });
  for (let i=-3; i<=3; i++) {
    const [x,z] = e.at(i*e.L/6,0.54);
    S.post(x,z,{ y:top, h:1.25, w:0.6 });
  }
  S.rail(e,{y:top,h:1.04,v:0.54});
  // The niche is dark at the back. There is an extinguished candle on its steps.
  for (let i=0; i<3; i++) S.block(p.x,y+0.117+i*0.23,e.z-0.28,5.15-i*0.8,0.237,2.41-i*0.56,0,0.48);
  S.post(p.x,e.z-0.46,{y:y+0.69,h:1.44,w:0.94,tone:0.46});
  c.area(p.id).X.candle(p.x,y+2.13,e.z-0.46,0.35,0.54,{burn:false});
}

// The treads cannot cap an empty shell. Carry each flight and its landings
// on a sloped core, keyed into the masonry of both islands.
function undercroft(c, S, b) {
  const yaw = Math.atan2(b.d[0],b.d[1]);
  const at = t => [b.A[0]+b.d[0]*t, b.A[1]+b.d[1]*t];
  for (const [t0,t1,y0,y1] of b.parts) {
    const [x,z] = at((t0+t1)/2), pitch = -Math.atan2(y1-y0,t1-t0);
    S.block(x,(y0+y1)/2-1.12,z,2*b.w-0.45,1.91,Math.hypot(t1-t0,y1-y0)+0.23,yaw,0.36,{pitch,b:0.08});
  }
  for (const t of [b.s0+0.18,b.s1-0.18]) {
    const [x,z] = at(t), y = c.lay.ground(x,z);
    S.block(x,y-3.213,z,2*b.w+0.35,6.293,3.31,yaw,0.36);
    S.block(x,y-3.41,z,2*b.w+0.75,0.5,3.682,yaw,0.56);
    S.block(x,y-5.731,z,b.w*1.907,0.681,3.82,yaw,0.495);
    for(const s of SIDES) {
      const a=x+s*b.w*b.d[1]*0.518, d=z-s*b.w*b.d[0]*0.518;
      c.rock(S,a,d,Math.min(6.26,0.718*b.w+1.52),y-4.892,
        Math.abs(Math.trunc(11*a+37*d))+712,1.624);
    }
  }
  if (b.id.startsWith('landing-to-')) {
    for (const e of c.sides(b)) if (e.n[1] > 0.55) {
      const n = Math.ceil(e.L/2);
      for (let i=0; i<n; i++) {
        const u = ((i+0.5)/n - 0.5)*e.L, [x,z] = e.at(u,0.13);
        const height = e.y0 + (e.y1-e.y0)*(i+0.5)/n;
        S.block(x,height-6.15,z,e.L/n-0.01,11.3,1.57,e.yaw,0.44);
        S.block(x,height-1.52,z,e.L/n+0.15,0.38,1.95,e.yaw,0.61);
      }
    }
  }
}

// The two shores of a diagonal crossing need not end where the centre line
// does. Extend only the level landings to the actual exposed floor edges.
// Include short transverse cuts where a wide road starts outside the room.
function exposed(c,b) {
  const parts=b.parts.map(([a,d,u,v],i) => [
    !i && u===v ? 0 : a, i===b.parts.length-1 && u===v ? b.L : d, u,v,
  ]);
  const sides = c.sides({ ...b,parts });
  for (const {a,b:end,n,source} of c.lay.edges) {
    if (source.item.id !== b.id || abs(n.x*b.d[0]+n.y*b.d[1]) < 0.98) continue;
    const y=source.heightAt(a);
    sides.push(c.edge([a.x,a.y],[end.x,end.y],[n.x,n.y],{y,y0:y,y1:y,road:b,cap:true}));
  }
  return sides;
}

export function crossing(c, b) {
  const { S } = c.area(b.id);
  c.paved(b, c.look[c.lay.P[b.b].id]);
  undercroft(c,S,b);
  const sides = exposed(c,b);
  for (const e of sides) {
    c.base = e.y;
    if (e.slope) c.banister(S, e, { tone: 0.54 });
    else {
      c.skirt(S, e, { down: 4.1 });
      border(S, e, { w: 0.68 });
      rail(c, S, e);
      S.fit?.seams.push({what:b.id+' parapet',a:[e.a[0],e.y+0.097,e.a[1]],b:[e.b[0],e.y+0.097,e.b[1]]});
    }
  }
  return sides;
}
