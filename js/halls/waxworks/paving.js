// The trades have left their mark on the stone. The works use drains
// and brass access plates, the galleries use ledger stones and the late rose.
import { lampFloor } from '../roundel.js';
import { T, TAU } from '../../gfx.js';
import { age, fields } from '../ground.js';
import { glaze } from './glaze.js';
import { H, sides, steel, iron, bronze, copper, ivory, soot } from './forge.js';

const { atan2, cos, sin, PI, hypot, round } = Math;

const centres = {
  'tallow-loft': [[-14,4.17,5.33]],
  'receiving-hearth': [[-29.67,-72.72,4.63],[1.07,-48.84,3.12]],
  'rendering-kilns': [[-67.76,-138,11.12],[-80.14,-156,3.15]],
  'uncounted-moulds': [[-130,-138,6.38]],
  'dipping-arcade': [[42,-100.95,6.34],[43,-119,5.88],[43.98,-138.95,7.85]],
  'cooling-terrace': [[44,-184,8.17]],
  'sluice-crossing': [[-12,-215,9.66]],
  'wick-store': [[-52.48,-278.03,6.65]],
  'crane-perch': [[54,-268,6.76]],
  'casting-hall': [[0,-327,10.15],[0,-343,10.15]],
  'mid-landing': [[0,-387.27,6.35]],
  'west-gallery': [[-36.74,-386.72,6.4]],
  'east-gallery': [[36.74,-386.72,6.4]],
  'first-lights': [[0,-425,10.25]],
  'taper-threshold': [[0,-468,4.44]],
};

// The bridge's centreline continues straight into the end of the racks.
// These stones turn right once the tread has landed, before turning north.
function apron(c,S,p) {
  const b=c.lay.road('hearth-to-arcade');
  const via = b.via = [[28.6,-91.104],[31.14,-92.347],[34.22,-92.634],[36.52,-93.582]];
  const line = [...via,b.C,[39.14,-98.79]];
  const length = line.slice(1).map(([x,z],i) => hypot(x-line[i][0],z-line[i][1]));
  const cross = i => {
    const [x,z]=line[i], [a,d]=line[Math.max(0,i-1)], [u,v]=line[Math.min(line.length-1,i+1)];
    const yaw = atan2(u-a,v-d);
    return f => [x+cos(yaw)*f,p.y+0.016,z-sin(yaw)*f];
  };
  for (let i=0; i<length.length; i++) {
    const lo=cross(i), hi=cross(i+1);
    c.deck([lo(-1.595),hi(-1.595),hi(1.595),lo(1.595)],'dim');
    for (const s of sides) {
      const [x,,z]=lo(1.627*s), [a,,d]=hi(1.627*s);
      bar(S,[x,z],[a,d],p.y+0.015,0.16,0.481);
    }
  }
}

// Narrow inlaid bars follow the original swept paths. No embossed metal
// crosses a medallion or covers a joint at a bridge landing.
function bar(S,[x,z],[X,Z],y,w,tone) {
  const L=hypot(X-x,Z-z), n=Math.max(1,round(L/2.49)), yaw=atan2(X-x,Z-z);
  for (let i=0; i<n; i++) {
    const u=(i+0.5)/n;
    S.block(x+u*(X-x),y-0.037,z+u*(Z-z),w,0.129,L/n-0.016,yaw,tone,{b:0.015});
  }
}

export function panel(S,x,z,y,w,h,chamfer) {
  const corners = [[w-chamfer,h], [w,h-chamfer], [w,-h+chamfer], [w-chamfer,-h],
    [-w+chamfer,-h], [-w,-h+chamfer], [-w,h-chamfer], [-w+chamfer,h]].map(([a,b])=>[x+a,z+b]);
  S.part('paving',()=>{
    for (let i=0; i<corners.length; i++) bar(S,corners[i],corners[(i+1)%corners.length],y,0.191,0.418);
  });
}

export function cover(M,x,y,z,r,k) {
  const A=M.child([x,y,z],k*0.787);
  A.rod([0,0.015,0],[0,0.041,0],r,iron,30);
  A.ring([0,0.044,0],r*0.964,0.034,bronze,[H,0,0],32,5);
  A.ring([0,0.046,0],r*0.266,0.042,steel,[H,0,0],18,5);
  for(let i=0; i<10; i++) {
    const a=i*TAU/10, arm=A.child([0,0,0],a);
    arm.box([0,0.049,r*0.618],[r*0.095,0.047,r*0.693],steel,0,0.011);
    arm.rod([0,0.051,r*0.873],[0,0.089,r*0.873],0.044,bronze,6);
  }
}

