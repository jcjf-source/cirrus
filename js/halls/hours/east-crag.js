// High Water. Wind cuts vertical joints into the cliff, water opens
// the softer seams between successive beds. The same joint traces
// survive across many beds, from the lower fang into the broken crown.
import { at, len, lerp } from './kit.js';

const distance2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;

function quarry(seed){
  let state=seed|0;
  return ()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
}

// Consecutive sections share every point around the rock. Give the
// lower edge, the cleft and the newly exposed lip different minerals.
function seam(k,low,high,color,tone=1) {
  const batch=k.batch;
  for(let i=0;i<low.length;i++){
    const j=(i+1)%low.length;
    const [a,b,c,d]=[low[i],high[i],high[j],low[j]];
    const shade=tone*(a.tint+b.tint+c.tint+d.tint)*.25;
    // Use the shorter diagonal through folds, leaving the ridge sharp.
    if(distance2(a,c)<distance2(b,d)){
      batch.face([a,b,c],color,shade,'weathered');
      batch.face([a,c,d],color,shade,'weathered');
    }else{
      batch.face([a,b,d],color,shade,'weathered');
      batch.face([d,b,c],color,shade,'weathered');
    }
  }
}

function cap(k,ring,point,top,color) {
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    k.batch.face(top?[point,b,a]:[point,a,b],color,a.tint,'smooth');
  }
}

// The tallest ledges shelter small clumps of windblown grass. Each
// leaf starts in the ochre seam, leans out over the lip and folds
// along its midrib. Both sides can be seen from the lower cloister.
function tussock(k,p,a,w){
  const random=quarry((p[0]*8321+p[2]*58291)|0);
  for(let i=0;i<12;i++){
    const reach=w*(.27+random()*.53),h=w*(.37+random()*.79);
    const b=a+(random()-.5)*3.69;
    const pt=(u,v,y)=>{
      const [x,z]=at([p[0],p[2]],b,u,v);
      return [x,p[1]+y,z];
    };
    const foot=pt(0,0,-.093*w),tip=pt(reach,0,h*(1-.54*reach/w));
    const mid=pt(reach*.37,0,.612*h);
    const color=[0x69733c,0x9d9a4e,0x777334,0xb6a665][i%4];
    for(const s of [-1,1]){
      const fold=pt(reach*.344,s*.072*w,.537*h);
      for(const face of [[foot,mid,fold],[mid,tip,fold]]){
        k.batch.face(face,color,s===1?1:.79,'smooth');
        k.batch.face(face.reverse(),color,.86,'smooth');
      }
    }
  }
}

// A few metres of the bed are lost at each fault. The fragments on
// the face are prisms embedded in their parent ledge, with a sloping
// cap and a foot that runs to a splinter. No loose rocks in the air.
function flake(k,q,o,wide,high,random,stone){
  const x=q[0]-o[0],z=q[2]-o[1],a=Math.atan2(z,x);
  const dx=random()-.5,dy=.096+random()*.167;
  const shape=[[.81,-.58],[1,.13],[.39,.73],[-.93,.43],[-1.17,-.47]];
  const ring=(r,shift,along,level)=>shape.map(([u,v])=>{
    const [x,z]=at([q[0],q[2]],a,(u*r+shift)*wide,(v*r+along)*wide);
    const p=[x,q[1]+high*(level+dy*(u*.52+v*dx)),z];
    p.tint=.76+.25*random();return p;
  });
  const root=ring(.51,-.71,dx,-.81),body=ring(1,-.21,0,-.076);
  const top=ring(.78,-.12,0,.101);
  seam(k,root,body,stone,.89);
  seam(k,body,top,stone,1.06);
  k.batch.face(root,0x686970,.72,'smooth');
  // Sheltered seams accumulate a thin ochre crust. Group the small
  // spalls on the same plane, each with a foot inside that ledge.
  const crust=q[1]>12&&Math.sin(q[0]*.23+q[1]*.34+q[2]*.061)>.21;
  k.batch.face(top.reverse(),crust?0x888345:0xb3a38a,.94,'smooth');
  if(crust&&wide>.65&&q[2]>o[1]){
    for(const t of [.19,.54,.82])tussock(k,lerp(top[2],top[3],t),a,wide*(.46+t*.44));
  }
  if(!crust)return;
  const seed=quarry((q[0]*73219+q[1]*3281)|0);
  for(let j=0;j<4;j++){
    const r=wide*(.096+seed()*.261),l=top[j],m=top[j+1];
    const p=lerp(l,m,.37+seed()*.43);
    const point=(u,v,w)=>{
      const [x,z]=at([p[0],p[2]],a,r*u,r*v);
      return [x,p[1]+r*w,z];
    };
    const base=[point(-.93,-.46,-.25),point(.91,-.67,-.26),point(.53,.74,-.36),point(-.83,.58,-.24)];
    const tip=point(.17,0,.32+.63*seed());
    for(let i=0;i<4;i++)
      k.batch.face([base[i],tip,base[(i+1)%4]],j%2?0xb0a16c:0x8c8752,.9,'smooth');
    k.batch.face(base,0x726b59,.89,'smooth');
  }
}

