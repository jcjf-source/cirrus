// The trades have left their mark on the stone. The works use drains
// and brass access plates, the galleries use ledger stones and the late rose.
import { T, TAU } from '../../gfx.js';
import { age } from '../ground.js';
import { H, sides, steel, iron, bronze } from './forge.js';

const { abs, atan2, cos, sin, PI, hypot, round } = Math;

// Endpoints for paths of worn flags in the clear parts of the plan. The
// centre of each of the casting discs is intentionally left free of joints.
const paths = {
  'tallow-loft': [[-14,12.8,-14,0.4,4.22],[-19.86,-0.2,-19.86,-10.81,2.67]],
  'receiving-hearth': [[-14,-42,-14,-60,5.58],[-17.7,-68.4,-34.11,-81.33,5.7],
    [1.28,-58.35,10.78,-76.94,3.89],[-35.4,-63.4,-29,-59.08,4.5]],
  'rendering-kilns': [[-55,-112,-66.16,-132.77,6.16],[-64.79,-144.58,-51.76,-160.16,5.84],
    [-93.8,-138,-74.01,-138,3.68],[-60.94,-138,-42.75,-138,3.56]],
  'uncounted-moulds': [[-118.98,-138,-126.67,-138,2.83]],
  'dipping-arcade': [[42,-104.72,42.99,-116.04,4.68],
    [43.45,-122.36,44,-134.81,4.57],[44,-143,44.79,-152,4.87]],
  'cooling-terrace': [[44.03,-167.2,44,-179.84,4.13],[40.67,-186.91,29.89,-193,3.57]],
  'sluice-crossing': [[-29.46,-187.01,-16.66,-210.34,4.07],[-16.66,-219.66,-34.19,-238.901,4.96],
    [-7.34,-210.34,16.39,-201.94,4.78],[-7.34,-219.66,13.06,-234.87,4.23]],
  'wick-store': [[-48.77,-259,-51.73,-274.33,3.2],[-53.77,-281.89,-42.97,-292.84,3.74]],
  'casting-hall': [[0,-306,0,-322.09,6.43],[0,-331.84,0,-338.16,6.43],[0,-347.86,0,-364,6.43],
    [-21.2,-306,-21.2,-360.2,3.38],[21.2,-309.69,21.2,-360.7,3.38]],
  'mid-landing': [[0,-379,0,-384.15,5.81],[-14,-386,-3.78,-386,4.18],[3.78,-386,14,-386,4.18]],
  'east-gallery': [[27,-386,33.49,-386,4.07],[36.02,-390.09,31.67,-398.71,3.68]],
  'west-gallery': [[-27,-386,-33.49,-386,4.07],[-36.02,-390.09,-31.67,-398.71,3.68]],
  'first-lights': [[-22.89,-413.09,-4.38,-422.63,5.61],[22.89,-413.09,4.38,-422.63,5.61],[0,-430.33,0,-437,4.03]],
  'taper-threshold': [[0,-457,0,-465.8,3.55],[0,-470.42,0,-475.2,2.98]],
};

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

// A cartway made of unequal, close-laid stretchers. The worn strip
// changes tone gradually over a cart's length. It should never look like
// a second, brighter stair laid over the paving.
export function cartway(S,[x,z],[X,Z],width,y,{tone=0.53,skip=()=>false,line=true}={}) {
  const L=hypot(X-x,Z-z), yaw=atan2(X-x,Z-z), r=cos(yaw), s=sin(yaw);
  const at=(u,v)=>[x+r*u+s*v,z-s*u+r*v];
  S.part('paving',()=>{
    const R=S.R;
    let v=0;
    while (L-v>0.1) {
      let l=R(0.805,1.612);
      if (L-v<l+0.613) l=L-v;
      const n=Math.max(2,round(width/R(1.42,2.312)));
      const end=v+l/2, wear=0.96+0.045*sin(end*0.479+z)+0.039*cos(end*0.606+x);
      let a=-width/2;
      for (let i=0;i<n;i++) {
        const b=i+1===n ? width/2 : width*((i+1+R(-0.28,0.28))/n-0.5);
        const [u,w]=at((a+b)/2,end);
        if (!skip(u,w)) {
          // Only the last few millimetres stand proud. A sharp vertical
          // arris keeps the tiny seam in shadow at the game camera.
          const g=new T.BoxGeometry(b-a-R(0.016,0.03),0.067,l-R(0.02,0.037));
          S.add(g,[u,y-0.016+R(-0.004,0.004),w],
            {r:[0,yaw,0],tone:tone*wear*R(0.818,1.116),jit:0.061,size:3.16});
        }
        a=b;
      }
      if (line) for (const d of sides) {
        const [u,w]=at((width/2+0.126)*d,end);
        if (!skip(u,w)) S.block(u,y-0.049,w,0.211,0.128,l-0.022,yaw,tone*0.704,{b:0.007});
      }
      v+=l;
    }
  });
}

