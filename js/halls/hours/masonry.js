// These runs are already clipped against the union of the walkable
// sheets. Only the exposed side gets a handrail. Every newel is on its
// own run, including the little returns where an oblique bridge lands.
import { H,turn,at,lerp,len,angle,box2 } from './kit.js';

export function balustrade(k,l,r,boss,height) {
  const d=len(l,r),a=angle(l,r),bridge=!!height;
  if(d<.14)return;
  // Six o’clock on the Twins’ dial has a low sightline across the
  // fighting floor. Include the 109 mm cap when setting the rail.
  const low=boss&&k.part.id==='hub-dial';
  const y=height??(()=>0),h=bridge?1.04:low?.52:boss?.68:.965;
  const beam=(w,z,thick,stone,what='coping')=>k.rake(l,r,w,y(l)+z,y(r)+z,thick,stone,what);
  if(bridge){
    beam(.61,-1.19,1.37,H.pale,'edge');
    beam(.67,-.88,.134,H.bronze,'edge');
    beam(.72,-.764,.087,H.white,'edge');
  }else beam(.64,-.21,.39,H.pale,'edge');
  beam(.668,.106,.096,H.marble);
  beam(.472,h-.184,.075,H.bronze);
  beam(.56,h-.12,.12,H.marble);
  // A steep flight needs the foot and head to enter the raked beam.
  const rise=Math.abs(y(l)-y(r))/d;
  const foot=.193-.21*rise,neck=h-.172+.21*rise,span=neck-foot;
  const profile=[[0,.228,H.stone],[.19,.162,H.pale],[.31,.211,H.marble],
    [.76,.116,H.stone],[1,.203]].map(([t,w,c])=>[t*span,w,c]);
  const point=u=>lerp(l,r,u/d);
  const end=Math.min(.39,d/2),run=d-2*end;
  const panels=Math.max(1,Math.round(run/5.3)),width=run/panels;
  const count=Math.max(1,Math.round(width/.823));
  for(let i=0;i<panels;i++){
    for(let j=1;j<count;j++){
      const p=point(end+width*(i+j/count));
      turn(k,p,y(p)+foot,profile,4,a+Math.PI/4);
      k.record(p,.30,.30,y(p)+foot,span,a,H.marble,'baluster');
    }
  }
  if(d<.57)return;
  for(let i=0;i<=(width<.8?0:panels);i++){
    const p=point(width<.8?d/2:end+width*i),z=y(p),cap=.066+.29*rise;
    k.box(p,.535,.591,z,h+.017,H.pale,a,'coping');
    k.slab(box2(p,.65,.663,a),z+h-.043,cap,H.bronze);
    k.slab(box2(p,.69,.704,a),z+h+cap-.043,.086,H.white,box2(p,.563,.575,a));
    if((i===0||i===panels)&&d>5&&!boss){
      k.slab(box2(p,.33,.33,a),z+h+cap+.043,.087,H.brass,box2(p,.23,.23,a));
    }
  }
}

// The broad stones of the central path have two narrower borders.
// Cut the end of each run square to its own bridge, keeping the joints
// off the nosing of a flight. The continuous bed is already underneath.
export function ashlar(k,b,a,pos,start,end,y,flags,index) {
  const half=b.w, border=Math.min(1.24,half*.22);
  const courses=[-half,-half+border,-half+border+.26,half-border-.26,half-border,half];
  const middle=Math.max(1,Math.round((2*half-2*border-.52)/2.75));
  const pitch=(courses[3]-courses[2])/middle;
  for(let i=0;i<middle-1;i++)courses.splice(3+i,0,courses[2]+(i+1)*pitch);
  for(let j=1;j<courses.length;j++){
    const v=(courses[j]+courses[j-1])/2,w=courses[j]-courses[j-1];
    const strip=j===2||j===courses.length-2;
    const stone=strip?H.base:flags[(index+j*5)%flags.length];
    const inset=strip?.008:.016;
    k.slab(box2(pos((start+end-.042)/2,v),end-start-.042,w-inset,a),y-.284,.284,stone);
  }
  k.record(pos((start+end)/2),end-start,half*2,y-.284,.284,a,H.marble,'tread');
}

