// The same crossing is seen twice. The walkable tier in each plan is
// unchanged. The other tier stays scenery, exactly four metres away.
import { at,box2,hoop,solid } from '../hours/kit.js';
import { deck as commonDeck } from '../realms/ground.js';
import { C,S,origin,layer,glow,vec,pane,root,plinth } from './flora.js';
import { girders, grille, splice, splint, waterGlass } from './made/crossing.js';

export function deck(k) {
  if(k.part.id!=='roof-entry-s')return commonDeck(k);
  // The usual deep masonry foundation would occlude the lower route.
  // Split the platform around the glazed centre, with a girder each side.
  const p=origin(k),q=(x,z)=>at(p,0,x,z);
  k.layer='deck';
  k.part.surface='stone';
  k.fit?.decks.push({P:k.part.outline,y:k.y});
  for(const s of S){
    for(const [x,z,w,d] of [[0,s*13.5,46,11],[s*17.5,0,11,16]]) {
      k.box(q(x,z),w,d,-.83,.72,C.stone);
      if(k.finished){
        k.c.paving(k,box2(q(x,z),w,d));
        continue;
      }
      const n=w>20?10:3,m=d>13?4:3;
      for(let i=0;i<n;i++)for(let j=0;j<m;j++) k.box(q(x+((i+.5)/n-.5)*w,z+((j+.5)/m-.5)*d),
        w/n-.059,d/m-.052,-.118,.118,k.palette.tiles[(i+j)%4]);
    }
    for(const t of S) {
      const v=q(s*18,t*13);
      k.box(v,4.84,4.84,-10,9.3,C.base);
      k.box(v,6.31,6.31,-2.1,1.35,C.bronze);
    }
    k.box(q(0,s*8.56),46,1.12,-1.18,1.1,C.iron);
    k.box(q(s*12.6,0),1.18,16,-1.18,1.1,C.iron);
  }
  for(const e of k.c.lay.edges)if(e.source.item.id===k.part.id) {
    const u=[e.a.x,e.a.y],v=[e.b.x,e.b.y];
    if(k.finished){
      k.c.balustrade(k,u,v,false);
      continue;
    }
    k.bar(u,v,.47,-.96,1.18,C.lime);
    k.bar(u,v,.54,.216,.087,C.bronze);
  }
}

function clampedRoot(k,p,top) {
  // The two arms rise through open side bays. The clear middle is
  // covered by flush mesh, including the missing pane over the knot.
  if(k.finished)splice(k,p);
  for(const s of S) {
    const points=[[0,-.78,0,.63],[2.95,-.89,.18,.64],[5.04,-.74,.06,.65],
      [6.34,.67,.25,.97],[7.62,1.46,.06,1.14],[9.07,1.46,0,1.27],
      [10.19,1.46,0,1.11],[11.72,.04,.45,.71]];
    if(!k.finished)for(let i=0;i<4;i++){
      const line=points.map(([x,h,z,r],j)=>{
        const t=i*Math.PI/2+j*.936;
        return [s*x,h+r*.425*Math.sin(t),z+r*.54*Math.cos(t),r*.62];
      });
      root(k,p,0,line,i===1?C.white:i===2?C.shadow:C.bark,7);
    }
    const a=Math.PI/2,q=at(p,0,s*9.07);
    // The split saddle bears on two joists. Its visible underside
    // is the same over the lower walk as on the glazed terrace.
    const saddle=at(p,0,s*9);
    for(const t of S)k.box(at(saddle,0,0,2.58*t),6,.46,-.51,.58,C.iron);
    plinth(k,saddle,6,5.74,.34,0,C.lime,-.06);
    if(top)solid(k,saddle,6,5.74);
    for(const e of S) {
      hoop(k,q,1.46,1.82,.43,1.96,C.copper,a,e*9,e*181,17);
      hoop(k,at(q,0,e*.93),1.46,1.9,.293,.13,C.brass,a,-350,-10,32);
      k.box(at(q,a,e*.416),2.01,.34,3.01,.57,C.bronze);
      for(const d of S)k.drum(at(q,0,d*.61,e*.42),.156,3.54,.18,C.iron,6);
    }
    // Wick runs on the surface and drops through the central eye.
    if(!k.finished)glow(k,()=>root(k,p,0,[[0,-1.55,.06,.11],[s*1.94,-1.18,.58,.099],[s*4.92,-1.02,.62,.104],
      [s*6.2,.67,1.22,.118],[s*7.69,1.54,1.28,.132],[s*8.18,1.53,1.31,.107]],C.lilac,5));
  }
  if(k.finished)splint(k,p);
}

