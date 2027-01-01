// The galleries belong to the clerks. Lower landings open into the
// drawer stacks. The bridge above them carries the winding shafts.
import { H, at, angle, len, lerp, hoop, rod, wheel, weight, solid, column } from './kit.js';
import { sides, lintel, rail, roadFrame } from './west-arcades.js';
import { archive } from './west-register.js';

// A box girder with a brass shoe, a shadow line beneath the coping
// and bronze uprights carried through to the bracket spacing.
function walk(k,p,q,y,depth,side,marble=false,guardRuns) {
  const a=angle(p,q),L=len(p,q),front=(u,v=0)=>at(p,a,u,side*v);
  const run=(d,w,b,h,c)=>k.bar(front(0,d),front(L,d),w,y+b,h,c);
  run(depth/2,depth,-.68,.52,marble?H.stone:H.heartwood);
  run(depth/2,depth+.16,-.16,.16,marble?H.marble:H.wood);
  run(0,.27,-.65,.108,H.bronze);
  run(0,.19,-.247,.099,H.brass);
  for(const [l,r] of guardRuns??[[0,L]]){
    if(marble){
      rail(k,front(l),front(r),y,1.11);
      continue;
    }
    const n=Math.ceil((r-l)/2.15),w=(r-l)/(n*4);
    for(const [d,b,h,c] of [[.21,0,.138,H.bronze],[.164,.87,.082,H.bronze],[.206,1.037,.096,H.brass]])
      k.bar(front(l),front(r),d,y+b,h,c);
    for(let j=0;j<=n*4;j++){
      const wide=j%4===0,u=l+j*w,v=front(u);
      k.box(v,wide?.139:.064,wide?.141:.064,y+.108,1.009,wide?H.brass:H.bronze,a);
      if(!wide)continue;
      k.box(v,.216,.213,y+1.12,.1,H.bronze,a);
      k.box(front(u,depth/2),.172,depth+.19,y-.94,.271,H.iron,a);
      if(j&&j<n*4)for(const s of sides)rod(k,front(u+s*w),v,y+.896,y+.317,.061,H.brass);
    }
  }
}

// A recess at the back of a real gallery. Two narrow banks either
// side of the arched service hatch leave the handrails in silhouette.
function wicketBay(k,p,a,y,w,h) {
  const pt=(u,v=0)=>at(p,a,u,v);
  k.box(p,w,1.19,y,h,H.slate,a);
  k.box(pt(0,.615),2.21,.127,y,2.79,H.ink,a);
  k.section(pt(0,.615),a,Array.from({length:13},(_,j)=>{
    const t=j*Math.PI/12;return [1.105*Math.cos(t),y+2.79+1.105*Math.sin(t)];
  }),.127,H.ink);
  hoop(k,pt(0,.704),y+2.79,1.344,.274,.33,H.base,a,-90,90,14);
  hoop(k,pt(0,.701),y+2.79,1.361,.072,.38,H.brass,a,-90,90,14);
  for(const s of sides){
    k.box(pt(1.21*s,.704),.284,.33,y,2.79,H.base,a);
    k.box(pt(1.21*s,.704),.377,.387,y+2.63,.17,H.bronze,a);
    const width=(w-3.332)/2;
    archive(k,pt(s*(1.52+width/2),.634),a,y+.29,width,h-.62,3,Math.round(h/.86));
  }
  k.box(pt(0,.665),2.763,.31,y+4.344,.158,H.bronze,a);
  k.box(pt(0,.66),2.71,.203,y+4.502,h-4.643,H.heartwood,a);
}

// Segmental transverse arches let a clerk walk between the two
// stacks above the open floor. Keep both rails clear of the axle.
function crosswalk(k,p,q,y,l,r) {
  const a=angle(p,q),half=len(p,q)/2,v=lerp(p,q,.5),pt=(d,u=0)=>at(v,a,d,u);
  const rise=3.52,w=2.82;
  const curve=u=>y-1.133-rise*(u/half)**2;
  for(let j=-10;j<10;j++){
    const u=j*half/10,t=(j+1)*half/10,b=curve(u),c=curve(t);
    k.section(v,a,[[u,b],[t,c],[t,y-.29],[u,y-.29]],w,H.stone);
    k.section(v,a,[[u,b],[t,c],[t,c+.159],[u,b+.159]],w+.174,H.pale);
    k.section(v,a,[[u,b+.174],[t,c+.174],[t,c+.25],[u,b+.25]],w+.216,H.brass);
  }
  k.box(v,w+.28,2*half,y-.348,.35,H.marble);
  for(const s of sides){
    rail(k,pt(l-half,s*1.286),pt(half-r,s*1.286),y,1.14);
    k.box(pt(s*half),w+.21,1.87,curve(half)-.4,.77,H.bronze);
  }
}

