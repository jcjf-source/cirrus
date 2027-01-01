// Below the veil the three chambers share a six-sided plan. Two collect
// water from the glass above. The third is open to the hanging roots.
import { angle, at, len, lerp } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, layer, S } from '../flora.js';
import { loop, path, stud } from './metalwork.js';
import { leaflet } from './leaves.js';

const { PI, sin, cos, min, max, hypot } = Math;
const tau = PI*2, level = .036, eave = 17.2;
const black = 0x292930, bronze = 0xb88751;

function rib(k, points, r, c = bronze, closed = false) {
  k.tube(points,r,k.paint('metal',c),{n:6,closed,cap:false});
}

function nearBridge(k,q) {
  return k.c.lay.B.some(b => {
    const d = (q[0]-b.A[0])*b.d[0] + (q[1]-b.A[1])*b.d[1];
    return len(q,lerp(b.A,b.C,min(1,max(0,d/len(b.A,b.C))))) < b.w + 1.36;
  });
}

// The posts and low lights land outside the existing rail. At every
// bridge mouth the arcade is carried overhead on a deep pierced beam.
function arcade(k, p, q, still) {
  const a = angle(p,q), f = t => lerp(p,q,t), V = (t,h) => k.v(f(t),h);
  const opening = u => k.c.lay.shapeOf(...u) || nearBridge(k,u);
  const open = path(10,f).some(opening), ink = k.paint('metal',black);
  if (!opening(p)) {
    k.lathe(p,-2.8,[[.45,0],[.74,1.72],[.66,3.14],[.38,3.73],[.31,17.09],[.54,18.36],
      [.54,19.5],[.79,20.2],[.56,20.62]],ink,{n:12,a,flute:.15,lobes:6});
    for (const h of [.47,9.64,14.43,16.54]) {
      k.lathe(p,h,[[.36,0],[.61,.07],[.63,.25],[.51,.37]],k.coat(C.brass),{n:10});
    }
  }
  for (const [h,w,H,c] of [[10.3,.37,.33,C.copper],[16.4,.69,.72,black],[17.08,.81,.19,C.brass]]) {
    k.bar(p,q,w,h,H,k.paint('metal',c));
  }
  const glass = k.paint('glass', still ? 0x797292 : 0x71929b);
  k.sheet([[V(0,10.5),V(1,10.5)],[V(0,16.58),V(1,16.58)]],glass);
  if (!open) {
    k.bar(p,q,.45,.68,.39,ink);
    k.sheet([[V(0,1),V(1,1)],[V(0,10.36),V(1,10.36)]],glass);
  }
  const n = 4;
  for (let i = 0; i < n; i++) {
    const local = (u,h) => V((i+.5+u*.5)/n,h);
    if (i) {
      rib(k,[V(i/n,open ? 10.41 : .92),V(i/n,16.58)],.142,black);
      rib(k,[V(i/n,10.21),V(i/n,10.93)],.219);
    }
    rib(k,path(12,t => local(-cos(t*PI),10.53+5.36*sin(t*PI))),.118);
    rib(k,loop(12,t => local(.29*cos(t),14.12+.87*sin(t))),.061,C.brass,true);
    for (const s of S) rib(k,path(5,t => local(s*.29*sin(t*PI*.5),10.45+3.67*t)),.062,black);
    if (!open) {
      rib(k,[local(0,.87),local(0,10.43)],.073);
      for (const s of S) rib(k,[local(0,.99),local(s,5.61),local(0,10.43)],.045);
    }
  }
}