// A joint that splits a tall block leaves a narrow splinter, attached
// to the cliff along its entire back. Creases follow the displaced
// joint above and below instead of wrapping around the whole crag.
function split(k,low,top,p,seed,stone){
  const x=low[0]-p[0],z=low[2]-p[1],a=Math.atan2(z,x);
  const width=.18+.48*seed(),twist=seed()>.5?1:-1;
  const point=(t,u,d)=>{
    const q=lerp(low,top,t);
    const [x,z]=at([q[0],q[2]],a,u*width,d*twist*width);
    return [x,q[1],z];
  };
  const left=point(.22,-.29,-.77),edge=point(.37,1.19,-.16);
  const ridge=point(.78,.56,.23),right=point(.57,-.27,.85);
  const face=(a,b,c,col,shade)=>k.batch.face(twist>0?[a,b,c]:[a,c,b],col,shade,'smooth');
  face(low,left,edge,stone,.72);
  face(left,ridge,edge,stone,1);
  face(left,top,ridge,stone,.94);
  face(ridge,top,right,0xb5aea0,.89);
  face(edge,ridge,right,stone,.83);
  face(low,edge,right,0x645e59,.86);
  face(low,right,left,stone,.8);
  face(left,right,top,stone,.8);
}

const rock=[0x999387,0x898583,0x8b8985,0x9d978f,0x888488,0xa19a8b];

export function crag(k,p,w,d,h,a) {
  const random=quarry(p[0]*3767+p[1]*1009+h*527);
  const n=4*Math.round((w+d)/4.2),bearing=random()*6.28;
  const slant=(random()-.5)*.32;
  // Three shoulders to each fault. Keep the rock faceted in plan,
  // with narrower veins on either side of the deepest recess.
  const joints=Array.from({length:n},(_,i)=>{
    const u=(i+random()*.49)*Math.PI*2/n;
    const cut=i%4===0?.158+random()*.148:random()*.129;
    const r=1.16+.101*Math.sin(3*u+bearing)+.073*Math.sin(7*u-bearing)-cut;
    const x=w*.5*r*Math.cos(u),z=d*.5*r*Math.sin(u);
    return {x,z,u,cut,crack:random()*4,throwY:random()*.74,
      top:h*(.937+.059*Math.sin(3*u+bearing)+.042*Math.sin(7*u))};
  });
  // Vary thickness along the fault as well as from one bed to the
  // next. Keep both surfaces of a crack on the same dipping plane.
  const ring=(y,size,shift,noise,kind=0,erosion=0)=>joints.map((j,i)=>{
    const t=Math.max(0,y/h);
    const wear=Math.max(0,.46+.37*Math.sin(4*j.u+bearing+erosion)+.41*Math.cos(3*j.u-erosion)+.238*Math.sin(j.crack+erosion));
    const r=size+noise[i]+(kind===1?-.048*wear:kind===2?.032*wear:0)+.025*(random()-.5);
    const [x,z]=at(p,a,j.x*r+shift*w,j.z*r);
    const lift=.143*(x-p[0])+slant*(z-p[1])+1.26*Math.sin(j.u*3+y*.21)+j.throwY
      +.55*Math.cos(j.u*7-y*.17)+.16*Math.sin(y*.53+j.crack);
    const point=[x,k.y+y+lift+t*t*(j.top-h),z];
    point.tint=1.03-j.cut*.76+.097*random()-(kind===1?.17*wear:0);return point;
  });
  const noise=y=>joints.map(j=>.067*Math.cos(j.u*5+y*.13)+.047*Math.sin(j.crack+y*.39)+.067*(random()-.5));
  const root=ring(-33,.32,-.06,noise(-33));
  cap(k,root,[p[0],k.y-39,p[1]],false,0x42495a);
  let low=root;
  for(const [y,r,shift] of [[-25,.59,-.034],[-17,.776,-.014],[-9,.886,0],[-3,.973,0]]){
    const next=ring(y,r,shift,noise(y));
    seam(k,low,next,y<-15?0x555663:0x686872);
    low=next;
  }
  const count=Math.round(h/4.7)+1,grain=quarry(p[0]*317171+p[1]*19831);
  for(let i=1;i<=count;i++){
    const y=h*(i+(i===count?0:(random()-.5)*.51))/count;
    const n0=noise(y),t=y/h,small=i===count;
    const scale=1-.31*t*t+.056*Math.sin(t*8+bearing);
    const shift=t*.092,stone=rock[Math.floor(random()*rock.length)];
    const erosion=random()*6.28;
    const edge=ring(y-1.18,scale,shift,n0),fault=ring(y-.52,scale,shift,n0,1,erosion);
    const lip=ring(y,small?scale*.772:scale,shift,n0,small?0:2,erosion);
    seam(k,low,edge,stone,.85+.22*t);
    seam(k,edge,fault,small?0xbfb4a1:stone,.956);
    seam(k,fault,lip,small?0xafa58f:stone);
    for(let j=0;j<n;j++){
      if(edge[j][2]<p[1]-1&&edge[j][0]<p[0]+w*.4)continue;
      if(grain()>.35||edge[j][1]-low[j][1]<1.27)continue;
      split(k,low[j],edge[j],p,grain,stone);
    }
    low=lip;
    for(let j=0;j<(small?3:7);j++){
      const q=edge[Math.floor(n*random())];
      // Face and eastern return have the closest views.
      if(q[2]<p[1]&&q[0]<p[0])continue;
      const size=.36+random()*1.4;
      flake(k,q,p,size,size*(.84+random()*2.64),random,stone);
    }
  }
  const [x,z]=at(p,a,w*.094);
  cap(k,low,[x,k.y+h+1.1,z],true,0xaca08b);
}