// The jambs follow the diagonal corridor, with short drawer-lined
// wings returning all the way to the end columns of the hall.
function intake(k,x,z,half,y) {
  const b=k.c.lay.road('p-tell-drawer'),{a,pt}=roadFrame(b);
  const ends=sides.map(s=>pt(-2.78,s*(b.w+1.36)));
  const spring=lintel(k,...ends,y,.88,2.23,H.stone);
  k.fit?.openings.push({what:'Receipts gallery',a:pt(-6),b:b.C,left:ends[0],right:ends[1]});
  for(const [i,s] of sides.entries()){
    const q=ends[i],outer=[x,z+s*half];
    column(k,q,spring,.88,0,a);
    const u=s<0?outer:q,v=s<0?q:outer;
    const t=angle(u,v),L=len(u,v),mid=lerp(u,v,.5);
    k.bar(u,v,1.64,0,y,H.slate);
    solid(k,mid,L,2.06,t);
    archive(k,at(mid,t,0,.864),t,1.18,L-1.85,9.27,5,11);
    for(const [b,h,d,c] of [[0,.63,2.18,H.pale],[.63,.23,2.01,H.bronze],
      [10.76,.164,2.16,H.brass],[10.924,1.721,1.97,H.base],[y-.56,.56,2.38,H.marble]])
      k.bar(u,v,d,b,h,c);
  }
  rail(k,...ends,y+.05,1.12);
}

function movement(k,v,dir,counterpoise) {
  // The winding wheel and its pendulum share one through-shaft.
  const a=Math.PI/2,pt=u=>at(v,a,0,dir*u);
  const axis=12.82;
  rod(k,pt(-1.953),pt(1.931),axis,axis,.384,H.iron);
  wheel(k,pt(1.926),axis,2.83,a,20,H.bronze);
  k.drum(pt(-1.943),.24,12.106,.887,H.bronze,10);
  counterpoise(k,pt(-1.943),12.18,5.11,1.05,a);
}

// Cover the counting desks but leave the lower part of each inner
// window open. The cut in the upper vault faces away from the sun.
export function countingHouse(k,centre,z,bay,counterpoise) {
  const edge=2*bay,half=13.54,upper=13.22,base=7.67,top=22.18;
  for(const s of sides){
    const a=s===1?Math.PI:0,pt=(x,d)=>[centre+x,z+s*d];
    walk(k,pt(-edge,10.348),pt(edge,10.348),base,5.74,s);
    walk(k,pt(-edge,10.58),pt(edge,10.58),upper,5.37,s,true,
      [[1.286,edge-1.286],[edge+1.286,2*edge-1.286]]);
    for(const x of [-edge,edge])rail(k,pt(x,10.348),pt(x,16.051),base,1.12);
    for(let i=-2;i<=2;i++){
      const u=bay*i,p=pt(u,half);
      for(const [y,d] of [[base,3.33],[upper,3.064]]){
        if(y===upper&&i%2===0)continue;
        const q=pt(u,half-d);
        hoop(k,q,y-3.83,3.046,.216,.29,H.bronze,s*Math.PI/2,0,90,10);
        rod(k,q,pt(u,half),y-.847,y-3.913,.133,H.iron);
      }
      k.box(p,1.406,1.815,upper,top-upper,H.stone);
      for(const [b,h,w,c] of [[upper,.38,1.91,H.pale],[upper+.38,.18,1.72,H.brass],
        [17.27,.54,1.77,H.pale],[17.81,.123,1.824,H.bronze]])
        k.box(p,w,1.95,b,h,c);
      if(i===2)continue;
      const x=u+.5*bay,left=pt(u,half),right=pt(u+bay,half);
      lintel(k,left,right,top,.89,1.95,H.base);
      if(Math.abs(i+.5)>1){
        wicketBay(k,pt(x,16.584),a,base,8.49,upper-base);
      }else{
        // Paired masonry returns either side of the clock.
        k.box(pt(x,16.584),8.49,1.21,base,upper-base,H.dark);
        archive(k,pt(x,15.953),a,base+.259,7.78,4.89,8,6);
      }
      // The high drawer fronts stand behind the clerestory arches.
      if(s<0||Math.abs(i+.5)>1){
        const q=pt(x,17.042);
        k.box(q,bay+.018,2.41,upper-.14,top-upper+.16,H.dark);
        archive(k,pt(x,15.803),a,upper+.36,bay-.738,top-upper-.958,8,9);
      }
    }
    k.box(pt(0,half),2*edge+1.61,2.71,top,.627,H.stone);
    k.box(pt(0,half),2*edge+1.93,2.94,top+.627,.237,H.brass);
    for(const [l,r] of [[7,32],[32,61],[61,90]]){
      hoop(k,[centre,z],top+.71,13.75,.64,2*edge,H.dark,Math.PI/2,s<0?-r:l,s<0?-l:r,9);
    }
  }
  for(let i=-2;i<=2;i++){
    const p=[centre+i*bay,z];
    hoop(k,p,top+.71,13.92,1.27,.96,H.base,Math.PI/2,-90,90,28);
    hoop(k,p,top+.71,12.81,.184,1.034,H.bronze,Math.PI/2,-90,90,28);
    if(i%2===0){
      crosswalk(k,[p[0],z-half],[p[0],z+half],upper,2.96,2.96);
      movement(k,p,i<0?-1:1,counterpoise);
    }
  }
  intake(k,centre+edge,z,half,upper);
}