function mesh(k,p) {
  const q=(u,v)=>at(p,0,u,v);
  for(let x=-12;x<=12;x+=3){
    if(k.finished&&Math.abs(x)<=6) k.box(q(x,6),.174,4,-.31,.31,C.bronze);
    else k.box(q(x,0),.174,16,-.31,.31,C.bronze);
  }
  for(let z=-8;z<=8;z+=4){
    if(k.finished&&(z===-4||!z)){
      for(const s of S)k.box(q(s*9,z),6,.19,-.24,.24,C.iron);
    } else k.box(q(0,z),24,.19,-.24,.24,C.iron);
  }
  for(let i=-4;i<4;i++)for(let j=-2;j<2;j++) {
    if(k.finished&&i>=-2&&i<2&&j<1)continue;
    const x=i*3,z=j*4;
    if((x<-6||x>=6)&&(j===-1||j===0)) {
      pane(k,box2(q(x+1.5,j===-1?-3.4:3.4),3,1.2).map(v=>vec(v,-.09)),C.ice);
      continue;
    }
    const pts=box2(q(x+1.5,z+2),3,4).map(v=>vec(v,-.09));
    if(i===-1&&j===0) {
      // Two small shards left in the bronze frame.
      pane(k,[pts[0],vec(q(x+.88,z),-.09),vec(q(x,z+2.2),-.09)],C.ice);
      pane(k,[pts[2],vec(q(x+2,z+4),-.09),vec(q(x+3,z+2.1),-.09)],C.ice);
    } else pane(k,pts,j%2?C.glass:C.ice);
  }
  if(k.finished)return grille(k,p);
  for(let i=-15;i<=15;i++) {
    if(i%6)k.box(q(i*.5,0),.067,16,-.095,.088,C.iron);
  }
  for(let i=-15;i<=15;i++) {
    if(i%8)k.box(q(0,i*.5),15,.058,-.074,.062,C.copper);
  }
}

export function junction(k,top) {
  const p=origin(k),level=k.y;
  if(top) {
    // The matching east-west walk is visible through the grille.
    k.box(p,84,11.17,-4.96,.91,C.stone);
    if(k.finished) {
      k.box(p,24,21,-4.97,.93,C.slate);
      k.y-=4;
      waterGlass(k,p,false);
      k.y=level;
    }
    for(let i=-12;i<=12;i++)if(!k.finished||Math.abs(i)>3)
      k.box(at(p,0,3.36*i),3.31,11,-4.09,.09,C.lime);
    for(const s of S) {
      if(k.finished)for(const e of S)k.box(at(p,0,27*e,s*5.37),30,.39,-4,.41,C.bronze);
      else k.box(at(p,0,0,s*5.37),84,.39,-4,.41,C.bronze);
      for(const d of [16,37])k.box(at(p,0,s*d),4,8,-10.04,5.41,C.base);
    }
    k.fit?.decks.push({P:box2(p,84,11.17),y:level-4});
  } else {
    if(k.finished){
      waterGlass(k,p);
      k.overhead=true;
    }
    k.y+=4;
    // Only a narrow strip of the upper walk continues past this bay.
    // Leave both exits to the east and southeast free.
    for(const s of S) {
      if(k.finished){
        k.box(at(p,0,0,s*16),24.81,16,-.29,.23,C.lime);
        k.box(at(p,0,0,s*8.5),24.81,1.07,-.38,.32,C.iron);
      } else {
        k.box(at(p,0,0,s*16),24.81,16,-.83,.76,C.stone);
        k.box(at(p,0,0,s*8.5),24.81,1.07,-1.18,1.12,C.iron);
      }
      for(const e of S) {
        const q=at(p,0,11.12*e,21.73*s);
        k.box(q,2.84,3.02,-9.6,8.88,C.base);
        k.box(q,3.48,3.37,-1.93,1.22,C.bronze);
      }
    }
    k.fit?.decks.push({P:box2(p,24,48),y:k.y});
    if(k.finished)girders(k,p);
  }
  mesh(k,p);
  clampedRoot(k,p,top);
  if(k.finished)k.overhead=false;
  k.y=level;
}
