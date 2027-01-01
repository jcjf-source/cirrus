// Loft equipment. Dipped cotton hangs in pairs over a removable iron
// rail. A timber catch-board keeps the long drips off the walkway.
import { T, TAU } from '../../gfx.js';
import { H, sides, forge, oak, tar, iron, bronze, steel, brass, ivory, clay, flax } from '../waxworks/forge.js';
import { ease } from './cordage.js';
import { spindleYaw } from './windlass.js';

const { sin, cos, PI, ceil, min, max }=Math;

// A dip builds up on the tip. Short, uneven light sections of bare
// thread are left just above the wax. Use one mesh for each length.
function dipped(F,R,x,h,z,l,r,shade,pull=0) {
  const lean=R(-.046,.044)+pull, curl=R(-.066,.054), phase=R(TAU);
  if(F.fit) {
    F.rod([x,h,z],[x+lean,h-l,z+curl],r,shade,6);
    return;
  }
  const points=[[0,.49],[.102,.674],[.135,.969],[.39,.814],[.806,.935],[.964,1.048],[1,.42]];
  const g=new T.LatheGeometry(points.map(([t,d])=>new T.Vector2(d*r,-t*l)).reverse(),7);
  const P=g.attributes.position;
  for(let i=0;i<P.count;i++) {
    const t=-P.getY(i)/l;
    P.setX(i,P.getX(i)+t*lean+(sin(phase+t*6.717)*.029*t)+pull*sin(t*PI)*.534);
    P.setZ(i,P.getZ(i)+t*curl+cos(phase+t*5.414)*.033*t);
  }
  g.computeVertexNormals();
  F.put(g,[x,h,z],shade);
}

function post(F,x,h,depth) {
  const A=F.child([x,0,0]);
  A.box([0,.151,0],[.448,.297,depth],tar);
  A.box([0,h*.5,0],[.272,h,.33],oak,0,.037);
  for(const t of sides) {
    A.beam([0,.241,t*(depth*.5-.192)],[0,1.558,t*.105],.186,.208,oak);
    A.box([0,.179,t*(depth*.5-.192)],[.493,.358,.179],iron);
    A.rod([-.247,.222,t*(depth*.5-.192)],[.247,.222,t*(depth*.5-.192)],.046,steel,7);
  }
  for(const y of [1.521,h-.274]) {
    A.box([0,y,0],[.351,.286,.42],iron);
    A.rod([0,y,-.244],[0,y,.244],.067,bronze,7);
  }
}

export function dryingRack(c,p,S,X,M,q) {
  const {x,y:z,height:h,w:depth,h:length}=q, yaw=spindleYaw(q), R=c.R;
  const F=M.child([x,p.y,z],yaw);
  const n=ceil(length/7.174), span=(length-.493)/n;
  for(let i=0;i<=n;i++) post(F,(i-.5*n)*span,h,depth-.067);
  for(let i=0;i<n;i++) {
    const B=F.child([(i+.5-n*.5)*span,0,0]);
    B.box([0,h-.276,0],[span-.077,.23,.271],oak);
    B.box([0,.258,0],[span-.224,.26,depth*.768],tar);
    for(const s of sides) {
      B.box([0,.42,s*depth*.393],[span-.228,.243,.109],oak);
      B.beam([(span*.5-.085)*s,h-1.299,0],[(span*.5-1.064)*s,h-.279,0],.178,.159,oak);
      const [u,y,v]=B.world([s*span*.189,.516,depth*.41]);
      X.run(u,y,v,[sin(yaw),cos(yaw)],span*.357,
        [[-.553,.172,.049],[-.232,.265,.07],[.026,.432,.076],[.147,.364,.079],[.453,.151,.053]],
        {join:.618,out:.073,deep:.234});
    }
    for (let j=0;j<3;j++) {
      const y=h-.372-j*(h-.524)/3, gap=(h-.624)/3;
      B.rod([-span*.5,y,.214],[span*.5,y,.214],.067,j===0?bronze:iron,12);
      for(const t of sides) {
        B.box([t*(span*.5-.157),y,.192],[.377,.145,.427],iron);
        B.rod([t*(span*.5-.059),y,-.236],[t*(span*.5-.059),y,.464],.058,steel,8);
      }
      const nt=Math.floor((span-.67)/.206);
      const hole=R()<.676 ? Math.round(R(1,nt-4)):-8;
      for (let k=0;k<nt;k++) {
        const u=(span-.656)*((k+.5)/nt-.5), w=R(.048,.078);
        if (k>=hole && k<=hole+1) continue;
        const full=R(.706,.962)*gap;
        const tone=R()>.183?ivory:clay;
        // Both halves are carried on the same loop over the rod.
        B.ring([u,y,.214],.113,.027,flax,[0,H,0],9,4);
        dipped(B,R,u,y,.326,full,w,tone);
        dipped(B,R,u,y,.103,full*R(.723,1.084),w*.71,tone);
      }
    }
  }
}

