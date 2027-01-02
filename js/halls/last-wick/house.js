// The winding house is a long aisle with two short returns, then an
// open dipping court. Cut all the stair mouths before setting any piers.
import { CASTER, T } from '../../gfx.js';
import { closeArea } from '../pack.js';
import { border } from '../ground.js';
import { links } from '../wax.js';
import { roof } from './ways.js';
import { arch, pier, rib, wall, within, tracery } from '../gothic.js';
import { arcade, rail, plinth, returns } from '../waxworks/structure.js';
import { roundHall } from './court.js';

const { abs, min, max, ceil, round, PI, sin, cos, hypot, atan2 }=Math;
const sides=[-1,1];
const walk=Array.from({length:10},(_,i)=>-98.5+9*i);
const passage='rope-gallery';
export const walkLines=walk;

export function elevation(id,e) {
  const [nx,nz]=e.n;
  if(e.L<7.012) return '';
  switch(id) {
    case 'stair-foot': return nz<-.69 ? 'back' : nx>.99 ? 'open':'';
    case 'first-winding': return nz<-.79 ? 'back' : nx<-.99 ? 'open' : '';
    case 'western-winch': return nz<-.95 || nx<-.95 ? 'open':'';
    case 'drying-balcony': return nx<-.8 && e.z<-96 ? 'back' : '';
    case 'rope-yard': return nz<-.99 || nx<-.98 || nx>.99 && e.L>12 ? 'open':'';
    case 'west-winder-hall': return nz<-.68 || nx<-.86 ? 'back':'';
    case 'nave-return-gate': return nz<-.66 || nx<-.97 ? 'open':'';
  }
  return '';
}

// The roof over the middle pair has come down. Keep both shoulders
// and one chain. Each remaining arch still has its two original feet.
function yardWall(c,p,S,e,lines,h,r) {
  const y=p.y;
  for(const u of lines) {
    const [x,z]=e.at(u,1.45);
    pier(S,x,z,{y,h,r,n:8,yaw:e.yaw,tone:.576});
  }
  for(let j=1;j<lines.length;j++) {
    const a=lines[j-1], b=lines[j], u=(a+b)/2;
    const o={u,y,w:b-a-1.622*r,spring:h,v:1.45,orders:3,deep:2.15,t:.33,q:.711,tone:.586};
    if(j===3) {
      arch(S,e,{...o,whole:[.285,.412]});
      const [x,z]=e.at(a,1.45),[X,Z]=e.at(b,1.45);
      links(S,[x,y+h-.12,z],[X,y+h-.132,Z],1.76,.202);
      c.put('hallBlocks',x-.85,z+3.088,e.yaw+.528,.633);
      c.mark('grit',x-1.271,z+3.47,3.42);
      c.mark('dust',X+.613,Z+3.119,3.917);
      c.mark('crack',X+1.763,Z+4.275,4.615);
    } else {
      arch(S,e,o);
      if (j===2 || j===4) {
        const [x,z]=e.at(a,1.45), [X,Z]=e.at(b,1.45);
        links(S,[x,y+h-.12,z],[X,y+h-.174,Z],j===2?.765:1.124,.176);
      }
    }
  }
  rail(c,S,e);
}

// A return carries its load on a moulded shaft. The tail of each stone
// goes back into the return. The weathering sheds water past the face.
function responds(S,e,lines,h,spring) {
  for(const u of lines) {
    const [x,z]=e.at(u,.493);
    const start=spring-.271, reach=h-start;
    const drum=new T.CylinderGeometry(.253,.314,reach,12);
    S.add(drum,[x,e.y+start+reach*.5,z],{tone:.608,size:2.853});
    for(const [b,t,w,d] of [[start,.397,1.143,.946],[start+.328,.261,.882,.782],
        [start+.57,.194,.741,.642],[start+reach*.571,.173,.745,.735],
        [h-1.127,.185,.861,.875],[h-.821,.479,1.112,.929],
        [h-.515,.166,1.349,1.241],[h-.253,.395,1.551,1.334]]) {
      S.block(x,e.y+b,z,w,t,d,e.yaw,t<.27?.692:.491,{b:.04});
    }
    for (const s of sides) {
      const [a,d]=e.at(u+s*.335,.539);
      S.add(new T.CylinderGeometry(.117,.129,reach-.784,9),[a,e.y+start+reach*.5,d],{tone:.544});
    }
  }
  // Face the long blank sides of the end blocks, including their backs.
  for(const t of sides) {
    const a=t*(e.L*.5-.518);
    for (const [b,w,d,len] of [[1.972,1.184,2.64,.309],[spring-.323,1.244,2.596,.182],
         [spring-.122,1.389,2.746,.247],[h-.342,1.529,2.947,.516],[h+.091,1.777,3.175,.368]]) {
      const [x,z]=e.at(a,1.45);
      S.block(x,e.y+b,z,w,len,d,e.yaw,len<.28?.68:.534);
    }
    const [x,z]=e.at(a,2.652);
    S.block(x,e.y+h*.5,z,.996,h,.993,e.yaw,.476);
    S.block(x,e.y+h-.033,z,1.318,.344,1.397,e.yaw,.612);
  }
}

