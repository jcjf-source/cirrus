// Working gear shared by the four western landings. Local +Z is the
// front of a fixture. Cylinders and eyes in elevation run along that axis.
import {at, angle, box2, len, lerp, polar, rad} from '../cathedral/blocks.js';
import { made } from './made/made.js';
import {S} from './kit.js';

export const wheel=made('wheel',(k,p,a,y,r,depth,col,n=16)=>{
  k.section(p,a,Array.from({length:n},(_,j)=>{
    const t=j*2*Math.PI/n;
    return [r*Math.cos(t),y+r*Math.sin(t)];
  }),depth,col);
});

// Vertical annulus. The holes in the cast eyes and between spokes
// remain open in silhouette, even at the back of the assembly.
export const eye=made('eye',(k,p,a,y,r,band,depth,col,n=16,start=0,end=360)=>{
  const pt=(j,w)=>{
    const t=rad(start+(end-start)*j/n);
    return [w*Math.cos(t),y+w*Math.sin(t)];
  };
  for(let j=0;j<n;j++)
    k.section(p,a,[pt(j,r-band),pt(j,r),pt(j+1,r),pt(j+1,r-band)],depth,col);
});

// A blade turns up at each end of the curved crown. Each wedge has
// its own narrow worn cutting edge, visible even on the back of the iron.
export const flukes=made('flukes',(k,p,a,w,h,base=.29)=>{
  for(const sign of [-1,1]){
    const outline=[[0,.13,.12],[.29,.13,.099],[.57,.205,.083],[.82,.41,.067],[.91,.68,.048]];
    const point=(j,t)=>{
      const [u,y,r]=outline[j];
      return [u*w*sign,base+(y+r*t)*h];
    };
    for(let j=0;j<4;j++){
      k.section(p,a,[point(j,-1),point(j+1,-1),point(j+1,1),point(j,1)],.72,S.iron);
      k.section(p,a,[point(j,.61),point(j+1,.61),point(j+1,1.03),point(j,1.03)],.78,S.rust);
    }
    const blade=(P,d,col)=>k.section(p,a,P.map(([u,y])=>[u*w*sign,base+y*h]),d,col);
    blade([[.69,.55],[1,.69],[.92,.91],[.84,1]],.85,S.iron);
    blade([[.69,.55],[.78,.59],[.84,1]],.9,S.rust);
  }
});

export const cask=made('cask',(k,p,s=1,inRow=false)=>{
  const hoop=(r,y,h,col,R=r)=>k.drum(p,r*s,y*s,h*s,col,10,R*s);
  hoop(.54,0,.71,S.oak,.64);
  hoop(.64,.71,.71,S.oak,.54);
  hoop(.52,1.42,.025,S.timber);
  for(const [r,y] of [[.58,.06],[.64,.46],[.64,.9],[.58,1.3]]) hoop(r,y,.09,S.iron);
  if(!inRow) k.stop(box2(p,1.28*s,1.28*s));
});

// Loose turns are flat enough to step over. A short whipping holds
// the bundle, and a free end trails from the outside turn.
export const coil=made('coil',(k,p,a,s=1)=>{
  for(let j=0;j<4;j++)
    k.ring(p,(.6+j*.17)*s,.157*s,.006,.115*s,j%2?S.oak:S.timber,0,360,14);
  k.box(at(p,a,.78*s),.8*s,.17*s,.1,.07*s,S.tar,a);
  k.bar(at(p,a,-1*s,.12*s),at(p,a,-.92*s,-1.76*s),.135*s,.012,.09*s,S.timber);
});

// The links here are the same 3.2 × 1.55 m as those hung between
// piers. Below the salt the upright links are driven in deeper. Every
// second link lies flat, with its rim peeking out of the salt crust.
export const buriedChain=made('buriedChain',(k,p,q)=>{
  const a=angle(p,q), n=Math.max(1,Math.round(len(p,q)/2.43));
  for(let i=0;i<n;i++){
    const c=lerp(p,q,(i+.5)/n),col=i%5===2?S.rust:S.iron;
    const rise=.046*Math.sin(i*2.4),up=i%2;
    const pt=(j,inside)=>{
      const t=Math.PI*j/6,u=(1.6-.31*inside)*Math.cos(t),v=(.775-.33*inside)*Math.sin(t);
      return up?[u,v-.52+rise]:at(c,a,u,v);
    };
    for(let j=0;j<(up?6:12);j++) {
      const face=[pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1)];
      if(up) k.section(c,a,face,.29,col);
      else k.slab(face,-.2,.271+rise,col);
    }
  }
});

// Last short tongues of boarding, laid over the stone by the landing.
// Direction is along the long edges of each plank.
export const boards=made('boards',(k,p,a,w,d,n,joined=false)=>{
  for(let j=0;j<n;j++){
    const cut=joined?0:[.17,.7,0,.39,.08][j%5];
    const col=[S.oak,S.timber,S.oak,S.timber,S.timber,S.oak][j%6];
    k.box(at(p,a,-cut/2,(j-(n-1)/2)*d/n),w-cut,d/n-.036,.003,.022+(j%3)*.002,col,a);
  }
});

