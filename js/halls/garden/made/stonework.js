// The long walks follow the two edges of their own drawings. Brass
// runs down to a drain in the wet garden and marks the graduation of
// each lens on the roof. Cuts in the stone are level with the flags.
import { at, angle, len, lerp, polar, rad } from '../../hours/kit.js';
import { C, S, origin } from '../flora.js';
import { pick } from '../../sea/made/bench.js';
import { path } from './metalwork.js';

const {PI,sin,ceil,round,min,max}=Math;
const gold=0xcc9959,silver=0xb2b4c1,umber=0x624a38,slate=0x495764,amber=0xc89760;
const shell=0xd5c6a8,pewter=0x948aa7;
const brass=k=>k.paint('inlay',gold);
const stone=(k,c,tone=1)=>k.paint('mosaic',c,tone);

// Add a band by offsetting the path in its tangent frame. Lay the
// joints with a fixed width even where the two walks flare apart.
function stripe(k,P,d,w,coat,y=.008) {
  const rows=P.map((p,i)=>{
    const a=angle(P[max(0,i-1)],P[min(i+1,P.length-1)]);
    return [d+w/2,d-w/2].map(v=>k.v(at(p,a,0,v),y));
  });
  k.sheet(rows,coat,{along:true});
}

function grate(k,p,a,length,w) {
  k.box(p,length,w,.009,.003,stone(k,0x323c3b),a);
  const n=ceil(length/.264);
  for(let j=0;j<n;j++){
    const q=at(p,a,length*((j+.5)/n-.5));
    k.box(q,.114,w,.012,.006,k.paint('inlay',0xa78556),a);
  }
  for(const s of S)k.box(at(p,a,0,s*w*.5),length+.14,.106,.011,.01,brass(k),a);
}

function route(k,id) {
  const P=k.part.outline,n=P.length/2-1;
  const sun=id==='sun-walk',wet=id==='wet-walk',upper=id==='upper-lens';
  const span=(j,u)=>lerp(P[j],P[P.length-1-j],u);
  const across=(j,u)=>{
    if(j===0)return lerp(span(0,u),span(1,u),.12);
    if(j===n)return lerp(span(n,u),span(n-1,u),.12);
    return span(j,u);
  };
  const run=v=>path(n,t=>across(round(t*n),v));
  const ink=brass(k);
  for(const s of S){
    const warm=sun?s<0:upper;
    const c=warm?umber:slate;
    const pale=warm?amber:pewter;
    const atSide=(j,x)=>across(j,.5+s*x);
    const side=run(.5+s*.298);
    const exterior=run(.5+s*.343);
    stripe(k,exterior,0,1.72,stone(k,c));
    stripe(k,side,0,.134,ink,.013);
    for(const d of S)stripe(k,exterior,d*.78,.093,k.paint('inlay',warm?gold:silver),.014);
    for(let j=0;j<n;j++){
      const p=exterior[j],q=exterior[j+1],a=angle(p,q);
      if(wet){
        // Paired drains, close to the two ranks of lily troughs.
        grate(k,lerp(p,q,.5),a,min(len(p,q)*.76,5.44),1.14);
        continue;
      }
      const m=ceil(len(p,q)/(sun?2.44:1.56));
      for(let i=0;i<m;i++){
        const x=lerp(p,q,(i+.5)/m);
        const w=len(p,q)/m-.092;
        if(sun) {
          k.box(x,w,1.31,.01,.002,stone(k,pale,.88+.19*pick(j,i)),a);
          k.box(x,.65,.65,.012,.003,stone(k,shell),a+PI*.25);
        } else {
          k.box(x,i%4?.086:.146,i%4?.64:1.22,.01,.007,ink,a);
          if(i%4===0)k.box(lerp(x,lerp(side[j],side[j+1],(i+.5)/m),.67),.391,.391,
            .012,.006,stone(k,pale),a+PI*.25);
        }
      }
      if(sun){
        // Every slab has one warm half and one cool half, separated by
        // a thin seam along the high point of the walk.
        const m=ceil(len(p,q)/2.7);
        for(let i=0;i<m;i++){
          const v=t=>[.011,.279].map(u=>k.v(lerp(atSide(j,u),atSide(j+1,u),t),.005));
          k.sheet([v((i+.017)/m),v((i+.983)/m)],stone(k,warm?0xd8bd8d:0xc6c3ce,
            .82+.154*pick(i,j,s)),{flip:s>0,along:true});
        }
      }
    }
  }
  if(sun) {
    stripe(k,run(.5),0,.66,stone(k,0x736353));
    stripe(k,run(.5),0,.137,ink,.012);
  }
}

function heating(k,p) {
  for(const s of S){
    // Cross-coils in the joints of the central aisle, one in every
    // second bay. Little inspection lids close off each run of slots.
    const line=z=>at(p,0,8.29*s,z),P=[line(-101.85),line(101.85)];
    stripe(k,P,0,1.73,stone(k,0x605745));
    for(const b of S)stripe(k,P,b*.799,.089,brass(k),.018);
    for(let j=-8;j<8;j++) {
      const q=line(j*12+6);
      if(j%2===0)grate(k,q,PI/2,8.75,1.16);
      else for(let i=-2;i<=2;i++){
        const v=at(q,0,0,i*1.94);
        k.box(v,1.28,1.86,.009,.004,stone(k,0xac9062,.84+.19*pick(i,j)));
        for(const d of S)k.box(at(v,0,.389*d,.69*d),.109,.109,.012,.004,brass(k),.785);
      }
    }
  }
}