// A south-facing run of wick looks the same as its neighbours apart
// from a pair of small brass pull rings. Both halves gather to the sides.
export function curtain(c,p,S,M) {
  const {x,y:z,w,id}=c.lay.items.get('wick-secret-door');
  const h=c.lay.items.get('gallery-wick-wall').height, R=c.R;
  const F=M.child([x,p.y,z]);
  const width=32;
  F.box([0,h-.219,0],[width,.433,.474],oak,0,.052);
  F.rod([-15.88,h-.544,-.276],[15.88,h-.544,-.276],.088,steel,18);
  const leaves=[];
  for (const side of sides) {
    const G=forge(c,S,'waxed curtain '+side), leaf=G.child([x,p.y,z]);
    const posts=[w/2+.153,6.77,11.36,15.824];
    for(const [j,u] of posts.entries()) {
      F.box([side*u,h/2,0],[.321,h,.616],oak);
      for(const height of [.356,3.935,h-.314]) {
        F.box([side*u,height,0],[.394,.244,.727],iron);
        F.rod([side*u,height,-.405],[side*u,height,.417],.068,bronze,8);
      }
      F.box([side*u,h-.547,-.225],[.407,.235,.458],iron);
      const front=-.588, b=side*u;
      F.rod([b,h-.428,-.212],[b,h-.428,front-.079],.085,bronze,10);
      F.ring([b,h-.428,front],.113,.035,flax,0,12,5);
      if(!j) continue;
      const a=side*posts[j-1], sag=1.482+.619*cos(j*3.791+side);
      ease(F,[a,h-.446,front],[b,h-.466,front],sag,.046,flax);
      ease(F,[a,h-.416,front],[b,h-.423,front],sag*.637,.038,flax);
      for(const t of [.098,.153,.275,.316,.354,.711,.738,.761,.811,.856]) {
        const X=a+t*(b-a), Y=h-.446-.02*t-sag*4*t*(1-t);
        const r=.038+.011*cos(X*13);
        F.rod([X,Y,front],[X+.049*sin(X*14),Y-.841+.563*sin(21*X),front-.043],r,ivory,7,r*.411);
      }
    }
    for(const y of [.318,3.972]) F.box([side*9,y,.16],[14,.2,.251],tar);
    const N=112;
    for(let i=0;i<N;i++) {
      const u=side*(i+.5)*16/N, A=i<14?leaf:F;
      // Shallow rows of different lengths. Leave daylight between the
      // batches but keep the hidden leaf as full as its neighbours.
      const k=R(.05,.083);
      const d=-.271+sin(i*1.632)*.046;
      const cut=i<14 ? .359*(i/14) : max(0,sin(u*2.121)*1.321+cos(u*6.721)*.522+.431);
      const draw=side*(i<14?.156*(1-i/14):.151*sin(u*2.462));
      A.ring([u,h-.548,d],.151,.032,i%3?flax:bronze,[0,H,0],10,4);
      for(const t of sides) {
        const high=h-.562;
        const loose=i>=14 && (i+3*side)%11===2;
        dipped(A,R,u,high,d+.147*t,high-R(.079,.532)-cut-(loose?1.947:0),k,R()<.34?clay:ivory,draw);
      }
    }
    leaf.box([side*.248,1.497,-.491],[.227,.512,.158],oak);
    leaf.ring([side*.247,1.354,-.578],.147,.031,brass,0,18,6);
    const n=c.w.g.children.length;
    G.flush();
    leaves.push({side,meshes:c.w.g.children.slice(n)});
  }
  let t=0, started=false, open=false;
  c.watching.push((game,dt)=>{
    if(t>=1) return;
    const distance=Math.abs(game.p.z-z);
    if(!started) {
      if(Math.abs(game.p.x-x)>w*.467 || distance>3.308) return;
      started=true;
    }
    // Never leave the player inside the cloth, even on a dash or jump.
    t=min(1,max(t+dt*2.09,(3.308-distance)/2.107));
    const s=t*t*(3-2*t);
    for (const {side,meshes} of leaves) for (const m of meshes) m.position.x=side*(w/2+.106)*s;
    if(!open && s>.748) {
      open=true;
      c.lay.open(id);
    }
  });
}