function bay(c,p,S,e,type) {
  const solid=type==='back', yard=p.id==='rope-yard';
  const high=yard ? 6.55:solid ? 5.44:4.84, upper=p.id==='nave-return-gate';
  const n=max(1,round((e.L-2.65)/(yard ? 10.17:8.346)));
  const lines=Array.from({length:n+1},(_,i)=>(i/n-0.5)*(e.L-2.65));
  const r=yard ? 0.843 : 0.706;
  if(yard && e.n[1]<-.99 && e.L>50) return yardWall(c,p,S,e,lines,high,r);
  const top=arcade(S,e,lines,{h:high,r,solid,upper,screen:upper});
  returns(S,e,lines[0],lines.at(-1),top*(upper?2:1),1.45);
  if(!upper && p.id!=='west-winder-hall') responds(S,e,lines,top,high);
  if(p.id==='western-winch') {
    tracery(S,e,{w:lines[1]-lines[0]-1.65*r,y:p.y,spring:high,q:.74,v:1.45,
      tone:.641,bar:.249,shaft:false,gone:e.n[0]<-.91?.2:0,detail:3});
  }
  if (solid) {
    S.along(e,0.779,e.y,0.354,2.09,{tone:0.45});
    S.along(e,0.779,e.y+0.354,0.209,2.16,{tone:0.602});
  } else rail(c,S,e);
}

export function house(c,p,S,X,M) {
  if (p.outline.length>20) return roundHall(c,p,S,X,M);
  for(const e of c.edges(p.id)) {
    border(S,e,{w:p.id==='rope-yard'?1.46:0.96});
    const kind=elevation(p.id,e);
    const aisle=p.id===passage && abs(e.n[1])>0.984;
    if (kind || aisle) {
      plinth(c,S,e,aisle && e.x>-46 && e.n[1]<0 ? 5.95:3.8,p.id);
      c.skirt(S,e,{down:2.75});
      if(kind) bay(c,p,S,e,kind);
      else rail(c,S,e);
    } else {
      c.skirt(S,e);
      rail(c,S,e);
      if(e.L>4.02) for(const [u] of c.modules(e.L,7.83)) {
        const [x,z]=e.at(u,-3.331);
        c.rock(S,x,z,5.147,p.y,c.R(6432)|0,c.R(1.353,2.017));
      }
    }
  }
  if (p.id===passage) aisle(c,p,S);
  if (p.id==='western-winch') {
    // The diagonal stays open between the two surviving windows.
    const anchors=[[-145.45,p.y+9.327,-104.719],[-132.732,p.y+11.076,-117.45]];
    links(S,...anchors,2.162,.248);
  }
  if (p.id==='west-winder-hall') winder(c,p,S);
}

// A closed, double-skinned vault over each pair of transverse ribs.
// The two cross sections may be different lengths and face different ways.
// lift(s,t): how high the shell has to stand at least, s across the span and t
// along it. It makes room for the heads of the side arches.
export function web(S,from,to,depth=.56,light=0,{m=6,lift,tone=.489}={}) {
  const v=[], n=42, across=i=>lift ? .5-.5*cos(PI*i/n) : i/n;
  function point(i,j,u) {
    const a=from(across(i)), b=to(across(i)), t=j/m;
    const p=a.map((q,k)=>q+(b[k]-q)*t);
    p[1]+=0.222+0.421*sin(t*PI);
    if(lift) p[1]=max(p[1],lift(across(i),t));
    p[1]+=u*depth;
    return p;
  }
  const quad=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
  // Open roof lights on the south pitch of the long walk. Close all
  // four reveals, plus the eaves at both ends of every panel.
  const hole=(i,j)=>lift ? across(i)>.07 && across(i+1)<light/n && j>=2 && j<m-2 : i>=1 && i<light && j>=1 && j<m-1;
  const side=(i,j,a,b)=>quad(point(a,b,0),point(i,j,0),point(i,j,1),point(a,b,1));
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
    if(hole(i,j)) continue;
    quad(point(i,j,0),point(i+1,j,0),point(i+1,j+1,0),point(i,j+1,0));
    quad(point(i,j,1),point(i,j+1,1),point(i+1,j+1,1),point(i+1,j,1));
    if(!j || hole(i,j-1)) side(i,j,i+1,j);
    if(i===n-1 || hole(i+1,j)) side(i+1,j,i+1,j+1);
    if(j===m-1 || hole(i,j+1)) side(i+1,j+1,i,j+1);
    if(!i || hole(i-1,j)) side(i,j+1,i,j);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.computeVertexNormals();
  S.part('web',()=>S.add(g,[0,0,0],{tone,size:lift?3.4:6.275,jit:0}));
}