export function grate(M,x,y,z,yaw,w,d) {
  const F=M.child([x,y,z],yaw);
  F.box([0,0.017,0],[w,0.079,d],iron);
  for (const t of sides) {
    F.box([t*(w/2-0.083),0.045,0],[0.116,0.084,d],bronze);
    F.box([0,0.065,t*(d/2-0.062)],[w-0.092,0.073,0.11],steel);
  }
  for (let i=0; i<13; i++) F.box([(i-6)*w/15,0.071,0],[0.07,0.043,d-0.17],steel,0,0.012);
}

// A bed of cast iron let into the floor, level with it, with a hollow for every taper. In some of them the wax was never taken out
function castingBed(c,M,x,y,z,k) {
  const F=M.child([x,y,z],0), n=15, L=5.6;
  F.box([0,0.012,0],[2.5,0.05,L],iron);
  for (const s of sides) { F.box([s*1.2,0.04,0],[0.14,0.07,L],bronze); F.box([0,0.04,s*(L/2-0.07)],[2.5,0.07,0.14],bronze); F.box([s*0.86,0.038,0],[0.07,0.05,L-0.3],copper); }
  for (let i=0;i<n;i++) {
    const v=((i+0.5)/n-0.5)*(L-0.5), full=(i*7+k*3)%5>1;
    F.box([0,0.036,v],[1.58,0.02,0.21],soot,0,0.006);
    if (full) F.box([((i+k)%3-1)*0.03,0.046,v],[1.44,0.03,0.14],ivory.map(t=>t*0.5),0,0.012);
  }
  c.mark('drops',x,z-2.4,3.4,{y:y+0.014}); c.mark('soot',x,z,6.5,{y});
}

// These are maintenance covers, not warning rings. The hot metal and fire
// are always the brightest parts of the floor.
export function stamp(S,x,y,z,D,n) {
  const r=D/2;
  for (const [a,b,t] of [[0.81,0.857,0.53],[0.899,0.986,0.59],[0.985,1,0.24],[0.73,0.757,0.36]]) {
    S.add(new T.RingGeometry(a*r,b*r,70).rotateX(-H),[x,y+0.052,z],{tone:t});
  }
  for (let i=0; i<n; i++) {
    const a=i*TAU/n;
    S.block(x+sin(a)*0.897*r,y+0.016,z+cos(a)*0.897*r,r*0.041,0.083,0.163*r,a+PI/4,0.36,{b:0.01});
  }
}

// One whole ring of stone round the medallion, which the four channels run up to: a broad course between two narrow dark ones
function kerb(S,x,z,y) {
  S.part('paving',()=>{
    for (const [r,w,t,n] of [[4.82,0.2,0.2,32],[5.5,1.12,0.95,28],[6.18,0.2,0.2,36]]) for (let i=0;i<n;i++) {
      const a=(i+0.5)*TAU/n; S.block(x+sin(a)*r,y-0.03+S.R(-0.003,0.003),z+cos(a)*r,r*2*Math.tan(PI/n)-0.012,0.13,w,a,t*S.R(0.9,1.1),{b:0.015,jit:0.08});
    }
  });
}

// The four quarters round the medallion. Each is one great panel in a frame of pale stones with a dark line inside it, which keeps its distance from the
// channels, and no two are filled alike: setts on the slant round a plate of slate, great flags on the slant, the beds that tapers were cast in, and
// stones over the dead
function quarters(c,S,M,y) {
  const look=c.look['sluice-crossing'], shape=(sx,sz,d)=>{ const k=0.42*d; const R=8.9+d, a0=Math.asin((3.5+d)/R), arc=Array.from({length:7},(_,i)=>{ const a=a0+(PI/2-2*a0)*i/6; return [R*sin(a),R*cos(a)]; }); return [...arc,[27.8-d,3.5+d],[27.8-d,9.9-k],[14.1-k,23.8-d],[3.5+d,23.8-d]].map(([a,b])=>[-12+sx*a,-215+sz*b]); };
  const ring=(L,w,tone,piece)=>{ for (let i=0;i<L.length;i++) { const [x,z]=L[i],[X,Z]=L[(i+1)%L.length],l=hypot(X-x,Z-z),n=Math.max(1,round(l/piece)),yaw=atan2(X-x,Z-z); for (let j=0;j<n;j++) { const u=(j+0.5)/n; S.block(x+u*(X-x),y-0.046+S.R(-0.004,0.004),z+u*(Z-z),w,0.129,l/n-0.018,yaw,tone*S.R(0.88,1.12),{b:0.015,jit:0.1}); } } };
  const flat=(L)=>L.map(([a,b])=>[a,y+0.006,b]), box=(x,z,w,h,a)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]);
  for (const [sx,sz,kind] of [[-1,-1,0],[1,-1,1],[-1,1,2],[1,1,3]]) {
    const q=c.overlay.bind(c), x=-12+sx*13.6, z=-215+sz*11.2;
    q([flat(shape(sx,sz,0.3))],'flags',look,kind===1 ? 0.95:1.1,kind===3 ? 0:kind===2 ? H:PI/4);
    S.part('paving',()=>{ ring(shape(sx,sz,0),0.9,0.66,1.9); ring(shape(sx,sz,0.64),0.26,0.2,2.6); if (kind!==2) ring(shape(sx,sz,1.6),0.2,0.72,2.2); });
    if (kind===0) { // a plate of slate, its corners towards the channels
      for (const [r,w,t] of [[3.6,0.6,0.86],[3.15,0.22,0.2]]) S.part('paving',()=>ring(box(x,z,r,r,PI/4),w,t,1.6));
      q([flat(box(x,z,3.05,3.05,PI/4)).map(([a,h,b])=>[a,h+0.004,b])],'flags',look,0.5,PI/4); cover(M,x,y,z,0.9,1);
    } else if (kind===1) { S.part('paving',()=>{ ring(box(x+1,z,5.2,3.1,0),0.6,0.86,1.7); ring(box(x+1,z,4.76,2.66,0),0.2,0.2,2); }); q([flat(box(x+1,z,4.7,2.6,0)).map(([a,h,b])=>[a,h+0.004,b])],'setts',look,1,0); }
    else if (kind===2) { for (const d of [-3.2,0]) castingBed(c,M,x+d,y,z-0.4,d>0 ? 2:d ? 1:0); }
    else for (let i=0;i<3;i++) c.mark('ledger',x-3.4+i*3.3,z-0.3+0.3*(i%2),2.5,{yaw:0,y:y+0.014,n:[0,2,1][i]});
  }
}