// Close the underside with a second slanted, split bed of basalt. The
// lower facets meet at a displaced point well within the island's rim.
export function keel(k,o,outline,h){
  const b=k.batch,tip=[o[0]-.073*h,k.y-h-8,o[1]+.061*h];
  const ring=outline.flatMap((q,i)=>{
    const p=outline[(i+1)%outline.length],n=Math.max(1,Math.ceil(len(q,p)/5.3));
    return Array.from({length:n},(_,j)=>lerp(q,p,j/n));
  });
  const area=ring.reduce((s,[x,z],i)=>s+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0);
  if(area<0)ring.reverse();
  const rows=ring.map((q,i)=>{
    const f=(i*17%23)/23,point=(t,y)=>{const [x,z]=lerp(o,q,t);return [x,y+k.y,z];};
    return [point(.834,-6.93),point(.69+f*.099,-h*.49-4.5),
      point(.32+f*.324,-h*(.75+.19*f)-4.5),point(.21+.13*f,-h-5.46+f*1.93)];
  });
  for(const [i,row] of rows.entries()){
    const q=rows[(i+1)%rows.length];
    for(let j=0;j<3;j++){
      b.face([row[j+1],row[j],q[j]],H.slate,.82,'smooth');
      b.face([row[j+1],q[j],q[j+1]],H.slate,.61,'smooth');
    }
    b.face([tip,row[3],q[3]],H.dark,.77,'smooth');
  }
}

// Fractured beds of dark rock jut out below the cornice. The top and
// foot of the skin turn back into the original platform core. Every
// edge is stitched to the next one, even round the lobes of a dial.
export function crag(k,o,outline,y,depth){
  const area=outline.reduce((sum,[x,z],i)=>{
    const q=outline[(i+1)%outline.length];
    return sum+x*q[1]-z*q[0];
  },0);
  const boundary=area>0?outline:outline.slice().reverse(),rows=[];
  const bottom=Math.max(3.5,depth);
  let seed=(o[0]*9747+o[1]*1867+y*193)|0;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const [i,l] of boundary.entries()){
    const r=boundary[(i+1)%boundary.length];
    const count=Math.max(1,Math.round(len(l,r)/1.64));
    for(let j=0;j<count;j++){
      const p=lerp(l,r,(j+(j?(random()-.5)*.43:0))/count),R=len(o,p);
      const peak=random(),lift=random(),deep=random(),scale=Math.min(1,R/13);
      const point=(radius,dy)=>{
        const [x,z]=lerp(o,p,radius);
        return [x,k.y+y-dy,z];
      };
      const lip=.988+scale*(peak*1.17-.14)/R;
      rows.push([point(.93,-.36*scale),point(lip,.09+lift*.4),
        point(lip+(.73*peak-.65)*scale/R,.84+lift*1.52),
        point(.908+peak*.128,bottom*(.19+lift*.127)),
        point(.85+peak*.115,bottom*(.32+deep*.152)),
        point(.61+peak*.26,bottom*(.61+deep*.62)),
        point(.4,bottom*(.41+deep*.4))]);
    }
  }
  const b=k.batch;
  for(let i=0;i<rows.length;i++){
    const a=rows[i],q=rows[(i+1)%rows.length],vein=random();
    for(let j=0;j<a.length-1;j++){
      const stone=j===0?H.seam:j===1&&vein>.45?H.stone:j===2?H.base:
        j>=4?H.dark:vein>.37?H.slate:H.shade;
      const shade=.62+vein*.52;
      b.face([a[j+1],a[j],q[j]],stone,shade,'smooth');
      b.face([a[j+1],q[j],q[j+1]],stone,shade*(.74+random()*.31),'smooth');
    }
  }
}

// A keyed archivolt over the centre of each bridge vault. Follow the
// actual elliptical spring line, terminating the ribs on the imposts.
export function archivolt(k,p,a,r,h,y,w){
  const cut=(t,inset)=>{
    const u=t*Math.PI/2;
    return [(r-inset)*Math.sin(u),y-2.23-h+(h-inset)*Math.cos(u)];
  };
  const stones=13;
  for(let i=0;i<stones;i++){
    const s=i*2/stones-1,t=s+1.975/stones,key=i===(stones-1)/2;
    k.section(p,a,[cut(s,.09),cut(t,.09),cut(t,.52),cut(s,.52)],
      w*2+.19,key?H.bronze:i%3?H.pale:H.white);
  }
  for(const side of [-1,1]){
    const q=at(p,a,0,side*(w+.051));
    k.section(q,a,[[-.73,y-1.07],[.73,y-1.07],[.46,y-2.866],[-.46,y-2.866]],.31,H.pale);
    k.section(at(q,a,0,side*.169),a,[[0,y-1.32],[.361,y-1.9],[0,y-2.46],[-.361,y-1.9]],.064,H.brass);
  }
}
