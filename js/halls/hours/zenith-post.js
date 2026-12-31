// The post office is a working desk. The same cases, packets, sorting
// racks and bells recur on the terraces along the delivery route.
import { H, at, rod, hoop, orb, motion, wheel, column, clock, solid } from './kit.js';
import { axes, both, course, arc, archTop } from './east-frame.js';
import { pier } from './zenith-instruments.js';

// A single padded outline encloses each stack, including protruding
// clasps. Individual straps and wax seals read best from above.
export function parcel(k,p,a,y,w,paper=false) {
  const d=w*.62,h=w*(paper?.53:.6),color=paper?0xe2cfa4:0x8a5237;
  k.box(p,w,d,y,h,color,a);
  k.box(at(p,a,0,.506*d),w*.84,d*.026,y+h*.1,h*.81,paper?H.pale:0x976247,a);
  for(const s of [-1,1]){
    k.box(at(p,a,s*w*.32),w*.064,d*1.038,y,h*1.03,paper?H.bronze:H.brass,a);
  }
  if(paper) {
    k.box(p,w*1.02,.063*w,y,h*1.02,H.bronze,a);
    k.drum(p,w*.105,y+h*1.02,.058*w,H.copper,8);
    k.drum(p,w*.069,y+h*1.078,.012*w,H.bronze,8);
  } else {
    k.box(p,1.023*w,1.05*d,y+.67*h,.092*h,H.bronze,a);
    k.box(at(p,a,0,d*.522),.148*w,.058*w,y+.46*h,.38*h,H.gold,a);
    for(const s of both)k.box(at(p,a,.15*w*s),.044*w,.1*w,y+h,.082*w,H.iron,a);
    k.box(p,.34*w,.091*w,y+h+.065*w,.024*w,H.bronze,a);
  }
}

export function pile(k,p,a,count=3,rows=2,paper=false) {
  const step=2.06;
  solid(k,p,count*step,1.52,a);
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-(count-1)/2)*step);
    let y=0;
    for(let j=0;j<rows-((i+1)%3===0?1:0);j++){
      const w=1.89-j*.24,mail=paper||j%2===1;
      parcel(k,q,a+.06*(i%2?1:-1)*(j+1),y,w,mail);
      y+=w*(mail?.57:.675);
    }
  }
}

export function sack(k,p,a=0) {
  solid(k,p,1.63,1.63,a);
  k.drum(p,.62,0,.64,H.bronze,9,.8,a);
  k.drum(p,.8,.64,.98,0x96583b,9,.36,a);
  k.drum(p,.39,1.62,.14,H.brass);
  k.drum(p,.27,1.76,.32,H.copper,9,.54,a);
  k.box(at(p,a,0,.65),.42,.25,.83,.45,H.pale,a);
  for(const s of both)rod(k,at(p,a,.16*s,.31),at(p,a,.09*s,.69),1.69,1.24,.064,H.bronze);
}

export function rack(k,p,a,w,h,y=0,n=5,rows=4) {
  const bottom=.2*h;
  k.box(at(p,a,0,-.24),w,.43,y,h,H.ink,a);
  k.box(p,w,.98,y,bottom,H.bronze,a);
  if(!y)solid(k,p,w+.28,1.26,a);
  for(let j=0;j<=rows;j++){
    const v=y+bottom+(h-bottom)*j/rows;
    k.box(p,w+.092,.97,v,.081,j===rows?H.brass:H.bronze,a);
    if(j===rows)break;
    for(let i=0;i<n;i++)if((j*2+i*3)%5<=1){
      const q=at(p,a,w*((i+.5)/n-.5),.28);
      k.box(q,w/n*.67,.52,v+.08,.12+((i+j)%3)*.049,(i+j)%2?H.pale:H.sand,a);
    }
  }
  for(let i=0;i<=n;i++)k.box(at(p,a,w*(i/n-.5)),.102,1,y,h,H.brass,a);
  k.box(p,w+.24,1.13,y+h+.08,.14,H.copper,a);
}