// The violet roof has a bright rosette at the crown to read in the still
// water. The other roof funnels to an open copper rose.
function canopy(k,p,still) {
  const corners = k.part.outline.map(q => lerp(p,q,1.04)), glass = k.paint('glass',still ? C.lilac : C.ice);
  const height = t => eave + 3.72*cos(PI*t/2);
  const crown = [[2.1,20.74],[3.56,20.23],[5.01,19.95]];
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i], b = corners[(i+1)%corners.length];
    arcade(k,a,b,still);
    const pt = (t,u,d=0) => k.v(lerp(p,lerp(a,b,u),t),height(t)+d);
    k.sheet(path(9,t => [pt(.06+.94*t,0),pt(.06+.94*t,1)]),glass);
    const bearing = angle(p,a);
    const bracket = crown.map(([r,h]) => k.v(at(p,bearing,r),h));
    rib(k,[pt(.06,0),...bracket,pt(5.01/len(p,a),0)],.102);
    for (let j = 0; j < 4; j++) {
      rib(k,path(10,t => pt(.06+.94*t,j/4)),j ? .091 : .27,j ? bronze : black);
    }
    for (const t of [.22,.49,.76]) rib(k,[pt(t,0),pt(t,1)],.113);
    for (const s of S) {
      const edge = path(14,t => pt(.093+.875*t,.5+s*.466*sin(t*PI),-.19));
      rib(k,edge,.081,C.brass);
    }
    const light = pt(.49,.5,-.36);
    stud(k,light,.28,k.paint('glow',still ? C.lilac : C.ice));
  }
  const lamp = k.paint('glow',still ? C.lilac : C.ice);
  for (const [r,h] of crown) {
    rib(k,loop(36,t => k.v(at(p,t,r),h)),.14,C.brass,true);
  }
  if (still) {
    for (let i = 0; i < 12; i++) {
      const a = tau*i/12, V = (x,y,z=0) => k.v(at(p,a,x,z),y);
      rib(k,loop(22,t => V(3.06-2.05*cos(t),19.97-.66*cos(t),.72*sin(t))),.111,bronze,true);
      stud(k,V(3.49,20.07),.28,lamp);
    }
    k.lathe(p,18.64,[[.02,0],[.36,.19],[1.08,.85],[1.51,1.83],[1.56,2.14]],lamp,{n:24});
    k.lustre(p,19.37,4.91,C.lilac,.83);
  } else {
    k.lathe(p,16.96,[[.41,0],[.71,.04],[.81,.38],[.64,.59],[.78,1.46],
      [1.32,2.34],[1.39,2.68],[1.97,3.61],[2.16,3.97]],k.coat(C.copper),{n:24,flute:.102,lobes:12});
    for (const [y,r] of [[17.27,.87],[18.57,.96],[19.62,1.49]]) {
      rib(k,loop(24,t => k.v(at(p,t,r),y)),.12,C.brass,true);
    }
    k.lustre(p,16.98,3.28,C.ice,.41);
  }
}

function moving(k,name,p,a,y,animate,draw) {
  const id = k.part.id+'-'+name;
  k.c.motions.push({id,layer:k.layer,pivot:k.v(p,y),a,animate});
  layer(k,id,draw);
}

// A bead clings to the tip for a moment, then falls freely. The same
// clock sets a ripple going at the instant it reaches the surface.
export function dew(k,p,h,phase) {
  const fall=k.paint('fall',C.ice),d=h-level,flight=Math.sqrt(2*d/9.81);
  const period=flight+1.13+.2*phase;
  const sinceImpact=t=>(t+phase)%period;
  moving(k,'bead-'+phase,p,0,h,(m,time)=>{
    const t=Math.max(0,1+(sinceImpact(time)-period)/flight);
    m.mesh.position.y=-d*t*t;
    m.mesh.visible=t>0;
  },()=>{
    k.lathe(p,h,[[.004,-.21],[.09,-.12],[.112,-.04],[.071,.056],[.006,.25]],fall,{n:8});
  });
  moving(k,'pool-'+phase,p,0,level,(m,time)=>{
    const t=sinceImpact(time)/period,r=.18+1.13*t;
    m.mesh.scale.set(r,1,r);
    m.mesh.position.set(m.centre.x*(1-r),-.08*t**3,m.centre.z*(1-r));
  },()=>{
    for(const r of [.73,1])k.tube(loop(36,t=>k.v(at(p,t,r),level+.019)),.014,fall,{n:4,closed:true});
  });
}