// A second order of shadowed windows overlooks the counterweight
// bridge. The easternmost pier frames the stairs up to the scales.
export function mezzanine(k,row) {
  const z=row[0][1],low=9.148,high=16.87,top=23.26;
  const end=row.at(-1),start=row[0],L=len(start,end);
  const face=(p,t)=>at(p,0,0,t);
  walk(k,face(start,3.28),face(end,3.28),low,4.62,-1,true);
  walk(k,face(start,2.21),face(end,2.21),high,3.62,-1,false,[[0,L-1.286]]);
  rail(k,face(end,3.28),face(end,-1.236),low,1.11);
  for(let i=0;i<row.length;i++){
    const q=row[i];
    for(const [h,d] of [[low,3.11],[high,2.14]]){
      const root=face(q,d);
      hoop(k,root,h-d-.694,d,.233,.49,H.bronze,-Math.PI/2,0,90,10);
      k.box(face(q,d/2),.54,d+.42,h-.876,.218,H.stone);
    }
    k.box(q,1.382,1.733,low,top-low,H.stone);
    for(const y of [low,high]){
      k.box(q,1.688,2.134,y,.296,H.marble);
      k.box(q,1.572,1.832,y+.296,.184,H.brass);
      k.box(q,1.677,2.033,y+3.18,.287,H.pale);
    }
    if(!i)continue;
    const p=row[i-1],mid=lerp(p,q,.5);
    const w=len(p,q);
    lintel(k,p,q,high,.79,1.88,H.base);
    lintel(k,p,q,top,.79,2.05,H.stone);
    if(i===2)continue;
    wicketBay(k,face(mid,-1.476),0,low,w,high-low);
    const stack=face(mid,-1.43);
    k.box(stack,w,1.41,high,top-high,H.dark);
    archive(k,face(stack,.72),0,high+.261,w-.526,top-high-.561,7,7);
  }
  const m=[(start[0]+end[0])/2,z];
  k.box(m,L+1.709,3.6,top,.373,H.marble);
  k.box(m,L+1.571,3.87,top+.373,.185,H.bronze);
  rail(k,face(start,1.379),face(end,1.379),top+.558,1.19);
  // Tie both walks into the spine of the west stair tower.
  for(const [y,d] of [[low,3.28],[high,2.21]]){
    const q=face(start,d),p=[-84.9,q[1]];
    walk(k,p,q,y,d+1.37,-1,y===low);
  }
  // The small counterweight hangs in the open bay, leaving daylight
  // around its chain and a view to the sky beyond the lower colonnade.
  const q=lerp(row[1],row[2],.5);
  weight(k,q,high-1.574,3.61,.913);

  // The return over the south wickets is open underneath, including
  // the entrance from the drawer aisle. Keep the entire stair clear.
  const corner=[end[0],18.98],right=[-39.44,18.98],west=[-84.9,18.98];
  for(const p of [corner,right]){
    k.box(p,2.96,4.38,0,top,H.stone);
    solid(k,p,3.56,4.72);
    for(const y of [0,low-.39,high-.39,top-.46]){
      k.box(p,3.56,4.72,y,.298,H.marble);
      k.box(p,3.43,4.65,y+.298,.169,H.brass);
    }
    archive(k,at(p,0,0,-2.226),Math.PI,.713,2.52,low-1.469,3,9);
    // The exposed return faces the arriving player on the west.
    const side=p===corner?Math.PI/2:-Math.PI/2;
    const panel=at(p,side,0,1.532);
    archive(k,panel,side,.756,3.53,low-1.641,4,10);
    archive(k,panel,side,low+.382,3.53,2.334,4,3);
    for(const s of sides)k.box(at(panel,side,s*1.97),.33,.361,.442,11.45,H.pale,side);
    k.box(p,3.68,4.91,11.856,.268,H.bronze);
    k.box(p,3.87,5.14,12.124,.573,H.marble);
  }
  crosswalk(k,end,corner,high,2.21,3.45);
  crosswalk(k,west,corner,high,2.92,1.45);
  const mid=lerp(corner,right,.5);
  k.box(mid,17.31,4.09,low-.77,top-low+.79,H.dark);
  walk(k,face(corner,-3.81),face(right,-3.81),low,4.12,1,true);
  walk(k,face(corner,-3.45),face(right,-3.45),high,4.02,1,false,[[1.286,len(corner,right)]]);
  for(const i of [-1,0,1]){
    const p=at(mid,0,i*5.32,-1.793);
    wicketBay(k,p,Math.PI,low,5.34,high-low);
    archive(k,face(p,-.31),Math.PI,high+.38,4.92,top-high-.762,6,7);
  }
  k.box(mid,21.04,6.31,top,.55,H.pale);
  // Deep ribs above the balconies shade the west bays while
  // the stair to the balance court remains sunlit.
  const axis=lerp(end,corner,.5),span=len(end,corner),r=span/2,t=Math.PI/2;
  const ridge=lerp(axis,at(axis,0,-L),.5);
  k.box(at(ridge,t,r),L,1.51,high,top-high,H.base);
  for(const [l,h] of [[-90,-8],[8,90]])hoop(k,ridge,top,r+.25,.58,L,H.dark,t,l,h,20);
  for(const [x] of row){
    const p=[x,axis[1]];
    hoop(k,p,top,r+.43,1.02,1.04,H.stone,t,-90,90,30);
    hoop(k,p,top,r-.533,.22,1.142,H.bronze,t,-90,90,30);
  }
}