export function bell(k,p,y,r) {
  k.drum(p,r*.87,y-1.26*r,.32*r,H.brass,12,r*.58);
  k.drum(p,r*.59,y-.94*r,.74*r,H.bronze,12,r*.46);
  k.drum(p,r*.46,y-.2*r,.2*r,H.gold,12,.23*r);
  k.drum(p,r,y-r*1.29,.122*r,H.gold);
  orb(k,p,y-r*1.46,r*.28,0,H.bronze);
}
// Each feather starts at the same joint. Both vanes taper into a gold
// quill. The primary tips carry three freely swinging bells.
function wing(k,p,s){
  const f=axes(p,0),root=f(s*2.48,-.49),elbow=f(s*2.86,-.49);
  rod(k,root,elbow,5.36,6.94,.43,H.bronze,.48);
  rod(k,f(s*1.71,-.44),elbow,5.64,6.94,.21,H.brass);
  orb(k,elbow,6.94,.42,0,H.brass);
  hoop(k,elbow,6.94,.43,.11,.61,H.bronze);
  const fan=[[5.96,8.89],[5.98,8.31],[5.89,7.74],[5.78,7.16],
    [5.39,6.56],[5.12,6.04],[4.66,5.63],[4.28,5.29],[3.97,5.13]];
  for(const [i,[x,h]] of fan.entries()){
    const L=Math.hypot(x-2.86,h-6.94),cos=(x-2.86)/L,sin=(h-6.94)/L;
    const pos=(v,w=0)=>[s*(v*cos-w*sin),6.94+v*sin+w*cos];
    const face=[pos(.16),pos(L*.36,.126),pos(.71*L,.202),pos(.91*L,.115),pos(L)];
    k.section(elbow,0,face,.194,H.brass);
    k.section(elbow,0,[pos(.16),pos(L*.46,-.17),pos(L*.74,-.18),pos(L)],.197,H.bronze);
    k.section(elbow,0,[pos(.21,.043),pos(L),pos(.21,-.056)],.232,H.gold);
    k.record(f((2.86+x)/2*s,-.49),L,.232,(6.94+h-.13)/2,.13,0,H.gold,
      'feather',Math.atan2(sin,s*cos));
    if(i<4||i%2)continue;
    // Stand the bells in front of the vanes on matched pins.
    const pivot=f(s*x,.22),y=h-.045;
    rod(k,f(s*x,-.49),pivot,y,y,.09,H.bronze);
    orb(k,pivot,y,.116,0,H.bronze);
    motion(k,pivot,y,0,'swing',1.43,()=>{
      rod(k,pivot,pivot,y,y-1.48,.069,H.bronze);
      bell(k,pivot,y-1.44,.339);
    },.7*s,.105);
  }
}

// The twelve by five metre stone counter carries the whole mechanism.
// The footprint and the frontal clock are square to the post's plan axis.
export function dispatch(k){
  const z=k.c.lay.items.get('z-dispatch-post'),p=[z.x,z.y],f=axes(p,0);
  k.slab([f(-6,-2.5),f(6,-2.5),f(6,1.4),f(4.9,2.5),f(-4.9,2.5),f(-6,1.4)],0,.12,H.base);
  k.box(p,7.62,4.92,0,.21,H.pale);
  course(k,p,0,.21,7.27,4.79,.33);
  k.box(f(0,-.91),6.97,1.48,.54,4.88,H.stone);
  rack(k,f(0,.05),0,4.06,3.68,.54,7,5);
  for(const s of both){
    const q=f(2.69*s);
    pier(k,q,0,1.61,3.71,5.16,.54);
    k.box(at(q,0,0,1.66),.84,.31,1.11,3.15,H.shade);
    for(let i=0;i<10;i++)k.box(at(q,0,0,1.86),.79,.17,1.32+i*.258,.091,H.slate);
    arc(k,at(q,0,0,1.72),0,4.26,.57,.78,.14,.43,H.marble);
    for(const side of both){
      column(k,at(q,0,side*.609,1.79),3.79,.179,.79);
      k.box(at(q,0,.62*side,1.81),.28,.34,4.48,.72,H.marble);
    }
    const shelf=f(s*4.62,.14);
    k.box(shelf,2.15,2.31,.12,.34,H.stone);
    parcel(k,shelf,0,.46,1.92);
    parcel(k,f(s*4.54,.18),-.07*s,1.76,1.4,true);
    parcel(k,f(s*4.68,-1.54),.03*s,.12,1.65,true);
    wing(k,p,s);
  }
  course(k,p,0,5.22,7.34,3.92,.54);
  // Recessed pigeonholes, stone shutters and a deep projecting sill.
  archTop(k,f(0,1.08),0,4.6,5.28,.97,1.45,1.26);
  for(const s of both)k.box(f(1.86*s,1.09),.38,1.01,1.37,2.04,H.pale);
  k.box(f(0,1.52),4.24,1.42,.54,.91,H.pale);
  for(const i of [-1,0,1])k.box(f(1.21*i,2.23),1.04,.13,.69,.61,H.stone);
  k.box(f(0,1.61),4.59,1.52,1.45,.21,H.bronze);
  k.box(f(0,1.42),1.44,1.02,5.26,.86,H.bronze);
  clock(k,f(0,1.99),5.47,1.28,0,false,300,60);
  for(let i=-1;i<=1;i++)parcel(k,f(i*1.54,.54),i*.065,5.76,1.42,true);
  parcel(k,f(-.44,.49),-.03,6.56,1.18,true);
  parcel(k,f(.63,1.37),.14,1.66,.92,true);
  // Two counter-rotating wheels and a roller occupy the back, above
  // the return slot. Keep both moving faces proud of the stone.
  k.box(f(0,-1.76),4.84,.22,1.26,.69,H.ink);
  k.box(f(0,-1.88),5.26,.68,1.23,.16,H.brass);
  for(const s of both){
    const hub=f(1.32*s,-2.14);
    rod(k,hub,f(1.32*s,-1.18),3.7,3.7,.36,H.iron);
    motion(k,hub,3.7,0,'spin',s*.17,()=>wheel(k,hub,3.7,1.32*18/17.2,0,18),
      s<0?-Math.PI/2:Math.PI/2+Math.PI/18);
  }
  k.box(f(0,-1.8),2.95,.45,5.06,.43,H.bronze);
}