// Root casts in the lime, branching away from the walls of two
// roundels. In the upper house the trunk is in the opposite corner.
function rootCast(k,p,s) {
  const q=at(p,0,s*(s<0?17:16),s<0?12:-16),a=s<0?0:PI;
  for(const t of [-1.78,-.93,-.33,.28,1.06]){
    const L=t<-.5?14.47:8.17;
    const line=u=>at(q,a+t,L*u,1.06*sin(6*u));
    const rows=path(24,u=>[-1,1].map(v=>k.v(at(line(u),a+t,0,v*(.43-.41*u)),.005)));
    k.sheet(rows,stone(k,0xe1d8c4),{flip:true});
    const branch=path(8,u=>at(line(.29+u*.37),a+t,0,2.8*u*u));
    stripe(k,branch,0,.164,stone(k,0xbba88b),.009);
    stripe(k,path(24,line),0,.064,stone(k,0x917c67),.016);
  }
}

// Scale on the mirror's turntable. Larger cuts coincide with the
// brass shoes which originally held the mirrors during calibration.
function divisions(k,p,r,n,turn=0) {
  const b=brass(k);
  k.ring(p,r,1.47,.005,.005,stone(k,0x544c4b),0,360,100);
  for(const R of [r,r-1.32])k.ring(p,R,.126,.01,.005,b,0,360,112);
  for(let j=0;j<n;j++){
    const t=turn+j*360/n,h=j%6?.394:1.179;
    k.box(polar(p,r-.159-.5*h,t),j%6?.073:.152,h,.011,.006,b,rad(t));
    if(j%6===3)k.box(polar(p,r-1,t),.34,.34,.011,.006,stone(k,0xe7d8be),rad(t)+PI/4);
  }
}

function twins(k,p,r,a,closed) {
  for(const s of S) {
    const q=at(p,a,r*s*.77);
    const t=s<0?0:180, y=s<0?0:.002;
    const shade=stone(k,s<0?0xb48250:0x888099);
    k.ring(q,r,r*.203,y+.003,.006,shade,0,360,72);
    k.ring(q,r+.14,.18,y+.009,.005,stone(k,s<0?umber:slate),0,360,72);
    k.ring(q,r*.86,.072,y+.009,.006,brass(k),0,360,72);
    if(!closed)continue;
    k.ring(q,r*.626,.114,.003,.005,stone(k,s<0?umber:slate),0,360,60);
    k.ring(q,r*.69,.09,.009,.004,brass(k),t+124,t+370,48);
    for(let j=1;j<15;j++) {
      const f=t+j*12.3+179;
      k.box(polar(q,r*.504,f),.072,.53,.008,.006,shade,rad(f));
    }
  }
}

function reunion(k,p) {
  // Stone routes from the two halves of the garden join under the
  // lamps. The cut across each long paver is angled like the brass.
  for(const s of S){
    const L=u=>at(p,0,-19+36*u,s*(12-8*u));
    const a=angle(L(0),L(1));
    for(let j=0;j<16;j++){
      const q=L((j+.5)/16),tone=.83+.19*pick(j,s);
      k.box(q,2.247,6.69,.001,.005,stone(k,s<0?0xd3a970:0x9b96b4,tone),a);
      for(const v of S)k.box(at(q,a,0,2.38*v),.44,.44,.006,.004,stone(k,shell),a+PI/4);
    }
    for(const d of S){
      stripe(k,[L(0),L(1)],d*3.25,.381,stone(k,s<0?umber:slate));
      stripe(k,[L(0),L(1)],d*3.25,.089,brass(k),.014);
    }
  }
}

// The iris can be recognised by the sweep of its curved blades long
// before the whole copper floor is visible inside the dome.
function sectors(k,p,r,n) {
  const d=2*PI/n;
  for(let j=0;j<n;j++){
    const U=(t,w)=>{
      const a=j*d+d*t;
      return k.v(at(p,a,0,-r*(.798+.19*t+w)),.009);
    };
    const ply=path(16,t=>[U(t,-.074),U(t,.074)]);
    k.sheet(ply,stone(k,j%2?0x596162:0x716a63),{along:true});
    const seam=path(16,t=>[-.057,-.045].map(d=>{
      const v=U(t,d);v[1]+=.008;return v;
    }));
    k.sheet(seam,brass(k),{along:true});
  }
}

export function stonework(k) {
  const {id}=k.part,p=origin(k);
  switch(id){
    case 'upper-lens':
    case 'lower-lens':
    case 'sun-walk':
    case 'wet-walk': return route(k,id);
    case 'long-house': return heating(k,p);
    case 'white-tree-e': return rootCast(k,p,1);
    case 'trellis-bend-s': return rootCast(k,p,-1);
    case 'mirror-turn-se': return divisions(k,p,13.09,84,-17);
    case 'lens-walk-s': return divisions(k,p,14.94,108);
    case 'crown-loft-n': return divisions(k,p,13.57,72,16);
    case 'reunion-entry-w': return reunion(k,p);
    case 'cradle-ante-n': return twins(k,at(p,0,0,3.66),9.14,0,true);
    case 'shadow-meet-turn': return twins(k,p,6.62,0,false);
    case 'gardeners-gate-ne': return sectors(k,p,11,12);
    case 'dome-sw-entry': return sectors(k,p,14.8,12);
    case 'iris-blade': {
      const l=at(p,0,-36.8,-1), r=at(p,0,34.7,4.9);
      const curve=path(40,t=>at(lerp(l,r,t),0,0,-4.36*sin(t*PI)));
      stripe(k,curve,0,3.74,stone(k,0x4e5457));
      stripe(k,curve,.08,3.15,stone(k,0x727377),.012);
      stripe(k,curve,1.51,.137,brass(k),.019);
      for(const q of [l,r])divisions(k,q,3.47,30);
    }
  }
}