// The masonry of the Tide court and the cliff walk is cut directly
// into the same bedding. Start beneath the rim. Stagger the falling
// ends, then fold the rock back inside the foundation's solid core.
export function spur(k,depth) {
  k.crag=true;
  const {x,z,outline}=k.part,o=[x,z],random=quarry(x*7027+z*3511);
  const turn=outline.reduce((s,p,i)=>{
    const q=outline[(i+1)%outline.length];
    return s+p[0]*q[1]-p[1]*q[0];
  },0);
  const P=turn>0?outline:outline.slice().reverse();
  const strands=P.flatMap((l,i)=>{
    const r=P[(i+1)%P.length],n=Math.ceil(len(l,r)/1.24);
    return Array.from({length:n},(_,j)=>{
      const p=lerp(l,r,(j+(j?random()*.44:0))/n);
      const phase=p[0]*.64+p[1]*.37;
      return {p,R:len(p,o),channel:Math.sin(phase)+random()*1.38,
        drop:.84+.141*Math.cos(phase-1.2)+random()*.12,chip:random()};
    });
  });
  const ring=(y,r,w,rough)=>strands.map(({p,R,channel,drop,chip})=>{
    const cut=(channel*w+rough*(random()-.5))/R;
    const [u,v]=lerp(o,p,r+cut);
    const q=[u,k.y-2-y*drop-.22*chip,v];
    q.tint=.82+.117*channel+.13*chip;
    return q;
  });
  let top=ring(0,.935,0,0);
  for(const [y,r,w,rough,stone] of [
    [.493,.964,.32,.41,0x9c9687],[1.26,.97,.56,.45,0x958b7e],
    [2.41,.93,.62,.6,0x635f5b],[2.96,.961,.72,.49,0xaaa18e],
    [4.1,.946,.87,.83,0x89827a],[6.9,.892,1.26,1.4,0x746e6b],
    [7.76,.89,.82,1.27,0x554d4a],[8.4,.919,.93,1.8,0x877e6f],
    [depth*.59,.775,1.13,1.69,0x675f5a],[depth*.69,.733,.93,1.41,0x554e51],
    [depth*.713,.753,1.17,1.49,0x706961],[depth,.574,1.44,1.31,0x55525a],
    [depth*1.08,.494,1.31,1.63,0x424250],[depth*.673,.37,0,0,0x393942],
  ]){
    const next=ring(y,r,w,rough);
    seam(k,next,top,stone);
    if(y===4.1||y===8.4||y===depth*.713)for(let j=1;j<next.length;j+=4+Math.floor(5*random())){
      const q=next[j],size=.61+1.14*random();
      flake(k,q,o,size,size*(1.13+random()*2.34),random,stone);
    }
    top=next;
  }
}