// The thin threads stay transparent when crossed. Individual drops
// accelerate from the mouth of the rose and break into expanding rings.
function drip(k,p) {
  const h = 17.06, fall = k.paint('fall',C.ice), speed = Math.sqrt(9.81/(2*h));
  for (let i = 0; i < 3; i++) {
    const a = tau*i/3;
    const thread = path(15,t => k.v(at(p,a,.24+.16*t,.023*sin(13*t+i)),h*(1-t)));
    k.tube(thread,t => .113-.077*t,fall,{n:6,cap:false});
    moving(k,'drip-'+i,p,0,h,(m,time) => {
      const t = (time*speed+i/3)%1;
      m.mesh.position.y = -h*t*t;
    },() => {
      for (let j = 0; j < 4; j++) {
        const q = at(p,a+j*1.477,.43-.081*j);
        k.lathe(q,h-.12*j,[[.003,-.23],[.058,-.17],[.074,-.07],[.008,.19]],fall,{n:6});
      }
    });
    moving(k,'ripple-'+i,p,0,level,(m,time) => {
      const t = (time*speed+i/3)%1, r = .47 + 3.37*t;
      m.mesh.scale.set(r,1,r);
      m.mesh.position.set(m.centre.x*(1-r),-.17*t**10,m.centre.z*(1-r));
    },() => {
      k.tube(loop(44,t => k.v(at(p,t,1),level+.016)),.009,fall,{n:4,closed:true});
    });
  }
  for (let i = 0; i < 14; i++) {
    const a = i*2.4, r = .3+.25*pick(i);
    const splash = path(5,t => k.v(at(p,a,r+.53*t),level+.35*sin(t*PI)*(.39+pick(a))));
    k.tube(splash,t => .039-.028*t,fall,{n:4,cap:false});
  }
}

// A slice through the buried tree, set flush into the pavement. Each
// successive year of growth pushes the heart a little off-centre.
function heartwood(k,p,r) {
  const edge = (a,d) => {
    const u = 1-d/r, q = at(p,-.51,1.18*u);
    return at(q,a,d*(1+u*(.09*sin(4*a+d*.2)+.061*sin(7*a)+.023*cos(13*a))));
  };
  k.polygon(loop(96,t => k.v(at(p,-t,r),.014)),k.paint('mosaic',0x456055));
  for (let i = 1; i < 20; i++) {
    const d = r*i/20, w = .048+.079*pick(i), brass = i%5===0;
    const band = path(96,t => [d-w,d].map(x => k.v(edge(t*tau,x),.022)));
    k.sheet(band,k.paint(brass ? 'inlay' : 'mosaic',brass ? 0x946943 : i%2 ? 0x42534b : 0x576052));
  }
  for (let i = 0; i < 8; i++) {
    const a = tau*i/8, start = .14+.58*pick(i,2);
    const crack = path(11,t => S.map(s => k.v(
      edge(a+.024*sin(15*t+i)+s*(.001+.008*t),r*(start+(.986-start)*t)),.027)));
    k.sheet(crack,k.paint('inlay',C.copper),{flip:true});
  }
}

export function well(k,p) {
  const roots = k.part.id === 'root-cell', still = k.part.id === 'still-cell';
  const r = roots ? 8.24 : still ? 13.1 : 6.87;
  if (roots) heartwood(k,p,r);
  else {
    // Only the still water is at the same level as the main mirror.
    layer(k,'water',() => k.polygon(loop(96,t => k.v(at(p,-t,r),level)),k.paint(still ? 'still' : 'water',C.pool)));
    canopy(k,p,still);
    if (!still) drip(k,p);
  }
  const rim = k.paint('mosaic',roots ? 0x424741 : 0x455562);
  k.ring(p,r+1.16,1.19,.015,.025,rim);
  for (const [R,w] of [[r+.06,.16],[r+.24,.052],[r+.98,.046],[r+1.22,.11]]) {
    k.ring(p,R,w,.042,.013,C.bronze);
  }
  for (let i = 0; i < 36; i++) {
    const a = tau*i/36, q = at(p,a,r+.591);
    k.box(q,.29,.29,.041,.013,i%3 ? C.copper : C.brass,a+PI/4);
  }
}