// Shade the three assay desks, leaving the fourth bay open to the
// counterweight bridge. Each post sits on a joint between desk bases.
export function assayWalk(k,row){
  const front=row.slice(0,4).map(p=>at(p,0,0,5.053));
  const deck=12.111,top=20.98;
  for(const [j,p] of front.entries()){
    k.box(p,1.37,1.438,0,1.484,H.stone);
    solid(k,p,1.372,1.441);
    k.bar(p,row[j],1.19,deck-.734,.738,H.pale);
    k.bar(p,row[j],1.09,deck-.796,.071,H.brass);
    if(!j)continue;
    const q=front[j-1],back=row[j-1];
    const spring=lintel(k,q,p,deck,.816,1.43,H.marble);
    if(j===1)column(k,q,spring-1.416,.542,1.436);
    column(k,p,spring-1.416,.542,1.436);
    const centre=lerp(q,p,.5);
    k.slab([q,p,row[j],back],deck,.416,H.stone);
    k.bar(q,p,1.73,deck+.333,.174,H.pale);
    rail(k,q,p,deck+.499,1.127);
    k.box(centre,.46,1.906,deck-.862,1.301,H.pale);
    k.box(centre,.514,1.943,deck-.399,.121,H.brass);
    for(let i=0;i<6;i++){
      const a=lerp(q,p,(i+.5)/6),b=at(a,0,0,-5.053);
      k.bar(a,b,.19,deck-.086,.116,H.wood);
    }
    // Open ribs cast bars of light across the clerks' gallery.
    const left=at(q,0,0,-.19),right=at(p,0,0,-.19);
    const rise=lintel(k,left,right,top,.789,1.248,H.stone);
    if(j===1)column(k,left,rise-deck-.354,.652,deck+.38);
    column(k,right,rise-deck-.354,.652,deck+.38);
    k.bar(left,right,1.738,top,.213,H.marble);
    for(let i=0;i<5;i++){
      const a=lerp(left,right,i/5),b=lerp(back,row[j],i/5);
      k.bar(a,b,i?.391:1.15,top-.523,.517,i?H.bronze:H.stone);
    }
  }
  for(const j of [0,3]){
    rail(k,front[j],row[j],deck+.395,1.127);
    k.bar(front[j],row[j],1.429,20.84,.371,H.marble);
  }
}

// Carry the upper aisle over the clocks, behind a second order of
// arches. The walk ends against the two transverse bridge abutments.
export function upperStacks(k,p,z,s) {
  const y=22.02,low=11.43,pt=(u,v=0)=>[p[0]+u,z+s*v];
  walk(k,pt(-21.11,-.38),pt(21.11,-.38),y,4.67,s,true);
  const piers=[-2,-1,0,1,2].map(i=>i*10.39);
  for(const [i,u] of piers.entries()){
    const q=pt(u,1.9);
    k.box(q,1.021,1.27,low,y-low-.4,H.base);
    for(const [b,w,d,h,c] of [[low,1.341,1.52,.426,H.stone],
      [low+.426,1.21,1.426,.169,H.brass],[14.619,1.273,1.52,.241,H.marble],
      [14.861,1.352,1.64,.154,H.bronze]])k.box(q,w,d,b,h,c);
    if(!i)continue;
    lintel(k,pt(piers[i-1],1.9),q,y-.625,.756,1.291,H.base);
  }
}