export function cutaway(c,id,inside) {
  closeArea(c,id);
  c.watching.push(({cam})=>{
    const layer=inside(cam.position)?CASTER:0;
    for(const mesh of c.made[id]) mesh.layers.set(layer);
  });
}

// The slight kink in the north shore is carried out to a single wall
// line. Across from it a bay is centred exactly over the hidden door.
function aisle(c,p,S) {
  const h=10.31, south=8.054;
  // The store bridge looks back into this ashlar wall. Run the plinth
  // along the actual shore, returning at the gap for the hidden stair.
  for(const e of c.edges(p.id)) {
    if(e.n[1]<.99) continue;
    for(const [h,d,n] of [[.366,.432,.608],[.561,.223,.411],[4.193,.415,.466],[4.846,.486,.549]]) {
      S.along(e,3.894,p.y-h,d,.673,{tone:n,piece:1.832});
    }
    for(let j=0;j<4;j++) {
      const k=Math.ceil(e.L/2.362), w=e.L/k;
      for(let i=0;i<=k;i++) {
        const a=Math.max(0,i-(j%2)*.5), b=Math.min(k,i+1-(j%2)*.5);
        if(a>=b) continue;
        const [x,z]=e.at(((a+b)/2-k*.5)*w,3.884);
        S.block(x,p.y-.944-j*.793,z,(b-a)*w-.019,.784,.452,e.yaw,j%2?.493:.438,{face:-1,jit:.176});
      }
    }
  }
  for(const [i,x] of walk.entries()) {
    for(const [dy,k,w] of [[.754,1.525,2.698],[2.448,1.965,2.289],[3.608,.424,2.563],[4.815,2.121,2.194],[6.611,1.612,1.931]]) {
      S.block(x,p.y-dy,-12.143,w,k,1.867,0,dy===3.608?.573:.461);
    }
    c.rock(S,x,-13.471,4.529,p.y-5.462,190+i*4,1.729);
  }
  for(const s of sides) {
    const e=c.edge([walk[0],s>0?-16:-46.538],[walk.at(-1),s>0?-16:-46.538],[0,-s]);
    const lines=walk.map(x=>(x-e.x)*e.t[0]).sort((a,b)=>a-b);
    arcade(S,e,lines,{h:s>0?south:h,r:1.044,tone:1.624});
  }
  const name='walking vault', deck=c.area(name).S;
  const peak=p.y+24.86;
  const ribs=walk.map(x=>rib(deck,[x,p.y+south,-14.55],[x,p.y+h,-47.988],
    {peak,w:1.089,d:1.172,q:0.607,n:42,tone:[1.8,1.5,1.24]}));
  // The heads of the side arches cut into the barrel. A groin follows each
  // cut from capital to capital, and a lighter rib crosses between them.
  const span=7.5, R=span*.74;
  const head=u=>Math.sqrt(max(0,R*R-(abs(u)-span/2+R)**2));
  const lift=(s,t)=>{const u=(t-.5)*9;return abs(u)<span/2 ? p.y+(s<.5?south:h)+.2+head(u) : -1e3;};
  for(let i=1;i<ribs.length;i++) {
    const a=ribs[i-1], b=ribs[i];
    web(deck,a,b,.56,i%2?9:6,{m:12,lift,tone:[1.5,1.34,1.2]});
    const on=(s,t)=>a(s).map((q,k)=>q+(b(s)[k]-q)*t+(k===1?.222+.421*sin(t*PI):0));
    const line=(P,w,d,tone)=>deck.part('rib',()=>P.slice(1).forEach((q,k)=>{
      const o=P[k], l=hypot(...q.map((e,j)=>e-o[j]));
      deck.block(...q.map((e,j)=>(e+o[j])/2),w,d,l+.05,atan2(q[0]-o[0],q[2]-o[2]),tone,
        {pitch:-Math.asin((q[1]-o[1])/l),b:.05});
    }));
    const ends=sides.map(side=>{
      const cut=t=>{let lo=0,hi=.3;for(let k=0;k<22;k++){const g=(lo+hi)/2;if(on(side<0?g:1-g,t)[1]<lift(side<0?0:1,t)) lo=g;else hi=g;}return side<0?lo:1-lo;};
      const t0=.5-span/18+.006;
      line(Array.from({length:13},(_,k)=>{const t=t0+(1-2*t0)*k/12;return on(cut(t),t);}),.42,.46,[1.8,1.5,1.24]);
      return cut(.5);
    });
    line(Array.from({length:19},(_,k)=>on(ends[0]+(ends[1]-ends[0])*k/18,.5)),.46,.42,[1.7,1.42,1.18]);
    deck.block(walk[i]-4.5,peak,-31.269,9.074,1.12,0.82,0,0.56);
  }
  cutaway(c,name,o=>o.y>p.y+11 && o.z<-6 && o.z>-54 && o.x>-119 && o.x<-8);
}