// Low windlass. The tension bars sit in a pair of A-frames and
// the working end has a banded ratchet wheel.
export const windlass=made('windlass',(k,p,a,s=1,y=0)=>{
  const q=(u,v=0)=>at(p,a,u*s,v*s), t=a+rad(90);
  const disk=(u,r,d,col)=>wheel(k,q(u),t,y+1.36*s,r*s,d*s,col);
  for(const sign of [-1,1]) {
    const u=sign*1.58;
    k.box(q(u),.66*s,2.7*s,y,.25*s,S.tar,a);
    for(const v of [-1,1])
      k.rake(q(u,1.09*v),q(u),.36*s,y+.17*s,y+1.32*s,.42*s,S.oak);
    k.box(q(u),.52*s,.8*s,y+1.35*s,.36*s,S.iron,a);
    disk(1.26*sign,.82,.18,S.tar);
    disk(1.18*sign,.85,.085,S.iron);
    disk(2*sign,.26,.27,S.brass);
  }
  k.box(p,4*s,.32*s,y+1.2*s,.32*s,S.iron,a);
  disk(0,.43,2.41,S.oak);
  for(let i=0;i<10;i++) disk((i-4.5)*.22,.62+(i%3)*.015,.197,S.timber);
  eye(k,q(1.95),t,y+1.36*s,.77*s,.13*s,.16*s,S.rust);
  for(let i=0;i<4;i++){
    const d=i*Math.PI/2;
    k.rake(q(1.95),q(1.95,Math.sin(d+.27)*.71),.11*s,y+1.3*s,y+(1.3+.71*Math.cos(d+.27))*s,.13*s,S.iron);
  }
  if(!y) k.stop(box2(p,4.2*s,2.7*s,a));
});

// Mooring lights have a separate waterline footprint, so the hull
// remains half submerged when the ocean datum changes.
export const floatLight=made('floatLight',(k,p,s=1)=>{
  const y=k.c.water-k.y;
  k.fit?.decks.push({y:k.c.water,P:box2(p,1.4*s,1.4*s)});
  const part=(r,h,d,col,R=r)=>k.drum(p,r*s,y+h*s,d*s,col,10,R*s);
  part(.69,-.32,.57,S.tar,.89);
  part(.91,.2,.15,S.rust);
  part(.74,.34,.24,S.iron,.49);
  part(.33,.57,1.04,S.amber,.26);
  for(let j=0;j<5;j++){
    const u=polar(p,.44*s,72*j);
    k.drum(u,.046*s,y+.5*s,1.11*s,S.tar,5);
  }
  part(.5,1.59,.12,S.brass);
  part(.47,1.71,.31,S.iron,.12);
  eye(k,p,rad(33),y+2.12*s,.18*s,.067*s,.075*s,S.rust,10);
});

// A run of the futtocks of a wreck. The lower timber sweeps out
// from the keel. The broken tops turn back towards the old deck.
export const ribs=made('ribs',(k,p,a,heights,pitch=3.65)=>{
  const t=a+rad(90);
  for(const [i,h] of heights.entries()){
    const q=at(p,a,i*pitch), s=Math.min(1.25,h/8.5);
    const profile=[[0,0,.68],[1.43,.23,.6],[1.98,.51,.5],[1.8,.76,.4],[.95,.94,.28],[.22,1,.05]];
    const edge=(j,side)=>{
      const [u,y,w]=profile[j];
      return [(u+w*side)*s,y*h];
    };
    k.box(q,1.27*s,1.48*s,0,.46*s,S.tar,a);
    if(k.layer!=='surrounds') k.stop(box2(at(q,a,0,.87*s),1.3*s,3.25*s,a));
    for(let j=0;j<profile.length-1;j++) {
      const poly=[edge(j,-1),edge(j,1),edge(j+1,1),edge(j+1,-1)];
      k.section(q,t,poly,(1-.075*j)*s,S.tar);
      // Narrow sapwood face on the inner curve.
      k.section(q,t,[edge(j,-1.05),edge(j,-.85),edge(j+1,-.85),edge(j+1,-1.05)],(1-.075*j)*s,S.timber);
    }
    // Through-bolts hold the lower knee together beneath the strake.
    const knee=at(q,a,0,1.43*s);
    k.rake(q,knee,.5*s,.04,.23*h,.3*s,S.tar);
    k.rake(knee,at(q,a,0,1.92*s),.48*s,.23*h,.44*h,.27*s,S.tar);
    if(!i) continue;
    k.box(at(q,a,-pitch/2),pitch+.13,.67,0,.38,S.oak,a);
    if(Math.min(h,heights[i-1])>6.3) {
      const before=at(p,a,(i-1)*pitch,1.9*Math.min(1.25,heights[i-1]/8.5));
      k.section(at(q,a,0,1.92*s),a,[[-.44,.37*h],[.44,.37*h],[.44,.5*h],[-.44,.5*h]],.52,S.iron);
      // A surviving strake follows the varying spring of the frames.
      const end=at(q,a,0,1.9*s), rise=heights[i-1]*.44;
      k.rake(before,end,.76,rise-.15,h*.44-.15,.3,S.oak);
    }
  }
});