// Fine white roots grow in uneven fans from the crooks of the bough.
// Wet moss gathers at each fork and the longer strands have split ends.
function fringe(k,q,h,a,s,seed,bark) {
  const phase = seed*tau, span = 2.25+1.04*seed, rise = .59-1.44*pick(seed,s);
  // Leave room at the bridge for the full swing of a trailing root.
  const width = nearBridge(k,at(q,a,s*span,.57)) ? .44*span : span;
  const arm = t => k.v(at(q,a,s*width*t,.81*t+.35*sin(4*t)),
    h+rise*t+.36*sin(t*PI)+.23*t*sin(9*t+phase));
  k.tube(path(12,arm), t => .28-.24*t,bark,{n:7});
  for (let j = 0; j < 7; j++) {
    const u = (j+.69*pick(seed,j)+.24)/7, [x,y,z] = arm(u), b = phase+2.4*j;
    const end = k.y+1.36+.6*pick(seed,j,1)+(j%3 ? 0 : 2.23*pick(seed,j,2));
    const thickness = .049+.056*pick(j,seed);
    const strand = path(15,t => k.v(at([x,z],b,.16*sin(10*t)+t*.52,.22*t*sin(t*8+b)),y-k.y+(end-y)*t));
    k.tube(strand,t => thickness*(1-.9*t),bark,{n:5,cap:false});
    if (j%2) {
      const [x1,y1,z1] = strand[6];
      const fork = path(7,t => k.v(at([x1,z1],b+1.8,.37*t+.17*sin(4*t),.25*sin(t*PI)),
        y1-k.y+.8*t*(end-y1)));
      k.tube(fork,t => thickness*(.56-.43*t),bark,{n:4,cap:false});
      stud(k,strand.at(-1),.052,k.paint('glow',C.honey,.68),5);
    }
    const moss = k.paint('leaf',j%3 ? 0x557653 : 0x34554c);
    for (let i = 0; i < 13; i++) {
      const base = strand[Math.floor(i/3)], l = .64-.035*i;
      const tip = at([base[0],base[2]],b+i*2.4,l);
      leaflet(k,base,k.v(tip,base[1]-k.y+.26-.74*pick(b,i)),.44*l,moss,.19*l,true);
    }
  }
}

// Each curtain is tethered to its own branch. A passer-by pushes it
// aside and the oscillation decays over the following few seconds.
export function rootCurtain(k,p,a,i) {
  const seed = pick(...p,i), h = 8.43+.63*sin(i), q = at(p,a,-.34,.72);
  const [x,,z] = k.site(q,h);
  const bark = k.paint('bark',i%2 ? C.bark : C.shadow);
  k.tube([k.v(at(p,a,-.6),10),k.v(at(p,a,-.68,.6),h+.84),k.v(q,h)],t => .42-.14*t,bark,{n:7});
  let near = false, struck = false, last = -100;
  k.c.watching.push(({p}) => {
    if (!p) return;
    const d = hypot(p.x-x,p.z-z);
    if (near && d>4.5) {struck=true; near=false;}
    if (d<3.91) near=true;
  });
  moving(k,'curtain-'+i,q,a,h,(m,time) => {
    if (struck) {last=time; struck=false;}
    const elapsed = time-last;
    const sway = .011*sin(time*1.12+i) + .087*sin(3.19*elapsed)*Math.exp(-.53*elapsed);
    m.mesh.quaternion.setFromAxisAngle(m.axis,sway);
    m.mesh.position.copy(m.centre).applyQuaternion(m.mesh.quaternion).negate().add(m.centre);
  },() => {
    for (const s of S) fringe(k,q,h,a,s,pick(seed,s),bark);
  });
}