function winder(c,p,S) {
  const id='winder vault', deck=c.area(id).S;
  const h=11.201, peak=p.y+21.75;
  // A longitudinal arcade carries the two long edges of the vault.
  // Its lower band sits on the same six shafts as the transverse ribs.
  for(const z of [-201.2,-228.198]) {
    const e=c.edge([-111,z],[-85,z],[0,z<-215?1:-1]);
    for(const x of [-111,-98,-85]) {
      S.part('pier',()=>{
        S.block(x,p.y+4.763,z,3.122,.481,2.948,0,.52);
        S.block(x,p.y+4.403,z,2.787,.292,2.736,0,.646);
      });
    }
    for(const u of [-6.5,6.5]) {
      const w=10.894, spring=5.008, q=.536;
      arch(S,e,{u,y:p.y,w,spring,q,t:.321,deep:2.159,orders:3});
      const opening=within(w,p.y+spring,q,.292);
      wall(S,e,{from:u-6.5,to:u+6.5,y:p.y+spring,top:p.y+h,w:1.4,h:.754,d:1.864,
        hole:(t,Y)=>opening(t-u,Y),tone:.454});
    }
    for(const [t,w,d] of [[-.413,.212,2.224],[0,.648,2.624],[.432,.379,3.012]]) {
      S.block(-98,p.y+h+t,z,28.13,w,d,0,.541);
    }
  }
  let prev;
  const above=o=>o.y>p.y+10.1 && abs(o.z-p.z)<23 && abs(o.x-p.x)<24;
  for (const x of [-111,-98,-85]) {
    const a=[x,p.y+h,-201.2], b=[x,p.y+h,-228.198];
    for(const [u,,v] of [a,b]) pier(S,u,v,{y:p.y,h,r:1.079,n:8});
    const f=rib(deck,a,b,{peak,q:0.563,w:1.077,d:1.131,n:34});
    // Slates on battens, a raised coping over every transverse rib, and a
    // crested ridge: the yard looks across at this roof from the south.
    rib(deck,a,b,{peak:peak+1.02,q:.563,w:1.18,d:1.74,n:34,tone:.6});
    rib(deck,a,b,{peak:peak+1.94,q:.563,w:1.5,d:.3,n:34,tone:.72});
    deck.part('finial',()=>{
      deck.block(x,peak+2.05,-214.7,1.35,1.5,1.35,0,.62,{b:.06});
      deck.block(x,peak+2.9,-214.7,1.7,.3,1.7,0,.74,{b:.05});
      deck.add(new T.CylinderGeometry(.07,.86,2.7,4),[x,peak+4.35,-214.7],{r:[0,PI/4,0],tone:.6});
    });
    if(prev) {
      web(deck,prev,f);
      // A mesh of its own for each bay, small enough to keep every slate from afar
      const slates='winder slates '+x, tiles=c.area(slates).S;
      roof({block:(u,v,w,a,b,d,yaw,tone,o={})=>tiles.part('slate',()=>
        tiles.add(new T.BoxGeometry(a,b,d),[u,v,w],{r:[0,yaw,o.roll??0],tone,jit:o.jit}))},{d:[1,0]},f,13,p.y+h+.5,.52);
      cutaway(c,slates,above);
      for(let k=0;k<12;k++) deck.block(x-13+(k+.5)*13/12,peak+1.66+(k%2)*.16,-214.7,1.06,.62+(k%2)*.32,.56,0,.62,{b:.06});
    }
    prev=f;
  }
  cutaway(c,id,above);
}