export function surface(c,p,S,M) {
  const { id,y }=p, middle=centres[id] ?? [];
  const coins = c.lay.plan.items.filter(q=>q.type==='zone' && q.parent===id && q.id.includes('medallion'));
  if (id==='crane-perch') return;
  // no grit and no cracks over a channel: nothing lies on wax that runs
  const hot=c.lay.plan.items.filter(q=>q.parent===id && q.kind==='hazard').flatMap(q=>{ const L=Math.max(q.w,q.h), n=Math.ceil(L/3), side=(q.w>q.h)!==(q.angle===90); return Array.from({length:n},(_,i)=>{ const u=((i+0.5)/n-0.5)*L; return [q.x+(side ? u:0),q.y+(side ? 0:u),3.4]; }); });
  age(c,p,{each:67,much:0.86,keep:[...middle.map(([x,z,w])=>[x,z,w*0.51]),...hot]});
  for (const [i,[x,z,size]] of middle.entries()) {
    if (coins.length) continue;
    if (size>7.5) { lampFloor(c,x,y,z,size*0.5+0.3,'tallow'); if (!c.w.fit) continue; }
    if (i===0 && !['tallow-loft','receiving-hearth','rendering-kilns','wick-store'].includes(id))
      c.mark('rose',x,z,size*0.907,{y:y+0.028,yaw:0.241*size});
    else cover(M,x,y,z,0.171*size,i);
    stamp(S,x,y,z,size,8+4*i);
  }

  if (id==='casting-hall') {
    // The nave between the channels: a trodden way down its middle and, on both sides of that, setts in a frame with the beds the tapers were cast in.
    // Beyond the channels the floor lies in three great panels, and the middle one on both sides is turned. Every course ends against another one
    const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([a,b])=>[a,y+0.004,b]), look=c.look[id];
    fields(c,p,S,{centre:[0,-335,0.5],band:3.4,ring:0,rays:0,others:{},sunk:[],tone:0.46,skip:(x,z)=>Math.abs(Math.abs(x)-12)<2.4&&z<-310&&z>-361});
    c.overlay(sides.map(s=>rect(s*5.9,s*10.1,-357,-313)),'setts',look,0.94);
    c.overlay(sides.map(s=>rect(s<0 ? -26.2:16.7,s<0 ? -16.7:26.2,-343,-327)),'flags',look,0.84,H);
    for (const s of sides) {
      for (const d of [5.72,10.24]) bar(S,[s*d,-312.9],[s*d,-357.1],y,d<6 ? 0.42 : 0.26,d<6 ? 0.56 : 0.42);
      for (const d of [16.61,26.3]) bar(S,[s*d,-311],[s*d,-359],y,0.56,0.56);
      for (const Z of [-357.1,-312.9]) bar(S,[s*5.72,Z],[s*10.24,Z],y,0.3,0.46);
      for (const Z of [-359,-343,-327,-311]) bar(S,[s*16.9,Z],[s*26.02,Z],y,0.56,0.54);
      for (const [i,Z] of [-352.4,-335].entries()) castingBed(c,M,s*8,y,Z,i+(s>0 ? 1:0));
      for (const j of [-351,-335,-319]) {
        grate(M,s*16.17,y,j,PI/2,2.838,1.041);
        c.mark('ledger',s*23.93,j+s*1.606,2.05,{yaw:H,y:y+0.014});
        c.mark('drops',s*14.884,j-0.98,3.77,{y:y+0.013});
      }
      for (const z of [-358.11,-311.91]) cover(M,s*9.091,y,z,0.884,1);
    }
    for (const z of [-315.62,-335,-354.2]) {
      c.mark('grit',1.36,z-0.31,2.3);
      c.mark('crack',-1.63,z+0.908,4.721);
    }
    glaze(c,p,{runs:sides.map(s=>[s*12,-335,1.4,23]),ways:[[0,-308,0,-362],[17.5,-352,22,-314],[-19,-314,-20,-356]],tread:[2.3,0.7]});
  } else if (id==='sluice-crossing') {
    // Four fields round the medallion, one of them sunk, each from the ring to the course along the walls, and never over a canal
    const hot=c.lay.plan.items.filter(q=>q.parent===id&&q.kind==='hazard').map(q=>q.angle ? [q.x,q.y,q.h/2,q.w/2]:[q.x,q.y,q.w/2,q.h/2]);
    fields(c,p,S,{centre:[-12,-215,4.45],ring:0,rays:0,others:{},sunk:[],tone:0.54,
      skip:(x,z)=>hot.some(([a,b,w,h])=>Math.abs(x-a)<w+0.95&&Math.abs(z-b)<h+0.75)});
    quarters(c,S,M,y);
    kerb(S,-12,-215,y);
    const doors=c.gaps(id).filter(e=>e.L>2).map(e=>{ const a=Math.atan2(e.x+12,e.z+215), t=Math.round((a/PI-0.25)*2)*PI/2+PI/4; return [e.x,e.z,-12+sin(t)*7.5,-215+cos(t)*7.5]; });
    glaze(c,p,{runs:hot,ways:doors,fields:[[1.06,1.09,1.16],[1.2,1.13,1.02],[1.18,1.09,0.98],[1.04,1.04,1.08]],eye:[-12,-215,4.5],tread:[2.1,1]});
  } else if (id==='rendering-kilns') {
    panel(S,-67.76,-138,y,16.401,18.61,5.22);
    panel(S,-67.76,-138,y,15.835,17.937,4.991);
    for (const s of sides) {
      for (const t of sides) {
        cover(M,-67.76+s*9.83,y,-138+t*9.22,1.278,s);
        c.mark('soot',-67.76+s*9.83,-138+t*9.22,7.641);
      }
      for (let i=-1;i<=1;i++) grate(M,-84.026,y,-138+s*15.99+2.66*i,H,2.086,0.847);
    }
  } else if (id==='receiving-hearth') {
    grate(M,-31.661,y,-59.398,0.67,2.45,0.927);
    grate(M,2.87,y,-73.267,-1.112,2.417,1.02);
    for (const [x,z,a] of [[-5.54,-55.4,0.561],[-17.68,-77.74,0.591],[-31.71,-53.77,H]]) {
      c.mark('ledger',x,z,2.24,{yaw:a,y:y+0.006});
      cover(M,x-2,y,z-2.471,0.877,1);
    }
  } else if (id==='dipping-arcade') {
    apron(c,S,p);
    // On both sides of the middle way the deck is laid in framed beds of setts, and the way itself is trodden pale
    for (const [x0,x1,z0,z1] of [[32.6,37.4,-112.5,-99],[48.4,52.2,-113,-98],[36,38.6,-148,-127.5],[49.6,54.4,-146.5,-129]]) {
      const box=d=>[[x0+d,z0+d],[x1-d,z0+d],[x1-d,z1-d],[x0+d,z1-d]]; c.overlay([box(0).map(([a,b])=>[a,y+0.005,b])],'setts',c.look[id],0.95);
      for (const [d,w,t] of [[0,0.6,0.86],[0.42,0.2,0.22]]) { const L=box(d); S.part('paving',()=>L.forEach((q,i)=>bar(S,q,L[(i+1)%4],y,w,t))); }
    }
    glaze(c,p,{runs:[],ways:[[44,-87,43,-119],[43,-119,44,-150]],tread:[2.6,1]});
    for (const [x,z,a] of [[35.51,-93.8,-0.193],[48.67,-109.33,0.001],[36.447,-130.1,0.436],[51.763,-144.14,0.08]]) {
      c.mark('ledger',x,z,2.279,{yaw:a});
      c.mark('drops',x+1,z+0.41,2.806);
    }
  } else if (id==='first-lights') {
    for(const s of sides) {
      panel(S,16.815*s,-425.99,y,8.117,5.693,2.708);
      c.mark('ledger',s*16.402,-425.72,3.33,{yaw:H,y:y+0.038});
      c.mark('drops',s*15.33,-423.75,4.109);
    }
  }
}