export function surface(c,p,S,M) {
  const { id,y }=p, middle=centres[id] ?? [];
  const coins = c.lay.plan.items.filter(q=>q.type==='zone' && q.parent===id && q.id.includes('medallion'));
  const skip = (x,z) => middle.some(([a,b,w])=>hypot(x-a,z-b)<w*0.5+0.32);
  for (const [a,b,x,z,w] of paths[id] ?? []) {
    cartway(S,[a,b],[x,z],w,y,{tone:id==='casting-hall' ? 0.494 : 0.587,skip});
  }
  if (id==='crane-perch') return;
  age(c,p,{each:67,much:0.86,keep:middle.map(([x,z,w])=>[x,z,w*0.51])});
  for (const [i,[x,z,size]] of middle.entries()) {
    if (coins.length) continue;
    if (i===0 && !['tallow-loft','receiving-hearth','rendering-kilns','wick-store'].includes(id))
      c.mark('rose',x,z,size*0.907,{y:y+0.028,yaw:0.241*size});
    else cover(M,x,y,z,0.171*size,i);
    stamp(S,x,y,z,size,8+4*i);
  }

  if (id==='casting-hall') {
    // Each line ends in the paving just before the lips of the channels.
    for (const s of sides) {
      for (const d of [6.14,16.61,26.3]) bar(S,[s*d,-312],[s*d,-358],y,d===6.14 ? 0.193 : 0.31,0.481);
      for (const Z of [-359,-343,-327,-311]) {
        bar(S,[s*15.34,Z],[s*27.3,Z],y,0.271,0.427);
        if (Z<-312&&Z>-358) bar(S,[s*5.42,Z],[s*10.23,Z],y,0.212,0.426);
      }
      for (const j of [-351,-335,-319]) {
        grate(M,s*16.17,y,j,PI/2,2.838,1.041);
        c.mark('ledger',s*23.93,j+s*1.606,2.05,{yaw:H,y:y+0.014});
        c.mark('drops',s*14.884,j-0.98,3.77,{y:y+0.013});
      }
      for (const z of [-358.11,-311.91]) cover(M,s*9.091,y,z,0.884,1);
    }
    for (const z of [-315.62,-335,-354.2]) {
      c.mark('ledger',0,z,2.248,{yaw:H,y:y+0.027});
      c.mark('grit',1.36,z-0.31,2.3);
      c.mark('crack',-1.63,z+0.908,4.721);
    }
  } else if (id==='sluice-crossing') {
    for (const s of sides) for (const t of sides) {
      const x=-12+s*14.77,z=-215+t*12.49;
      panel(S,x,z,y,10.38,8.69,3.305);
      panel(S,x,z,y,9.851,8.112,3.003);
      c.mark('ledger',x,z,2.478,{y:y+0.013,yaw:0.5*H*(s+t)});
      c.mark('grit',x+1,z,3.119);
      grate(M,-12+s*4.136,y,-215+t*4.126,0.7854*s*t,3.851,1.55);
      cover(M,x+s*6.31,y,z-t*4,0.69,s);
    }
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
